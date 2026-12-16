import { balcony } from "./king-south-kit.js";

const shades = [0xe5e7e8, 0xf5f4ef, 0xcbd5db, 0xffffff, 0xdde0dd];
const trim = 0x302f32;

export function windows(face, centers, levels, width, height, skin = "paired1", d = 0.043) {
  for (let i = 0; i < centers.length; i++) {
    const a = centers[i] - width / 2;
    for (let j = 0; j < levels.length; j++) {
      const y = levels[j];
      face.panel(a, a + width, y, y + height, skin, d, shades[(i * 2 + j) % shades.length]);
    }
  }
}

export function entrance(f, u, number, door = "door0", w = 1.08) {
  f.box(u - w / 2, u + w / 2, 0.025, 2.12, 0, 0.073, door, trim);
  if (number) f.panel(u + w / 2 + 0.08, u + w / 2 + 0.46, 1.48, 1.67, "n" + number, 0.042);
}

export function macgregor({ mesh, sides, rect, pitch, block }) {
  const ring = rect(0, 0, 27.97, 14.46);
  sides(ring, -0.1, 0.58, "stone", 0x948b7c, true);
  const faces = sides(ring, 0.58, 9.84, "brick", 0xb6a096, false, 5.2);
  pitch(0, 0, 27.97, 14.46, 9.84, 11.23, 14.22, 0x90969b, 0xaaa49d);
  for (const i of [0, 2]) {
    const f = faces[i];
    const left = [1.91, 5.03, 8.77, 11.64];
    const levels = [0.77, 3.91, 7.01];
    windows(f, left, levels, 1.89, 1.8, "postwar");
    windows(f, left.map(x => f.length - x), levels, 1.89, 1.8, "paired0");
    f.box(12.95, 15.02, 0.04, 9.82, 0, 0.23, "metal", trim);
    f.panel(13.04, 14.96, 0.02, 2.34, "double", 0.266);
    f.box(12.55, 15.46, 2.42, 2.73, 0.19, 1.69, "alum", 0xdbdad3);
    f.panel(13.69, 14.28, 2.45, 2.71, "n151", 1.717);
    windows(f, [13.98], [3, 6.22], 1.65, 2.66, "glazed", 0.267);
    for (const u of [5.03, 22.94]) {
      for (const h of [3.53, 6.6]) balcony(mesh, f, u - 1.79, u + 1.79, h, 1.23);
    }
  }
  for (const i of [1, 3]) {
    windows(faces[i], [2.92, 11.54], [0.8, 3.85, 6.94], 1.8, 1.71, "paired1");
    windows(faces[i], [5.3, 9.16], [0.87, 3.97, 7.07], 1.05, 1.42, "sash0");
  }
  block(19.12, 5.14, 19.9, 6.08, 10.25, 11.87, "buff", 0xa69387, "metal");
}

function darkBalcony(mesh, f, u, y) {
  const a = u - 1.44, b = u + 1.44;
  f.box(a, b, y - 0.16, y, 0, 1.26, trim);
  f.panel(a, b, y, y + 1.03, "balustrade", 1.231);
  mesh.wall(f.point(a), f.point(a, 1.231), y, y + 1.03, "balustrade");
  mesh.wall(f.point(b, 1.231), f.point(b), y, y + 1.03, "balustrade");
}

export function walkup({ mesh, rect, block, sides }, id) {
  const w = id === 1 ? 26.32 : 26.69, b = id === 1 ? 11.6 : 11.8;
  const ring = rect(0, 0, w, b), m = w / 2;
  const faces = sides(ring, -0.08, 7.16, "ivory", null, true, 5);
  block(-0.09, -0.09, w + 0.09, b + 0.09, 7.16, 7.31, trim);
  for (const i of [0, 2]) {
    const f = faces[i];
    for (const s of [-1, 1]) {
      for (const [d, width] of [[2.47, 1.38], [7.94, 1.1], [10.75, 1.66]]) {
        const c = m + s * d, a = c - width / 2;
        f.bays(a, a + width, 0.01, 7.13, 1, 3, "lap", 0.041);
        for (const y of [0.24, 2.9, 5.56]) {
          f.box(a - 0.033, a + width + 0.033, y, y + 1.085, 0.03, 0.09, trim);
          f.panel(a + 0.053, a + width - 0.053, y + 0.063, y + 1, "glazed", 0.122, 0xa8b1c2);
        }
      }
      const u = m + s * 5.26;
      f.bays(u - 1.39, u + 1.39, 0.014, 7.14, 1, 3, "lap", 0.049, 0xb7b7b2);
      f.panel(u - 0.95, u + 0.95, 0.205, 1.38, "glazed", 0.097, 0x969aa1);
      for (const y of [1.89, 4.59]) {
        f.panel(u - 0.84, u + 0.84, y + 0.018, y + 2.01, "glazed", 0.093);
        f.panel(u - 0.87, u + 0.87, y + 2.04, y + 2.15, trim, 0.1);
        darkBalcony(mesh, f, u, y);
      }
      f.box(u - 1.46, u + 1.46, 6.99, 7.12, 0, 1.31, trim);
    }
    f.bays(m - 1.02, m + 1.02, 0, 7.14, 1, 3, "lap", 0.05, 0xc1c2c3);
    f.box(m - 1, m + 1, 0.025, 2.34, 0.05, 0.105, "double", trim);
    f.box(m - 1.12, m + 1.12, 2.39, 2.71, 0.048, 1.24, trim);
    f.panel(m - 0.29, m + 0.29, 2.405, 2.695, id === 1 ? "n161" : "n159", 1.279);
    f.panel(m - 0.96, m + 0.96, 4.19, 5.31, "glazed", 0.102);
    f.panel(m - 0.95, m + 0.95, 5.36, 6.89, "silverOffice", 0.094, 0x959ba4);
  }
  for (const i of [1, 3]) {
    const f = faces[i];
    for (const x of [2.44, b - 2.44]) {
      f.bays(x - 1.1, x + 1.1, 0.03, 7.15, 1, 3, "lap", 0.038);
      windows(f, [x], [0.25, 2.89, 5.51], 2.13, 1.06, "glazed", 0.087);
    }
  }
  block(13.48, 7.44, 14.76, 8.88, 7.31, 7.64, "vent", 0xa9a9a3, "metal");
}

export function mayfield({ mesh, rect, sides, pitch }, id) {
  const west = id === 3;
  const w = west ? 33.65 : 19.84, b = west ? 9.8 : 9.89;
  const eaves = west ? 5.55 : 5.2, ring = rect(0, 0, w, b);
  sides(ring, -0.12, 0.42, "stone", 0xada391, true);
  const fs = sides(ring, 0.42, eaves, west ? "buff" : "brick", west ? 0xb79a8a : 0xa39c95, false, 4.7);
  pitch(0, 0, w, b, eaves, west ? 7.38 : 7.03, west ? 17.09 : 5.16,
    west ? 0x929ba6 : 0xc7c5bb, west && 0xc4b8ad);
  for (const i of [1, 3]) {
    const f = fs[i];
    windows(f, [1.83, 7.76], [0.9, 3.45], 1.49, 1.2);
    if (west && i === 3) {
      entrance(f, 4.96, 239, "entry", 1.46);
      f.box(3.76, 6.17, 2.28, 2.52, 0, 1.1, "metal");
      f.panel(4.37, 5.55, 2.84, 4.57, "paired0", 0.052);
    }
  }
  for (const i of [0, 2]) {
    const f = fs[i], m = w / 2;
    const positions = west ? [1.93, 5.73, 9.93, 14.17] : [2.37, 6.53];
    for (const d of [1, -1]) {
      windows(f, positions.map(x => d > 0 ? x : w - x), [0.97, 3.52],
        west ? 2.14 : 2.46, 1.29, i === 2 ? "paired0" : "paired1");
      if (!west && i === 0) balcony(mesh, f, m + 7.21 * d - 1.66, m + 7.21 * d + 1.66, 2.71, 1.25);
    }
    if (!west || i === 2) {
      entrance(f, m, west ? 0 : 240, "door1");
      f.panel(m - 0.69, m + 0.69, 2.83, 4.66, "glazed", 0.054);
      f.box(m - 0.91, m + 0.91, 2.29, 2.46, 0, 0.78, 0x504335);
    }
  }
}
