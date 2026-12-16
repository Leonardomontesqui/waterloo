import { floorSurvey } from "./uptown-survey.js";
import { survey, paving } from "./uptown-dupont.js";
import { axes, onPlan } from "./plan.js";
import {
  circulation,
  stacks,
  civicBlock,
  knoxFloor,
} from "./uptown-library-plan.js";

const library = axes(1112.47, 1193.411, 0.12336);
const knox = axes(1046.52, 1319.678, 0.0629);
const lobby = 0.16;
const landing = 3.82;
const collection = 4.544;

let pavement;
function precinct(x, z) {
  if (x < 997 || x > 1296 || z < 1140 || z > 1353) return;
  pavement ??= floorSurvey(
    survey.map(([a, b, y]) => [1000 + a / 200, 1140 + b / 200, y / 1000]),
    paving,
  );
  // Independently rounded junctions can leave a slit less than one
  // survey cell wide, exposing the ground several metres below the walk.
  const cell = 0.005;
  return (
    pavement(x, z) ??
    pavement(x - cell, z) ??
    pavement(x + cell, z) ??
    pavement(x, z - cell) ??
    pavement(x, z + cell) ??
    (z >= 1240 && onPlan(x, z, civicBlock) ? lobby : undefined)
  );
}

export function libraryLevel(x, z, height) {
  if (x >= 1110 && x <= 1185 && z >= 1184 && z <= 1229) {
    const [u, v] = library.local(x, z);
    // A short flight from Albert Street is already above the lower lobby.
    if (u >= 62.77 && u <= 66.34 && v > 5.71 && v < 10.83)
      return landing + (collection - landing) * Math.max(0, (64.29 - u) / 1.52);
    // Allow for the 5 mm survey grid on either side of each threshold.
    if (Math.abs(u - 50.53) < 1.04 && Math.abs(v - 36.45) < 0.17) return lobby;
    if (Math.abs(u - 26.716) < 1.04 && Math.abs(v - 19.257) < 0.17)
      return lobby;
    if (onPlan(u, v, stacks)) {
      // Two open flights and a level landing between the light wells.
      if (v > 13.208 && v < 15.699 && u >= 30.674 && u <= 39.785) {
        const climb = Math.min(3.888, u - 30.674) + Math.max(0, u - 35.897);
        return lobby + (collection - lobby) * (climb / 7.776);
      }
      if (height > 2.88) return collection;
      if (onPlan(u, v, circulation)) return lobby;
    }
  }
  if (x > 1044 && x < 1074 && z > 1306 && z < 1321) {
    // Five ash treads between the front cross aisle and Knox's chancel.
    const [u, v] = knox.local(x, z);
    if (u >= 0.185 && u <= 24.619 && v > -9.514 && v < 0.67)
      return lobby + 0.838 * Math.min(1, (v + 9.514) / 1.705);
  }
  return precinct(x, z);
}

export function libraryName(x, z) {
  if (x >= 1041 && x <= 1081 && z >= 1265 && z <= 1322) {
    const [u, v] = knox.local(x, z);
    if (onPlan(u, v, knoxFloor)) return "Knox Presbyterian Church";
  }
  if (x < 1110 || x > 1185 || z < 1184 || z > 1229) return;
  const [u, v] = library.local(x, z);
  if (onPlan(u, v, stacks)) return "Waterloo Public Library · Main Library";
}
