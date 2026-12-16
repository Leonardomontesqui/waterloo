import { axes } from "./plan.js";
import { site } from "./king-south-kit.js";
import { king } from "./king-noecker-towers.js";

const parish = axes(1488, 672, -.205);
const grey = 0xc6c5c5, bone = 0xe9e3d8;

function wing(k, rect, h, skin, windows, open = -1, tint = bone) {
  const ring = k.rect(...rect);
  const faces = k.sides(ring, -.12, .49, "stone", grey, true);
  for (const [i, f] of faces.entries()) {
    if (i === open) continue;
    const n = Math.max(1, Math.round(f.length / 4.77));
    const dry = f.length < 2.45;
    f.bays(0, f.length, .49, h, n, h > 4.7 ? 2 : 1, dry ? skin : windows, 0, tint);
  }
  return faces;
}

function front(f, number, h, wall, skin, x, y = 3.12, tint = bone) {
  const w = f.length, a = x - 1.32, b = x + 1.32;
  const lower = (l, r) => {
    if (r - l > .01)
      f.bays(l, r, .49, y, Math.max(1, Math.round((r - l) / 3.4)), 1,
        r - l > 1.76 ? skin : wall, 0, tint);
  };
  lower(0, a);
  lower(b, w);
  f.panel(a, b, .49, y, "door" + number);
  if (h > y) f.bays(0, w, y, h, Math.max(1, Math.round(w / 3.8)), 1, skin, 0, tint);
  f.box(a - .13, b + .13, -.04, .157, 0, .51, "concrete");
  f.box(a - .06, b + .06, .157, .322, 0, .32, "concrete");
  f.box(a, b, .322, .49, 0, .145, "concrete");
  f.stop(a, b, .37, .13, -.09, .5);
}

function porch(m, f, x, w, depth, h, skin = "metal") {
  const a = x - w / 2, b = x + w / 2;
  f.box(a, b, h, h + .23, 0, depth, skin, "metal");
  for (const u of [a + .18, b - .18]) {
    f.box(u - .075, u + .075, -.045, h, depth - .23, depth - .08, skin, skin, true);
    const p = f.point(u, depth - .154);
    m.collision(p, p, .107, -.04, h);
  }
}

export function marshall(m, detail, number) {
  const k = site(m, king);
  if (number === 172) {
    const rect = [2.94, -129.41, 10.29, -118.71];
    const face = wing(k, rect, 5.46, "siding", "sash", 1, 0xd0c7b9)[1];
    front(face, 172, 5.46, "siding", "sash", 7.51, 3.14, 0xd0c7b9);
    k.pitch(...rect, 5.46, 8.11, -4.98, 0x8e8a87, 0xe7dcce, .19);
    k.block(10.29, -129.38, 12.22, -125.78, -.12, 3.62, "siding", 0xcdbfaf, "shingle", true, 1);
    porch(m, face, 7.51, 3.15, .79, 3.14, "concrete");
    site(detail, king).block(8.62, -125.44, 9.3, -124.46, 6.04, 8.37, "brick");
  } else {
    const rect = [2.9, -117.95, 14.56, -110.36];
    const face = wing(k, rect, 5.85, "siding", "sash", 1)[1];
    front(face, 170, 5.85, "siding", "sash", 2.02);
    k.pitch(...rect, 5.85, 7.25, 3.56, grey, false, .21);
    k.block(14.56, -117, 21.89, -111.68, -.08, 3.57, "siding", 0xc1b4a0, "shingle", true, 1);
    face.box(.61, 3.59, 3.09, 3.28, 0, .88, "metal");
    face.box(4.19, 7.02, .53, 3.05, 0, .28, "bay", "siding");
    face.stop(4.19, 7.02, .28, .04, -.1, 3.05);
  }
}

function cupola(m, k) {
  const segments = 8;
  const ring = (r) => Array.from({ length: segments }, (_, i) => {
    const a = (i + .5) * Math.PI / 4;
    return k.p(1.01 + r * Math.cos(a), 13.43 - r * Math.sin(a));
  });
  const shape = [[1.77, 7.68], [1.77, 9.41], [1.93, 9.53], [1.66, 9.79], [1.58, 9.98],
    [1.83, 10.25], [1.91, 10.57], [1.86, 10.89], [1.65, 11.25],
    [1.15, 11.71], [.71, 12.12], [.29, 12.68], [.075, 13.02]];
  let edge = ring(shape[0][0]);
  for (let i = 1; i < shape.length; i++) {
    const [r, h] = shape[i], next = ring(r);
    for (let j = 0; j < segments; j++) {
      const n = (j + 1) % segments;
      m.quad(edge[j], edge[n], next[n], next[j], shape[i - 1][1], h,
        i === 1 ? "cupola" : i === 2 ? "metal" : "gold",
        [0xfff4ce, 0xf2cd8c, 0xfff1c7, 0xfbe3ac][j % 4]);
    }
    edge = next;
  }
  m.cap(edge, 13.02, "gold");
  const iron = 0x302b28;
  k.block(.96, 13.38, 1.06, 13.48, 13, 14.73, iron, undefined, iron);
  for (const [w, h, rise] of [[.21, 14.47, 0], [.51, 14.11, 0], [.31, 13.53, .12]]) {
    const bar = k.rect(.935, 13.43 - w, 1.085, 13.43 + w);
    const y = [h + rise, h + rise, h - rise, h - rise];
    const top = y.map((v) => v + .078);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      m.quad(bar[i], bar[j], bar[j], bar[i], [y[i], y[j]], [top[j], top[i]], iron);
    }
    m.quad(...bar, top.slice(0, 2), top.slice(2), iron);
    m.quad(...bar.reverse(), y.slice(2), y.slice(0, 2), iron);
  }
}

export function sophia(m, detail, number) {
  const k = site(m, parish);
  if (number === 156) {
    const rect = [12.71, -3.89, 24.04, 4.82];
    const face = wing(k, rect, 6.86, "siding", "sash", 2, 0xb7af9e)[2];
    front(face, 156, 6.86, "siding", "sash", 4.01, 3.59, 0xb7af9e);
    porch(m, face, 4.03, 4.61, 1.88, 3.54);
    k.pitch(...rect, 6.86, 8.48, 2.66, grey);
    return;
  }
  const rect = [1.49, 1.2, 10.21, 15.52];
  const ring = k.rect(...rect);
  const faces = k.sides(ring, -.11, .68, "stone", grey, true);
  faces.forEach((f, i) => {
    const w = f.length;
    if (i === 1) {
      f.bays(0, 10.2, .68, 5.79, 3, 1, "arches");
      f.panel(10.2, w, .68, 5.79, "brick");
    } else if (i === 2) {
      f.panel(0, 2.6, .68, 5.79, "brick");
      f.panel(2.6, w - 2.37, .68, 5.79, "keystone");
      f.panel(w - 2.37, w, .68, 5.79, "brick");
    } else f.bays(0, w, .68, 5.79, i === 0 ? 2 : 4, 1, "arches");
  });
  k.pitch(...rect, 5.79, 9.59, -7.22, 0xc0c2b8, 0x967564, .17);
  const entry = k.rect(-.59, 11.34, 2.59, 15.83);
  const drum = k.sides(entry, -.09, 7.74, "brick", undefined, true, 0, 1);
  const f = drum[1];
  f.stop(0, f.length, 0, .05, -.12, 7.91);
  f.panel(0, f.length, -.09, 4.69, "sophia");
  f.bays(0, f.length, 4.69, 7.74, 2, 1, "lancet");
  m.cap(entry, 7.74, "roof");
  k.block(-.73, 11.22, 2.74, 15.99, 7.74, 7.91, "alum", bone, "shingle");
  for (const x of [.11, 3.91]) f.box(x, x + .27, .03, 7.64, 0, .19, "brick");
  const street = detail.face(k.p(-.59, 15.83), k.p(2.59, 15.83));
  street.panel(.32, 2.88, 3.86, 7.52, "lancet", .037);
  street.panel(.31, 2.87, .82, 3.67, "keystone", .037);
  cupola(m, k);
}

function gable(m, k, rect, y, top, end, trim) {
  const [l, t, r, b] = rect, mid = (b + t) / 2;
  const edge = k.rect(l - trim, t - trim, r + trim, b + trim);
  const ridge = k.rect(l - trim, mid - .03, r + trim, mid + .03);
  k.sides(edge, y, y + .14, "siding", bone);
  m.quad(edge[3], edge[2], edge[1], edge[0], y, y, "siding", grey);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    m.quad(edge[i], edge[j], ridge[j], ridge[i], y + .14, top,
      i % 2 ? end : "shingle", i % 2 ? bone : 0xb39685);
  }
  m.cap(ridge, top, "shingle");
}

function doubleEntry(m, detail, k) {
  const rect = [5.81, 32.68, 17.01, 45.23];
  const faces = k.sides(k.rect(...rect), -.12, .05, "stone", grey, true);
  for (const [i, f] of faces.entries()) {
    const w = f.length;
    f.bays(0, w, .05, 3.67, 3, 1, "buffGround");
    f.panel(0, w / 3, 3.67, 6.66, "buffTop");
    f.panel(w / 3, w * 2 / 3, 3.67, 6.66, i === 1 ? "buffDouble" : "buffTop");
    f.panel(w * 2 / 3, w, 3.67, 6.66, "buffTop");
  }
  gable(m, k, rect, 6.66, 9.24, "siding", .29);
  const porch = [4.66, 36.47, 5.81, 40.9];
  const entry = k.sides(k.rect(...porch), -.1, .91, "buffBase", undefined, true, 0, 3);
  for (const i of [0, 1, 2])
    entry[i].panel(0, entry[i].length, .91, 3.43, i === 1 ? "door146" : "buffBase");
  gable(m, k, porch, 3.43, 4.81, "buffBase", .21);
  const landing = k.block(3.17, 36.47, 4.66, 40.9, -.1, .79, "buffBase", undefined, "concrete", false, 3);
  for (const i of [0, 1, 2]) landing[i].stop(0, landing[i].length, 0, .05, -.1, 2.03);
  k.block(3.12, 36.39, 4.71, 40.96, .79, .91, "concrete", grey, "concrete");
  const stair = m.face(k.p(4.61, 36.47), k.p(3.2, 36.47));
  for (let j = 0; j < 4; j++)
    stair.box(0, 1.41, j ? .19 + .18 * (j - 1) : -.01, .19 + .18 * j,
      0, 1.2 - .3 * j, "concrete");
  stair.stop(0, 1.41, 1.15, .05, -.12, .73);
  for (const u of [0, 1.41])
    m.collision(stair.point(u), stair.point(u, 1.15), .04, -.12, .73);
  const iron = 0x302d2c, rail = detail.face(k.p(3.19, 36.5), k.p(3.19, 40.82));
  for (const h of [1, 1.99]) rail.box(0, rail.length, h, h + .04, 0, .05, iron, iron, true);
  for (let i = 0; i <= 24; i++) {
    const l = i * (rail.length - .022) / 24;
    const bottom = i % 6 ? 1.04 : .91;
    rail.panel(l, l + .022, bottom, 1.99, iron, .031);
    rail.panel(l + .022, l, bottom, 1.99, iron, .017);
  }
}

export function homes(m, detail, number) {
  const k = site(m, king);
  if (number === 150) {
    const rect = [4.38, 11.46, 15.76, 19.92];
    const f = wing(k, rect, 5.68, "siding", "sash", 1, 0xc1b7a9)[1];
    front(f, 150, 5.68, "siding", "sash", 5.87, 3.11, 0xc1b7a9);
    k.pitch(...rect, 5.68, 8.61, 5.75, 0x938e90, 0xd0ae91, .22);
    porch(m, f, 4.36, 7.78, 1.86, 3.18, "siding");
    k.block(8.04, 19.92, 16.65, 23.27, -.09, 3.7, "siding", 0xc1b7a9, "shingle", true, 0);
    site(detail, king).block(13.75, 15.73, 14.62, 16.49, 7.08, 9.1, "brick");
  } else if (number === 146) {
    doubleEntry(m, detail, k);
    k.block(17.01, 37.69, 22.15, 44.59, -.09, 4.6, "stone", grey, "roof", true, 1);
    const rear = [22.15, 32.75, 32.89, 44.88];
    const wings = k.sides(k.rect(...rear), -.12, .06, "buffBase", undefined, true, 0, 1);
    for (const i of [0, 2, 3])
      wings[i].bays(0, wings[i].length, .06, 5.32, 3, 2, "buffTop");
    const back = wings[1];
    back.bays(0, 4.94, -.12, 5.32, 1, 2, "buffDouble");
    back.panel(4.94, back.length, 4.6, 5.32, "buffBase");
    back.panel(11.84, back.length, -.12, 4.6, "buffBase");
    back.stop(0, 4.94);
    back.stop(11.84, back.length);
    gable(m, k, rear, 5.32, 8.62, "siding", .18);
  } else {
    const north = [6.57, 49.01, 12.21, 57.06];
    const south = [6.05, 61.28, 21.84, 69.06];
    const middle = [12.21, 52.38, 30.14, 61.28];
    const n = wing(k, north, 6.61, "brick", "rustPair", 1)[1];
    front(n, 140, 6.61, "brick", "rustPair", 5.97, 3.21);
    k.pitch(...north, 6.61, 8.26, -3.88, 0xaf9990, bone, .13);
    const mid = k.sides(k.rect(...middle), -.11, 8.06, "umber", grey, true, 4, 2);
    mid[2].panel(0, 9.63, 6.54, 8.06, "dark");
    mid[2].bays(9.63, mid[2].length, -.11, 8.06, 2, 3, "bay");
    mid[2].stop(9.63, mid[2].length);
    m.cap(k.rect(...middle), 8.06, "roof");
    const f = wing(k, south, 6.54, "brick", "rustPair", 1)[1];
    f.box(.57, 7.23, 3.15, 3.57, 0, 1.51, "metal");
    f.bays(0, f.length, .49, 3.15, 2, 1, "rustPair");
    f.bays(0, f.length, 3.15, 6.54, 2, 1, "rustPair");
    k.pitch(...south, 6.54, 9.97, 6.24, 0x93837e, bone, .21);
    k.block(13.35, 53.58, 15.9, 56.07, 8.06, 8.87, "louver");
  }
}
