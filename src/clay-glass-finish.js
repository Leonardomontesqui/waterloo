import { ClampToEdgeWrapping, DoubleSide } from "three";
import { texture } from "./build.js";

const finishes = {
  "Gallery vermilion": ["clay", 1.43, 0.823, 0.672, 0.32],
  "Gallery limewash": ["buff", 1.91, 1.92, 1.978, 0.117],
  "Gallery paving": ["herring", 1.169, 1.03, 0.908, 0.255],
  "Gallery sapele": ["wood", 1.039, 0.461, 0.176, 0.156],
};

let details;
export function finishGallery(o, name, textures) {
  const surface = finishes[name];
  if (surface) {
    const [kind, r, g, b, relief] = surface;
    const m = (o.material = textures[kind].clone());
    m.name = name;
    m.color.setRGB(r, g, b);
    m.normalScale.setScalar(relief);
    if (kind === "buff") m.emissive.setRGB(0.093, 0.072, 0.053);
  } else if (name === "Gallery glaze" || name === "Gallery cast glass") {
    const m = o.material;
    m.envMap = textures.windows.envMap;
    m.envMapIntensity = name === "Gallery glaze" ? 0.528 : 1.129;
    m.emissive.setRGB(0.021, 0.018, 0.014);
    m.side = DoubleSide;
  } else if (name === "Gallery print" || name === "Gallery mullions") {
    if (!details) {
      details = texture("art/CCGG-details");
      details.flipY = false;
      details.wrapS = details.wrapT = ClampToEdgeWrapping;
    }
    const m = o.material;
    m.map = m.emissiveMap = details;
    m.color.setScalar(1);
    m.emissive.setScalar(0.181);
    if (name === "Gallery mullions") {
      m.transparent = true;
      m.depthWrite = false;
      m.side = DoubleSide;
      m.envMap = textures.windows.envMap;
      m.envMapIntensity = 0.709;
    }
  }
}
