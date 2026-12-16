import { axes, onPlan } from "./plan.js";
import { cityHallLevel } from "./city-hall.js";

// Street grid in metres. +u runs towards Regina and +v along King to William.
export const king = axes(1230, 1530, -Math.PI / 12);
// The sanctuary faces King. The entrance hall and its paired side
// doors are aligned to the diagonal of William Street West.
export const hallFrame = axes(
  ...king.point(-36.068, 238.039),
  king.angle + (40.353 * Math.PI) / 180,
);
export const sanctuary = axes(
  ...king.point(-41.569, 196.819),
  king.angle + 0.0235,
);
export const churchDoors = [1, -1].map((side) => ({
  ...hallFrame.door(
    "FUW",
    side * 2.014,
    -1.523,
    (side * Math.PI) / 2,
    2.176,
    0.16,
  ),
  kind: "church",
  hardware: 0x372821,
}));
// prettier-ignore
const parish = [
  [-9.09561,189.82215],[-47.5049,189.76113],[-71.1354,198.16345],
  [-112.76528,213.48106],[-112.19604,217.25506],[-110.41343,223.25296],
  [-108.03198,222.46091],[-106.46025,227.18301],[-99.49518,246.93329],
  [-94.93737,258.78136],[-93.11242,268.40494],[-89.83374,274.58287],
  [-84.7901,279.4348],[-82.89481,280.66622],[-81.63121,280.68378],
  [-79.19959,279.65125],[-79.06005,279.98656],[-64.65991,267.82928],
  [-24.25863,233.61483],[-18.01439,228.04905],[-16.6472,229.58141],
  [-13.65095,226.58378],[-11.819,221.73222],[-10.29011,219.93519],
  [-9.72304,218.61514],[-9.27578,198.40421],
];
// prettier-ignore
const churchLot = [
  [-84.8032,252.3734],[-74.998,243.881],[-82.436,227.478],
  [-70.275,216.883],[-69.387,213.888],[-59.7512,210.8783],
  [-64.9046,203.6929],[-65.018,203.3921],[-64.9658,203.0749],
  [-64.7619,202.8264],[-64.4611,202.713],[-64.1439,202.7652],
  [-63.8954,202.9691],[-58.5025,210.4883],[-55.617,209.587],
  [-53.431,203.52],[-52.416,195.128],[-30.996,194.515],
  [-28.772,192.941],[-28.309,190.334],[-47.699,190.496],
  [-78.247,201.564],[-78.5097,200.8768],[-112.7653,213.4811],
  [-112.6436,214.2879],[-105.412,212.111],[-103.267,217.571],
  [-107.843,219.741],[-109.4213,219.6444],[-108.5416,222.6304],
  [-108.032,222.4609],[-106.4603,227.183],[-106.3978,227.3602],
  [-103.693,226.354],[-101.328,226.938],[-99.69,230.105],
  [-98.173,236.139],[-94.572,251.446],[-96.7312,254.1182],
  [-94.9374,258.7814],[-93.1124,268.4049],[-91.6562,271.1489],
  [-88.3209,268.3151],[-81.76,257.498],
];
export const coffeeDoor = {
  ...king.door("PCR", 12.413, 124.956, -Math.PI / 2, 1.276, 0.16),
  kind: "shop",
  single: true,
  head: 2.401,
  finish: 0x22252b,
};
export const bookDoor = {
  ...king.door("WWB", 14.164, 77.323, -Math.PI / 2, 1.238, 0.16),
  kind: "shop",
  single: true,
  hinge: 1,
  head: 2.244,
  finish: 0xb8b6a9,
};
export const pizzaDoors = [
  {
    ...king.door("FAM", -10.7, -93.343, Math.PI / 2, 2.038, 0.16),
    kind: "shop",
    head: 2.265,
    finish: 0xaaa9a1,
  },
  {
    ...king.door("FAM", -16.333, -87.402, 0, 2.038, 0.16),
    kind: "shop",
    head: 2.265,
    finish: 0xaaa9a1,
  },
];
export const seedDoor = {
  ...king.door("OSC", 14.889, -127.5535, -Math.PI / 2, 1.963, 0.16),
  kind: "shop",
  head: 2.284,
  finish: 0xacaca1,
};
export const parkadeDoor = {
  ...king.door("KPK", 17.46, -21.14, -Math.PI / 2, 2.26, 0.16),
  kind: "shop",
  head: 2.3,
  finish: 0x203f65,
};

// Back of curb on King and the return at Willis Way. The same boundary
// excludes the generated city trees where the surveyed tree pits take over.
// prettier-ignore
const banks = [
  [-35.6936,-171.8474],[-19.1672,-170.8301],[-7.6064,-170.081],
  [-5.7298,-169.7137],[-4.1308,-168.6415],[-3.1061,-166.6591],
  [-2.6524,-164.1665],[-2.5158,-147.1663],[-2.8208,-145.1608],
  [-4.6658,-139.1277],[-5.3133,-136.1158],[-5.1508,-103.3137],
  [-4.9024,-101.1177],[-3.9742,-98.9336],[-2.719,-96.3551],
  [-2.3807,-94.1607],[-2.5229,-82.2563],[-5.6833,-81.4595],
  [-10.6833,-81.4695],[-18.6832,-81.8295],[-23.6833,-82.1095],
  [-27.6833,-82.1594],[-32.6833,-82.2995],[-59,-82.7805],[-59,-170.5479],
  [-35.8455,-169.1998],
];
// prettier-ignore
const northLot = [
  [-59,-170.5479],[-35.8455,-169.1998],[-26.667,-168.661],[-26.667,-162.257],
  [-21.598,-162.257],[-21.598,-146.816],[-26.731,-146.816],[-26.731,-145.643],
  [-45.415,-145.643],[-45.415,-127.659],[-49.807,-127.659],[-49.807,-109.231],
  [-46.239,-105.318],[-46.239,-91.808],[-47.996,-90.208],
  [-48.997,-86.421],[-52,-85.1805],[-59,-85.1805],
];
// prettier-ignore
const commercial = [
  [10.0346,-167.8886],[8.7582,-167.6663],[7.6258,-166.6463],[6.9786,-165.3348],
  [6.4836,-163.3259],[6.408,-149.3224],[8.225,-144.3534],[8.5131,-104.3523],
  [8.2441,-103.1474],[6.4333,-100.3154],[6.0957,-97.3091],[5.9729,-88.3055],
  [5.9858,-82.4049],[9.12,-82.454],[48.027,-82.55],[48.027,-169.682],
  [30.1849,-169.7464],
];
// prettier-ignore
const square = [
  [5.8913,-77.5025],[5.8943,-65.3007],[6.3366,-62.3079],
  [7.8785,-58.7743],[8.381,-56.3427],[8.2556,-53.21],
  [7.5909,-50.038],[7.2516,-45.4113],[7.0338,-8.6119],
  [7.1799,-6.5442],[7.8306,-5.3653],[9.6874,-4.4176],
  [13.2037,-3.5189],[43.1,-3.47],[82.63,-3.47],
  [90.04,-3.62],[92.89,-4.34],[95.32,-5.46],
  [95.32,-77.49],[13.97,-77.49],
];
// prettier-ignore
const willis = [
  ...square.slice(12,18), [95.32,8.21],[92.83,7.02],
  [90.48,6.31],[82.52,6.11],[46.85,6.19],[13.3733,6.1997],
];
// prettier-ignore
const williamShops = [
 [6.722,103.689],[6.5521,147.7203],[6.4926,194.7285],[6.5607,200.9282],
 [7.0881,203.0694],[8.3869,204.7069],[11.4598,205.9935],[13.7555,205.1501],
 [16.2305,203.1825],[40.1086,182.5287],[47.377,176.265],[47.377,103.689],
];
// prettier-ignore
const willisShops = [
  [13.3733,6.1997],[10.9552,6.3319],[9.2263,6.9822],[7.7248,8.6287],
  [7.1485,9.9889],[7.0482,11.691],[6.8637,56.701],[6.7519,96.7091],
  [6.722,103.689],[47.377,103.689],[47.377,6.1899],[46.85,6.19],
];
// prettier-ignore
const parkade = [
  [17.63,-49.42],[17.63,-24.53],[17.29,-24.53],[17.29,-17.75],
  [54.13,-17.75],[54.13,-5.26],[87.62,-5.26],[87.62,-49.42],
  [81.12,-49.42],[81.12,-53.28],[22.76,-53.28],[22.76,-49.42],
];
export const kingDecks = [0.16, 3.49, 6.5, 9.51, 12.52, 15.53];

function deck(u, v, y) {
  // Each ramp finishes at the next flat deck on the Regina side.
  const ramp = u > 35.1 && u < 67.1 && v > -39.42 && v < -32.8;
  const ratio = ramp ? (u - 35.1) / 32 : 0;
  let floor = -Infinity;
  const roofs = u >= 22.76 && (u <= 81.12 || v >= -11.93);
  const n = kingDecks.length - (roofs && !ramp ? 0 : 1);
  for (let i = 0; i < n; i++) {
    let h = kingDecks[i];
    if (ramp) h += (kingDecks[i + 1] - h) * ratio;
    if (Math.abs(h - y) < Math.abs(floor - y)) floor = h;
  }
  return floor;
}

export function kingGrade(x, z, y = 0) {
  if (x < 1065 || x > 1412 || z < 1341 || z > 1781) return;
  const [u, v] = king.local(x, z);
  if (u > 102) return cityHallLevel(u, v);
  if (u < 0) {
    if (v > 189 && onPlan(u, v, parish)) {
      if (onPlan(u, v, churchLot)) return 0.025;
      const [a, b] = sanctuary.local(x, z);
      if (Math.abs(a) <= 8.414 && b >= 0 && b <= 7.128)
        return 0.16 + 0.169 * Math.min(3, Math.ceil((7.128 - b) / 0.312));
      if (a >= -14.644 && a <= -13.111 && b >= 11.947 && b <= 14.561)
        return b < 12.778
          ? 0.338 + 0.19 * Math.floor((b - 11.947) / 0.277)
          : 0.719;
      const [h, k] = hallFrame.local(x, z);
      if (h >= -62.373 && h <= -60.398 && k >= -9.682 && k <= -6.79)
        return h < -62.014 ? 0.351 : 0.537;
      return 0.16;
    }
    if (!onPlan(u, v, banks)) return;
    // The five limestone treads rise between the cheeks to the recessed entrance.
    if (u >= -9.133 && u <= -6.965 && Math.abs(v + 158.76) <= 1.0435)
      return 0.16 + 0.1696 * Math.min(5, Math.ceil((-6.965 - u) / 0.295));
    return onPlan(u, v, northLot) ? 0.048 : 0.16;
  }
  if (
    onPlan(u, v, commercial) ||
    onPlan(u, v, willisShops) ||
    onPlan(u, v, williamShops)
  )
    return 0.16;
  if (onPlan(u, v, willis)) return 0.025;
  if (!onPlan(u, v, square)) return;
  if (onPlan(u, v, parkade)) return deck(u, v, y);
  // Nine treads on Regina, plus the long accessible route from the alley.
  if (u >= 87.08 && u <= 91.28 && Math.abs(v + 68.575) < 0.92)
    return 0.16 + (1.57 / 9) * Math.min(9, Math.ceil((91.28 - u) / 0.287));
  if (u >= 60.7 && u <= 81.8 && v >= -57.42 && v <= -56.263)
    return 0.16 + 1.57 * Math.min(1, (u - 60.7) / 18.92);
  return 0.16;
}

export function kingName(x, z, y) {
  if (x < 1065 || x > 1412 || z < 1341 || z > 1781) return;
  const [u, v] = king.local(x, z);
  if (u > 102)
    return cityHallLevel(u, v) === 0.16 ? "Waterloo City Centre" : undefined;
  if (u < 0) {
    if (v > 189 && onPlan(u, v, parish)) {
      if (onPlan(u, v, churchLot)) return "First United · Parking";
      if (u > -16.133 && v < 222) return "King Street South";
      const [a, b] = sanctuary.local(x, z);
      if (
        b >= 0 &&
        b <= 31.346 &&
        Math.abs(a) <= (b >= 8.211 && b <= 19.237 ? 13.113 : 8.717)
      )
        return "First United · Sanctuary";
      const [h, k] = hallFrame.local(x, z);
      if (h < -46 && k > -19.7) return "Valentina Bridal & Couture";
      if (k > 1.55) return "William Street West";
      return "First United Church";
    }
    if (!onPlan(u, v, banks)) return;
    if (onPlan(u, v, northLot)) return "Erb Street West";
    if (v < -167.5) return "Erb Street West";
    if (v < -147.1 && u < -6.96) return "Molsons Bank";
    if (u > -5.57 && v > -95.81 && v < -90.17)
      return "Waterloo Public Square · Southbound";
    if (u >= -30.677 && u <= -10.534 && v >= -96.604 && v <= -87.236)
      return "Famoso Neapolitan Pizzeria";
    if (u >= -24.8 && u <= -12.65 && v > -87.236 && v < -84.33)
      return "Famoso · Patio";
    return "King Street South";
  }
  if (onPlan(u, v, williamShops)) {
    if (u >= 12.413 && u <= 28.341 && v >= 120.105 && v <= 125.702)
      return "Pilot Coffee Roasters";
    if (u > 35 && u < 46.6 && v > 156.3 && v < 176) return "The Coach House";
    if (v > 166 && u > 13 && v > 211 - u * 0.87) return "William Street East";
    if (u > 40) return "Waterloo City Centre";
    return "King Street South";
  }
  if (onPlan(u, v, willisShops)) {
    if (u >= 14.164 && u <= 38.49 && v >= 70.991 && v <= 79.634)
      return "Words Worth Books";
    if (v < 8.05 && u > 12.8) return "Willis Way";
    if (u > 40) return "Waterloo City Centre";
    return "King Street South";
  }
  if (onPlan(u, v, commercial)) {
    if (u >= 14.889 && u <= 40.62 && v >= -132.754 && v <= -121.62)
      return "Ontario Seed Home Hardware";
    if (v < -166) return "Erb Street East";
    if (u < 8.93 && v > -96.3 && v < -90.5)
      return "Waterloo Public Square · Northbound";
    return "King Street South";
  }
  if (onPlan(u, v, parkade)) {
    if (u > 35.1 && u < 67.1 && v > -39.42 && v < -32.8)
      return "Uptown Parkade · Ramp";
    const level = kingDecks.indexOf(deck(u, v, y)) + 1;
    return "Uptown Parkade · P" + level;
  }
  if (onPlan(u, v, willis)) return "Willis Way";
  if (!onPlan(u, v, square)) return;
  if (v < -54 && u > 51) return "Button Factory Arts";
  if (u > 87) return "Regina Street South";
  if (v > -6) return "Willis Way";
  return "King Street South";
}
