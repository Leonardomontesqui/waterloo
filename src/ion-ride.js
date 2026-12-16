import { Vector3 } from "three";
import { boardingCentre, deck, location, point } from "./island.js";
import { hospital } from "./hospital-platform.js";
import { allen } from "./ion-allen-route.js";
import { square, willis, uptownPlatform } from "./ion-uptown.js";
import { parkCentre, parkDeck, parkLocation, parkPoint } from "./ion-park.js";
import { research, northfield, conestoga } from "./ion-north-route.js";
import { conestogaLevel } from "./conestoga-station.js";
import {
  clampIon,
  throughDoor,
  ionCenters,
  ionSeats,
  ionFloor,
} from "./ion-model.js";
import { delta, Player } from "./motion.js";
import { trainCode } from "./ride-code.js";

const stops = {
  research,
  northfield,
  conestoga,
  allen,
  hospital,
  willis,
  square,
  uw: {
    name: "University of Waterloo",
    centre: boardingCentre,
    point,
    deck,
    location,
  },
  park: {
    name: "Laurier–Waterloo Park",
    centre: parkCentre,
    point: parkPoint,
    location: parkLocation,
    deck: parkDeck,
  },
};
const limit = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const yawAt = (trip, z) => trip.model.cars[section(z)].rotation.y;
// Switch frames just inside the tactile strip. The terminal platforms
// flank the two tracks and their survey axis points into the buffers.
const edge = 0.12;
const gap = (site) =>
  site.edge == null ? 1.51 : Math.abs(site.offset - site.edge);
const depthAt = (site, side, r) =>
  site === conestoga ? -side * r - site.edge : (site.edge ?? 2.3) + side * r;
const lateral = (site, side, depth) =>
  site === conestoga
    ? -side * (site.edge + depth)
    : side * (depth - (site.edge ?? 2.3));
const deckAt = (site, x, z) =>
  site === conestoga ? conestogaLevel(x, z) : site.deck;
const body = 1.335;
const seatList = ionSeats.map((seat) => ({
  ...seat,
  z: seat.z + ionCenters[seat.car],
  approach: [seat.approach[0], seat.approach[1] + ionCenters[seat.car]],
}));

function platform(p, extended, reach = 0) {
  let stop;
  if (p.x > 307 && p.x < 327 && p.z > -160 && p.z < -79) stop = "uw";
  else if (p.x > 568 && p.x < 609 && p.z > 522 && p.z < 599) stop = "park";
  else if (extended && p.x > 1276 && p.x < 1325 && p.z > 1994 && p.z < 2078)
    stop = "allen";
  else if (extended && p.x > 1596 && p.x < 1662 && p.z > 2478 && p.z < 2556)
    stop = "hospital";
  else if (extended && p.z < -1000) {
    if (p.x > 419 && p.x < 470 && p.z > -1146 && p.z < -1051) stop = "research";
    else if (p.x > 1343 && p.x < 1374 && p.z > -2640 && p.z < -2520)
      stop = "northfield";
    else if (p.x > 2387 && p.x < 2416 && p.z > -2211 && p.z < -2124)
      stop = "conestoga";
    else return;
  } else {
    const site = uptownPlatform(p.x, p.z);
    if (!site) return;
    stop = site === square ? "square" : "willis";
  }
  const site = stops[stop];
  const [s, r] = site.location(p.x, p.z);
  if (s < 0 || s > (site.length ?? 79.06)) return;
  const side = site.direction ?? (r < 0 ? 1 : -1);
  const depth = depthAt(site, side, r);
  if (depth < -reach || depth > (site.width ?? 4.6)) return;
  const z = site === conestoga ? site.centre - s : s - site.centre;
  return { stop, side, depth, r, s, z };
}

function section(z) {
  if (z > 7.75) return 0;
  if (z > 2.5) return 1;
  if (z >= -2.5) return 2;
  return z >= -7.75 ? 3 : 4;
}
const joints = [7.75, 2.5, -2.5, -7.75];
const pos = new Vector3(),
  next = new Vector3();

// Coordinates are relative to each rigid body, including its pitch. Only the
// flexible gangway interpolates two frames. Motion of the whole train must
// never contribute to the passenger's stride or steering.
function place(p, r = p.ion) {
  const { trip, x, z, y } = r;
  const car = section(z);
  const cars = trip.model.cars;
  pos.set(x, y, z - ionCenters[car]).applyMatrix4(cars[car].matrix);
  let yaw = cars[car].rotation.y;
  const other = z > ionCenters[car] ? car - 1 : car + 1;
  const distance = Math.abs(z - joints[Math.min(car, other)]);
  if (distance < 0.27) {
    const w = ease((0.27 - distance) / 0.54);
    next.set(x, y, z - ionCenters[other]).applyMatrix4(cars[other].matrix);
    pos.lerp(next, w);
    yaw += w * delta(yaw, cars[other].rotation.y);
  }
  p.x = pos.x;
  p.z = pos.z;
  p.y = pos.y;
  p.base = p.y;
  p.angle = yaw + r.heading;
}

function follow(p, step, moving) {
  place(p);
  p.time += step;
  p.speed = Math.min(2.78, moving / step);
  p.change(p.speed < 0.095 ? "idle" : "walk");
  if (moving) p.stride = (p.stride + moving / Player.strideLength(p.speed)) % 1;
}

function nearestSeat(r) {
  let seat,
    best = Infinity;
  for (const target of seatList) {
    const dx = target.x - r.x,
      dz = target.z - r.z;
    if (Math.abs(dz) > 1.43) continue;
    const cost =
      dx * dx +
      dz * dz -
      0.3 * (dx * Math.sin(r.heading) + dz * Math.cos(r.heading));
    if (cost < best) {
      seat = target;
      best = cost;
    }
  }
  return seat;
}
function halt(p) {
  p.vx = p.vz = p.turn = p.lean = p.speed = p.pushX = p.pushZ = p.waving = 0;
  p.change("idle");
}

// Only sitting down uses an assisted walk along the aisle.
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

function board(p, trip, at) {
  const heading = yawAt(trip, at.z);
  const c = Math.cos(heading),
    s = Math.sin(heading);
  // Rotate the existing walking velocity into the car. No forced path to
  // a door centre, change of facing, or restart of the gait cycle.
  p.ion = {
    trip,
    platform: at.stop,
    validated: !!p.ionPass,
    side: at.side,
    x: at.side * (at.depth + gap(stops[at.stop])),
    z: at.z,
    y: ionFloor,
    heading: p.angle - heading,
    vx: p.vx * c - p.vz * s,
    vz: p.vx * s + p.vz * c,
  };
  p.vx = p.vz = p.turn = p.pushX = p.pushZ = p.waving = 0;
  p.lean = 0;
  p.ionPass = false;
}

function sit(p, target) {
  const r = p.ion;
  halt(p);
  p.seatBlend = r.vx = r.vz = 0;
  p.seated = {
    kind: "ion",
    t: 0,
    leaving: false,
    target: { angle: yawAt(r.trip, target.z) + target.yaw },
    local: target,
    origin: [r.x, r.z],
    heading: r.heading,
  };
}

function seating(p, dt, input) {
  const s = p.seated;
  if (s.t === 1 && Math.hypot(input.x, input.y) > 0.34) s.leaving = true;
  const r = p.ion,
    target = s.local;
  s.t = limit(s.t + dt * (s.leaving ? -1.54 : 1.16), 0, 1);
  const slide = ease((s.t - 0.123) / 0.733);
  r.x = mix(s.origin[0], target.x, slide);
  r.z = mix(s.origin[1], target.z, slide);
  r.heading = s.heading + delta(s.heading, target.yaw) * ease(s.t / 0.673);
  s.target.angle = yawAt(r.trip, target.z) + target.yaw;
  p.seatBlend = ease((s.t - 0.37) / 0.63);
  r.y = mix(ionFloor, target.y, p.seatBlend);
  if (s.t === 0 && s.leaving) p.seated = null;
}

function leave(p) {
  if (!p.ion) return;
  p.ion = null;
  p.seated = null;
  p.seatBlend = 0;
  halt(p);
}
// Both coordinates and velocity travel back to the platform. If the tab
// was asleep while the doors shut, use the original stop and the side of
// the threshold the rider was on, not the new position of the train.
function land(p, r, stopped = false) {
  const site = stops[r.platform];
  const axis = site === conestoga ? -1 : 1;
  const s = site.centre + axis * r.z;
  const depth = stopped ? edge : r.side * r.x - gap(site);
  const across = lateral(site, r.side, depth);
  const [x, z] = site.point(s, across);
  const [u, v] = site.point(s + axis, across);
  p.ion = null;
  p.x = x;
  p.z = z;
  p.base = p.y = deckAt(site, x, z);
  if (stopped) halt(p);
  else {
    p.vx = (v - z) * r.vx + (u - x) * r.vz;
    p.vz = (v - z) * r.vz - (u - x) * r.vx;
  }
}

function transfer(p, dt) {
  const r = p.ion,
    walk = r.walk;
  const { legs } = walk;
  walk.t += dt;
  if (walk.t >= walk.duration) {
    const end = legs.at(-1);
    r.x = end.u;
    r.z = end.v;
    r.walk = null;
    sit(p, walk.target);
    return;
  }
  // Short acceleration ramps leave a constant gait through the open doorway.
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

function stroll(r, input, yaw, dt) {
  const mag = Math.min(1, Math.hypot(input.x, input.y));
  const moving = mag > 0.05;
  const heading = moving
    ? yaw + Math.atan2(-input.x, input.y) + Math.PI - yawAt(r.trip, r.z)
    : r.heading;
  const diff = delta(r.heading, heading);
  r.heading += limit(diff, -8.9 * dt, 8.9 * dt);
  const speed = moving ? mag * 1.78 * Math.max(0, Math.cos(diff)) : 0;
  const dx = speed * Math.sin(heading) - r.vx,
    dz = speed * Math.cos(heading) - r.vz;
  const m = Math.min(1, (dt * (moving ? 9.2 : 14)) / (Math.hypot(dx, dz) || 1));
  r.vx += dx * m;
  r.vz += dz * m;
  const { side, open, stop } = r.trip;
  const x = r.x + r.vx * dt,
    z = r.z + r.vz * dt;
  const along = side * x;
  // Resolve against the jamb instead of snapping sideways through a seat
  // if the stick turns down the length of the train while in the doorway.
  const sliding =
    along > 0.947 && throughDoor(r.z, open) && !throughDoor(z, open);
  const nextZ = sliding ? r.z : z;
  if (sliding) r.vz = 0;
  [r.x, r.z] = clampIon(x, nextZ, side > 0 ? open : 0, side < 0 ? open : 0);
  if (Math.abs(x - r.x) > 1e-6) r.vx = 0;
  if (Math.abs(z - r.z) > 1e-6) r.vz = 0;
  r.side = side;
  r.platform = side * r.x > body ? stop : null;
}

function step(p, dt, input, yaw) {
  if (dt <= 0 || !p.ion) return;
  const r = p.ion,
    x = r.x,
    z = r.z;
  if (
    r.platform &&
    (r.trip.stop !== r.platform ||
      r.trip.side !== r.side ||
      !throughDoor(r.z, r.trip.open))
  ) {
    land(p, r, true);
    return;
  }
  const sitting = !!p.seated;
  if (sitting) seating(p, dt, input);
  else if (r.walk) transfer(p, dt);
  else stroll(r, input, yaw, dt);
  follow(p, dt, sitting ? 0 : Math.hypot(r.x - x, r.z - z));
  if (
    r.platform &&
    r.side * r.x >= gap(stops[r.platform]) + edge &&
    r.vx * r.side > 0
  )
    land(p, r);
}

// The camera is clipped to the cabin along the requested orbit ray. Through
// the sill, and when backed against a pane, use the passenger's own eyeline.
function camera(p, camera, yaw, pitch) {
  const r = p.ion;
  const rel = yaw - yawAt(r.trip, r.z);
  const sin = Math.sin(rel),
    cos = Math.cos(rel);
  const seat = p.seatBlend || 0;
  let distance = Math.min(
    2.16,
    (1.022 - Math.sign(sin) * r.x) / Math.max(0.001, Math.abs(sin)),
    (12.89 - Math.sign(cos) * r.z) / Math.max(0.001, Math.abs(cos)),
  );
  if (Math.abs(r.x) > 0.98) distance = 0;
  distance *= ease((distance - 0.64) / 0.41);
  const visible = distance > 0.73;
  const floor = p.y - (r.y - ionFloor);
  const height = (visible ? 1.358 : 1.608) - seat * 0.485;
  const h = limit(height + Math.sin(pitch) * distance, 0.658, 1.965);
  const d = distance * Math.cos(pitch);
  camera.position.set(
    p.x + Math.sin(yaw) * d,
    floor + h,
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

function cabinAction(p) {
  const r = p.ion;
  if (r.walk || p.seated?.leaving) return;
  if (p.seated)
    return {
      label: "Stand up",
      use() {
        if (p.seated?.kind === "ion") p.seated.leaving = true;
      },
    };
  if (Math.abs(r.x) > 0.95) return;
  const target = nearestSeat(r);
  if (target)
    return {
      label: "Sit down",
      use() {
        if (p.ion !== r || r.walk || p.seated) return;
        r.vx = r.vz = 0;
        const walk = walkTo(
          r,
          [[0, r.z], [0, target.approach[1]], target.approach],
          "seat",
        );
        if (walk.length < 0.085) sit(p, target);
        else {
          r.walk = walk;
          walk.target = target;
        }
      },
    };
}

export function passengerActions(trips) {
  const extended = trips[0]?.line.conestoga != null;
  function cross(p, fromX, fromZ, notify) {
    if (p.ion || p.indoor || p.board || p.car || p.seated || p.tap) return;
    const at = platform(p, extended, edge);
    if (!at || at.depth > edge) return;
    const site = stops[at.stop];
    const [, before] = site.location(fromX, fromZ);
    const from = depthAt(site, at.side, before);
    if (from <= at.depth || from < 0) return;
    // Keep the crossings and both ramps independent of the level edge.
    const along = at.s;
    if (
      site === hospital
        ? hospital.rise(along) < hospital.deck
        : along < 6.52 || along > (site.length ? site.length - 6.52 : 70.42)
    )
      return;
    if (
      !p.down &&
      !p.action &&
      !p.air &&
      !p.hop &&
      Math.abs(p.y - deckAt(site, fromX, fromZ)) < 0.11
    ) {
      const trip = trips.find(
        (t) =>
          t.visible &&
          t.stop === at.stop &&
          t.side === at.side &&
          throughDoor(at.z, t.open),
      );
      if (trip) {
        board(p, trip, at);
        if (at.stop === "hospital" && trip.direction > 0)
          notify?.("Stay aboard to return toward Conestoga");
        else if (!extended && at.stop === "willis")
          notify?.("Stay aboard to return via Waterloo Public Square");
        else if (!extended && trip.direction < 0 && at.stop === "uw")
          notify?.("This train returns on the opposite track");
        return;
      }
    }
    // Keep along-platform motion even when pushing into a shut leaf.
    const [x, z] = site.point(along, lateral(site, at.side, edge));
    p.x = x;
    p.z = z;
    if (!p.air) p.y = p.base = deckAt(site, x, z);
  }
  function prompt(p) {
    if (p.ion) return cabinAction(p);
  }
  function label(p) {
    if (p.ion) {
      const { trip: t } = p.ion;
      if (t.stop) return t.warning ? "Doors closing" : stops[t.stop].name;
      const next = t.nextStop();
      if (next) return "Next stop " + stops[next].name;
      if (t.direction < 0) return "Returning to campus";
      return extended
        ? "Turning back toward Conestoga"
        : "Returning via Waterloo Public Square";
    }
    const at = platform(p, extended);
    if (!at) return;
    if (Math.abs(at.r) < 0.6) return stops[at.stop].name;
    let wait = Infinity,
      name;
    for (const t of trips) {
      const terminal = at.stop === "conestoga";
      if (!terminal && t.direction !== at.side) continue;
      name = extended
        ? (terminal || t.direction > 0) && at.stop !== "hospital"
          ? hospital.name
          : conestoga.name
        : t.destination;
      if (t.stop === at.stop && t.side === at.side) {
        if (t.accepting) return "Board now to " + name;
        if (t.seconds < 5) return "Doors closing";
        return "Train to " + name + " arriving";
      }
      wait = Math.min(wait, t.until(at.stop, at.side));
    }
    if (!Number.isFinite(wait)) return stops[at.stop].name;
    return "Train to " + name + " in " + Math.ceil(wait) + " s";
  }
  // A train that has just turned back runs under its return trip.
  function carry(o, ride) {
    const own = trips[ride.code - trainCode];
    const trip = [own, own?.returnTrip].find(
      (t) =>
        t?.visible && Math.hypot(t.position.x - o.x, t.position.z - o.z) < 45,
    );
    if (!trip) return false;
    place(o, { ...ride, trip });
    return true;
  }
  return {
    prompt,
    cross,
    carry,
    step,
    label,
    camera,
    leave,
    sync: (p) => p.ion && place(p),
    fade: (p) => p.ion?.trip.fade || 0,
  };
}
