import { furnish } from "./furnishings";
import * as T from "three";
import { davisCounter } from "./davis-counter.js";
import { nestedCups } from "./paper-cups.js";
import { PI, canvas, textures as t } from "./build";
import { storefronts, outlets } from "./directory";
const metal = 0x343335,
  oak = 0xa66e41,
  ivory = 0xede6d6,
  chrome = 0x999ea2;
const paint = (s) => parseInt(s.paint.slice(1), 16);
const ink = (s) => parseInt(s.ink.slice(1), 16);
const base = (s) =>
  s.kind === "tim" || s.kind === "pub"
    ? 0x563928
    : s.kind === "coffee"
      ? 0x957658
      : paint(s);
const coffee = (s) => ["tim", "tea", "coffee"].includes(s.kind);

// Keep the two former map spellings so their original footprints are
// suppressed when the shop directory uses the photographed names.
const names = new Set([
  ...storefronts.map((o) => o.name),
  "Tandoori Zaoka",
  "The Friendly Vapour",
]);
export function plazaShell(name, p) {
  return p[0][0] > 375 && names.has(name);
}
function lettering(g, w, h, s) {
  const { name, kind, subtitle, paint, ink } = s;
  g.fillStyle = paint;
  g.fillRect(0, 0, w, h);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const title = (str, x, y, size, family, color, max = 0.94 * w) => {
    g.fillStyle = color;
    g.font = family.replace("!", size + "px");
    g.fillText(str, w * x, h * y, max);
  };
  if (kind === "tim") {
    title("Tim Hortons", 0.5, 0.45, h * 0.78, "italic bold ! Georgia", ink);
    g.strokeStyle = "#eed2b3";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w * 0.21, h * 0.86);
    g.quadraticCurveTo(w * 0.47, h * 0.74, w * 0.78, h * 0.82);
    g.stroke();
  } else if (name === "Subway") {
    title(
      "SUB",
      0.293,
      0.52,
      h * 0.82,
      "italic 900 ! Arial",
      "#ffcb2d",
      0.39 * w,
    );
    title(
      "WAY",
      0.69,
      0.52,
      h * 0.82,
      "italic 900 ! Arial",
      "#faf9ee",
      0.42 * w,
    );
  } else if (name === "Aunty's Kitchen") {
    title("AUNTY’S", 0.266, 0.49, h * 0.72, "900 ! Arial", ink, w * 0.44);
    title("KITCHEN", 0.735, 0.49, h * 0.72, "900 ! Arial", "#fff6e6", w * 0.45);
  } else if (
    name === "The Alley" ||
    name === "Sweet Dreams Teashop" ||
    name === "D Spot Dessert Cafe"
  ) {
    title(
      name === "The Alley"
        ? "T H E   A L L E Y"
        : name.split(" ").slice(0, 2).join(" "),
      0.5,
      0.355,
      h * 0.62,
      "italic bold ! Georgia",
      ink,
    );
    title(
      name === "Sweet Dreams Teashop" ? "t e a s h o p" : subtitle,
      0.5,
      0.803,
      h * 0.21,
      "! Georgia",
      ink,
    );
  } else {
    const serif = kind === "coffee" || kind === "pub" || name === "Kismet";
    const line = subtitle && w > h * 2.5;
    title(
      name.startsWith("青") ? "青蔬麻辣烫" : serif ? name : name.toUpperCase(),
      0.5,
      line ? 0.39 : 0.51,
      h * (line ? 0.565 : 0.69),
      serif ? "bold ! Georgia" : "900 ! Arial",
      ink,
    );
    if (line)
      title(
        subtitle.toUpperCase().split("").join(" "),
        0.5,
        0.815,
        h * 0.173,
        "bold ! Arial",
        ink,
        0.82 * w,
      );
  }
}
// Counter components use shop-local metres. All counters are approachable on +Z.
export function counter(b, s, x, z, w, face = 0) {
  const c = Math.cos(face),
    r = Math.sin(face);
  const at = (u, d) => [x + u * c + d * r, z - u * r + d * c];
  function box(u, y, d, W, H, D, col, m) {
    const [X, Z] = at(u, d);
    b.box(X, y, Z, W, H, D, col, face, 0, 0, m);
  }
  function pole(u, y, d, D, H, col, m) {
    const [X, Z] = at(u, d);
    b.pole(X, y, Z, D, H, col, 0, 0, 0, m);
  }
  const screen = (u, y, d, W, H, draw, px = 512) => {
    const [X, Z] = at(u, d);
    b.panel(X, y, Z, W, H, face, draw, px);
  };
  const dark = base(s),
    accent = paint(s),
    tim = s.kind === "tim";
  box(0, 1.73, -2.48, w, 3.46, 0.16, dark);
  box(0, 3.32, -1.06, w + 0.032, 0.16, 3.14, 0x453b32);
  box(0, 2.978, 0.29, w, 0.765, 0.34, dark);
  box(0, 2.591, 0.28, w - 0.08, 0.033, 0.09, ivory, t.lit);
  screen(
    0,
    2.99,
    0.475,
    Math.min(w - 0.2, 6.1),
    0.71,
    (g, W, H) => lettering(g, W, H, s),
    768,
  );
  for (const side of [-1, 1]) {
    box(side * (w / 2 - 0.1), 1.32, -1, 0.199, 2.65, 2.99, dark);
    box(side * (w / 2 - 0.17), 1.36, 0.52, 0.06, 2.41, 0.084, chrome, t.zinc);
  }
  box(0, 0.53, 0, w - 0.3, 1.06, 0.82, dark);
  box(0, 1.057, 0, w - 0.2, 0.071, 0.92, tim ? 0xba3121 : ivory);
  box(0, 0.1, 0.425, w - 0.28, 0.18, 0.084, metal);
  box(0, 1.01, 0.428, w - 0.34, 0.023, 0.034, ink(s), t.zinc);
  for (let i = 0.29; i < w - 0.24; i += 0.123)
    box(i - w / 2, 0.596, 0.425, 0.012, 0.817, 0.021, 0x42362f);
  box(0, 0.46, -2.09, w - 0.38, 0.92, 0.63, chrome, t.zinc);
  box(0, 0.951, -2.09, w - 0.37, 0.064, 0.75, metal);
  const n = s.kind === "desk" ? 0 : s.menu.length;
  for (let i = 0; i < n; i++) {
    const W = (w - 0.56) / n,
      u = (i - (n - 1) / 2) * W;
    box(u, 2.14, -1.67, W - 0.023, 0.647, 0.079, metal);
    screen(
      u,
      2.14,
      -1.622,
      W - 0.067,
      0.59,
      (g, W, H) => {
        const item = s.menu[i];
        g.fillStyle = tim ? "#fff0cc" : "#211f1c";
        g.fillRect(0, 0, W, H);
        g.fillStyle = tim ? "#972227" : "#fff3d7";
        g.fillRect(0, 0, W, H * 0.11);
        g.textAlign = "center";
        g.font = "bold " + H * 0.22 + "px Arial";
        g.fillText(item?.title || s.subtitle, W / 2, H * 0.419, W * 0.91);
        g.font = "bold " + H * 0.3 + "px Georgia";
        g.fillText(
          item ? "$" + item.cost.toFixed(2) : "",
          W / 2,
          H * 0.84,
          W * 0.9,
        );
      },
      256,
    );
  }
  // Card terminal, customer display and receipt slot.
  const register = -w * 0.18;
  box(register, 1.26, 0.046, 0.055, 0.33, 0.061, metal);
  box(register, 1.428, 0.046, 0.53, 0.35, 0.094, metal);
  box(register, 1.428, 0.098, 0.476, 0.288, 0.017, 0x305454);
  box(register, 1.462, 0.11, 0.352, 0.035, 0.007, 0x8cc4a4);
  box(register - 0.437, 1.158, 0.219, 0.17, 0.129, 0.245, metal);
  if (coffee(s) || s.kind === "oven") {
    // Glass case with offset shelves, individual baked goods and edge lighting.
    const u = w * 0.236;
    const ring = new T.TorusGeometry(0.051, 0.024, 7, 14);
    for (let j = 0; j < 3; j++) {
      const y = 1.12 + j * 0.193;
      box(u, y, 0.025, 1.51, 0.029, 0.653, chrome, t.zinc);
      for (let k = -3; k <= 3; k++) {
        if (s.kind === "oven")
          pole(u + k * 0.196, y + 0.036, 0.161, 0.183, 0.039, 0xb95b32);
        else
          b.shape(
            ring,
            at(u + k * 0.2, 0.16)[0],
            y + 0.052,
            at(u + k * 0.2, 0.16)[1],
            1,
            1,
            1,
            [0x75402a, 0xe0a359, 0xb97131][j],
            face,
            PI / 2,
          );
        box(u + k * 0.202, y + 0.009, 0.359, 0.118, 0.055, 0.021, ivory);
      }
    }
    for (let k of [-1, 1])
      box(u + k * 0.754, 1.398, 0.037, 0.042, 0.637, 0.663, chrome, t.zinc);
    box(u, 1.403, 0.383, 1.51, 0.588, 0.015, ivory, t.atrium);
    box(u, 1.714, 0.043, 1.55, 0.041, 0.74, metal);
    box(u, 1.68, 0.289, 1.45, 0.023, 0.047, ivory, t.lit);
    for (let j of [-1, 0, 1]) {
      const a = j * 0.437;
      box(a, 1.327, -1.96, 0.405, 0.658, 0.383, metal);
      box(a, 1.474, -1.744, 0.364, 0.236, 0.057, chrome, t.zinc);
      pole(a, 1.135, -1.675, 0.202, 0.279, 0x473528);
      pole(a, 1.271, -1.675, 0.219, 0.036, accent);
      const [X, Z] = at(-w * 0.324 + j * 0.105, 0.077);
      nestedCups(b, canvas, X, 1.0925, Z, face + 1.41 + j * 0.33, tim);
    }
  } else if (s.kind === "desk") {
    box(0, 1.58, -2.36, w - 0.43, 2.34, 0.061, 0xded8ca);
    box(0, 2.24, -1.54, w - 0.4, 0.925, 0.41, 0xded8ca);
    pole(0.34, 1.169, -2, 0.182, 0.353, metal);
    box(0.34, 1.351, -2, 0.657, 0.454, 0.087, metal);
    box(-0.57, 1.086, -1.99, 0.76, 0.26, 0.49, 0x55585a);
    box(-0.57, 1.238, -1.94, 0.67, 0.036, 0.44, 0xd1d4ce);
    for (let i = 0; i < 6; i++)
      box(
        0.951 + i * 0.098,
        1.184,
        -1.97,
        0.089,
        0.431,
        0.353,
        i === 3 ? accent : 0x6a7c81,
      );
    box(w * 0.28, 1.132, 0.126, 0.386, 0.069, 0.25, 0xeeeeeb);
    if (s.name === "DC Bytes") {
      box(0, 1.298, 0.565, w - 0.33, 2.57, 0.071, 0x656464);
      for (let j = 1; j < 26; j++)
        box(0, j * 0.098, 0.608, w - 0.37, 0.013, 0.027, 0x424144);
      screen(0, 1.635, 0.635, 3.4, 0.442, (g, W, H) => {
        g.fillStyle = "#ffc347";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#181b1b";
        g.font = "bold 25px Arial";
        g.textAlign = "center";
        g.fillText(s.subtitle, W / 2, H * 0.65, W * 0.92);
      });
    }
  } else if (s.kind === "retail") {
    for (let j = 0; j < 3; j++) {
      box(0, 1 + j * 0.246, -1.8, w - 0.48, 0.039, 0.44, oak);
      for (let i = 0.48; i < w - 0.43; i += 0.23)
        box(
          i - w / 2,
          1.123 + j * 0.246,
          -1.78,
          0.18,
          0.197,
          0.132,
          [ivory, accent, 0x868c79, ink(s)][Math.floor(i * 5 + j) % 4],
        );
    }
  } else {
    for (let j = 0; j < 6; j++) {
      box(0.19 + j * 0.324, 1.105, 0.017, 0.291, 0.054, 0.523, chrome, t.zinc);
      box(
        0.19 + j * 0.324,
        1.137,
        0.017,
        0.264,
        0.028,
        0.461,
        [0x729342, 0xbc4b29, 0xe0a653, 0x8d5137, 0xb6b95f, 0x974534][j],
      );
    }
    box(0.99, 1.376, 0.351, 2.15, 0.564, 0.016, ivory, t.atrium);
    box(0.99, 1.664, 0.111, 2.17, 0.047, 0.514, chrome, t.zinc);
    for (let k of [-1, 1])
      box(0.99 + k * 1.054, 1.39, 0.35, 0.032, 0.561, 0.044, metal);
    for (let k of [-1, 1]) {
      pole(k, 1.119, -2.043, 0.598, 0.284, chrome, t.zinc);
      pole(k, 1.286, -2.043, 0.638, 0.053, metal);
    }
  }
  b.walls.add(at(-w / 2, 0.42), at(w / 2, 0.42), 0.05, false);
  for (let k of [-1, 1])
    b.walls.add(at((k * w) / 2, 0.51), at((k * w) / 2, -2.52));
  b.walls.add(at(-w / 2, -2.52), at(w / 2, -2.52));
  b.contact(x, z, w * 1.26, 2.65, 0.018, face);
}
export function fitOut(b, place, actions, layout, table, couch) {
  const { id, store } = place;
  const install = (s, x, z, w = 6, face = 0) => {
    counter(b, s, x, z, w, face);
    const sin = Math.sin(face),
      cos = Math.cos(face);
    layout.push([
      x - sin,
      z - cos,
      Math.abs(cos) * w + Math.abs(sin) * 3,
      Math.abs(sin) * w + Math.abs(cos) * 3,
    ]);
    actions.push({
      building: id,
      name: (s.menu.length ? "Order at " : "Visit ") + s.name,
      x: x + sin * 1.31,
      z: z + cos * 1.31,
      store: s,
      face,
    });
  };
  if (store) return furnish(b, place, install, layout);
  const list = outlets[id];
  if (!list) return;
  if (id === "DC") {
    actions.push(davisCounter(b, list[0]));
    layout.push([208.38, -104.714, 8.37, 3.16]);
    install(list[1], 178.21, -151.194, 6.21);
  } else if (id === "AHS") {
    install(list[0], -33.396, -313.781, 6.416);
    install(list[1], -27.963, -316.892, 4.435);
  } else if (id === "MC") {
    install(list[0], 33.18, -6.969, 5.14, Math.PI);
    install(list[1], -23.955, 5.998, 7.638);
  } else {
    list.forEach((s, i) =>
      install(s, (i - (list.length - 1) / 2) * 7.45, -7.06, 7.21),
    );
    for (let x of [-8, -4.5, 4.5, 8]) for (let z of [-1, 4]) table(x, z);
    for (let x of [-9, 9]) couch(x, 7.21);
  }
}
