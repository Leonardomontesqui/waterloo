import { installAmenities } from "./icon-amenities.js";
import { installLobbies } from "./icon-lobby.js";
import { textures as t } from "./build";
import { drape } from "./paving";
import { phillipX } from "./phillip-grade.js";
import { floorWalls } from "./plan";
import { iconFrame as f, iconWalls, iconRegisters } from "./icon-floor.js";
import {
  iconFloor,
  iconGrade,
  iconEast,
  rampWest,
  rampEast,
  rampNorth,
} from "./icon-grade.js";
import { shopPanels, tile, word, circle, pen, relief } from "./shop-panel";

function tenants(b) {
  const sign = shopPanels(b, f, iconRegisters, iconFloor);
  const fascia = (u, v, w, draw) =>
    sign(u, 3.149, v + 0.008, w, 1.082, 0, 700, 100, draw);
  const red = "#d32a29",
    black = "#191920",
    pale = "#f0eade";
  for (const [u, text] of [
    [-59.305, "NORTH TOWER"],
    [58.095, "SOUTH TOWER"],
  ])
    sign(
      u,
      3.577,
      26.837,
      2.128,
      1.303,
      0,
      300,
      130,
      (g) => {
        tile(g, 300, 130, black);
        word(g, "I C O N //", 150, 33, 44, 230);
        word(g, "330 PHILLIP STREET", 150, 78, 16, 244, pale, "@ Arial");
        word(g, text, 150, 106, 17, 226);
      },
      256,
    );
  fascia(-39.769, 27.611, 6.593, (g) => {
    tile(g, 700, 100, "#dedbd4");
    g.lineCap = "round";
    pen(
      g,
      "#4d5863",
      "M184 68L181 44Q176 11 191 12L207 24L220 10Q232 4 231 37L236 68Z",
      4,
    );
    for (const x of [199, 218]) circle(g, x, 46, 3, "#393536");
    word(g, "O.H 洋菓子", 383, 38, 53, 278, "#383e41", "bold @ Georgia");
    word(
      g,
      "C A K E  •  T E A  •  D E S S E R T S",
      386,
      81,
      16,
      255,
      "#3d4045",
    );
  });
  fascia(-30.47, 27.611, 7.079, (g) => {
    tile(g, 700, 100, black);
    relief(g);
    word(
      g,
      "C I T Y   S T Y L E",
      350,
      31,
      61,
      548,
      "#c9bda6",
      "bold @ Georgia",
    );
    word(
      g,
      "S A L O N  &  B A R B E R  S H O P",
      350,
      81,
      29,
      580,
      "#cca66d",
      "bold @ Georgia",
    );
  });
  fascia(-21.37, 25.572, 7.41, (g) => {
    tile(g, 700, 100, "#161620");
    word(g, "KUROKI", 163, 53, 52, 261);
    word(g, "黒木", 352, 46, 63, 128, pale, "italic bold @ Georgia");
    tileAt(g, 425, 57, 9, 9, red);
    word(g, "SHABU SHABU", 545, 67, 22, 197);
    word(g, "JAPANESE HOT POT", 545, 37, 15, 215, "#c3926f");
  });
  fascia(-12.314, 25.572, 7.21, (g) => {
    tile(g, 700, 100, "#1c1f23");
    relief(g);
    word(g, "ICON DENTAL CLINIC", 307, 52, 62, 493, pale);
    g.lineJoin = "round";
    pen(g, pale, "M602 36L618 18L648 20L658 36L632 76Z", 4);
    pen(g, pale, "M616 36L628 23L640 36L632 64Z", 3);
    pen(g, pale, "M606 53Q558 94 626 80Q692 64 656 52", 4);
  });
  // Brass lettering sits inside the return of the clinic's washroom door.
  sign(
    -8.456,
    1.572,
    21.331,
    0.219,
    0.049,
    0,
    176,
    40,
    (g) => {
      tile(g, 176, 40, "#af9361");
      word(g, "Washroom", 88, 20, 24, 157, black);
    },
    128,
  );
  fascia(14.546, 25.572, 5.681, (g) => {
    tile(g, 700, 100, "#202027");
    relief(g);
    pen(g, "#6eb02b", "M30 39L148 6L132 66Z");
    word(g, "POPULAR", 104, 34, 22, 107, pale, "italic bold @ Arial");
    word(g, "POPULAR PIZZA", 405, 34, 58, 496, "#ee3b36");
    tileAt(g, 258, 66, 306, 29, "#64a728");
    word(g, "226 • 753 • 4242", 410, 81, 24, 248);
  });
  fascia(20.6, 25.572, 5.608, (g) => {
    tile(g, 700, 100, "#151818");
    word(g, "T S U J I R I", 350, 43, 51, 355, pale, "@ Georgia");
    word(g, "S I N C E     1 8 6 0", 350, 83, 18, 221);
  });
  fascia(28.8, 27.611, 6.883, (g) => {
    tile(g, 700, 100, "#242327");
    word(g, "gong cha", 349, 47, 54, 379, pale, "@ Georgia");
    tileAt(g, 484, 20, 26, 61, "#ac2023");
    word(g, "貢", 497, 38, 20, 22);
    word(g, "茶", 497, 66, 20, 22);
  });
  fascia(38.091, 27.611, 7.869, (g) => {
    tile(g, 700, 100, "#21364a");
    relief(g);
    pen(
      g,
      red,
      "M23 35H184M38 35A27 27 0 1 0 89 35M111 35A27 27 0 1 0 162 35",
      11,
    );
    word(g, "PREMIER OPTICAL", 436, 54, 65, 469);
  });
  // Street menu behind the full-height sidelight left of the pizza entrance.
  sign(13.362, 1.304, 25.512, 2.847, 1.264, 0, 450, 200, (g) => {
    tile(g, 450, 200, "#af211e");
    word(g, "PICK UP SPECIAL", 120, 34, 27, 205);
    for (const [x, y, r] of [
      [320, 100, 87],
      [79, 123, 54],
      [184, 122, 41],
    ]) {
      circle(g, x, y, r, "#da8737");
      circle(g, x, y, r * 0.89, "#f4c779");
      for (const [u, v] of [
        [0, 0],
        [-0.42, -0.44],
        [0.44, -0.34],
        [-0.45, 0.31],
        [0.2, 0.57],
        [0.62, 0.15],
      ])
        circle(g, x + u * r, y + v * r, r * 0.16, "#b33c1d");
    }
  });
  sign(
    -20.153,
    1.164,
    13.168,
    2.793,
    1.437,
    0,
    380,
    200,
    (g) => {
      tile(g, 380, 200, "#97211e");
      word(g, "黒木", 190, 86, 116, 236, pale, "bold @ Georgia");
      word(g, "K U R O K I", 190, 168, 29, 251);
    },
    256,
  );
}
function tileAt(g, x, y, w, h, colour) {
  g.fillStyle = colour;
  g.fillRect(x, y, w, h);
}
function walks(b) {
  const slab = (p, h = 0.006, m = t.path) => drape(b, p, h, m);
  slab([
    [phillipX(-387.87), -387.87],
    [612.477, -387.87],
    [618.211, -367.697],
    [619.821, -282.641],
    [615.89, -257.141],
    [phillipX(-257.141), -257.141],
  ]);
  slab(
    [
      [614.142, -367.022],
      [617.741, -367.044],
      [619.263, -279.632],
      [616.118, -278.447],
    ],
    0.011,
    t.pavers,
  );
  slab(
    [
      [phillipX(-326.21), -326.21],
      f.point(-4.111, 26.001),
      f.point(-4.111, 2.208),
      f.point(2.901, 2.208),
      f.point(2.901, 26.001),
      [phillipX(-318.411), -318.411],
    ],
    0.018,
    t.road,
  );
  for (const [l, r] of [
    [-7.635, -4.102],
    [2.88, 6.441],
  ])
    slab(
      [
        [l, 26.092],
        [r, 26.092],
        [r, 4.111],
        [l, 4.111],
      ].map((p) => f.point(...p)),
      0.024,
    );
  // The north and south buildings meet the forecourt at different setbacks.
  for (const [n, s, w, e] of [
    [-389.179, -386.661, 610.163, 674.631],
    [-365.611, -361.412, 633.572, 674.716],
    [-282.116, -279.028, 635.122, 674.957],
    [-257.883, -255.629, 614.552, 674.814],
  ]) {
    slab(
      [
        [w, n],
        [e, n - 1.42],
        [e, s - 1.42],
        [w, s],
      ],
      0.01,
    );
  }
  // Recessed service pairs meet the paved court through two short spurs.
  for (const [l, r] of [
    [-41.667, -35.624],
    [34.418, 40.457],
  ]) {
    slab(
      [
        [l, 16.529],
        [r, 16.529],
        [r, 3.928],
        [l, 3.928],
      ].map((p) => f.point(...p)),
      0.012,
    );
  }
  const posts = floorWalls(b.walls, f);
  for (const [u, v, w, d] of [
    [-52.119, 29.437, 2.84, 1.777],
    [-44.266, 29.64, 2.456, 1.612],
    [-35.121, 29.724, 2.831, 1.674],
    [-25.667, 29.656, 2.995, 1.731],
    [-9.348, 28.116, 3.061, 1.706],
    [8.286, 28.463, 3.361, 1.821],
    [23.78, 29.504, 3.371, 1.636],
    [33.799, 29.669, 3.256, 1.727],
    [42.826, 29.658, 3.269, 1.721],
    [51.148, 29.411, 2.619, 1.648],
  ]) {
    const [x, z] = f.point(u, v),
      y = iconGrade(x, z);
    if (!Number.isFinite(y)) continue;
    b.box(x, y + 0.164, z, w, 0.476, d, 0xc9c6bb, f.angle, 0, 0, t.pebbled);
    b.box(
      x,
      y + 0.419,
      z,
      w - 0.24,
      0.042,
      d - 0.24,
      0x847a51,
      f.angle,
      0,
      0,
      t.grass,
    );
    posts.rect(u, v, w, d, false);
  }
  for (const u of [-4.283, 3.392])
    for (const v of [27.122, 29.753]) {
      const [x, z] = f.point(u, v),
        y = iconGrade(x, z);
      b.pole(x, y + 0.049, z, 0.164, 0.067, 0x393739);
      b.pole(x, y + 0.49, z, 0.078, 0.817, 0xd25826);
      for (const h of [0.683, 0.806])
        b.pole(x, y + h, z, 0.081, 0.064, 0xece9da);
      posts.rect(u, v, 0.09, 0.09, false);
    }
}
function parking(b) {
  const n = -362.122,
    s = -280.971;
  drape(
    b,
    [
      [632.106, n],
      [674.812, n - 1.178],
      [iconEast(n) - 0.112, n],
      [iconEast(s) - 0.112, s],
      [635.224, s + 1.122],
    ],
    0.004,
    t.road,
  );
  const paint = t.road.clone();
  paint.color.setRGB(7.424, 6.51, 3.21);
  for (const [x, z, count, depth] of [
    [639.74, -349.928, 13, -5.563],
    [639.74, -349.507, 10, 5.362],
    [640.901, -332.458, 10, -5.174],
    [640.941, -331.642, 10, 5.257],
    [641.629, -313.367, 10, -5.074],
    [641.673, -312.963, 10, 5.117],
    [642.443, -294.556, 11, -5.223],
    [642.48, -294.211, 11, 5.107],
  ]) {
    for (let i = 0; i <= count; i++) {
      const a = x + i * 2.827,
        y = z - i * 0.091;
      drape(
        b,
        [
          [a - 0.034, y],
          [a + 0.034, y],
          [a + 0.034 + depth * 0.032, y + depth],
          [a - 0.034 + depth * 0.032, y + depth],
        ],
        0.016,
        paint,
      );
    }
  }
  const cap = 5.233;
  for (const edge of [rampWest, rampEast]) {
    const e = -314.221,
      c = (rampNorth + e) * 0.5;
    b.box(
      edge(c),
      (cap + 1.292) * 0.5,
      c,
      0.31,
      cap - 1.292,
      e - rampNorth,
      0xc2b9ac,
      0.028,
      0,
      0,
      t.stone,
    );
    b.box(edge(c), cap + 0.046, c, 0.36, 0.09, e - rampNorth, 0xd0cabe, 0.028);
    b.walls.add([edge(rampNorth), rampNorth], [edge(e), e], 0.19);
  }
  const x = (rampWest(rampNorth) + rampEast(rampNorth)) * 0.5;
  // The shutter folds back into the opening at each joint. Both jambs
  // sit between the concrete cheeks, inside the edge of the lintel.
  const half = (rampEast(rampNorth) - rampWest(rampNorth)) * 0.5 - 0.155;
  const leaf = half - 0.084;
  const sill = 1.768,
    head = 4.639;
  b.box(
    x,
    4.961,
    rampNorth,
    2 * half,
    0.644,
    0.377,
    0xb7ae9b,
    0,
    0,
    0,
    t.stone,
  );
  for (const side of [-1, 1])
    b.box(
      x + side * (leaf + 0.042),
      (sill + head) * 0.5,
      rampNorth + 0.078,
      0.084,
      head - sill,
      0.181,
      0x393939,
    );
  const slat = (a, z, d, e) =>
    b.face(
      [
        [x - leaf, a, rampNorth + d],
        [x + leaf, a, rampNorth + d],
        [x + leaf, z, rampNorth + e],
        [x - leaf, z, rampNorth + e],
      ],
      t.zinc,
      [
        [0, a],
        [2 * leaf, a],
        [2 * leaf, z],
        [0, z],
      ],
    );
  for (let j = 0; j < 11; j++) {
    const a = sill + (j * (head - sill)) / 11,
      z = sill + ((j + 1) * (head - sill)) / 11;
    slat(a, a + 0.029, 0.042, 0.079);
    slat(a + 0.029, z - 0.033, 0.079, 0.079);
    slat(z - 0.033, z, 0.079, 0.042);
  }
  b.walls.add(
    [rampWest(rampNorth), rampNorth],
    [rampEast(rampNorth), rampNorth],
    0.269,
  );
}
export function icon(b, data) {
  // Plant at the soil line in the raised masonry beds.
  data.trees.push(
    [608.893, -373.14, 0, 0.357, 0.08, 4.733],
    [608.944, -365.284, 0, 0.392, 2.76, 4.77],
    [609.156, -356.141, 0, 0.438, 1.49, 4.775],
    [609.529, -346.694, 0, 0.383, 4.81, 4.778],
    [611.596, -330.434, 0, 0.379, 2.54, 4.794],
    [611.82, -312.798, 0, 0.367, 5.97, 4.808],
    [611.281, -297.278, 0, 0.413, 2.34, 4.795],
    [611.44, -287.259, 0, 0.396, 4.31, 4.787],
    [611.743, -278.237, 0, 0.449, 1.27, 4.756],
    [612.259, -269.927, 0, 0.346, 2.05, 4.734],
  );
  iconWalls(b.walls);
  b.icon = installLobbies(b);
  b.icon.amenities = installAmenities(b);
  walks(b);
  parking(b);
  tenants(b);
}
