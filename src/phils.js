import { axes } from "./plan.js";

export const phils = axes(1660, 297, -0.1449);
const entry = 0.108, floor = -3.435;
export const philsDoor = {
  ...phils.door("PHIL", -35.557, -5.194, -Math.PI / 2, 2.234, entry),
  hardware: 0x4a4a4a,
};

// The basement, shop landings and the bank back up to the parking aisle.
export const philsCut = [
  [-32.66, -7.065], [-32.66, 6.1], [-7.6, 6.1], [-7.6, 12.622],
  [39.064, 12.622], [39.064, 6.096], [34.693, 6.096], [34.693, -7.065],
].map(([u, v]) => phils.point(u, v));

const flights = [-1.606, 4.988, 12.238];
function shopWalk(u) {
  let y = 0.334;
  for (const start of flights) {
    if (u >= start) y -= Math.min(4, 1 + Math.floor((u - start) / 0.279)) * 0.165;
  }
  if (u >= 35.746) y += Math.min(10, 1 + Math.floor((u - 35.746) / 0.28)) * 0.17;
  return y;
}

// The parking lane stays level. Interpolate on the two actual triangles
// of each panel, including the diagonal at the end of each stair flight.
const bank = [
  [-32.68, 0.334], [-7.616, 0.334], [-1.606, 0.334], [-0.769, -0.326],
  [4.988, -0.326], [5.825, -0.986], [12.238, -0.986], [13.075, -1.646],
  [35.746, -1.646], [38.266, 0.054], [39.122, 0.054],
];

function parking(u, v) {
  const t = (v - 8.716) / 3.95;
  for (let i = 1; i < bank.length; i++) {
    const [b, q] = bank[i];
    if (u > b) continue;
    const [a, p] = bank[i - 1];
    const s = Math.max(0, (u - a) / (b - a));
    return p + (0.054 - p) * t + Math.max(0, s - t) * (q - p);
  }
}

function deck(u, v, a, b, c, d) {
  const edge = Math.max(a - u, u - b, c - v, v - d);
  if (edge <= 0) return floor + 0.351;
  if (edge < 0.294) return floor + 0.171;
}

function site(x, z) {
  if (x < 1605 || x > 1702 || z < 279 || z > 316) return;
  return phils.local(x, z);
}

export function philsLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (v >= 6.086 && v <= 12.666 && u >= -32.689 && u <= 39.122)
    return v > 8.716 ? parking(u, v) : shopWalk(u);
  if (u < -32.689 && v >= 6.039 && v <= 8.716 && u > -33.723)
    return u < -33.264 ? 0.116 : 0.223;
  if (v >= -10.13 && v <= 4.113 && u > -51.975 - v * 0.169) {
    if (v <= -7.077 && u < -41.816) return 0.06;
    if (v <= -3.214 && u < -48.269) return 0.059;
    if (v > -3.214 && u < -45.418) return 0.059;
  }
  if (u < -35.557 && u >= -48.269 && v >= -7.077 && v <= -3.214) return 0.074;
  if (u < -32.689 && u >= -45.418 && v > -3.214 && v < 4.113) return 0.068;
  if (v >= -6.713 && v <= -3.659 && u >= -35.557 && u < -25.404) {
    if (u < -32.556) return entry;
    const step = u < -28.404 ? Math.min(10, Math.floor((u + 32.556) / 0.3) + 1)
      : Math.floor((u + 28.404) / 0.3) + 11;
    return entry + ((floor - entry) * step) / 21;
  }
  if (u < -32.689 || u > 12.806 || v < -7.126 || v >= 6.086) return;
  return deck(u, v, -6.644, -1.363, -2.231, 2.202)
    ?? deck(u, v, -18.281, -11.446, 2.795, 5.959)
    ?? floor + 0.008;
}

export function philsName(x, z) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (u >= -48.269 && u < -25.404 && v >= -7.077 && v <= -3.281)
    return "Phil’s Grandson’s Place";
  if (u >= -32.689 && u <= 12.806 && v >= -7.126 && v < 6.086)
    return "Phil’s Grandson’s Place · Dance floor";
  if (u >= -32.689 && u <= 39.122 && v >= 6.086 && v < 8.716)
    return "210–220 King Street North";
  return "";
}
