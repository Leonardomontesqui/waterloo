import { texture } from "./build.js";

const sheets = {};

export function northfieldFinish(o, name, textures) {
  const [code, key] = name.split(" • ");
  const material = o.material;
  material.color.set(0xffffff);
  if (key === "printing" || key === "storefront" || key === "mesh") {
    const atlas = sheets[code] ??= texture("art/" + code);
    atlas.flipY = false;
    material.map = atlas;
    if (key === "storefront") {
      material.envMap = textures.glass.envMap;
      material.envMapIntensity = 0.7;
      material.metalness = 0.33;
      material.roughness = 0.19;
    } else if (key === "mesh") {
      material.alphaTest = 0.34;
      material.side = textures.glass.side;
    }
  } else if (key === "light") {
    material.emissive.set(0xfffdf2);
    material.emissiveIntensity = 1.28;
  } else if (key === "film") {
    o.material = textures.atrium.clone();
    o.material.opacity = 0.35;
  } else if (textures[key]) {
    o.material = textures[key].clone();
    o.material.vertexColors = true;
    if (key === "path") {
      o.material.roughness = 0.46;
      o.material.normalScale.setScalar(0.07);
    }
  }
}
