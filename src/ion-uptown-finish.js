import { DoubleSide, RepeatWrapping } from "three";
import { animatedSigns } from "./ion-uptown-signals.js";
import { canvas, kingStreetAtlas, texture } from "./build.js";

let graphics, frit, terminal, railing, northfield, research;

export function ionWayfinding() {
  if (!graphics) {
    graphics = texture("art/ion-wayfinding");
    // The atlas uses the GLB UV origin at the upper-left corner.
    graphics.flipY = false;
  }
  return graphics;
}

function canopy() {
  const map = canvas(128, 128, (g) => {
    g.fillStyle = "#777";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "white";
    // The canopy sheets have a dithered field of small square frits.
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++)
        if ((i * i * 5 + j * 7 + 2 * i * j) % 13 < 6)
          g.fillRect(i * 8 + 1, j * 8 + 1, 3, 3);
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  return map;
}

export function finishIon(mesh, name, textures) {
  const m = mesh.material;
  if (
    name === "ION • Northfield" ||
    name === "ION • Research" ||
    name === "ION • Conestoga" ||
    name === "ION • perforated screen"
  ) {
    if (name === "ION • Research")
      m.map = research ??= texture("art/ion-research");
    else if (name === "ION • Northfield")
      m.map = northfield ??= texture("art/ION-Northfield");
    else m.map = terminal ??= texture("art/conestoga-signs");
    m.map.flipY = false;
    m.map.userData.sharedCampus = true;
    m.color.set(0xffffff);
    m.alphaTest = name === "ION • Northfield" ? 0.34 : 0.36;
    if (name === "ION • perforated screen") {
      m.side = DoubleSide;
    } else mesh.castShadow = false;
  } else if (name === "ION • balusters") {
    m.alphaMap = railing ??= canvas(128, 4, (g) => {
      g.fillStyle = "#fff";
      for (let j = 0; j < 128; j += 16) g.fillRect(j, 0, 3, 4);
    });
    m.alphaMap.wrapS = m.alphaMap.wrapT = RepeatWrapping;
    m.alphaMap.userData.sharedCampus = true;
    m.side = DoubleSide;
    m.alphaTest = 0.34;
  } else if (name === "ION • retaining") {
    mesh.material = textures.pebbled.clone();
    mesh.material.color.setRGB(2.38, 2.08, 1.92);
    mesh.material.normalScale.setScalar(0.68);
  } else if (name === "ION • track slab") {
    mesh.material = textures.path;
  } else if (name === "ION • terminal asphalt") {
    mesh.material = textures.road;
  } else if (name === "ION • embankment") {
    mesh.material = textures.grass;
  } else if (name === "ION • ballast") {
    mesh.material = textures.ballast;
    mesh.castShadow = false;
  } else if (name === "ION • cycle stencil") {
    m.map = kingStreetAtlas();
    m.alphaTest = 0.38;
    mesh.castShadow = false;
  } else if (name === "ION • wayfinding") {
    m.map = ionWayfinding();
    m.color.set(0xffffff);
    m.roughness = 0.61;
    m.metalness = 0.03;
    animatedSigns(mesh);
  } else if (
    name === "Heated glazing" ||
    name === "ION • shelter glass" ||
    name === "ION • station glass" ||
    name === "ION • canopy frit"
  ) {
    const roof = name === "ION • canopy frit";
    m.transparent = true;
    m.depthWrite = false;
    m.side = DoubleSide;
    m.forceSinglePass = true;
    m.opacity = roof ? 0.67 : 0.225;
    if (roof) m.alphaMap = frit ??= canopy();
    m.envMapIntensity = 0.807;
    mesh.castShadow = false;
  }
}
