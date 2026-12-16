import { concrete, entry, grade, hip, metal, panes, pave, plane, rect, side } from "./university-sunview-fronts-kit.js";

const walk = (x) => [x, 164.52 - ((x - 931.08) * 4.16) / 80.88];
const verge = (z) => [931.08 - ((164.52 - z) * 2.76) / 164.52, z];

// The older brick blocks step downhill toward Albert. Their belt courses
// stay level across the street frontage, with more foundation to the east.
function brickBlock(g, detail, x, length, n, s, door, number, base, top, floors, columns) {
  const r = x + length;
  const a = [x, s],
    b = [r, s],
    c = [r, n],
    d = [x, n];
  const f = entry(g, a, b, base, "stone", [[door - 1.17, door + 1.17, "entry", base - 0.31, 0.24]]);
  const t = detail.face(a, b);
  const mid = door / length,
    step = (top - base) / floors;
  for (const [l, end] of [
    [0, door - 1.57],
    [door + 1.57, length],
  ]) {
    const n = Math.round((end - l) / 2.89);
    f.bays(l, end, base, top, n, floors, "brick", 0, panes);
    for (let j = 0; j < n; j++) {
      const x = l + ((end - l) * (j + 0.5)) / n;
      const bottom = grade(f.point(x)) + 0.68;
      f.panel(x - 0.57, x + 0.57, bottom, bottom + 1.17, "sash", 0.035);
    }
  }
  f.bays(door - 1.57, door + 1.57, base, top, 1, floors, "small");
  f.box(door - 1.8, door + 1.8, base - 0.28, base - 0.07, -0.02, 1.08, metal, concrete);
  f.panel(door + 1.24, door + 1.76, base - 1.93, base - 1.51, number, 0.032);
  for (let j = 0; j < floors; j++) {
    const y = base + step * j;
    t.box(-0.041, length + 0.018, y - 0.095, y + 0.058, -0.013, 0.095, concrete);
  }
  for (const [p, q, n, mat] of [
    [b, c, columns, "small"],
    [c, d, Math.ceil(length / 3.75), "brick"],
    [d, a, columns, "small"],
  ]) {
    const w = side(g, p, q, base, "stone");
    w.bays(0, w.length, base, top, n, floors, mat, 0, panes);
    if (p === c)
      w.panel(
        w.length * (1 - mid) - 0.51,
        w.length * (1 - mid) + 0.51,
        grade(w.point(w.length * (1 - mid))) + 0.052,
        base - 0.29,
        "service",
        0.034,
      );
  }
}

export function sunview(g, detail, path, road) {
  brickBlock(g, detail, 935.12, 12.26, 141.31, 158.51, 5.4, "n104", 4.63, 14.96, 4, 4);
  hip(g, 934.91, 947.59, 141.09, 158.74, 15.12, 17.77, 0xd9dcdb);
  const p = plane(detail);
  for (const z of [146.4, 149.05]) p.box(942.47, 943.08, 16.24, 17.61, z, z + 0.62, "vents", "steel", true);
  pave(path, [[939.49, 158.22], [941.61, 158.22], walk(941.61), walk(939.49)]);
  pave(path, [verge(144.09), [935.18, 144.09], [935.18, 148.08], verge(148.08)]);
  pave(road, [verge(133.17), [948.95, 133.17], [948.95, 141.27], verge(141.27)], 0.025);
}

export function apartments(g, detail, path, road) {
  brickBlock(g, detail, 953.83, 18.48, 144.06, 158.38, 9.56, "n100", 3.15, 10.96, 3, 3);
  hip(g, 953.58, 972.57, 143.82, 158.62, 11.13, 14.06, 0xc1c3c3);
  const f = g.face([961.77, 158.43], [965.04, 158.43]);
  const left = f.point(0),
    peak = f.point(1.635),
    right = f.point(3.27);
  g.wall(left, peak, 10.81, [11.92, 10.98], "salmon");
  g.wall(peak, right, 10.81, [10.98, 11.92], "salmon");
  g.quad(left, peak, f.point(1.635, -2.67), f.point(0, -2.67), [10.98, 11.92], [11.92, 10.98], "shingles");
  g.quad(peak, right, f.point(3.27, -2.67), f.point(1.635, -2.67), [11.92, 10.98], [10.98, 11.92], "shingles");
  pave(path, [[962.41, 158.08], [964.45, 158.08], walk(964.45), walk(962.41)]);
  pave(road, [[949.6, 132.85], [974.27, 132.85], [974.27, 143.97], [953.55, 143.97], walk(953.55), walk(949.6)], 0.025);
}

export function corner(g, detail, path, road) {
  const a = [977.79, 157.06],
    b = [1004.72, 157.06],
    c = [1009.04, 152.54],
    d = [1009.04, 131.92],
    e = [977.79, 131.92];
  const base = 3.52,
    roof = 18.65;
  const w = side(g, a, b, base, "stone");
  const portal = entry(g, b, c, base, "stone", [[1.47, 4.79, "entry", 3.09, 0.44]]);
  portal.box(0.19, 6.02, 3.14, 3.41, -0.04, 1.01, metal, concrete);
  portal.panel(0.63, 1.26, 1.7, 2.22, "n96", 0.036);
  const east = side(g, c, d, base, "stone"),
    rear = entry(g, d, e, base, "stone", [
      [9.01, 12.08, "garage", 3.06],
      [20.45, 21.71, "service", 2.54],
    ]);
  const west = side(g, e, a, base, "stone");
  for (const [u, v, f, n] of [
    [a, b, w, 8],
    [c, d, east, 6],
    [d, e, rear, 9],
    [e, a, west, 7],
  ]) {
    const t = detail.face(u, v),
      pitch = f.length / n;
    f.bays(0, f.length, base, roof, n, 5, "loft", 0, panes);
    f.box(0, f.length, roof - 0.21, roof + 0.19, 0, 0.19, 0x87827a);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pitch;
      if (f !== rear) f.panel(x - 0.83, x + 0.83, 0.69, 2.76, "sash", 0.037);
      if (f === rear || f === west) continue;
      t.box(x - 0.93, x + 0.93, 1.43, 1.52, -0.012, 0.102, metal);
      for (let j = 1; j < 5; j++) {
        const y = base + ((roof - base) * j) / 5;
        t.box(x - 0.97, x + 0.97, y - 0.72, y - 0.594, -0.01, 0.14, concrete);
      }
    }
    for (let i = 0; i < n; i += 2) {
      const x = i * pitch;
      f.box(x + 0.028, x + 0.473, 0.19, roof - 0.36, -0.011, 0.221, "plinth");
    }
    t.box(0.011, f.length - 0.011, base - 0.267, base - 0.11, 0, 0.154, 0x97928a);
  }
  portal.bays(0, portal.length, base, roof, 2, 5, "chamfer", 0, panes);
  portal.box(0, portal.length, roof - 0.2, roof + 0.19, 0, 0.195, 0x87827a);
  g.cap([a, b, c, d, e], roof);
  const p = plane(g);
  p.box(991.1, 994.84, 18.62, 20.38, 143.92, 147.39, "vents", "steel", true);
  plane(detail).box(990.6, 992.23, 18.61, 19.74, 140.3, 142.41, "vents", "steel", true);
  pave(path, [
    [1002.72, 157.03],
    [1004.5, 157.03],
    [1008.93, 152.42],
    [1010.18, 153.13],
    [1011.96, 160.36],
    walk(1005.5),
  ]);
  pave(path, [
    [1008.88, 151.79],
    [1014.86, 151.79],
    [1013.82, 156.11],
    [1011.06, 156.11],
    [1010.18, 153.13],
    [1008.93, 152.42],
  ]);
  pave(path, [[977.8, 156.87], [979.38, 156.87], walk(980.34), walk(978.43)]);
  pave(
    road,
    [
      [977.74, 129.04],
      [980.58, 129.04],
      [1011.04, 129.23444],
      [1011.04, 131.96],
      [977.74, 131.96],
    ],
    0.025,
  );
}
