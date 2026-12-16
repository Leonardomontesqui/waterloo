import { axes, onPlan } from "./plan.js";

export const gallery = axes(980, 1240, 1.0597);
export const galleryY = -3.716;

export const galleryDoors = [
  [-7.28, 16.08, 0xad5830],
  [-7.28, 13.22, 0xa3774e],
].map(([u, v, finish]) => ({
  ...gallery.door("CCGG", u, v, 0, 2.03, galleryY),
  kind: "shop",
  head: 2.37,
  finish,
}));

// The gallery sits on the transition from Silver Lake to the elevated
// city tiles. Form one level plinth without changing the rail embankment.
export function galleryGround(x, z, y) {
  if (x < 933 || x > 1036 || z < 1196 || z > 1300) return y;
  const [u, v] = gallery.local(x, z);
  if (u + v * 0.282 < -33.4) return y;
  const outside = Math.max(-u - 33, u - 34, -v - 11.5, v - 28);
  if (outside >= 10) return y;
  if (u < -27 && v > 12 && v < 29) {
    const d = Math.min(0, u + 26);
    return Math.min(y, galleryY - 1.36 - 0.32 * d);
  }
  const bank = Math.min(0, u + 20) * 0.055;
  const steps = Math.max(0, Math.min(1, (v - 18) / 5));
  const target = galleryY - 0.154 + bank - 0.85 * steps;
  return target + (y - target) * Math.max(0, outside * 0.1);
}

// Caroline Street faces the long shop windows. The pointed north bay
// contains the tower gallery and the inset on the west is an open court.
const towerPlan = [
  [22.84, -1.74],
  [26.19, 1.32],
  [32.12, 7.27],
  [32.12, 8.5],
  [25.57, 8.5],
  [25.57, 7.88],
  [24.9, 7.88],
];

function inside(u, v) {
  return (
    (u >= -28.05 && u <= 26.19 && v >= -8.67 && v <= 4.08) ||
    (u >= 6.126 && u <= 26.19 && v >= -9.55 && v < -8.67) ||
    (u >= -25.02 && u <= 18.14 && v >= 4.08 && v <= 5.77) ||
    (u >= -20.59 && u <= 19.22 && v >= 5.77 && v <= 13.9) ||
    (u >= -19.77 && u <= 15.28 && v >= 13.9 && v <= 16.08) ||
    (u > 22.8 && onPlan(u, v, towerPlan))
  );
}

export function galleryLevel(x, z) {
  if (x < 955 || x > 1015 || z < 1210 || z > 1291) return;
  const [u, v] = gallery.local(x, z);
  if (inside(u, v)) return galleryY;
  if (u >= -24.2 && u <= 22.45 && v >= 13.61 && v <= 23.64)
    return galleryY - 0.022;
  if (u >= 19.04 && u <= 28.92 && v >= 8.45 && v <= 18.73)
    return galleryY - 0.022;
  if (u > -12.61 && u < 21.47 && v > 23.64 && v <= 25.39)
    return galleryY - 0.022 - 0.154 * Math.ceil((v - 23.64) / 0.35);
  if (u >= -40.42 && u < -24.2 && v >= 18.65 && v <= 22.581) {
    const start = -40.032009 - (v - 20.615485) * 0.191694;
    if (u < start) return;
    if (u < -38) {
      const y = -0.151 + (v - 20.615485) * 0.027474;
      return y + ((-0.273 - y) * (u - start)) / (-38 - start);
    }
    const t = u + 38;
    const n = Math.min(2, Math.floor(t / 4.6));
    const i = Math.min(7, Math.floor((t - n * 4.6) / 0.39));
    return -0.273 - (n * 7 + i) * 0.165;
  }
}

export function galleryName(x, z) {
  if (x < 955 || x > 1015 || z < 1210 || z > 1291) return;
  const [u, v] = gallery.local(x, z);
  if (!inside(u, v)) return;
  if (v > 13.9 || (v > 13.22 && u > -10.04 && u < -4.18))
    return "Canadian Clay & Glass Gallery";
  if (v > 5.77) return u < -8.3 ? "Gordon Barnes Gallery" : "Gallery Shop";
  if ((u - 3.01) ** 2 + (v - 1.67) ** 2 < 10.7)
    return "Donald & Pamela Bierstock Round Gallery";
  if (u > 22.8 && onPlan(u, v, towerPlan)) return "Tower Gallery";
  return u < -6.55
    ? "Dr. Douglas Wright Education Gallery"
    : "Keith & Winifred Shantz Gallery";
}

export function galleryCeiling(x, z) {
  if (x < 955 || x > 1015 || z < 1210 || z > 1291) return;
  const [u, v] = gallery.local(x, z);
  if (u > -20.5 && u < 16.6 && v > 16.2 && v < 20.1) return galleryY + 3.57;
  if (!inside(u, v)) return;
  if (v > 12.93 || (v > 3.61 && v < 5.97 && u > -4.98 && u < -2.19))
    return galleryY + 2.21;
  if (v > 5.57) return galleryY + 2.917;
  if ((u - 3.01) ** 2 + (v - 1.67) ** 2 < 13.3) return galleryY + 2.48;
}

const benches = [
  [-16.902, 2.945, -1],
  [10.613, 2.917, -1],
  [17.526, 2.925, -1],
  [16.762, 18.023, 1],
];

export function gallerySeatNear(x, z, y) {
  if (
    x < 962 ||
    x > 1007 ||
    z < 1218 ||
    z > 1260 ||
    Math.abs(y - galleryY) > 0.13
  )
    return;
  const [u, v] = gallery.local(x, z);
  for (let i = 0; i < benches.length; i++) {
    const [a, b, sign] = benches[i];
    const front = (v - b) * sign;
    if (front < 0.52 || front > 1.15 || Math.abs(u - a) > 1.04) continue;
    const seat = Math.round((u - a) / 0.691);
    const [sx, sz] = gallery.point(a + seat * 0.691, b);
    return {
      id: "CCGG/" + i + "/" + (seat + 1),
      x: sx,
      z: sz,
      y: galleryY + 0.457,
      angle: gallery.angle + (sign < 0 ? Math.PI : 0),
      approach: [x, z, y],
    };
  }
}
