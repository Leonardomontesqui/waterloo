const plum = 0x62374d;
const sandstone = 0xddd2b9;
const navy = 0x1b4374;
const silver = 0xb9b4a9;
const gray = 0x3b4041;

function stalls(face, start, widths, accents) {
  let x = start;
  for (const [w, skin] of widths) {
    const door = skin === "entry" || skin === "double";
    face.panel(x, x + w, door ? 0.03 : 0.45, 2.81, skin, 0.047);
    x += w;
    face.panel(x, x + 0.31, 0.04, 2.98, accents, 0.038);
    x += 0.31;
  }
}

function dairySign({ p, mesh, block }) {
  block(-17.89, -8.82, -17.6, -8.56, -0.04, 4.34, 0x544e4a, null, null);
  const a = p(-18.57, -7.78), b = p(-16.93, -9.6);
  const sign = mesh.face(a, b);
  sign.box(0, sign.length, 4.29, 6.24, -0.19, 0.19, "dq", silver);
  sign.panel(sign.length, 0, 4.29, 6.24, "dq", -0.19);
  const post = p(-17.74, -8.69);
  mesh.collision(post, post, 0.2, -0.05, 6.24);
}

export function weberShops(lot) {
  const { mesh, p, sides, block } = lot;
  const plan = [
    p(10.71, 0.68), p(0.68, 0.68), p(0.68, 19.11), p(-17.75, 19.11),
    p(-17.75, 27.23), p(10.71, 27.23),
  ];
  const [short, long, shops, west, rear] = sides(plan, -0.05, 3.72, "base", sandstone, true, 2.7);
  mesh.cap(plan, 3.72);
  for (const f of [short, long]) {
    const w = f.length;
    f.box(-0.12, w + 0.09, f === short ? 2.94 : 2.96, f === short ? 4.57 : 4.55, 0, 0.57, plum, 0xd7d0bc, true);
    f.panel(0.32, f === long ? 12.07 : w - 0.32, 3.07, 4.47, "fresco", 0.61);
    f.panel(0, w, 2.96, 3.03, silver, 0.613);
  }
  stalls(short, 0.53, [[2.32, "shop"], [2.42, "glass"], [1.39, "entry"], [1.96, "cafeWindow"]], plum);
  stalls(long, 0.62, [[2.69, "glass"], [1.46, "entry"], [2.44, "cafeWindow"],
    [2.74, "glass"], [2.51, "shop"], [2.11, "cafeWindow"]], plum);
  long.panel(12.27, 18.32, 3.11, 4.44, "pitas", 0.61);
  shops.box(0.1, 7.83, 2.94, 3.68, 0, 0.5, sandstone, 0xbdb3a0);
  shops.panel(2.76, 3.87, 3.03, 3.57, "n240", 0.532);
  stalls(shops, 0.38, [[2.3, "shop"], [1.5, "entry"], [2.27, "office"]], 0xb8b5ae);
  for (const [f, a, b] of [[shops, 7.86, 18.48], [west, 0, 8.11]]) {
    f.box(a, b, f === west ? 2.88 : 2.9, f === west ? 4.45 : 4.43, 0, 0.64, navy, silver, true);
    f.panel(a + 0.03, b - 0.03, 2.92, 4.41, "queen", 0.68);
    f.panel(a + 0.09, b - 0.14, 0.08, 0.63, "buff", 0.024);
  }
  stalls(shops, 8.25, [[1.99, "glass"], [2.75, "office"], [1.51, "floats"], [2.1, "shop"]], navy);
  stalls(west, 0.63, [[1.64, "glass"], [1.72, "entry"], [2.52, "shop"]], 0xf6ebdb);
  rear.panel(5.98, 7.23, 0.1, 2.45, "door0", 0.045);
  block(10.71, 11.18, 13.08, 19.78, -0.08, 3.01, "panel", 0xe8ded0, "roof", true, 1);
  for (const [x, z] of [[2.31, 2.8], [5.98, 8.22], [4.3, 13.06], [-13.53, 22.14], [-3.3, 21.44]])
    block(x, z, x + 1.46, z + 1.84, 3.72, 4.59, "vent", silver, "metal");
  dairySign(lot);
}

export function popeyes({ mesh, p, block, sides, rect }) {
  const orange = 0xd3571d;
  const face = block(0.06, 0.74, 10.16, 17.85, -0.08, 3.16, "buff", 0xd99d71, null, true);
  const [front, west, back] = face;
  for (const f of [front, west, back, face[3]]) f.panel(0, f.length, 0.04, 0.51, "clinker", 0.03);
  front.bays(0.53, 9.7, 0.63, 2.54, 4, 1, "shop", 0.049);
  west.bays(0.43, 6.34, 0.67, 2.53, 3, 1, "glass", 0.046);
  west.panel(6.49, 8.19, 0.03, 2.56, "entry", 0.074);
  west.panel(8.24, 9.4, 1.75, 2.31, "n85", 0.047);
  back.panel(2.54, 3.89, 0.05, 2.52, "door1", 0.048);
  const drive = block(10.16, 5.57, 11.68, 12.02, -0.05, 3.29, "brick", 0xdca77d, "roof", true, 1);
  drive[3].box(1.34, 3.77, 0.99, 2.61, 0, 0.26, "office", gray);
  drive[3].box(0.73, 4.16, 2.67, 2.85, 0, 0.65, orange, gray);
  const wing = rect(0.08, 8.82, 10.15, 17.83);
  sides(wing, 3.16, 3.97, "panel", 0xbf9677);
  mesh.cap(wing, 3.97);
  const roof = rect(-0.19, 0.31, 10.41, 9.12);
  mesh.quad(roof[0], roof[1], roof[2], roof[3], 3.22, 5.13, "awning", 0xffac8b);
  for (const sign of [west, face[3]]) {
    const left = sign === west;
    const a = left ? -0.42 : 8.73, b = left ? 8.38 : 17.54;
    const y = left ? [5.13, 3.22] : [3.22, 5.13];
    const s = sign.point(a, 0.25), t = sign.point(b, 0.25);
    mesh.quad(s, t, t, s, 3.12, y, orange);
  }
  front.box(-0.29, 10.39, 2.61, 4.29, 0, 0.49, orange);
  front.panel(1.46, 8.42, 2.7, 4.25, "popeyes", 0.534);
  block(0.02, 8.85, 10.18, 9.42, 3.31, 5.34, orange, null, silver);
  block(4.19, 11.64, 6.12, 13.37, 3.97, 5.14, "vent", null, "metal");
}

export function istanbul({ p, mesh, rect, block, sides }) {
  const [front, west, back, east] = block(0.42, 0.23, 14.72, 26.78, -0.06, 3.08,
    "brick", 0xdebd9e, null, true);
  for (const f of [front, west, east]) {
    const count = f === front ? 4 : 7, w = f.length / count;
    for (let i = 0; i < count; i++) {
      if (f === west && (i === 3 || i === 4)) continue;
      f.panel(i * w + 0.4, (i + 1) * w - 0.4, 0.66, 2.67, "recess", 0.041);
    }
  }
  back.panel(10.08, 11.57, 0.04, 2.46, "door1", 0.043);
  const canopy = block(-1.44, 11.26, 0.42, 17.91, -0.05, 3.18, gray, null, "roof", true, 3);
  canopy[1].panel(1.41, 5.29, 0.05, 2.94, "double", 0.051);
  canopy[1].panel(0.29, 1.09, 1.69, 2.11, "n91", 0.053);
  const eaves = rect(-0.12, -0.27, 15.26, 27.33), high = rect(4.66, 4.96, 10.48, 22.07);
  sides(eaves, 3.08, 3.32, 0x434e5c);
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4;
    mesh.quad(eaves[j], eaves[k], high[k], high[j], 3.32, 5.52, "panel", 0x8394a2);
  }
  mesh.cap(high, 5.52);
  const tower = block(4.13, 3.87, 11.14, 6.16, 4.81, 7.17, "siding", 0xa99e92, "metal");
  tower[0].panel(0.04, 6.97, 4.94, 7.13, "turkish", 0.046);
  for (const z of [8.34, 18.72])
    block(5.98, z, 8.2, z + 1.95, 5.52, 6.49, "vent", 0xadaba4, "metal");
  const terrace = mesh.face(p(12.91, -4.01), p(3.29, -4.01));
  terrace.bays(0, terrace.length, 0.041, 0.81, 4, 1, "wood");
  terrace.stop(0, terrace.length, 0, 0.055, 0, 0.81);
}
