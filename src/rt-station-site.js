import { axes } from "./plan.js";

export const hummock = {
  frame: axes(389.55, -1086.16, 0.18), width: 13.08, depth: 6.6, slices: 20,
  profile: [[0, 0.83], [0.3, 0.764], [0.62, 0.466], [0.86, 0.112], [1, 0.002]],
};

// Interpolate on the same polygonal contours as the turf, down to the grass at the toe.
export function rtStationLevel(x, z) {
  if (x < 376 || x > 403 || z < -1094 || z > -1078) return;
  const { frame, width, depth, slices, profile } = hummock;
  const [a, b] = frame.local(x, z);
  const u = a / width, v = b / depth;
  const step = 2 * Math.PI / slices, t = Math.atan2(v, u) / step;
  const r = Math.hypot(u, v) * Math.cos((t - Math.floor(t) - 0.5) * step) / Math.cos(step / 2);
  for (let i = 1; i < profile.length; i++) {
    const [end, y] = profile[i];
    if (r > end) continue;
    const [start, h] = profile[i - 1];
    return h + (y - h) * (r - start) / (end - start);
  }
}

export const stones = [
  axes(376.16, -1092.94, 0.82), axes(380.34, -1094.25, -0.6),
  axes(384.38, -1067.96, 2.42), axes(394.38, -1066, 3.42), axes(401.81, -1065.54, 3.97),
];
export const benches = [axes(392.17, -1075.24, -0.04), axes(395.83, -1075.28, -0.055)];

export function rtStationSeat(x, z, y) {
  if (x < 374 || x > 404 || z < -1096 || z > -1063 || Math.abs(y) > 0.17) return;
  for (let i = 0; i < stones.length + benches.length; i++) {
    const pebble = i < stones.length;
    const f = pebble ? stones[i] : benches[i - stones.length];
    const [u, v] = f.local(x, z);
    const along = pebble ? 0 : Math.sign(u || 1) * 0.49;
    if ((u - along) ** 2 + (v - (pebble ? 1.44 : 1.02)) ** 2 > 0.43 ** 2) continue;
    const [sx, sz] = f.point(along, pebble ? 0.46 : 0.1);
    return {
      id: "RTGarden/" + (2 * i + (along > 0 ? 1 : 0)),
      x: sx, z: sz, y: 0.481, angle: f.angle + Math.PI, approach: [x, z, y],
    };
  }
}

export const gardenTrees = [
  [363.7, -1090.55, 0.47], [366, -1083.4, 0.54], [370.8, -1077.2, 0.49],
  [377.54, -1075.04, 0.44], [384.58, -1076.79, 0.51], [392.67, -1077.58, 0.56],
  [374.46, -1065.5, 0.5], [386.71, -1063.38, 0.57], [393.04, -1062.5, 0.48],
  [405.51, -1076.5, 0.49], [414.6, -1090.5, 0.53], [417.82, -1097.4, 0.45], [405.39, -1130.71, 0.52],
];

export function rtStationPlanting(spots, limit, column) {
  const trees = gardenTrees.filter(([x]) => Math.floor(x / 400) === column);
  for (let i = spots.length - 1; i >= 0; i--) {
    const [x, z] = spots[i];
    if (x <= 359 || x >= 437 || z <= -1145 || z >= -1056 || (x <= 401 && z <= -1103)) continue;
    if (trees.length) spots[i] = trees.pop();
    else spots.splice(i, 1);
  }
  for (const tree of trees) {
    if (spots.length >= limit) break;
    spots.push(tree);
  }
}
