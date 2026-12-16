import { tibbitsCourts } from "./tibbits-campus-court.js";
import { wayID } from "./city-plan.js";
import { campusMesh, glass, whites } from "./tibbits-campus-mesh.js";
import { perimeter, courtyard, threshold } from "./tibbits-campus-plan.js";
import { canopy, plant } from "./tibbits-campus-roof.js";
import { trainingCentres } from "./tibbits-campus-trades.js";
import { tibbitsEntrance } from "./tibbits-campus-entrance.js";

const base = -0.18;
const parapet = 10.32;
const white = 0xe6e7e5;

function splitGlazing(f, l, r, sill, top, count) {
  const width = (r - l) / count;
  for (let i = 0; i < count; i++) {
    const x = l + width * i;
    f.panel(x, x + width * 0.52, sill, top, "siding", 0, whites[i % 4]);
    f.panel(x + width * 0.52, x + width, sill, top, i % 4 ? "lab" : "library", 0, glass[i % 5]);
  }
}

function wing(f, roof, count, door, skin = "block") {
  const w = f.length;
  f.bays(0, w, 3.5, roof - 0.18, count, 2, skin, 0, whites);
  f.panel(0, w, roof - 0.18, roof, 0x595b5d);
  const spans = door ? [[0, door - 1.15], [door + 1.15, w]] : [[0, w]];
  if (door) f.panel(door - 1.15, door + 1.15, base, 3.5, "doors");
  for (const [l, r] of spans) {
    if (r - l < 4) {
      f.panel(l, r, base, 3.5, skin);
      continue;
    }
    const n = Math.max(1, Math.round((r - l) / 6));
    f.panel(l, r, base, 0.22, "slab");
    f.bays(l, r, 0.22, 3.5, n, 1, "ribbon", 0, glass);
  }
}

function courts(m, walls) {
  const garden = m.boundary(courtyard, parapet);
  for (const [i, f] of garden.entries()) {
    f.panel(0, f.length, base, 0.28, "slab");
    f.bays(0, f.length, 4.7, parapet, 5, 1, "ribbon", 0, glass);
    if (i === 2) {
      f.panel(0, 16.1, 0.28, 4.7, "curtain");
      f.panel(16.1, 18.7, 0.28, 4.7, "doors");
      f.bays(18.7, f.length, 0.28, 4.7, 2, 1, "curtain");
    } else f.bays(0, f.length, 0.28, 4.7, 4, 1, i === 0 ? "dining" : "curtain", 0, glass);
  }
  wing(walls[0], parapet, 5, 23.8, "siding");
  walls[1].panel(0, 5, base, parapet, "siding");
  wing(walls[2], 6.2, 6);
  wing(walls[3], 6.2, 5, 6.5);
  wing(walls[4], 6.2, 6, 23);
  wing(walls[5], parapet, 3, 4.2, "siding");
  wing(walls[6], parapet, 7);
  m.side(13.7, -64.5, 39.4, -64.5).bays(0, 25.7, 6.2, parapet, 6, 1, "siding");
  m.rect(13.7, -64.5, 39.4, -32, 6.2, "roof", 0xe8e0d4);

  wing(walls[27], parapet, 2, 6.5);
  wing(walls[28], parapet, 6);
  wing(walls[29], parapet, 23, 35.2, "siding");
  wing(walls[30], parapet, 3, null, "siding");
  m.cap([[2, -94.3], [8.7, -64.5], [51.75, -64.5], [52.1, -77],
    [115.4, -77], [116.1, -91], [14.5, -91]], parapet, "slab", 0xf1f1ed);
  m.cap([[52.1, -77], [51.75, -64.5], [51.75, -27.1], [59.9, -27.1],
    [59.9, -15.35], [116.1, -15.35], [116.1, -23.3], [157.3, -23.3],
    [157.3, -62.3], [116.1, -62.3], [116.1, -35.4], [72.5, -35.4],
    [72.5, -65.25], [116.1, -65.25], [115.4, -77]], parapet, "roof");
  m.cap([[102.3, -65.25], [102.3, -35.4], [116.1, -35.4],
    [116.1, -62.3], [147.7, -62.3], [147.7, -91], [116.1, -91],
    [115.4, -77], [116.1, -65.25]], parapet, "slab");
}

function hospitality(m, near, walls) {
  const top = 11.52;
  const back = walls[7];
  back.panel(0, 52.45, base, 0.34, "slab");
  back.bays(0, 52.45, 5.4, top, 8, 1, "siding");
  back.bays(0, 44.7, 0.34, 5.4, 7, 1, "dining", 0, glass);
  back.panel(44.7, 47.3, 0.34, 5.4, "doors");
  back.panel(47.3, 52.45, 0.34, 5.4, "lobby");
  const side = walls[8];
  side.panel(0, 2, base, 4.45, "siding");
  side.panel(2, 5, base, 4.45, "doors");
  side.panel(5, 14.6, base, 4.45, "window");
  side.panel(0, 24.2, 4.45, top, "siding");
  side.stop(14.6, 24.2, 0, 0.045, 4.45, top);
  walls[9].panel(0, 4.5, base, 4.45, "lobby");
  walls[10].panel(0, 9.6, base, 4.45, "dining");
  m.rect(-0.7, -2.9, 3.8, -12.5, 4.45, "soffit");
  const front = walls[11];
  front.panel(-4.5, 0, 4.45, top, "siding");
  front.stop(-4.5, 0, 0, 0.045, 4.45, top);
  front.panel(0, 56.1, base, 1.06, "slab");
  splitGlazing(front, 0, 52.8, 1.06, top, 13);
  front.panel(52.8, 56.1, 1.06, top, "siding");
  const blades = near.face(perimeter[11], perimeter[12]);
  for (let i = 1; i <= 13; i++) {
    const x = 52.8 / 13 * i;
    blades.box(x - 0.06, x + 0.06, 1.1, top - 0.07, 0, 0.27, white, 0xb5c1c3);
  }
  const east = walls[12];
  east.bays(0, east.length, base, threshold, 2, 1, "slab");
  east.bays(0, east.length, threshold, top, 2, 1, "lobby");
  east.panel(12.45, 24.2, parapet, top, "siding");
  back.panel(-8.15, 0, parapet, top, "siding");
  m.rect(-0.7, -27.1, 59.9, -2.9, top, "roof");
  m.shell(-0.7, -27.1, 51.25, -6.25, top, 17.08, "siding", "roof");
}

function welcome(m, near, walls) {
  const left = walls[13], front = walls[15], right = walls[17];
  for (const f of [left, front, right, walls[14], walls[16]]) {
    f.panel(0, f.length, base, threshold, "slab");
  }
  left.bays(0, 35.55, threshold, 4.56, 7, 1, "dining", 0, glass);
  left.panel(35.55, 36.8, threshold, 4.56, "cowan");
  right.bays(0, right.length, threshold, 4.56, 3, 1, "dining", 0, glass);
  walls[14].panel(0, 2.9, threshold, 4.56, "lobby");
  walls[16].panel(0, 2.9, threshold, 4.56, "lobby");
  front.bays(0, front.length, threshold, 4.56, 2, 1, "doors");
  front.box(-0.13, front.length + 0.13, 4.56, 4.74, -2.9, 0.22, 0xd5dcdc, 0xabb6bc);
  left.bays(0, 56.2, 4.56, parapet, 15, 1, "slit", 0, whites);
  left.box(0, 56.2, parapet - 0.12, parapet, 0, 0.14, 0xb8c0ca);
  const shade = near.face(perimeter[13], perimeter[14]);
  for (let i = 0; i < 120; i++) {
    const x = 56.2 * (i + 0.5) / 120;
    shade.box(x - 0.026, x + 0.026, 4.23, 10.88, 0, 0.47, white, 0xbec5cb, true);
  }
}

function library(m, walls) {
  for (const i of [18, 19, 20]) {
    const f = walls[i];
    f.bays(0, f.length, base, threshold, Math.ceil(f.length / 6), 1, "slab");
  }
  const west = walls[18], south = walls[19], east = walls[20];
  west.bays(0, west.length, threshold, parapet, 2, 1, "lobby");
  south.panel(0, 10.7, threshold, parapet, "college");
  for (let i = 0; i < 6; i++) {
    const x = 10.7 + 22 * i / 6;
    south.panel(x, x + 1.85, threshold, parapet, "library", 0, glass[i % 5]);
    south.panel(x + 1.85, x + 22 / 6, threshold, parapet, "siding");
  }
  east.bays(0, east.length, threshold, parapet, 3, 1, "lobby");
  m.rect(116.1, -23.3, 148.8, -15.35, parapet, "slab");
  m.rect(116.1, -15.35, 148.8, -2.9, parapet, "slab");
  m.shell(116.35, -35.5, 148.6, -23.85, parapet, 17.85, "siding", "roof");
}

function learningCentre(m, near, walls) {
  const front = walls[21], returnWall = walls[22], east = walls[24];
  const crown = 19.95;
  front.panel(0, 8.5, base, parapet, "lobby");
  front.bays(8.5, 24.4, base, 4.38, 3, 1, "dining", 0, glass);
  front.bays(8.5, 24.4, 4.38, crown, 2, 2, "fins");
  front.bays(24.4, 32, base, crown, 1, 4, "stair");
  front.panel(32, 35.3, 9.28, crown, "siding");
  front.stop(32, 35.3, 0, 0.045, 9.28, crown);
  returnWall.panel(0, 6.15, base, 3.45, "lobby");
  returnWall.panel(6.15, 8.7, base, 3.45, "doors");
  returnWall.panel(0, 8.7, 3.45, 9.28, "curtain");
  walls[23].panel(0, 3.3, base, 9.28, "siding");
  m.rect(180.8, -23.3, 184.1, -32, 9.28, "soffit");
  east.panel(0, 59, base, 0.41, "slab");
  splitGlazing(east, 0, 59, 0.41, 9.28, 13);
  east.panel(-8.7, 0, 9.28, crown, "siding");
  east.stop(-8.7, 0, 0, 0.045, 9.28, crown);
  east.bays(0, 59, 9.28, crown, 7, 1, "fins", 0, whites);
  const fins = near.face(perimeter[24], perimeter[25]);
  for (let i = 0; i < 28; i++) {
    const x = 59 * (i + 0.24) / 28;
    fins.box(x - 0.045, x + 0.045, 9.31, crown - 0.03, 0, 0.32, white, 0xafbcc6);
  }

  const north = walls[25], west = walls[26];
  north.bays(0, 11.5, base, crown, 1, 2, "fins");
  north.panel(11.5, 13.5, base, 3.52, "doors");
  north.panel(13.5, 17.1, base, 3.52, "lobby");
  north.bays(11.5, 17.1, 3.52, crown, 1, 3, "stair");
  north.bays(17.1, 26.8, base, crown, 2, 2, "siding");
  west.bays(0, west.length, base, crown, 4, 2, "fins", 0, whites);
  west.bays(west.length, 67.7, parapet, crown, 5, 1, "siding");
  m.rect(157.3, -91, 184.1, -23.3, crown, "roof");
  const bulkhead = [[157.3, -66.1], [157.3, -23.3], [184.1, -23.3],
    [184.1, -44], [170.3, -44], [170.3, -66.1]];
  for (const [i, p] of bulkhead.entries()) {
    const f = m.face(p, bulkhead[(i + 1) % bulkhead.length]);
    f.bays(0, f.length, crown, 24.57, Math.ceil(f.length / 9), 1, "siding");
  }
  m.cap(bulkhead, 24.57, "roof", 0xebeff1);
}

function mainBuilding(group, edges, details) {
  const m = campusMesh(group, edges), trim = campusMesh(group, edges);
  const walls = m.boundary(perimeter, [
    parapet, parapet, 6.2, 6.2, 6.2, parapet, parapet,
    17.08, 17.08, 4.45, 4.45, 11.52, 11.52, parapet,
    4.56, 4.56, 4.56, parapet, parapet, parapet, parapet,
    24.57, 9.28, 9.28, 24.57, 19.95, 19.95,
    parapet, parapet, parapet, parapet,
  ]);
  courts(m, walls);
  hospitality(m, trim, walls);
  welcome(m, trim, walls);
  library(m, walls);
  learningCentre(m, trim, walls);
  canopy(m, trim);
  tibbitsEntrance(m, trim);
  tibbitsCourts(m, trim);
  plant(m);
  m.finish("Conestoga College, John W. Tibbits Campus");
  const close = trim.finish("Tibbits Campus sunshades and solar canopy lattice");
  details.push((p, mobile) => {
    const dx = Math.max(2175 - p.x, p.x - 2360, 0);
    const dz = Math.max(72 - p.z, p.z - 162, 0);
    close.visible = dx * dx + dz * dz < (mobile ? 72 : 160) ** 2;
  });
}

const replacements = {
  "5_0": [3554581891],
  "5_-1": [3318364907, 1754531377, 683592535],
  "6_-1": [1214321225],
};

export function tibbitsCampus(key, data, group, edges, details) {
  const ways = replacements[key];
  if (!ways) return data;
  if (key === "5_0") mainBuilding(group, edges, details);
  if (key === "5_-1") trainingCentres(campusMesh(group, edges));
  return { ...data, b: data.b.filter((row) => !ways.includes(wayID(row))) };
}
