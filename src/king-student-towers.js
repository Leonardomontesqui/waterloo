import { king, entry315, entry333, entry345 } from "./king-student-grade.js";

const white = 0xd7d5d0, graphite = 0x49474b, concrete = 0xb0a9a0;
const day = [0xffffff, 0xf4f4f1, 0xf0f2f4, 0xe3e6e9, 0xebedf0];
const shadow = [0xd0ccc8, 0xe1dcd8, 0xbac2cb, 0xd2d8dc];

function storeys(f, l, r, bottom, top, floors, width, skin, tint = day) {
  const n = Math.max(1, Math.round((r - l) / width));
  const bay = (r - l) / n, h = (top - bottom) / floors;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < floors; j += 4) {
      const run = Math.min(4, floors - j);
      f.panel(l + i * bay, l + (i + 1) * bay, bottom + j * h,
        bottom + (j + run) * h, skin, 0, tint[(i * 7 + j) % tint.length], run / 4);
    }
  }
}

function shell(g, ring, h, reveal, draw) {
  g.cap(ring, h);
  for (const [i, b] of ring.entries()) {
    const a = ring[(i + 1) % ring.length];
    const f = g.face(a, b), w = f.length;
    f.stop(0, w);
    if (w < 3) {
      f.panel(0, w, -0.1, h, "metal", 0, reveal);
      continue;
    }
    draw(i, f, w);
    f.box(0.2, w - 0.2, h - 0.19, h + 0.17, -0.17, 0.19, reveal, 0x807c77, true);
  }
}

function landing(g, f, spec, center, u) {
  const { depth, rise = 0, steps, tread, width } = spec;
  const y = 0.036 + steps * rise;
  const l = center - width / 2, r = center + width / 2;
  const toWalk = (p) => king.point(u, king.local(...p)[1]);
  const a = f.point(l - 0.22), b = f.point(r + 0.22);
  g.quad(toWalk(a), toWalk(b), b, a, 0.021, 0.033, "paving");
  if (!steps) return y;

  f.deck(l, r, 0, depth, y, "concrete");
  for (let i = 0; i < steps; i++) {
    const d = depth + i * tread, top = y - i * rise;
    f.deck(l, r, d, d + tread, top, "concrete");
    f.panel(l, r, top - rise, top, "concrete", d + tread, 0xaea9a3);
  }
  for (const x of [l, r]) {
    const d = depth + steps * tread;
    const a = f.point(x, 0), b = f.point(x, d);
    g.collision(a, b, 0.036);
    g.wall(...(x === l ? [a, b] : [b, a]), 0, y + 0.07, "stone");
    for (const p of [0.36, depth - 0.12, d - 0.12]) {
      f.box(x - 0.032, x + 0.032, y - 0.04, y + 0.98, p - 0.032, p + 0.032, graphite, graphite, true);
    }
    f.box(x - 0.045, x + 0.045, y + 0.95, y + 1.006, 0.28, d - 0.05, graphite, graphite, true);
  }
  return y;
}

function service(f, width, h) {
  f.box(width * 0.24, width * 0.5, h - 0.03, h + 2.45, -11.7, -6.17, "louvers", 0xa19d96, true);
  f.box(width * 0.62, width * 0.79, h - 0.06, h + 1.35, -8.44, -5.07, "metal", 0x837f7d, true);
}

function portal(f, x, ground, top, skin, size, shade = concrete) {
  f.panel(x - size / 2, x + size / 2, ground, top, skin, 0.043);
  for (const d of [-1, 1]) {
    const u = x + d * (size / 2 + 0.14);
    f.box(u - 0.14, u + 0.14, 0, top, 0.01, 0.35, shade, 0x8d8a86);
  }
}

export function prestonHouse(g, trim, ring) {
  const h = 53.7;
  shell(g, ring, h, 0x756e65, (i, f, w) => {
    const end = i === 5 || i === 11;
    const center = i === 2;
    const m = w / 2;
    f.bays(0, w, -0.07, 10.95, Math.round(w / 3.18), 2, "stone", 0, day);
    for (let j = 0, n = Math.floor(w / 3.41); j < n; j++) {
      const x = (j + 0.5) * w / n;
      if ((end && Math.abs(m - x) < 6.7) || (center && Math.abs(m - x) < 2.15)) continue;
      f.bays(x - 1.03, x + 1.03, 0.92, 10.57, 1, 3, "fluted", 0.027, day);
    }
    f.box(0.249, w - 0.249, 10.8, 11.13, 0, 0.19, graphite, 0x827971);
    if (end) {
      const l = m - 4.56, r = m + 4.56;
      storeys(f, 0, l, 10.95, h, 14, 5.3, "pair");
      f.bays(l, r, 10.95, h, 2, 6, "metal", 0, shadow);
      storeys(f, r, w, 10.95, h, 14, 5.3, "pair");
      for (const x of [l, r]) f.box(x - 0.12, x + 0.12, 0.14, h + 0.46, 0, 0.39, 0x78736c);
    } else {
      storeys(f, 0, w, 10.95, h, 14, 8.11, center ? "spandrel" : "preston");
      for (const height of [20.03, 43.68]) {
        f.box(0.285, w - 0.285, height, height + 0.23, 0.01, 0.23, 0x968c80);
      }
      if (i === 0 || i === 4) {
        f.box(0.08, w - 0.08, h - 0.49, h + 0.48, -0.49, 0.43, graphite, 0xa6a098, true);
      }
    }
    if (!center) return;
    const base = landing(g, f, entry315, m, -11.91);
    portal(f, m, base, 4.59, "prestonDoor", 3.43, white);
    for (const sign of [-1, 1]) {
      for (const offset of [2.06, 2.73]) {
        const x = m + offset * sign;
        f.box(x - 0.15, x + 0.15, 0.019, 4.53, 1.42, 1.77, white, 0xbdb8af, true);
        f.stop(x, x, 1.6, 0.167);
      }
    }
    f.box(m - 3.41, m + 3.41, 4.4, 4.82, 0, 1.99, white, 0xb6afa8);
    f.box(m - 5.85, m + 5.85, 4.75, 5.52, 0, 2.16, "metal", 0xc3c0be);
    f.panel(m - 4.67, m + 4.67, 5.45, 6.17, "prestonID", 2.185);
    service(f, w, h);
  });
}

export function luxeOne(g, trim, ring) {
  const h = 53.7;
  shell(g, ring, h, 0xbdb6a5, (i, f, w) => {
    const end = i === 9 || i === 19;
    const middle = i === 4 || i === 14;
    const outer = i === 0 || i === 8 || i === 10 || i === 18;
    const m = w / 2;
    f.bays(0, w, -0.078, 4.1, Math.ceil(w / 3.22), 1, "fluted", 0, day);
    if (middle) {
      storeys(f, 0, w, 4.1, 20.05, 5, 8.77, "silvery");
      storeys(f, 0, w, 20.05, h, 11, w, "luxe");
      for (const x of [0.02, w - 0.74]) f.box(x, x + 0.72, 4.21, h + 0.11, 0, 0.18, 0xc7bfb4);
    } else {
      const high = outer ? h - 3.08 : h;
      storeys(f, 0, w, 4.1, high, outer ? 15 : 16, end ? 5.98 : 5.38, outer ? "cream" : "lime");
      if (outer) f.panel(0, w, high, h, "metal", 0, 0xd9d1c7);
    }
    f.box(0.278, w - 0.278, 9.81, 10.06, 0, 0.23, 0x93918e);
    if (i !== 4) return;
    const base = landing(g, f, entry333, m, -12.35);
    portal(f, m, base, 6.31, "lobby", 4.34, white);
    f.box(0.048, w - 0.048, 6.23, 6.54, -0.07, 1.22, 0x767779, graphite, true);
    f.panel(m - 0.88, m + 0.88, 6.52, 7.06, "address333", 1.25);
    f.box(0.34, w - 0.34, h - 0.16, h + 0.76, -2.12, 0.32, 0xb2a893, 0x938a7e, true);
    for (const x of [1.85, m, w - 1.85]) {
      f.box(x - 0.088, x + 0.088, h + 0.74, h + 2.41, -0.47, -0.25, graphite, graphite, true);
    }
    f.box(-0.33, w + 0.33, h + 2.35, h + 2.69, -1.04, 0.32, 0x8f8a81, 0x706e69, true);
    service(f, w, h);
  });
}

export function kingsLanding(g, _, ring) {
  const h = 32;
  shell(g, ring, h, 0xcfc6b7, (i, f, w) => {
    const m = w / 2;
    f.bays(0, w, -0.06, 8.43, Math.round(w / 3), 2, "stone", 0, day);
    const n = i % 2 ? 3 : 5;
    for (let j = 0; j < n; j++) {
      if (j === 2 && i === 2) continue;
      const x = w / n * (j + 0.5);
      f.bays(x - 1.02, x + 1.02, 0.83, 7.91, 1, 2, "fluted", 0.04, shadow);
    }
    f.box(0.02, w - 0.02, 8.15, 8.48, 0, 0.32, 0xc0b6a4);
    storeys(f, 0, w, 8.43, h, 8, i % 2 ? 5.45 : 4.42, i % 2 ? "landingEnd" : "lime");
    if (i !== 2) return;
    landing(g, f, { width: 2.83, steps: 0 }, m, 8.79);
    portal(f, m, 0.036, 4.91, "landing", 3.81, 0xc9bfa4);
    f.panel(m - 1.83, m + 1.83, 4.7, 5.29, "landingID", 0.073);
    for (let j = 0; j < 8; j++) {
      const y = 8.56 + j * 2.94;
      f.box(m - 1.61, m + 1.61, y, y + 0.13, 0, 0.46, 0x79736a);
      f.panel(m - 1.56, m + 1.56, y + 0.13, y + 1.06, "guard", 0.43, 0x707073);
    }
    service(f, w, h);
  });
}

function balconies(g, f, detail, l, r, bottom, top, count) {
  const dy = (top - bottom) / count;
  for (let i = 0; i < count; i++) {
    const y = bottom + dy * i;
    f.box(l, r, y, y + 0.21, 0, 1.44, 0xc5bcb1, 0x8b8886);
    f.panel(l, r, y + 0.21, y + 1.31, "guard", 1.38, 0x879cac);
    g.wall(f.point(l, 0), f.point(l, 1.38), y + 0.21, y + 1.31, "guard", 0x6e8294);
    g.wall(f.point(r, 1.38), f.point(r, 0), y + 0.21, y + 1.31, "guard", 0x8a959d);
    detail.box(l - 0.019, r + 0.019, y + 1.31, y + 1.376, 1.32, 1.44, 0x9c9d9f, graphite, true);
  }
}

export function luxeTwo(g, trim, ring) {
  const h = 69.2, level = 7.01;
  shell(g, ring, h, 0xaca299, (i, f, w) => {
    const m = w / 2;
    if (i % 2) {
      f.bays(0, w, -0.13, level, 5, 1, "double", 0, shadow);
      f.bays(0, w * 0.26, level, h, 1, 3, "cap");
      storeys(f, w * 0.26, w * 0.82, level, h, 20, 6.9, "glassFin");
      f.bays(w * 0.82, w, level, h, 1, 3, "cap");
      f.box(0.26, w - 0.26, level - 0.53, level - 0.02, 0, 0.83, 0xcbc7c6, graphite);
      return;
    }
    const l = m - 9.16, r = m + 9.16;
    f.bays(0, w, -0.08, level, 5, 1, "double", 0, shadow);
    for (const [left, right] of [[0, l], [r, w]]) {
      f.bays(left, right, level, h, 1, 4, "cap", 0, day);
      f.box(left + 0.16, right - 0.16, level, h - 0.28, 0, 0.43, "cap", graphite);
    }
    storeys(f, l, r, level, h, 20, 8.74, "charcoal");
    for (const x of [l + 0.23, r - 3.34]) {
      balconies(g, f, trim.face(f.point(0), f.point(w)), x, x + 3.06, level, h, 20);
    }
    for (const x of [l + 3.45, m, r - 3.45]) {
      f.box(x - 0.115, x + 0.115, level - 0.03, h + 0.33, 0, 0.26, graphite, 0x615c59);
    }
    f.box(-0.07, w + 0.07, h - 0.23, h + 0.66, -1.81, 1.61, 0xe2d9ce, 0x968f86, true);
    if (i) return;
    const door = l + 2.04;
    landing(g, f, { width: 3.98, steps: 0 }, door, -12.4);
    portal(f, door, 0.035, 3.13, "gate", 2.26, 0xc5c1bd);
    f.panel(door + 1.34, door + 3.56, 0.048, 6.54, "wood", 0.121);
    f.bays(door + 3.56, r, 0.06, 6.52, 2, 1, "double", 0.094);
    for (const x of [l - 0.08, r + 0.08]) {
      f.box(x - 0.27, x + 0.27, 0.021, 6.87, 0.06, 0.82, white, 0xaca8a2, true);
      f.stop(x, x, 0.44, 0.39);
    }
    f.box(0.18, w - 0.18, 6.51, level - 0.012, 0, 1.73, 0xc7c2be, graphite);
    f.deck(l, r, 1.69, 0.03, 6.49, "soffit");
    f.deck(door + 2.39, r + 0.38, 0, 2.28, 0.042, "concrete");
    for (const y of [0.165, 1.02]) {
      f.box(door + 2.47, r + 0.34, y, y + 0.057, 2.23, 2.29, graphite, graphite, true);
    }
    for (let j = 0; j <= 9; j++) {
      const x = door + 2.53 + (r - door - 2.25) * j / 9;
      f.box(x - 0.024, x + 0.024, 0.025, 1.069, 2.236, 2.277, graphite, graphite, true);
    }
    f.stop(door + 2.51, r + 0.26, 2.26);
    service(f, w, h);
  });
}

export function kingsCourt(g, _, ring) {
  const h = 47.5;
  shell(g, ring, h, 0xb9b7ae, (i, f, w) => {
    const m = w * 0.5;
    const n = Math.round(w / 3.7);
    f.bays(0, w, -0.11, 10.63, Math.round(w / 4), 2, "stone", 0, day);
    for (let j = 0; j < n; j++) {
      const x = (0.5 + j) * w / n;
      if (i === 0 && Math.abs(m - x) < 6.56) continue;
      f.bays(x - 0.94, x + 0.94, 0.73, 9.97, 1, 3, "fluted", 0.028, shadow);
    }
    if (i % 2) {
      storeys(f, 0, w, 10.63, h, 12, 8.16, "court");
    } else {
      const l = m - 9.8, r = m + 9.8;
      storeys(f, 0, l, 10.63, h, 12, 6.87, "court");
      storeys(f, l, r, 10.63, h, 12, 9.6, "grey");
      storeys(f, r, w, 10.63, h, 12, 6.87, "court");
      f.box(l - 0.03, r + 0.03, h - 0.21, h + 0.86, -1.45, 0.31, 0xb0afac, 0x797977, true);
      for (const x of [l, r]) {
        f.box(x - 0.24, x + 0.24, 10.52, h - 0.41, 0, 0.48, 0x8d8985, 0x757271);
      }
    }
    for (const y of [10.53, 24.14, 37.73]) {
      f.box(0.038, w - 0.038, y, y + 0.21, 0, 0.22, 0x9f9c92, 0x7a7872);
    }
    if (i) return;
    const base = landing(g, f, entry345, m, -9.84);
    f.bays(m - 6.72, m + 6.72, 4.79, 10.43, 4, 2, "fluted", 0.051, shadow);
    portal(f, m, base, 4.39, "bank", 3.85);
    for (const sign of [-1, 1]) {
      for (const d of [2.66, 4.65]) {
        const x = m + sign * d;
        f.box(x - 0.36, x + 0.36, 0.02, d > 3 ? 8.5 : 4.46, 0.19, 1.62, "stone", concrete, true);
        f.stop(x, x, 0.94, 0.6);
      }
    }
    f.box(m - 6.28, m + 6.28, 8.24, 8.73, 0, 1.89, 0x96918a, 0x756f69);
    f.box(m - 3.48, m + 3.48, 4.33, 4.84, 0, 1.92, 0xbbbbb5, 0x777268);
    f.panel(m - 2.46, m + 2.46, 8.37, 9.31, "address345", 1.912);
    service(f, w, h);
  });
}
