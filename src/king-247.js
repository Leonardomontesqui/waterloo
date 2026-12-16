import { axes, onPlan } from "./plan.js";

export const king247 = axes(1598, 143, 0);
const floor = 0.177;

// The corner cuts 3 m north for every 4 m east. The door normal also
// sets the direction of the map approach and the walk-in point.
export const king247Doors = [{
  ...king247.door("K247", 25.84, 6.765, Math.atan2(3, 4), 2.044, floor),
  hardware: 0x453732,
}];

const shop = [
  [17.884, 9.24], [22.54, 9.24], [29.14, 4.29], [31.875, -4.623],
  [28.118, -5.351], [17.884, -5.42],
];
const forecourt = [
  [-36.463, 4.947], [-32.39, -9.171], [30.127, -7.571], [37.66, -5.169],
  [33.712, 6.824], [29.64, 14.378], [22.88, 17.032], [-32.444, 16.552],
  [-36.79, 11.543],
];
const lane = [
  [-38.233, 5.249], [-30.741, -27.644], [37.29, -6.621], [36.641, -3.463],
  [31.277, -1.493], [18.381, -7.014], [15.214, -2.597], [-27.754, -16.464],
  [-34.6, 6.384],
];

function site(x, z) {
  if (x < 1559 || x > 1636 || z < 115 || z > 161) return;
  return king247.local(x, z);
}

export function king247Level(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (onPlan(u, v, shop)) return floor;
  if (onPlan(u, v, forecourt)) return 0.144;
  if (onPlan(u, v, lane)) return 0.061;
}

export function king247Name(x, z) {
  const p = site(x, z);
  return p && onPlan(...p, shop) ? "Jersey Mike’s Subs · 247 King Street North" : "";
}
