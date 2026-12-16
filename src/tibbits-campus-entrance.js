import { threshold, tibbits } from "./tibbits-campus-plan.js";
import { beds, curb, flights, half, porch, ramp, rise, risers, soilEdge, toe, walk } from "./tibbits-campus-grade.js";

const { point } = tibbits;
const silver = 0xb9c2c7;
const cap = 0xd5d2c8;

const joints = [ramp.east, ramp.end, flights[0][0], 96.7, 102.15, ...flights[1]];

function pad(m, l, r, n, s, y, end = y) {
  // One continuous expansion strip meets the municipal sidewalk.
  const edge = [];
  const inset = (x) => 0.38 + 0.48 * (x - l) * (r - x) / (r - l) ** 2;
  const lines = [l, ...joints.filter((x) => x > l && x < r), r];
  for (let j = 1; j < lines.length; j++) {
    const start = lines[j - 1], width = lines[j] - start;
    const count = Math.max(1, Math.round(width / 2.85));
    for (let i = 0; i < count; i++) {
      const x = start + i * width / count, u = start + (i + 1) * width / count;
      const a = y + (end - y) * (x - l) / (r - l);
      const b = y + (end - y) * (u - l) / (r - l);
      if (s === 0.65) {
        const z = inset(x), v = inset(u);
        edge.push([x, z]);
        m.quad(point(x, n), point(x, z), point(u, v), point(u, n), walk, walk, "paving");
      } else if (n === toe && x === ramp.east) {
        m.quad(point(x, s), point(u, s), point(u, n), point(x, n), walk, walk, "warning");
      } else {
        m.quad(point(x, n), point(x, s), point(u, s), point(u, n), [a, a], [b, b], "paving");
      }
    }
  }
  if (edge.length) {
    edge.push([r, inset(r)], [r, s], [l, s]);
    m.cap(edge, walk, cap);
  }
}

function planter(m, l, r, island = false) {
  const n = island ? ramp.inner : porch, s = island ? ramp.outer : toe;
  const d = soilEdge;
  const lip = (x, z) => curb(x, z, island);
  const corners = [[l, n], [l, s], [r, s], [r, n]];
  const inside = [[l + d, n + d], [l + d, s - d], [r - d, s - d], [r - d, n + d]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = corners[i], b = corners[j], p = inside[i], q = inside[j];
    const f = m.face(a, b);
    const y = lip(...a), h = lip(...b);
    if (!island || i !== 2) {
      const segments = Math.ceil(f.length / 2.75);
      for (let k = 0; k < segments; k++) {
        const start = k / segments, end = (k + 1) / segments;
        f.panel(f.length * start, f.length * end, -0.06,
          [y + (h - y) * end, y + (h - y) * start], "retaining");
      }
      f.stop(0, f.length, -d / 2, d / 2, -0.12, Math.max(y, h));
    }
    m.quad(point(...a), point(...b), point(...q), point(...p), [y, h], [lip(...q), lip(...p)], cap);
    m.wall(point(...q), point(...p), [lip(...q) - 0.072, lip(...p) - 0.072], [lip(...p), lip(...q)], 0x8c877f);
  }
  const count = Math.ceil((r - l) / 5.6);
  const soil = (x, z) => lip(x, z) - 0.072;
  for (let i = 0; i < count; i++) {
    const a = l + d + (r - l - 2 * d) * i / count;
    const b = l + d + (r - l - 2 * d) * (i + 1) / count;
    m.quad(point(a, n + d), point(a, s - d), point(b, s - d), point(b, n + d),
      [soil(a, n + d), soil(a, s - d)], [soil(b, s - d), soil(b, n + d)], "mulch");
  }
}

function stairs(m, near, l, r) {
  pad(m, l, r, risers[0], toe, walk);
  for (let i = 0; i < risers.length; i++) {
    const v = risers[i], h = walk + rise * (i + 1);
    m.side(l, v, r, v).panel(0, r - l, h - rise, h, 0xb8b5aa);
    pad(m, l, r, risers[i + 1] ?? porch, v, h);
  }
  const lanes = r - l > 5 ? 3 : 1;
  for (let i = 0; i <= lanes; i++) {
    const u = l + 0.19 + (r - l - 0.38) * i / lanes;
    const path = [[-2.58, walk], [risers[0], walk + rise], [risers[2], walk + 3 * rise],
      [risers[3] + 0.41, walk + 3 * rise], [risers[6], threshold], [-7.56, threshold]];
    for (const [j, [v, y]] of path.entries()) {
      const rail = [u, y + 0.94, v];
      near.beam([u, y - 0.026, v], rail, 0.033, silver);
      if (j) {
        const [z, h] = path[j - 1];
        near.beam([u, h + 0.94, z], rail, j % 2 ? 0.033 : 0.039, silver);
      }
    }
    m.collision(point(u, -2.58), point(u, -7.56), 0.039, 0, threshold + 0.94);
  }
}

function guard(m, near, l, r, v, from, to) {
  const count = Math.ceil((r - l) / 1.58);
  const high = Math.max(from, to) + 1.04;
  m.collision(point(l, v), point(r, v), 0.046, 0, high);
  for (const h of [0.13, 0.87, 1.04]) near.beam([l, from + h, v], [r, to + h, v], 0.033, silver);
  for (let i = l === ramp.west ? 1 : 0; i <= count * 5; i++) {
    const t = i / (count * 5), x = l + (r - l) * t, h = from + (to - from) * t;
    const post = i % 5 === 0;
    near.beam([x, h + (post ? -0.025 : 0.13), v], [x, h + (post ? 1.04 : 0.87), v],
      post ? 0.035 : 0.018, silver);
  }
}

function switchback(m, near) {
  const { turn, west, east, end, inner, outer } = ramp;
  pad(m, turn, west, porch, toe, half);
  pad(m, west, east, outer, toe, half, walk);
  pad(m, east, end, outer, toe, walk);
  pad(m, west, east, porch, inner, half, threshold);
  pad(m, east, end, porch, inner, threshold);
  planter(m, west, end, true);

  m.side(turn, toe, west, toe).panel(0, west - turn, -0.06, half, "retaining");
  m.wall(point(west, toe), point(east, toe), -0.06, [walk, half], "retaining");
  m.side(turn, porch, east, porch).panel(0, east - turn, -0.06, threshold, "retaining");
  guard(m, near, turn, west, toe - 0.065, half, half);
  guard(m, near, west, east, toe - 0.065, half, walk);
  guard(m, near, turn, east, porch - 0.055, threshold, threshold);
}

export function tibbitsEntrance(m, near) {
  pad(m, 59.9, 116.1, toe, toe + 0.43, walk);
  pad(m, 59.9, 116.1, toe + 0.43, 0.65, walk);
  pad(m, 59.9, 96.7, -15.35, -12.45, threshold);
  pad(m, 102.15, 116.1, -15.35, -12.45, threshold);
  pad(m, 59.9, 116.1, -12.45, porch, threshold);
  for (const [l, r] of beds) planter(m, l, r);
  for (const [l, r] of flights) stairs(m, near, l, r);
  switchback(m, near);
}
