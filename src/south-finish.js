import { RepeatWrapping } from "three";
import { canvas } from "./build.js";

// Each row is a course of 160 × 320 mm pavers, one tile across by
// twelve long. The course positions follow the turn in the mesh UVs.
// Some runs are only two stones long, others extend across the tile.
const courses = [
  "334333333343",
  "333333344332",
  "222211223222",
  "454544555455",
  "222232222233",
  "334333332233",
  "111122322211",
  "234333333322",
  "333443333333",
  "555443333445",
  "332323344433",
  "222211211222",
  "233323333334",
  "322223333333",
  "443555555444",
  "333332223334",
  "333344333323",
  "112212222221",
  "333433443333",
  "455455544433",
  "333333332222",
  "233232223333",
  "121121222211",
  "333333444333",
];
function pathPavers(textures) {
  const palette = ["", "#89827f", "#99958e", "#a7a398", "#b9ac99", "#d5c7ab"];
  const tile = canvas(768, 768, (g) => {
    g.fillStyle = "#6e665a";
    g.fillRect(0, 0, 768, 768);
    courses.forEach((row, i) => {
      const x = i * 32;
      for (let j = -1; j < 12; j++) {
        const y = j * 64 + (i % 2) * 32;
        g.fillStyle = palette[row[(j + 12) % 12]];
        g.fillRect(x + 1, y + 1, 31, 63);
        g.fillStyle = "rgba(255,245,210,.31)";
        g.fillRect(x + 1, y + 1, 30, 1);
        g.fillRect(x + 1, y + 1, 1, 62);
        g.fillStyle = "rgba(71,53,38,.21)";
        g.fillRect(x + 31, y + 2, 1, 62);
        g.fillRect(x + 2, y + 63, 29, 1);
      }
    });
  });
  tile.wrapS = tile.wrapT = RepeatWrapping;
  const m = textures.pebbled.clone();
  m.map = tile;
  m.normalScale.setScalar(0.41);
  m.color.setRGB(0.964, 0.969, 0.973);
  m.name = "Two Row Path";
  return m;
}

// All the paint and paving on this site use a common plane in metres.
// Keeping the aggregate in register on both sides of the lines makes
// the underlying texture visible through the faded areas of the paint.
const ground = {
  cedar: ["wood", 0.91, 0.873, 0.763, 0.372],
  road: ["road", 1.17, 1.14, 1.16, 0.38],
  parking: ["road", 1.518, 1.432, 1.417, 0.37],
  "dark roll": ["road", 0.833, 0.812, 0.854, 0.413],
  kerb: ["stone", 2.496, 2.482, 2.863, 0.216],
  concrete: ["pebbled", 2.954, 3.112, 3.731, 0.26],
  island: ["pebbled", 2.395, 2.43, 2.965, 0.277],
  cycleway: ["path", 1.39, 1.39, 1.48, 0.228],
  walk: ["path", 1.64, 1.789, 1.967, 0.451],
  formwork: ["pebbled", 2.46, 2.559, 3.028, 0.375],
  stone: ["pebbled", 2.974, 2.851, 2.871, 0.379],
  quarried: ["stone", 2.738, 2.782, 3.072, 0.356],
  split: ["stone", 1.731, 1.662, 1.842, 0.294],
  square: ["herring", 4.74, 5.23, 6.49, 0.351],
  gneiss: ["streambed", 1.104, 1.098, 1.08, 0.63],
  bed: ["humus", 0.823, 0.772, 0.761, 0.596],
  rough: ["streambed", 1.66, 1.78, 1.853, 0.545],
};
const paint = new Set([
  "traffic white",
  "traffic yellow",
  "faded stripe",
  "blue",
  "priority",
  "parking yellow",
  "old parking paint",
]);

export function finishSouthRing(mesh, name, textures) {
  if (name === "Shelter vision") {
    const glass = textures.insideGlass.clone();
    glass.name = name;
    glass.opacity = 0.174;
    glass.color.set(0x98b4ad);
    glass.roughness = 0.156;
    glass.envMapIntensity = 0.871;
    glass.depthWrite = false;
    mesh.material = glass;
    return;
  }
  if (!name.startsWith("Gateway • ")) return;
  const key = name.slice("Gateway • ".length);
  if (key === "Two Row") {
    mesh.material = pathPavers(textures);
    return;
  }
  if (key === "short grass") {
    mesh.material = textures.grass;
    return;
  }
  const spec = ground[key];
  if (!spec && !paint.has(key)) return;
  const [sample, r, g, b, strength] = spec ?? ["road", 0, 0, 0, 0.208];
  const material = textures[sample].clone();
  material.name = name;
  if (spec) material.color.setRGB(r, g, b);
  else {
    material.color.copy(mesh.material.color);
    material.color.r *= 7.272;
    material.color.g *= 7.439;
    material.color.b *= 8.476;
  }
  material.normalScale.setScalar(strength);
  mesh.material = material;
}
