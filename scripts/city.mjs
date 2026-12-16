// Cut the OpenStreetMap features around campus into tiles for the city
// beyond the modelled campus. AGENTS.md lists the osmium steps that make
// the geojsonseq input.
import { createReadStream, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { tileSize, campusRect, onCampus as inside, wayID } from "../src/city-plan.js";
import { cityPlans } from "../src/city-buildings.js";

const source = process.argv[2] || ".refs/city.geojsonseq";
const out = "public/city";

function project([lon, lat]) {
  const x = (lon + 80.544) * 80930,
    z = (43.471 - lat) * 111120;
  return [0.894427 * x - 0.447214 * z, 0.447214 * x + 0.894427 * z];
}
const rotated = ([x, z]) => [0.894 * x + 0.447 * z, -0.447 * x + 0.894 * z];
const onCampus = ([x, z]) => inside(x, z);
const centroid = (p) => [
  p.reduce((a, q) => a + q[0], 0) / p.length,
  p.reduce((a, q) => a + q[1], 0) / p.length,
];

function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [x0, z0] = points[a],
      [x1, z1] = points[b];
    const dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz) || 1;
    let worst = 0,
      at = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((points[i][0] - x0) * dz - (points[i][1] - z0) * dx) / len;
      if (d > worst) [worst, at] = [d, i];
    }
    if (worst > tolerance) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function simplifyRing(raw, tolerance) {
  const ring = raw.slice();
  const [x0, z0] = ring[0];
  if (ring.length > 1 && ring.at(-1)[0] === x0 && ring.at(-1)[1] === z0) ring.pop();
  if (ring.length < 4) return ring;
  let far = 1;
  for (let i = 1; i < ring.length; i++)
    if (Math.hypot(ring[i][0] - x0, ring[i][1] - z0) > Math.hypot(ring[far][0] - x0, ring[far][1] - z0)) far = i;
  const a = simplify(ring.slice(0, far + 1), tolerance),
    b = simplify([...ring.slice(far), ring[0]], tolerance);
  return [...a, ...b.slice(1, -1)];
}

// The outside of the campus rectangle as four convex slabs, in rotated
// coordinates, so each area polygon can be clipped with Sutherland-Hodgman.
const [E, S] = campusRect;
const slabs = [
  [[1, 0, -E]],
  [[-1, 0, -E]],
  [[0, 1, -S], [1, 0, E], [-1, 0, E]],
  [[0, -1, -S], [1, 0, E], [-1, 0, E]],
];
function clip(ring, planes) {
  let poly = ring;
  for (const [a, b, c] of planes) {
    const next = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i],
        q = poly[(i + 1) % poly.length];
      const fp = a * p[0] + b * p[1] + c,
        fq = a * q[0] + b * q[1] + c;
      if (fp >= 0) next.push(p);
      if (fp >= 0 !== fq >= 0) {
        const t = fp / (fp - fq);
        next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    poly = next;
    if (poly.length < 3) return null;
  }
  return poly;
}
const unrotate = ([e, s]) => [0.894 * e - 0.447 * s, 0.447 * e + 0.894 * s];
function outsideCampus(ring) {
  const r = ring.map(rotated);
  if (r.every(([e, s]) => Math.abs(e) >= E || Math.abs(s) >= S)) {
    const [e, s] = rotated(centroid(ring));
    if (Math.abs(e) >= E || Math.abs(s) >= S) {
      const [x0, z0] = [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1]))];
      const [x1, z1] = [Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
      if (x1 <= -E || x0 >= E || z1 <= -S || z0 >= S) return [ring];
    }
  }
  return slabs
    .map((planes) => clip(r, planes))
    .filter(Boolean)
    .map((p) => p.map(unrotate));
}

const roadClass = {
  motorway: 0, trunk: 0, motorway_link: 1, trunk_link: 1, primary: 1, primary_link: 2,
  secondary: 2, secondary_link: 3, tertiary: 3, tertiary_link: 3, unclassified: 3,
  residential: 4, living_street: 4, road: 4, service: 5, busway: 5,
  pedestrian: 6, footway: 7, path: 7, cycleway: 7, steps: 7, bridleway: 7, track: 8,
};
function areaKind(t) {
  if (t.natural === "water" || t.water || t.waterway === "riverbank") return "water";
  if (t.natural === "wood" || t.landuse === "forest" || t.natural === "scrub" || t.natural === "wetland" || t.leisure === "nature_reserve") return "wood";
  if (t.amenity === "parking" && t.parking !== "underground" && t.parking !== "multi-storey") return "lot";
  if (t.leisure === "pitch" || t.leisure === "playground" || t.leisure === "sports_centre") return "pitch";
  if (t.leisure === "park" || t.leisure === "golf_course" || ["grass", "meadow", "recreation_ground", "cemetery", "village_green", "farmland"].includes(t.landuse)) return "park";
  return null;
}
const areaOrder = ["park", "wood", "pitch", "lot", "water"];
function buildingHeight(t, area) {
  const metres = parseFloat(t.height ?? t["building:height"]);
  if (metres > 2 && metres < 200) return metres;
  const levels = parseFloat(t["building:levels"]);
  if (levels > 0 && levels < 60) return levels * 3.1 + 1;
  const kind = t.building;
  if (["garage", "garages", "shed", "carport", "hut", "roof", "kiosk"].includes(kind)) return 3;
  if (["house", "detached", "semidetached_house", "residential", "terrace", "bungalow"].includes(kind))
    return area > 220 ? 8 : 7;
  if (kind === "apartments" || kind === "dormitory") return area > 900 ? 22 : 13;
  if (["church", "industrial", "warehouse", "school", "university", "hospital"].includes(kind)) return 10;
  return area < 160 ? 6.5 : area < 700 ? 8 : 11;
}
const shoelace = (p) =>
  p.reduce((a, q, i) => {
    const r = p[(i + 1) % p.length];
    return a + q[0] * r[1] - r[0] * q[1];
  }, 0) / 2;

const tiles = new Map();
const key = (x, z) => Math.floor(x / tileSize) + "_" + Math.floor(z / tileSize);
const tile = (k) => {
  let t = tiles.get(k);
  if (!t) tiles.set(k, (t = { b: [], r: [], a: [] }));
  return t;
};
const pack = (points, [ox, oz]) =>
  points.flatMap(([x, z]) => [Math.round((x - ox) * 10), Math.round((z - oz) * 10)]);
const origin = (k) => k.split("_").map((n) => +n * tileSize);
let lo = [Infinity, Infinity],
  hi = [-Infinity, -Infinity];
const grow = ([x, z]) => {
  lo = [Math.min(lo[0], x), Math.min(lo[1], z)];
  hi = [Math.max(hi[0], x), Math.max(hi[1], z)];
};
const counts = { buildings: 0, roads: 0, areas: 0, skipped: 0 };
const outerRings = (g) =>
  g.type === "Polygon" ? [g.coordinates[0]] : g.type === "MultiPolygon" ? g.coordinates.map((p) => p[0]) : [];

// Keep the original rings for way IDs, doors and navigation. Independent
// simplification can pull a shared wall up to 3 decimetres into its neighbour.
function joinBuildings(tile, rows) {
  const corners = new Map();
  const edges = new Map();
  const stacked = new Set();
  for (const row of rows) {
    const id = wayID(row), n = (row.length - 1) / 2;
    const point = (i) => [row[2 * i + 1], row[2 * i + 2]];
    for (let i = 0; i < n; i++) {
      const p = point(i), key = p.join();
      const edge = key + "," + point((i + 1) % n);
      const other = edges.get(edge);
      if (other !== undefined) {
        stacked.add(id + ":" + other);
        stacked.add(other + ":" + id);
      }
      edges.set(edge, id);
      if (!corners.has(key)) corners.set(key, []);
      for (const dir of [-1, 1]) {
        const j = (i + dir + n) % n;
        const [x, z] = point(j), [u, v] = point((j + dir + n) % n);
        const dx = x - p[0], dz = z - p[1], len = Math.hypot(dx, dz);
        corners.get(key).push({ id, h: row[0], dir, edge: dir > 0 ? i : j, j, dx, dz, len, ux: u - x, uz: v - z });
      }
    }
  }
  for (const rays of corners.values()) for (const a of rays) for (const b of rays) {
    if (a.id === b.id || a.len < b.len || b.len < 3) continue;
    const dot = a.dx * b.dx + a.dz * b.dz;
    const cross = a.dx * b.dz - a.dz * b.dx;
    const gap = a.dir * cross / a.len;
    if (dot < 0.999 * a.len * b.len || Math.abs(gap) > 3) continue;
    const stack = a.dir === b.dir;
    if (stack) {
      if (a.h === b.h) continue;
      // Hiding an entire wall requires a shared edge. For a partial
      // overlap the tower return below gives the exact end of the cut.
      if (a.h > b.h) {
        if (gap < 0 || !stacked.has(a.id + ":" + b.id)) continue;
        if (a.len > b.len || a.dir > 0) (tile.walls ??= []).push([b.id, a.id, b.edge, 0, 0]);
        continue;
      }
      if (a.len === b.len || gap > 0) continue;
    } else if (a.h !== b.h || gap <= 0) continue;

    // Intersect the shorter outline's return with the long wall. Adjacent
    // roofs share this point. A podium keeps just the exposed wall interval.
    const t = -cross / (a.dx * b.uz - a.dz * b.ux);
    if (!(t >= 0 && t < 1) || Math.hypot(b.ux, b.uz) * t > 3) continue;
    const s = (dot + t * (a.dx * b.ux + a.dz * b.uz)) / (a.len * a.len);
    if (s <= 0 || s >= 1) continue;
    const f = a.dir > 0 ? s : 1 - s;
    if (stack) (tile.walls ??= []).push([a.id, b.id, a.edge, ...(a.dir > 0 ? [f, 1] : [0, f])]);
    else (tile.seams ??= []).push([b.id, a.id, b.j, a.edge, f, a.dir]);
  }
}

// Look for corners which land just inside an equal-height neighbour, even
// across tile boundaries. Coordinates in this pass are integer decimetres.
function joinCorners(tiles) {
  const list = [];
  for (const [key, tile] of tiles) {
    const rows = [];
    for (const [row, plan] of cityPlans(key, tile, origin(key))) {
      if (plan.eave !== plan.top) continue;
      rows.push(row);
      const p = plan.ring.map(([x, z]) => [Math.round(x * 10), Math.round(z * 10)]);
      const xs = p.map(([u]) => u), zs = p.map(([, v]) => v);
      list.push({
        tile, id: wayID(row), h: plan.top, p,
        x: Math.min(...xs), z: Math.min(...zs), u: Math.max(...xs), v: Math.max(...zs),
      });
    }
    joinBuildings(tile, rows);
  }
  function cuts(a, b, contacts) {
    for (let i = 0; i < a.p.length; i++) {
      const [x, z] = a.p[i];
      if (x <= b.x || z <= b.z || x >= b.u || z >= b.v) continue;
      let inside = false, best = 3 ** 2, edge = -1;
      for (let j = 0; j < b.p.length; j++) {
        const [u, v] = b.p[j], [r, s] = b.p[(j + 1) % b.p.length];
        const dx = r - u, dz = s - v;
        if ((v > z) !== (s > z) && x < u + ((z - v) * dx) / dz) inside = !inside;
        const t = ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz);
        if (!(t >= 0 && t <= 1)) continue;
        const px = u + dx * t, pz = v + dz * t;
        const d = (px - x) ** 2 + (pz - z) ** 2;
        if (d >= best) continue;
        best = d;
        edge = t > 0 && t < 1 ? j : -1;
      }
      if (inside && edge >= 0 && best > 1e-12) contacts.push({ a, i, b, j: edge });
    }
  }
  function farEnd(p, j, i) {
    const next = (j + 1) % p.length;
    return i === j ? p[next] : i === next ? p[j] : null;
  }
  function snap(contacts) {
    for (const c of contacts) {
      const { a, i, b, j } = c;
      // Staggered ends sometimes poke into each other. Anchor their common
      // line at the two outer corners so both walls stay straight.
      const pair = contacts.find((other) =>
        other.a === b && farEnd(b.p, j, other.i) && farEnd(a.p, other.j, i),
      );
      const [u, v] = pair ? farEnd(b.p, j, pair.i) : b.p[j];
      const [r, s] = pair ? farEnd(a.p, pair.j, i) : b.p[(j + 1) % b.p.length];
      const [x, z] = a.p[i], dx = r - u, dz = s - v;
      const t = ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz);
      if (!(t > 0 && t < 1) || Math.hypot(u + t * dx - x, v + t * dz - z) > 3) return;
      c.t = t;
      c.pair = pair;
      c.x = (u + t * dx) / 10;
      c.z = (v + t * dz) / 10;
    }
    if (contacts.some(({ pair, t }) => pair && t + pair.t >= 1)) return;
    for (const { a, i, b, j, pair, t, x, z } of contacts) {
      let along = t;
      if (pair) {
        const ratio = t / (1 - pair.t);
        along = j === pair.i ? 1 - ratio : ratio;
        if (a.tile === b.tile)
          (b.tile.walls ??= []).push([b.id, a.id, j, ...(j === pair.i ? [along, 1] : [0, along])]);
      }
      (a.tile.joints ??= []).push([a.id, i, 0, x, z]);
      (b.tile.joints ??= []).push([b.id, j, along, x, z]);
    }
    // A short wall can meet the middle of a longer one at both ends.
    // Keep the two exposed spans and omit both interior faces.
    for (const { a, i, b, j, t } of contacts) {
      if (a.tile !== b.tile) continue;
      const end = contacts.find((c) => c.a === a && c.j === j && c.i === (i + 1) % a.p.length);
      if (!end || end.t >= t) continue;
      (a.tile.walls ??= []).push([a.id, b.id, i, 0, 0], [b.id, a.id, j, 0, end.t, t, 1]);
    }
  }
  list.sort((a, b) => a.x - b.x || a.id - b.id);
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    for (let j = i + 1; j < list.length && list[j].x < a.u; j++) {
      const b = list[j];
      if (a.h !== b.h || a.v <= b.z || b.v <= a.z) continue;
      if (a.tile === b.tile && a.tile.seams?.some(([c, d]) =>
        (c === a.id && d === b.id) || (c === b.id && d === a.id),
      )) continue;
      const contacts = [];
      cuts(a, b, contacts);
      cuts(b, a, contacts);
      if (contacts.length) snap(contacts);
    }
  }
}

const lines = createInterface({ input: createReadStream(source) });
for await (const line of lines) {
  const text = line.replace(/^\x1e/, "").trim();
  if (!text) continue;
  const { geometry: g, properties: t } = JSON.parse(text);
  if (!g) continue;
  if (t.building && !["no", "roof", "bridge", "construction"].includes(t.building) && !t["building:part"]) {
    for (const raw of outerRings(g)) {
      const ring = simplifyRing(raw.map(project), 0.3);
      if (ring.length < 3) continue;
      const c = centroid(ring);
      if (onCampus(c)) {
        counts.skipped++;
        continue;
      }
      let area = shoelace(ring);
      if (area < 0) ring.reverse();
      area = Math.abs(area);
      if (area < 8) continue;
      ring.forEach(grow);
      const k = key(...c);
      tile(k).b.push([Math.round(buildingHeight(t, area) * 10) / 10, ...pack(ring, origin(k))]);
    }
    continue;
  }
  const cls = roadClass[t.highway];
  if (cls !== undefined && g.type === "LineString" && t.area !== "yes" && t.tunnel !== "yes" && t.indoor !== "yes") {
    const line = simplify(g.coordinates.map(project), 0.4);
    if (onCampus(centroid(line))) continue;
    for (let i = 0; i < line.length - 1; ) {
      const k = key(...line[i]);
      let j = i + 1;
      while (j < line.length - 1 && key(...line[j]) === k) j++;
      tile(k).r.push([cls, ...pack(line.slice(i, j + 1), origin(k))]);
      i = j;
    }
    line.forEach(grow);
    counts.roads++;
    continue;
  }
  if (t.railway === "rail" || t.railway === "light_rail") {
    if (g.type !== "LineString") continue;
    const line = simplify(g.coordinates.map(project), 0.4);
    if (onCampus(centroid(line))) continue;
    for (let i = 0; i < line.length - 1; ) {
      const k = key(...line[i]);
      let j = i + 1;
      while (j < line.length - 1 && key(...line[j]) === k) j++;
      tile(k).r.push([9, ...pack(line.slice(i, j + 1), origin(k))]);
      i = j;
    }
    continue;
  }
  const kind = areaKind(t);
  if (!kind) continue;
  for (const raw of outerRings(g)) {
    const ring = simplifyRing(raw.map(project), 0.6);
    if (ring.length < 3 || Math.abs(shoelace(ring)) < 30) continue;
    for (const piece of outsideCampus(ring)) {
      const xs = piece.map((p) => p[0]),
        zs = piece.map((p) => p[1]);
      for (let i = Math.floor(Math.min(...xs) / tileSize); i <= Math.floor(Math.max(...xs) / tileSize); i++)
        for (let j = Math.floor(Math.min(...zs) / tileSize); j <= Math.floor(Math.max(...zs) / tileSize); j++) {
          const [x0, z0] = [i * tileSize, j * tileSize];
          const part = clip(piece, [[1, 0, -x0], [-1, 0, x0 + tileSize], [0, 1, -z0], [0, -1, z0 + tileSize]]);
          if (!part || Math.abs(shoelace(part)) < 4) continue;
          const k = i + "_" + j;
          tile(k).a.push([areaOrder.indexOf(kind), ...pack(part, [x0, z0])]);
          counts.areas++;
        }
    }
  }
}

for (const t of tiles.values()) t.b = [...new Map(t.b.map((row) => [row.join(), row])).values()];
joinCorners(tiles);
rmSync(out, { recursive: true, force: true });
mkdirSync(out + "/t", { recursive: true });
const index = [],
  digest = createHash("sha256");
for (const [k, t] of [...tiles].sort(([a], [b]) => (a < b ? -1 : 1))) {
  if (!t.b.length && !t.r.length && !t.a.length) continue;
  counts.buildings += t.b.length;
  t.a.sort((a, b) => a[0] - b[0]);
  const text = JSON.stringify(t);
  writeFileSync(`${out}/t/${k}.json`, text);
  digest.update(k + text);
  index.push(k);
}
const extent = [lo[0], lo[1], hi[0], hi[1]].map((v) => Math.round(v));
writeFileSync(`${out}/index.json`, JSON.stringify({ tiles: index.sort(), extent, v: digest.digest("hex").slice(0, 12) }));
writeFileSync(
  "src/city-extent.js",
  `// Written by scripts/city.mjs from the OpenStreetMap extract.\nexport const cityExtent = ${JSON.stringify(extent)};\n`,
);
console.log(counts, index.length, "tiles", extent);
