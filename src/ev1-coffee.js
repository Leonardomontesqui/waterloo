import { outlets } from "./directory.js";
import { pane } from "./door-joinery";
import { textures as t } from "./build";
import { ev1Levels, ev1Sofas } from "./ev1-floor.js";
import { detail } from "./health-detail";
import { obstacle } from "./ev1-tables";
import { deskBike, planter } from "./ev1-courtyard";
const [one, , three] = ev1Levels;
const ink = 0x252827,
  beech = 0xaa754d,
  cream = 0xefe5d0;
const E = Math.PI / 2,
  W = -E;
function chalkMenu(b) {
  b.box(-54.926, one + 1.939, 313.621, 0.064, 1.156, 2.344, beech);
  b.panel(-54.888, one + 1.941, 313.621, 2.276, 1.102, E, (g, w, h) => {
    g.fillStyle = "#202827";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#d8dbce";
    g.strokeRect(5, 5, w - 10, h - 10);
    g.textAlign = "center";
    g.fillStyle = "#f6eed5";
    g.font = "italic bold 32px Georgia";
    g.fillText("ES Coffee Shop", w / 2, 41);
    const menu = [
      ["HOT", "Coffee", "Steeped tea", "London fog", "Hot chocolate"],
      ["COLD", "Iced coffee", "Chai latte", "Matcha latte", "Peach tea"],
      ["BAKED", "Soft pretzels", "Danish", "Cinnamon bun", "Croissant"],
    ];
    menu.forEach((column, i) => {
      const x = (w * (i + 0.5)) / 3;
      g.strokeRect(12 + (i * (w - 24)) / 3, 59, (w - 24) / 3, h - 76);
      column.forEach((line, j) => {
        g.font = j ? "italic 19px Georgia" : "bold 19px Arial";
        g.fillStyle = j ? "#f5edda" : "#d7d394";
        g.fillText(line, x, 88 + 32 * j, 143);
      });
    });
  });
}
function shop(b) {
  const x = -53.332,
    y = one;
  b.box(-54.991, y + 1.601, 312.716, 0.082, 3.196, 4.572, 0xb9974b);
  b.box(-54.866, y + 1.527, 311.294, 0.136, 2.763, 1.724, 0x976343);
  b.box(-54.698, y + 0.483, 312.609, 0.535, 0.948, 4.313, beech);
  b.box(-54.641, y + 0.976, 312.609, 0.664, 0.063, 4.349, 0x35322e);
  for (let j = 0; j < 3; j++) {
    b.box(-54.736, y + 1.216 + 0.535 * j, 311.285, 0.352, 0.044, 1.611, beech);
    for (let i = 0; i < 8; i++) {
      const S = 310.649 + 0.176 * i,
        h = y + 1.305 + 0.535 * j;
      b.pole(-54.69, h, S, 0.105, 0.138, j === 1 ? 0x7a9b55 : cream);
      b.pole(-54.69, h + 0.071, S, 0.087, 0.009, 0x614137);
    }
  }
  chalkMenu(b);
  for (const z of [313.789, 314.218]) {
    b.pole(-54.581, y + 1.194, z, 0.204, 0.369, 0x272c2b);
    b.pole(-54.581, y + 1.23, z, 0.212, 0.166, 0x939598);
    b.box(-54.415, y + 1.161, z, 0.15, 0.047, 0.049, ink);
  }
  b.box(x, y + 0.274, 312.94, 0.687, 0.534, 3.924, beech);
  b.box(x, y + 0.142, 312.939, 0.712, 0.161, 3.955, 0x584234);
  b.box(x, y + 0.844, 311.737, 0.671, 0.579, 1.584, beech);
  b.box(x, y + 1.146, 312.938, 0.824, 0.101, 3.965, 0x342e28);
  // Glazed pastry case with two illuminated shelves behind a slanted light.
  b.box(x - 0.261, y + 0.807, 313.723, 0.188, 0.614, 2.339, 0xb26c38);
  for (const z of [312.594, 314.836])
    b.box(x + 0.032, y + 0.856, z, 0.644, 0.568, 0.101, 0xc98b51);
  for (let j = 0; j < 2; j++) {
    const h = y + 0.675 + j * 0.205;
    b.box(x + 0.131, h, 313.716, 0.447, 0.021, 2.144, 0xd0ad70);
    b.box(
      x + 0.031,
      h + 0.183,
      313.717,
      0.04,
      0.022,
      2.102,
      cream,
      0,
      0,
      0,
      t.lit,
    );
    for (let i = 0; i < 10; i++) {
      const z = 312.794 + i * 0.203;
      b.pole(x + 0.11, h + 0.049, z, 0.167, 0.069, j ? 0xb77940 : 0x94562b);
      if (j || i % 3 !== 0)
        b.pole(
          x + 0.11,
          h + 0.088,
          z,
          0.118,
          0.028,
          i % 3 === 1 ? 0xd89b5a : 0xa55929,
        );
    }
  }
  pane(
    b,
    x + 0.368,
    y + 0.852,
    313.709,
    2.169,
    0.563,
    t.insideGlass,
    0xffffff,
    E,
  );
  b.box(x + 0.376, y + 0.821, 313.715, 0.053, 0.024, 2.189, 0xb99868);
  b.box(x + 0.377, y + 0.578, 313.716, 0.082, 0.092, 2.197, 0xa36e47);
  b.box(x - 0.061, y + 1.257, 311.959, 0.203, 0.118, 0.235, ink);
  b.box(x - 0.061, y + 1.423, 311.959, 0.087, 0.123, 0.088, ink);
  b.box(x - 0.061, y + 1.529, 311.959, 0.041, 0.259, 0.383, ink, 0, 0, -0.114);
  for (const z of [313.215, 313.396, 313.577])
    b.pole(x + 0.156, y + 1.281, z, 0.151, 0.137, 0x95613a);
  b.box(x + 0.031, y + 1.319, 314.191, 0.255, 0.255, 0.053, cream);
  for (const z of [311.513, 312.766, 314.117]) {
    b.pole(x, y + 2.907, z, 0.02, 0.981, ink);
    b.pole(x, y + 2.526, z, 0.239, 0.338, 0x925532);
    b.pole(x, y + 2.35, z, 0.203, 0.047, cream, 0, 0, 0, t.lit);
  }
  b.sign(
    -51.196,
    y + 2.42,
    314.232,
    1.488,
    0.224,
    E,
    "ES COFFEE SHOP",
    "#3e4935",
    "#ece7ce",
  );
  obstacle(b, x, y, 312.912, 0.836, 3.991, 1.215);
  obstacle(b, -54.733, y, 312.553, 0.806, 4.347, 1.077);
}
function sofa(b, { x, y, z, a, width }) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const box = (u, h, v, w, H, d, m) =>
    b.box(x + c * u + s * v, y + h, z - s * u + c * v, w, H, d, m, a);
  box(0, 0.219, 0, width, 0.314, 0.879, 0x222824);
  box(0, 0.588, -0.307, width - 0.018, 0.804, 0.267, 0x252626);
  for (const j of [-1, 1]) {
    box(j * (width / 2 - 0.078), 0.445, 0.027, 0.154, 0.473, 0.806, 0x302e29);
    box(
      j * (width - 0.28) * 0.25,
      0.391,
      0.123,
      (width - 0.342) * 0.5,
      0.151,
      0.644,
      0x343332,
    );
    box(
      j * (width - 0.28) * 0.25,
      0.735,
      -0.208,
      (width - 0.344) * 0.5,
      0.499,
      0.202,
      0x333232,
    );
  }
  b.contact(x, z, width + 0.521, 1.418, y + 0.009, a);
  obstacle(
    b,
    x,
    y,
    z,
    Math.abs(c) < 0.6 ? 0.828 : width,
    Math.abs(c) < 0.6 ? width : 0.828,
    0.883,
  );
}
function lounge(b) {
  b.box(-35.874, one + 1.818, 309.331, 0.046, 3.632, 6.556, 0xb7c17f);
  // Carry the opening through the green finish above the two entrance leaves.
  for (const [l, r, h] of [
    [-51.271, -47.641, 0],
    [-47.641, -45.482, 2.489],
    [-45.482, -35.884, 0],
  ])
    b.box(
      (l + r) / 2,
      one + (3.619 + h) / 2,
      312.643,
      r - l,
      3.619 - h,
      0.044,
      0xa9b476,
    );
  b.box(-35.92, one + 1.602, 309.079, 0.068, 1.546, 4.898, 0xb2b6ab);
  b.box(-35.964, one + 1.598, 309.079, 0.046, 1.461, 4.805, 0xdde2df);
  b.box(-35.998, one + 0.867, 309.078, 0.147, 0.049, 4.803, 0x8e9188);
  for (const x of [-49.677, -46.118, -42.587, -39.067, -36.448]) {
    b.box(x, one + 3.323, 309.456, 0.265, 0.485, 6.559, cream);
    b.box(x + 0.34, one + 3.027, 309.435, 0.215, 0.133, 5.874, cream);
    b.box(
      x + 0.34,
      one + 2.95,
      309.435,
      0.184,
      0.03,
      5.799,
      cream,
      0,
      0,
      0,
      t.sidelight,
    );
  }
  for (const x of [-49.012, -46.539, -44.066, -41.61, -39.133, -36.665]) {
    b.box(x, one + 0.312, 306.175, 1.822, 0.489, 0.206, 0xdbd5c7);
    b.box(x, one + 0.568, 306.174, 1.849, 0.038, 0.227, 0x949694);
  }
  b.box(-51.031, one + 0.486, 308.414, 0.496, 0.941, 3.316, 0xc6a677);
  b.box(-51.014, one + 0.973, 308.411, 0.568, 0.068, 3.358, ink);
  for (let i = 0; i < 3; i++) {
    b.box(
      -50.993,
      one + 1.273,
      307.267 + i * 1.034,
      0.421,
      0.458,
      0.765,
      0x252c2b,
    );
    b.box(
      -50.774,
      one + 1.286,
      307.17 + i * 1.034,
      0.034,
      0.348,
      0.479,
      0x3e4a48,
    );
    b.box(
      -50.765,
      one + 1.273,
      307.543 + i * 1.034,
      0.04,
      0.379,
      0.158,
      0xbfc3bb,
    );
  }
  for (let j = 0; j < 2; j++)
    b.box(
      -51.02,
      one + 1.627 + j * 0.437,
      308.381,
      0.437,
      0.044,
      3.354,
      0xbd9161,
    );
  planter(b, -50.976, one + 1.652, 307.563, 0.138);
  for (const v of [306.803, 309.037]) {
    for (let i = 0; i < 8; i++)
      b.box(
        -51.062,
        one + 1.793,
        v + i * 0.077,
        0.198,
        0.254 + (i % 3) * 0.033,
        0.069,
        [0x42526b, 0x929580, 0x885245, 0x7f8c5a][i % 4],
      );
  }
  obstacle(b, -51.02, one, 308.414, 0.565, 3.317, 0.982);
  b.box(-46.094, one + 0.276, 308.446, 0.818, 0.489, 2.472, 0x65553e);
  b.box(-46.094, one + 0.552, 308.446, 0.827, 0.064, 2.494, 0xc29a64);
  planter(b, -46.086, one + 0.584, 308.467, 0.21);
  obstacle(b, -46.096, one, 308.447, 0.829, 2.479, 0.587);
  deskBike(b, -36.447, one, 309.621, Math.PI);
}
export function studentSpaces(b) {
  const store = outlets.EV1[0];
  b.actions.push({
    building: "EV1",
    store,
    name: "Order at " + store.name,
    x: -53.26,
    y: one,
    z: 311.959,
    face: E,
  });
  detail(
    b,
    "EV1 138 · ES Coffee Shop",
    -53.239,
    one + 1,
    312.446,
    22,
    shop,
    one - 0.361,
    one + 4.322,
  );
  detail(b, "EV1 139 · ESS lounge", -43.602, one + 1, 309.431, 27, lounge);
  for (const s of ev1Sofas) sofa(b, s);
  detail(b, "EV1 325 · graduate lounge", 1.036, three + 1, 320.613, 23, (g) => {
    deskBike(g, 5.357, three, 319.081, E);
    planter(g, 5.745, three, 320.864, 0.535);
    g.box(1.963, three + 1.626, 317.848, 1.452, 0.934, 0.131, ink);
    g.box(1.963, three + 1.636, 317.919, 1.398, 0.872, 0.018, 0x273435);
    for (const z of [319.549, 322.812])
      for (const x of [-1.88, 1.516, 5.19]) {
        g.box(x, three + 2.86, z, 1.66, 0.091, 0.282, cream);
        g.box(
          x,
          three + 2.801,
          z,
          1.582,
          0.041,
          0.234,
          cream,
          0,
          0,
          0,
          t.sidelight,
        );
      }
    g.box(-1.827, three + 1.603, 322.481, 2.438, 1.382, 0.069, 0xe4e5d7);
  });
}
