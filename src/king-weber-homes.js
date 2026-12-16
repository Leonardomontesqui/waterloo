import { eight, stoop } from "./king-weber-grade.js";
import { apron, belt, shell } from "./king-weber-lots.js";

const shades = [0xe5e3d7, 0xb3b6b8, 0xfffdfa, 0xcccecf, 0xeeeeec];

function pitched(main, width, rear, front, ridge, rearGable = true) {
  const p = eight.point;
  const mid = width / 2;
  const h = 6.53;
  main.quad(p(0, rear), p(0, front), p(mid, front), p(mid, rear), h, ridge, "roof", 0x696970);
  main.quad(p(width, front), p(width, rear), p(mid, rear), p(mid, front), h, ridge, "roof", 0x696970);
  for (const v of rearGable ? [front, rear] : [front]) {
    const a = p(v === front ? 0 : width, v), b = p(v === front ? width : 0, v);
    const centre = p(mid, v);
    main.quad(a, centre, centre, a, h, [h + 0.04, ridge], "painted");
    main.quad(centre, b, b, centre, h, [ridge, h + 0.04], "painted");
  }
}

function porch(main, front) {
  const { left, right, depth, run, rise, steps } = stoop;
  for (let i = 0; i < steps; i++) {
    const l = i ? right + (i - 1) * run : left;
    const r = right + i * run;
    const y = rise * (steps - i);
    front.panel(l, r, 0, y, "concrete", depth);
    front.deck(l, r, 0, depth, y, "concrete");
    main.wall(eight.point(r, depth), eight.point(r, 0), y - rise, y, "concrete");
  }
  main.wall(eight.point(left, 0), eight.point(left, depth), 0, steps * rise, "concrete");
  main.collision(eight.point(left, 0), eight.point(left, depth));
  front.stop(left, right + run * (steps - 2), depth);
  front.panel(4.12, 5.19, steps * rise, 3.01, "porchDoor", 0.021);
}

export function columbiaEight(main) {
  const p = eight.point;
  const ring = [[0, 0], [9.36, 0], [9.36, -2.58], [13.21, -2.58], [13.21, -6],
    [16.04, -6], [16.04, -25.41], [0, -25.41]].map(([u, v]) => p(u, v));
  for (let i = 0; i < ring.length; i++) {
    const f = main.face(ring[i], ring[(i + 1) % ring.length]);
    const bay = i === 2 || i === 3;
    f.panel(0, f.length, -0.044, 0.96, "panels");
    f.bays(0, f.length, 0.96, bay ? 4.18 : 6.53, Math.ceil(f.length / 4.46), 2, bay ? "painted" : "brown");
    f.stop(0, f.length);
    if (bay) f.panel(i === 2 ? 2.68 : 0.46, i === 2 ? 3.48 : 1.35, 2.33, 3.93, "smallWindow", 0.029);
    if (i === 5 || i === 7) {
      const count = i === 5 ? 3 : 4;
      for (let n = 0; n < count; n++) {
        const x = (n * f.length) / count;
        f.panel(x + 0.31, x + 1.45, 0.15, 6.26, "landing", 0.023);
        f.panel(x + 2.11, x + 4.61, 1.52, 3.85, "balcony", 0.023);
        f.panel(x + 2.46, x + 4.24, 4.45, 5.74, "whiteWindow", 0.023, shades[n]);
        f.panel(x + 2.75, x + 4.04, 0.21, 0.96, "whiteWindow", 0.023, 0x939799);
      }
    }
    if (i === 6) f.bays(2.45, 13.44, 1.2, 5.69, 4, 2, "rowHome", 0.024, shades);
  }
  pitched(main, 16.04, -25.41, -6, 9.69);
  pitched(main, 9.36, -6, 0, 8.27, false);
  main.wall(p(9.36, -2.58), p(9.36, -6), 4.18, 6.53, "brown");
  main.wall(p(9.36, -6), p(13.21, -6), 4.18, 6.53, "brown");
  const base = [ring[2], ring[3], ring[4], p(9.36, -6)];
  const peak = [[11.16, -4.18], [11.32, -4.18], [11.32, -4.29], [11.16, -4.29]]
    .map(([u, v]) => p(u, v));
  belt(main, base, peak, 4.18, 6.46, "roof", 0x444a53);
  main.cap(peak, 6.46, "metal");
  porch(main, main.face(ring[0], ring[1]));
}

export function highNine(main) {
  const corners = [[1773.52, -578.1], [1773.7, -555.83], [1787.08, -555.94], [1786.9, -578.21]];
  shell(main, corners, 6.82, "brown");
  main.cap(corners, 6.82);
  for (let i = 0; i < 4; i++) {
    const line = main.face(corners[i], corners[(i + 1) % 4]);
    const n = i % 2 === 0 ? 5 : 3;
    const w = line.length / n;
    line.panel(0, line.length, 0, 0.87, "panels", 0.022);
    line.panel(0, line.length, 6.61, 6.88, "dark", 0.025);
    for (let j = 0; j < n; j++) {
      const balcony = n === 5 && (j === 1 || j === 3);
      const x = balcony ? (j === 1 ? 5.63 : 16.62) : w * (j + 0.5);
      if (i % 2 === 0 && j === 2) {
        line.panel(x - 0.96, x + 0.96, 0.032, 2.42, "entry", 0.043);
        line.panel(x - 0.8, x + 0.8, 3.13, 5.98, "landing", 0.04);
        line.box(x - 1.56, x + 1.56, 2.48, 2.72, 0.015, 1.37, "metal", "dark");
        line.deck(x - 1.56, x + 1.56, 0, i ? 0.91 : 1.91, apron, "paving");
      } else {
        const tint = shades[(j + i) % 5];
        line.panel(x - 1.25, x + 1.25, 1.53, 2.91, "whiteWindow", 0.031, tint);
        if (balcony) {
          const d = i ? 0.84 : 1.06, l = x - 1.53, r = x + 1.53;
          line.panel(x - 1.25, x + 1.25, 4.04, 6.11, "whiteWindow", 0.031, tint);
          line.box(l, r, 3.86, 4.03, 0, d, "concrete");
          line.panel(l, r, 4.03, 5.04, "guard", d);
          main.wall(line.point(l), line.point(l, d), 4.03, 5.04, "guard");
          main.wall(line.point(r, d), line.point(r), 4.03, 5.04, "guard");
        } else line.panel(x - 1.25, x + 1.25, 4.27, 5.65, "whiteWindow", 0.031, tint);
        line.panel(x - 0.64, x + 0.64, 0.15, 0.74, "smallWindow", 0.037);
      }
    }
  }
}

export function highFive(main) {
  const start = [1848.1, -743.6], end = [1835.2, -702.7];
  const f = main.face(start, end);
  const rear = main.face(f.point(f.length, -9.24), f.point(0, -9.24));
  const half = f.length / 2;
  for (const [x, high] of [[0, 5.64], [half, 6.24]]) {
    for (const [line, l] of [[f, x], [rear, half - x]]) {
      line.bays(l, l + half, -0.035, high, 6, 2, "buff");
      line.panel(l, l + half, high - 0.54, high, "shingles", 0.043);
      line.stop(l, l + half);
      for (let i = 0; i < 4; i++) {
        const a = l + i * half / 4 + 1.1;
        line.panel(a, a + 2.92, 0.04, 2.53, "bayDoor", 0.027);
        if (line === f) {
          const depth = i === 0 || i === 3 ? 0.31 : 0.81;
          line.box(a, a + 2.92, 2.54, high - 0.53, 0.012, depth, "bay", "buff");
          line.deck(a - 0.12, a + 3.14, 0, 1.42, apron, "paving");
        } else line.panel(a, a + 2.9, high - 2.21, high - 0.98, "whiteWindow", 0.021, shades[i]);
      }
    }
    f.deck(x, x + half, -9.24, 0, high, "roof");
  }
  main.wall(f.point(0, -9.24), start, -0.035, 5.64, "buff");
  main.wall(f.point(half, -9.24), f.point(half), 5.64, 6.24, "buff");
  main.wall(end, f.point(f.length, -9.24), -0.035, 6.24, "buff");
  for (const x of [0, f.length]) main.collision(f.point(x), f.point(x, -9.24));
}
