import { factoryRoof } from "./factory-square-roof.js";
import { factoryGrounds, factoryTrees } from "./factory-square-grounds.js";
import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";
import { factoryEntrances } from "./factory-square-entrances.js";

const images = {
  sedge: [11, 15, 3, 2],
  green: [29, 29, 3, 2],
  white: [31, 31, 1, 1],
  tenants: [0, 0, 28, 3],
  trim: [28, 0, 4, 9],
  office: [0, 3, 14, 6],
  entry: [14, 3, 5, 6],
  glass: [19, 3, 9, 6],
  ion: [0, 9, 14, 6],
  number: [14, 9, 5, 3],
  ribs: [19, 9, 7, 3],
  block: [26, 9, 6, 3],
  honey: [14, 12, 8, 5],
  roller: [22, 12, 4, 4],
  bay: [26, 12, 6, 4],
  windows: [0, 15, 9, 5],
  service: [9, 15, 2, 5],
  pave: [11, 17, 4, 4],
  path: [15, 17, 4, 4],
  soil: [19, 17, 4, 4],
  grass: [23, 17, 4, 4],
  cement: [27, 17, 4, 4],
  mural: [0, 21, 24, 4],
  roof: [24, 21, 8, 8],
  sideGlass: [0, 25, 8, 5],
  baySide: [8, 25, 8, 5],
  pane: [20, 25, 4, 4],
  sky: [16, 25, 4, 4],
  spandrel: [0, 30, 8, 2],
  vent: [8, 30, 8, 2],
  panel: [16, 29, 8, 3],
  fan: [24, 29, 5, 3],
};

// Axes run along the long parking face and the two-storey office wing.
// The three roof decks follow the Lake Erie 2018 survey above the court.
const { point: at } = axes(526.752, -1107.225, Math.atan(0.827));
const low = 5.82,
  mid = 8.85,
  high = 10.43;
const eave = 6.19,
  crown = 9.19,
  top = 10.82;
const rim = 0xd3d4cf;

function plans(mesh) {
  const face = (a, b) => mesh.face(at(...a), at(...b));
  const wall = (a, b, y, h, skin, tint) => mesh.wall(at(...a), at(...b), y, h, skin, tint);
  const floor = (ring, y, skin, tint) =>
    mesh.cap(
      ring.map((p) => at(...p)),
      y,
      skin,
      tint,
    );
  function stop(a, b, height = eave, r = 0.053) {
    mesh.collision(at(...a), at(...b), r, -0.21, height);
  }
  function course(a, b, y, h, skin, w = 7.5, tint) {
    const f = face(a, b);
    f.bays(0, f.length, y, h, Math.ceil(f.length / w), 1, skin, 0, tint);
  }
  return { mesh, face, wall, floor, stop, course, at };
}

function roof({ mesh, at }, outline, h, edge, tint) {
  const ring = outline.map((p) => at(...p));
  const inner = ring.map(([x, z], i) => {
    const prev = ring[(i + ring.length - 1) % ring.length],
      next = ring[(i + 1) % ring.length];
    const a = Math.atan2(z - prev[1], x - prev[0]),
      b = Math.atan2(next[1] - z, next[0] - x);
    const r = 0.2 / (1 + Math.cos(a - b));
    return [x + r * (Math.sin(a) + Math.sin(b)), z - r * (Math.cos(a) + Math.cos(b))];
  });
  mesh.cap(inner, h, "roof", tint);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    mesh.wall(inner[j], inner[i], h, edge, 0x797b7c);
    mesh.quad(ring[i], ring[j], inner[j], inner[i], edge, edge, rim);
  }
}

function shell(kit) {
  roof(
    kit,
    [
      [0.54, 118.82],
      [156.23, 118.82],
      [156.23, 0.32],
      [140.78, 0.32],
      [140.78, -10.76],
      [130.68, -10.76],
      [130.68, 0.32],
      [112.39, 0.32],
      [112.39, -9.9],
      [94.48, -9.9],
      [94.48, 0.32],
      [106.87, 0.32],
      [106.87, 60.05],
      [93.56, 60.05],
      [93.56, 78.91],
      [61.12, 78.91],
      [61.12, 42.65],
      [56.04, 42.65],
      [56.04, 0.32],
      [59.28, 0.32],
      [59.28, -4.36],
      [55.18, -4.36],
      [55.18, 0.32],
      [26.09, 0.32],
      [26.09, 8.44],
      [5.24, 8.44],
      [5.24, 112.02],
      [0.54, 112.02],
    ],
    low,
    eave,
    0xf3f3ed,
  );
  roof(
    kit,
    [
      [56.04, 0.32],
      [56.04, 42.65],
      [93.56, 42.65],
      [93.56, 60.05],
      [106.87, 60.05],
      [106.87, 0.32],
    ],
    mid,
    crown,
    0xf1edeb,
  );
  roof(
    kit,
    [
      [3.54, -9.88],
      [3.54, 8.44],
      [26.09, 8.44],
      [26.09, -1.96],
      [14.66, -9.88],
    ],
    high,
    top,
  );
  roof(
    kit,
    [
      [156.23, 0.32],
      [156.23, 124.14],
      [176.24, 124.14],
      [176.24, 0.32],
    ],
    high,
    top,
  );
  const { course, wall } = kit;
  for (const [a, b] of [
    [
      [56.04, 0.32],
      [56.04, 42.65],
    ],
    [
      [56.04, 42.65],
      [61.12, 42.65],
    ],
    [
      [93.56, 60.05],
      [106.87, 60.05],
    ],
    [
      [106.87, 60.05],
      [106.87, 0.32],
    ],
    [
      [106.87, 0.32],
      [94.48, 0.32],
    ],
    [
      [59.28, 0.32],
      [56.04, 0.32],
    ],
  ])
    course(a, b, eave, crown, "ribs", 7);
  course([156.23, 0.32], [156.23, 118.82], eave, top, "ribs", 8);
  course([5.24, 8.44], [26.09, 8.44], eave, top, "panel");
  wall([26.09, 8.44], [26.09, 0.32], eave, top, "spandrel");
}

function court({ course, wall, stop, face }) {
  const walls = [
    [[61.12, 42.65], [93.56, 42.65], crown, "mural"],
    [[93.56, 42.65], [93.56, 60.05], crown, "ribs"],
    [[93.56, 60.05], [93.56, 78.91], eave, "ribs"],
    [[93.56, 78.91], [61.12, 78.91], eave, "ribs"],
    [[61.12, 78.91], [61.12, 42.65], eave, "ribs"],
  ];
  for (const [a, b, h, skin] of walls) {
    stop(a, b, h);
    wall(a, b, -0.21, 0.18, 0x999797);
    course(a, b, 0.18, 4.44, "sideGlass", 6.1);
    if (skin === "mural") wall(a, b, 4.44, h, skin);
    else course(a, b, 4.44, h, skin, 7);
    const f = face(a, b);
    if (f.length > 30)
      for (const x of [1.5, f.length - 3.76]) f.panel(x, x + 2.25, 0.039, 2.85, "entry", 0.036);
  }
  const pad = face([61.12, 42.65], [93.56, 42.65]);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 8; j++) {
      const x = pad.length / 7,
        z = (78.91 - 42.65) / 8;
      pad.deck(i * x, (i + 1) * x, j * z, (j + 1) * z, 0.034, "pave", 0xf7faff);
    }
}

function elevations({ face, course, stop }) {
  function bays(a, b, count, styles, doors = [], topY = eave) {
    const f = face(a, b),
      pitch = f.length / count;
    stop(a, b, topY);
    for (let i = 0; i < count; i++) {
      const x = i * pitch;
      const style = styles[i % styles.length];
      const door = doors.includes(i);
      const r = x + pitch,
        half = x + pitch * 0.5;
      const tall = topY === top;
      const band = tall ? 7.38 : 4.91;
      const upper = tall ? 9.44 : band;
      if (door) {
        f.panel(x, half - 0.71, -0.21, band, "block");
        f.panel(half + 0.71, r, -0.21, band, "block");
        f.panel(half - 0.71, half + 0.71, -0.21, 2.78, "service");
        f.panel(half - 0.71, half + 0.71, 2.78, band, "block");
      } else if (style === "block") f.panel(x, r, -0.21, band, "block");
      else {
        const base = style === "windows" ? 0.89 : 0.22;
        const daylight = style === "windows" ? 4.09 : band;
        const border = style === "windows" ? 0.87 : 0.14;
        f.panel(x, r, -0.21, base, "cement");
        f.panel(x, x + border, base, daylight, "block");
        f.panel(r - border, r, base, daylight, "block");
        f.panel(x + border, r - border, base, daylight, style);
        if (daylight < band) f.panel(x, r, daylight, band, "block");
      }
      if (tall) {
        if (style === "sideGlass") f.panel(x, r, band, upper, "baySide");
        else {
          f.panel(x, x + 0.28, band, upper, "block");
          f.panel(x + 0.28, r - 0.28, band, upper, style === "block" ? "block" : "baySide");
          f.panel(r - 0.28, r, band, upper, "block");
        }
      }
      f.panel(x, r, upper, topY - 0.12, "block");
      f.panel(x, r, topY - 0.12, topY, rim);
    }
  }
  bays(
    [5.24, 8.44],
    [5.24, 112.02],
    17,
    ["sideGlass", "sideGlass", "baySide", "windows", "windows", "block"],
    [3, 7, 13],
  );
  bays([5.24, 112.02], [0.54, 112.02], 1, ["block"]);
  bays([0.54, 112.02], [0.54, 118.82], 1, ["windows"], [0]);
  bays(
    [0.54, 118.82],
    [145.37, 118.82],
    24,
    ["windows", "glass", "baySide", "windows", "sideGlass", "windows"],
    [8, 14, 21],
  );
  bays([145.37, 118.82], [156.23, 118.82], 2, ["glass", "sideGlass"]);
  bays(
    [176.24, 118.95],
    [176.24, 0.32],
    21,
    ["baySide", "sideGlass", "windows", "windows", "block", "baySide", "windows"],
    [4, 9, 15],
    top,
  );
  bays([156.23, 0.32], [140.78, 0.32], 3, ["windows", "block", "baySide"]);
  bays([140.78, 0.32], [140.78, -10.76], 2, ["block"]);
  bays([140.78, -10.76], [130.68, -10.76], 2, ["roller", "block"]);
  bays([130.68, -10.76], [130.68, 0.32], 2, ["block"]);
  bays([130.68, 0.32], [112.39, 0.32], 3, ["windows", "windows", "block"]);
  bays([112.39, 0.32], [112.39, -9.9], 2, ["block"]);
  bays([94.48, -9.9], [94.48, 0.32], 2, ["block"]);
  bays([94.48, 0.32], [59.28, 0.32], 7, ["windows", "windows", "block"]);
  bays([59.28, 0.32], [59.28, -4.36], 1, ["block"]);
  bays([59.28, -4.36], [55.18, -4.36], 1, ["block"], [0]);
  bays([55.18, -4.36], [55.18, 0.32], 1, ["block"]);
  course([94.48, 0.32], [59.28, 0.32], eave, crown, "ribs");
}

function brace(mesh, [a, b, y], [x, z, h], width, color) {
  const t = width / 2,
    r = Math.hypot(1, (x - a) / (h - y)) * t;
  const corners = [
    [-r, -t],
    [-r, t],
    [r, t],
    [r, -t],
  ];
  for (let i = 0; i < 4; i++) {
    const [p, q] = corners[i],
      [u, v] = corners[(i + 1) % 4];
    mesh.quad(at(a + p, b + q), at(a + u, b + v), at(x + u, z + v), at(x + p, z + q), y, h, color);
  }
}

export function factoryPlanting(spots, limit) {
  factoryTrees(spots, limit, at);
}
let material, foliage;
export function factorySquare(key, data, group, edges, details, road) {
  if (key !== "1_-3") return data;
  if (!material) {
    const map = texture("art/FactorySquare");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
    foliage = new MeshStandardMaterial({
      map,
      roughness: 0.82,
      vertexColors: true,
      side: DoubleSide,
      alphaTest: 0.47,
    });
  }
  const cut = frontageMesh(group, edges, { images, material: foliage });
  const mesh = frontageMesh(group, edges, { images, material });
  const kit = plans(mesh);
  shell(kit);
  factoryRoof(kit, low, mid, high);
  elevations(kit);
  court(kit);
  factoryEntrances({ ...kit, cut, brace: (...p) => brace(mesh, ...p) });
  factoryGrounds(kit, cut);
  mesh.finish("Factory Square 451");
  const garden = cut.finish("Factory Square planting and address");
  const [x, z] = at(89, 60);
  details.push((p, phone) => {
    garden.visible = (p.x - x) ** 2 + (p.z - z) ** 2 < (phone ? 181 : 253) ** 2;
  });
  const b = data.b.filter((row) => {
    const id = wayID(row);
    return id !== 1032396131 && id !== 2150696887;
  });
  return { ...data, b };
}
