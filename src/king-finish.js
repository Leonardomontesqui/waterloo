import { leafKinds } from "./distant-mesh.js";
import { maskLeaves } from "./leaf-cards.js";
import * as T from "three";
import { materialPath } from "./render-budget.js";
import { loadTexture } from "./image-texture.js";

// The GLBs carry the target diffuse colours. Compensate for the mean
// albedo of each shared scan while preserving its mortar and surface wear.
const scans = {
  timber: ["wood", 4.598, 8.487, 17.976, 0.17],
  buff: ["buff", 2.25, 3.13, 4.94, 0.24],
  clay: ["clay", 3.18, 5.88, 9.19, 0.28],
  brick: ["brick", 5.71, 8.83, 10.52, 0.21],
  stone: ["stone", 4.73, 4.93, 6.82, 0.13],
  road: ["road", 7.73, 7.87, 8.84, 0.18],
  walk: ["path", 3.92, 4.86, 6.49, 0.22],
  kerb: ["pebbled", 5.38, 6.15, 8.16, 0.23],
  slate: ["shingle", 7.25, 21.5, 29.3, 0.27],
};
const palette = {
  "chancel walnut": "timber",
  "cedar beams": "timber",
  "inlaid hardwood": "timber",
  "golden oak": "timber",
  "pew ends": "timber",
  "wine carpet": "kerb",
  "parchment carpet": "kerb",
  travertine: "stone",
  "pale sandstone": "kerb",
  "rustic lime": "kerb",
  "flint trim": "stone",
  "sanctuary tile": "slate",
  "pearl stone": "stone",
  "cedar mulch": "road",
  "crushed stone": "kerb",
  "charcoal brick": "brick",
  "china clay": "kerb",
  "smoked tile": "road",
  "book carpet": "kerb",
  "book oak": "kerb",
  "book maple": "kerb",
  "red wirecut": "clay",
  "salmon trim": "clay",
  "porter brick": "clay",
  sandblast: "kerb",
  "pale cast": "kerb",
  "blue brick": "brick",
  "carved limestone": "kerb",
  "dressed stone": "stone",
  "buff stone": "kerb",
  "rose brick": "clay",
  "brick bands": "clay",
  "honed concrete": "stone",
  "honed stucco": "kerb",
  "dark slate": "road",
  "red oxide": "road",
  "dark walnut": "road",
  "butcher block": "road",
  "foyer mat": "road",
  "oak table": "road",
  espresso: "road",
  "cream brick": "buff",
  "yellow brick": "buff",
  "salmon brick": "clay",
  "porcelain brick": "buff",
  "weathered cream": "buff",
  "carved sandstone": "kerb",
  "black granite": "road",
  "bright membrane": "road",
  "channel iron": "road",
  walnut: "road",
  cedar: "slate",
  limewash: "buff",
  "rail brick": "clay",
  "rustic brick": "clay",
  "umber brick": "brick",
  sandstone: "kerb",
  ashlar: "kerb",
  cast: "stone",
  "peach render": "kerb",
  "bank render": "kerb",
  "fluted bark": "road",
  "slate planter": "stone",
  "weathering steel": "stone",
  "deep concrete": "stone",
  "tree grille": "road",
  parkade: "road",
  asphalt: "road",
  felt: "road",
  mulch: "road",
};
const shopfronts = new Map();
let glass, wire;

// One square metre of the nursery enclosure, a galvanized diamond weave.
function meshWire() {
  const n = 128;
  const pixels = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const p = 4 * (j * n + i);
      pixels[p] = pixels[p + 1] = pixels[p + 2] = 255;
      pixels[p + 3] = (i + j) % 16 < 2 || (i - j + n) % 16 < 2 ? 235 : 0;
    }
  }
  const map = new T.DataTexture(pixels, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// The white dots fade out just above the seats. Repeat one 2.48 m
// section on both sides of the glass at the two matching bus stops.
function shelterDots() {
  const n = 256;
  const pixels = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    const radius = 2.3 * Math.max(0, 1 - Math.abs(y - 98) / 66);
    for (let x = 0; x < n; x++) {
      const d = Math.hypot(
        ((x + 4 * (Math.floor(y / 8) % 2)) % 8) - 3.5,
        (y % 8) - 3.5,
      );
      const i = 4 * (x + y * n);
      pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
      pixels[i + 3] = 60 + 193 * Math.min(1, Math.max(0, radius + 0.55 - d));
    }
  }
  const pattern = new T.DataTexture(pixels, n, n);
  pattern.wrapS = pattern.wrapT = T.RepeatWrapping;
  pattern.magFilter = T.LinearFilter;
  pattern.minFilter = T.LinearMipmapLinearFilter;
  pattern.generateMipmaps = true;
  pattern.flipY = true;
  pattern.needsUpdate = true;
  return pattern;
}
export function finishKing(o, code, name, textures) {
  const key = name.slice(7);
  if (key === "parish lawn") {
    o.material = textures.grass;
    return;
  }
  if (key === "garden mesh") {
    o.material.map = wire ??= meshWire();
    o.material.side = T.DoubleSide;
    o.material.transparent = true;
    o.material.depthWrite = false;
    return;
  }
  if (code === "Sanctuary" && (key === "cream shade" || key === "plaster")) {
    o.material.emissive.set(0xffddac);
    o.material.emissiveIntensity = key === "plaster" ? 0.17 : 0.59;
    return;
  }
  if (key === "lamp" || key === "strip lamp") {
    o.material.emissive.set(0xffdeb1);
    o.material.emissiveIntensity = 0.47;
    return;
  }
  if (
    key === "dress glass" ||
    key === "book glass" ||
    key === "cafe glass" ||
    key === "milk glass" ||
    key === "seed glass" ||
    key === "dining glass" ||
    key === "patio glass"
  ) {
    const glass = textures.insideGlass.clone();
    glass.name = name;
    glass.opacity = key === "milk glass" ? 0.69 : 0.23;
    glass.side = T.DoubleSide;
    glass.color.set(0x89a2a7);
    o.material = glass;
    return;
  }
  if (key === "shelter glass" || key === "shelter canopy") {
    const pane = textures.insideGlass.clone();
    pane.name = name;
    pane.side = T.DoubleSide;
    pane.roughness = 0.19;
    if (key === "shelter glass") {
      pane.opacity = 0.79;
      pane.color.set(0xc8d8d9);
      pane.map = glass ??= shelterDots();
    } else {
      pane.opacity = 0.69;
      pane.color.set(0x516676);
    }
    o.material = pane;
    return;
  }
  if (key === "perennials") {
    maskLeaves(o.material, leafKinds.bed);
    o.material.color.set(0xffffff);
    return;
  }
  if (
    key === "shopfronts" ||
    key === "hall vision" ||
    key === "hall lettering"
  ) {
    // Load only with the nearby block. Lettering and glass are UV islands
    // of the actual recessed faces, including both sides of the corner.
    if (!shopfronts.has(code)) {
      const map = loadTexture(materialPath("art/" + code));
      map.colorSpace = T.SRGBColorSpace;
      map.flipY = false;
      map.anisotropy = 4;
      map.userData.sharedCampus = true;
      shopfronts.set(code, map);
    }
    o.material.map = shopfronts.get(code);
    if (key === "hall vision") {
      o.material.envMap = textures.windows.envMap;
      o.material.envMapIntensity = 0.85;
      o.material.roughness = 0.19;
      o.material.emissiveMap = o.material.map;
      o.material.emissive.setScalar(0.078);
    } else if (key === "hall lettering") {
      o.material.alphaTest = 0.4;
    }
    if (code === "Sanctuary") {
      o.material.emissiveMap = o.material.map;
      o.material.emissive.set(0xfff5ed);
      o.material.emissiveIntensity = 0.46;
    }
    o.material.color.set(0xffffff);
    return;
  }
  const scan = scans[palette[key] ?? key];
  if (!scan) return;
  const [surface, r, g, b, n] = scan;
  const paint = o.material.color;
  const finish = textures[surface].clone();
  finish.name = name;
  finish.color.setRGB(paint.r * r, paint.g * g, paint.b * b);
  finish.normalScale.setScalar(n);
  if (code === "Sanctuary") {
    // Timber and carpet receive a warm indirect contribution under the roof.
    finish.emissive.copy(finish.color);
    finish.emissiveMap = finish.map;
    finish.emissiveIntensity = surface === "wood" ? 0.39 : 0.26;
  }
  finish.side = T.FrontSide;
  o.material = finish;
}
