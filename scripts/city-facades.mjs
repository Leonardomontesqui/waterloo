// Bake material scans and the game's existing window and door artwork into
// one facade map. Run node scripts/city-facades.mjs with Chrome and cwebp.
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const inputs = {
  clay: "red_brick-Diffuse",
  cream: "yellow_brick-Diffuse",
  brown: "brick_wall_11-Diffuse",
  gravel: "granular_concrete-Diffuse",
  homes: "Columbia-homes",
  glass: "caroline-windows",
};

async function paint(files) {
  const source = {};
  for (const [id, url] of Object.entries(files)) {
    const img = new Image();
    img.src = url;
    await img.decode();
    source[id] = img;
  }
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 2048;
  const atlas = sheet.getContext("2d");
  const cell = document.createElement("canvas");
  cell.width = cell.height = 256;
  const g = cell.getContext("2d");
  g.imageSmoothingQuality = "high";
  let seed = 218293;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function fill(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function grad(x, y, w, h, a, b, horizontal = false) {
    const ramp = g.createLinearGradient(
      x,
      y,
      x + (horizontal ? w : 0),
      y + (horizontal ? 0 : h),
    );
    ramp.addColorStop(0, a);
    ramp.addColorStop(1, b);
    fill(x, y, w, h, ramp);
  }
  const material = (name, repeat = 1) => {
    const size = 256 / repeat;
    for (let i = 0; i < repeat; i++)
      for (let j = 0; j < repeat; j++)
        g.drawImage(source[name], i * size, j * size, size, size);
  };
  function stamp(id, rect, x, y, w, h) {
    g.drawImage(source[id], ...rect, x, y, w, h);
  }
  function grain(amount) {
    const pixels = g.getImageData(0, 0, 256, 256);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const d = (random() + random() - 1) * amount;
      for (let j = 0; j < 3; j++) data[i + j] += d;
    }
    g.putImageData(pixels, 0, 0);
  }
  // Coordinates within the original door and glazing sheets.
  const doors = [
    [165, 11, 93, 196],
    [281, 11, 94, 196],
    [398, 11, 93, 196],
    [515, 11, 93, 196],
    [632, 11, 93, 196],
  ];
  const sashes = [
    [10, 499, 71, 102],
    [100, 499, 70, 102],
    [190, 499, 68, 102],
    [280, 499, 69, 102],
    [371, 499, 68, 102],
    [460, 499, 69, 102],
    [551, 499, 68, 102],
    [641, 499, 69, 102],
  ];
  const mullions = [
    [12, 624, 163, 99],
    [198, 624, 164, 99],
    [386, 624, 164, 99],
    [576, 624, 164, 99],
    [764, 624, 164, 99],
    [951, 624, 164, 99],
  ];
  const casing = [
    "#e5dfd0",
    "#ebe4d0",
    "#f0ebdf",
    "#ccc6ba",
    "#c9c9c5",
    "#424343",
    "#272c2d",
  ];
  function reveal(x, y, w, h, depth, colour) {
    grad(
      x - depth,
      y - depth,
      w + 2 * depth,
      h + 2 * depth,
      "#2b2521",
      "#a59887",
    );
    fill(
      x - depth + 1,
      y - depth + 1,
      w + depth * 2 - 2,
      h + depth * 2 - 3,
      colour,
    );
    fill(x - 1, y - 1, w + 2, h + 2, "#232326");
  }
  function wall(r) {
    if (r === 2) {
      for (let i = 0; i < 256; i += 12.8) {
        grad(0, i, 256, 14, "#bebebe", "#efeee8");
        fill(0, i, 256, 1, "#777873");
        fill(0, i + 12, 256, 0.8, "#ffffff");
      }
      return;
    }
    if (r === 4 || r === 6) {
      material("gravel");
      fill(0, 0, 256, 256, r === 4 ? "#ddd8cecb" : "#c5c5c3c9");
      for (const x of [0, 128]) {
        fill(x, 0, 1.4, 256, "#6f6d6855");
        fill(x + 1.5, 0, 1, 256, "#f5f5ee70");
      }
    } else {
      const [m, n] = {
        0: ["clay", 2],
        1: ["cream", 2],
        3: ["brown", 1],
        5: ["brown", 1],
      }[r];
      material(m, n);
      if (r === 5) fill(0, 0, 256, 256, "#2e3435a6");
      if (r === 3) fill(0, 0, 256, 256, "#983d261e");
      if (r === 0) fill(0, 0, 256, 256, "#a4472f29");
    }
    if (r >= 4) {
      fill(0, 0, 256, 9, r === 5 ? "#8e8e8a" : "#d6d5cb");
      grad(0, 9, 256, 7, "#1b191671", "#27252500");
      fill(0, 0, 256, 1, "#383b3b");
      fill(0, 254, 256, 2, "#7c7c785a");
    }
  }
  function windowBay(r, c) {
    const large = c === 2 || r >= 4;
    const w = (r >= 4 ? [0, 207, 231, 162] : [0, 105, 173, 86])[c];
    const h = r >= 4 ? (c === 2 ? 197 : 157) : c === 3 ? 98 : 112;
    const x = Math.floor((256 - w) / 2),
      y = r >= 4 ? 28 : c === 3 ? 65 : 57;
    const trim = casing[r],
      lip = r < 4 ? 5 : 3;
    if (r === 2 && c !== 2) {
      for (const start of [x - 28, x + w + 6]) {
        fill(start, y - 5, 22, h + 11, "#48545b");
        for (let k = 0; k < h; k += 4)
          fill(start + 2, y + k, 18, 2, "#252a2d8a");
      }
    }
    if (r === 0 || r === 1 || r === 3) {
      fill(x - 10, y - 14, w + 20, 11, "#39322966");
      for (let k = 0; k < w + 19; k += 7)
        fill(x - 9 + k, y - 13, 6, 9, r === 1 ? "#b29770" : "#965a43");
    }
    reveal(x, y, w, h, lip, trim);
    if (r >= 4) {
      // Full-height curtain wall and sill-height mullioned assemblies.
      const bays = [
        [9, 247],
        [350, 247],
        [693, 247],
        [1037, 247],
        [1375, 247],
        [10, 569],
        [350, 569],
        [685, 569],
        [1022, 569],
      ];
      const [a, b] = bays[(r * 3 + c * 5) % bays.length];
      stamp("glass", [a, b, 322, b > 500 ? 201 : 305], x, y, w, h);
      if (r === 5 && c === 2) {
        grad(x, y + h - 69, w, 68, "#26303993", "#9caaa7c6");
        for (let i = 0; i < w; i += 15)
          fill(x + i, y + h - 70, 2, 69, "#212528");
        fill(x, y + h - 71, w, 4, "#1f2021");
      }
    } else if (large) {
      stamp("homes", mullions[(r * 2 + c) % 6], x, y, w, h);
    } else {
      const n = c === 3 ? 1 : 2;
      for (let i = 0; i < n; i++)
        stamp(
          "homes",
          sashes[(r * 5 + c * 3 + i) % 8],
          x + (i * w) / n,
          y,
          w / n,
          h,
        );
      if (n === 2) fill(x + w * 0.5 - 2, y, 4, h, trim);
    }
    grad(x, y, w, 11, "#10100e6e", "#21222300");
    grad(x, y, 7, h, "#10100e55", "#21222300", true);
    if (r < 4) {
      const sill = y + h + lip - 2;
      fill(x - 10, sill, w + 20, 6, "#cbc5b3");
      fill(x - 10, sill, w + 20, 1.4, "#f3efdc");
      grad(x - 10, sill + 6, w + 20, 8, "#21191990", "#24191300");
    }
  }
  function shopWindow(r, entry) {
    const trim = r === 2 ? "#332e29" : "#313739";
    const x = 12,
      w = 232,
      y = 46,
      h = 197;
    reveal(x, y, w, h, 5, trim);
    if (entry) {
      const dw = 134;
      const offset = (w - dw) / 2;
      for (const u of [x, x + w - offset])
        stamp("glass", [789, 5, 111, 214], u, y, offset, h);
      stamp("homes", [108, 306, 169, 162], x + offset, y, dw, h);
      for (const u of [x + offset, x + w - offset])
        fill(u - 2, y, 4, h, "#252521");
      fill(x + offset, y + 161, dw, 36, "#1a222332");
      fill(x + offset, y + 196, dw, 7, "#9d9990");
    } else {
      stamp("glass", [11 + 341 * (r % 6), 1298, 318, 229], x, y, w, h);
      fill(x, y + 36, w, 4, trim);
      for (const u of [x + 2, x + w / 2, x + w - 4]) fill(u, y, 4, h, trim);
      fill(x - 3, 232, w + 6, 15, "#383634");
      fill(x - 3, 247, w + 6, 9, "#87867d");
    }
    fill(
      0,
      12,
      256,
      31,
      [
        "#4a4541",
        "#363a3e",
        "#313c3d",
        "#444b51",
        "#595a59",
        "#393a3c",
        "#555e62",
      ][r],
    );
    fill(0, 13, 256, 2, "#888675");
    grad(0, 43, 256, 13, "#10100fc4", "#25242300");
    fill(0, 41, 256, 3, "#282827");
  }
  function door(r) {
    const pair = r >= 4;
    const w = pair ? 136 : 87,
      h = 177,
      x = 128 - w / 2,
      y = 68;
    if (pair) {
      reveal(39, 35, 178, 210, 6, "#444947");
      for (const start of [39, 194])
        stamp("glass", [790, 11, 106, 209], start, 35, 23, 210);
      stamp("glass", [20, 575, 312, 151], 60, 35, 136, 33);
    }
    reveal(x, y, w, h, 5, casing[r]);
    if (pair) stamp("homes", [108, 306, 169, 162], x, y, w, h);
    else stamp("homes", doors[[3, 2, 0, 1][r]], x, y, w, h);
    if (!pair) {
      fill(x + 6, y + 96, 5, 9, "#2b2522");
      fill(x + 7, y + 99, 11, 2, "#ab9070");
      fill(x - 25, y + 77, 8, 9, "#64594c");
      fill(x - 24, y + 79, 5, 5, "#ded3af");
      fill(x - 31, y + 21, 15, 21, "#383932");
      grad(x - 29, y + 24, 11, 15, "#e6e0d2", "#a28f68");
      fill(x - 33, y + 20, 19, 3, "#2b2c2b");
      fill(x - 10, y - 13, w + 20, 8, "#ebdfcd");
      grad(x - 10, y - 6, w + 20, 9, "#130d065f", "#10101000");
    }
    for (let i = 0; i < 2; i++) {
      const pad = w / 2 + 8 + i * 6;
      grad(128 - pad, 245 + i * 5, pad * 2, 6, "#c2bcaf", "#817e76");
    }
  }
  function utility(c) {
    if (c < 3) {
      const tone = [
        [70, 71, 76],
        [97, 81, 72],
        [93, 95, 97],
      ][c];
      for (let j = 0; j < 16; j++) {
        const y = 16 * j;
        for (let i = -1; i < 5; i++) {
          const x = i * 64 + (j % 2) * 32;
          const d = Math.round((random() - 0.5) * 16);
          fill(x, y, 64, 16, "rgb(" + tone.map((v) => v + d).join(",") + ")");
          fill(x, y, 1, 16, "#1b171732");
        }
        grad(0, y, 256, 6, "#0e0f125b", "#14141300");
        fill(0, y, 256, 1, "#1011108a");
      }
    } else if (c < 5) {
      material("gravel");
      fill(0, 0, 256, 256, c === 3 ? "#666a6d98" : "#d3cfc39f");
      if (c === 3)
        for (const x of [0, 85, 170]) {
          fill(x, 0, 2.4, 256, "#4647488c");
          fill(x + 3, 0, 1.1, 256, "#cecec657");
        }
    } else if (c === 5) {
      wall(2);
      reveal(21, 57, 214, 194, 6, "#dfd9cd");
      stamp("glass", [1367, 581, 324, 179], 21, 57, 214, 194);
      grad(21, 57, 214, 13, "#17120f79", "#221b1700");
    } else if (c === 6) {
      wall(3);
      reveal(20, 46, 216, 209, 7, "#aaa79e");
      stamp("glass", [1809, 807, 219, 211], 20, 46, 216, 209);
    } else {
      material("gravel");
      fill(0, 0, 256, 256, "#bba991a6");
      grad(0, 0, 256, 21, "#32291ea9", "#58423100");
    }
  }
  // A five-pixel edge extrusion keeps the mip levels from picking up
  // neighbouring cells. The shader maps the central 246 pixels.
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      fill(0, 0, 256, 256, "#91897d");
      if (r === 7) utility(c);
      else if (c === 7) {
        material("gravel");
        fill(0, 0, 256, 256, "#aea79b8f");
        fill(0, 0, 256, 3, "#bbb1a2");
        grad(0, 3, 256, 10, "#403838b2", "#4d403000");
      } else {
        wall(r);
        if (c > 0 && c <= 3) windowBay(r, c);
        if (c === 4) door(r);
        if (c === 5 || c === 6) shopWindow(r, c === 6);
      }
      grain(r === 7 && c < 3 ? 27 : 8);
      const x = c * 256,
        y = r * 256;
      atlas.drawImage(cell, x + 5, y + 5, 246, 246);
      for (const side of [0, 1]) {
        atlas.drawImage(
          cell,
          255 * side,
          0,
          1,
          256,
          x + 251 * side,
          y + 5,
          5,
          246,
        );
        atlas.drawImage(
          sheet,
          x,
          y + 5 + 245 * side,
          256,
          1,
          x,
          y + 251 * side,
          256,
          5,
        );
      }
    }
  }
  return sheet.toDataURL().split(",")[1];
}

const images = {};
for (const [key, name] of Object.entries(inputs))
  images[key] =
    "data:image/webp;base64," +
    (await readFile("public/art/" + name + ".webp", "base64"));
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
try {
  const page = await browser.newPage();
  const data = await page.evaluate(paint, images);
  const png = Buffer.from(data, "base64");
  for (const [dir, w, q] of [
    ["art", 2048, 92],
    ["mobile/art", 1024, 87],
  ])
    execFileSync(
      "cwebp",
      [
        "-quiet",
        "-resize",
        String(w),
        "0",
        "-q",
        String(q),
        "-m",
        "5",
        "-o",
        "public/" + dir + "/CityFacades.webp",
        "--",
        "-",
      ],
      { input: png },
    );
} finally {
  await browser.close();
}
