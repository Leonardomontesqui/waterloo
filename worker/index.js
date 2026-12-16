import { DurableObject } from "cloudflare:workers";
import {
  roomKey,
  publicKey,
  roomCapacity,
  inSight,
  cleanName,
  playerName,
  validSnapshot,
  validDoorRequest,
  validGesture,
  validChat,
  cleanChat,
  carReturn,
  validSteal,
  validCut,
  validBend,
  canSteal,
  carOf,
  nearest,
  relayTick,
  states,
} from "../src/session.js";
import { updateAccount } from "../src/account.js";
import { cents } from "../src/economy.js";
import { mendTime } from "../src/fence-lines.js";
import { getUser, handleAuth } from "./hanzpo-auth.js";
import { adminPage } from "./admin-page.js";

const events = new Set(["gesture", "chat", "steal", "open", "cut", "bend"]);
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

async function account(request, env, ctx) {
  const user = await getUser(request, env.DEV_EMAIL);
  if (request.method === "GET") {
    if (!user) return json({ signedIn: false });
    const profile = await ctx.exports.Profile.getByName(user.sub).load();
    return json({ signedIn: true, email: user.email, profile });
  }
  if (request.method !== "POST") return new Response(null, { status: 405 });
  if (!user) return json({ error: "Sign in first" }, 401);
  if (request.headers.get("Origin") !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  const text = await request.text();
  if (text.length > 4096) return new Response(null, { status: 413 });
  let input;
  try {
    input = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const result = await ctx.exports.Profile.getByName(user.sub).save(input);
  return json(result, result.error ? 409 : 200);
}

async function telemetry(request) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const text = await request.text();
  if (text.length > 16384) return new Response(null, { status: 413 });
  let event;
  try {
    event = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!event || typeof event !== "object" || Array.isArray(event))
    return new Response(null, { status: 400 });
  console.log(
    JSON.stringify({
      telemetry: event.type,
      ...event,
      browser: request.headers.get("User-Agent")?.slice(0, 200),
      colo: request.cf?.colo,
    }),
  );
  return new Response(null, { status: 204 });
}

const requestId = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// One per account, and the only writer of its balance.
export class Profile extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY, at INTEGER NOT NULL, kind TEXT NOT NULL,
      item TEXT, cents INTEGER NOT NULL, balance INTEGER NOT NULL)`);
  }
  load() {
    return this.ctx.storage.kv.get("profile") ?? null;
  }
  save(input) {
    const saved = this.load();
    if (input?.action) {
      if (!requestId.test(input.id))
        return { error: "Unknown transaction", profile: saved };
      if (
        this.sql.exec("SELECT 1 FROM payments WHERE id = ?", input.id).toArray()
          .length
      )
        return saved;
    }
    const now = Date.now();
    const { profile, entry, error } = updateAccount(saved, input, now);
    if (error) return { error, profile: saved };
    if (profile === saved) return saved;
    profile.at = now;
    const balance = cents(profile.money);
    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.kv.put("profile", profile);
      const opening = balance - (entry?.cents ?? 0);
      this.sql.exec(
        `INSERT INTO payments SELECT 'opening', ?, 'opening', NULL, ?, ?
          WHERE NOT EXISTS (SELECT 1 FROM payments)`,
        now,
        opening,
        opening,
      );
      if (entry)
        this.sql.exec(
          "INSERT INTO payments VALUES (?, ?, ?, ?, ?, ?)",
          input.id,
          now,
          entry.kind,
          entry.item,
          entry.cents,
          balance,
        );
    });
    return profile;
  }
}

const isAdmin = (user) =>
  user?.email?.toLowerCase() === "hanznathanpo@gmail.com";

async function admin(request, env, ctx) {
  const url = new URL(request.url);
  const user = await getUser(request, env.DEV_EMAIL);
  if (!user && url.pathname === "/admin")
    return Response.redirect(
      "https://auth.hanzpo.com/login?" +
        new URLSearchParams({ return: url.origin + "/admin" }),
      302,
    );
  if (!isAdmin(user)) return new Response("Not found", { status: 404 });
  const log = ctx.exports.Admin.getByName("admin");
  if (url.pathname === "/admin")
    return new Response(adminPage, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  if (url.pathname === "/admin/data") {
    const before = Number(url.searchParams.get("before")) || Infinity;
    const [events, rooms] = await Promise.all([
      log.history(before),
      log.rooms(Date.now() - 86400000),
    ]);
    const players = (
      await Promise.all(
        rooms.map((key) =>
          ctx.exports.CampusRoom.getByName(key)
            .players()
            .catch(() => []),
        ),
      )
    ).flat();
    return json({ now: Date.now(), players, events });
  }
  if (url.pathname === "/admin/kick" && request.method === "POST") {
    if (request.headers.get("Origin") !== url.origin)
      return new Response(null, { status: 403 });
    const { room, id } = await request.json().catch(() => ({}));
    if (
      (!roomKey.test(room) && !publicKey.test(room)) ||
      !Number.isInteger(id)
    )
      return new Response(null, { status: 400 });
    return json({
      kicked: await ctx.exports.CampusRoom.getByName(room).kick(id),
    });
  }
  return new Response("Not found", { status: 404 });
}

export class Admin extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS events (
      at INTEGER, room TEXT, kind TEXT, player INTEGER, name TEXT, text TEXT)`);
    this.sql.exec("CREATE INDEX IF NOT EXISTS events_at ON events (at)");
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS rooms (key TEXT PRIMARY KEY, seen INTEGER)",
    );
  }
  record({ at, room, kind, player, name, text = "" }) {
    this.sql.exec(
      "INSERT INTO events VALUES (?, ?, ?, ?, ?, ?)",
      at,
      room,
      kind,
      player,
      name,
      text,
    );
    this.sql.exec(
      "INSERT INTO rooms VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET seen = excluded.seen",
      room,
      at,
    );
    if (Math.random() < 0.01)
      this.sql.exec(
        "DELETE FROM events WHERE at < ?",
        at - 90 * 86400000,
      );
  }
  history(before) {
    return this.sql
      .exec(
        "SELECT * FROM events WHERE at < ? ORDER BY at DESC LIMIT 500",
        Number.isFinite(before) ? before : Number.MAX_SAFE_INTEGER,
      )
      .toArray();
  }
  rooms(since) {
    return this.sql
      .exec("SELECT key FROM rooms WHERE seen >= ?", since)
      .toArray()
      .map((row) => row.key);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const auth = await handleAuth(request);
    if (auth) return auth;
    if (url.pathname === "/account") return account(request, env, ctx);
    if (url.pathname === "/telemetry") return telemetry(request);
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/"))
      return admin(request, env, ctx);
    if (url.pathname !== "/session")
      return new Response("Not found", { status: 404 });
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response(null, { status: 426 });
    if (request.headers.get("Origin") !== url.origin)
      return new Response(null, { status: 403 });
    const key = url.searchParams.get("room") || "";
    if (!roomKey.test(key) && !publicKey.test(key))
      return new Response(null, { status: 400 });
    const headers = new Headers(request.headers);
    headers.delete("x-admin");
    if (isAdmin(await getUser(request, env.DEV_EMAIL)))
      headers.set("x-admin", "1");
    return ctx.exports.CampusRoom.getByName(key).fetch(
      new Request(request, { headers }),
    );
  },
};
export class CampusRoom extends DurableObject {
  clients = new Map();
  key = "";
  listed = 0;
  waiting = false;
  timer = null;
  constructor(ctx, env) {
    super(ctx, env);
    for (const ws of ctx.getWebSockets()) {
      const { id, state, key, name, admin } = ws.deserializeAttachment();
      this.key = key;
      this.clients.set(ws, client(id, state, name, admin));
    }
    // After a wake, assume each client still shows everyone in sight. The
    // next relay sends them fresh states and drops the extras.
    for (const a of this.clients.values())
      for (const b of this.clients.values())
        if (a !== b && b.state && this.near(a, b)) a.known.set(b.id, -1);
  }
  near(a, b) {
    return !publicKey.test(this.key) || inSight(a.state, b.state);
  }
  post(target, message) {
    if (target.readyState !== 1) return;
    try {
      target.send(
        typeof message === "string" ? message : JSON.stringify(message),
      );
    } catch {
      target.close(1011, "Connection lost");
    }
  }
  census() {
    const message = JSON.stringify(["count", this.clients.size]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  announce(source, kind, peer) {
    const message = JSON.stringify([kind, [peer.id, peer.name]]);
    for (const target of this.clients.keys())
      if (target !== source) this.post(target, message);
  }
  // Public rooms only relay nearby players. Everyone still gets a coarse
  // list of where the rest are, for the map.
  roster(now) {
    if (!publicKey.test(this.key)) return;
    if (now - this.listed < 2000) {
      if (!this.waiting) {
        this.waiting = true;
        this.ctx.storage.setAlarm(this.listed + 2000);
      }
      return;
    }
    this.listed = now;
    const list = [];
    for (const { id, state, name } of this.clients.values())
      if (state)
        list.push([
          id,
          state[0],
          Math.round(state[1]),
          Math.round(state[2]),
          name,
        ]);
    const message = JSON.stringify(["where", list]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  alarm() {
    this.waiting = false;
    this.roster(Date.now());
  }
  note(kind, peer, text) {
    this.ctx.waitUntil(
      this.ctx.exports.Admin.getByName("admin")
        .record({
          at: Date.now(),
          room: this.key,
          kind,
          player: peer.id,
          name: peer.name,
          text,
        })
        .catch(() => {}),
    );
  }
  players() {
    const now = Date.now();
    return Array.from(this.clients.values(), (p) => ({
      room: this.key,
      id: p.id,
      name: p.name,
      admin: p.admin,
      joined: p.joined,
      idle: now - p.active,
      zone: p.state?.[0] ?? null,
      x: p.state ? Math.round(p.state[1]) : null,
      z: p.state ? Math.round(p.state[2]) : null,
      doing: p.state ? (carOf(p.state) >= 0 ? "drive" : states[p.state[4]]) : null,
    }));
  }
  reject(peer, reason, message) {
    peer.rejected = (peer.rejected ?? 0) + 1;
    if (peer.rejected <= 3)
      console.log(
        JSON.stringify({
          rejected: reason,
          room: this.key,
          player: peer.id,
          message: String(message).slice(0, 300),
        }),
      );
  }
  kick(id) {
    for (const [ws, peer] of this.clients)
      if (peer.id === id) {
        this.note("kick", peer);
        ws.close(1008, "Kicked");
        this.webSocketClose(ws);
        return true;
      }
    return false;
  }
  // Where drivers left cars in this room, for everyone and for late joiners.
  park(state) {
    const packet = [state[11], state[1], state[2], state[3], state[9]];
    this.ctx.storage.put("car:" + state[11], [...packet, Date.now()]);
    const message = JSON.stringify(["park", packet]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  async fetch(request) {
    const url = new URL(request.url);
    this.key = url.searchParams.get("room");
    const pair = new WebSocketPair(),
      ws = pair[1];
    const used = new Set(Array.from(this.clients.values(), (c) => c.id));
    let id = 0;
    while (used.has(id)) id++;
    if (id >= roomCapacity(this.key)) {
      ws.accept();
      ws.close(4001, "Room full");
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    const name = cleanName(url.searchParams.get("name")) || playerName(id);
    const admin = request.headers.get("x-admin") === "1";
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ id, state: null, key: this.key, name, admin });
    this.clients.set(ws, client(id, null, name, admin));
    this.note("join", { id, name });
    this.announce(ws, "joined", { id, name });
    ws.send(JSON.stringify(["hello", id, Date.now(), name]));
    const parked = [];
    for (const [key, packet] of await this.ctx.storage.list({
      prefix: "car:",
    })) {
      const age = (Date.now() - (packet[5] ?? 0)) / 1000;
      if (age < carReturn) parked.push([...packet.slice(0, 5), age]);
      else this.ctx.storage.delete(key);
    }
    if (parked.length) this.post(ws, ["parked", parked]);
    const cuts = [];
    for (const [key, [side, at, mode]] of await this.ctx.storage.list({
      prefix: "cut:",
    })) {
      const age = (Date.now() - at) / 1000;
      if (age < mendTime) cuts.push([key.slice(4), side, age, mode]);
      else this.ctx.storage.delete(key);
    }
    if (cuts.length) this.post(ws, ["cuts", cuts]);
    this.census();
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  watchers(source, peer) {
    return Array.from(this.clients).filter(
      ([target, other]) => target !== source && other.known.has(peer.id),
    );
  }
  schedule() {
    this.timer ??= setTimeout(() => this.relay(), relayTick);
  }
  // Moves are merged and sent once a tick, one frame per client, so a full
  // shard costs one send per player per tick instead of one per pair.
  relay() {
    this.timer = null;
    const live = [];
    for (const [ws, peer] of this.clients) {
      if (!peer.state) continue;
      live.push(peer);
      if (!peer.dirty) continue;
      peer.dirty = false;
      ws.serializeAttachment({
        id: peer.id,
        state: peer.state,
        key: this.key,
        name: peer.name,
        admin: peer.admin,
      });
    }
    const crowd = publicKey.test(this.key);
    for (const [target, me] of this.clients) {
      if (!me.state) continue;
      const shown = crowd
        ? nearest(me, live)
        : live.filter((other) => other !== me);
      const parts = [],
        keep = new Set();
      for (const other of shown) {
        keep.add(other.id);
        const sent = me.known.get(other.id);
        if (sent === other.version) continue;
        other.packed ||= JSON.stringify(other.state);
        parts.push(
          sent === undefined
            ? `[${other.id},${other.packed},${JSON.stringify(other.name)}]`
            : `[${other.id},${other.packed}]`,
        );
        me.known.set(other.id, other.version);
      }
      for (const id of me.known.keys())
        if (!keep.has(id)) {
          me.known.delete(id);
          parts.push(`["gone",${id}]`);
        }
      if (parts.length) this.post(target, "[" + parts.join(",") + "]");
    }
  }
  webSocketMessage(ws, message) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const now = Date.now();
    peer.credit = Math.min(20, peer.credit + (now - peer.time) * 0.018) - 1;
    peer.time = now;
    if (
      typeof message !== "string" ||
      message.length > (message.startsWith('["chat"') ? 600 : 180)
    ) {
      this.reject(peer, "Invalid packet", message);
      return;
    }
    // A stalled connection can deliver a burst. Drop the excess and close
    // only a client that keeps flooding.
    if (peer.credit < 0) {
      if (peer.credit < -2000) ws.close(1008, "Too many packets");
      return;
    }
    let state;
    try {
      state = JSON.parse(message);
    } catch {}
    if (validGesture(state, peer.state)) {
      const hand = state[1];
      const key = Math.abs(hand) === 2 ? "reaction" : "swing";
      if (now - (peer[key] ?? 0) > 520) {
        peer[key] = now;
        const out = JSON.stringify(["gesture", [peer.id, hand]]);
        for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      }
      return;
    }
    if (validChat(state)) {
      peer.active = now;
      if (peer.admin && state[1].trim().startsWith("/")) {
        this.note("command", peer, cleanChat(state[1]));
        this.command(ws, cleanChat(state[1]), now);
        return;
      }
      peer.words = Math.min(5, peer.words + (now - peer.spoke) / 2000);
      peer.spoke = now;
      if (peer.words < 1) return;
      peer.words--;
      const text = cleanChat(state[1]);
      this.note("chat", peer, text);
      const out = JSON.stringify(["chat", [peer.id, peer.name, text]]);
      for (const target of this.clients.keys())
        if (target !== ws) this.post(target, out);
      return;
    }
    if (validSteal(state, peer.state)) {
      if (now - (peer.stole ?? 0) < 1000) return;
      peer.stole = now;
      for (const [target, other] of this.clients)
        if (other !== peer && canSteal(peer.state, other.state, state[1]))
          this.post(target, ["stolen", [peer.id, state[1]]]);
      return;
    }
    if (validCut(state, peer.state)) {
      if (now - (peer.sawed ?? 0) < 1500) return;
      peer.sawed = now;
      this.ctx.storage.put("cut:" + state[1], [state[2], now, "cut"]);
      const out = JSON.stringify(["cut", [state[1], state[2], "cut"]]);
      for (const target of this.clients.keys())
        if (target !== ws) this.post(target, out);
      return;
    }
    if (validBend(state, peer.state)) {
      if (now - (peer.sawed ?? 0) < 1500) return;
      peer.sawed = now;
      const key = "cut:" + state[1];
      this.ctx.storage.get(key).then((held) => {
        if (held && (now - held[1]) / 1000 < mendTime) return;
        this.ctx.storage.put(key, [0, now, "bend"]);
      });
      const out = JSON.stringify(["cut", [state[1], 0, "bend"]]);
      for (const target of this.clients.keys())
        if (target !== ws) this.post(target, out);
      return;
    }
    if (validDoorRequest(state, peer.state)) {
      const out = JSON.stringify(["open", [state[1], peer.state]]);
      for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      return;
    }
    if ((state?.length === 2 || state?.length === 3) && events.has(state[0]))
      return;
    if (!validSnapshot(state)) {
      this.reject(peer, "Invalid state", message);
      return;
    }
    const car = carOf(peer.state);
    if (car >= 0 && carOf(state) !== car) this.park(peer.state);
    if (
      !peer.state ||
      peer.state[0] !== state[0] ||
      Math.hypot(peer.state[1] - state[1], peer.state[2] - state[2]) > 0.05 ||
      peer.state[3] !== state[3]
    )
      peer.active = now;
    peer.state = state;
    peer.version++;
    peer.packed = "";
    peer.dirty = true;
    this.schedule();
    this.roster(now);
  }
  // Replies reach only the admin who typed the command.
  command(ws, text, now) {
    const reply = (line) => this.post(ws, ["chat", [-1, "Admin", line]]);
    const [verb, ...rest] = text.slice(1).split(" ");
    const arg = rest.join(" ").trim();
    const others = Array.from(this.clients).filter(([target]) => target !== ws);
    const idle = (peer) => Math.floor((now - peer.active) / 60000);
    const kick = (list) => {
      for (const [target, peer] of list) {
        this.note("kick", peer);
        target.close(1008, "Kicked");
        this.webSocketClose(target);
      }
      reply(
        list.length
          ? "Kicked " + list.map(([, p]) => p.name).join(", ")
          : "Nobody to kick",
      );
    };
    if (verb === "players") {
      reply(
        others.length
          ? others
              .map(([, p]) => `#${p.id} ${p.name} (idle ${idle(p)} min)`)
              .join(", ")
          : "Nobody else is here",
      );
    } else if (verb === "kick" && arg) {
      const id = /^#?\d+$/.test(arg) ? Number(arg.replace("#", "")) : null;
      const found = others.filter(([, p]) =>
        id === null ? p.name.toLowerCase() === arg.toLowerCase() : p.id === id,
      );
      if (found.length > 1)
        reply(
          "More than one match: " +
            found.map(([, p]) => `#${p.id} ${p.name}`).join(", ") +
            ". Kick by number.",
        );
      else kick(found);
    } else if (verb === "kickidle") {
      const minutes = Number(arg || 5);
      if (!(minutes >= 0)) return reply("Use /kickidle 5");
      kick(others.filter(([, p]) => !p.admin && idle(p) >= minutes));
    } else
      reply("Commands: /players, /kick name or #number, /kickidle minutes");
  }
  webSocketClose(ws) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    this.note("leave", peer);
    const message = JSON.stringify([peer.id, null]);
    for (const [target, other] of this.watchers(ws, peer)) {
      other.known.delete(peer.id);
      this.post(target, message);
    }
    this.clients.delete(ws);
    this.announce(ws, "left", peer);
    if (carOf(peer.state) >= 0) this.park(peer.state);
    if (!this.clients.size) this.ctx.storage.deleteAll();
    else this.schedule();
    this.census();
  }
  webSocketError(ws) {
    this.webSocketClose(ws);
  }
}
function client(id, state, name, admin = false) {
  return {
    id,
    state,
    name,
    admin,
    active: Date.now(),
    joined: Date.now(),
    known: new Map(),
    version: 0,
    packed: "",
    dirty: false,
    credit: 20,
    time: Date.now(),
    words: 5,
    spoke: Date.now(),
  };
}
