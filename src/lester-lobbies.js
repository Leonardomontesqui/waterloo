import { lesterRooms, lesterSteps } from "./lester-parcels.js";
import { axes } from "./plan.js";
import { eastGrade } from "./east-grade.js";

// Shop and lobby thresholds in LesterCourt.blend. The first axis follows
// Lester south and the second points out to the sidewalk. Each apron has
// a different rise since the street falls over five metres here.
// prettier-ignore
const entries=[
 ["U Style · 246 Lester",827.2294,96.0213,7.134,5.896,3.059,1.979,6.32,4.31,1.811],
 ["250 Lester Street",828.1318,62.0958,8.58,6.021,3.097,2.008,6.016,5.044,1.636],
 ["Razor King Barbershop",824.958,4.9809,11.137,12.691,4.073,1.79,7.758,4.862,1.669],
 ["The LINQ",825.4986,20.5595,10.624,5.176,2.318,1.958,7.401,5.368,1.722],
];

export const lesterLandings = lesterSteps.map(
  ([x, z, a, w, length, y, steps, run]) => ({
    frame: axes(x, z, a),
    x,
    z,
    reach: Math.hypot(w / 2, length + (steps ? run / (2 * steps) : 0)),
    apron: axes(x, z, a + Math.PI),
    r: w / 2,
    length,
    y,
    steps,
    tread: steps ? run / steps : 0,
  }),
);

export const lesterLobbies = [...entries, ...lesterRooms].map(
  ([
    name,
    x,
    z,
    y,
    w,
    u,
    width,
    d,
    length,
    r,
    angle = -1.536106,
    steps = 0,
  ]) => {
    const frame = axes(x, z, angle);
    const door = {
      ...frame.door(name, u, 0, 0, width, y),
      kind: "shop",
      head: 2.207,
      single: width < 1.5,
      finish: 0x74787a,
    };
    const apron = axes(door.x, door.z, frame.angle + Math.PI);
    const footprint = [
      [0, 0],
      [0, -d],
      [w, -d],
      [w, 0],
    ].map((pair) => frame.point(...pair));
    return {
      frame,
      door,
      apron,
      footprint,
      r,
      length,
      w,
      d,
      u,
      y,
      name,
      steps,
      x,
      z,
      reach: Math.hypot(w, Math.max(length, d)),
    };
  },
);
export function lesterInterior(x, z, level = false) {
  if (x < 776 || x > 866 || z < -437 || z > 135) return;
  if (level) {
    for (const p of lesterLandings) {
      if (Math.abs(p.z - z) > p.reach || Math.abs(p.x - x) > p.reach) continue;
      const [u, v] = p.frame.local(x, z);
      if (v < 0 || v > p.length + p.tread / 2 || Math.abs(u) > p.r) continue;
      if (!p.steps) {
        const toe = eastGrade(...p.frame.point(u, p.length)) + 0.053;
        return p.y + ((toe - p.y) * v) / p.length;
      }
      // The cast treads are level across the sloping walk. Pass through
      // each tread centre, blending the first riser into the approach.
      const climbed = (p.length - v) / p.tread + 0.5;
      if (climbed >= p.steps) return p.y;
      const toe = eastGrade(...p.frame.point(0, p.length)) + 0.055;
      const rise = (p.y - toe) / p.steps;
      if (climbed >= 1) return toe + climbed * rise;
      const walk = eastGrade(x, z);
      return walk + (toe + rise - walk) * climbed;
    }
  }
  if (x < 783 || x > 839 || z < -305 || z > 103) return;
  for (const room of lesterLobbies) {
    if (Math.abs(room.z - z) > room.reach || Math.abs(room.x - x) > room.reach)
      continue;
    const [u, v] = room.frame.local(x, z);
    if (u < 0 || u > room.w || v < -room.d) continue;
    if (v <= 0) return level ? room.y : room.name;
    if (!level || v > room.length || Math.abs(u - room.u) > room.r) continue;
    const toe = eastGrade(...room.frame.point(u, room.length)) + 0.053;
    return room.y + ((toe - room.y) * v) / room.length;
  }
}
