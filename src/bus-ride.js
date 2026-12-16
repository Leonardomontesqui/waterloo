import { Vector3 } from "three";
import { delta, groundY, Player } from "./motion.js";

const floor = 0.352;
const front = 4.897,
  rear = -1.137;
const kerb = -1.95;
const names = {
  1123: "Davis Centre",
  2515: "South Campus Hall",
  2516: "Environment",
  2530: "Quantum-Nano Centre",
  2518: "University Club",
  2519: "Hallman",
};
const seats = [];
for (const [x, from] of [
  [0.93, -1.365],
  [-0.93, 0.015],
])
  for (let z = from; z < 2.4; z += 0.46)
    seats.push({
      x,
      z,
      y: floor + 0.446,
      yaw: x > 0 ? -Math.PI / 2 : Math.PI / 2,
      approach: [Math.sign(x) * 0.45, z],
    });
const limit = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const mod = (a, n) => ((a % n) + n) % n;
const at = new Vector3();

function world(car, x, y, z) {
  const root = car.mesh.root;
  return at.set(x, y, z).applyQuaternion(root.quaternion).add(root.position);
}
function local(car, x, z) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const dx = x - car.x,
    dz = z - car.z;
  return [dx * c - dz * s, dx * s + dz * c];
}
function halt(p) {
  p.vx = p.vz = p.turn = p.lean = p.speed = p.pushX = p.pushZ = p.waving = 0;
  p.change("idle");
}
const remaining = (car) => car.hold - car.dwell;
const stopped = (car) =>
  !car.gone && !car.served && car.dwell > 0 && car.open > 0.95;

function walkTo(r, steps, after) {
  let x = r.x,
    z = r.z,
    length = 0;
  const legs = [];
  for (const [u, v] of steps) {
    const d = Math.hypot(u - x, v - z);
    if (d > 0.005) {
      legs.push({ x, z, u, v, start: length, d });
      length += d;
    }
    x = u;
    z = v;
  }
  return {
    legs,
    after,
    t: 0,
    length,
    duration: Math.max(0.18, length / 2.16 + 0.14),
  };
}

function transfer(r, dt) {
  const walk = r.walk;
  const { legs } = walk;
  walk.t += dt;
  if (walk.t >= walk.duration || !legs.length) {
    const end = legs.at(-1);
    if (end) {
      r.x = end.u;
      r.z = end.v;
    }
    r.walk = null;
    return walk.after;
  }
  const f = walk.t / walk.duration,
    a = Math.min(0.26, 0.14 / walk.duration);
  const path =
    ((f < a
      ? (f * f) / (2 * a)
      : f > 1 - a
        ? 1 - a - (1 - f) ** 2 / (2 * a)
        : f - a / 2) *
      walk.length) /
    (1 - a);
  const leg = legs.find((l) => path <= l.start + l.d) || legs.at(-1);
  const u = limit((path - leg.start) / leg.d, 0, 1);
  r.x = mix(leg.x, leg.u, u);
  r.z = mix(leg.z, leg.v, u);
  const target = Math.atan2(leg.u - leg.x, leg.v - leg.z);
  r.heading += limit(delta(r.heading, target), -10 * dt, 10 * dt);
}

function sit(p, seat) {
  const r = p.bus;
  halt(p);
  p.seatBlend = 0;
  p.seated = {
    kind: "bus",
    t: 0,
    leaving: false,
    target: { angle: r.car.angle + seat.yaw },
    local: seat,
    origin: [r.x, r.z],
    heading: r.heading,
  };
}

function seating(p, dt) {
  const s = p.seated,
    r = p.bus,
    seat = s.local;
  s.t = limit(s.t + dt * (s.leaving ? -1.54 : 1.16), 0, 1);
  const slide = ease((s.t - 0.123) / 0.733);
  r.x = mix(s.origin[0], seat.x, slide);
  r.z = mix(s.origin[1], seat.z, slide);
  r.heading = s.heading + delta(s.heading, seat.yaw) * ease(s.t / 0.673);
  s.target.angle = r.car.angle + seat.yaw;
  p.seatBlend = ease((s.t - 0.37) / 0.63);
  r.y = mix(floor, seat.y, p.seatBlend);
  if (s.t === 0 && s.leaving) {
    p.seated = null;
    p.seatBlend = 0;
    r.walk = walkTo(
      r,
      [
        [0, r.z],
        [0, rear],
        [-0.6, rear],
        [kerb, rear],
      ],
      "land",
    );
  }
}

function place(p, r = p.bus) {
  const pos = world(r.car, r.x, r.y, r.z);
  p.x = pos.x;
  p.z = pos.z;
  p.y = p.base = pos.y;
  p.angle = r.car.angle + r.heading;
}

function clear(p) {
  p.bus = null;
  p.seated = null;
  p.seatBlend = 0;
  halt(p);
}

function land(p) {
  const r = p.bus,
    car = r.car;
  if (car.mesh) {
    const pos = world(car, kerb, floor, r.z < 1.9 ? rear : front);
    p.x = pos.x;
    p.z = pos.z;
    p.y = p.base = groundY(pos.x, pos.z, car.y + 0.4);
    p.angle = car.angle - Math.PI / 2;
  }
  clear(p);
}

export function busActions(plan, buses) {
  const { stops } = plan;
  const L = plan.road.length;

  function nearestBus(p) {
    if (
      p.bus ||
      p.ion ||
      p.indoor ||
      p.board ||
      p.car ||
      p.seated ||
      p.tap ||
      p.down ||
      p.air ||
      p.hop
    )
      return;
    for (const car of buses) {
      if (!car.mesh?.root.visible || !stopped(car) || remaining(car) < 2)
        continue;
      if (Math.abs(p.y - car.y) > 1.3) continue;
      const [x, z] = local(car, p.x, p.z);
      if (x > -1.2 || x < -3.2 || Math.abs(z - front) > 1.3) continue;
      return car;
    }
  }

  function board(p, car, peers) {
    const taken = [...(peers?.values?.() ?? [])].filter(
      (o) => o.zone === "world",
    );
    const free = seats
      .filter((seat) => {
        const pos = world(car, seat.x, seat.y, seat.z);
        return !taken.some(
          (o) =>
            Math.hypot(o.x - pos.x, o.z - pos.z) < 0.4 &&
            Math.abs((o.y ?? 0) - pos.y) < 0.8,
        );
      })
      .sort(
        (a, b) => Math.hypot(a.x, a.z - front) - Math.hypot(b.x, b.z - front),
      );
    const seat = free[0] ?? seats[0];
    const [x, z] = local(car, p.x, p.z);
    const r = (p.bus = {
      car,
      x,
      z,
      y: floor,
      heading: p.angle - car.angle,
      yaw: car.angle,
      rolled: false,
    });
    r.walk = walkTo(
      r,
      [[-0.8, front - 0.2], [0, front - 0.7], [0, seat.z], seat.approach],
      seat,
    );
    p.vx = p.vz = p.turn = p.pushX = p.pushZ = p.waving = p.lean = 0;
    p.change("walk");
  }

  function step(p, dt) {
    const r = p.bus;
    if (!r || dt <= 0) return;
    const car = r.car;
    if (car.gone || !car.mesh) return land(p);
    if (car.v > 1) r.rolled = true;
    const x = r.x,
      z = r.z;
    if (p.seated) seating(p, dt);
    else if (r.walk) {
      if (r.walk.after === "land" && !stopped(car)) return land(p);
      const done = transfer(r, dt);
      if (done === "land") return land(p);
      if (done) sit(p, done);
    }
    place(p);
    const moving = Math.hypot(r.x - x, r.z - z);
    p.time += dt;
    p.speed = p.seated ? 0 : Math.min(2.78, moving / dt);
    p.change(p.speed < 0.095 ? "idle" : "walk");
    if (moving)
      p.stride = (p.stride + moving / Player.strideLength(p.speed)) % 1;
  }

  function sync(p) {
    const r = p.bus;
    if (!r) return 0;
    if (!r.car.mesh) return 0;
    place(p);
    const turn = delta(r.yaw, r.car.angle);
    r.yaw = r.car.angle;
    return turn;
  }

  function prompt(p, peers) {
    const r = p.bus;
    if (r) {
      const s = p.seated;
      if (!s || s.leaving || s.t < 1 || !r.rolled) return;
      if (!stopped(r.car) || remaining(r.car) < 5) return;
      return {
        label: "Get off",
        use() {
          if (p.bus !== r || p.seated?.kind !== "bus") return;
          if (!stopped(r.car)) return;
          p.seated.leaving = true;
        },
      };
    }
    const car = nearestBus(p);
    if (car)
      return {
        label: "Board bus",
        use() {
          if (nearestBus(p) === car) board(p, car, peers);
        },
      };
  }

  function label(p) {
    const car = p.bus?.car;
    if (!car) return;
    if (car.line) {
      if (car.stop) return remaining(car) < 3 ? "Doors closing" : car.stop.name;
      return "Next stop " + car.next.name;
    }
    if (car.dwell > 0 && !car.served) {
      if (remaining(car) < 3) return "Doors closing";
      const here = stops.find(
        (stop) => Math.abs(mod(stop.u - car.u + L / 2, L) - L / 2) < 1,
      );
      if (here) return names[here.id];
    }
    let best = Infinity,
      next;
    for (const stop of stops) {
      const gap = mod(stop.u - car.u + (car.served ? -0.75 : 0.75), L);
      if (gap < best) {
        best = gap;
        next = stop;
      }
    }
    return next && "Next stop " + names[next.id];
  }

  function camera(p, camera, yaw, pitch) {
    const r = p.bus;
    const rel = yaw - r.car.angle;
    const sin = Math.sin(rel),
      cos = Math.cos(rel);
    const seat = p.seatBlend || 0;
    let distance = Math.min(
      2.16,
      (1.05 - Math.sign(sin) * r.x) / Math.max(0.001, Math.abs(sin)),
      (cos > 0 ? 5.6 - r.z : 5.3 + r.z) / Math.max(0.001, Math.abs(cos)),
    );
    if (Math.abs(r.x) > 1.0) distance = 0;
    distance *= ease((distance - 0.64) / 0.41);
    const visible = distance > 0.73;
    const base = p.y - (r.y - floor);
    const height = (visible ? 1.358 : 1.608) - seat * 0.485;
    const h = limit(height + Math.sin(pitch) * distance, 0.658, 1.85);
    const d = distance * Math.cos(pitch);
    camera.position.set(
      p.x + Math.sin(yaw) * d,
      base + h,
      p.z + Math.cos(yaw) * d,
    );
    camera.rotation.set(
      d < 0.01 ? -pitch : -Math.atan2(h - height, d),
      yaw,
      0,
      "YXZ",
    );
    return visible;
  }

  function carry(o, ride) {
    const car = buses.find((bus) => bus.code === ride.code);
    if (!car?.mesh?.root.visible) return false;
    place(o, { ...ride, car });
    return true;
  }

  return {
    prompt,
    step,
    sync,
    label,
    camera,
    carry,
    leave: (p) => p.bus && clear(p),
  };
}
