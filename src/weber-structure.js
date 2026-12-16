import {
  abutments,
  joint,
  railAxis,
  weberPoint,
  weberSections,
} from "./weber-bridge.js";

const metal = [0.59, 0.65, 0.72],
  steel = [1.38, 1.54, 1.73],
  slab = [2.05, 2.15, 2.37],
  girder = [1.18, 1.23, 1.34],
  shade = [0.62, 0.67, 0.74],
  whitewash = [3.34, 3.57, 3.93];
const lift = ([d, t, y], h) => [d, t, y + h];
const blend = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const soffit = (d) => 6.81 - 0.017 * d;

export function weberStructure(face, edges) {
  function wall(a, b, r, bottom, top) {
    edges.push([...weberPoint(a), ...weberPoint(b), r, bottom, top]);
  }
  function beam(
    a,
    b,
    width,
    height,
    tint,
    { ends, base, open, start, end } = {},
  ) {
    const across = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
    const scale = width / 2;
    const corner = ([d, t, y], s) => (across ? [d - s, t, y] : [d, t + s, y]);
    const l = corner(a, -scale),
      r = corner(b, -scale),
      t = corner(b, scale),
      u = corner(a, scale);
    const L = lift(l, height),
      R = lift(r, height),
      T = lift(t, height),
      U = lift(u, height);
    face(l, L, R, r, tint);
    face(t, T, U, u, tint);
    if (!open) face(L, U, T, R, tint);
    if (base) face(l, r, t, u, tint);
    if (ends || start) face(u, U, L, l, tint);
    if (ends || end) face(r, R, T, t, tint);
  }
  function lamp([d, t, y], sign) {
    const head = (offset, h) => [d, t - sign * offset, y + h];
    const ring = (i, r, h) => [
      d + r * Math.cos((i * Math.PI) / 3),
      t + r * Math.sin((i * Math.PI) / 3),
      y + h,
    ];
    for (let i = 0; i < 6; i++) {
      face(
        ring(i, 0.093, 0),
        ring(i, 0.05, 6.12),
        ring(i + 1, 0.05, 6.12),
        ring(i + 1, 0.093, 0),
        metal,
      );
    }
    const end = { base: true, ends: true };
    beam(head(-0.1, 6.025), head(1.25, 6.06), 0.076, 0.079, steel, end);
    beam(head(0.98, 6.02), head(1.65, 6.02), 0.31, 0.12, metal, end);
    beam(
      head(1.04, 5.993),
      head(1.59, 5.993),
      0.245,
      0.027,
      [4.07, 4.53, 5.33],
      { base: true, ends: true, open: true },
    );
  }
  // Two pier walls between the live tracks and the sloping abutments.
  // Open bays support the transverse caps above the painted base.
  for (const sign of [-1, 1]) {
    const at = (t, y) => [railAxis(t) + sign * 5.86, t, y];
    const capY = soffit(at(0)[0]) - 0.74;
    const across = (y, width, h, tint, caps, reach = 8.55) =>
      beam(at(-reach, y), at(reach, y), width, h, tint, {
        ends: true,
        ...caps,
      });
    across(-0.035, 0.98, 2.36, whitewash);
    across(2.325, 0.97, 1.02, slab, { open: true });
    across(3.345, 1.02, 0.115, girder, { base: true });
    for (const t of [-8.05, -2.68, 2.68, 8.05])
      beam(at(t - 0.44, 3.46), at(t + 0.44, 3.46), 0.87, capY - 3.46, slab, {
        ends: true,
        open: true,
      });
    across(capY, 1.28, 0.765, girder, { base: true }, 9.12);
    wall(at(-8.15), at(8.15), 0.5, -0.15, 6.73);
  }
  for (const bank of abutments) {
    const [a, b] = bank.map(({ back, foot }) => {
      const limit = blend(foot, back, 0.51);
      wall(limit, back, 0.09, -0.1, back[2] - 0.18);
      return limit;
    });
    wall(a, b, 0.09, -0.1, 5.34);
  }
  const bottom = (d, t) => [d, t, soffit(d) + 0.64];
  face(
    bottom(-joint, -9.2),
    bottom(joint, -9.12),
    bottom(joint, 9.38),
    bottom(-joint, 9.3),
    shade,
  );
  for (let i = -4; i <= 4; i++) {
    const t = i * 2.08;
    const a = [-joint, t + 0.05, soffit(-joint)],
      b = [joint, t + 0.13, soffit(joint)];
    beam(a, b, 0.44, 0.12, girder, { base: true });
    beam(lift(a, 0.12), lift(b, 0.12), 0.19, 0.52, shade, { open: true });
  }
  for (let i = 1; i < weberSections.length; i++) {
    const p = weberSections[i - 1],
      q = weberSections[i];
    if (p.d < -160 || q.d > 155) continue;
    const span = p.d >= -joint && q.d <= joint;
    const parapet = p.d >= -25.3 && q.d <= 25.3;
    for (let k = 0; k < 2; k++) {
      const sign = p.sides[k].sign;
      const a = p.sides[k].back,
        b = q.sides[k].back;
      const at = ([d, t, y], h) => [
        d,
        t - sign * (parapet ? 0.185 : 0.064),
        y + h,
      ];
      if (span) {
        const l = bottom(a[0], a[1]),
          r = bottom(b[0], b[1]);
        face(l, r, lift(b, -0.145), lift(a, -0.145), slab);
        face(lift(a, -0.145), lift(b, -0.145), b, a, girder);
      }
      const start = p.d === -25.3 || p.d === -160;
      const end = q.d === 25.3 || q.d === 155;
      if (parapet) beam(at(a, 0), at(b, 0), 0.37, 0.546, slab, { start, end });
      const base = parapet ? 0.546 : 0;
      const tint = parapet ? steel : metal;
      for (const h of parapet ? [0.771, 1.062] : [0.438, 0.983])
        beam(at(a, h), at(b, h), 0.068, 0.062, tint, {
          base: true,
          start: start || (h > 0.9 && p.d === 25.3),
          end: end || (h > 0.9 && q.d === -25.3),
        });
      for (const d of [
        -143.6, -108.2, -66.2, -23.8, 23.5, 65.6, 103.8, 143.5,
      ]) {
        if (d < p.d || d >= q.d) continue;
        lamp(at(blend(a, b, (d - p.d) / (q.d - p.d)), base), sign);
      }
      const count = Math.ceil((q.d - p.d) / (parapet ? 2.97 : 2.18));
      for (let j = 0; j < count; j++) {
        const u = (j + 0.5) / count;
        const post = (delta) => at(blend(a, b, u + delta / (q.d - p.d)), base);
        beam(
          post(-0.046),
          post(0.046),
          0.091,
          (parapet ? 1.12 : 1.04) - base,
          tint,
          { ends: true },
        );
      }
      wall(
        at(a, 0),
        at(b, 0),
        parapet ? 0.195 : 0.075,
        Math.min(a[2], b[2]) - 0.25,
        Math.max(a[2], b[2]) + 1.15,
      );
    }
  }
}
