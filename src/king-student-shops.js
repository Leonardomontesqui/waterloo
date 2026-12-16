import { gallery, king } from "./king-student-grade.js";

const black = 0x302c2c, sill = 0xb2aaa1;
const glass = [0xf7f8fa, 0xd6d9db, 0xcccccb, 0xe5e7e6];
const wall = [0xffffff, 0xf9f4ec, 0xe4e0d7];

function block(g, ring, top, material, draw) {
  g.cap(ring, top);
  for (const [i, b] of ring.entries()) {
    const a = ring[(i + 1) % ring.length];
    const f = g.face(a, b);
    if (draw(i, f, a, b)) continue;
    const n = Math.max(1, Math.round(f.length / 4));
    f.bays(0, f.length, -0.12, top, n, Math.max(1, Math.round(top / 3.5)), material, 0, wall);
    const inset = i % 2 || (i === 0 && ring.length % 2) ? 0.18 : -0.015;
    f.box(inset, f.length - inset, top - 0.13, top + 0.09, -0.14, 0.03, black, 0x4a4744, true);
    f.stop(0, f.length);
  }
}

function apron(g, a, b, boundary, cuts = []) {
  const f = g.face(a, b);
  const n = Math.ceil(f.length / 3.8);
  const edge = (q) => {
    const [, s] = king.local(...q);
    return king.point(boundary(s), s);
  };
  const steps = Array.from({ length: n + 1 }, (_, i) => i / n);
  const start = king.local(...a)[1], length = king.local(...b)[1] - start;
  for (const cut of cuts) {
    const t = (cut - start) / length;
    if (t > 0.01 && t < 0.99) steps.push(t);
  }
  steps.sort((a, b) => a - b);
  for (let i = 1; i < steps.length; i++) {
    const l = f.point(f.length * steps[i - 1]), r = f.point(f.length * steps[i]);
    g.quad(edge(l), edge(r), r, l, 0.024, 0.034, "paving");
  }
}

function tenants(f, shops, y, top, d = 0) {
  let l = 0;
  for (const [i, [sign, r]] of shops.entries()) {
    const m = (l + r) / 2, w = Math.min(2.56, (r - l) * 0.43);
    const h = top - 0.73;
    if (sign === "pizzaID") {
      f.panel(l, r, y, h, "pizza", d);
    } else {
      const door = r - 1.55;
      const n = Math.max(1, Math.round((door - l) / 1.9));
      f.bays(l, door, y, h, n, 1, "shop", d, glass);
      f.panel(door, r, y, h, "takeout", d, glass[i % 4]);
      f.panel(door - 0.05, door + 0.05, y, h, black, d + 0.029);
      if (sign === "kitchen") f.panel(m - 0.86, m + 0.22, y + 0.48, h - 0.23, "kim", d + 0.04);
    }
    f.panel(l, r, h, top, 0x373332, d);
    f.panel(m - w, m + w, h + 0.052, top - 0.063, sign, d + 0.043);
    f.box(l + 0.076, l + 0.22, y - 0.016, top - 0.013, d - 0.03, d + 0.16, "storeBrick", black);
    l = r;
  }
}

function flight(g, f, near, reverse) {
  const { width, start, landing, end, steps, floor, base, rail, outside } = gallery;
  const at = (x) => reverse ? width - x : x;
  const point = (x, d) => f.point(at(x), d);
  const dy = (floor - base) / steps, dx = (landing - start) / steps;
  const tread = (a, b, y) => f.deck(Math.min(at(a), at(b)), Math.max(at(a), at(b)),
    rail, outside, y, "concrete");
  for (let i = 0; i < steps; i++) {
    const x = start + i * dx, y = base + i * dy;
    const a = point(x, rail), b = point(x, outside);
    g.wall(reverse ? b : a, reverse ? a : b, y, y + dy, "concrete", 0xb4afa9);
    tread(x, x + dx, y + dy);
  }
  tread(landing, end, floor);
  const left = Math.min(at(start), at(landing)), right = Math.max(at(start), at(landing));
  const y0 = reverse ? floor : base, y1 = reverse ? base : floor;
  for (const d of [rail, outside]) {
    if (d === rail) {
      f.panel(right, left, -0.015, [y0 + 0.16, y1 + 0.16], "storeBrick", d - 0.014);
    } else {
      f.panel(left, right, -0.015, [y1 + 0.16, y0 + 0.16], "storeBrick", d);
    }
    f.stop(left, right, d, 0.074);
    for (let i = 0; i <= 5; i++) {
      const x = at(start + (landing - start) * i / 5);
      const y = base + (floor - base) * i / 5;
      near.box(x - 0.032, x + 0.032, y + 0.128, y + 1.15, d - 0.045, d + 0.045, black, black, true);
    }
    for (const h of [0.62, 1.1]) {
      const ya = y0 + h, yb = y1 + h;
      const a = f.point(left, d + 0.03), b = f.point(right, d + 0.03);
      const c = f.point(left, d - 0.03), e = f.point(right, d - 0.03);
      g.wall(a, b, [ya, yb], [yb + 0.066, ya + 0.066], black);
      g.wall(e, c, [yb, ya], [ya + 0.066, yb + 0.066], black);
      g.quad(c, a, b, e, ya + 0.066, yb + 0.066, 0x5f5955);
    }
  }
  const lo = Math.min(at(landing), at(end)), hi = Math.max(at(landing), at(end));
  f.panel(lo, hi, -0.04, floor, "storeBrick", outside);
  f.panel(hi, lo, -0.04, floor - 0.24, "storeBrick", rail - 0.011);
  f.stop(lo, hi, outside);
  f.stop(lo, hi, rail, 0.055, -0.2, floor - 0.43);
  f.box(lo + 0.038, hi - 0.038, floor + 1.09, floor + 1.15,
    outside - 0.073, outside + 0.015, black, black, true);
  const q = point(end, outside), r = point(end, rail);
  g.wall(reverse ? r : q, reverse ? q : r, -0.03, floor + 1.13, "storeBrick");
  g.collision(q, r);
  for (const x of [lo + 0.09, hi - 0.09]) {
    f.box(x - 0.04, x + 0.04, floor - 0.03, floor + 1.12, outside - 0.065, outside + 0.018, black, black, true);
  }
}

export function kingGallery(g, trim, ring) {
  const { width: w, floor, base, inside, rail, landing, end } = gallery;
  const f = g.face(ring[3], ring[2]), near = trim.face(ring[3], ring[2]);
  const top = 7.58;
  block(g, ring, top, "storeBrick", (i) => i === 2);
  apron(g, ring[3], ring[2], (s) => s < 500
    ? 9.6 + (s - 500) * 0.2 / 89
    : s < 533 ? 9.6 + (s - 500) * 0.2 / 33 : 9.8 + (s - 533) * 2.34 / 11.24, [500, 533]);
  tenants(f, [["bowl", 11.14], ["dice", 20.82], ["boys", 29.95], ["kitchen", 37.8],
    ["pizzaID", w]], base, floor - 0.24, inside);
  tenants(f, [["esc", 14.44], ["health", 25.31], ["dental", w]], floor, top - 0.67, inside);
  f.stop(0, w, inside);
  f.deck(0, w, inside, 0, base, "paving");
  f.deck(0, w, inside, rail, floor, "concrete");
  f.deck(0, w, rail, inside, floor - 0.24, "cladding");
  f.panel(0, w, floor - 0.24, floor, 0x907b69, rail);
  f.box(-0.03, w + 0.03, top - 0.67, top + 0.064, inside - 0.03, rail + 0.34, 0x3c3330, 0x51493f, true);
  for (const [l, r] of [[0, landing], [end, w - end], [w - landing, w]]) {
    f.stop(l, r, rail, 0.04, floor - 0.53);
    const n = Math.round((r - l) / 1.95);
    for (const h of [floor + 0.18, floor + 1.03]) {
      f.box(l + 0.036, r - 0.036, h, h + 0.058, rail - 0.054, rail + 0.04, black, black, true);
    }
    for (let i = 0; i <= n; i++) {
      const x = l + 0.08 + (r - l - 0.16) * i / n;
      near.box(x - 0.03, x + 0.03, floor - 0.013, floor + 1.06, rail - 0.033, rail + 0.022, black, black, true);
    }
  }
  for (const x of [0.18, 8.65, 18.25, 28.13, w - 8.65, w - 0.18]) {
    f.box(x - 0.16, x + 0.16, -0.07, top - 0.53, 0.063, rail + 0.084, "storeBrick", 0x604a43, true);
    f.stop(x, x, 0.29, 0.225);
  }
  for (const [x, a] of [[0, ring[3]], [w, ring[2]]]) {
    g.collision(a, f.point(x, rail));
    g.wall(...(x ? [f.point(x, rail), a] : [a, f.point(x, rail)]), 0, top, "storeBrick");
  }
  f.panel(8.96, 14.41, floor + 0.19, floor + 1.02, "esc", rail + 0.064);
  f.panel(19.24, 27.57, floor + 0.19, floor + 1.02, "health", rail + 0.064);
  f.panel(29.1, 36.65, floor + 0.19, floor + 1.02, "dental", rail + 0.064);
  f.panel(6.98, 8.05, floor + 0.65, floor + 1.74, "vr", inside + 0.061);
  g.face(ring[0], ring[3]).panel(22.45, 25.98, 5.07, 6.76, "number", 0.042);
  flight(g, f, near, false);
  flight(g, f, near, true);
  for (const [i, x] of [3.76, 15.2, 28.4, 37.9].entries()) {
    const y = -7.2 - i % 2 * 6;
    f.box(x, x + 3.4, top - 0.09, top + 1.12, y - 2.1, y, "louvers", 0x8e8a86, true);
  }
}

export function kingGrill(g, trim, ring) {
  const top = 7.2;
  const f = g.face(ring[3], ring[2]), front = trim.face(ring[3], ring[2]);
  const w = f.length, landing = 0.507;
  block(g, ring, top, "yellow", (i, side) => {
    if (i === 2) return true;
    if (i !== 1 && i !== 3) return false;
    const n = Math.round(side.length / 3.6);
    side.bays(0, side.length, -0.09, 4.35, n, 1, i === 1 ? "food" : "yellow", 0, wall);
    side.bays(0, side.length, 4.35, top, n, 1, "silver", 0, glass);
    side.box(0.06, side.length - 0.06, 4.09, 4.25, -0.03, 0.73, black);
    side.stop(0, side.length);
    return true;
  });
  apron(g, ring[3], ring[2], (s) => s < 533
    ? -12.2 + (s - 533) * 0.3 / 33
    : -12.2 - Math.max(0, s - 544.274) * 2.384 / 28.949, [533, 544.274]);
  f.deck(0, w, 0, 1.05, landing, "concrete");
  for (let i = 0; i < 3; i++) {
    const y = landing - i * 0.157, d = 1.05 + i * 0.37;
    f.deck(0, w, d, d + 0.37, y, "concrete");
    f.panel(0, w, y - 0.157, y, "concrete", d + 0.37, 0x98958a);
  }
  for (const x of [0, w]) {
    const a = f.point(x), b = f.point(x, 2.16);
    g.wall(...(x ? [b, a] : [a, b]), -0.14, landing + 0.42, "yellow");
    g.collision(a, b);
  }
  f.stop(0, w);
  for (const x of [0, 9.84, w - 0.42]) {
    f.box(x + 0.017, x + 0.403, -0.09, 0.84, 1.15, 2.29, "yellow", 0x867364, true);
    f.deck(x + 0.08, x + 0.34, 1.25, 2.18, 0.857, "soil");
    g.collision(f.point(x + 0.21, 1.3), f.point(x + 0.21, 2.08), 0.19);
  }
  f.bays(0, 5.74, landing, 3.33, 2, 1, "shop", 0, glass);
  f.panel(5.74, 9.99, landing, 3.33, "gyuDoor");
  f.bays(9.99, 15.83, landing, 3.33, 2, 1, "food", 0, glass);
  f.panel(15.83, 17.19, landing, 3.33, "takeout");
  f.bays(17.19, w, landing, 3.33, 3, 1, "shop", 0, glass);
  for (const x of [0.03, 5.24, 9.84, 14.1, 17.15, w - 0.45]) {
    f.box(x, x + 0.417, landing - 0.011, 3.39, 0, 0.24, "yellow", sill);
  }
  f.panel(0, w, 3.33, 4.26, black);
  f.panel(0.28, 9.7, 3.43, 4.14, "gyubee", 0.043);
  f.panel(10.15, 14.6, 3.43, 4.14, "gino", 0.043);
  f.panel(14.79, 18.83, 3.43, 4.14, "penny", 0.043);
  f.panel(19.01, w - 0.28, 3.43, 4.14, "sultan", 0.043);
  f.box(-0.027, w + 0.027, 4.2, 4.45, -0.042, 1.49, black, 0x635b50, true);
  f.bays(0, w, 4.26, top, 7, 1, "yellow", 0, wall);
  f.box(-0.03, w + 0.03, top - 0.11, top + 0.12, -0.21, 0.16, 0x54463f, black, true);
  for (let i = 0; i < 6; i++) {
    const l = 1.31 + 3.76 * i;
    f.panel(l, l + 1.46, 5.07, 6.75, "food", 0.02);
    front.box(l - 0.13, l + 1.58, 4.96, 5.085, 0, 0.17, 0x96887c, black);
  }
  for (let i = 0; i < 8; i++) {
    const x = 0.68 + i * 3.03;
    front.box(x, x + 0.135, 4.42, 5.34, 1.21, 1.34, 0x493925, black, true);
  }
  front.box(0.43, w - 0.43, 5.26, 5.38, 1.17, 1.37, 0x493925, black, true);
  for (const x of [0.43, 7.98, 18.13]) {
    f.box(x, x + 3.32, top - 0.06, top + 0.87, -14, -11.85, "louvers", sill, true);
  }
}

function pylon(g, u, s, width, height, label, h) {
  const a = king.point(u - width * 0.45, s + width * 0.22);
  const b = king.point(u + width * 0.45, s - width * 0.22);
  const sign = g.face(a, b), w = sign.length;
  sign.box(w / 2 - 0.12, w / 2 + 0.12, -0.04, height - h + 0.09, -0.12, 0.12, black, 0x484848, true);
  sign.box(0, w, height - h, height, -0.164, 0.164, label, 0x565359, true);
  sign.panel(w, 0, height - h, height, label, -0.18);
  sign.stop(w / 2, w / 2, 0, 0.17);
}

function glazing(f, l, r, n, height, skin, color) {
  f.bays(l, r, 0.36, height, n, 1, skin, 0.023, glass);
  for (let j = 0; j <= n; j++) {
    const x = l + j * (r - l) / n;
    f.box(x - 0.049, x + 0.049, 0.28, height + 0.05, 0, 0.128, color);
  }
  f.box(l - 0.043, r + 0.043, 0.2, 0.354, 0, 0.164, color);
  f.panel(l, r, height * 0.74, height * 0.74 + 0.11, color, 0.06);
}

export function kingBank(g, _, ring) {
  const h = 6.94;
  block(g, ring, h, "metal", (i, f, a, b) => {
    f.bays(0, f.length, -0.09, h, Math.round(f.length / 2.9), 2, "metal");
    if (i === 0) {
      apron(g, a, b, () => -12.55);
      glazing(f, 0.79, 6.97, 3, 4.55, "shop", sill);
      glazing(f, 9.11, 12.48, 2, 4.55, "shop", sill);
      f.panel(1.13, 7.89, 4.91, 6.32, "bmo", 0.041);
    } else if (i === 1) {
      glazing(f, 1.29, 11.87, 5, 4.6, "shop", sill);
      f.panel(12.11, 15.41, 0.04, 3.54, "bank", 0.06);
      f.panel(12.11, 15.41, 3.54, 4.6, "shop", 0.06);
      f.panel(8.77, 15.42, 4.93, 6.36, "bmo", 0.044);
      f.box(11.68, 15.84, 3.7, 3.97, 0, 1.15, 0xb6b4ae, 0x8a8682);
      f.deck(0, f.length, 0, 1.9, 0.038, "concrete");
      for (const x of [2, 7, 11.44, 16.08]) {
        f.box(x - 0.09, x + 0.09, 0.017, 0.84, 1.53, 1.71, 0x72716f, 0x5f5f5a, true);
        f.stop(x, x, 1.62, 0.102);
      }
    } else if (i === 3) {
      glazing(f, 19.62, 23.43, 2, 4.32, "shop", sill);
    }
    f.stop(0, f.length);
    return true;
  });
  const street = g.face(ring[1], ring[0]);
  street.box(6.3, 9.7, h - 0.04, h + 0.86, -18.2, -16.4, "louvers", sill, true);
  pylon(g, -13.85, 416.18, 1.76, 6.3, "bankID", 1.28);
}

export function neighbours(g, _, ring) {
  block(g, ring, 4.39, "concrete", (i, f) => {
    if (i !== 1 && i !== 2) return false;
    f.bays(0, f.length, -0.09, 4.39, 4, 1, "concrete");
    glazing(f, 0.7, f.length - 3.04, 4, 2.91, "shop", black);
    f.panel(f.length - 2.84, f.length - 0.74, 0.016, 2.91, "takeout", 0.046);
    f.box(0.04, f.length - 0.04, 3.16, 4.38, -0.03, 0.81, 0x353737, black);
    f.panel(2.98, 6.66, 3.23, 4.29, "market", 0.833);
    f.deck(0.04, f.length - 0.04, 0.02, 1.51, 0.036, "concrete");
    f.stop(0, f.length);
    return true;
  });
  pylon(g, 14.66, 404.69, 2.33, 5.92, "market", 1.47);
}

export function sevenEleven(g, _, ring) {
  block(g, ring, 4.89, "storeBrick", (i, f, a, b) => {
    if (i !== 1 && i !== 2) return false;
    const w = f.length;
    f.bays(0, w, -0.051, 3.12, 4, 1, "storeBrick");
    f.panel(0, w, 3.12, 4.89, "cladding", 0, 0x705b56);
    glazing(f, 0.68, w - 4.32, 5, 2.89, "shop", black);
    if (i === 2) apron(g, a, b, (s) => s < 544.564
      ? 12.14 + (s - 544.24) * (s < 544.24 ? 2.34 / 11.24 : 0.08)
      : 12.166 - (s - 544.564) * 2.299 / 27.562, [544.24, 544.564]);
    else f.deck(0, w, 0, 2.09, 0.04, "concrete");
    f.panel(w - 4.23, w - 0.96, 0, 2.89, "bank", 0.055);
    f.box(0.065, w - 0.065, 3.02, 3.89, 0, 0.79, 0xe8e1d2, 0x5f5552);
    for (const [j, color] of [0x076544, 0xcf3424, 0xe67f32].entries()) {
      const y = 3.13 + j * 0.227;
      f.panel(0.068, w - 0.068, y, y + 0.18, color, 0.818);
    }
    f.panel(w - 3.96, w - 2.4, 2.944, 4.478, "seven", 0.86);
    f.stop(0, w);
    return true;
  });
  pylon(g, 15.77, 563.36, 1.77, 5.88, "eleven", 3.51);
  g.face(ring[2], ring[1]).box(7.68, 10.38, 4.84, 5.71, -8.8, -7.24, "louvers", 0x8c8c85, true);
}

export function perfectImage(g, _, ring) {
  const top = 5.44;
  block(g, ring, top, "cladding", (i, f) => {
    if (i < 1 || i > 4) return false;
    const w = f.length;
    f.panel(0, w, -0.16, 3.58, "storeBrick", 0, 0x938f94);
    f.panel(0, w, 3.58, top, "cladding", 0, 0x595153);
    f.box(i === 3 ? 0.55 : 0.035, w - (i === 4 ? 0.55 : 0.035), 3.35, 3.59, 0, 0.471, 0xd5c9b9, 0x736967);
    if (i === 2) {
      f.panel(0.19, w - 0.19, 0.024, 3.18, "studio", 0.041);
    } else if (i !== 3) {
      glazing(f, 0.67, w - 0.67, i === 1 ? 2 : 1, 2.82, "parlour", black);
      f.panel(0.98, w - 0.84, 3.88, 5.24, i === 4 ? "tattoo" : "perfect", 0.034);
    }
    f.stop(0, w);
    return true;
  });
  g.cap([...ring.slice(1, 6), king.point(29.9, 564.4), king.point(34.8, 565.2),
    king.point(37.7, 567.25), king.point(47.7, 567.2)], 0.039, "paving");
  g.face(ring[2], ring[1]).box(2.68, 5.84, top - 0.08, top + 1.08, -13.26, -11.67, "louvers", 0x655d5e, true);
}
