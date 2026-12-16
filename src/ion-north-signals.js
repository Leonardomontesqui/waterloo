import { halfLength } from "./rail.js";
import { armTravel } from "./track-gates.js";
import { northLamps } from "./ion-north-lights.js";

// Near and far edges of the paved crossings on the two running lines.
// Only the west track has a pedestrian crossing south of the Research island.
const crossings = {
  researchNorth: [
    [-235.84, -232.39],
    [-234.2, -230.75],
  ],
  researchSouth: [[-152.49, -149.06]],
  bearinger: [
    [-644, -617.9],
    [-640.8, -614.8],
  ],
  trail: [
    [-742.38, -736.54],
    [-743.33, -736.77],
  ],
  oldAlbert: [
    [-998.16, -992.02],
    [-990.38, -981.09],
  ],
  northfield: [
    [-2096.02, -2068.34],
    [-2088.43, -2066.05],
  ],
  colby: [
    [-2637, -2613],
    [-2626.5, -2602.5],
  ],
  king: [
    [-3036.72, -2986.98],
    [-3020.34, -2976.43],
  ],
  mall: [
    [-3384.76, -3345.47],
    [-3371.28, -3329.92],
  ],
};

// Stop bar centre, inward normal, half width, far-side mast. The first
// pair follows the arterial, the second pair faces the intersecting street.
const bars = {
  bearinger: [
    [671.34, -1469.31, 0.745, 0.667, 2.93],
    [689.69, -1459.65, -0.745, -0.667, 2.93],
  ],
  northfield: [[1333.28, -2658.68, 1, 0, 5.96]],
  colby: [
    [1886.8, -2653.4, 1, 0, 5.7, 1927.44, -2648.94],
    [1928.7, -2672.7, -1, 0, 5.7, 1888.08, -2679.08],
    [1912.85, -2640.4, 0, -1, 4.2, 1916.2, -2683.52],
    [1904.15, -2684.5, 0, 1, 4.2, 1895.4, -2643.37],
  ],
  king: [
    [2312.05, -2637.1, -0.027, -1, 8.01, 2304.75, -2682.19],
    [2283.31, -2685.59, 0.027, 1, 8.01, 2283.13, -2639.36],
    [2270.5, -2651.43, 0.971, -0.238, 9.37, 2326.03, -2646.88],
    [2324.86, -2671.28, -0.971, 0.238, 9.38, 2262.87, -2677.14],
  ],
  mall: [
    [2382.63, -2290.6, 0.043, -0.999, 7.15, 2390.14, -2324.22],
    [2363.33, -2333.38, 0.022, 1, 7.14, 2361.77, -2288.67],
    [2347.84, -2305.25, 0.996, -0.095, 7.21, 2408.47, -2301.94],
    [2398.63, -2319.61, -0.995, 0.104, 7.76, 2349.77, -2321.67],
  ],
};
const approaches = Object.entries(bars).flatMap(([name, rows]) =>
  rows.map(([x, z, dx, dz, half], i) => ({
    name,
    x,
    z,
    dx,
    dz,
    half,
    side: i >= 2,
  })),
);

function schedule(trips) {
  const sites = {};
  for (const [name, edges] of Object.entries(crossings)) {
    const passes = edges.map(([a, b], i) => {
      const trip = trips[i];
      return [-1, 1].map((side) => {
        const first = trip.phaseAt(a - halfLength, side);
        const last = trip.phaseAt(b + halfLength, side);
        return i ? [-last, -first] : [first, last];
      });
    });
    sites[name] = {
      passes,
      gate: name === "bearinger" || name === "northfield",
    };
  }
  return { sites, rows: Object.values(sites) };
}

const services = new WeakMap();
function aspects(clock, trips) {
  if (!trips?.[0]?.phaseAt || trips[0].line.northfield == null) return;
  let service = services.get(trips);
  if (!service) {
    service = schedule(trips);
    services.set(trips, service);
  }
  if (service.clock === clock && service.phase === trips[0].phase)
    return service.sites;
  service.clock = clock;
  service.phase = trips[0].phase;
  for (const site of service.rows) {
    let until = Infinity,
      since = Infinity,
      drop = 0;
    for (const trip of trips) {
      const pair = site.passes[trip.direction > 0 ? 0 : 1];
      if (!pair) continue;
      const window = pair[trip.platformSide > 0 ? 1 : 0];
      const t = trip.direction * trip.phase;
      if (t <= window[1]) until = Math.min(until, window[0] - t);
      if (t >= window[0]) since = Math.min(since, t - window[1]);
      if (t > window[0] - 7.5 && t < window[1] + 5.2)
        drop = Math.max(drop, armTravel(t, window));
    }
    site.drop = drop;
    site.flash =
      until <= 9.3 || since < 5.4 ? Math.floor(clock * 2.24) & 1 : -2;
    site.main = site.side = "red";
    if (site.gate) {
      if (until > 9.3 && since >= 6.1)
        site.main = until <= 13.3 ? "amber" : "green";
    } else {
      // Leave clearance either side of the ION turn. Admit cross traffic
      // only when a full phase fits before the next train.
      const gap = until + since;
      if (since < 2.6 || until <= 3.6 || gap < 15) continue;
      if (gap > 34 && since < 19) {
        if (since < 17) site.side = since < 13 ? "green" : "amber";
      } else site.main = until <= 7.6 ? "amber" : "green";
    }
  }
  return service.sites;
}

export function northRoadSignal(clock, trips, x, z, dx, dz, out) {
  if (out) out.distance = Infinity;
  if (x < 593 || x > 2479 || z > -1380 || z < -2760) return;
  for (const bar of approaches) {
    const u = bar.x - x,
      v = bar.z - z;
    if (Math.abs(u) > 78 || Math.abs(v) > 78) continue;
    const toward = dx * bar.dx + dz * bar.dz;
    if (toward < 0.7) continue;
    const d = (u * bar.dx + v * bar.dz) / toward;
    if (d < -0.25 || d > 65) continue;
    const lateral = (u - d * dx) * bar.dz - (v - d * dz) * bar.dx;
    if (Math.abs(lateral) > bar.half + 1.75) continue;
    const site = aspects(clock, trips)?.[bar.name];
    if (!site) return;
    if (out) out.distance = Math.max(0, d);
    return bar.side ? site.side : site.main;
  }
}

export function northSignals(world) {
  const update = northLamps(world, bars);
  return (clock, trips, player) => {
    const states = aspects(clock, trips);
    if (states) update(states, player);
  };
}
