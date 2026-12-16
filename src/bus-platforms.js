import { textures as t, PI } from "./build.js";
import { eastGrade } from "./east-grade.js";

// Roof starts and lengths were read from the 2024 ortho. The double
// canopy faces the railway at the west end. The south side starts
// one bay later, at the bend in the walk along the pond. East of the
// parking entrance the two platforms have matching breaks.
const angle = 0.0236;
// prettier-ignore
const roofs=[
 // x, z, projected length, platform, freestanding piers, screens, benches
 [329.42,-190.97,40.27,3,[2.226,10.351,26.317,34.588],[18.148],[6.271,30.498]],
 [371.39,-191.98,40.25,3,[4.015,12.05,28.176,36.182],[20.003],[8.046,32.191]],
 [351.017,-170.523,61.174,4,[2.61,17.82,25.488,33.268,40.926,56.885],[10.115,48.897],[22.212,37.13]],
 [458.191,-193.805,40.413,5,[2.82,18.723,26.73,34.79],[10.863],[22.77]],
 [500.063,-194.798,40.561,5,[3.45,11.428,27.48,35.467],[19.416],[31.485]],
 [459.041,-172.941,40.363,6,[2.314,10.443,26.531,34.582],[18.565],[6.27,30.505]],
 [501.012,-173.942,40.199,6,[3.752,11.798,27.857,35.921],[19.827],[7.814,31.807]],
];
export function busPlatforms(b) {
  flags(b);
  // The tall standards at the end of each roof cantilever over the
  // concrete pad. Keep the lamps outside the clear pedestrian route.
  for (const [x, z, side] of [
    [322.401, -186.936, 1],
    [347.172, -173.364, -1],
    [413.383, -191.594, 1],
    [415.109, -173.71, -1],
    [454.698, -192.376, 1],
    [455.721, -174.842, -1],
    [542.432, -194.629, 1],
    [543.191, -177.078, -1],
  ]) {
    const h = eastGrade(x, z);
    b.box(x, h + 3.275, z, 0.102, 6.525, 0.106, 0x8b9495);
    b.box(x, h + 0.155, z, 0.287, 0.271, 0.282, 0x99958c);
    b.box(x, h + 5.938, z + side * 1.191, 0.063, 0.061, 2.418, 0x7b8386);
    b.box(
      x,
      h + 6.155,
      z + side * 0.712,
      0.034,
      0.038,
      1.496,
      0x7b8386,
      0,
      0.292 * side,
    );
    b.box(x, h + 5.915, z + side * 2.487, 0.349, 0.133, 0.798, 0x434e55);
    b.walls.add([x, z], [x, z], 0.086, false);
  }
  const paint = (c) => {
    const m = t.painted.clone();
    m.color.set(c);
    m.metalness = 0.18;
    m.roughness = 0.58;
    return m;
  };
  const fascia = paint(0xdcdedf),
    gold = paint(0xeaa938),
    trim = paint(0x697076);
  const alu = 0xbdc0bc;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  for (const [x, z, len, platform, piers, screens, benches] of roofs) {
    const side = platform % 2 ? 1 : -1;
    const at = (u, v) => [x + c * u + s * v, z - s * u + c * v];
    const h = (u) => eastGrade(...at(u, 0));
    const vtx = (u, y, v) => {
      const [X, Z] = at(u, v);
      return [X, y + h(u), Z];
    };
    const part = (u, y, v, w, H, d, color, m, tilt = 0) => {
      const [X, Y, Z] = vtx(u, y, v);
      b.box(X, Y, Z, w, H, d, color, angle, tilt, 0, m);
    };
    const block = (u, v, U, V, r) =>
      b.walls
        .between(h(u) - 0.36, h(u) + 2.61)
        .add(at(u, v), at(U, V), r, false);
    // The aluminium front pitches back above a narrow grey drip. The
    // yellow liner covers the entire underside including behind the piers.
    const profile = [
      [3.315, -2.422],
      [3.398, -2.437],
      [4.033, -2.24],
      [4.033, 2.24],
      [3.398, 2.437],
      [3.315, 2.422],
    ];
    for (let i = 0; i < profile.length; i++) {
      const a = profile[i],
        q = profile[(i + 1) % profile.length];
      b.face(
        [vtx(0, ...a), vtx(0, ...q), vtx(len, ...q), vtx(len, ...a)],
        [trim, fascia, fascia, fascia, trim, gold][i],
        [
          [0, 0],
          [0, 1],
          [len, 1],
          [len, 0],
        ],
      );
    }
    for (const u of [0, len]) {
      const ring = profile.map(([y, v]) => vtx(u, y, v));
      b.face(
        u ? ring.reverse() : ring,
        fascia,
        profile,
        [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5],
      );
    }
    // Thin flush joints on the fascia and underside. Faces follow the
    // fold, sharing a strip instead of extruding every panel.
    const count = Math.round(len / 2.024);
    for (let i = 1; i < count; i++) {
      const u = (i * len) / count;
      for (const v of [-1, 1]) {
        const a = [3.398, 2.44 * v],
          q = [4.032, 2.243 * v];
        b.face(
          [
            vtx(u - 0.01, ...a),
            vtx(u - 0.01, ...q),
            vtx(u + 0.01, ...q),
            vtx(u + 0.01, ...a),
          ],
          trim,
          [
            [0, 0],
            [0, 1],
            [1, 1],
            [1, 0],
          ],
          v === -1 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
        );
      }
    }
    for (const u of piers) {
      part(u, 1.686, 0, 0.48, 3.287, 0.686, 0xcdcfcb);
      part(u, 0.112, 0, 0.505, 0.147, 0.703, alu);
      part(u, 3.201, 0, 0.525, 0.21, 0.715, 0x959b9e);
      // Light strip is recessed into the soffit ahead of the columns.
      part(u, 3.313, side * 1.648, 3.183, 0.023, 0.082, 0xf7f4d9, t.lit);
      block(u, -0.204, u, 0.204, 0.24);
    }
    for (const u of screens) {
      const rear = -side * 1.221,
        front = side * 0.575;
      part(u, 2.905, -side * 0.311, 5.286, 0.836, 1.941, 0xd5d5d0);
      part(u, 2.476, -side * 0.311, 5.273, 0.034, 1.928, 0x44494a);
      for (const k of [-2.51, 2.51]) {
        part(u + k, 1.233, -side * 0.324, 0.232, 2.495, 1.896, 0xc3c4be);
        block(u + k, rear + side * 0.092, u + k, front, 0.136);
      }
      // Full-height glazing returns toward the boarding edge, leaving
      // an open front and a through route on the parking side.
      const rail = (l, r, y, z, mat, H) =>
        b.wall(at(u + l, z), at(u + r, z), h(u) + y, H, mat);
      rail(-2.396, 2.396, 0.132, rear, t.atrium, 2.32);
      part(u, 0.092, rear, 4.792, 0.101, 0.12, alu);
      for (const k of [-1.21, 0, 1.21])
        part(u + k, 1.266, rear, 0.029, 2.386, 0.043, alu);
      block(u - 2.407, rear, u + 2.407, rear, 0.055);
      for (const k of [-2.355, 2.355]) {
        b.wall(
          at(u + k, rear),
          at(u + k, front),
          h(u) + 0.137,
          2.314,
          t.atrium,
        );
        part(u + k, 1.158, -side * 0.326, 0.036, 0.052, 1.796, 0xf5c02e);
        part(u + k, 0.096, -side * 0.325, 0.094, 0.105, 1.783, alu);
      }
      part(u, 1.158, rear, 4.784, 0.054, 0.044, 0xf5c02e);
      part(u, 1.076, rear, 4.784, 0.017, 0.044, 0xeeaf23);
      const [X, Y, Z] = vtx(u, 2.918, side * 0.678);
      b.panel(
        X,
        Y,
        Z,
        2.418,
        0.537,
        angle + (side < 0 ? PI : 0),
        (g, w, H) => {
          g.fillStyle = "#151b1c";
          g.fillRect(0, 0, w, H);
          g.fillStyle = "#f8f8ef";
          g.fillRect(12, 8, 24, 21);
          g.fillRect(14, 27, 4, 6);
          g.fillRect(30, 27, 4, 6);
          g.fillStyle = "#151b1c";
          g.fillRect(15, 11, 18, 10);
          g.fillStyle = "#f8f8ef";
          g.font = "bold 27px Arial";
          g.textBaseline = "middle";
          g.fillText("Platform " + platform, 45, H * 0.52, w - 51);
        },
        192,
      );
    }
    for (const u of benches) {
      for (const k of [-0.847, 0.847])
        part(u + k, 0.267, -side * 0.16, 0.062, 0.476, 0.516, 0x50595b);
      part(u, 0.486, -side * 0.137, 2.267, 0.076, 0.486, 0x946039);
      for (const y of [0.637, 0.775, 0.913])
        part(
          u,
          y,
          -side * (0.36 + 0.12 * (y - 0.637)),
          2.277,
          0.119,
          0.049,
          0xb97846,
          undefined,
          -side * 0.132,
        );
      for (const k of [-0.865, 0.865])
        part(
          u + k,
          0.719,
          -side * 0.411,
          0.06,
          0.523,
          0.054,
          0x535755,
          undefined,
          -side * 0.132,
        );
      block(u - 1.003, -side * 0.145, u + 1.003, -side * 0.145, 0.262);
    }
  }
}

// GRT uses four platform numbers and five separate boarding stops.
// GO uses a second flag at the east end of platform 6. The dark bands
// below the blue flag are kept clear of the shelter labels.
function flags(b) {
  for (const [x, z, id, routes, side] of [
    [330.357, -189.003, "1260", "31   201", 1],
    [371.013, -189.882, "1262", "13", 1],
    [410.699, -174.357, "1223", "19A  19B   31   91   201", -1],
    [458.583, -191.819, "1264", "30   301R", 1],
    [495.447, -176.429, "1078", "9", -1],
    [540.883, -177.539, "102800", "17   25   30", -1],
  ]) {
    const h = eastGrade(x, z);
    const a = angle + (side * PI) / 2;
    b.box(x, h + 1.565, z, 0.058, 3.087, 0.061, 0x999e9c, a);
    b.box(x, h + 0.131, z, 0.161, 0.184, 0.161, 0xa19c93, a);
    b.box(x, h + 2.604, z, 0.519, 1.027, 0.038, 0x969c99, a);
    const f = id === "102800";
    b.panel(
      x + Math.sin(a) * 0.025,
      h + 2.604,
      z + Math.cos(a) * 0.025,
      0.505,
      1.015,
      a,
      (g, w, H) => {
        g.fillStyle = "#f3f1e9";
        g.fillRect(0, 0, w, H);
        g.fillStyle = f ? "#368448" : "#14517c";
        g.fillRect(0, 0, w, 58);
        g.textAlign = "center";
        g.font = "bold italic 32px Arial";
        g.fillStyle = "#fff";
        g.fillText(f ? "GO" : "GRT", w / 2, 40);
        g.fillStyle = "#1b2225";
        g.fillRect(0, 58, w, 29);
        g.fillStyle = "#fff";
        g.font = "bold 18px Arial";
        g.fillText(id, w / 2, 80);
        g.fillStyle = "#334046";
        g.font = "bold 24px Arial";
        routes
          .split("   ")
          .forEach((r, i) => g.fillText(r, w / 2, 113 + i * 25, w - 7));
      },
      96,
    );
    b.walls.add([x, z], [x, z], 0.063, false);
  }
}
