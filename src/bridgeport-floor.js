import { axes, onPlan } from "./plan.js";
import { apron, bridgeport } from "./bridgeport-lot.js";

export const marketFloor = 0.084;

function market(building, u, v, angle, plan) {
  const door = {
    ...bridgeport.door(building, u, v, angle, 2.68, marketFloor),
    kind: "slide",
    vestibule: 2.84,
  };
  return { door, plan, frame: axes(u, v, angle) };
}

export const markets = [
  market("WMT", 59, -9.5, 0, [
    [56, -9.5], [62, -9.5], [62, -15.4], [96.2, -15.4],
    [96.2, -82.5], [-18.8, -82.5], [-18.8, -15.4], [56, -15.4],
  ]),
  market("SBY", 151.4, -18.4, Math.PI / 4, [
    [142.4, -9.4], [160.4, -27.4], [157.5, -31.7], [157.5, -77.9],
    [101.4, -77.9], [101.4, -15.5], [107, -15.5], [107, -9.4],
  ]),
];

export const bridgeportDoors = markets.map(({ door }) => door);

export function marketPlace(index, name, aliases) {
  const { door: { building: id, x, z, angle }, frame } = markets[index];
  return {
    id, name, x, z, angle, aliases, interior: name,
    walkIn: bridgeport.point(...frame.point(0, -4.7)),
    walkHeight: marketFloor,
  };
}

export function bridgeportAt(x, z) {
  if (x < 1890 || x > 2090 || z < 1020 || z > 1150) return;
  const [u, v] = bridgeport.local(x, z);
  return markets.find((m) => onPlan(u, v, m.plan))?.door.building;
}

// Street layer heights at the two crossings and the shared shop walk.
const forecourt = [
  [1.3, 3.72], [95, 3.72], [100.7, -2.1], [105.4, -2.1],
  [142.6, -4.9], [164, -25.8], [172.1, -17.7], [144.3, 11.8], [1.3, 11.8],
];
export function bridgeportGrade(x, z) {
  if (x > 2175 || z > 1170) return;
  const [u, v] = bridgeport.local(x, z);
  if (markets.some((m) => onPlan(u, v, m.plan))) return marketFloor;
  if (onPlan(u, v, apron)) return 0.019;
  if (onPlan(u, v, forecourt)) return 0.022;
}

export function marketFurniture(add) {
  function bank(id, kind, count, u, v, w, d, pitch) {
    for (let i = 0; i < count; ++i)
      add(id, kind, i, u + i * pitch, v, w, d);
  }
  // Leave through aisles on each side of the entrance and across the
  // middle of each store. All the register lanes open into a cross aisle.
  bank("WMT", "register", 6, 31, -22, 1.24, 4.15, 4.23);
  bank("WMT", "register", 4, 65.3, -22, 1.24, 4.15, 4.23);
  for (const v of [-35.9, -54.6, -71.2]) {
    bank("WMT", "aisle", 6, -12.6, v, 1.34, 11.7, 4.38);
    bank("WMT", "aisle", 9, 18.3, v, 1.34, 11.7, 4.17);
    bank("WMT", "aisle", 7, 63.1, v, 1.34, 11.7, 4.51);
  }
  for (const v of [-19.9, -25]) bank("WMT", "produce", 4, -12.6, v, 3.86, 2.3, 6.55);
  bank("WMT", "promotion", 3, 15.4, -21.4, 2.72, 3.44, 4.36);
  bank("WMT", "promotion", 2, 85.3, -21.4, 2.72, 3.44, 4.36);
  bank("SBY", "register", 5, 116.6, -20.8, 1.24, 4.15, 4.08);
  for (const v of [-38.7, -58.6]) {
    bank("SBY", "aisle", 6, 106.1, v, 1.34, 13.6, 3.76);
    bank("SBY", "aisle", 5, 136.5, v, 1.34, 13.6, 3.76);
  }
  bank("SBY", "produce", 3, 136.7, -26.82, 3.1, 2.6, 4.92);
  bank("SBY", "produce", 2, 104.8, -21.61, 3.1, 3.45, 4.92);
  bank("SBY", "promotion", 4, 109, -71, 3.6, 2.2, 9.4);
}
