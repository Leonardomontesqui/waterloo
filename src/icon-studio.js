import { PI, textures as t } from "./build.js";
import { finish, graphite, nickel, plaster, quarter } from "./icon-interior.js";
import { studio as s } from "./icon-amenity-floor.js";
import { cycle } from "./icon-recreation.js";

const thickness = 0.17;

function stairs(b) {
  const run = (s.start - s.top) / s.steps, rise = s.rise / s.steps;
  const { oak } = finish();
  const mid = (s.front + s.edge) * 0.5;
  for (let j = 0; j < s.steps; j++) {
    const x = s.start - j * run, y = rise * (j + 1);
    b.tile(x - run, s.edge, x, s.front, t.wood, y);
    b.wall([x, s.front], [x, s.edge], y - rise, rise, oak);
    b.wall([x, s.edge], [x - run, s.edge], 0, y, oak);
    b.wall([x - run, s.front], [x, s.front], 0, y, oak);
    b.box(x - 0.024, y + 0.004, mid, 0.048, 0.008, s.front - s.edge, 0x534d45);
  }
  for (const z of [s.front, s.edge]) {
    b.rails.add([s.start, z], [s.top, z], 0.052);
    b.tube([s.start, 1.149, z], [s.top, s.rise + 1.149, z], 0.051, nickel);
    b.tube([s.start, 0.21, z], [s.top, s.rise + 0.21, z], 0.066, graphite);
    for (let i = 0; i <= s.steps; i += 4) {
      const x = s.start - (i + (i === s.steps ? -0.25 : 0.25)) * run;
      const y = rise * i;
      b.box(x, y + 0.596, z, 0.041, 1.166, 0.042, nickel, 0, 0, 0, t.zinc);
      if (i === s.steps) continue;
      b.face(
        [[x, y + 0.191, z], [x - 4 * run, y + 4 * rise + 0.191, z],
          [x - 4 * run, y + 4 * rise + 1.113, z], [x, y + 1.113, z]],
        t.insideGlass, [[0, 0], [1, 0], [1, 1], [0, 1]],
      );
    }
  }
  b.rails.add([s.top, s.edge], [s.landing, s.edge], 0.056);
  b.rails.add([s.landing, s.edge], [s.landing, s.front], 0.056);
  b.walls.add([s.landing, s.front], [s.top, s.front], 0.039);
  b.wall([s.top, s.edge], [s.landing, s.edge], 0, s.rise, oak);
  b.wall([s.landing, s.edge], [s.landing, s.front], 0, s.rise, oak);
  b.wall([s.landing, s.front], [s.top, s.front], 0, s.rise - thickness, oak);
  const f = b.frame((s.landing + s.top) / 2, s.edge);
  const g = b.frame(s.landing, mid, quarter);
  for (const [p, w] of [[f, s.top - s.landing], [g, s.front - s.edge]]) {
    p.box(0, s.rise + 1.149, 0, w, 0.051, 0.041, nickel, t.zinc);
    p.glass(0, s.rise + 0.554, 0, w - 0.02, 1.092);
  }
  f.box((s.landing - s.top) / 2, s.rise + 0.561, 0, 0.044, 1.122, 0.044, graphite);
}

function screen(b, a, c) {
  const w = c - a, n = Math.ceil(w / 1.325);
  const f = b.frame((a + c) / 2, s.front);
  f.glass(0, 1.501, 0, w, 2.812);
  f.box(0, 0.079, 0, w, 0.138, 0.12, graphite);
  f.box(0, 2.98, 0, w, 0.199, 0.12, graphite);
  f.box(0, 2.302, 0, w, 0.043, 0.064, nickel);
  for (let i = 0; i <= n; i++) {
    const x = (w - 0.053) * (i / n - 0.5);
    f.box(x, 1.5, 0, 0.051, 2.815, 0.084, nickel, t.zinc);
  }
  f.block(0, 0, w, 0.11, true);
}

function chandelier(f) {
  f.pole(0, 2.951, 0, 0.039, 0.306, nickel);
  f.pole(0, 2.808, 0, 0.727, 0.057, 0xa48051, t.zinc);
  f.pole(0, 2.768, 0, 0.641, 0.034, 0xffe5c3, t.lit);
  for (let i = 0; i < 16; i++) {
    const a = (2 * PI * i) / 16;
    f.box(Math.cos(a) * 0.388, 2.747, Math.sin(a) * 0.388,
      0.075, 0.172, 0.072, i % 2 ? 0xb79058 : 0x85613b, t.zinc);
  }
}

export function studioGallery(b) {
  stairs(b);
  const outline = [[s.left, s.front], [s.landing, s.front],
    [s.landing, s.edge], [s.top, s.edge], [s.top, s.front],
    [s.right, s.front], [s.right, s.back], [s.left, s.back]];
  b.floor(outline, s.rise, t.wood);
  b.floor([[s.left, s.front], [s.right, s.front], [s.right, s.back], [s.left, s.back]],
    s.rise - thickness, t.painted, [], true);
  for (const [a, c] of [[s.left, s.landing], [s.top, s.right]])
    b.wall([c, s.front], [a, s.front], s.rise - thickness, thickness, t.painted);
  const deck = b.raised(s.rise);
  deck.walls = b.above;
  screen(deck, s.left, s.landing);
  screen(deck, s.top, s.right);
  deck.box((s.landing + s.top) / 2, 2.781, s.front, s.top - s.landing, 0.53, 0.11, plaster);
  for (const x of [s.left, s.right])
    deck.walls.add([x, s.front], [x, s.back], 0.045);
  for (const x of [-20.827, -19.238, -17.649, -11.227, -9.647, -8.067])
    cycle(deck.frame(x, 4.431, PI));
  for (const x of [-20.044, -15.021, -9.998]) chandelier(deck.frame(x, 6.131));
  const m = deck.frame(s.left + 0.014, 6.223, quarter);
  m.box(0, 1.523, 0, 5.997, 3.046, 0.023, 0x544c43);
  m.glass(0, 1.501, 0.016, 5.795, 2.766, t.glass, 0xa2a5aa);
  const a = deck.frame(-15.172, 8.567, PI);
  a.box(0, 0.397, 0, 3.919, 0.794, 0.64, 0x865d42, finish().oak);
  a.box(0, 0.817, 0, 4.001, 0.046, 0.702, plaster);
  a.block(0, 0, 3.964, 0.688);
  for (let i = 0; i < 8; i++)
    a.pole(-1.66 + i * 0.208, 0.899, 0, 0.116, 0.459, 0x73958d, t.painted, quarter);
}
