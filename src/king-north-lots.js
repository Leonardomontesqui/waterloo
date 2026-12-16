import { tileSize } from "./city-plan.js";
import { onPlan } from "./plan.js";
import { northSites } from "./king-north-sites.js";
import paving from "./king-north-paving.json" with { type: "json" };

const clearance = {};
for (const [key, { asphalt, concrete }] of Object.entries(paving)) {
  const buildings = northSites[key]?.map((site) => site[3]) ?? [];
  clearance[key] = [...asphalt, ...concrete, ...buildings].map((ring) => {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), ring];
  });
}

export function kingNorthPavement(x, z) {
  if (x < 1848 || x > 2446 || z > -962 || z < -2652) return false;
  const k = Math.floor(x / tileSize) + "_" + Math.floor(z / tileSize);
  const lots = clearance[k];
  return !!lots && lots.some(([l, r, a, b, ring]) =>
    x >= l && x <= r && z >= a && z <= b && onPlan(x, z, ring));
}

export function kingNorthLot(key) {
  return paving[key];
}

export function forecourts(lot, mesh, trim, road) {
  for (const polygon of lot.asphalt) {
    if (road) road.polygon(polygon, 0.035);
    else mesh.cap(polygon, 0.035, "asphalt");
  }
  for (const polygon of lot.concrete) mesh.cap(polygon, 0.045, "paving", 0xf6f1e1);
  for (const [x, z, u, v, count, depth, accessible] of lot.rows) {
    const f = trim.face([x, z], [u, v]);
    const pitch = f.length / count;
    for (let j = 0; j <= count; j++) {
      const a = pitch * j;
      f.deck(a - 0.055, a + 0.055, 0.09, depth - 0.12, 0.047, 0xe0dccb);
    }
    if (accessible < 0) continue;
    const c = pitch * (accessible + 0.5);
    trim.quad(f.point(c - 0.78, 3.4), f.point(c + 0.78, 3.4),
      f.point(c + 0.78, 1.84), f.point(c - 0.78, 1.84), 0.048, 0.048, "accessible");
  }
}
