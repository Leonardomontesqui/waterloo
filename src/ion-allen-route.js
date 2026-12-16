import { QuadraticBezierCurve3, Vector3 } from "three";
import { streetTrack } from "./ion-uptown.js";
import { trackSampler } from "./rail.js";
import { hospitalTrack } from "./ion-hospital-route.js";
import { hospital } from "./hospital-platform.js";

const bearing = Math.atan2(113.4, 241.5);
const sin = Math.sin(bearing);
const cos = Math.cos(bearing);

export function kingSouthPoint(v, u = 0) {
  return [1267.6 + v * sin + u * cos, 1966.6 + v * cos - u * sin];
}

export function kingSouthLocation(x, z) {
  return [
    (x - 1267.6) * sin + (z - 1966.6) * cos,
    (x - 1267.6) * cos - (z - 1966.6) * sin,
  ];
}

// Allen's island shifts 56 cm west over the level deck. Measure offsets
// perpendicular to that edge, with s increasing towards Fairway.
const slope = 0.56 / 60.96;
const scale = Math.hypot(1, slope);
const angle = bearing - Math.atan(slope);
const dx = Math.sin(angle);
const dz = Math.cos(angle);
const [x, z] = kingSouthPoint(40, 0.28 + 37 * slope);

export const allen = {
  name: "Allen",
  x,
  z,
  angle,
  dx,
  dz,
  // The four tactile fields are grouped at the north end of the deck.
  centre: (62.45 - 40) * scale,
  length: 74 * scale,
  width: 3.76 / scale,
  edge: 1.88 / scale,
  offset: 3.39 / scale,
  deck: streetTrack + 0.48,
  point: (s, r = 0) => [x + s * dx + r * dz, z + s * dz - r * dx],
  location: (u, v) => [
    (u - x) * dx + (v - z) * dz,
    (u - x) * dz - (v - z) * dx,
  ],
};

// King South running lines from scripts/king_central.py. The far ends join
// King West just beyond the Union Street junction.
const axes = [
  [25, -2.62, 3.71],
  [31, -2.63, 3.94],
  [40, -2.76, 4.02],
  [45, -3.11 + 32 * slope, 3.67 + 32 * slope],
  [109, -3.11 - 32 * slope, 3.67 - 32 * slope],
  [114, -3.45, 3.33],
  [129, -3.61, 3.18],
  [138, -3.69, 2.8],
  [146, -3.67, 2.52],
  [156, -3.66, 2.31],
  [171, -3.57, 2.15],
  [191, -3.33, 1.94],
  [217, -3.14, 1.91],
  [239, -3.15, 1.92],
  [249, -3.02, 2.11],
  [256, -2.74, 2.36],
  [264, -2.08, 2.96],
  [272, -0.81, 4.28],
  [281, 1.09, 6.27],
  [291, 3.6, 8.71],
  [316, 9.65, 14.97],
  [357, 19.69, 25.13],
  [380, 25.28, 30.11],
  [395, 28.96, 33.86],
];

function steel([x, z]) {
  return new Vector3(x, streetTrack, z);
}

export function allenLine(base, south) {
  const start = base.sample(base.length);
  const seam = steel(south ? [1469.925, 2322.11] : [1473.71, 2319.025]);
  const path = [
    start,
    ...axes.map(([v, west, east]) =>
      steel(kingSouthPoint(v, south ? west : east)),
    ),
    seam,
    ...hospitalTrack(south).map(steel),
  ];
  const points = [start],
    distances = [base.length];
  let length = base.length;
  function add(p) {
    length += points.at(-1).distanceTo(p);
    points.push(p);
    distances.push(length);
  }
  function bend(control, to) {
    const arc = new QuadraticBezierCurve3(points.at(-1), control, to);
    for (let i = 1; i <= 6; i++) add(arc.getPoint(i / 6));
  }
  // Trim at most 1.5 m off either side of a corner so the deck stays
  // straight from 46.52 to 107.48. Limit the midpoint shift to 5 mm.
  const tangent = start
    .clone()
    .sub(base.sample(base.length - 0.1))
    .setLength(0.33);
  bend(start.clone().add(tangent), start.clone().lerp(path[1], 0.18));
  for (let i = 1; i < path.length - 1; i++) {
    const p = path[i];
    const before = p
      .clone()
      .sub(path[i - 1])
      .normalize();
    const after = path[i + 1].clone().sub(p).normalize();
    const arm = Math.min(
      1.5,
      0.45 * p.distanceTo(path[i - 1]),
      0.45 * p.distanceTo(path[i + 1]),
      0.02 / before.distanceTo(after),
    );
    add(p.clone().addScaledVector(before, -arm));
    bend(p, p.clone().addScaledVector(after, arm));
  }
  add(path.at(-1));
  const sample = trackSampler(points, distances);
  const southChain = points.map((p) => kingSouthLocation(p.x, p.z)[0]);
  const westChain = points.map((p) => hospital.location(p.x, p.z)[0]);
  const allenAt = (v) => distanceAt(southChain, v);
  const hospitalAt = (s) => distanceAt(westChain, s);
  function distanceAt(chain, v) {
    let lo = 0,
      hi = chain.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (chain[mid] <= v) lo = mid;
      else hi = mid;
    }
    const t = (v - chain[lo]) / (chain[hi] - chain[lo]);
    return distances[lo] + t * (distances[hi] - distances[lo]);
  }
  const stop = allen.point(allen.centre, south ? -allen.offset : allen.offset);
  return {
    ...base,
    length,
    allen: allenAt(kingSouthLocation(...stop)[0]),
    allenEntry: allenAt(46.52),
    allenExit: allenAt(107.48),
    allenAt,
    hospitalAt,
    hospital: hospitalAt(hospital.centre),
    turnback: hospitalAt(349.5),
    sample(d, out) {
      return d <= base.length ? base.sample(d, out) : sample(d, out);
    },
  };
}
