import { layers as tutorWalls } from "./tutor-walls.js";
import * as mkv from "./mkv-plan.js";
import * as commons from "./v1-plan.js";
import * as rev from "./rev-plan.js";
import * as north from "./revnorth-plan.js";
import * as south from "./revsouth-plan.js";
import { flight } from "./levels.js";
import { axes, onPlan } from "./plan.js";
import { planWalls, stairHeight } from "./plan-walk.js";
import { roomSeats } from "./room-seats.js";

// V1 was drawn in campus metres. All three REV exports use the same rotated
// survey frame, even though their mesh origins differ for distance streaming.
export const revFrame = axes(-776, -271, (14.6 * Math.PI) / 180);

function centre(building, name, frame, plan, wings, bounds) {
  const [west, north, east, south] = bounds;
  const { entries, climbs, landings, rooms, chairs } = plan;
  const decks = (plan.decks ?? []).map(([y, ...poly]) => [y, poly]);
  const stairs = climbs.map(([a, b, w, n]) => flight(a, b, w, n));
  const seat = roomSeats(building, rooms, chairs);
  const covers = (x, z) => x >= west && x <= east && z >= north && z <= south;
  const reveal = building === "REV" ? 0.006 : 0;
  const doors = entries.map(([key, u, v, y, angle, width]) => ({
    ...frame.door(
      building,
      u - reveal * Math.sin(angle),
      v - reveal * Math.cos(angle),
      angle,
      width,
      y,
    ),
    hardware: 0xb3b1a4,
    kind: "aluminium",
    head: key.startsWith("Creek walk") ? 2.542 : 2.581,
    clear: width - 0.132,
    name: building + " · " + key,
  }));
  function level(x, z, height) {
    if (!covers(x, z)) return;
    const [u, v] = frame.local(x, z);
    const stair = stairHeight(stairs, landings, u, v, height, 0.69);
    if (stair !== undefined) return stair;
    // The paved roof above the common rooms also connects to the high lawn.
    for (const [y, points] of decks)
      if (Math.abs(y - height) < 0.82 && onPlan(u, v, points)) return y;
  }
  function location(x, z, y) {
    if (!covers(x, z)) return;
    const [u, v] = frame.local(x, z);
    for (const [label, a, b, h, c, d] of rooms)
      if (u > a && v > b && u < c && v < d && Math.abs(y - h) < 1.02)
        return building + " · " + label;
    const floor = entries[0][3];
    if (Math.abs(y - floor) < 1.02 && level(x, z, floor) === floor)
      return name + " · Community centre";
  }
  function furnish(b) {
    for (const section of [plan, ...wings]) {
      planWalls(b.walls, section.layers, frame.point);
      for (const [u, y, v, w, h, a, ...art] of section.labels) {
        const [x, z] = frame.point(u, v);
        b.sign(x, y, z, w, h, a + frame.angle, ...art);
      }
    }
  }
  function seatNear(x, z, h) {
    if (!covers(x, z)) return;
    const [u, v] = frame.local(x, z);
    const spot = seat(u, v, h);
    if (!spot) return;
    [spot.x, spot.z] = frame.point(spot.x, spot.z);
    spot.angle += frame.angle;
    spot.approach = [x, z, h];
    return spot;
  }
  return { doors, level, location, furnish, seatNear };
}

const one = centre(
  "V1",
  "Village 1",
  axes(0, 0, 0),
  commons,
  [],
  [-452, -307, -359, -217],
);
const eydt = centre(
  "REV",
  "Ron Eydt Village",
  revFrame,
  rev,
  [north, south],
  [-816, -340, -734, -202],
);
export const kingFrame = axes(-600, -316, (-20.774 * Math.PI) / 180);
const king = centre(
  "MKV",
  "Mackenzie King Village",
  kingFrame,
  mkv,
  [],
  [-661, -344, -552, -292],
);
const residence = (x) => (x < -710 ? eydt : x < -510 ? king : one);
export const villageDoors = [...one.doors, ...eydt.doors, ...king.doors];
export const villageLevel = (x, z, h) => residence(x).level(x, z, h);
export const villageSeatNear = (x, z, h) => residence(x).seatNear(x, z, h);
export const villageLocation = (x, z, h) => residence(x).location(x, z, h);
export function communitySpaces(b) {
  planWalls(b.walls, tutorWalls);
  king.furnish(b);
  one.furnish(b);
  eydt.furnish(b);
}
