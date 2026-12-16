import { DoubleSide, ClampToEdgeWrapping, RepeatWrapping } from "three";
import { texture, canvas } from "./build.js";
import { creekTime } from "./water-surface.js";

// One original sheet per block, fetched when the first facade streams in.
const sheets = new Map();
function shopfronts(file = "TownSquare-shopfronts") {
  if (!sheets.has(file)) {
    const sheet = texture("art/" + file);
    sheet.flipY = false;
    sheet.wrapS = sheet.wrapT = ClampToEdgeWrapping;
    sheet.userData.sharedCampus = true;
    sheets.set(file, sheet);
  }
  return sheets.get(file);
}

const surfaces = {
  "plaza sand": ["path", 1.293, 1.271, 1.234],
  "rose piers": ["stone", 1.58, 0.83, 0.827],
  "buff screen": ["stone", 2.03, 1.916, 1.782],
  "warm stone": ["stone", 1.73, 1.61, 1.5],
  "ash veneer": ["wood", 1.06, 0.55, 0.263],
  "pew oak": ["wood", 1.62, 1.25, 0.905],
  "panel oak": ["wood", 0.618, 0.357, 0.213],
  terrazzo: ["pebbled", 2.471, 2.329, 2.069],
  limestone: ["stone", 2.08, 1.75, 1.254],
  "oak counter": ["wood", 0.704, 0.482, 0.311],
  "corten steel": ["stone", 0.646, 0.261, 0.144],
  "weathering steel": ["stone", 0.529, 0.213, 0.149],
};

// Unlike the horizontal pools the water here moves down a lip. Sample the
// existing normal texture along the fall and reuse the river animation clock.
function cascade(shader) {
  shader.uniforms.creekTime = creekTime;
  shader.fragmentShader =
    "uniform float creekTime;\n" +
    shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
    vec2 veil = vNormalMapUv * vec2(1.63, .33);
    vec2 drops = texture2D(normalMap, veil + vec2(.008,.53) * creekTime).rg - .5;
    vec2 flow = texture2D(normalMap, veil * vec2(.413,.857) + vec2(-.01,.46) * creekTime).rg - .5;
    normal = normalize(tbn * vec3(.46 * drops + .3 * flow, 1.0));
    diffuseColor.rgb *= .88 + clamp(1.652 * drops.r + .73 * flow.g, -.36, .957);
    `,
    );
}

// Three limestone courses per sheet. Their joints continue through returns.
let sandstone;
function churchCourses() {
  if (!sandstone) {
    sandstone = canvas(384, 384, (g, n) => {
      g.fillStyle = "#d8b88e";
      g.fillRect(0, 0, n, n);
      for (let row = 0; row < 3; row++) {
        const v = row * 128;
        g.fillStyle = "#82694e";
        g.fillRect(0, v, n, 1.71);
        g.fillStyle = "#e9cda9";
        g.fillRect(0, v + 1.71, n, 1.42);
        g.fillStyle = "#b79a77";
        g.fillRect(0, v, 1.25, 128);
      }
    });
    sandstone.wrapS = sandstone.wrapT = RepeatWrapping;
  }
  return sandstone;
}

export function finishUptown(o, name, textures) {
  const kind = name.slice("Mall • ".length);
  const m = o.material;
  const erb = kind === "Erb vision" || kind === "Erb lettering";
  if (kind === "Marsland glass") {
    m.map = m.emissiveMap = shopfronts("Marsland-details");
    m.color.setScalar(1);
    m.emissive.setScalar(0.079);
    m.envMap = textures.windows.envMap;
    m.envMapIntensity = 1.09;
    m.roughness = 0.17;
  } else if (
    kind === "civic print" ||
    kind === "civic glass" ||
    kind === "BMO enamel"
  ) {
    m.map = m.emissiveMap = shopfronts("Civic-details");
    m.color.setScalar(1);
    m.emissive.setScalar(kind === "civic glass" ? 0.115 : 0.247);
    if (kind === "civic glass") {
      m.envMap = textures.windows.envMap;
      m.envMapIntensity = 0.83;
      m.roughness = 0.286;
    }
  } else if (kind === "cut sandstone") {
    m.map = churchCourses();
    m.color.setScalar(1);
  } else if (kind === "library vision") {
    const pane = (o.material = textures.atrium.clone());
    pane.name = name;
    pane.color.set(0x49626a);
    pane.opacity = 0.33;
    pane.side = DoubleSide;
    pane.depthWrite = false;
    pane.roughness = 0.136;
    pane.envMapIntensity = 0.76;
  } else if (
    ["books", "library print", "rubble stone", "library film"].includes(kind)
  ) {
    m.map = m.emissiveMap = shopfronts("WPL-details");
    m.color.setScalar(1);
    m.emissive.setScalar(kind === "rubble stone" ? 0.08 : 0.34);
    if (kind === "library film") {
      m.transparent = true;
      m.depthWrite = false;
      m.side = DoubleSide;
    }
  } else if (kind === "strip lights") {
    m.emissive.set(0xfff4da);
    m.emissiveIntensity = 1.28;
    m.side = DoubleSide;
  } else if (kind === "library slate carpet") {
    const carpet = (o.material = textures.broadloom.clone());
    carpet.name = name;
    carpet.color.set(0x908f89);
    carpet.emissive.set(0x252528);
  } else if (kind === "Atrium rooflights") {
    m.envMap = textures.windows.envMap;
    m.envMapIntensity = 0.83;
    m.side = DoubleSide;
  } else if (erb || ["fitted bays", "enamel signs", "doors"].includes(kind)) {
    const signs = kind === "enamel signs" || kind === "Erb lettering";
    m.map = m.emissiveMap = shopfronts(erb ? "ErbLot-details" : undefined);
    m.color.setScalar(1);
    m.emissive.setScalar(erb ? 0.115 : signs ? 0.33 : 0.22);
    if (!signs) {
      m.envMap = textures.windows.envMap;
      m.envMapIntensity = 0.6;
      m.roughness = 0.37;
    }
  } else if (kind === "plantings") {
    m.map = shopfronts();
    m.color.setScalar(1);
    m.alphaTest = 0.44;
    m.side = DoubleSide;
  } else if (kind === "entry lettering") {
    // One alpha-painted transom. Lettering and glass share the same UVs.
    m.map = m.emissiveMap = shopfronts();
    m.color.setScalar(1);
    m.emissive.setScalar(0.31);
    m.transparent = true;
    m.depthWrite = false;
    m.side = DoubleSide;
    m.envMap = textures.windows.envMap;
    m.envMapIntensity = 0.52;
  } else if (kind === "falling water") {
    const fall = (o.material = textures.water.clone());
    fall.name = name;
    fall.color.set(0x617881);
    fall.roughness = 0.184;
    fall.envMapIntensity = 0.82;
    fall.onBeforeCompile = cascade;
  } else if (surfaces[kind]) {
    const [key, r, g, b] = surfaces[kind];
    const mat = (o.material = textures[key].clone());
    mat.name = name;
    mat.color.setRGB(r, g, b);
    if (mat.normalMap) mat.normalScale.setScalar(0.19);
    // Warm indirect light softens the shadow across the two deep halls.
    if (kind === "pew oak") m.emissive.setRGB(0.248, 0.192, 0.135);
    if (kind === "ash veneer") m.emissive.setRGB(0.225, 0.128, 0.068);
    if (kind === "panel oak") m.emissive.setRGB(0.052, 0.021, 0.009);
    if (kind === "terrazzo") m.emissive.setRGB(0.214, 0.19, 0.152);
    if (kind.endsWith("steel")) mat.metalness = 0.31;
  } else if (
    [
      "feather grass",
      "straw tips",
      "glossy leaves",
      "geranium petals",
      "cobalt canvas",
      "pine canvas",
      "vermilion",
      "raspberry umbrella",
      "storefront aluminium",
    ].includes(kind)
  ) {
    m.side = DoubleSide;
  }
}
