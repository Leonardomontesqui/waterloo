import { smoothstep } from "./ease.js";
import { delta } from "./motion.js";
import { point, cos, sin, heightAt } from "./island.js";
import { allenReaders } from "./allen-station-seats.js";
import { hospitalReaders } from "./hospital-station-seats.js";
import { uptownReaders } from "./ion-uptown.js";
import { parkPoint, parkSin, parkCos, parkRise } from "./ion-park.js";
import { conestoga } from "./ion-north-route.js";
import { researchReaders } from "./ion-research.js";
import { northfieldReaders } from "./ion-northfield.js";

// The two stainless readers face arriving pedestrians. The central
// machines are back to back, staggered along the length of the platform.
function devices(stations, point, heightAt, sin, cos) {
  return stations.map(([s, side, machine = false]) => {
    const [x, z] = point(
      s + (machine ? 0 : 0.007 * side),
      machine ? 0.413 * side : 0,
    );
    return {
      machine,
      x,
      z,
      y: heightAt(s) + (machine ? 1.364 : 1.078),
      nx: (machine ? cos : sin) * side,
      nz: (machine ? -sin : cos) * side,
    };
  });
}
export const readers = devices(
  [
    [6.196, -1],
    [70.871, 1],
    [28.032, -1, true],
    [30.424, 1, true],
  ],
  point,
  heightAt,
  sin,
  cos,
);

export const parkReaders = devices(
  [
    [5.41, -1],
    [70.81, 1],
    [27.512, -1, true],
    [29.904, 1, true],
  ],
  parkPoint,
  parkRise,
  parkSin,
  parkCos,
);
export const conestogaReaders = [-1, 1].flatMap((side) =>
  [4.14, 23.733, 37.91].map((s) => {
    const machine = s === 23.733;
    const [x, z] = conestoga.point(s, side * (machine ? 6.621 : 6.624));
    return {
      machine,
      vertical: true,
      x,
      z,
      y: conestoga.rise(s) + (machine ? 1.23 : 1.121),
      nx: -side * conestoga.dz,
      nz: side * conestoga.dx,
    };
  }),
);
export const southReaders = [...readers, ...parkReaders, ...uptownReaders];
export const allReaders = [
  ...southReaders,
  ...allenReaders,
  ...hospitalReaders,
  ...researchReaders,
  ...northfieldReaders,
  ...conestogaReaders,
];

export const tapDuration = 0.94,
  contactTime = 0.536;
export const tapWeight = (t) =>
  smoothstep((t - 0.215) / 0.306) * smoothstep((tapDuration - t) / 0.305);

export function readerAt(p, stops = allReaders) {
  if (
    p.ion ||
    p.seated ||
    p.board ||
    p.car ||
    p.action ||
    p.tap ||
    p.speed > 3.3
  )
    return;
  let closest,
    min = 1.44 ** 2;
  for (const r of stops) {
    const dx = p.x - r.x,
      dz = p.z - r.z;
    const distance = dx * dx + dz * dz;
    if (distance >= min || Math.abs(p.y - r.y + 1.15) > 0.44) continue;
    // Keep a prompt on the near side even approaching the angled post
    // from the edge. Don't offer the machine through its metal cabinet.
    if (dx * r.nx + dz * r.nz < (r.machine ? 0.24 : -0.08)) continue;
    min = distance;
    closest = r;
  }
  return closest;
}

// Walk the last few centimetres, face the reader and bring the right
// hand to the pad. Validate exactly when the card reaches it. Interrupting
// the approach by travelling away cannot grant a ride or play a chime.
export function tapCard(p, reader) {
  if (!reader || readerAt(p, [reader]) !== reader) return false;
  return beginReach(p, reader);
}

// Callers with a wide accessible aisle can walk the player to a precise
// point on a counter. Keep the platform's proximity rules in tapCard.
export function beginReach(p, reader) {
  if (p.board || p.car || p.tap || p.action || p.air || p.down || p.seated)
    return false;
  const { nx, nz } = reader;
  const angle = Math.atan2(-nx, -nz);
  const side = reader.offset ?? (reader.machine ? 0.164 : 0.188);
  const dist = reader.collect ? 0.575 : reader.machine ? 0.535 : 0.537;
  p.tap = {
    reader,
    x: p.x,
    z: p.z,
    angle: p.angle,
    dx: reader.x + nx * dist - nz * side - p.x,
    dz: reader.z + nz * dist + nx * side - p.z,
    da: delta(p.angle, angle),
    t: 0,
    span: 0,
  };
  const a = p.tap;
  a.span = Math.max(0.23, Math.hypot(a.dx, a.dz) / 1.9, Math.abs(a.da) / 7);
  // Follow the aisle on long approaches, then square up for contact.
  if (Math.hypot(a.dx, a.dz) > 1.38 && reader.machine) {
    const heading = Math.atan2(a.dx, a.dz);
    a.inward = delta(p.angle, heading);
    a.outward = delta(heading, angle);
    a.span = Math.max(a.span * 1.24, 0.65);
  }
  p.waving = p.turn = p.lean = p.speed = p.vx = p.vz = 0;
  return true;
}

export function advanceTap(p, dt, ground, accept) {
  const a = p.tap;
  if (!a || dt <= 0) return;
  if (p.down || p.action === "react") {
    p.tap = null;
    return;
  }
  const old = a.t,
    x = p.x,
    z = p.z;
  a.t += dt;
  const after = smoothstep(a.t / a.span);
  p.x = a.x + after * a.dx;
  p.z = a.z + after * a.dz;
  if (!a.reader.machine) {
    // Approaching from the far shoulder can otherwise cut a chord
    // through the reader. Follow its outside radius with both shoes.
    const { x, z } = a.reader,
      dx = p.x - x,
      dz = p.z - z;
    const d = Math.hypot(dx, dz);
    if (d < 0.455 && d > 0) {
      p.x = x + (dx * 0.455) / d;
      p.z = z + (dz * 0.455) / d;
    }
  }
  p.y = ground(p.x, p.z);
  p.angle =
    a.inward === undefined
      ? a.angle + a.da * after
      : a.angle +
        a.inward * smoothstep(a.t / 0.29) +
        a.outward * smoothstep(1 + (a.t - a.span) / 0.326);
  p.time += dt;
  const moved = Math.hypot(p.x - x, p.z - z);
  p.speed = moved / dt;
  p.change(p.speed > 0.12 ? "walk" : "idle");
  p.stride = (p.stride + moved / 1.58) % 1;
  const at = a.span + contactTime - 0.222;
  if (old < at && a.t >= at) accept(a.reader);
  if (a.t >= a.span + (a.reader.duration ?? tapDuration) - 0.222) p.tap = null;
}
export const tapPhase = (a) => a.t - a.span + 0.222;
