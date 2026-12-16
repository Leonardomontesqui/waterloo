import { axes } from "./plan.js";
import { balcony, bays, concrete, entry, panes, pave, plane, skin } from "./university-sunview-fronts-kit.js";

const red = 0x933038;
const bronze = 0x665044;
const silver = 0xc8c7c1;
const terrace = 16.32;
const eye = 5.57;
const band = 4.46;

function storefront(g, detail, a, b, units, signs) {
  const front = entry(g, a, b, band, 0x938c82, units);
  front.box(0, front.length, band, eye, 0, 0.273, red);
  const t = detail.face(a, b);
  for (const [x, w, label] of signs) front.panel(x, x + w, band + 0.077, eye - 0.08, label, 0.305);
  for (let x = 0.65; x < front.length - 0.06; x += 3.63) {
    if (signs.some(([u, w]) => x > u - 0.3 && x < u + w + 0.3)) continue;
    t.box(x - 0.096, x + 0.096, 4.76, 4.99, 0.243, 0.41, 0x292c2b);
  }
  return front;
}

function planter(f, l, r, back, front) {
  f.box(l, r, -0.08, 0.42, back, front, "plinth", "plinth", true);
  f.deck(l + 0.13, r - 0.13, back + 0.13, front - 0.13, 0.429, 0x574939);
  f.stop(l, r, (front + back) / 2, (front - back) / 2, -0.08, 0.43);
}

function podium(g, detail, path, road) {
  const sw = [995.7, 232.7],
    se = [1018.14, 228.1],
    end = [1019.89, 226.36];
  const east = [1014.2, 202.5],
    corner = [1008.8, 196.8],
    nw = [982.3, 196.5];
  const patio = [985.6, 209.9],
    wall = [990.1, 209.2];
  const north = g.face(corner, nw);
  const opening = north.point(18.44);
  storefront(
    g,
    detail,
    corner,
    opening,
    [
      [0.46, 4.14, "door", 4.42],
      [4.21, 8.43, "shop", 4.42],
      [8.51, 12.58, "retail", 4.42],
      [12.65, 15.96, "door", 4.42],
      [16.05, 18.28, "cafe", 4.42],
    ],
    [[4.83, 5.77, "dough"]],
  );
  const address = storefront(
    g,
    detail,
    end,
    east,
    [
      [0.39, 4.23, "cafe", 4.39],
      [4.29, 7.47, "door", 4.39],
      [8.08, 11.73, "lobby", 4.39, 0.63],
      [12.3, 15.48, "door", 4.39],
      [15.58, 19.54, "mocha", 4.39],
      [19.63, 23.66, "retail", 4.39],
    ],
    [
      [1.09, 5.47, "chick"],
      [8.22, 3.37, "address"],
      [15.26, 5.39, "shawarma"],
    ],
  );
  const diagonal = storefront(g, detail, east, corner, [[1.74, 5.89, "door", 4.408]], []);
  diagonal.bays(0, diagonal.length, eye, terrace, 2, 3, "chamfer", 0, panes);
  diagonal.box(0, 1.08, 0.01, band - 0.04, -0.02, 0.094, bronze);
  diagonal.box(6.63, diagonal.length, 0.01, band - 0.04, -0.02, 0.094, bronze);
  for (const f of [address, north]) {
    const length = f === north ? 18.44 : f.length;
    const count = f === north ? 4 : 5;
    f.bays(0, length, eye, 10.18, count, 1, "mirror");
    f.bays(0, length, 10.18, terrace, count, 2, "lounge", 0, panes);
    for (const x of [0.029, length * 0.465, length - 0.54])
      f.box(x, x + 0.472, eye, terrace - 0.52, -0.015, 1.14, silver);
    for (const [l, r] of [
      [0.51, length * 0.465 - 0.02],
      [length * 0.465 + 0.51, length - 0.51],
    ]) {
      for (const y of [10.25, 13.34]) balcony(g, f, l, r, y, 1.13);
    }
    f.box(0, f.length, terrace - 0.97, terrace, 0, 1.16, f === north ? red : concrete);
    f.bays(0, f.length, terrace, terrace + 1.16, count, 1, "rail", 1.12);
  }
  north.box(18.44, north.length, band, eye, 0, 0.274, red, red, true);
  const rear = north.point(18.44, -11.41);
  const west = g.face(nw, patio);
  west.box(0, west.length, band, eye, 0, 0.287, red);
  west.box(0, west.length, terrace - 0.971, terrace, 0, 0.26, red);
  west.bays(0, west.length, terrace, terrace + 1.16, 3, 1, "rail", 0.211);
  for (const x of [0.1, 4.94, 8.77, west.length - 1.09]) {
    west.box(x, x + 0.81, -0.23, terrace - 0.54, -0.78, 0.011, x === 0.1 ? red : silver, silver, true);
    west.stop(x, x + 0.81, -0.35, 0.41, -0.2, terrace);
  }
  g.wall(opening, rear, -0.24, terrace, 0x8c8d89);
  g.collision(opening, rear);
  g.wall(rear, wall, -0.24, terrace, 0x828786);
  g.collision(rear, wall);

  g.quad(nw, opening, wall, patio, terrace - 0.99, terrace - 0.99, 0x958f87);
  g.wall(patio, wall, terrace - 0.99, terrace, red);
  const service = entry(g, sw, se, eye, "plinth", [
    [3.57, 8.61, "garage", 3.88],
    [11.04, 12.36, "service", 2.6],
  ]);
  service.bays(0, service.length, eye, terrace, 5, 3, "dark", 0, panes);
  for (const [l, r] of [
    [se, end],
    [patio, wall],
    [wall, sw],
  ]) {
    const f = g.face(l, r);
    skin(f, 0, f.length, -0.25, l === patio ? terrace - 0.99 : eye, "plinth");
    f.stop(0, f.length);
    if (l !== patio) f.bays(0, f.length, eye, terrace, Math.ceil(f.length / 4), 3, "dark");
  }
  g.cap([sw, se, end, east, corner, nw, patio, wall], terrace, "slab");
  const walk = (x) => [x, 191.72 - ((x - 935.1) * 2.64) / 81.98];
  const fromCurb = ([, z]) => [1022.56 + ((z - 205.72) * 5.1) / 23.9, z];
  const kerb = address.point(0, 2.49);
  const landing = address.point(23.6, 2.49);
  const forecourt = [1012.46, 200.97];
  const turn = [1017.29, 194.58];
  pave(path, [
    walk(986.6),
    walk(991.1),
    [991.1, 194.02],
    [996.18, 194.02],
    walk(996.18),
    walk(999.01),
    [999.01, 194.02],
    [1005.12, 194.02],
    walk(1005.12),
    walk(1011.12),
    turn,
    forecourt,
    [1008.5, 197.04],
    [990.1, 196.92],
    [986.6, 196.82],
  ]);
  pave(path, [
    forecourt,
    turn,
    [1020.08, 194],
    [1021.065, 198.66],
    landing,
    kerb,
    address.point(0, -0.25),
    address.point(8.08, -0.25),
    address.point(8.08, -0.65),
    address.point(11.73, -0.65),
    address.point(11.73, -0.25),
    address.point(23.65, -0.25),
  ]);
  for (const d of [5.87, 9.91, 13.84]) {
    const u = address.point(d - 1.23, 2.49),
      v = address.point(d + 1.23, 2.49);
    pave(path, [u, fromCurb(u), fromCurb(v), v]);
  }
  pave(path, [[986.6, 196.82], [990.1, 196.92], wall, patio, nw]);
  const point = service.point;
  pave(
    road,
    [
      patio,
      wall,
      point(0, -0.22),
      point(22.81, -0.22),
      [1018.93, 231.7414],
      [995.88, 235.72],
      [990.38, 213.36],
      [986.02, 214.44],
    ],
    0.025,
  );
  const court = plane(g);
  planter(court, 991.42, 995.87, 192.85, 193.96);
  planter(court, 999.26, 1004.85, 192.83, 193.95);
  planter(address, 0.43, 4.28, 2.63, 3.48);
  planter(address, 15.49, 21.09, 2.65, 3.62);
}

export function albert(g, detail, path, road) {
  podium(g, detail, path, road);
  const p = axes(1002, 214, 0.22).point;
  const sw = p(-10.12, 16.65),
    se = p(13.85, 16.65),
    ne = p(13.85, -8.25),
    nw = p(-10.12, -8.25);
  const rise = 2.91,
    levels = 20,
    roof = terrace + rise * levels;
  for (const [a, b] of [
    [se, ne],
    [nw, sw],
  ]) {
    const f = g.face(a, b),
      w = f.length;
    for (const [l, r] of [
      [0, 7.89],
      [16.6, w],
    ]) {
      for (let i = 0; i < levels; i++) {
        const h = terrace + i * rise;
        f.panel(l, r, h, h + rise, ["blue", "cloudy", "tower"][(i * 5 + (l ? 2 : 0)) % 3], 0, panes[(i * 5) % 8]);
      }
    }
    f.bays(7.89, 16.6, terrace, roof, 2, levels, "lounge", 0, panes);
    for (let i = 1; i < levels; i++) balcony(g, f, 7.91, 16.58, terrace + i * rise + 0.084, 1.26, "rail");
    for (const l of [0.053, 7.71, 16.53, w - 0.254])
      f.box(l, l + 0.21, terrace - 0.012, roof + 0.51, -0.022, 0.19, silver);
    f.box(0.031, w - 0.031, roof - 0.035, roof + 1.52, -0.009, 0.221, silver);
  }
  const street = g.face(ne, nw);
  const n = street.length;
  for (const [l, r, skin] of [
    [0, 2.89, "stair"],
    [2.89, 6.51, "column"],
    [6.51, 10.4, "stair"],
  ]) {
    street.bays(l, r, terrace, roof, 1, levels, skin);
    street.box(l + 0.032, l + 0.47, terrace - 0.01, roof + 1.71, -0.012, 0.69, silver);
  }
  street.panel(0, 10.4, roof, roof + 1.515, silver);
  street.bays(10.4, n, terrace, roof, 3, levels, "patio", 0, panes);
  street.box(10.12, 11.57, terrace - 0.012, roof + 0.08, -0.11, 2.21, red);
  street.box(11.57, n - 0.04, roof - 0.14, roof + 0.71, -0.14, 2.17, red);
  street.box(11.57, n - 0.04, 20.04, 20.8, -0.08, 2.17, 0x535550);
  for (let x of [13.41, n - 1.48]) street.box(x, x + 0.67, terrace - 0.07, 20.07, 1.19, 1.87, silver, silver, true);
  for (let i = 2; i < levels; i++) balcony(g, street, 11.61, n - 0.05, terrace + i * rise + 0.057, 1.89);
  const back = bays(g, sw, se, terrace, roof, "cloudy", 5, levels);
  for (const l of [0.066, 8.77, 14.01]) back.box(l, l + 0.292, terrace, roof + 0.05, -0.1, 0.26, silver);
  back.box(0.025, back.length - 0.046, roof - 0.032, roof + 1.53, -0.013, 0.129, silver);
  g.cap([sw, se, ne, nw], roof);
  const top = g.face(p(0, 0), p(1, 0));
  top.box(-8.89, 13.44, roof - 0.09, roof + 1.515, -8.21, 16.53, "steel", "roof", true);
  top.box(-5.59, 13.56, roof + 1.48, roof + 4.69, -8.26, 2.02, "smoked", "steel", true);
  top.panel(13.5, -5.5, roof + 1.54, roof + 4.52, "mirror", -8.29);
  for (const x of [-5.64, -2.02, 1.6, 5.22, 8.84, 12.46])
    top.box(x, x + 0.46, roof + 0.12, roof + 4.74, -8.55, 2.18, silver, silver, true);
  top.box(-3.11, 8.06, roof + 1.47, roof + 7.32, 2.09, 9.64, "ribs", "steel", true);
  top.box(-3.38, 8.29, roof + 7.31, roof + 8.77, 1.91, 9.82, silver, silver, true);
  const curb = detail.face(p(0, 0), p(1, 0));
  for (const u of [-11.09, -5.87, -0.65]) {
    curb.box(u, u + 3.85, terrace - 0.02, terrace + 0.57, -15.02, -14.43, "timber", "timber", true);
    curb.box(u, u + 3.85, terrace - 0.02, terrace + 0.57, -12.1, -11.51, "timber", "timber", true);
  }
}
