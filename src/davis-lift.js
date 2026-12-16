// ELV 1819 and 0819 occupy the same shaft opposite circulation. Its
// opening is offset toward the west. Both panels stack at the long jamb.
import { Build, PI, textures as t } from "./build";
import { basement, liftCut } from "./davis-basement-floor.js";
import { decks } from "./davis-floor.js";
import { trip, walkPassenger } from "./lift-trip.js";

const x = 225.284,
  z = -91.306,
  opening = 0.89;
const left = 224.28,
  right = 226.91,
  rear = -88.921;
const [[cutX, cutZ], , [farX, farZ]] = liftCut;
const satin = 0xb9b9b2,
  shadow = 0x373635;
const floors = [basement, decks[0]];

function entrance(b, h, lower) {
  const height = lower ? 3.045 : 3.84;
  const wall = 0xe2ded2;
  const lintel = 2.117;
  const l = x - opening * 0.5,
    r = x + opening * 0.5;
  const mid = (left + right) / 2,
    depth = rear - z,
    w = right - left;
  const sill = h + 0.012;
  b.box(mid, h + height / 2, (farZ + rear) / 2, w, height, rear - farZ, wall);
  for (const [a, c] of [
    [left, cutX],
    [farX, right],
  ]) {
    b.box(
      (a + c) * 0.5,
      h + height / 2,
      (z + farZ) * 0.5,
      c - a,
      height,
      farZ - z,
      wall,
    );
    b.box(
      (a + c) * 0.5 + (a === left ? -1 : 1) * ((c - a) / 2 - 0.006),
      h + 0.065,
      (z + rear) / 2,
      0.023,
      0.13,
      depth,
      shadow,
    );
  }
  b.box(mid, h + 0.066, rear + 0.008, w, 0.132, 0.019, shadow);
  // The wall has a hollow return for the two sliding leaves. The painted
  // reveals stop short of the door runners, including in the open state.
  for (const [a, c] of [
    [cutX, l],
    [r, farX],
  ]) {
    b.box((a + c) / 2, h + lintel / 2, z + 0.026, c - a, lintel, 0.052, wall);
    b.box(
      (a + c) / 2,
      h + lintel / 2,
      cutZ - 0.019,
      c - a,
      lintel,
      0.038,
      shadow,
    );
  }
  for (const [a, c] of [
    [left, l - 0.0755],
    [r + 0.0755, right],
  ])
    b.box((a + c) / 2, h + 0.064, z - 0.008, c - a, 0.128, 0.016, shadow);
  b.box(
    (cutX + farX) / 2,
    h + (height + lintel) / 2,
    (z + cutZ) / 2,
    farX - cutX,
    height - lintel,
    cutZ - z,
    wall,
  );
  b.box(
    x,
    sill,
    (z + cutZ) / 2,
    opening,
    0.023,
    cutZ - z,
    satin,
    0,
    0,
    0,
    t.zinc,
  );
  for (const offset of [0.073, 0.121])
    b.box(x, sill + 0.012, z + offset, opening, 0.003, 0.009, shadow);
  for (const e of [l, r]) {
    const side = e === l ? -1 : 1;
    b.box(
      e + side * 0.038,
      h + 1.065,
      z - 0.009,
      0.075,
      2.13,
      0.081,
      satin,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      e + side * 0.063,
      h + 1.072,
      z - 0.052,
      0.006,
      2.105,
      0.008,
      0x817d76,
    );
  }
  b.box(
    x,
    h + 2.169,
    z - 0.011,
    opening + 0.154,
    0.078,
    0.077,
    satin,
    0,
    0,
    0,
    t.zinc,
  );
  const label = lower ? "B1" : "1";
  b.box(x, h + 2.363, z - 0.012, 0.294, 0.139, 0.031, satin, 0, 0, 0, t.zinc);
  b.panel(
    x,
    h + 2.363,
    z - 0.029,
    0.255,
    0.101,
    PI,
    (g, w, h) => {
      g.fillStyle = "#171a20";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffb662";
      g.font = "600 39px monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(label, w / 2, h * 0.54);
    },
    128,
  );
  // One call station on the long jamb. The chevron points toward the
  // other floor, with the landing number shown over the landing.
  b.box(
    r + 0.291,
    h + 1.112,
    z - 0.016,
    0.121,
    0.262,
    0.032,
    satin,
    0,
    0,
    0,
    t.zinc,
  );
  b.pole(
    r + 0.291,
    h + 1.105,
    z - 0.037,
    0.047,
    0.011,
    shadow,
    0,
    PI / 2,
    0,
    t.zinc,
  );
  b.pole(
    r + 0.291,
    h + 1.105,
    z - 0.045,
    0.034,
    0.007,
    0xeee4d2,
    0,
    PI / 2,
    0,
    t.painted,
  );
  b.panel(
    r + 0.291,
    h + 1.175,
    z - 0.035,
    0.04,
    0.027,
    PI,
    (g, w, h) => {
      g.fillStyle = "#353532";
      g.beginPath();
      g.moveTo(0, lower ? h : 0);
      g.lineTo(w, lower ? h : 0);
      g.lineTo(w * 0.5, lower ? 0 : h);
      g.fill();
    },
    48,
  );
  return leaves(h, 0);
}
function leaves(y, offset) {
  const pair = [0, 1].map((i) => {
    const b = new Build(Infinity);
    const half = opening / 2;
    b.box(0, 1.071, 0, half + 0.006, 2.091, 0.032, satin, 0, 0, 0, t.zinc);
    b.box(-half * 0.5, 1.071, 0, 0.008, 2.091, 0.036, shadow, 0, 0, 0, t.zinc);
    const mesh = b.finish();
    mesh.position.set(0, y, z + offset + 0.077 + 0.046 * i);
    return mesh;
  });
  return {
    pair,
    open(amount) {
      for (let i = 0; i < 2; i++)
        pair[i].position.x =
          x +
          opening * (i * 0.5 - 0.25) +
          amount * ((1 - i * 0.5) * opening + 0.009);
    },
  };
}
function cabin() {
  const b = new Build(Infinity);
  const l = cutX + 0.045,
    r = farX - 0.045,
    front = cutZ + 0.027,
    back = farZ - 0.047;
  const mid = (l + r) / 2,
    width = r - l,
    depth = back - front,
    axis = (front + back) / 2;
  const blue = 0x3c4b5e;
  b.box(mid, -0.034, axis, width, 0.092, depth, 0x454441);
  b.box(mid, 2.358, axis, width, 0.059, depth, 0xe1dbcc);
  // Slotted steel returns, a laminated back and continuous grab rails.
  for (const [a, s] of [
    [l, 1],
    [r, -1],
  ]) {
    b.box(a, 1.174, axis, 0.042, 2.333, depth, 0xc8c5be, 0, 0, 0, t.painted);
    b.box(a + s * 0.021, 0.078, axis, 0.025, 0.135, depth - 0.083, shadow);
    b.box(
      a + s * 0.075,
      0.913,
      axis,
      0.035,
      0.051,
      depth - 0.294,
      satin,
      0,
      0,
      0,
      t.zinc,
    );
    for (const off of [-0.58, 0.58])
      b.box(a + s * 0.049, 0.909, axis + off, 0.061, 0.037, 0.049, shadow);
    b.box(
      a + s * 0.266,
      2.321,
      axis,
      0.211,
      0.021,
      1.389,
      0xfff3df,
      0,
      0,
      0,
      t.lit,
    );
  }
  b.box(mid, 1.174, back, width, 2.341, 0.067, blue, 0, 0, 0, t.painted);
  for (const off of [-0.43, 0, 0.43])
    b.box(mid + off, 1.219, back - 0.035, 0.008, 2.207, 0.01, shadow);
  b.box(
    mid,
    0.91,
    back - 0.104,
    width - 0.263,
    0.054,
    0.04,
    satin,
    0,
    0,
    0,
    t.zinc,
  );
  for (const off of [-0.71, 0.71])
    b.box(mid + off, 0.908, back - 0.068, 0.05, 0.039, 0.07, shadow);
  for (const [a, c] of [
    [l, x - opening / 2],
    [x + opening / 2, r],
  ])
    b.box((a + c) / 2, 1.176, front, c - a, 2.32, 0.06, satin, 0, 0, 0, t.zinc);
  b.box(x, 2.226, front, opening, 0.203, 0.06, satin, 0, 0, 0, t.zinc);
  b.box(
    x,
    0.001,
    (cutZ + front) / 2,
    opening,
    0.021,
    front - cutZ,
    satin,
    0,
    0,
    0,
    t.zinc,
  );
  b.box(
    x + 0.695,
    1.19,
    front + 0.032,
    0.273,
    1.294,
    0.021,
    0x343636,
    0,
    0,
    0,
    t.painted,
  );
  for (const yy of [0.93, 1.08]) {
    b.pole(
      x + 0.714,
      yy,
      front + 0.054,
      0.055,
      0.023,
      satin,
      0,
      PI / 2,
      0,
      t.zinc,
    );
    b.pole(
      x + 0.714,
      yy,
      front + 0.068,
      0.037,
      0.008,
      0xcbc6bb,
      0,
      PI / 2,
      0,
      t.painted,
    );
  }
  const display = b.panel(
    x + 0.691,
    1.548,
    front + 0.048,
    0.195,
    0.119,
    0,
    () => {},
    128,
  );
  const mesh = b.finish();
  const doors = leaves(0, 0.194);
  mesh.add(...doors.pair);
  mesh.visible = false;
  mesh.traverse((o) => {
    o.castShadow = false;
  });
  let floor;
  function move(y, amount, n) {
    mesh.position.y = y;
    mesh.visible = true;
    doors.open(amount);
    if (n === floor) return;
    floor = n;
    const m = display.material.map,
      g = m.image.getContext("2d");
    g.fillStyle = "#13191f";
    g.fillRect(0, 0, 128, 80);
    g.textAlign = "center";
    g.fillStyle = "#ffa44a";
    g.font = "bold 54px monospace";
    g.fillText(n ? "1" : "B1", 64, 61);
    m.needsUpdate = true;
  }
  return { mesh, move };
}
export function installDavisLift(world) {
  const b = new Build(Infinity),
    car = cabin();
  const landings = floors.map((level, i) => entrance(b, level, i === 0));
  const assembly = b.finish();
  assembly.name = "Davis library · 0819 / 1819";
  for (const landing of landings) {
    assembly.add(...landing.pair);
    landing.open(0);
  }
  assembly.add(car.mesh);
  assembly.userData.range = 49;
  assembly.userData.center = assembly.position.clone().set(x, 0, z);
  world.group.add(assembly);
  world.walls
    .between(basement - 0.3, 2.39)
    .rect((left + right) / 2, (z + rear) / 2, right - left, rear - z);
  let ride;
  function at(p) {
    if (
      ride ||
      p.board ||
      p.z > z ||
      p.z < z - 2.01 ||
      p.x < x - 0.925 ||
      p.x > x + 1.22
    )
      return;
    if (Math.abs(p.y - basement) < 0.1) return "Main floor";
    if (Math.abs(p.y - decks[0]) < 0.1) return "Basement";
  }
  function call(p, tone) {
    const destination = at(p);
    if (!destination) return;
    const from = p.y < -1 ? 0 : 1,
      to = 1 - from;
    ride = {
      from,
      to,
      destination,
      tone,
      time: 0,
      path: trip(z - p.z, p.x - x, floors[from], floors[to]),
    };
    p.speed = p.vx = p.vz = p.lean = p.waving = 0;
    p.change("idle");
    tone(621, 0.139);
  }
  function cancel() {
    if (!ride) return;
    landings.forEach((s) => s.open(0));
    car.mesh.visible = false;
    ride = undefined;
  }
  function advance(p, dt) {
    const s = ride;
    const time = (s.time += dt);
    const a = s.path.at(time);
    if (time - dt < s.path.stop && time >= s.path.stop) s.tone(778, 0.192);
    landings[s.from].open(a.origin);
    landings[s.to].open(a.destination);
    car.move(a.y, a.door, +(a.y > (basement + decks[0]) / 2));
    // Rotate the common lift ride from the east-facing Porter lift to
    // this north-facing landing, including the passenger's turn inside.
    a.heading += PI / 2;
    walkPassenger(p, dt, x + a.v, z - a.u, a);
    s.camera = a;
    if (time >= s.path.duration) cancel();
  }
  return {
    at,
    call,
    advance,
    cancel,
    get moving() {
      return !!ride;
    },
    get destination() {
      return ride?.destination;
    },
    get camera() {
      return ride?.camera;
    },
  };
}
