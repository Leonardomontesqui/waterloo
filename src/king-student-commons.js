import { king, commons as c } from "./king-student-grade.js";

const p = king.point;
const silver = 0xb4b4b1, trim = 0x595856, sand = 0xc4beb3;
const panels = [0xffffff, 0xebecec, 0xd4dee3];

function terrace(g, detail) {
  const { west, east, north, rise, fall, south, stair, end, tread, steps, top, base } = c;
  const landing = east - steps * tread;

  function lane(x, u, s, t, y0, y1) {
    const n = Math.ceil((t - s) / 6), m = Math.ceil((u - x) / 6);
    for (let i = 0; i < n; i++) {
      const a = s + i * (t - s) / n, b = s + (i + 1) * (t - s) / n;
      for (let j = 0; j < m; j++) {
        const l = x + j * (u - x) / m, r = x + (j + 1) * (u - x) / m;
        g.quad(p(r, a), p(l, a), p(l, b), p(r, b),
          y0 + i * (y1 - y0) / n, y0 + (i + 1) * (y1 - y0) / n, "asphalt");
      }
    }
  }
  for (const [l, r] of [[west, landing], [landing, east]]) {
    lane(l, r, north, rise, base, top);
    lane(l, r, rise, stair, top, top);
    if (l === west) lane(l, r, stair, end, top, top);
    lane(l, r, end, fall, top, top);
    lane(l, r, fall, south, top, base);
  }

  for (const [s, t, a, b] of [[north, rise, base, top], [fall, south, top, base]]) {
    g.wall(p(east, t), p(east, s), 0, [a, b], "retaining");
    g.wall(p(west, s), p(west, t), 0, [b, a], "retaining");
    for (const x of [east, west]) {
      g.collision(p(x, s === north ? s + 1.6 : s), p(x, t === south ? t - 1.5 : t), 0.1);
    }
  }
  for (const [s, t] of [[rise, stair], [end, fall]]) {
    const face = g.face(p(east, t), p(east, s)), n = Math.round((t - s) / 2.4);
    face.bays(0, face.length, 0, top, n, 1, "retaining");
    face.stop(0, face.length, 0, 0.16);
    face.box(0.018, face.length - 0.018, top - 0.017, top + 0.084, -0.27, 0.05, 0x938d80, sand, true);
    for (const h of [0.54, 1.04]) {
      face.box(0, face.length, top + h, top + h + 0.052, -0.123, -0.061, silver, silver, true);
    }
    for (let i = 0; i <= n; i++) {
      const u = 0.08 + i * (t - s - 0.16) / n;
      face.box(u - 0.03, u + 0.03, top + 0.061, top + 1.071, -0.13, -0.069, 0x989897, silver, true);
    }
  }

  const first = g.face(p(east, end), p(east, stair));
  g.quad(p(c.walk, end), p(c.walk, stair), p(east, stair), p(east, end),
    0.019, base, "concrete");
  const stepHeight = (top - base) / steps;
  for (let i = 0; i < steps; i++) {
    const depth = -i * tread, y = base + i * stepHeight;
    first.panel(0, first.length, y, y + stepHeight, "concrete", depth, 0xb1aba3);
    first.deck(0, first.length, depth - tread, depth, y + stepHeight, "concrete");
  }
  for (const [a, b] of [[p(east, end), p(landing, end)], [p(landing, stair), p(east, stair)]]) {
    g.wall(a, b, 0, top, "concrete");
    g.collision(a, b);
  }

  const walk = g.face(p(east, fall), p(east, rise));
  for (const [s, start, n, width, direction] of [
    [440, -14.2, 13, 2.65, -1], [481, -14.2, 10, 2.64, -1], [470, -29.36, 16, 2.66, 1],
  ]) {
    const stalls = detail.face(p(start, s + width * n), p(start, s));
    for (let i = 0; i <= n; i++) {
      const u = i * width;
      stalls.deck(u - 0.039, u + 0.039, Math.min(0, direction * 5.3),
        Math.max(0, direction * 5.3), top + 0.012, 0xc8c4b7);
    }
  }
  walk.deck(0, fall - 462.8, -19.62, -16.72, top + 0.015, "concrete");
  walk.deck(fall - 462.8, fall - 436.7, -14.61, -12.11, top + 0.016, "concrete");

  const sign = g.face(p(-16.97, 473.35), p(-14.77, 474.42));
  sign.box(0, sign.length, top + 0.55, top + 6.33, -0.18, 0.18, "directory", 0x515356, true);
  sign.panel(sign.length, 0, top + 0.55, top + 6.33, "directory", -0.196);
  for (const x of [-0.11, sign.length + 0.11]) {
    sign.box(x - 0.12, x + 0.12, top - 0.05, top + 6.38, -0.22, 0.22, 0x707171, trim, true);
  }
  sign.stop(-0.15, sign.length + 0.15, 0, 0.22);
}

function shops(g, detail, a, b, tenants) {
  const f = g.face(a, b), near = detail.face(a, b);
  const y = c.top;
  const scale = f.length / tenants.reduce((total, [, width]) => total + width, 0);
  let l = 0;
  for (const [i, [sign, width]] of tenants.entries()) {
    const r = l + width * scale;
    const door = l + Math.min(1.04, width * 0.25), edge = door + 1.13;
    f.panel(l, door, y - 0.15, y + 2.97, "food", 0, panels[i % 3]);
    f.panel(door, edge, y - 0.15, y + 2.97, "takeout", 0, panels[(i + 1) % 3]);
    f.bays(edge, r, y - 0.15, y + 2.97, Math.max(1, Math.round((r - edge) / 1.6)), 1, "shop", 0, panels);
    f.panel(l, r, y + 2.97, y + 4.38, "metal", 0, 0xddd9d3);
    const m = (r + l) * 0.5, w = Math.min(2.13, (r - l - 0.38) / 2);
    f.panel(m - w, m + w, y + 3.13, y + 3.94, sign, 0.037);
    near.box(door - 0.045, door + 0.045, y, y + 2.97, 0, 0.084, trim);
    near.box(edge - 0.045, edge + 0.045, y, y + 2.97, 0, 0.084, trim);
    near.box(l, l + 0.13, y - 0.01, y + 2.98, 0, 0.16, sand, trim);
    l = r;
  }
  f.box(0.01, f.length - 0.01, y + 2.83, y + 3.02, -0.04, 0.95, 0x6b6561, 0x393536);
  f.stop(0, f.length);
}

function office(g, a, b, top, floors) {
  const face = g.face(a, b);
  const n = Math.max(1, Math.round(face.length / 5.8));
  const width = face.length / n, y = c.top + 4.38, h = (top - y) / floors;
  for (let i = 0; i < floors; i++) {
    const level = y + i * h;
    face.bays(0, face.length, level, level + h - 0.65, n, 1, i ? "office" : "silverOffice", 0, panels);
    face.panel(0, face.length, level + h - 0.65, level + h, "metal", 0, 0xd9d6d1);
  }
  for (let i = 0; i <= n; i++) {
    const l = 0.036 + (face.length - 0.492) * i / n;
    face.box(l, l + 0.42, y - 0.13, top + 0.045, -0.04, 0.27, "metal", 0xaaa9a1);
  }
  if (floors === 3) face.panel(0.51, Math.min(width * 2.5, face.length - 0.51),
    top - 0.59, top - 0.07, "commons", 0.29);
}

export function universityCommons(g, detail, ring) {
  terrace(g, detail);
  const [a, , , , , b, d, , , e, f, h, i, j, k] = ring;
  const cut = (a, b) => {
    const [x, s] = king.local(...a), [u, t] = king.local(...b);
    return p(x + (u - x) * (482.4 - s) / (t - s), 482.4);
  };
  const l = cut(k, j), r = cut(e, f);
  const low = c.top + 4.38, mid = low + 6.7, high = mid + 3.35;
  g.cap(ring.slice(0, 10), low);
  g.cap([a, e, r, l, k], mid);
  g.cap([l, r, f, h, i, j], high);
  g.wall(e, a, low, mid, "metal", 0xd1cbc0);
  g.wall(r, l, mid, high, "metal", 0xcccac7);
  shops(g, detail, d, b, [["owl", 6.5], ["loop", 4.3], ["thai", 3.6], ["lazeez", 4.4], ["smoke", 5.2]]);
  shops(g, detail, r, e, [["kajun", 4.7], ["tea", 4.6], ["chef", 5.3], ["commons", 5.2]]);
  shops(g, detail, f, r, [["wine", 8.8], ["melt", 4.8], ["poke", 4.6], ["sub", 4.9], ["fresh", 4.8], ["burrito", 4.6]]);
  office(g, r, e, mid, 2);
  office(g, f, r, high, 3);

  function exterior(a, b, top) {
    const face = g.face(a, b);
    const n = Math.max(1, Math.round(face.length / 4.4));
    face.bays(0, face.length, -0.14, low, n, 1, "concrete", 0, panels);
    if (top > low) {
      const levels = top === mid ? 2 : 3;
      face.bays(0, face.length, low, top, n, levels, face.length > 9 ? "silver" : "metal", 0, panels);
    }
    face.stop(0, face.length);
  }
  for (let n = 0; n <= 8; n++) if (n !== 5) exterior(ring[n + 1], ring[n], low);
  for (const [x, z] of [[k, a], [l, k]]) exterior(z, x, mid);
  for (const [x, z] of [[f, h], [h, i], [i, j], [j, l]]) exterior(z, x, high);
  for (const [s, x, top] of [[443, -43, low], [454, -40, low], [472, -47, mid],
    [477, -39, mid], [492, -43, high], [506, -51, high], [511, -39, high]]) {
    const plant = g.face(p(x, s), p(x + 4, s));
    plant.box(0, 3.83, top - 0.1, top + 1.1, -1.8, 0.4, "louvers", 0x9b9891, true);
  }
}
