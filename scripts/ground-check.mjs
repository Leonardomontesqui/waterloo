import { parseArgs } from "node:util";
import { offlineWorld } from "./offline-world.mjs";
import { sceneRays } from "./overlaps.mjs";
import { groundY } from "../src/motion.js";
import { streetStops, parkStops } from "../src/map-view.js";
import { byId, arrival } from "../src/places.js";

const { values } = parseArgs({
  options: {
    area: { type: "string", default: "-1400,-1400,1400,1400" },
    step: { type: "string", default: "1" },
    tolerance: { type: "string", default: "0.2" },
    "min-cells": { type: "string", default: "3" },
    json: { type: "boolean" },
    limit: { type: "string", default: "60" },
  },
});
const [x0, z0, x1, z1] = values.area.split(",").map(Number);
const step = Number(values.step);
const tolerance = Number(values.tolerance);

const { world } = await offlineWorld({
  withBuildings: true,
  cityArea: [x0, z0, x1, z1],
});
const rays = sceneRays(world.group, { layers: 0b101 });
const nx = Math.floor((x1 - x0) / step) + 1;
const nz = Math.floor((z1 - z0) / step) + 1;
const ground = new Float32Array(nx * nz).fill(NaN);
const shown = new Float32Array(nx * nz).fill(NaN);
const state = new Uint8Array(nx * nz);
const visited = new Uint8Array(nx * nz);
const down = [0, -1, 0];
const started = performance.now();

for (let k = 0; k < nz; k++) {
  const z = z0 + k * step;
  for (let i = 0; i < nx; i++) {
    const x = x0 + i * step;
    const ups = rays
      .all([x, 400, z], down, 800)
      .filter((h) => h.front.y > 0.3)
      .map((h) => 400 - h.t);
    if (!ups.length) continue;
    const g = groundY(x, z, ups[0]);
    if (!Number.isFinite(g) || ups[0] > g + 1 || ups[0] < g - 1) continue;
    if (world.walls.blocked({ x, y: g, z }, 0.05)) continue;
    const cell = k * nx + i;
    visited[cell] = 1;
    ground[cell] = g;
    let near = ups[0];
    for (const y of ups) if (Math.abs(y - g) < Math.abs(near - g)) near = y;
    shown[cell] = near;
    state[cell] = Math.abs(near - g) <= tolerance ? 0 : 1;
  }
}

function pointToSegment(px, pz, ax, az, dx, dz) {
  const t = Math.min(
    1,
    Math.max(0, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)),
  );
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}

function crossesWall(x, z, u, v, y) {
  const seen = new Set();
  for (const [cx, cz] of [
    [x, z],
    [u, v],
  ])
    for (const s of world.walls.near(cx, cz)) {
      if (seen.has(s) || s.vehicle || y < s.lowY || y > s.highY) continue;
      seen.add(s);
      const dx = u - x,
        dz = v - z;
      const den = dx * s.dz - dz * s.dx;
      if (Math.abs(den) > 1e-12) {
        const ox = s.x - x,
          oz = s.z - z;
        const t = (ox * s.dz - oz * s.dx) / den,
          w = (ox * dz - oz * dx) / den;
        if (t >= 0 && t <= 1 && w >= 0 && w <= 1) return true;
      }
      const gap = Math.min(
        pointToSegment(x, z, s.x, s.z, s.dx, s.dz),
        pointToSegment(u, v, s.x, s.z, s.dx, s.dz),
        pointToSegment(s.x, s.z, x, z, dx, dz),
        pointToSegment(s.x + s.dx, s.z + s.dz, x, z, dx, dz),
      );
      if (gap < s.r + 0.05) return true;
    }
  return false;
}

const reached = new Uint8Array(nx * nz);
const level = new Float32Array(nx * nz);
const queue = new Int32Array(nx * nz);
let head = 0,
  tail = 0;
for (const place of [...Object.values(byId), ...parkStops, ...streetStops]) {
  const { x, z } = arrival(place);
  const i = Math.round((x - x0) / step),
    k = Math.round((z - z0) / step);
  if (i < 0 || k < 0 || i >= nx || k >= nz) continue;
  const cell = k * nx + i;
  const g = groundY(x0 + i * step, z0 + k * step, 0);
  if (reached[cell] || !Number.isFinite(g)) continue;
  reached[cell] = 1;
  level[cell] = g;
  queue[tail++] = cell;
}
while (head < tail) {
  const cell = queue[head++];
  const i = cell % nx,
    k = (cell / nx) | 0,
    g = level[cell];
  for (const [di, dk] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const a = i + di,
      b = k + dk;
    if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
    const next = b * nx + a;
    if (reached[next]) continue;
    const x = x0 + a * step,
      z = z0 + b * step;
    const h = groundY(x, z, g);
    if (!Number.isFinite(h) || Math.abs(h - g) > 0.6 * step) continue;
    if (crossesWall(x - di * step, z - dk * step, x, z, Math.max(g, h)))
      continue;
    reached[next] = 1;
    level[next] = h;
    queue[tail++] = next;
  }
}
for (let c = 0; c < visited.length; c++)
  if (!reached[c] || Math.abs(level[c] - ground[c]) > 0.6) visited[c] = 0;

const seen = new Uint8Array(nx * nz);
const regions = [];
for (let start = 0; start < state.length; start++) {
  if (seen[start] || !visited[start] || !state[start]) continue;
  const kind = state[start];
  const sign = kind === 1 ? Math.sign(shown[start] - ground[start]) : 0;
  const cells = [start];
  seen[start] = 1;
  for (let n = 0; n < cells.length; n++) {
    const c = cells[n],
      i = c % nx,
      k = (c / nx) | 0;
    for (const [di, dk] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const a = i + di,
        b = k + dk;
      if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
      const d = b * nx + a;
      if (seen[d] || !visited[d] || state[d] !== kind) continue;
      if (kind === 1 && Math.sign(shown[d] - ground[d]) !== sign) continue;
      seen[d] = 1;
      cells.push(d);
    }
  }
  if (cells.length < Number(values["min-cells"])) continue;
  const offsets = cells
    .filter(() => kind === 1)
    .map((c) => shown[c] - ground[c])
    .sort((p, q) => p - q);
  const xs = cells.map((c) => x0 + (c % nx) * step);
  const zs = cells.map((c) => z0 + ((c / nx) | 0) * step);
  const mid = cells[cells.length >> 1];
  const mx = x0 + (mid % nx) * step,
    mz = z0 + ((mid / nx) | 0) * step;
  const top = rays
    .all([mx, 400, mz], down, 800)
    .find((h) => h.front.y > 0.3 && Math.abs(400 - h.t - shown[mid]) < 1e-3);
  const m = top?.material;
  regions.push({
    kind:
      kind === 1
        ? sign > 0
          ? "below the surface"
          : "above the surface"
        : "no surface",
    area: cells.length * step * step,
    offset: offsets.length
      ? Math.round(offsets[offsets.length >> 1] * 1000) / 1000
      : null,
    box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)],
    at: [mx, Math.round(ground[mid] * 1000) / 1000, mz],
    surface: top
      ? `${top.unit.name} (${m.name || m.map?.name?.split("/").pop() || m.type})`
      : null,
  });
}
regions.sort((p, q) => q.area - p.area);

const counts = [0, 0];
state.forEach((s, c) => visited[c] && counts[s]++);
if (values.json) console.log(JSON.stringify(regions, null, 1));
else {
  for (const r of regions.slice(0, Number(values.limit)))
    console.log(
      `${r.kind}  ${r.area} m²  ${r.offset === null ? "" : "offset " + r.offset + " m  "}box ${r.box.join(", ")}  at ${r.at.join(", ")}  ${r.surface ?? ""}`,
    );
  console.log(
    `\n${regions.length} regions. ${counts[0]} cells match, ${counts[1]} differ. ${((performance.now() - started) / 1000).toFixed(0)} s`,
  );
}
process.exitCode = regions.length ? 1 : 0;
