import { loadTexture } from "./image-texture.js";
import { iconWindows } from "./icon-material.js";
import { wcriCasements } from "./wcri-material.js";
import {
  bitmapSize,
  panelSize,
  panelCache,
  mobileGraphics,
  materialPath,
} from "./render-budget.js";
import { ripples } from "./water-surface.js";
export { creekTime } from "./water-surface.js";
import { glazing } from "./glazing";
import * as T from "three";
import { Walls } from "./motion";
export const PI = Math.PI;
export const mid = (p) =>
  p.reduce(([x, z], [u, v]) => [x + u / p.length, z + v / p.length], [0, 0]);
export const bounds = (p) =>
  [0, 1].flatMap((i) => [
    Math.min(...p.map((v) => v[i])),
    Math.max(...p.map((v) => v[i])),
  ]);
let seed = 19237;
export function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
export const signs = panelCache((mobileGraphics ? 4 : 24) * 1024 * 1024);
// A shared texture may have multiple copies in the scene. Test the
// individual sign's transform so the closest copy determines its priority.
class PrintedPanel extends T.Mesh {
  intersectsFrustum(view) {
    return (
      super.intersectsFrustum(view) &&
      signs.request(this.material.map, this.matrixWorld)
    );
  }
}
function raster(w, h, draw, panel) {
  const c = document.createElement("canvas");
  const [width, height] = panel
    ? panelSize(w, h, mobileGraphics)
    : bitmapSize(w, h, mobileGraphics);
  c.width = width;
  c.height = height;
  const context = c.getContext("2d");
  context.scale(width / w, height / h);
  draw(context, w, h);
  return c;
}
export function canvas(w, h, draw) {
  const tx = new T.CanvasTexture(raster(w, h, draw, false));
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 4;
  return tx;
}
const quad = new T.PlaneGeometry(),
  cube = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  mat = new T.MeshStandardMaterial({ roughness: 0.77 }),
  white = 0xffffff;
const temp = new T.Object3D();
export const texture = (name) => {
  const t = loadTexture(materialPath(name));
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
// The junction signs and generated cycle lanes share a single atlas.
let kingAtlas;
export function kingStreetAtlas() {
  if (!kingAtlas) {
    kingAtlas = texture("art/KingUniversity");
    kingAtlas.flipY = false;
  }
  return kingAtlas;
}
export const textures = {};
function linear(n) {
  const t = texture("art/" + n);
  t.colorSpace = T.NoColorSpace;
  return t;
}
function surface(id, n, scale) {
  const alt = [
    "pebbled",
    "terrazzo",
    "quartz",
    "humus",
    "streambed",
    "bark",
    "buff",
    "slateTile",
    "herring",
    "marble",
    "wood",
    "pavers",
    "shingle",
    "ballast",
    "clay",
    "ironspot",
  ].includes(id);
  const map = texture(alt ? "art/" + n + "-Diffuse" : n);
  const mat = new T.MeshStandardMaterial({ map, side: T.DoubleSide });
  if (id !== "tile") {
    mat.normalMap = linear(n + "-nor_gl");
    const strength = id === "grass" ? 0.6 : id === "pavers" ? 0.87 : 0.58;
    mat.normalScale.setScalar(strength);
    mat.roughnessMap = mat.aoMap = linear(n + "-arm");
    mat.aoMapIntensity = 1.12;
  }
  mat.userData.scale = scale;
  return mat;
}
export function prepare() {
  // Each texture repeat covers the capture width in metres from Poly Haven.
  for (const [id, n, scale] of [
    ["pebbled", "granular_concrete", 2.4],
    ["buff", "yellow_brick", 2],
    ["ironspot", "brick_wall_11", 4],
    ["clay", "red_brick", 1.4],
    ["wood", "wood_floor", 1.7],
    ["ballast", "gravel_stones", 2],
    ["pavers", "concrete_pavers_02", 2],
    ["shingle", "exterior_wall_cladding_02", 1.99],
    ["tile", "granite_tile_02", 1.88],
    ["herring", "herringbone_pavement", 2],
    ["marble", "marble_rock_01", 2.002],
    ["slateTile", "granite_tile_04", 2],
    ["bark", "bark_willow_02", 2.15],
    ["terrazzo", "terrazzo_tiles", 2],
    ["quartz", "granite_tile", 2.3],
    ["humus", "brown_mud_leaves_01", 1.3],
    ["streambed", "river_small_rocks", 2.9],
    ["grass", "grass_ground", 2.51],
    ["road", "asphalt_02", 3],
    ["path", "concrete_pavement", 1.8],
    ["stone", "concrete_wall_004", 2],
    ["brick", "red_brick_03", 1],
  ]) {
    textures[id] = surface(id, n, scale);
  }
  textures.wcriCasements = wcriCasements(canvas);
  textures.iconWindows = iconWindows(canvas);
  const shade = canvas(96, 96, (g) => {
    const ramp = g.createRadialGradient(48, 48, 1, 48, 48, 48);
    ramp.addColorStop(0, "#150f09b8");
    ramp.addColorStop(0.47, "#15110b6a");
    ramp.addColorStop(1, "#18140900");
    g.fillStyle = ramp;
    g.fillRect(0, 0, 96, 96);
  });
  textures.contact = new T.MeshBasicMaterial({
    map: shade,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  textures.ballast.color.set(0x858c95);
  textures.terrazzo.normalScale.setScalar(0.084);
  textures.terrazzo.color.setRGB(1.91, 2.635, 3.586);
  textures.terrazzo.roughness = 0.287;
  textures.terrazzo.roughnessMap = null;
  textures.quartz.normalScale.setScalar(0.35);
  textures.quartz.color.setRGB(1.268, 1.276, 1.251);
  textures.grass.color.setRGB(0.52, 1.1, 0.5);
  textures.grass.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "varying vec2 lawn;\nvoid main() {")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nlawn=(modelMatrix*vec4(transformed,1.)).xz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        `varying vec2 lawn;
float lawnHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lawnNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(lawnHash(i),lawnHash(i+vec2(1,0)),f.x),mix(lawnHash(i+vec2(0,1)),lawnHash(i+vec2(1,1)),f.x),f.y);
}
void main() {`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
 float lawnPatch=lawnNoise(lawn*.045)*.6+lawnNoise(lawn*.21)*.4;
 diffuseColor.rgb*=mix(vec3(.74,.86,.66),vec3(1.16,1.1,.8),lawnPatch);`,
      )
      .replace(
        "#include <aomap_fragment>",
        "#include <aomap_fragment>\n reflectedLight.indirectSpecular*=.4;",
      );
  };
  textures.herring.normalScale.setScalar(0.287);
  textures.herring.color.setRGB(3.318, 3.38, 3.551);
  textures.marble.normalScale.setScalar(0.72);
  textures.marble.color.setRGB(1.375, 1.492, 1.754);
  textures.line = new T.MeshStandardMaterial({
    color: 0xe0b33b,
    side: T.DoubleSide,
  });
  textures.court = textures.pavers.clone();
  textures.ironspot.color.setRGB(1.44, 1.19, 1.016);
  textures.clay.color.setRGB(1.39, 1.22, 1.1);
  textures.court.color.setRGB(1.57, 1.85, 2.37);
  textures.court.normalScale.setScalar(0.52);
  textures.pavers.color.setRGB(1.33, 1.38, 1.46);
  textures.shingle.color.setRGB(0.42, 0.64, 0.77);
  textures.lit = new T.MeshStandardMaterial({
    emissive: 0xffdfad,
    emissiveIntensity: 3.8,
  });
  textures.zinc = new T.MeshStandardMaterial({
    metalness: 0.56,
    roughness: 0.36,
  });
  textures.painted = new T.MeshStandardMaterial({
    metalness: 0.31,
    roughness: 0.28,
  });

  textures.broadloom = new T.MeshStandardMaterial({
    map: texture("art/carpet"),
    normalMap: linear("carpet-nor_gl"),
    color: 0x978e83,
    roughness: 0.96,
    normalScale: new T.Vector2(0.31, 0.31),
  });
  textures.broadloom.userData.scale = 1.12;
  textures.slateTile.normalScale.setScalar(0.18);
  textures.slateTile.roughness = 0.57;
  textures.slateTile.color.setRGB(1.543, 1.76, 1.946);
  textures.tile.roughness = 0.43;
  textures.tile.color.setRGB(1.9, 2.05, 2.15);
  textures.daylight = new T.MeshStandardMaterial({
    emissive: 0xdaf4ff,
    emissiveIntensity: 2.6,
  });
  textures.sidelight = new T.MeshStandardMaterial({
    color: 0xe7faff,
    emissive: 0x8eaec7,
    emissiveIntensity: 0.82,
  });
  const env = texture("ballawley_park");
  env.mapping = T.EquirectangularReflectionMapping;
  textures.glass = new T.MeshStandardMaterial({
    envMap: env,
    color: 0x83aabe,
    metalness: 0.79,
    roughness: 0.102,
    envMapIntensity: 1.62,
    side: T.DoubleSide,
  });
  textures.atrium = textures.glass.clone();
  textures.windows = textures.glass.clone();
  glazing(textures.windows);
  textures.atrium.transparent = true;
  textures.atrium.opacity = 0.42;
  textures.atrium.color.set(0x9ecacf);
  textures.atrium.envMapIntensity = 1.74;
  textures.atrium.forceSinglePass = true;
  textures.atrium.depthWrite = false;
  textures.insideGlass = textures.atrium.clone();
  Object.assign(textures.insideGlass, {
    envMap: null,
    metalness: 0.19,
    opacity: 0.22,
    roughness: 0.22,
    envMapIntensity: 0.24,
  });
  textures.insideGlass.color.set(0xb2c7ca);
  textures.bridgePaving = textures.pavers.clone();
  textures.bridgePaving.userData.scale = 1.47;
  textures.bridgePaving.color.setRGB(1.381, 1.563, 1.851);
  textures.railtop = textures.wood.clone();
  textures.railtop.color.setRGB(0.889, 1.201, 1.734);
  textures.railtop.normalScale.setScalar(0.36);
  textures.water = new T.MeshStandardMaterial({
    color: 0x423e24,
    metalness: 0.062,
    normalMap: linear("ripples"),
    envMap: env,
    envMapIntensity: 0.894,
    roughness: 0.146,
    side: T.DoubleSide,
  });
  textures.bark.color.setRGB(0.725, 0.796, 0.81);
  textures.bark.normalScale.setScalar(0.756);
  textures.catkins = new T.MeshStandardMaterial({
    name: "Salix leaves",
    map: texture("art/willow"),
    side: T.DoubleSide,
    alphaTest: 0.36,
    roughness: 0.78,
    color: 0xacc880,
  });
  textures.water.userData.scale = 6;
  textures.water.onBeforeCompile = ripples;
  // Exactly coplanar layers resolve to the finished surface: slabs and
  // grass under paving, paving under tile and floor, glass over walls.
  for (const [rank, ids] of [
    [1, ["road"]],
    [2, ["path"]],
    [3, ["pebbled"]],
    [4, ["pavers", "bridgePaving"]],
    [5, ["herring"]],
    [6, ["slateTile"]],
    [7, ["tile"]],
    [8, ["quartz"]],
    [9, ["marble"]],
    [10, ["terrazzo"]],
    [11, ["wood", "railtop"]],
    [12, ["broadloom"]],
    [13, ["glass", "windows", "atrium", "insideGlass"]],
  ])
    for (const id of ids)
      Object.assign(textures[id], {
        polygonOffset: true,
        polygonOffsetFactor: 0,
        polygonOffsetUnits: -rank,
      });
}
export class Build {
  group = new T.Group();
  walls = new Walls();
  beforeFinish = [];
  instances = new Map();
  faces = new Map();
  constructor(size = 120) {
    this.size = size;
  }
  // Use a local vertical datum for a complete building or an apron.
  // Preserve spatial batches, including signs and colliders on upper floors.
  datum = 0;
  raised(y) {
    const view = Object.create(this);
    view.datum = this.datum + y;
    const walls = Object.create(this.walls);
    walls.between = (lo, hi) => this.walls.between(lo + y, hi + y);
    view.walls = walls;
    return view;
  }
  key(x, z) {
    return Math.floor(x / this.size) + "," + Math.floor(z / this.size);
  }
  shape(g, x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0, m = mat, slope) {
    const key = this.key(x, z) + "/" + g.id + "/" + m.id;
    if (!this.instances.has(key)) this.instances.set(key, { g, m, list: [] });
    temp.position.set(x, y + this.datum, z);
    temp.rotation.set(rx, ry, rz, "YXZ");
    if (slope)
      temp.quaternion.premultiply(surfaceRotation.setFromRotationMatrix(slope));
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    this.instances.get(key).list.push([temp.matrix.clone(), color]);
  }
  contact(x, z, w, d, y = 0.041, angle = 0, slope) {
    this.shape(
      quad,
      x,
      y,
      z,
      w,
      d,
      1,
      white,
      angle,
      -PI / 2,
      0,
      textures.contact,
      slope,
    );
  }
  box(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0, m) {
    this.shape(cube, x, y, z, w, h, d, c, ry, rx, rz, m);
  }
  pole(x, y, z, d, h, c, ry = 0, rx = 0, rz = 0, m) {
    this.shape(cyl, x, y, z, d, h, d, c, ry, rx, rz, m);
  }
  line(a, b, y, w, h, c, m) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    this.box(
      (a[0] + b[0]) / 2,
      y,
      (a[1] + b[1]) / 2,
      Math.hypot(dx, dz),
      h,
      w,
      c,
      -Math.atan2(dz, dx),
      0,
      0,
      m,
    );
  }
  tube(a, b, d, c) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a)),
      e = new T.Euler().setFromQuaternion(
        new T.Quaternion().setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          v.clone().normalize(),
        ),
        "YXZ",
      );
    this.pole(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      d,
      v.length(),
      c,
      e.y,
      e.x,
      e.z,
    );
  }
  face(p, m, uv, index = [0, 1, 2, 0, 2, 3]) {
    // Campus paths, roads and walls contain few triangles per block.
    // Keep the finer grid for repeated three-dimensional props.
    const size = this.faceSize ?? this.size;
    const key =
      Math.floor(p[0][0] / size) +
      "," +
      Math.floor(p[0][2] / size) +
      "/" +
      m.id;
    if (!this.faces.has(key))
      this.faces.set(key, { m, pos: [], uv: [], idx: [] });
    let f = this.faces.get(key),
      n = f.pos.length / 3;
    f.idx.push(...index.map((i) => i + n));
    for (let i = 0; i < p.length; i++) {
      f.pos.push(p[i][0], p[i][1] + this.datum, p[i][2]);
      f.uv.push(
        uv[i][0] / (m.userData.scale || 1),
        uv[i][1] / (m.userData.scale || 1),
      );
    }
  }
  floor(p, h, m, holes = [], underside = false) {
    if (p.length < 3) return;
    const ring = (q) => q.map(([x, z]) => new T.Vector2(x, z));
    const pts = ring(p),
      cuts = holes.map(ring);
    const triangles = T.ShapeUtils.triangulateShape(pts, cuts);
    // ShapeUtils drops repeated end points before indexing holes.
    const vertices = [...pts, ...cuts.flat()].map((v) => [v.x, v.y]);
    this.face(
      vertices.map(([x, z]) => [x, h, z]),
      m,
      vertices,
      // Earcut winds counterclockwise in XY. Swapping Y for Z flips the normal.
      underside
        ? triangles.flat()
        : triangles.flatMap(([a, b, c]) => [a, c, b]),
    );
  }
  wall(a, b, base, h, m) {
    const [x, z] = a,
      [u, v] = b,
      w = Math.hypot(u - x, v - z);
    this.face(
      [
        [x, base, z],
        [u, base, v],
        [u, base + h, v],
        [x, base + h, z],
      ],
      m,
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ],
    );
  }
  panel(x, y, z, w, h, rot, draw, px = 512) {
    const height = Math.max(48, Math.round((px * h) / w));
    // The tiny live floor display in the DP elevators is edited in place.
    const lazy = px > 128 || height > 128;
    const map = lazy ? new T.CanvasTexture(null) : canvas(px, height, draw);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = mobileGraphics ? 2 : 4;
    const mesh = new PrintedPanel(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        alphaTest: 0.15,
        side: T.DoubleSide,
        forceSinglePass: true,
      }),
    );
    if (lazy) {
      const create = () => raster(px, height, draw, true);
      const [width, rows] = panelSize(px, height, mobileGraphics);
      signs.register(map, create, width * rows);
      // Keep the non-culling path available for offline art inspection.
      mesh.material.onBeforeRender = () => signs.use(map, create);
    }
    mesh.rotation.y = rot;
    mesh.position.set(x, y + this.datum, z);
    mesh.userData.range = Math.min(160, 36 + w * 17);
    mesh.userData.center = mesh.position;
    this.group.add(mesh);
    return mesh;
  }
  sign(x, y, z, w, h, rot, label, bg = "#191d21", fg = "#fff") {
    return this.panel(x, y, z, w, h, rot, (g, W, H) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.fillStyle = fg;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "bold " + H * 0.6 + "px Arial";
      g.fillText(label, W / 2, H * 0.52, W * 0.92);
    });
  }
  finish() {
    for (const draw of this.beforeFinish) draw();
    this.beforeFinish.length = 0;
    for (const { g, m, list } of this.instances.values()) {
      const mesh = new T.InstancedMesh(g, m, list.length);
      mesh.userData.fixedLayout = true;
      list.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, new T.Color(color ?? white));
      });
      mesh.computeBoundingBox();
      mesh.castShadow = mesh.receiveShadow =
        m !== textures.contact &&
        m !== textures.atrium &&
        m !== textures.insideGlass;
      this.group.add(mesh);
    }
    for (const { m, pos, uv, idx } of this.faces.values()) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      g.computeBoundingBox();
      const mesh = new T.Mesh(g, m);
      mesh.castShadow = ![
        textures.grass,
        textures.contact,
        textures.path,
        textures.pavers,
        textures.court,
        textures.atrium,
        textures.insideGlass,
        textures.road,
        textures.water,
      ].includes(m);
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    this.instances.clear();
    this.faces.clear();
    return this.group;
  }
}

const surfaceRotation = new T.Quaternion();
