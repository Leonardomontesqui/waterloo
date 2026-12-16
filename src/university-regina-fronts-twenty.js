import { axes } from "./plan.js";
import { plant, shell } from "./university-regina-fronts-site.js";

// From the south-west corner of the podium, in metres across and up Regina.
const parcel = axes(1701.05, 154.41, -0.3128);
const p = (x, depth) => parcel.point(x, -depth);
const limestone = 0xe2e0db, white = 0xeeeef0, bronze = 0x353638;
const blue = [0xf7f9fc, 0xd4dce2, 0xeae8e4, 0xdde1e9, 0xceced1];
const silver = [0xfcfaf7, 0xe6e5e2, 0xf9f8f4, 0xf4efed];
const width = 30.24, north = 83.35, ramp = 76.45, joint = 44.18;
const south = [p(0, 0), p(26.72, 8.32), p(width, 11.59)];
const east = (m, a, b) => m.face(p(width, a), p(width, b));
const square = (u, d, w, l) => [p(u, d), p(u + w, d), p(u + w, d + l), p(u, d + l)];
const upper = [...south, p(width, north), p(0, north)];

export const twentyOutline = [...south, p(width, 30.19), p(27.16, 30.19),
  p(27.16, 43.65), p(width, 43.65), p(width, ramp), p(24.21, ramp),
  p(24.21, north), p(0, north)];

function windows(f, count, entry) {
  const span = f.length / count;
  for (let j = 0; j < count; j++) {
    const x = j * span;
    f.panel(x, x + span, -0.02, 3.24, j === entry ? "lobby" : "store");
    f.panel(x, x + span, 3.24, 5.98, "curtain", 0, 0xb9b6b3);
    f.box(x, x + 0.118, -0.012, 5.98, 0, 0.136, 0xa8a8a4);
  }
  f.box(0.185, f.length - 0.185, 3.17, 3.32, 0, 0.175, 0xa2a29d);
}

function canopy(trim, a, b, count) {
  const f = trim.face(a, b);
  const w = f.length;
  f.box(0, w, 3.23, 3.36, 1.61, 1.73, 0x7b8080, 0xa2a4a3, true);
  f.box(0.03, w - 0.03, 3.296, 3.328, 0.15, 1.61, 0x75838b, 0x87979f);
  for (let j = 0; j <= count; j++) {
    const x = 0.054 + j * (w - 0.108) / count;
    f.box(x - 0.05, x + 0.05, 3.21, 3.29, 0.14, 1.61, bronze);
  }
}

function base(m, trim, path, road) {
  const walls = shell(m, twentyOutline, 5.98, null, -0.024, false);
  windows(walls[0], 8, 6);
  windows(walls[1], 2, 0);
  windows(walls[2], 5, 2);
  windows(walls[3], 1);
  windows(walls[4], 4, 2);
  windows(walls[5], 1);
  windows(walls[6], 8, 3);
  for (let i = 7; i < walls.length; i++) {
    const f = walls[i];
    f.bays(0, f.length, -0.018, 5.98, Math.ceil(f.length / 5), 1, "blank", 0, 0xbdbbb8);
  }
  walls[8].panel(0.62, 6.28, 0.02, 4.23, "gate", 0.046);
  walls[7].panel(1.34, 3.7, 0, 2.91, "exit", 0.066);
  walls[10].panel(8.6, 12.62, 0.02, 4, "gate", 0.046);
  const entry = east(m, 30.19, 43.65);
  entry.deck(0, entry.length, 0, -3.08, 5.98, 0xb6aea4);
  entry.box(4.56, 7.02, 0, 5.966, -1.02, 0.027, bronze, bronze, true);
  entry.panel(4.75, 6.84, 2.34, 3.83, "twenty", 0.079);
  entry.stop(4.56, 7.02);
  for (const u of [34.79, 37.19]) m.collision(p(width, u), p(29.2, u));
  const back = east(m, ramp, north);
  back.deck(0, back.length, 0, -6.03, 4.42, 0x595b5c);
  back.panel(0, back.length, 4.42, 5.98, "shade");
  back.panel(0.09, back.length - 0.09, 0, 4.42, "gate", -5.92);
  back.stop(0.09, back.length - 0.09, -5.92);
  back.box(back.length - 0.21, back.length, 0, 4.411, -5.91, 0, 0x484748, 0x5b5b5c, true);
  back.stop(back.length - 0.11, back.length - 0.11, 0, 0.141);
  canopy(trim, p(2.22, 0.69), p(12.61, 3.93), 7);
  canopy(trim, p(18.44, 5.74), p(25.43, 7.92), 5);
  canopy(trim, p(width, 14.61), p(width, 26.21), 7);
  canopy(trim, p(width, 52.73), p(width, 69.4), 10);

  const drive = [[1758.39, 92.78], [1760.56, 86.19]];
  path.polygon([...twentyOutline.slice(0, 8), drive[0], [1756.7842, 97.6559],
    [1756.34, 99], [1756.24, 99.3], [1750.78, 116], [1743.12, 139],
    [1735.9, 160.68], [1735.48, 161.44], [1733.0601, 162.3], [1732, 162.28],
    [1715, 162.06], [1707.8199, 161.94], [1699.03, 161.927]], 0.019);
  road.polygon([p(24.21, north), p(24.21, ramp), p(width, ramp), ...drive, p(width, north)], 0.022);
}

function rail(m, f, x, end, y, out, tone = 0xe4e4ec) {
  f.box(x, end, y - 0.163, y, 0, out, white, 0xc0bdb9);
  f.panel(x, end, y, y + 1.034, "greyRail", out, tone);
  m.wall(f.point(x), f.point(x, out), y, y + 1.034, "greyRail", tone);
  m.wall(f.point(end, out), f.point(end), y, y + 1.034, "greyRail", tone);
}

function podium(m, trim) {
  const [front, corner, side, rear, west] = shell(m, upper, 15.24, null, 5.98, false);
  front.bays(0, front.length, 5.98, 15.24, 9, 3, "loft", 0, blue);
  corner.bays(0, corner.length, 5.98, 15.24, 2, 3, "tower");
  const width = joint - 11.59;
  side.bays(0, width, 5.98, 15.24, 10, 3, "tower", 0, silver);
  for (const [f, w, places] of [[front, front.length, [4.41, 13.73, 22.53]],
    [side, width, [3.07, 11.26, 19.36]]]) {
    for (const mid of places) {
      for (let i = 0; i < 3; i++) rail(m, f, mid - 1.68, mid + 1.68, 6.04 + i * 3, 1.38);
    }
    for (let i = 1; i < 9; i++) {
      const x = w * i / 9;
      f.box(x - 0.053, x + 0.053, 5.98, 15.24, 0, 0.112, limestone);
    }
    f.box(0.021, w - 0.02, 15.12, 16.14, -0.125, 0.131, "blank", white, true);
  }
  west.bays(north - joint, north, 5.98, 15.24, 11, 3, "loft", 0, blue);
  m.cap([...south, p(30.24, joint), p(0, joint)], 15.24, "roof");
  for (const [f, start, end] of [[side, width, side.length], [rear, 0, rear.length], [west, 0, north - joint]]) {
    const count = Math.round((end - start) / 6.5);
    f.bays(start, end, 5.98, 18.58, count, 1, "garage");
    for (let j = 0; j <= count; j++) {
      const x = start + 0.11 + (end - start - 0.22) * j / count;
      f.box(x - 0.106, x + 0.106, 5.97, 18.59, 0, 0.14, limestone);
    }
    f.box(start + 0.04, end - 0.04, 18.53, 18.91, 0, 0.16, white);
  }
  const roof = square(0, joint, 30.24, north - joint);
  m.wall(roof[0], roof[1], 15.24, 18.58, "blank");
  m.cap(roof, 18.58, "roof");
  const shade = trim.face(p(0.81, 3.31), p(5.04, 3.31));
  for (const x of [0.15, 4.12]) {
    for (const d of [-0.134, -7]) shade.box(x, x + 0.12, 15.23, 17.75, d, d + 0.12, bronze, bronze, true);
    shade.box(x - 0.03, x + 0.145, 17.75, 17.86, -7.27, 0.27, bronze);
  }
  for (let j = 0; j < 13; j++) {
    const d = -7.14 + j * 0.59;
    shade.box(-0.09, 4.38, 17.86, 17.95, d, d + 0.136, 0x6e7173);
  }
  const deck = trim.face(p(0.73, 0.8), p(25.2, 8.4));
  for (let j = 0; j < 5; j++) {
    const a = 1.5 + 4.14 * j;
    deck.box(a, a + 1.84, 15.23, 15.69, -1.31, -0.88, 0x9a7051, 0xae917d, true);
  }
}

function longWall(m, f, west) {
  const l = west ? 13.857 : 14.871, r = l + 12.457;
  for (const [a, b] of [[0, l], [r, f.length]]) {
    f.bays(a, b, 15.24, 18.48, 5, 1, "tower", 0, silver);
    f.bays(a, b, 18.48, 21.35, 5, 1, "tower", 0, silver);
    f.bays(a, b, 21.35, 71.75, 5, 18, "tower", 0, silver);
  }
  f.bays(l, r, 15.24, 43.75, 4, 10, "loft", 0, silver);
  f.bays(l, r, 43.75, 71.75, 4, 10, "spine", 0, blue);
  for (let j = 0; j < 10; j++) {
    const y = j === 0 ? 15.4 : j === 1 ? 18.48 : 21.35 + (j - 2) * 2.8;
    rail(m, f, l + 0.113, r - 0.113, y, 1.57);
  }
  for (let j = 0; j <= 4; j++) {
    const x = l + j * (r - l) / 4;
    f.box(x - 0.1, x + 0.1, j === 0 || j === 4 ? 15.24 : 43.75, 71.75, 0, 0.217, bronze);
  }
}

function tower(m) {
  const podium = 15.24, roof = 71.75;
  const footprint = square(5.88, 10.74, 22.15, 43.164);
  const [front, east, back, west] = shell(m, footprint, roof, null, podium);
  longWall(m, east, false);
  longWall(m, west, true);
  for (const end of [front, back]) {
    end.bays(0, end.length, podium, 18.48, 7, 1, "tower", 0, silver);
    end.bays(0, end.length, 18.48, 21.35, 7, 1, "tower", 0, silver);
    end.bays(0, end.length, 21.35, roof, 7, 18, "tower", 0, silver);
  }
  for (const [a, b] of [[0.047, 3.53], [18.62, 22.1]]) {
    for (let j = 0; j < 20; j++) {
      const y = j === 0 ? 15.51 : j === 1 ? 18.48 : 21.35 + (j - 2) * 2.8;
      rail(m, front, a, b, y, 1.77);
    }
  }
  front.box(3.59, 18.56, 15.24, 71.68, 0, 0.74, 0xb9bfc2, white);
  const middle = m.face(front.point(3.59, 0.74), front.point(18.56, 0.74));
  middle.bays(0.08, middle.length - 0.08, 15.25, 71.67, 5, 20, "loft", 0.032, blue);
  const cap = shell(m, square(6.01, 13.01, 21.89, 37.85), 74.95, null, roof);
  for (const f of cap)
    f.bays(0, f.length, roof, 74.95, Math.round(f.length / 3.06), 1, "loft");
  const penthouse = shell(m, square(6.21, 19.21, 21.5, 21.31), 77.95, "blank", 74.95);
  for (const f of penthouse) f.panel(2.8, f.length - 2.8, 75.24, 77.83, "shade", 0.06);
  shell(m, square(11.32, 25.61, 11.43, 12.72), 80.65, "shade", 77.95);
  plant(cap[0], 12.68, 1.36, 74.91, 2.84, 2.07, 1.27);
}

export function twentyUniversity(m, trim, path, road) {
  base(m, trim, path, road);
  podium(m, trim);
  tower(m);
}
