import { MeshStandardMaterial } from "three";
import { canvas } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { atBoardwalk as at, platformY } from "./boardwalk-plan.js";

// The two curbside flags facing The Boardwalk are separate from the
// stops for routes 13 and 4 on the parking side of the same buildings.
const flags = [
  [
    4003,
    -34.52,
    93.82,
    [
      [4, "Frederick Stn"],
      [5, "Daniel / Bloomingdale"],
      [29, "Conestoga Stn"],
    ],
  ],
  [
    4002,
    -34.52,
    132.29,
    [
      [13, "UW Station"],
      [77, "New Hamburg"],
    ],
  ],
  [4000, 10.56, 92.67, [[204, "Ottawa / Lackner"]]],
  [4001, 10.56, 139.63, [[202, "Conestoga Stn"]]],
  [3881, -9.52, 103.49, [[20, "Stanley Park"]]],
  [3908, -9.52, 149.8, [[1, "Fairway Stn"]]],
];

const images = {
  coffee: [0, 10, 22, 3],
  burger: [0, 13, 22, 3],
  nails: [0, 16, 17, 2],
  info: [0, 19, 13, 13],
  notice: [13, 19, 7, 10],
  shelter4000: [24, 4, 8, 3],
  shelter4001: [24, 7, 8, 3],
  north: [24, 13, 8, 2],
  south: [24, 15, 8, 2],
};
flags.forEach(([id], i) => {
  images[id] = [4 * i, 0, 4, 9];
});

function paint(g) {
  function cell(id, draw) {
    const [x, y, w, h] = images[id].map((n) => n * 32);
    g.save();
    g.translate(x + 2, y + 2);
    draw(w - 4, h - 4);
    g.restore();
  }
  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function label(text, x, y, size, w, c, weight = 600) {
    g.font = weight + " " + size + "px Jost";
    g.fillStyle = c;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, x, y, w);
  }
  const white = "#fafaf4",
    blue = "#1c426e",
    green = "#2f7f4f";
  for (const [id, , , routes] of flags)
    cell(id, (w, h) => {
      rect(0, 0, w, h, white);
      rect(0, 0, w, 58, blue);
      label("GRT", 51, 26, 40, 87, white, 800);
      g.strokeStyle = "#8cc849";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(1, 53);
      g.quadraticCurveTo(100, 56, 123, 10);
      g.stroke();
      label(id, w / 2, 80, 32, w - 9, blue, 800);
      label("THE BOARDWALK", w / 2, 107, 12, w - 5, blue);
      for (const [i, [n, destination]] of routes.entries()) {
        const y = 122 + 41 * i;
        rect(3, y, w - 6, 24, n > 200 ? green : blue);
        label(n, w / 2, y + 12, 22, w - 12, white, 800);
        label(destination, w / 2, y + 31, 12, w - 5, blue);
      }
      label("519-585-7555", w / 2, h - 19, 13, w - 7, blue);
      label("grt.ca", w / 2, h - 6, 11, w - 10, blue);
    });
  cell("coffee", (w, h) => {
    label("CAFÉ & EATERY", w * 0.55, 15, 24, 242, "#d3a173");
    label("COFFEE CULTURE", w * 0.55, 60, 67, w * 0.89, "#221912", 800);
    label("COFFEE CULTURE", w * 0.55, 57, 67, w * 0.89, "#dfa678", 800);
    for (const [r, c] of [
      [36, "#d6ad83"],
      [31, "#302623"],
      [23, "#9a5731"],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(40, 48, r, 0, Math.PI * 2);
      g.fill();
    }
    label("CC", 40, 49, 23, 38, white);
  });
  cell("burger", (w) => {
    for (const [s, x, q, c] of [
      ["SOUTH ST.", w * 0.247, w * 0.49, white],
      ["BURGER", w * 0.747, w * 0.49, "#fac81f"],
    ]) {
      label(s, x + 2, 50, 86, q, "#282420", 800);
      label(s, x, 45, 86, q, c, 800);
    }
  });
  cell("nails", (w, h) => {
    label("HOLLYWOOD", w * 0.36, h / 2, 56, w * 0.68, white, 800);
    label("Nails", w * 0.83, h / 2, 43, w * 0.24, "#e2444d", 800);
    g.beginPath();
    for (let j = 0; j < 10; j++) {
      const theta = (j * Math.PI) / 5;
      const radius = j % 2 ? 8 : 20;
      g.lineTo(w * 0.958 + radius * Math.sin(theta), h / 2 - radius * Math.cos(theta));
    }
    g.fillStyle = "#eec651";
    g.fill();
  });
  for (const [id, title] of [
    ["north", "215"],
    ["south", "205"],
  ])
    cell(id, (w, h) => label(title, w / 2, h / 2, 65, w - 10, white));
  for (const [id, , , routes] of flags) {
    if (!images["shelter" + id]) continue;
    const [n, dest] = routes[0];
    cell("shelter" + id, (w, h) => {
      rect(0, 0, w, h, green);
      label("GRT  " + id, w / 2, 21, 31, w - 16, white, 800);
      label(n + "  " + dest, w / 2, 66, 27, w - 17, white);
    });
  }
  cell("info", (w, h) => {
    rect(0, 0, w, h, white);
    rect(0, 0, w, 56, blue);
    label("The Boardwalk Station", w / 2, 28, 33, w - 17, white);
    rect(180, 76, 94, 290, "#d4d8d6");
    for (const x of [120, 316]) rect(x, 76, 2, 290, "#90989a");
    for (const y of [111, 247]) rect(196, y, 62, 103, white);
    for (const [i, [id, , , routes]] of flags.entries()) {
      const x = i < 2 ? 5 : i < 4 ? 290 : 145;
      const y = [98, 244, 98, 244, 161, 303][i];
      rect(x, y, 111, 22, blue);
      label("Stop " + id, x + 55, y + 11, 16, 106, white);
      routes.forEach(([n, dest], j) => label(n + "  " + dest, x + 55, y + 34 + j * 19, 15, 106, blue));
    }
    label("Grand River Transit", w / 2, h - 19, 21, w - 28, blue);
  });
  cell("notice", (w, h) => {
    rect(0, 0, w, h, "#21455a");
    label("FRESH", w / 2, 61, 57, w - 15, white, 800);
    label("BURGER", w / 2, 119, 56, w - 15, white, 800);
    label("FRIES", w / 2, 179, 52, w - 15, "#edba47", 800);
    label("SHAKES", w / 2, 232, 52, w - 15, "#edba47", 800);
    label("SOUTH ST. BURGER", w / 2, 292, 17, w - 16, white);
  });
}

let material;
export function boardwalkSigns(group, edges) {
  if (!material) {
    const map = canvas(1024, 1024, paint);
    map.flipY = false;
    material = new MeshStandardMaterial({ map, alphaTest: 0.46, vertexColors: true });
  }
  return frontageMesh(group, edges, { images, material });
}

export function boardwalkFlags({ pole, box, signs, wall }) {
  for (const [id, u, v] of flags) {
    pole(u, v, platformY, 0.061, 3.178, 0xb3babd);
    pole(u, v, platformY, 0.144, 0.165, 0x8b9293);
    box(u, v, 2.218, 0.479, 1.059, 0.077, 0x77828a);
    for (const side of [-1, 1])
      signs.wall(
        at(u - side * 0.229, v + side * 0.044),
        at(u + side * 0.229, v + side * 0.044),
        2.23,
        3.265,
        String(id),
      );
    wall([u, v], [u, v], 0.089, 0, 3.32);
  }
}
