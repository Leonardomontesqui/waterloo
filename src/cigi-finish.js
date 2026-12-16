import { ClampToEdgeWrapping, DoubleSide } from "three";
import { texture } from "./build.js";
import { waterSurface } from "./water-surface.js";

let sheet;

export function finishCigi(o, name, t) {
  const m = o.material;
  if (name === "CIGI windows" || name === "CIGI artwork") {
    m.map = sheet ??= texture("art/CIGI-courses");
    sheet.flipY = false;
    sheet.wrapS = sheet.wrapT = ClampToEdgeWrapping;
    m.color.setScalar(1);
    if (name === "CIGI windows") {
      m.envMapIntensity = 0.72;
      m.roughness = 0.36;
    }
  } else if (name === "CIGI masonry" || name === "CIGI precast") {
    const brick = (o.material = t.buff.clone());
    brick.normalScale.setScalar(0.196);
    if (name === "CIGI masonry") brick.color.setRGB(1.43, 1.55, 1.69);
    else brick.color.setRGB(0.86, 0.389, 0.266);
  } else if (name === "CIGI limestone" || name === "Membrane") {
    const wall = (o.material = t.pebbled.clone());
    wall.normalScale.setScalar(0.077);
    if (name === "CIGI limestone") wall.color.setRGB(1.99, 1.845, 1.661);
    else wall.color.setScalar(0.693);
  } else if (name === "CIGI grass" || name === "CIGI sedum") {
    const grass = (o.material = t.grass.clone());
    if (name === "CIGI sedum") grass.color.setRGB(0.77, 0.83, 0.51);
  } else if (name === "CIGI soil") {
    const soil = (o.material = t.stone.clone());
    soil.color.setRGB(0.382, 0.278, 0.199);
  } else if (name === "CIGI pool") {
    const water = (o.material = waterSurface(t.water));
    water.color.set(0x263834);
    water.normalScale.setScalar(0.064);
  } else if (name === "CIGI textiles") {
    const fabric = (o.material = t.broadloom.clone());
    fabric.color.setRGB(0.358, 0.322, 0.278);
  } else if (name === "CIGI bronze") {
    m.side = DoubleSide;
  }
}
