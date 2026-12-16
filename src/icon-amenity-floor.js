import { iconFrame } from "./icon-grade.js";
import { axes } from "./plan.js";

export const amenityLevel = 23.396;
export const terraces = [
  { tower: "north", wall: -41.587, door: -26.248, rail: -41.621, jamb: -26.252, side: 1 },
  { tower: "south", wall: 40.377, door: 25.085, rail: 40.352, jamb: 25.085, side: -1 },
];
export const passage = 17.82;

// Centre of the six court bays. The hoop faces Phillip, opposite the lift lobbies.
export const center = -10.9828, depth = 15.93;
export function amenityFrame() {
  return axes(...iconFrame.point(center, depth), iconFrame.angle + Math.PI);
}

export const studio = {
  left: -23.802, right: -6.06, front: 3.102, back: 9.28, rise: 3.436,
  landing: -15.49, top: -13.36, start: -7.36, edge: 1.514, steps: 20,
};

export function amenityLift(tower) {
  const { wall, side } = terraces[tower === "south" ? 1 : 0];
  return [
    ...iconFrame.point(wall + side * 1.79, passage),
    iconFrame.angle - side * Math.PI / 2,
  ];
}

export function amenityHeight(x, z, y) {
  if (!(y > 22.4 && y < 31) || x < 608 || x > 638 || z < -365 || z > -279) return;
  const [u, v] = iconFrame.local(x, z);
  if (u < -26.248 || u > 25.085) {
    if (u < -41.621 || u > 40.377 || v < 16.707 || v > 27.608) return;
    const { rail, jamb, side } = terraces[u < 0 ? 0 : 1];
    const paved = v >= 19.002 && v <= 25.321 &&
      side * (u - rail) >= 1.143 && side * (jamb - u) >= 1.143;
    return amenityLevel + (paved ? 0.034 : 0);
  }
  if (v < 6.464 || v > 24.918) return;
  const a = center - u, d = depth - v, s = studio;
  if (a >= s.left && a <= s.right && d >= s.edge && d <= s.back) {
    if (d >= s.front) return amenityLevel + (y > amenityLevel + 2 ? s.rise : 0);
    if (a >= s.landing && a < s.start) {
      const run = Math.min(1, (s.start - a) / (s.start - s.top));
      return amenityLevel + Math.ceil(run * s.steps) * s.rise / s.steps;
    }
  }
  return amenityLevel;
}

export function amenitiesAt(x, z, y) {
  return amenityHeight(x, z, y) !== undefined;
}
