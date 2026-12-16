import { validLook } from "./appearance.js";
import { cityExtent } from "./city-extent.js";
import { carCount } from "./parking-count.js";
import { bayDistance, fenceLines } from "./fence-lines.js";
import { rideLimit } from "./ride-code.js";
// A private room is addressed by an unlisted 128-bit invite. The public room
// is split into numbered shards. The server assigns the slot. Players choose
// a display name: letters, digits, spaces and . _ ' - only.
export const roomKey = /^[0-9a-f]{32}$/;
export const publicKey = /^public-([0-9]|[1-5][0-9]|6[0-3])$/;
export const publicRoom = (shard) => "public-" + shard;
export const roomCapacity = (key) => (publicKey.test(key) ? 100 : 8);
export const sightRange = 90;
export const crowdLimit = 24;
export const relayTick = 50;
export const chatLimit = 140;
export const carReturn = 120;
export function cleanChat(value) {
  const text = Array.from(
    String(value ?? "")
      .normalize("NFC")
      .replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}]/gu, "")
      .replace(/\s+/g, " ")
      .trim(),
  );
  return text.slice(0, chatLimit).join("").trim();
}
export function validChat(event) {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "chat" &&
    typeof event[1] === "string" &&
    event[1].length <= chatLimit * 2 &&
    !!cleanChat(event[1])
  );
}
export const playerNames = [
  "Maple",
  "Spruce",
  "Goose",
  "Birch",
  "Pine",
  "Cedar",
  "Elm",
  "Willow",
];
export function cleanName(value) {
  const name = String(value ?? "")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
  return /^[\p{L}\p{M}\p{N} ._'-]{1,16}$/u.test(name) ? name : "";
}
export function playerName(id) {
  const base = playerNames[id % playerNames.length];
  return id < playerNames.length
    ? base
    : base + " " + (Math.floor(id / playerNames.length) + 1);
}
export function inSight(a, b) {
  return (
    !!a &&
    !!b &&
    a[0] === b[0] &&
    Math.hypot(a[1] - b[1], a[2] - b[2]) <= sightRange
  );
}
// The players a public-room member is sent: the closest ones in sight, with
// a bias toward those already shown so the set does not churn at its edge.
export function nearest(self, others, limit = crowdLimit) {
  const seen = [];
  for (const other of others) {
    if (other === self || !inSight(self.state, other.state)) continue;
    const d = Math.hypot(
      self.state[1] - other.state[1],
      self.state[2] - other.state[2],
    );
    seen.push([self.known.has(other.id) ? d * 0.8 : d, other]);
  }
  if (seen.length > limit) seen.sort((a, b) => a[0] - b[0]).length = limit;
  return seen.map((entry) => entry[1]);
}
export const states = [
  "idle",
  "walk",
  "run",
  "mount",
  "ride",
  "brake",
  "coast",
  "dismount",
  "jump",
  "down",
  "vault",
  "drive",
];
const round = (x, low = -Infinity, high = Infinity) =>
  Number.isFinite(x) ? Math.round(clamp(x, low, high) * 1000) / 1000 : 0;
export const holding = (p) =>
  p.item === "chainsaw" && !p.car && !p.board && !p.seated && !p.ion && !p.bus;
// A driver adds the car, the steering and the brake and reverse lamps.
// A bike adds 1, a chainsaw 2, or 3 while it cuts, 4 while pulling bars.
// A passenger adds the bus or train, the position and heading inside it,
// and how far they have sat down.
export function snapshot(p, zone) {
  const state = [
    /^[A-Za-z0-9_-]{1,20}$/.test(zone) ? zone : "world",
    round(p.x, cityExtent[0] - 50, cityExtent[2] + 50),
    round(p.z, cityExtent[1] - 50, cityExtent[3] + 50),
    round(p.angle % (Math.PI * 2)),
    Math.max(0, states.indexOf(p.state)),
    round(p.speed, 0, 14),
    // Off a board this slot carries the jetpack: worn 0.5, thrusting 1.
    // A crouch adds up to 0.2, below the thresholds older clients read.
    p.board
      ? round(p.ride, 0, 1)
      : round(
          (p.jet ? (p.thrust ? 1 : 0.5) : 0) +
            (p.thrust ? 0 : 0.2 * (p.crouch ?? 0)),
          0,
          1,
        ),
    round(p.lean, -1, 1),
    p.waving > 0 ? 1 : 0,
    round(p.y ?? 0, -20, 300),
    validLook(p.appearance) ? p.appearance : 0,
  ];
  const ride = p.bus ?? p.ion;
  const code = (ride?.car ?? ride?.trip)?.code;
  if (p.car)
    state.push(
      p.car.id,
      round(p.steer ?? 0, -1, 1),
      (p.car.brake ? 1 : 0) |
        (p.car.reverse ? 2 : 0) |
        (p.car.entry ? (p.car.entry.mode === "in" ? 4 : 8) : 0),
    );
  else if (code !== undefined)
    state.push(
      code,
      round(ride.x, -4, 4),
      round(ride.y, 0, 3),
      round(ride.z, -16, 16),
      round(ride.heading % (Math.PI * 2)),
      p.seated ? round(p.seatBlend, 0, 1) : 0,
    );
  else if (p.board?.kind === "bike") state.push(1);
  else if (holding(p)) state.push(p.sawing ? 3 : 2);
  else if (p.bending?.pull) state.push(4);
  return state;
}
export const carOf = (s) => (s?.length === 14 ? s[11] : -1);
export function rideOf(s) {
  if (s?.length !== 17) return null;
  const [code, x, y, z, heading, seat] = s.slice(11);
  return { code, x, y, z, heading, seat };
}
const validRide = (s) =>
  Number.isInteger(s[11]) &&
  s[11] >= 0 &&
  s[11] < rideLimit &&
  Math.abs(s[12]) <= 4 &&
  s[13] >= 0 &&
  s[13] <= 3 &&
  Math.abs(s[14]) <= 16 &&
  Math.abs(s[15]) <= 6.284 &&
  s[16] >= 0 &&
  s[16] <= 1;
const validCar = (id) => Number.isInteger(id) && id >= 0 && id < carCount;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function validSnapshot(s) {
  return (
    Array.isArray(s) &&
    (s.length === 9 ||
      ((s.length === 10 ||
        s.length === 11 ||
        (s.length === 12 && [1, 2, 3, 4].includes(s[11])) ||
        (s.length === 17 && validRide(s)) ||
        (s.length === 14 &&
          validCar(s[11]) &&
          Math.abs(s[12]) <= 1 &&
          Number.isInteger(s[13]) &&
          s[13] >= 0 &&
          s[13] < 16)) &&
        s[9] >= -20 &&
        s[9] <= 300)) &&
    typeof s[0] === "string" &&
    /^[A-Za-z0-9_-]{1,20}$/.test(s[0]) &&
    (s.length < 11 || validLook(s[10])) &&
    s.every((value, i) => i === 0 || i === 10 || Number.isFinite(value)) &&
    s[1] >= cityExtent[0] - 50 &&
    s[1] <= cityExtent[2] + 50 &&
    s[2] >= cityExtent[1] - 50 &&
    s[2] <= cityExtent[3] + 50 &&
    Math.abs(s[3]) <= 6.284 &&
    Number.isInteger(s[4]) &&
    !!states[s[4]] &&
    s[5] >= 0 &&
    s[5] <= 14 &&
    s[6] >= 0 &&
    s[6] <= 1 &&
    Math.abs(s[7]) <= 1 &&
    (s[8] === 1 || s[8] === 0)
  );
}

// Slot 6 carries the jetpack and crouch on foot, so check the state only.
const onFoot = (state) =>
  validSnapshot(state) &&
  !(state[4] >= 3 && state[4] <= 7) &&
  states[state[4]] !== "drive" &&
  carOf(state) < 0 &&
  !rideOf(state);

// The server supplies the sender's last accepted pose, never a second
// position in the request. Clients also check reach against their own jamb.
// Door keys use millimetres. Both axes can pass 1 km at Laurier and Uptown.
export function validDoorRequest(event, state) {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "open" &&
    typeof event[1] === "string" &&
    /^-?\d{1,7}\/-?\d{1,7}\/-?\d{1,5}\/\d{1,2}$/.test(event[1]) &&
    onFoot(state) &&
    state[0] === "world"
  );
}

// Only broadcast the sender's animation. A client cannot name another
// participant or apply a reaction to one through this packet.
export function validGesture(event, state) {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "gesture" &&
    [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].includes(event[1]) &&
    onFoot(state)
  );
}

// A player on foot asks to take the car another player is sitting in.
// The server finds the driver and checks they are both at the car.
export function validSteal(event, state) {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "steal" &&
    validCar(event[1]) &&
    onFoot(state)
  );
}
// The saw must be running beside a bay the client can reach. Steel bars
// bend by hand, so a bend needs only reach.
export function validCut(event, state) {
  const bay = Array.isArray(event) && fenceLines().get(event[1]);
  return (
    !!bay &&
    event.length === 3 &&
    event[0] === "cut" &&
    (event[2] === 1 || event[2] === -1) &&
    onFoot(state) &&
    state[0] === "world" &&
    state.length === 12 &&
    state[11] >= 2 &&
    state[11] <= 3 &&
    bayDistance(bay, state[1], state[2]) < 2.5
  );
}
export function validBend(event, state) {
  const bay = Array.isArray(event) && fenceLines().get(event[1]);
  return (
    !!bay &&
    bay[2] === "steel" &&
    event.length === 2 &&
    event[0] === "bend" &&
    onFoot(state) &&
    state[0] === "world" &&
    bayDistance(bay, state[1], state[2]) < 2.5
  );
}
export function canSteal(thief, driver, car) {
  return (
    validSnapshot(driver) &&
    carOf(driver) === car &&
    driver[0] === thief[0] &&
    driver[5] < 3 &&
    Math.hypot(driver[1] - thief[1], driver[2] - thief[2]) < 7
  );
}
