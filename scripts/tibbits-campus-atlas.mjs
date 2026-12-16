// npm install --no-save --no-package-lock --prefix scripts @napi-rs/canvas@0.1.80
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { images } from "../src/tibbits-campus-images.js";

const { createCanvas, loadImage, GlobalFonts, Path2D } = createRequire(import.meta.url)("@napi-rs/canvas");
GlobalFonts.registerFromPath("public/fonts/jost.woff2", "Jost");
const atlas = createCanvas(2048, 2048);
const page = atlas.getContext("2d");
const source = {};
for (const name of ["Evolv1", "WesGraham", "Accelerator", "Kci", "KingStudent", "brown_mud_leaves_01-Diffuse", "granular_concrete-Diffuse"])
  source[name] = await loadImage("public/art/" + name + ".webp");

let seed = 108, ctx;
function random() {
  seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
  return seed / 4294967296;
}
function rect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function line(color, width, a, b, c, d) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a, b);
  ctx.lineTo(c, d);
  ctx.stroke();
}
function sample(name, area, x = 0, y = 0, w = 512, h = 512, alpha = 1) {
  const src = source[name], scale = src.width / 32;
  const [a, b, c, d] = area.map((v) => v * scale);
  ctx.globalAlpha = alpha;
  ctx.drawImage(src, a + 4, b + 4, c - 8, d - 8, x, y, w, h);
  ctx.globalAlpha = 1;
}
function label(value, x, y, w, font, color) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.fillText(value, x, y, w);
}
function cell(id, paint, noise = 0) {
  const [x, y, w, h] = images[id].map((n) => n * 64);
  const tile = createCanvas(w - 8, h - 8);
  ctx = tile.getContext("2d");
  ctx.scale(tile.width / 512, tile.height / 512);
  paint();
  if (noise) {
    const raster = ctx.getImageData(0, 0, tile.width, tile.height);
    for (let i = 0; i < raster.data.length; i += 4) {
      const light = (random() - 0.5) * noise;
      for (let k = i; k < i + 3; k++) raster.data[k] += light;
    }
    ctx.putImageData(raster, 0, 0);
  }
  // Extend perimeter texels into the 4 px margin before computing phone mips.
  for (const [a, b, m, n] of [[0, 1, 0, 4], [0, w - 8, 4, w - 8], [w - 9, 1, w - 4, 4]])
    for (const [c, d, p, q] of [[0, 1, 0, 4], [0, h - 8, 4, h - 8], [h - 9, 1, h - 4, 4]])
      page.drawImage(tile, a, c, b, d, x + m, y + p, n, q);
}

for (const [id, name, ...area] of [
  ["doors", "Evolv1", 19, 0, 7, 7], ["pv", "Evolv1", 0, 15, 12, 7],
  ["rack", "Evolv1", 12, 15, 12, 7], ["curtain", "Evolv1", 10, 0, 9, 7],
  ["soffit", "Accelerator", 12, 13, 5, 2], ["fan", "Accelerator", 17, 10, 1.5, 1.5],
  ["exit", "Accelerator", 22, 5.9, 4, 4.1], ["window", "Accelerator", 24, 0.2, 8, 4.3],
  ["grille", "WesGraham", 21, 14, 6, 4],
  ["steel", "WesGraham", 27, 14, 5, 4], ["loading", "WesGraham", 2.9, 27.6, 8.1, 4.4],
  ["pair", "WesGraham", 8.33, 16.65, 4.2, 5.35], ["roof", "Kci", 16, 19, 5, 4],
  ["brick", "Kci", 3, 0, 5, 5], ["slab", "Kci", 12, 0, 5, 5],
  ["white", "KingStudent", 0, 0, 1, 1],
]) cell(id, () => sample(name, area));

function cladding(n) {
  rect("#e3e5e5", 0, 0, 512, 512);
  const step = 512 / n;
  for (let i = 0; i < n; i++) {
    const x = i * step;
    rect(i % 4 ? "#c1c7cd" : "#aeb5bc", x, 0, step * 0.18, 512);
    rect("#f1f2f3", x + step * 0.18, 0, step * 0.16, 512);
    rect("#4156610b", x + step * 0.55, 0, step * 0.45, 512);
  }
}
cell("siding", () => cladding(32), 7);
cell("college", () => {
  cladding(60);
  ctx.shadowColor = "#0008";
  ctx.shadowOffsetY = 5;
  ctx.shadowBlur = 3;
  const mark = new Path2D("M157 172L158 220C143 184 128 171 106 171C52 170 48 339 107 339C132 339 145 321 158 289L158 342L144 330C92 375 28 325 28 259C28 187 96 136 143 182Z");
  ctx.save();
  ctx.translate(4, 8);
  ctx.fillStyle = "#202127";
  ctx.fill(mark);
  ctx.restore();
  ctx.fillStyle = "#e7b548";
  ctx.fill(mark);
  label("CONESTOGA", 174, 268, 305, "bold 61px Jost", "#202127");
  label("JOHN W. TIBBITS CAMPUS", 171, 307, 303, "bold 24px Jost", "#202127");
}, 6);
cell("cowan", () => {
  rect("#d3dadd", 0, 0, 512, 512);
  label("C", 179, 144, 155, "bold 117px Jost", "#182637");
  label("Cowan", 79, 206, 365, "bold 86px Jost", "#172033");
  label("Welcome", 93, 258, 338, "bold 63px Jost", "#172033");
  label("Centre", 148, 301, 228, "bold 57px Jost", "#172033");
}, 6);
function courses(color, height) {
  rect("#756c63", 0, 0, 512, 512);
  for (let y = 0; y < 512; y += height) {
    let x = -random() * 106;
    while (x < 512) {
      const width = Math.round((1.45 + 1.35 * random()) * height);
      rect(color, x, y, width - 1.8, height - 2.8);
      rect("rgba(20,28,36," + random() * 0.14 + ")", x, y, width - 1.8, height - 2.8);
      rect("#ffffff55", x + 2, y, width - 3, 2);
      x += width;
    }
  }
}
cell("limestone", () => {
  courses("#d4c9ae", 52);
  sample("Kci", [8, 0, 4, 5], 0, 0, 512, 512, 0.34);
}, 28);
cell("block", () => courses("#605958", 32), 19);
cell("precast", () => {
  rect("#cbc1ac", 0, 0, 512, 512);
  sample("Evolv1", [0, 7, 9, 4], 0, 0, 512, 512, 0.14);
  rect("#83796f", 0, 0, 2, 512);
  rect("#b2a893", 0, 0, 512, 5);
}, 10);
function mullions(n, rows, metal) {
  for (let x = 0; x <= n; x++) {
    rect("#243946", x * 512 / n - 3, 0, 5, 512);
    rect(metal, x * 512 / n - 2, 0, 3, 512);
  }
  for (const y of rows) {
    rect("#243946", 0, y, 512, 4);
    rect(metal, 0, y, 512, 1.6);
  }
}
function glazing() {
  sample("Evolv1", [0, 0, 10, 7]);
  sample("WesGraham", [1, 5, 14, 9], 0, 0, 512, 512, 0.25);
}
cell("lobby", () => {
  glazing();
  rect("#6699a438", 0, 0, 512, 315);
  rect("#0d263656", 0, 339, 512, 169);
  mullions(6, [64, 237, 270, 341, 482], "#b9c5c5");
}, 6);
cell("stair", () => {
  rect("#7797a3", 0, 0, 512, 512);
  for (let i = 0; i < 2; i++) {
    ctx.save();
    if (i) {
      ctx.translate(512, 256);
      ctx.scale(-1, 1);
    }
    line("#deddd2", 24, 86, 242, 416, 20);
    for (let n = 0; n < 16; n++)
      rect("#f3efe0", 86 + n * 21, 225 - n * 13.8, 22, 13);
    rect("#faf4df", 0, 235, 104, 21);
    line("#4a6167", 5, 101, 142, 414, -66);
    line("#f4f2dc", 4, 101, 139, 414, -69);
    for (let n = 0; n < 6; n++)
      rect("#677780", 102 + n * 60, 142 - n * 40, 4, 91);
    ctx.restore();
  }
  sample("WesGraham", [2, 0, 13, 12], 0, 0, 512, 512, 0.32);
  rect("#80cfda42", 0, 0, 512, 512);
  mullions(5, [0, 119, 250, 380, 509], "#445765");
}, 9);
for (const [id, tint] of [["lab", "#91c1cb88"], ["library", "#e1ba7585"]]) {
  cell(id, () => {
    sample("Evolv1", [2, 0, 1.5, 7]);
    rect("#6394a597", 0, 64, 512, 286);
    rect(tint, 0, 330, 512, 180);
    for (const y of [330, 353, 394]) line("#fffae4c7", 3, 0, y, 303, y - 1);
    for (let i = 0; i < 6; i++)
      rect("#2d38325f", 20 + i * 95, 475 - random() * 13, 80, 53);
    mullions(1, [0, 70, 226, 329, 409, 497], "#67737c");
  }, 9);
}
cell("fins", () => {
  cladding(38);
  for (let i = 0; i < 4; i++) {
    rect("#65778a", i * 128, 0, 28, 512);
    sample("Evolv1", [9, 7, 2.5, 4], i * 128, 30, 21, 482, 0.63);
    rect("#798591", i * 128 + 28, 0, 5, 512);
    rect("#f7f9fb", i * 128 + 33, 0, 7, 512);
  }
}, 5);
cell("slit", () => {
  cladding(23);
  rect("#9ca4aa", 198, 108, 102, 250);
  sample("WesGraham", [1, 3, 1, 8], 200, 114, 98, 235);
  rect("#ecf1f0", 246, 114, 4, 235);
}, 7);
cell("ribbon", () => {
  sample("Accelerator", [0, 0, 8, 5]);
  rect("#25363a42", 0, 0, 512, 512);
  mullions(5, [164, 358], "#ccccce");
}, 6);
cell("dining", () => {
  glazing();
  rect("#e4ae6338", 0, 0, 512, 512);
  for (let i = 0; i < 10; i++) {
    const x = 48 * i;
    rect("#21180c7f", x, 350 + random() * 45, 34, 136);
    rect("#d3ad77bb", x, 411, 58, 9);
  }
  mullions(4, [77, 494], "#d8dcdd");
}, 11);
cell("mulch", () => {
  sample("brown_mud_leaves_01-Diffuse", [0, 0, 32, 32]);
  rect("#24141265", 0, 0, 512, 512);
  for (const x of [84, 268, 425]) {
    for (const y of [90, 265, 414]) {
      const r = random() * 18 + 38;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i * Math.PI / 20, d = r * (0.84 + 0.36 * random());
        ctx.lineTo(x + d * Math.cos(t), y + d * Math.sin(t));
      }
      ctx.closePath();
      ctx.clip();
      sample("Evolv1", [0, 28, 5.8, 4], x - r * 1.2, y - r * 1.2, 2.4 * r, 2.4 * r);
      rect("#14260977", x - r * 1.2, y - r * 1.2, 2.4 * r, 2.4 * r);
      ctx.restore();
    }
  }
});
for (const id of ["retaining", "paving"]) {
  cell(id, () => {
    rect("#dad8cf", 0, 0, 512, 512);
    sample("granular_concrete-Diffuse", [0, 0, 32, 32], 0, 0, 512, 512, 0.16);
    rect("#938e842c", 0, 0, 512, 9);
    rect("#67656276", 0, 0, 2, 512);
    rect("#f3f1ec9d", 2, 0, 3, 512);
    if (id === "paving") {
      rect("#6f706d76", 0, 0, 512, 3);
      rect("#fafafa96", 0, 3, 512, 4);
    } else {
      for (const x of [50, 260, 462]) {
        for (const y of [79, 356]) {
          ctx.fillStyle = "#736f68";
          ctx.beginPath();
          ctx.ellipse(x, y, 3.8, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, 8);
}
cell("warning", () => {
  rect("#ecae29", 0, 0, 512, 512);
  for (let x = 32; x < 512; x += 64) {
    for (let y = 10; y < 512; y += 22) {
      rect("#99722a", x, y, 19, 7);
      rect("#fee7a3", x, y, 19, 3);
    }
  }
}, 6);

writeFileSync("public/art/TibbitsCampus.webp", atlas.toBuffer("image/webp", 90));
const mobile = createCanvas(1024, 1024);
mobile.getContext("2d").drawImage(atlas, 0, 0, 1024, 1024);
writeFileSync("public/mobile/art/TibbitsCampus.webp", mobile.toBuffer("image/webp", 84));
