import { hotel, patio, studio } from "./king-uptown-grade.js";

const p = hotel.point;
const { south, north, east } = studio;
const roof = 8.08;
const sill = 0x887b6a, cap = 0x474640;

function windowBay(f, t, x, w, shade) {
  const a = x - w / 2, b = x + w / 2;
  f.panel(a, b, 4.9, 7.12, shade ? "steelShade" : "steelGlass", 0.029);
  t.box(a - 0.11, b + 0.11, 4.77, 4.9, 0, 0.152, sill);
  t.panel(a - 0.09, b + 0.09, 7.12, 7.27, "red", 0.017, 0xb7aaa2, 0.12);
}

function kingElevation(g, detail, a, b) {
  const f = g.face(a, b), t = detail.face(a, b), at = f.point;
  f.bays(0, 21.28, 4.18, roof, 8, 2, "red");
  const steps = [[0, 0.69, 8.81], [0.69, 5.45, 8.6], [5.45, 15.82, 9.09], [15.82, 20.54, 8.6], [20.54, 21.28, 8.81]];
  for (const [i, [l, r, high]] of steps.entries()) {
    f.bays(l, r, roof, high, Math.ceil((r - l) / 3), 1, "red");
    f.panel(r, l, roof, high, "red", -0.28);
    f.deck(l, r, -0.28, 0, high, cap);
    t.panel(l, r, high - 0.11, high, cap, 0.024);
    const prev = steps[i - 1]?.[2] ?? roof;
    if (high > prev) g.wall(at(l, -0.28), at(l), prev, high, "red");
    if (high < prev) g.wall(at(l), at(l, -0.28), high, prev, "red");
  }
  g.wall(at(21.28), at(21.28, -0.28), roof, 8.81, "red");
  for (const [l, r] of [[0, 0.69], [20.54, 21.28]]) {
    f.bays(l, r, -0.09, 4.18, 1, 2, "red");
    t.bays(l, r, 0, 8.8, 1, 5, "red", 0.077, 0xe0cec4);
    detail.wall(at(l), at(l, 0.077), 0, 8.8, "red");
    detail.wall(at(r, 0.077), at(r), 0, 8.8, "red");
    t.deck(l, r, 0, 0.077, 8.8, cap);
  }
  for (const [x, w, shade] of [[3.3, 2.06], [7.85, 2.3], [12.73, 2.31, true], [17.64, 2.38, true]])
    windowBay(f, t, x, w, shade);
  f.box(7.18, 13.72, 7.99, 8.77, 0, 0.111, "underdog", cap);
  f.panel(0.69, 19.53, -0.09, 4.18, "render");
  f.panel(19.53, 20.54, 2.36, 4.18, "render");
  f.panel(0.73, 11.62, 0.29, 3.51, "frost", 0.035);
  f.panel(11.66, 14.82, 0.032, 3.51, "frostPair", 0.035);
  f.panel(15.96, 18.54, 0.87, 3.4, "monogram", 0.048);
  f.panel(19.68, 20.35, 2.43, 3.1, "doorDisc", 0.031);
  f.box(1.82, 10.28, 3.51, 4.18, 0, 0.274, "dispensary", 0x242528);
  for (const [l, r] of [[0.61, 1.806], [10.294, 20.61]]) {
    t.box(l, r, 3.93, 4.18, 0, 0.161, 0xd7d5ce);
    t.box(l - 0.032, r + 0.032, 4.158, 4.225, -0.005, 0.213, 0xeceae2);
  }
  f.panel(19.53, 20.54, 0.028, 2.36, "studioDoor", -0.65);
  f.deck(19.53, 20.54, -0.65, 0, 0.028, "slate");
  f.deck(19.53, 20.54, 0, -0.65, 2.36, "metal");
  f.stop(0, 19.53, 0.042);
  f.stop(20.54, 21.28, 0.064);
  f.stop(19.53, 20.54, -0.65);
  for (const [a, b] of [[at(19.53), at(19.53, -0.65)], [at(20.54, -0.65), at(20.54)]]) {
    g.wall(a, b, 0.028, 2.36, "render", 0x9c9991);
    g.collision(a, b);
  }
  g.quad(at(0, 0.6873), at(21.28, 0.3082), b, a, 0.019, 0.028, "sidewalk");
}

export function danceStudio(g, detail) {
  const a = p(east, south), b = p(east, north), c = p(11.18, north);
  const d = p(11.18, -31.24), e = p(32.06, -31.24);
  const h = p(32.06, -42.4), j = p(37.21, south);
  kingElevation(g, detail, a, b);
  for (const [l, r, columns] of [[b, c, 12], [c, d, 12], [d, e, 7], [e, h, 4], [h, j, 2], [j, a, 2]]) {
    const f = g.face(l, r);
    f.bays(0, f.length, -0.08, roof, columns, 4, "red", 0, 0xe9dddd);
    f.stop(0, f.length);
  }
  const end = g.face(b, c), et = detail.face(b, c);
  for (const x of [2.85, 8.22, 13.6, 19.17])
    windowBay(end, et, x, 2.32, x < 10);
  const door = g.face(j, a);
  windowBay(door, detail.face(j, a), 3.08, 2.32);
  door.panel(0.86, 5.32, 0.024, 3.53, "sideDoor", 0.045);
  door.panel(0.12, 0.77, 2.93, 3.61, "sideNumber", 0.065);
  const lane = g.face(h, j);
  lane.panel(0.18, 3.93, 0.02, 3.21, "rollUp", 0.035);
  lane.panel(4.14, 5.49, 0.025, 2.37, "exitDoor", 0.039);
  windowBay(lane, detail.face(h, j), 3.19, 2.16, true);
  g.cap([a, b, c, p(11.18, south), p(24.77, south), p(24.77, -42.4), h, j], roof);
  const f = g.face(p(0, 0), p(1, 0));
  const w = p(11.18, south), x = p(24.77, south), y = p(24.77, -31.24);
  for (const [l, r] of [[w, d], [d, y], [y, x], [x, w]]) g.wall(l, r, roof, 9.46, "roof");
  g.cap([w, d, y, x], 9.46);
  f.box(14.22, 17.62, 9.44, 11.6, -42.05, -38.39, "vents", "metal", true);
  f.box(19.6, 21.81, 9.42, 10.78, -38.08, -35.29, "vents", "metal", true);
  for (const [x, z] of [[21, -50.21], [33.82, -51.08], [29.42, -46.13]])
    f.box(x - 1.44, x + 1.44, roof - 0.061, 8.75, z - 1.86, z, "vents", "metal", true);
  g.quad(p(24.77, -31.24), p(32.06, -31.24), h, p(24.77, -42.4), 8.21, 8.59, "cloth", 0xc25c49);
  f.panel(24.77, 32.06, roof, 8.21, "cloth", -31.24, 0x9b3929);
  f.panel(32.06, 24.77, roof, 8.59, "cloth", -42.4, 0x9b3929);
  g.wall(e, h, roof, [8.59, 8.21], "cloth", 0x9b3929);
  const corner = p(43.5, patio.north);
  g.cap([h, j, a, corner, p(patio.left, patio.north), p(patio.left, -31.24), e],
    patio.base, "roof", 0x9f9992);
  g.quad(p(44.2759, patio.north), p(43.9873, south), a, corner, 0.019, patio.base, "sidewalk");
}
