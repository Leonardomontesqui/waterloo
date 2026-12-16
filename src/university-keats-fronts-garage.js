import {
  p,
  base,
  metal,
  trim,
  terracotta,
  box,
  westBays,
  eastBays,
} from "./university-keats-fronts-frame.js";

function canopy(g, x, z, r, s, end = r) {
  const y = x === 0 ? base : base - 0.016;
  g.quad(p(x, z), p(r, z), p(end, s), p(x, s), y, y, "ceiling");
}

function pier(g, x, z) {
  box(g, x, z, 0.61, 0.61, -0.07, base - 0.006, "plinth", 0x95887e, 0.36);
}

function barrier(g, t, a, b, sign = false) {
  const f = g.face(a, b),
    w = f.length;
  f.box(0.027, w - 0.027, -0.022, 0.42, -0.24, 0, "plinth", trim, true);
  f.stop(0.027, w - 0.027, -0.119, 0.124, -0.1, 1.14);
  const rail = t.face(a, b);
  for (const y of [0.81, 1.17])
    rail.box(0.023, w - 0.023, y, y + 0.041, -0.153, -0.105, metal, metal, true);
  const n = Math.ceil(w / 2.16);
  for (let i = 0; i <= n; i++) {
    const u = 0.08 + ((w - 0.16) * i) / n;
    rail.box(u - 0.025, u + 0.025, 0.419, 1.213, -0.15, -0.1, metal, metal, true);
  }
  if (sign) f.panel(w * 0.5 - 0.49, w * 0.5 + 0.49, 0.43, 1.48, "management", -0.078);
}

function doorway(g, t, a, b, rear = false) {
  const f = g.face(a, b),
    w = f.length;
  f.bays(0, w, -0.04, base, 2, 1, "recess", 0, terracotta);
  f.stop(0, w, 0, 0.04, -0.12, base);
  f.panel(w / 2 - 1.36, w / 2 + 1.36, 0.019, 2.57, rear ? "entryBack" : "entry", 0.031);
  f.panel(w / 2 - 0.226, w / 2 + 0.226, 2.61, 2.849, "address", 0.021);
  f.panel(w / 2 + 1.42, w / 2 + 1.56, 1.05, 1.37, "lock", 0.028);
  t.face(a, b).box(w / 2 - 1.45, w / 2 + 1.45, 2.57, 2.617, 0.005, 0.128, metal);
  const box = [b, f.point(w, -3.35), f.point(0, -3.35), a];
  for (let i = 0; i < 3; i++) {
    const side = g.face(box[i], box[i + 1]);
    side.panel(0, side.length, -0.027, base - 0.005, "concrete");
    side.stop(0, side.length, 0, 0.05, -0.16, base);
    if (i === 1) side.panel(0.79, 2.09, 0.025, 2.43, "utility", 0.03);
  }
}

function streetSide(g, t) {
  let z = 0;
  const openings = [15.41, 31.74, 51.275];
  for (const [i, [start, end]] of westBays.entries()) {
    const entry = openings.find((center) => center > z && center < start);
    if (entry) {
      const a = Math.max(z + 0.16, entry - 1.94),
        b = entry + 1.94;
      if (a - z > 0.66) barrier(g, t, p(0.077, z + 0.019), p(0.077, a - 0.076));
      doorway(g, t, p(0, a), p(0, b));
      if (start - b > 0.66) barrier(g, t, p(0.077, b + 0.066), p(0.077, start - 0.019));
    } else if (start - z > 0.66) barrier(g, t, p(0.077, z + 0.019), p(0.077, start - 0.019));
    canopy(g, -1.16, start, 0, end);
    pier(g, -0.814, start + 0.329);
    pier(g, -0.814, end - 0.329);
    barrier(g, t, p(-1.16, start + 0.636), p(-1.16, end - 0.636), i === 0);
    barrier(g, t, p(-0.521, start + 0.11), p(0.054, start + 0.11));
    barrier(g, t, p(0.054, end - 0.11), p(-0.521, end - 0.11));
    z = end;
  }
  barrier(g, t, p(0.077, z + 0.02), p(0.077, 70.22));
}

function floor(g, road, path) {
  const paving = [
    [0, 0],
    [19.13, 0],
    [19.13, 3.82],
    [20.56, 3.82],
    [20.56, 10.56],
    [19.13, 10.56],
    [19.13, 19.84],
    [20.56, 19.84],
    [20.56, 23.45],
    [21.01, 23.65],
    [21.075, 30.13],
    [19.598, 30.117],
    [19.57, 32.315],
    [21.1, 32.333],
    [21.34, 56.36],
    [21.7, 57.52],
    [25.77, 64.1],
    [14.04, 64.1],
    [14.04, 67.24],
    [10.81, 70.34],
    [0, 70.34],
  ];
  road.polygon(
    paving.map(([x, z]) => p(x, z)),
    0.022,
  );
  for (const [a, b] of westBays) road.polygon([p(-1.16, a), p(0, a), p(0, b), p(-1.16, b)], 0.022);
  path.polygon([p(19.13, 30.113), p(19.598, 30.117), p(19.57, 32.315), p(19.13, 32.31)], 0.032);
  for (const z of [2.84, 13.6, 22.73, 29.33, 36.27, 47.32, 57.72, 67.02]) {
    const stripe = g.face(p(4.56, z), p(13.18, z));
    stripe.deck(2.16, 6.46, 0.25, -0.25, base - 0.008, "light");
  }
  for (let i = 0; i < 22; i++) {
    const z = 2.71 + i * 2.82;
    const f = g.face(p(0.72, z), p(18.2, z));
    if (![4, 5, 10, 11, 17, 18].includes(i)) f.deck(0, 4.8, -0.039, 0.039, 0.028, 0xdad9ce);
    if (![10, 11, 12, 15, 16].includes(i)) f.deck(12.68, 17.48, -0.039, 0.039, 0.028, 0xdad9ce);
  }
}

export function parking(g, t, road, path) {
  floor(g, road, path);
  canopy(g, 0, 0, 14.04, 64.08);
  g.quad(p(14.04, 0), p(19.13, 0), p(19.13, 64.08), p(14.04, 64.08), base, base, "ceiling");
  canopy(g, 0, 64.08, 14.04, 67.24);
  canopy(g, 0, 67.24, 14.04, 70.34, 10.81);
  streetSide(g, t);
  for (const [a, b] of eastBays) {
    canopy(g, 19.13, a, 20.56, b);
    for (const z of [a + 0.33, b - 0.33]) pier(g, 20.225, z);
  }
  for (const x of [5.44, 13.69]) {
    for (const z of [0.388, 10.43, 20.44, 30.42, 40.43, 50.38, 60.39]) pier(g, x, z);
  }
  for (const [x, z] of [
    [0.34, 0.36],
    [18.79, 0.36],
    [0.34, 69.98],
    [10.46, 69.98],
    [18.79, 63.72],
    [13.68, 66.9],
  ])
    pier(g, x, z);
  barrier(g, t, p(5.14, 0.1), p(0.68, 0.1));
  barrier(g, t, p(18.48, 0.1), p(14.03, 0.1));
  barrier(g, t, p(0.685, 70.24), p(10.125, 70.24));
  barrier(g, t, p(10.76, 69.98), p(13.6, 67.24));
  doorway(g, t, p(19.13, 33.13), p(19.13, 29.3), true);
}
