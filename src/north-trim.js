import { curbRun } from "./curb-joins.js";
import {
  northRows,
  northX,
  northStreetGrade,
  northSector,
} from "./north-grade.js";
import { interpolate, offsetLine } from "./ring-paving.js";

const y = ([x, z]) => northStreetGrade(x, z) ?? 0;
const column = northRows.map(([z]) => z);

// Stalls are often only 70 mm wide. Clipping both triangles of each
// line on every terrain diagonal creates long slivers. Walk the line
// instead, keeping only the breaks where the surface actually bends.
function stations(a, c, epsilon) {
  const [x, z] = a,
    dx = c[0] - x,
    dz = c[1] - z;
  const cuts = [0, 1];
  for (const r of northX) if ((x - r) * (c[0] - r) < 0) cuts.push((r - x) / dx);
  for (const s of column) if ((z - s) * (c[1] - s) < 0) cuts.push((s - z) / dz);
  cuts.sort((u, v) => u - v);
  const points = [];
  for (let i = 1; i < cuts.length; i++) {
    const lo = cuts[i - 1],
      hi = cuts[i];
    if (hi - lo < 1e-7) continue;
    points.push(lo);
    const [u, v] = interpolate(a, c, (lo + hi) * 0.5);
    if (!northSector(u, v)) continue;
    const col = northX.findIndex((r) => r >= u);
    const row = column.findIndex((s) => s >= v);
    if (col < 1 || row < 1) continue;
    const w = northX[col] - northX[col - 1],
      h = column[row] - column[row - 1];
    const crossing =
      ((z - column[row]) * w - (x - northX[col]) * h) / (dx * h - dz * w);
    if (crossing > lo && crossing < hi) points.push(crossing);
  }
  points.push(1);
  if (points.length === 2) return points;
  const high = points.map((r) => y(interpolate(a, c, r)));
  const keep = [0];
  function span(l, r) {
    const slope = (high[r] - high[l]) / (points[r] - points[l]);
    let error = epsilon,
      split;
    for (let k = l + 1; k < r; k++) {
      const e = Math.abs(high[k] - high[l] - (points[k] - points[l]) * slope);
      if (e > error) {
        split = k;
        error = e;
      }
    }
    if (split !== undefined) {
      span(l, split);
      span(split, r);
    } else keep.push(points[r]);
  }
  span(0, points.length - 1);
  return keep;
}

export function northernTrim(b, p, parking = false) {
  function line(a, c, w, m = p.white, h = 0.025) {
    const cuts = stations(a, c, 0.0028);
    const left = offsetLine([a, c], -w / 2),
      right = offsetLine([a, c], w / 2);
    const lower = (r) => interpolate(left[0], left[1], r);
    const upper = (r) => interpolate(right[0], right[1], r);
    let q = lower(0),
      r = upper(0);
    for (const u of cuts.slice(1)) {
      const end = lower(u),
        top = upper(u);
      const corners = [q, end, top, r];
      b.face(
        corners.map((a) => [a[0], y(a) + h, a[1]]),
        m,
        corners,
      );
      q = end;
      r = top;
    }
  }
  function curb(edge, side, back = 0.182) {
    const closed = edge[0] === edge.at(-1);
    function outline(d) {
      if (!closed) return offsetLine(edge, d * side);
      const extended = [edge.at(-2), ...edge, edge[1]];
      return offsetLine(extended, d * side).slice(1, -1);
    }
    // The parking courses have a flush asphalt joint. Only the main
    // roadway needs the wide sloping concrete gutter in front of the lip.
    const section = parking
      ? [-0.016, 0.028, back, back + 0.003]
      : [-0.272, -0.012, 0.039, back, back + 0.003];
    const offsets = section.map(outline);
    const start = parking ? 1 : 2;
    function cross(i, u, v) {
      const h = (edge[i - 1][2] ?? 0.104) * (1 - u) + (edge[i][2] ?? 0.104) * u;
      const pts = [],
        uv = [];
      let s = 0;
      for (let k = 0; k < section.length; k++) {
        const col = offsets[k],
          p = interpolate(col[i - 1], col[i], u);
        const rise =
          k === start || k === start + 1
            ? h
            : k > start + 1 || parking
              ? -0.023
              : k === 0
                ? 0.028
                : 0.031;
        const point = [p[0], rise + y(p), p[1]];
        pts.push(point);
        if (k)
          s += Math.hypot(
            section[k] - section[k - 1],
            point[1] - pts[k - 1][1],
          );
        uv.push([s, v]);
      }
      return { pts, uv };
    }
    let v = 0,
      prev = cross(1, 0, v);
    const submit = curbRun(b, side > 0);
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i - 1],
        c = edge[i],
        length = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const cuts = stations(a, c, parking ? 0.009 : 0.004);
      for (let n = 1; n < cuts.length; n++) {
        const u = cuts[n],
          next = cross(i, u, v + u * length);
        const faces = [];
        for (let k = 1; k < section.length; k++)
          faces.push([
            [prev.pts[k - 1], next.pts[k - 1], next.pts[k], prev.pts[k]],
            [prev.uv[k - 1], next.uv[k - 1], next.uv[k], prev.uv[k]],
          ]);
        submit(faces);
        prev = next;
      }
      v += length;
    }
  }
  return { ...p, curb, line };
}
