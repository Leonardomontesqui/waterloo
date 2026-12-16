import { wayID } from "./city-plan.js";

// Only the running lines and the gauntlet at Research. Retain the yard
// ladder, the sidings at the shops and the freight line north of the road.
const replaced = new Set([
  585350687, 1238209151, 383091315, 2170159635, 1293428055, 2701660771,
  2426294959, 1637119047, 1140199659, 3272481311, 4187452319, 1880477843,
  4053381743, 3047547291, 2367342595, 829912871, 2838491131, 3293608011,
  1497744415, 4064818135, 3814023955, 2044803943, 434483127, 3331216811,
  3211932859, 183287147, 2763944971, 759142715, 64926939, 3569863655,
  3304654011,
]);

export function northTrackRibbon(row) {
  return replaced.has(wayID(row));
}
