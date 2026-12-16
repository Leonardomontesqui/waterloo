import { blockchain } from "./davis-blockchain";
import { seLounge } from "./davis-lounge";
import { rotunda } from "./davis-rotunda";
import { rotundaCuts } from "./davis-rotunda-floor";
import { lectureHalls } from "./davis-lectures";
import { davisBasement } from "./davis-basement";
import { davisCuts } from "./davis-basement-floor";
import { annexFrontages } from "./davis-annex";
import { davisWalls } from "./davis-floor";
import { davisCourt } from "./davis-court";
import { textures as t, Build, PI } from "./build";
import { fitOut } from "./retail";
import { byId } from "./places";
import { readingRoom } from "./davis-library";

const enamel = 0xe4ded2,
  steel = 0x282e33,
  teal = 0x007773;
export function davis(b, data) {
  davisWalls(b.walls);
  blockchain(b);
  seLounge(b);
  const w = b.walls.between(-0.83, 2.211);
  // Bridges over the service lane, the C2 approach and the EIT passage
  // leave the ground free except where their support piers actually sit.
  for (const i of [0, 2, 5]) w.poly(data.dc[i][2]);
  for (const z of [-155.94, -128.46, -97.31, -76.38, -55.52, -36.64]) {
    for (const x of [194.428, 238.051]) w.add([x, z], [x, z], 0.616);
  }
  w.rect(181.77, -70.01, 2.46, 11.88, false);
  for (const [x, z] of [
    [242.732, -128.665],
    [247.525, -128.665],
    [253.034, -128.665],
    [189.961, -128.665],
    [185.138, -128.665],
    [179.633, -128.665],
  ]) {
    const dz = 12.964 - 0.21 * Math.abs(x - (x > 216 ? 240.668 : 191.98));
    for (const d of [-dz, dz]) w.add([x, z + d], [x, z + d], 0.21);
  }
  // Both gallery ends on Tutte Way. Only the central bays are clear.
  w.poly([
    [144.91, -156.53],
    [197.35, -156.53],
  ]);
  w.poly([
    [200.01, -156.53],
    [232.85, -156.53],
  ]);
  w.poly([
    [235.51, -156.53],
    [237.4, -156.53],
    [237.4, -139.36],
  ]);
  w.poly([
    [237.4, -117.97],
    [237.4, -111.726],
  ]);
  w.poly([
    [237.4, -106.174],
    [237.4, -101.97],
    [249.87, -101.97],
    [249.87, -35.78],
    [183.1, -35.78],
    [183.1, -101.97],
    [195.075, -101.97],
    [195.075, -105.864],
  ]);
  w.poly([
    [195.075, -111.416],
    [195.075, -117.97],
  ]);
  w.poly([
    [195.075, -139.36],
    [195.075, -149.1],
  ]);
  w.poly([
    [195.075, -151.73],
    [195.075, -156.53],
  ]);
  for (const [l, r] of [
    [144.94, 156.18],
    [158.54, 166.28],
    [168.64, 191.8],
    [194.16, 195.1],
  ])
    w.add([l, -143.74], [r, -143.74]);
  for (const [l, r] of [
    [145.01, 155.82],
    [158.94, 165.92],
    [169.04, 191.41],
  ])
    w.add([l, -147.986], [r, -147.986]);
  w.add([145.01, -153.645], [195.03, -153.645]);
  for (const x of [
    151.11, 156.11, 161.11, 165.42, 171.11, 176.11, 181.11, 186.11, 191.11,
  ])
    w.add([x, -147.96], [x, -144.42]);
  for (const x of [
    150.27, 155.17, 160.43, 164.19, 170.81, 174.91, 181.76, 188.611,
  ])
    w.rect(x, -142.375, 2.37, 0.51, false);
  for (const x of [
    148.3, 149.1, 152.9, 153.7, 158.8, 159.6, 162.2, 163.1, 165.24, 169.32,
    170.11, 174.07, 174.87,
  ])
    w.rect(x, -144.93, 0.71, 0.61, false);
  for (const x of [195.925, 236.5])
    for (const z of [
      -150.144, -139.68, -129.21, -118.842, -113.602, -103.731, -93.52, -83.12,
      -72.62, -62.21, -51.98, -41.36,
    ])
      w.rect(x, z, 0.44, 0.47);
  for (const x of [200.97, 231.49])
    for (const z of [-151.302, -140.57, -120.875, -115.275, -104.64])
      w.rect(x, z, 0.44, 0.51);
  for (const x of [203.27, 214.156, 229.38]) w.rect(x, -105.974, 0.604, 0.672);
  for (const x of [203.849, 228.707])
    for (const u of [x - 0.609, x + 0.609])
      w.add([u, -114.324], [u, -114.324], 0.55);
  w.rect(216.336, -115.073, 0.554, 0.594);
  w.add([216.359, -119.327], [216.359, -119.327], 1.487);

  b.floor(
    [
      [129.03, -144.12],
      [195.1, -144.15],
      [195.11, -139.76],
      [174.11, -137.46],
      [171.88, -136.06],
      [132.15, -136.46],
    ],
    0.03,
    t.court,
  );
  for (const x of [198.68, 234.18])
    b.floor(
      [
        [x - 2.23, -162],
        [x + 2.23, -162],
        [x + 2.23, -156.46],
        [x - 2.23, -156.46],
      ],
      0.032,
      t.path,
    );
  b.floor(
    [
      [144.92, -156.52],
      [237.404, -156.52],
      [237.404, -101.97],
      [249.867, -101.97],
      [249.867, -35.78],
      [183.1, -35.78],
      [183.1, -101.97],
      [195.075, -101.97],
      [195.075, -143.74],
      [144.92, -143.74],
    ],
    0.046,
    t.broadloom,
    [...davisCuts, ...rotundaCuts],
  );
  davisBasement(b);
  lectureHalls(b);
  rotunda(b);
  davisCourt(b, data);
  const rooms = new Build(Infinity);
  annexFrontages(rooms);
  const detail = rooms.finish();
  detail.name = "DC · South Wing";
  detail.userData.range = 75;
  detail.userData.center = detail.position.clone().set(235, 4, 6);
  b.group.add(detail);
  const hall = new Build(300);
  hall.walls = w;
  lectureCorridors(hall, data);
  fitOut(hall, byId.DC, b.actions, b.layout);
  readingRoom(hall, b.actions);
  directions(hall);
  const group = hall.finish();
  group.name = "DC 01";
  group.userData.range = 138;
  group.userData.center = group.position.clone().set(203, 1, -99);
  b.group.add(group);
}

function lectureCorridors(b, data) {
  const w = b.walls;
  // North cross-corridor. Do not join the rooms to the rotunda.
  for (const [l, r, n, s] of [
    [202.37, 231.11, -156.299, -151.107],
    [202.14, 227.27, -149.488, -145.538],
  ]) {
    b.box((l + r) / 2, 1.992, (n + s) / 2, r - l, 3.974, s - n, enamel);
    w.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
    b.box((l + r) / 2, 0.162, s + 0.023, r - l, 0.207, 0.046, steel);
    for (let [name, p] of data.rooms) {
      if (!name) continue;
      const xs = p.map((q) => q[0]),
        zs = p.map((q) => q[1]);
      const x = (Math.min(...xs) + Math.max(...xs)) / 2,
        z = Math.max(...zs);
      if (Math.abs(z - s) > 0.152 || x < l || x > r) continue;
      b.box(x, 1.293, s + 0.053, 1.201, 2.471, 0.071, steel);
      b.box(x, 1.279, s + 0.108, 1.08, 2.393, 0.055, teal);
      b.box(x - 0.423, 1.126, s + 0.176, 0.201, 0.038, 0.066, 0xbab4a6);
      b.sign(
        x + 0.371,
        1.821,
        s + 0.142,
        0.27,
        0.157,
        0,
        name.startsWith("ICR") ? "1316" : name,
      );
    }
  }
  for (const x of [188.37, 192.34, 171.63, 161.97, 152.44]) {
    b.box(x, 3.983, -150.62, 2.01, 0.039, 0.327, 0xffefd6, 0, 0, 0, t.lit);
  }
  for (const x of [163.16, 173.27, 179.19, 183.637, 188.543]) {
    b.box(x, 0.798, -145.843, 1.506, 0.084, 1.09, 0xc39b70);
    b.pole(x, 0.418, -145.843, 0.126, 0.763, steel);
    w.rect(x, -145.843, 1.51, 1.09, false);
  }
}

// Floor 02 room numbers follow 2852 westward. The opposite sides skip
// different numbers, particularly at the stair landing by 2103.
function directions(b) {
  for (const [z, north, south] of [
    [-99.232, "SOUTH WING   ↑", "LIBRARY   •   DC 1301"],
    [-82.673, "SOUTH WING    ↑", "MAIN HALL    ↑"],
    [-65.705, "E3    •    EIT    ↑", "LIBRARY    ↑"],
    [-52.174, "2835    •    2836    ↑", "2820    •    MAIN HALL"],
    [-36.59, "2835    •    E3    ↑", "2820   •   2808"],
  ]) {
    for (const [side, text] of [
      [-1, north],
      [1, south],
    ]) {
      const panel = b.sign(
        233.117,
        6.818,
        z + 0.048 * side,
        2.053,
        0.343,
        side === 1 ? 0 : PI,
        text,
        "#20252b",
      );
      // Draw the solid wayfinding boards before the tinted gallery glass.
      panel.material.transparent = false;
    }
  }
  b.sign(
    248.921,
    6.897,
    14.681,
    1.435,
    0.318,
    -PI / 2,
    "ENGINEERING 3",
    "#262c36",
  );

  for (const [x, even, odd] of [
    [150.192, "2136", null],
    [153.646, "2134", "2133"],
    [156.425, "2132", "2131"],
    [158.871, "2130", "2129"],
    [161.343, "2128", "2127"],
    [163.716, "2126", "2125"],
    [166.086, "2124", "2123"],
    [168.56, "2122", "2121"],
    [171.281, "2120", "2119"],
    [173.773, "2118", "2117"],
    [176.232, "2116", "2115"],
    [178.812, "2114", null],
    [181.176, "2112", "2113"],
    [183.757, "2110", "2111"],
    [186.147, "2108", "2109"],
    [188.712, "2106", "2107"],
    [190.978, null, "2105"],
    [192.94, "2102", "2103"],
  ]) {
    for (const [id, z, a] of [
      [even, -149.858, PI],
      [odd, -151.603, 0],
    ]) {
      if (id) b.sign(x - 0.809, 5.735, z, 0.362, 0.183, a, id, "#153552");
    }
  }
  for (const [x, z, w, a, label] of [
    [195.473, -83.254, 2.366, PI / 2, "CHEMISTRY 2   •   C2"],
    [195.473, -150.727, 2.219, PI / 2, "2102 – 2136"],
    [183.019, -83.253, 2.082, -PI / 2, "DAVIS CENTRE"],
    [156.201, -83.253, 1.895, PI / 2, "CHEMISTRY 2"],
    [202.273, -128.544, 1.913, -PI / 2, "2301 – 2306"],
    [230.459, -128.544, 1.913, PI / 2, "2301 – 2306"],
    [202.273, -150.638, 1.871, -PI / 2, "2310 – 2326"],
    [230.459, -150.638, 1.871, PI / 2, "2310 – 2326"],
  ]) {
    const y = x < 157 ? 8.19 : 6.967;
    b.box(x, y, z, w, 0.323, 0.092, steel, a);
    b.sign(
      x + 0.05 * Math.sin(a),
      y,
      z + 0.05 * Math.cos(a),
      w - 0.066,
      0.257,
      a,
      label,
      "#20262d",
    );
    if (x < 157) continue;
    if (x === 183.019)
      b.sign(
        x + 0.05,
        y,
        z,
        w - 0.066,
        0.257,
        PI / 2,
        "CHEMISTRY 2",
        "#20262d",
      );
    for (const end of [-1, 1])
      b.box(
        x,
        y + 0.484,
        z + end * (w * 0.5 - 0.097),
        0.024,
        0.657,
        0.024,
        steel,
      );
  }
}
