import { eastGrade } from "./east-grade.js";
import * as T from "three";
import { canvas, PI, textures as t } from "./build";
import { point, sin, cos } from "./island.js";
import { busPlatforms } from "./bus-platforms.js";
import { uptownWalls } from "./ion-uptown-walls.js";
import { allReaders, southReaders } from "./ion-fare.js";
import { parkScenery } from "./ion-park-station.js";
import { parkFences } from "./park-corridor.js";
import { railFences } from "./university-rail.js";
import { railFenceRuns } from "./rail-fence.js";
const metal = 0x737d82;
function routeDiagram(side, index) {
  return (g, w, h) => {
    g.fillStyle = "#e8e9e4";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#0671a2";
    g.fillRect(0, 0, w, 76);
    g.fillStyle = "white";
    g.font = "bold 44px Arial";
    g.fillText("ION   /   Route 301", 32, 55);
    g.fillStyle = "#132938";
    g.font = "bold 32px Arial";
    // An original line diagram. The filmed stop has a full network map.
    for (const [i, name] of [
      "Conestoga",
      "Northfield",
      "Research and Technology",
      "University of Waterloo",
      "Laurier – Waterloo Park",
      side < 0 ? "Willis Way" : "Waterloo Public Square",
      "Allen",
      "Grand River Hospital",
      "Central Station",
      "Fairway",
    ].entries()) {
      const y = 134 + i * 70;
      g.fillStyle = "#0671a2";
      if (i < 9) g.fillRect(64, y, 12, 70);
      g.fillStyle = i === index ? "#e09f1f" : "#15374b";
      g.beginPath();
      g.arc(70, y, 15, 0, 2 * PI);
      g.fill();
      g.fillText(name, 116, y + 11);
    }
    g.fillStyle = "#15374b";
    g.font = "26px Arial";
    g.fillText("Selected stops", 116, h - 33);
  };
}

export function station(b, world, lines, paths = [], city = false) {
  const angle = -Math.atan2(cos, sin);
  // The anchor wall is visible from both sides. Each wayfinding blade
  // identifies the direction of the adjacent running line.
  for (const side of [-1, 1]) {
    const at = (u, y, r, w, h, draw) => {
      const [x, z] = point(u, r * side);
      b.panel(x, y, z, w, h, angle + (side > 0 ? PI : 0), draw, 768);
    };
    at(29.228, 1.56, 0.097, 1.318, 1.853, routeDiagram(side, 3));
    const [infoX, infoZ] = point(29.228, 0.105 * side);
    b.sign(
      infoX,
      2.71,
      infoZ,
      1.87,
      0.24,
      angle + (side > 0 ? PI : 0),
      "ⓘ   Information",
    );
    at(14.17, 4.69, 0.326, 4.29, 0.848, (g, w, h) => {
      g.textAlign = "center";
      g.shadowBlur = 4;
      g.shadowColor = "#101417";
      g.shadowOffsetY = 5;
      g.fillStyle = "#fcfcfa";
      g.font = "bold 60px Arial";
      g.fillText("University of", w / 2, 61, w * 0.58);
      g.fillText("Waterloo", w / 2, 123, w * 0.57);
      g.font = "bold italic 65px Arial";
      g.strokeStyle = "#bdd8f4";
      g.lineWidth = 4;
      for (const [name, x] of [
        ["ion", w * 0.092],
        ["GRT", w * 0.91],
      ]) {
        g.strokeText(name, x, 69, 123);
        g.fillStyle = "#0064a8";
        g.fillText(name, x, 69, 123);
      }
    });
    for (const [u, y, r] of [
      [10.666, 3.079, 0.095],
      [22.58, 2.969, 0.116],
      [30.04, 2.969, 0.116],
    ]) {
      const [x, z] = point(u, r * side);
      b.sign(
        x,
        y,
        z,
        2.296,
        0.329,
        angle + (side > 0 ? PI : 0),
        side < 0 ? "To Fairway   ›››" : "To Conestoga   ›››",
        "#161b20",
        u > 15 ? "#ffb24c" : "#f4f4f6",
      );
    }
  }
  // The north and south blades point to opposite tracks. Face each
  // player arriving on foot, independently of camera orientation.
  for (const dir of [-1, 1]) {
    const [x, z] = point(dir < 0 ? 6.978 : 70.122);
    b.sign(
      x,
      3.105,
      z,
      2.641,
      0.342,
      Math.atan2(dir * sin, dir * cos),
      dir < 0
        ? "↙ To Conestoga     To Fairway ↘"
        : "↙ To Fairway     To Conestoga ↘",
    );
  }
  const platform = b.walls.between(-Infinity, 5.17);
  for (const [from, to, r, low] of [
    [6.196, 6.196, 0.144, true],
    [9.53, 9.53, 0.122],
    [11.99, 16.35, 0.327],
    [16.69, 16.69, 0.118],
    [18.16, 19.58, 0.338, true],
    [20.117, 24.167, 0.481],
    [26.77, 26.77, 0.32],
    [27.604, 28.474, 0.402],
    [28.475, 29.982, 0.123],
    [29.982, 30.85, 0.404],
    [31.81, 31.81, 0.118],
    [36.85, 36.85, 0.118],
    [37.08, 39.85, 0.402],
    [43.6, 43.6, 0.068],
    [44.929, 46.815, 0.127],
    [52.358, 52.358, 0.068],
    [53.732, 55.478, 0.48, true],
    [57.54, 58.95, 0.337, true],
    [60.837, 60.837, 0.068],
    [64.935, 65.421, 0.312, true],
    [70.871, 70.871, 0.144, true],
  ])
    platform.add(point(from), point(to), r, !low);
  for (const u of [20.117, 24.167])
    platform.add(point(u, -1.036), point(u, 1.036), 0.031);
  for (const k of [-1, 1]) {
    const [x, z] = point(45.872, k * 0.119);
    b.panel(x, 1.683, z, 1.714, 1.556, angle + (k > 0 ? PI : 0), (g, w, h) => {
      g.fillStyle = "#00689c";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#00aeca";
      g.beginPath();
      g.arc(w * 0.93, h * 0.92, w * 0.538, 0, 2 * PI);
      g.fill();
      g.fillStyle = "white";
      g.font = "bold italic 51px Arial";
      g.fillText("GRT", 46, 85);
      g.font = "bold 52px Arial";
      g.fillText("Pay before", 46, 199);
      g.fillText("you board", 46, 258);
      g.font = "26px Arial";
      g.fillText("Tap your WatCard on", 46, 337);
      g.fillText("the platform reader.", 46, 373);
    });
  }
  // The two shared masts and the approaches use the measured track datum.
  for (let i = 0; i < 6; i++) {
    const x = 310.88 + i * 0.81;
    for (const z of [-81.17, -81.96]) b.pole(x, 0.44, z, 0.054, 0.88, metal);
    b.tube([x, 0.88, -81.17], [x, 0.88, -81.96], 0.054, metal);
    b.walls.add([x, -81.17], [x, -81.96], 0.036, false);
  }
  approach(b, world, lines, paths);
  uptownWalls(world);
  busPlatforms(world);
  return farePads(b, city ? allReaders : southReaders);
}

function farePads(b, readers) {
  const lights = new Map();
  for (const r of readers) {
    const pitch = r.machine || r.vertical ? 0 : -Math.atan(1 / 0.71);
    const yaw = Math.atan2(r.nx, r.nz);
    const face = b.panel(
      r.x,
      r.y - b.datum,
      r.z,
      r.machine ? 0.41 : 0.131,
      r.machine ? 0.394 : 0.175,
      yaw,
      (g, w, h) => {
        g.fillStyle = r.machine ? "#0d5794" : "#134682";
        g.fillRect(0, 0, w, h);
        g.textAlign = "center";
        g.fillStyle = "white";
        g.font = "bold italic 18px Arial";
        g.fillText(r.machine ? "ION" : "EasyGO", w / 2, 24);
        g.fillStyle = "#dbe3db";
        g.fillRect(8, 34, w - 16, 38);
        g.fillStyle = "#19293e";
        g.font = "bold 11px Arial";
        g.fillText(r.machine ? "Validate trip" : "Tap card", w / 2, 56);
        if (r.machine) {
          g.fillStyle = "white";
          g.fillText("Student pass", w / 2, 96);
        } else {
          g.lineWidth = 4;
          g.strokeStyle = "white";
          g.beginPath();
          g.roundRect(40, 103, 48, 32, 4);
          g.stroke();
          g.fillStyle = "#fafafa";
          g.fillRect(42, 112, 44, 5);
        }
      },
      128,
    );
    face.rotation.set(pitch, yaw, 0, "YXZ");
    const light = new T.Mesh(
      new T.PlaneGeometry(r.machine ? 0.356 : 0.102, r.machine ? 0.04 : 0.017),
      new T.MeshBasicMaterial({ color: 0x57ff9c }),
    );
    light.position.set(0, r.machine ? 0.069 : 0.033, 0.005);
    light.visible = false;
    face.add(light);
    lights.set(r, light);
  }
  let active,
    seconds = 0;
  return {
    blink(r) {
      if (active) active.visible = false;
      active = lights.get(r);
      if (active) active.visible = true;
      seconds = 1.625;
    },
    step(dt) {
      if (active && (seconds -= dt) <= 0) {
        active.visible = false;
        active = null;
      }
    },
  };
}
function approach(b, world, lines, paths) {
  const grid = canvas(64, 64, (g) => {
    g.strokeStyle = "#2e3234";
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(64, 64);
    g.moveTo(64, 0);
    g.lineTo(0, 64);
    g.stroke();
  });
  grid.wrapS = grid.wrapT = T.RepeatWrapping;
  grid.repeat.set(12, 9);
  const mesh = new T.MeshBasicMaterial({
    map: grid,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  parkScenery(world, t, mesh, routeDiagram);
  parkFences(world, lines, mesh);
  // Mesh fence between the track and the stormwater pond, with the path
  // through the west fence at the southern end of the platform.
  for (const [start, end, lateral] of [
    [-12, 91, 6.53],
    [-11, 77, -6.72],
    [82, 99, -6.72],
  ]) {
    const a = point(start, lateral),
      c = point(end, lateral);
    b.line(a, c, 0.107, 0.214, 0.306, 0xa0a6a8);
    b.wall(a, c, 0.22, 1.37, mesh);
    b.line(a, c, 1.61, 0.036, 0.046, 0x212728);
    for (let u = start; u <= end; u += 3.06) {
      const [x, z] = point(u, lateral);
      b.pole(x, 0.83, z, 0.061, 1.66, 0x242628);
    }
    b.walls.add(a, c, 0.09, false).top = 1.66;
  }
  // The fences turn on different radii to clear Laurel Trail and the bank.
  // Leave breaks for the Ring Road steps and the lower E5 approach.
  const fence = (line,brace=false) => {
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        c = line[j],
        y = a[2] ?? eastGrade(a[0], a[1]) ?? 0,
        h = c[2] ?? eastGrade(c[0], c[1]) ?? 0;
      const length = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const at = (f, r) => [
        a[0] + (c[0] - a[0]) * f,
        y + (h - y) * f + r,
        a[1] + (c[1] - a[1]) * f,
      ];
      world.face(
        [at(0, 0.083), at(1, 0.083), at(1, 1.317), at(0, 1.317)],
        mesh,
        [
          [0, 0],
          [length, 0],
          [length, 1.234],
          [0, 1.234],
        ],
      );
      for (const r of [0.076, 1.331])
        world.tube(at(0, r), at(1, r), 0.042, 0x2b2d2e);
      const n = Math.max(1,Math.round(length / 2.83));
      if (brace && (j===1 || j===line.length-1) && length>1.25) {
        const end = j===1 ? 0:1;
        world.tube(at(end,.105),at(end+(end?-1:1)/n,1.307),.034,0x2b2d2e);
      }
      for (let k = j === 1 ? 0 : 1; k <= n; k++) {
        const [x, y, z] = at(k / n, 0.587);
        world.pole(x, y, z, 0.067, 1.626, 0x222527);
        world.pole(x, y + 0.811, z, 0.076, 0.033, 0x494c49);
      }
      world.walls
        .between(Math.min(y, h) - 0.486, Math.max(y, h) + 1.39)
        .add(a, c, 0.062, false).top = 1.33;
    }
  };
  fence([
    point(91, 6.53),
    [332.727, -57.718],
    [335.33, -42.63],
    [336.62, -35.776],
  ]);
  fence([point(99, -6.72), [320.959, -49.6], [323.947, -35.541]]);
  fence([
    [337.819, -27.932],
    [339.14, -20.538],
    [342.996, -1.753],
    [346.342, 10.627],
    [350.794, 25.092],
    [353.17, 32.295],
  ]);
  fence([
    [325.102, -27.731],
    [327.053, -16.829],
    [330.351, -0.657],
    [335.55, 17.832],
    [340.984, 34.047],
  ]);
  fence([
    [343.02, 40.587],
    [347.115, 52.693],
    [351.349, 63.628],
    [356.743, 76.747],
  ]);
  fence([
    [355.258, 38.627],
    [359.735, 51.792],
    [364.241, 63.399],
    [368.787, 74.762],
  ]);
  for (const row of railFences) fence(row,true);
  for (const row of railFenceRuns(lines, world.walls, paths)) fence(row, true);
  // Low, ribbed utility enclosure along Laurel Trail.
  const a = 0.154;
  b.box(304.03, 1.42, -119.3, 3.04, 2.83, 8, 0xbebfb4, a);
  for (const s of [-1, 1]) {
    b.box(
      304.03 + s * 0.77,
      2.91,
      -119.3 - s * 0.119,
      1.64,
      0.092,
      8.27,
      0xcdd1c9,
      a,
      0,
      -s * 0.18,
    );
    b.box(
      304.03 + s * 0.636,
      1.31,
      -119.3 + s * 4.011,
      1.83,
      2.55,
      0.16,
      0x898e88,
      a,
    );
  }
  for (let i = 0; i < 34; i++) {
    const v = i * 0.233 - 3.86;
    b.box(
      305.56 + v * 0.153,
      1.45,
      -119.53 + v * 0.988,
      0.04,
      2.72,
      0.031,
      metal,
      a,
    );
  }
}
