import * as T from "three";
import { canvas } from "./build";
import { outlets } from "./directory.js";
import { appearance } from "./appearance.js";
import { Player, delta } from "./motion.js";
import { lerp, smoothstep } from "./ease.js";
import { studentPose } from "./pose.js";
import { coffeeTill, holdOrder, pickup, register } from "./coffee-order.js";
import { tapPhase, contactTime } from "./ion-fare.js";
import { barDetail } from "./davis-counter";
import { furnishRoom } from "./room-detail.js";

export function serving(pack) {
  const result = new T.Group();
  const add = (geometry, colour, x, y, z, map) => {
    const m = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({
        color: colour,
        map: map ?? null,
        roughness: 0.466,
      }),
    );
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    result.add(m);
    return m;
  };
  const print = canvas(256, 128, (g, w, h) => {
    g.fillStyle =
      pack === "bag" ? "#dfc59d" : pack === "iced" ? "#bb845d" : "#b21e2e";
    g.fillRect(0, 0, w, h);
    g.fillStyle = pack === "bag" ? "#a53028" : "#fff6e8";
    g.font = "italic bold 34px Georgia";
    g.textAlign = "center";
    for (let i of [64, 192]) {
      g.fillText(pack === "box" ? "Timbits" : "Tims", i, 73, 110);
      g.fillRect(i - 28, 80, 56, 2);
    }
  });
  if (pack === "box" || pack === "bag") {
    const box = pack === "box",
      w = box ? 0.149 : 0.116,
      d = box ? 0.087 : 0.062,
      h = box ? 0.111 : 0.183;
    add(new T.BoxGeometry(w, h, d), 0xffffff, 0, h / 2, 0, print);
    for (const sign of [1, -1]) {
      const flap = add(
        new T.BoxGeometry(w, 0.008, d * 0.575),
        box ? 0xbb1930 : 0xc7a876,
        0,
        h + d * 0.121,
        sign * d * 0.251,
      );
      flap.rotation.x = sign * 0.476;
    }
    if (box)
      add(
        new T.BoxGeometry(w * 0.455, 0.023, 0.008),
        0x942327,
        0,
        h + 0.034,
        0,
      );
  } else {
    const hot = pack === "hot";
    const cup = add(
      new T.CylinderGeometry(0.043, 0.03, 0.133, 18, 1, true),
      0xffffff,
      0,
      0.0665,
      0,
      print,
    );
    cup.rotation.y = Math.PI / 2;
    add(new T.CylinderGeometry(0.03, 0.029, 0.004, 18), 0xe9d8c2, 0, 0.002, 0);
    add(
      new T.CylinderGeometry(0.046, 0.045, 0.008, 18),
      hot ? 0x222127 : 0xe4dfcf,
      0,
      0.134,
      0,
    );
    if (hot) {
      add(new T.CylinderGeometry(0.04, 0.044, 0.01, 18), 0x373132, 0, 0.143, 0);
      add(
        new T.CylinderGeometry(0.026, 0.026, 0.0018, 14),
        0x231e21,
        0,
        0.149,
        0,
      );
      add(new T.BoxGeometry(0.015, 0.002, 0.005), 0x120e0c, 0, 0.149, -0.034);
    } else {
      add(
        new T.SphereGeometry(0.041, 16, 5, 0, Math.PI * 2, 0, Math.PI / 2),
        0xcea681,
        0,
        0.137,
        0,
      );
      const straw = add(
        new T.CylinderGeometry(0.0047, 0.0047, 0.071, 8),
        0xb93439,
        0,
        0.193,
        -0.008,
      );
      straw.rotation.x = -0.26;
    }
  }
  result.name = "Tim Hortons · " + pack;
  return result;
}

function cashier(group, cast, wardrobe) {
  const clerk = new Player();
  const actor = cast.make(appearance(2, 3, 3), false);
  const root = new T.Group();
  root.name = "Tim Hortons · counter service";
  root.add(actor.scene);
  wardrobe.hook = actor.scene.getObjectByName("head");
  if (wardrobe.cap) wardrobe.hook.add(wardrobe.cap);
  group.add(root);
  clerk.place(206.976, -104.93, Math.PI);
  const pose = studentPose(actor, clerk, () => 0.046);
  let last = 0;
  return (range, order, dt) => {
    root.visible = range < 22;
    if (!root.visible) return;
    last += dt;
    if (range > 9 && last < 0.075) return;
    dt = Math.min(0.11, last);
    last = 0;
    const total = 3.667;
    const travel = order ? smoothstep(1 - (order.left - 0.605) / 2.876) : 0;
    const x = register.x - 0.192 + total * travel;
    const offset = x - clerk.x;
    const dx = Math.sign(offset) * Math.min(Math.abs(offset), dt * 1.796);
    clerk.x += dx;
    const handoff = smoothstep((clerk.x - 210.543) / 0.1);
    const to = -104.93 - 0.303 * handoff;
    clerk.z +=
      Math.sign(to - clerk.z) * Math.min(Math.abs(to - clerk.z), dt * 1.413);
    clerk.stride = (clerk.stride + Math.abs(dx) / 1.58) % 1;
    clerk.speed = dt ? Math.abs(dx) / dt : 0;
    clerk.change(clerk.speed > 0.05 ? "walk" : "idle");
    clerk.time += dt;
    const angle =
      clerk.speed > 0.12 ? Math.sign(offset) * Math.PI * 0.5 : Math.PI;
    clerk.angle += delta(clerk.angle, angle) * (1 - Math.exp(-9.2 * dt));
    clerk.serve = order
      ? smoothstep((0.778 - order.left) / 0.385) * smoothstep(order.left / 0.19)
      : 0;
    actor.detail(range);
    root.position.set(0, 0, 0);
    root.rotation.y = 0;
    pose(dt);
    root.position.set(clerk.x, 0.046, clerk.z);
    root.rotation.y = clerk.angle;
  };
}

export function counterService({
  world,
  loader,
  cast,
  p,
  open,
  panel,
  button,
  close,
  tone,
  notify,
  balance,
  pay,
  light,
}) {
  const store = outlets.DC[0],
    till = coffeeTill(store);
  const orders = new Map();
  const wardrobe = {};
  let clerk;
  furnishRoom(world, loader, {
    ...barDetail,
    install(scene) {
      const room = barDetail.install(scene, (cap) => {
        wardrobe.cap = cap;
        light(cap);
        wardrobe.hook?.add(cap);
      });
      light(room);
      return room;
    },
  });
  function menu() {
    open(store.name);
    panel.insertAdjacentHTML(
      "beforeend",
      "<p>WatCard $" +
        balance().toFixed(2) +
        " available</p>",
    );
    for (const item of store.menu) {
      button(item.title + " <b>$" + item.cost.toFixed(2) + "</b>", () => {
        close();
        if (item.cost > balance())
          return notify("Not enough money. Study in a building to earn $5.");
        till.buy(p, item, balance());
      });
    }
    panel.insertAdjacentHTML(
      "beforeend",
      "<p>Choose an item to pay by WatCard. Collect it on the left.</p>",
    );
  }
  function interact() {
    const order = till.order;
    if (!order) return menu();
    if (order.left > 0) {
      notify("Order #" + order.number + ": " + order.item.title);
      return;
    }
    till.collect(p);
  }
  async function contact(pad) {
    const result = till.contact(p, pad, balance());
    if (result === "paid") {
      const order = till.order;
      const delay = order.left;
      order.left = Infinity;
      if (!(await pay(store.name, pad.item.title))) return till.cancel(order);
      order.left = delay;
      tone(846, 0.17);
      notify("Paid for order #" + till.order.number);
    }
    if (result === "picked") {
      tone(613, 0.156);
      notify(pad.item.title + ". You run faster for 60 seconds.");
    }
  }
  function update(dt) {
    const ready = till.step(dt);
    const range =
      p.indoor || p.y < -1.36
        ? Infinity
        : Math.hypot(p.x - 208.38, p.z + 105.873, p.y - 0.046);
    const order = till.order;
    if (ready && range < 20) {
      tone(1220, 0.26, 0.03);
      notify("Order #" + order.number + " is ready on the left");
    }
    if (range < 19 && !clerk) clerk = cashier(world.group, cast, wardrobe);
    clerk?.(range, order, dt);
    for (const group of orders.values()) group.visible = false;
    if (range > 24) return;
    const hand = p.tap?.reader.collect && tapPhase(p.tap) >= contactTime;
    if (!hand && (!order || order.left > 0.42)) return;
    const item = hand ? p.tap.reader.item : order.item;
    if (!orders.has(item.pack)) {
      const pack = serving(item.pack);
      light(pack);
      world.group.add(pack);
      orders.set(item.pack, pack);
    }
    const pack = orders.get(item.pack);
    pack.visible = true;
    if (hand) {
      const h = holdOrder(tapPhase(p.tap), p.tap.reader);
      const cs = Math.cos(p.angle),
        sn = Math.sin(p.angle);
      const size = 1 - smoothstep((h.stow - 0.42) / 0.57);
      pack.scale.setScalar(size);
      pack.visible = size > 0.01;
      const z = h.z - size * h.mid * Math.sin(h.pitch);
      pack.position.set(
        p.x + h.x * cs + z * sn,
        p.y + h.y - h.mid * Math.cos(h.pitch) * size,
        p.z - h.x * sn + z * cs,
      );
      pack.rotation.set(h.pitch, p.angle, 0, "YXZ");
    } else {
      const ready = smoothstep(1 - order.left / 0.42);
      pack.scale.setScalar(1);
      pack.rotation.set(0, 0, 0);
      pack.position.set(
        pickup.x,
        pickup.y + 0.043 * (1 - ready),
        lerp(-105.854, pickup.z, ready),
      );
    }
  }
  return { label: () => till.label(p), interact, contact, update };
}
