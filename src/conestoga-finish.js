import { ClampToEdgeWrapping, DoubleSide, FrontSide } from "three";

const finishes = {
  "Pale terrazzo": ["terrazzo", 1, 1, 1],
  "Graphite tile": ["slateTile", 0.247, 0.258, 0.285],
  "Split stone": ["stone", 0.36, 0.362, 0.384],
  Limestone: ["pebbled", 1.64, 1.45, 1.167],
  "Ribbed panels": ["shingle", 1.39, 1.53, 1.62],
  Masonry: ["ironspot", 1.225, 0.79, 0.56],
  Wood: ["wood", 1.13, 0.646, 0.375],
  Broadloom: ["broadloom", 0.49, 0.334, 0.412],
  "Built-up roof": ["path", 0.906, 0.937, 0.933],
  "Brushed alloy": ["zinc", 0.71, 0.748, 0.757],
};

let atlas;
export function finishConestoga(o, name, textures, texture) {
  const key = name.slice(5);
  const finish = finishes[key];
  if (finish) {
    const [surface, r, g, b] = finish;
    const m = (o.material = textures[surface].clone());
    m.side = FrontSide;
    m.name = name;
    if (key !== "Pale terrazzo") m.color.setRGB(r, g, b);
    if (surface === "stone") m.normalScale.setScalar(0.265);
    if (surface === "shingle") m.normalScale.setScalar(0.17);
    return;
  }
  if (key === "Corridor glazing") {
    const m = (o.material = textures.atrium.clone());
    m.name = name;
    m.side = DoubleSide;
    m.depthWrite = false;
    m.opacity = 0.241;
    m.color.set(0xb1c6c9);
    m.roughness = 0.164;
    m.envMapIntensity = 0.74;
    o.castShadow = false;
  }
  if (key === "Printed film" || key === "Masthead") {
    if (!atlas) {
      atlas = texture("art/CM");
      atlas.flipY = false;
      atlas.wrapS = atlas.wrapT = ClampToEdgeWrapping;
    }
    const m = o.material;
    m.map = m.emissiveMap = atlas;
    m.color.setScalar(1);
    m.emissive.setScalar(key === "Masthead" ? 0.63 : 0.192);
    if (key === "Masthead") m.alphaTest = 0.38;
    o.castShadow = false;
  } else if (key === "Milk glass") o.castShadow = false;
}
