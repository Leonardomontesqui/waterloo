import { meetingWells } from "./student-atrium.js";
import { PI, textures as t } from "./build";
import { axes } from "./plan";
import {
  card,
  taskLight,
  spot,
  closedBay,
  oak,
  chalk,
  frame,
  white,
} from "./student-room";
import { rectangle } from "./student-market";
import { eventFronts, union, mainLevel } from "./student-floor";
import {
  tiledBrick,
  checkout,
  noticeboard,
  sortingStation,
} from "./student-displays";
import { hallSeating } from "./student-hall-seating";
import { maple } from "./door-panels";

const centre = -3.735;
const side = PI / 2;
function broadloom() {
  // The hall has a light woven ground crossed by dark interlocking S curves.
  // Use the original carpet normal under two different widths of tufting.
  const m = t.broadloom.clone();
  m.color.setRGB(1.422, 1.212, 0.892);
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
    vec2 loopPos = vMapUv*3.321;
    vec2 tile = fract(loopPos);
    float distanceToArc=abs(min(length(tile),length(vec2(1.)-tile))-.5);
    float fw=clamp(fwidth(loopPos.x)+fwidth(loopPos.y),.002,.32);
    float yarn=1.-smoothstep(.033-.5*fw,.033+.5*fw,distanceToArc);
    float hairline=1.-smoothstep(.012-.5*fw,.012+.5*fw,abs(distanceToArc-.094));
    diffuseColor.rgb*=mix(1.-yarn*.53-hairline*.251,.92,smoothstep(.146,.32,fw));`,
    );
  };
  return m;
}
function frieze(g, w, h) {
  // Interlocking silhouettes under the slit windows. Give the cut edges
  // their narrow brown reveals and the lower casting its shadow.
  g.fillStyle = "#afa99d";
  g.fillRect(0, 0, w, h);
  const greys = ["#645e59", "#383839", "#242528", "#8c847b", "#bcb6aa"];
  for (let i = -1; i < 10; i++) {
    g.save();
    g.translate(((i + 0.47) * w) / 9, h * 0.5);
    g.scale(w / 9, h);
    if (i % 2) g.rotate(PI);
    g.beginPath();
    g.moveTo(-0.21, -0.47);
    g.lineTo(0.21, -0.47);
    g.bezierCurveTo(0.17, -0.18, 0.26, -0.12, 0.49, -0.12);
    g.lineTo(0.49, -0.35);
    g.bezierCurveTo(0.72, -0.34, 0.66, 0.11, 0.21, 0.068);
    g.lineTo(0.25, 0.305);
    g.quadraticCurveTo(0.24, 0.462, 0, 0.454);
    g.quadraticCurveTo(-0.235, 0.455, -0.22, 0.34);
    g.lineTo(-0.21, 0.176);
    g.bezierCurveTo(-0.54, 0.139, -0.58, 0.022, -0.58, -0.22);
    g.lineTo(-0.448, -0.22);
    g.quadraticCurveTo(-0.446, 0.021, -0.21, -0.009);
    g.closePath();
    g.fillStyle = greys[[1, 4, 3, 2, 2, 3, 4, 1, 0, 2, 3][i + 1]];
    g.lineWidth = 0.022;
    g.strokeStyle = i % 3 === 0 ? "#9c5b38" : "#494341";
    g.stroke();
    g.fill();
    g.restore();
  }
}
function hallSound(b, y) {
  // Compact flown speaker cluster with an angled face below the middle
  // drums. Keep the projector and screen tracks clear of the light lenses.
  b.box(0, y + 7.147, centre, 0.096, 1.815, 0.093, 0x232323);
  b.box(0, y + 6.377, centre, 0.878, 0.051, 0.878, frame);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3,
      { point } = axes(0, centre, a);
    const [x, z] = point(0, 0.465);
    b.box(x, y + 6.165, z, 0.392, 0.633, 0.331, 0x282828, a, 0.49);
    const [u, v] = point(0, 0.62);
    b.box(u, y + 6.083, v, 0.334, 0.558, 0.02, 0x17181b, a, 0.49);
  }
  for (const v of [centre - 4.31, centre + 4.31]) {
    b.box(0, y + 7.495, v, 0.07, 1.714, 0.076, frame);
    b.box(0, y + 6.662, v, 0.682, 0.228, 0.542, 0xcdc9ba);
    b.pole(0.134, y + 6.64, v + 0.259, 0.151, 0.101, 0x343539, 0, PI / 2);
  }
  for (const u of [-6.686, 6.686]) {
    b.box(u, y + 7.661, centre, 0.171, 0.192, 11.886, 0xdedbd0);
    for (const v of [-5.37, 0, 5.37])
      b.box(u, y + 8.001, centre + v, 0.063, 0.582, 0.066, frame);
  }
}

function arcade(b) {
  const y = -mainLevel;
  b.floor(rectangle(-10.656, -14.479, 10.676, 7.004), 0.011, broadloom());
  for (const [angle, d] of [
    [0, 10.755],
    [PI, 10.755],
    [side, 10.684],
    [-side, 10.684],
  ]) {
    const { point } = axes(0, centre, angle);
    // The north lintel spans both doors. Its two lower piers flank
    // the whole opening instead of running through the door leaves.
    const inner = angle === PI ? 3.221 : 1.662;
    for (const u of [-8.23, -inner, inner, 8.23]) {
      b.walls.add(point(u, d - 0.718), point(u, d + 0.049), 0.207);
    }
    for (const edge of [-1, 1]) {
      const [x, z] = point(4.962 * edge, d - 0.335);
      const panel = b.panel(x, y + 3.853, z, 6.096, 1.109, angle + PI, frieze);
      // Recessed panels sit behind the projecting column heads.
      panel.material.toneMapped = false;
      for (const u of [2.269, 4.941, 7.47]) {
        const [X, Z] = point(edge * u, d - 0.37);
        b.box(X, y + 3.866, Z, 0.015, 1.156, 0.035, 0x6b6152, angle);
      }
    }
  }
  hallSound(b, y);
  hallSeating(b, centre);
}
function panelled(b) {
  const Maple = maple().clone();
  Maple.color.setRGB(1.278, 1.09, 0.84);
  Maple.normalScale.setScalar(0.136);
  Maple.userData.scale = 1.861;
  for (const { v, d, left, right, width } of eventFronts) {
    const half = width / 2;
    for (const [x0, x1] of [
      [-10.8245, left - half],
      [left + half, right - half],
      [right + half, 10.6375],
    ]) {
      const a = [x0, v], c = [x1, v];
      b.walls.add(a, c, 0.08);
      b.line(a, c, (3.913 + 0.142) / 2, 0.16, 3.913 - 0.142, oak);
      b.line(a, c, 0.071, 0.187, 0.142, 0x8b8880);
      b.wall(
        [d > 0 ? x0 : x1, v + d * 0.091],
        [d > 0 ? x1 : x0, v + d * 0.091],
        0.142,
        3.264,
        Maple,
      );
      b.box(
        (x0 + x1) / 2,
        1.211,
        v + d * 0.098,
        x1 - x0,
        0.008,
        0.016,
        0x886943,
      );
      for (let x = x0 + 1.209; x < x1 - 0.08; x += 1.209)
        b.box(x, 1.666, v + d * 0.095, 0.008, 3.064, 0.009, 0x9a754c);
    }
    for (const u of [left, right]) {
      b.box(u, 3.223, v, width, 1.395, 0.164, oak);
      b.wall(
        [u - d * half, v + d * 0.097],
        [u + d * half, v + d * 0.097],
        2.626,
        0.754,
        Maple,
      );
      b.box(u, 2.584, v, width + 0.068, 0.066, 0.205, frame);
      b.box(u, 2.799, v - d * 0.147, 0.372, 0.165, 0.108, frame);
      b.sign(
        u,
        2.799,
        v - d * 0.211,
        0.358,
        0.148,
        d > 0 ? PI : 0,
        "EXIT",
        "#ad391f",
        "#fffcec",
      );
      b.sign(
        u + Math.sign(u) * (half + 0.246),
        1.523,
        v + d * 0.12,
        0.38,
        0.175,
        d < 0 ? PI : 0,
        u < 0 ? "1120" : "1121",
      );
      spot(b, u, 3.061, v + d * 1.021);
    }
    const a = d < 0 ? PI : 0;
    card(
      b,
      0.006,
      1.627,
      v + d * 0.151,
      0.921,
      1.612,
      a,
      "WATERLOO",
      "Clubs",
      "STUDENT LIFE CENTRE",
      d < 0 ? "#e47c65" : "#bebea4",
      "#2e1f31",
    );
  }
  for (const u of [-10.728, 10.541]) {
    const [{ v: north }, { v: south }] = eventFronts;
    const a = [u, north + 0.08], c = [u, south - 0.08];
    b.walls.add(a, c, 0.0965);
    b.line(a, c, (3.904 + 0.142) / 2, 0.193, 3.904 - 0.142, 0xaca395);
    b.line([u, north + 0.0935], [u, south - 0.0935], 0.071, 0.22, 0.142, 0x8b8880);
  }
  b.floor(rectangle(-10.652, -24.892, 10.424, -14.643), 0.008, broadloom());
  b.box(-0.103, 3.247, -19.818, 21.204, 0.183, 10.16, chalk);
  for (const u of [-8.53, -4.323, -0.134, 4.083, 8.223]) {
    for (const v of [-22.96, -19.711, -16.747])
      taskLight(b, u, 3.142, v, 2.448);
  }
  // The paired rooms in the original plan open into one event space.
  for (const x of [-9.711, 9.535]) {
    for (const z of [
      -23.064, -22.342, -21.62, -20.898, -20.176, -19.454, -18.732, -18.01,
      -17.288, -16.566,
    ]) {
      b.box(x, 0.784, z, 1.439, 0.072, 0.694, 0xb4a38a);
      for (const s of [-0.649, 0.649])
        b.box(x + s, 0.391, z, 0.046, 0.782, 0.495, frame);
    }
    b.walls.rect(x, -19.808, 1.442, 7.221, false);
  }
  for (const v of [-28.412, -26.196]) {
    b.box(-0.829, 3.264, v, 25.664, 0.267, 2.212, chalk);
    for (const u of [-11.416, -6.019, -0.384, 4.986, 10.144])
      spot(b, u, 3.123, v);
  }
  for (let u = -13.227; u <= 11.811; u += 0.6096)
    b.box(u, 3.129, -27.303, 0.013, 0.018, 4.402, 0x7c796c);
  for (const v of [
    -29.011, -28.402, -27.792, -27.182, -26.573, -25.963, -25.354,
  ])
    b.box(-0.828, 3.129, v, 25.553, 0.018, 0.012, 0x7c796c);
}
function printing(b) {
  b.box(-6.304, 1.391, 8.341, 4.43, 2.792, 0.191, 0x333633);
  b.box(-6.304, 2.831, 7.848, 4.461, 0.137, 1.231, 0x394345);
  b.sign(
    -6.304,
    2.223,
    8.232,
    1.44,
    0.278,
    PI,
    "W PRINT",
    "#252523",
    "#ffde52",
  );
  for (const x of [-7.051, -5.497]) {
    b.box(x, 0.437, 7.707, 0.871, 0.862, 0.697, 0x484847);
    b.box(x, 0.536, 7.568, 0.82, 0.618, 0.488, chalk);
    for (const y of [0.39, 0.603, 0.755])
      b.box(x, y, 7.317, 0.763, 0.012, 0.039, frame);
    b.box(x, 1.024, 7.799, 0.744, 0.438, 0.445, 0xe3ddd1);
    b.box(x - 0.322, 1.123, 7.658, 0.201, 0.377, 0.609, 0xd8d3cd);
    b.box(x, 1.278, 7.728, 0.934, 0.13, 0.762, chalk);
    b.box(x, 1.364, 7.732, 0.821, 0.074, 0.591, 0x25282a);
    b.box(x + 0.229, 1.168, 7.257, 0.275, 0.198, 0.079, 0x1a252d, 0, 0.361);
    b.box(x + 0.229, 1.17, 7.207, 0.235, 0.163, 0.021, 0x728996, 0, 0.361);
    b.contact(x, 7.797, 1.61, 1.664);
  }
  b.walls.rect(-6.296, 7.777, 4.482, 1.206);
}
function turnkey(b) {
  // 1112 turns at the end of 1505, south of the double leaf doors of
  // 1510. The wide undercut and lit maple return appear in the WUSA
  // desk photograph. Put the staff side behind the service collider.
  b.box(-15.649, 1.898, 9.737, 0.211, 3.797, 9.452, 0x514436);
  b.wall([-15.536, 14.422], [-15.536, 5.023], 0, 3.307, tiledBrick("#343934"));
  b.box(-15.064, 1.656, 5.04, 1.177, 3.313, 0.154, 0x493c31);
  b.box(-15.036, 1.664, 14.389, 1.224, 3.329, 0.169, 0x4f4b43);
  b.walls.add([-15.538, 5.023], [-15.538, 14.401], 0.098);
  b.box(-13.75, 2.987, 9.72, 3.87, 0.178, 9.372, 0x724d34);
  for (let i = 0; i < 31; i++)
    b.box(-15.501 + i * 0.121, 2.894, 9.72, 0.012, 0.018, 9.303, 0x412c25);
  b.box(-13.057, 2.814, 8.665, 0.046, 0.086, 7.15, 0x1b1b21);
  for (const v of [5.614, 7.931, 9.603, 11.245]) {
    b.pole(-13.057, 2.695, v, 0.134, 0.213, 0x232427);
    b.pole(-13.057, 2.586, v, 0.118, 0.011, white, 0, 0, 0, t.lit);
  }
  b.walls.rect(-14.196, 8.604, 2.742, 7.115);
  b.box(-13.193, 0.534, 8.607, 0.631, 0.954, 7.084, 0x8d683e);
  b.box(-13.194, 0.064, 8.607, 0.561, 0.116, 7.034, 0x252527);
  for (let i = 0; i < 10; i++)
    b.box(-12.865, 0.516, 5.424 + i * 0.707, 0.039, 0.832, 0.692, 0xad804e);
  b.box(-14.546, 0.537, 11.828, 2.026, 1.052, 0.645, 0x97744f);
  b.box(-13.194, 1.055, 8.584, 0.819, 0.178, 7.312, 0xaf6b34);
  b.box(-14.565, 1.055, 11.848, 1.931, 0.172, 0.788, 0xb36b37);
  b.box(-12.839, 0.955, 8.582, 0.037, 0.028, 7.231, 0xefa152);
  b.box(-13.198, 1.15, 8.582, 0.715, 0.015, 7.199, 0x292b2c);
  b.box(-14.61, 1.149, 11.847, 2.102, 0.013, 0.692, 0x363638);
  for (const z of [5.612, 7.153]) checkout(b, -13.165, 1.157, z, side);
  for (let i = 0; i < 10; i++) {
    const x =
      i < 7 ? -13.175 + Math.sin(i * 4) * 0.062 : -13.698 - (i - 7) * 0.36;
    const z = i < 7 ? 7.957 + i * 0.55 : 11.858;
    const h = i < 5 ? 0.014 + i * 0.009 : 0.077 + 0.015 * (i % 3);
    const a = Math.cos(i * 14.7) * 0.135;
    b.box(x, 1.156 + h * 0.5, z, 0.361, h, 0.263, 0xddd0bb, a);
    b.box(
      x,
      1.16 + h,
      z,
      0.368,
      0.008,
      0.267,
      [0xe7ad42, 0x355770, 0x7a4e3c, 0xbdb9a8][i % 4],
      a,
    );
    b.box(x + 0.121, 1.167 + h, z, 0.053, 0.006, 0.198, 0xe5d6b1, a);
  }

  // Kitchenette, staff lockers, timepiece, AED and notice strip.
  b.box(-15.193, 0.471, 10.186, 0.615, 0.933, 2.681, 0xa19889);
  b.box(-15.178, 0.964, 10.182, 0.692, 0.069, 2.702, 0xddd0bd);
  b.box(-15.201, 1.002, 10.707, 0.47, 0.016, 0.787, 0x555958);
  b.pole(-15.437, 1.113, 10.663, 0.036, 0.227, 0xc0c0bb);
  b.box(-15.343, 1.232, 10.663, 0.227, 0.044, 0.037, 0xc0c0bb);
  b.box(-15.311, 1.859, 9.951, 0.376, 0.871, 1.745, 0xdbd4c3);
  b.box(-15.218, 1.419, 9.953, 0.216, 0.024, 1.672, white, 0, 0, 0, t.lit);
  b.panel(
    -15.118,
    1.865,
    9.956,
    1.68,
    0.838,
    side,
    (g, w, h) => noticeboard(g, w, h, 4, 6, "#c2b8a7"),
    256,
  );
  b.box(-15.468, 2.487, 10.72, 0.11, 0.338, 1.782, 0x1e2231);
  b.panel(
    -15.401,
    2.487,
    10.72,
    1.749,
    0.316,
    side,
    (g, w, h) => {
      g.fillStyle = "#22293a";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#e7effd";
      g.beginPath();
      g.arc(h * 0.54, h * 0.5, h * 0.367, 0, PI * 2);
      g.fill();
      g.fillStyle = "#243756";
      g.font = "bold italic " + h * 0.72 + "px Georgia";
      g.fillText("i", h * 0.406, h * 0.733);
      g.font = "bold " + h * 0.731 + "px Arial";
      g.lineWidth = h * 0.025;
      g.strokeStyle = "#e2edff";
      g.strokeText("TURNKEY DESK", h * 1.016, h * 0.762, w - h * 1.112);
    },
    384,
  );
  b.box(-15.411, 1.837, 11.287, 0.231, 0.342, 0.249, 0xcec4b3);
  b.box(-15.286, 1.86, 11.288, 0.032, 0.21, 0.181, 0xf1ebe0);
  b.box(-15.45, 1.685, 12.738, 0.171, 0.559, 0.498, 0xf1eee2);
  b.sign(-15.355, 1.688, 12.738, 0.373, 0.362, side, "AED", "#355947");
  b.pole(-15.456, 2.395, 9.146, 0.39, 0.128, 0x18191b, 0, 0, side);
  b.pole(-15.38, 2.395, 9.146, 0.345, 0.032, 0xe3dfcf, 0, 0, side);
  b.box(-15.354, 2.458, 9.146, 0.017, 0.128, 0.015, 0x222221);
  b.box(-15.354, 2.412, 9.217, 0.019, 0.016, 0.144, 0x222221, 0.02, -0.31);

  b.box(-15.463, 1.134, 8.218, 0.181, 2.268, 0.916, 0xd7cdbf);
  b.box(-15.366, 1.31, 8.202, 0.037, 1.343, 0.673, 0x525452);
  b.box(-15.321, 1.924, 6.995, 0.147, 0.731, 1.173, frame);
  b.panel(
    -15.238,
    1.924,
    6.995,
    1.107,
    0.666,
    side,
    (g, w, h) => {
      g.fillStyle = "#122849";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffd23c";
      g.fillRect(w * 0.064, h * 0.137, w * 0.185, h * 0.036);
      g.font = "900 " + h * 0.177 + "px Arial";
      g.fillText("WUSA", w * 0.061, h * 0.395);
      g.fillStyle = "#eeefed";
      g.font = "bold " + h * 0.091 + "px Arial";
      for (const [i, line] of [
        "Lost & Found",
        "Room bookings",
        "Tickets • Transit",
      ].entries())
        g.fillText(line, w * 0.069, h * (0.555 + 0.137 * i));
      g.fillStyle = "#5cb1b3";
      g.beginPath();
      g.arc(w * 0.96, h * 0.898, h * 0.542, 0, PI * 2);
      g.fill();
      g.fillStyle = "#122849";
      g.font = "bold " + h * 0.211 + "px Arial";
      g.fillText("24/7", w * 0.694, h * 0.855);
    },
    256,
  );
  b.box(-15.419, 1.557, 5.792, 0.204, 0.913, 0.731, 0x49352b);
  b.panel(
    -15.306,
    1.556,
    5.792,
    0.685,
    0.86,
    side,
    (g, w, h) => noticeboard(g, w, h, 2, 1),
    144,
  );
}

function communityWall(b) {
  // 1812 and 1813 are entered from the lower side. The Great Hall side
  // is an uninterrupted display wall with two pinboards and a central
  // glazed case, visible between the columns in UW's 1122 photograph.
  b.wall([14.953, -7.214], [14.953, 6.728], 0, 3.215, tiledBrick("#493a30"));
  b.box(14.826, 2.579, -0.231, 0.294, 0.337, 13.955, 0x372d27);
  b.box(14.724, 2.382, -0.231, 0.118, 0.046, 13.871, 0xfff2ce, 0, 0, 0, t.lit);
  b.box(14.826, 0.921, -0.221, 0.184, 0.092, 13.914, 0x4d4439);
  for (const [v, w, color] of [
    [-4.492, 4.948, "#292b2c"],
    [-0.095, 3.632, "#9a7650"],
    [4.071, 4.316, "#c29c31"],
  ]) {
    b.box(14.873, 1.664, v, 0.174, 1.404, w + 0.086, 0x353435);
    b.panel(
      14.775,
      1.664,
      v,
      w,
      1.328,
      -side,
      (g, W, H) => {
        const draw = (n, seed, background) => {
          g.save();
          noticeboard(g, W * 0.63, H, n, seed, background);
          g.restore();
        };
        g.fillStyle = color;
        g.fillRect(0, 0, W, H);
        if (v < -1) {
          g.fillStyle = "#a3a396";
          g.fillRect(W * 0.589, 0, W * 0.008, H);
          draw(6, 0, color);
        } else if (v > 1) {
          g.save();
          g.translate(0.321 * W, 0);
          draw(5, 6, color);
          g.restore();
        } else {
          g.fillStyle = "#6b5640";
          g.fillRect(W * 0.49, 0, W * 0.02, H);
          for (let i = 0; i < 6; i++) {
            const x = W * (0.063 + 0.155 * i);
            g.fillStyle = i === 4 ? "#faaf45" : "#dbd5c8";
            g.fillRect(x, H * 0.126, W * 0.133, H * 0.767);
            g.fillStyle = "#4d4c43";
            g.fillRect(x + W * 0.016, H * 0.232, W * 0.103, H * 0.21);
            for (let j = 0; j < 5; j++)
              g.fillRect(
                x + W * 0.016,
                H * (0.512 + j * 0.056),
                W * 0.092,
                H * 0.012,
              );
          }
        }
      },
      512,
    );
  }
  sortingStation(b, 9.734, -10.091, -side);
  sortingStation(b, -9.748, -10.091, side);
  // The display and short painted masonry return are visible in the
  // WUSA route from 1510. Keep the floor beside the desk unimpeded.
  b.box(-14.865, 1.61, 13.296, 0.302, 3.222, 2.341, 0x67503b);
  b.walls.add([-14.784, 12.131], [-14.784, 14.472], 0.088);
  b.box(-14.652, 1.677, 12.928, 0.179, 1.392, 1.693, frame);
  b.panel(
    -14.541,
    1.677,
    12.928,
    1.637,
    1.338,
    side,
    (g, w, h) => noticeboard(g, w, h, 4, 3, "#b5a26b"),
    256,
  );
  b.sign(-14.637, 2.591, 13.247, 1.388, 0.209, side, "↑  WUSA OFFICE");
}

export function greatHall(b, world) {
  arcade(b);
  panelled(b);
  printing(b);
  turnkey(b);
  // 1505, 1510 and the short cross-corridor in front of 1501.
  for (const [l, n, r, s] of [
    [-26.42, -6.682, -14.754, 0.717],
    [-26.42, 5.039, -15.632, 7.631],
    [-25.145, 7.641, -15.632, 9.911],
    [-26.659, 9.947, -15.632, 19.213],
    [-19.291, -24.94, -15.564, -18.41],
    [-19.291, -18.41, -14.775, -6.677],
    [-31.85, -24.974, -19.352, -9.211],
    [-14.811, 14.524, -1.01, 19.225],
    [-9.939, 19.289, -1.036, 25.212],
    [14.978, -7.155, 20.634, 6.689],
  ]) {
    b.box((l + r) * 0.5, 1.987, (n + s) * 0.5, r - l, 3.974, s - n, 0xb9ad9b);
    b.walls.rect((l + r) * 0.5, (n + s) * 0.5, r - l, s - n);
  }
  for (const v of [-17.092, -10.38, -6.24, -4.433, -2.655])
    closedBay(b, -14.767, v, 1.064, side, "", 0x896647);
  closedBay(b, -24.118, 0.722, 0.962, 0, "1803");
  closedBay(b, -24.315, 5.037, 1.026, PI, "1801");
  closedBay(b, -4.827, 14.47, 1.078, PI, "1102");
  communityWall(b);
  // The two short links behind the MPR are open to the gallery above.
  // Return the corridor soffit into each opening and leave the wall
  // reveal visible up to the slab. There is no suspended grid in the void.
  for (const [[left, front], [right], [, rear]] of meetingWells) {
    const x = left < 0 ? -12.722 : 12.653;
    b.box(x, 3.187, (11.491 + rear) / 2, 4.055, 0.205, 11.491 - rear, chalk);
    b.box(x, 3.187, (-24.949 + front) / 2, 4.055, 0.205, 24.949 + front, chalk);
    for (const v of [front - 0.061, rear + 0.061])
      b.box(x, 3.485, v, 4.055, 0.803, 0.124, chalk);
    const inside = left < 0 ? right + 0.162 : left - 0.162;
    b.box(inside, 3.574, (front + rear) / 2, 0.339, 0.996, rear - front, chalk);
    for (const v of [
      -16.611, -13.395, -10.179, -6.963, -3.747, -0.531, 2.685, 5.901, 9.117,
    ])
      spot(b, x, 3.066, v);
  }
  b.box(-1.493, 3.223, 10.703, 18.248, 0.204, 7.375, chalk);
  for (const x of [-8.16, -5.495, -2.83, -0.165, 2.5, 5.165]) {
    spot(b, x, 3.105, 9.433);
    spot(b, x, 3.105, 12.114);
  }
  b.box(-20.627, 2.968, 2.875, 11.848, 0.209, 4.337, chalk);
  for (const x of [-24.219, -20.559, -16.899]) spot(b, x, 2.851, 2.89);
  b.sign(-14.417, 2.594, 2.881, 2.29, 0.241, -side, "GREAT HALL    ↑");
  const [x, z] = union.point(-5.388, -3.735);
  world.actions.push({
    building: "SLC",
    x,
    z,
    y: mainLevel,
    name: "Meet friends at the SLC",
  });
}
