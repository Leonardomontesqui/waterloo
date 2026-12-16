import { block, plant, shell } from "./university-regina-fronts-site.js";

function coping(m, ring, y, color = "coping") {
  const raised = ring.map(([x, z], i) => {
    const prev = ring[(i + ring.length - 1) % ring.length], next = ring[(i + 1) % ring.length];
    const angle = Math.atan2(next[1] - z, next[0] - x);
    const back = Math.atan2(z - prev[1], x - prev[0]);
    const scale = 0.075 / (1 + Math.cos(angle - back));
    return [x - scale * (Math.sin(angle) + Math.sin(back)), z + scale * (Math.cos(angle) + Math.cos(back))];
  });
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    m.wall(raised[i], raised[j], y - 0.132, y + 0.032, color);
    m.quad(ring[i], raised[i], raised[j], ring[j], y + 0.032, y + 0.032, 0xb4aca3);
    m.wall(ring[j], ring[i], y, y + 0.032, 0x756f6b);
  }
}

function gable(m, f, l, r, eaves, rise, reach, lining, trim) {
  const mid = (l + r) / 2, h = eaves + rise;
  for (const [a, b, y, z] of [[l, mid, eaves, h], [mid, r, h, eaves]]) {
    f.panel(a, b, eaves - 0.12, [z, y], lining, reach);
    f.panel(a, b, [y, z], [z + 0.17, y + 0.17], trim, reach);
    m.quad(f.point(a, reach), f.point(b, reach), f.point(b, -0.08), f.point(a, -0.08),
      [y + 0.17, z + 0.17], [z + 0.17, y + 0.17], "slates");
  }
  f.deck(l, r, reach, 0, eaves - 0.12, 0x998e7e);
  m.wall(f.point(l), f.point(l, reach), eaves - 0.12, eaves + 0.17, trim);
  m.wall(f.point(r, reach), f.point(r), eaves - 0.12, eaves + 0.17, trim);
}

export function autoCare(m, trim, path, road) {
  const ring = [[1700.24, 231.95], [1702.66, 194.53], [1691.63, 193.82],
    [1689.25, 231.36], [1689.19, 242.86], [1703.64, 243.67], [1704.24, 232.19]];
  const [east, front] = shell(m, ring, 4.72,
    [null, "back", "block", "block", "back", "office", "block"]);
  const w = east.length;
  east.panel(0, 3.62, 0, 4.72, "exit");
  east.bays(3.62, w - 0.58, 0, 4.72, 8, 1, "bay");
  east.panel(w - 0.58, w, 0, 4.72, "block");
  east.panel(0.28, w - 0.28, 3.91, 4.38, 0xc3412c, 0.048);
  east.panel(22.23, 29.16, 3.51, 4.66, "tq", 0.082);
  front.panel(1.25, 9.75, 1.83, 4.31, "tq", 0.054);
  plant(east, 4.17, 3.84, 4.68, 2.2, 2.77, 1.22);
  coping(trim, ring, 4.72, 0xe0dfd7);
  const line = trim.face(ring[0], ring[1]);
  for (let j = 0; j <= 8; j++) {
    const x = 3.62 + (w - 4.2) * j / 8;
    line.box(x - 0.077, x + 0.077, 0, 3.87, 0, 0.132, 0xbdb9b1);
  }
  road.polygon([ring[0], ring[1], [1704.1, 192], [1700.3, 232]], 0.022);
  path.polygon([ring[2], ring[1], [1704.1, 192], [1704.11, 189.54], [1691.89, 189.74]], 0.019);
}

export function frankGies(m, trim, path, road) {
  const ring = block(m, [1761.92, 153.89], [1773.58, 157.72], 12.47);
  const [f, east, , west] = shell(m, ring, 4.47, ["block", "block", "back", "block"]);
  f.panel(1.17, 7.46, 0.11, 3.19, "dealer", 0.029);
  f.panel(7.7, 11.58, 0.072, 3.55, "bay", 0.038);
  f.panel(1.29, 7.41, 3.21, 4.37, "frank", 0.055);
  west.panel(1.23, 11, 0.56, 2.85, "store", 0.044);
  west.panel(1.21, 10.91, 2.98, 4.32, "frank", 0.059);
  east.panel(3, 4.41, 0.02, 2.42, "exit", 0.043);
  coping(trim, ring, 4.47, 0x373838);
  road.polygon([ring[0], ring[1], [1777.4, 160.7], [1777.4, 162.971], [1761, 162.724]], 0.022);
  road.polygon([ring[3], ring[0], [1761, 162.724], [1758.08, 162.68], [1755.72, 161.6],
    [1755.3, 160.74], [1761.6, 141], [1762.4, 140.4]], 0.022);
}

export function buddies(m, trim, path) {
  const ring = block(m, [1770.3, 195], [1760, 194.9], 21.86);
  const [f, west] = shell(m, ring, 5.05, [null, "mural", "back", "bricks"]);
  f.panel(0, f.length, 0, 3.69, "buddies");
  f.panel(0, f.length, 3.69, 5.05, "blank", 0, 0x403b39);
  gable(m, f, -0.26, 10.56, 3.21, 1.08, 1.08, 0x242326, 0xe5e1d8);
  f.panel(3, 7.3, 2.68, 3.79, "bud", 1.108);
  west.box(0.05, 4.75, 3.51, 4.84, -0.036, 2.3, "bud", 0x212025);
  west.panel(0.34, 3.71, 0.95, 3.04, "frame", 0.033);
  coping(trim, ring, 5.05);
  plant(f, 3.51, 11.37, 5, 1.85, 2.6, 1.38);
  path.polygon([[1759.96, 194.9], ring[0], [1771.62, 192], [1771.62, 189.62],
    [1771, 189.62], [1765.92, 189.58], [1765.9, 193.23], [1759.96, 193.2]], 0.019);
}

export function strip(m, trim, path) {
  const ring = block(m, [1795.99, 197.2], [1773.3, 196.8], 19.22);
  const [f, west, back, east] = shell(m, ring, 4.42, [null, "bricks", "block", "bricks"]);
  const unit = f.length / 3;
  for (const [j, skin] of ["egg", "vape", "paan"].entries()) {
    const l = unit * j, r = unit * (j + 1);
    f.panel(l, r, 0, 4.42, skin);
    gable(m, f, l + 0.012, r - 0.012, 4.04, 1.27, 1.31, 0x69655a, 0xbbb4a1);
    f.box(l + 0.105, r - 0.105, 2.82, 3.082, 0, 0.62, 0x373735);
    back.panel(l + 1.03, l + 2.44, 0.01, 2.43, "exit", 0.036);
    plant(f, l + unit * 0.5, 11.6 - 1.92 * (j % 2), 4.39, 2.28, 2.35, 1.32);
    for (const x of [l + 0.14, r - 0.14]) {
      f.box(x - 0.112, x + 0.112, 0, 4.01, 0, 0.217, "pale");
      f.stop(x - 0.112, x + 0.112, 0.176);
    }
  }
  for (const wall of [west, east]) {
    wall.panel(2, 9, 1.03, 2.77, "store", 0.046);
    wall.panel(11.62, 14.2, 3, 3.82, "louvre", 0.045);
  }
  coping(trim, ring, 4.42);
  path.polygon([ring[1], [1771.62, 192], [1773.16, 192], [1774.2, 192], [1774.2, 193.3],
    [1784.1, 193.46], [1784.12, 196.98]], 0.019);
  path.polygon([[1785.28, 197.02], [1785.27, 193.48], [1796, 193.67], ring[0]], 0.019);
}

export function williams(m, trim, path) {
  const ring = block(m, [1819.36, 193.89], [1808.93, 193.52], 15.61);
  const [f, w, back, east] = shell(m, ring, 4.76, ["cafe", "cafeSide", "bricks", "cafeSide"]);
  f.box(1.74, 9.12, 3.17, 4.62, -0.048, 0.372, "williams", 0x392d26);
  f.box(0.24, 10.19, 2.76, 2.93, 0, 1.12, "coping", 0x433932);
  for (const side of [east, w]) {
    side.box(0.23, side.length - 0.23, 2.697, 2.88, 0, 0.48, 0x392f27);
    side.panel(4.38, 11.28, 3.21, 4.45, "williams", 0.052);
  }
  back.panel(1.1, 2.42, 0, 2.32, "exit", 0.04);
  coping(trim, ring, 4.76, 0x57534e);
  plant(f, 6.3, 7.5, 4.7, 2.67, 3.79, 1.04);
  path.polygon([ring[0], ring[1], [1808.58, 189.06], [1810, 189.04], [1819.36, 188.68]], 0.019);
}
