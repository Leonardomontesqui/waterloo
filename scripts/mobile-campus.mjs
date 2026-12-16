// Bake the far view directly from each shipped Blender export. Keep
// silhouettes, openings, colour groups, winding and glass separate.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { gzipSync, gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { Box3, Color, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { sunlight, outside } from "./exposed.mjs";
import { models, baseOf } from "../src/model-list.js";
import { paint } from "../src/distance-colours.js";
import {
  leafKind,
  leafKinds,
  packDistance,
  unpackDistance,
} from "../src/distant-mesh.js";
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const glazing = new Set([
  "Plaza storefront",
  "Amber film",
  "E3 bridge glass",
  "Davis bridge laminate",
  "E6 bridge glass",
  "Woodbridge insulating glass",
  "Engineering skylight",
  "Blue stair laminate",
  "Clear interior glazing",
  "Atrium laminate",
  "Heated glazing",
  "Viridian insulating units",
  "Skylight frit",
]);
const diffusers = new Set([
  "Batten diffuser",
  "Overpass lens",
  "Porcelain cylinder",
  "Opal pendant lens",
  "Conrad LED",
  "Amber troffers",
]);
const finish = {
  ...paint,
  "Heather brown shingles": 0x594838,
  "Linen lap boards": 0xb4a38f,
  "Amber insulating glass": 0xde6823,
  "Amber film": 0xb7320e,
  "Viridian insulating units": 0x428f8f,
  "E6 bridge glass": 0x97b3c0,
  "Davis bridge laminate": 0x7392a2,
  "Woodbridge insulating glass": 0x70929f,
  "E7 insulated base": 0x74929a,
  "E3 bridge glass": 0x7392a2,
  "Blue stair laminate": 0x285277,
  "Ceramic • salt": 0xe7e9e6,
  "Ceramic • frost": 0xd7dcd9,
  "Ceramic • pearl": 0xb5c0c3,
  "Ceramic • shadow": 0x92a5af,
  "Plaza storefront": 0x6a6c72,
  "Honed column": 0xb8aea2,
  "Davis broadloom": 0x574342,
};
function tone(code, m) {
  const key = m.name;
  let tint = finish[key];
  if (key === "Brick" && code === "MC") tint = 0x8f7767;
  if (key === "Atrium laminate" || key === "Heated glazing")
    tint =
      { DC: 0x568ba0, E3: 0x51637a, LIB: 0x41606b, C2: 0x514e47 }[code] ??
      0x9ecacf;
  const c = tint
    ? new Color(tint)
    : m.color
        .clone()
        .add(m.emissive.clone().multiplyScalar(m.emissiveIntensity));
  return c.toArray().map((v) => Math.min(255, Math.round(v * 255)));
}
function encode(code, scene, hash) {
  scene.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(scene, true);
  const lower = bounds.min.toArray(),
    upper = bounds.max.toArray();
  const d = bounds.getSize(new Vector3());
  // Match the full 16-bit lattice used by the source GLBs, including
  // the last code point. Requantizing even a millimetre off this grid
  // can move mullion shadows between texels.
  const scale = Math.max(d.x, d.y, d.z) / 65535;
  const shared = new Map(),
    positions = [],
    colours = [],
    solid = [],
    glass = [],
    sun = [];
  // Keep masked triangles out of the opaque pass and its occlusion bake.
  // Welding them by position would lose UV seams along crossed cards.
  const leafPositions = [],
    leafColours = [],
    leaves = [],
    uv = [];
  let kind = 0;
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    ab = new Vector3(),
    ac = new Vector3(),
    cross = new Vector3();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry,
      pos = g.attributes.position;
    const rgb = tone(code, o.material);
    const mask = leafKind(code, o.material.name);
    if (mask) {
      if (kind && mask !== kind) throw Error(code + " has mixed leaf masks");
      kind = mask;
      const tex = g.attributes.uv;
      const base = leafPositions.length / 3;
      const tint = mask === leafKinds.bed ? [255, 255, 255] : rgb;
      for (let i = 0; i < pos.count; i++) {
        a.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        leafPositions.push(
          Math.round((a.x - lower[0]) / scale),
          Math.round((a.y - lower[1]) / scale),
          Math.round((a.z - lower[2]) / scale),
        );
        leafColours.push(...tint);
        for (const v of [tex.getX(i), tex.getY(i)]) {
          if (!(v >= -0.0001 && v <= 1.0001))
            throw Error(code + " invalid leaf UV");
          uv.push(Math.round(v * 255));
        }
      }
      for (let i = 0, n = g.index?.count ?? pos.count; i < n; i++)
        leaves.push(base + (g.index ? g.index.getX(i) : i));
      return;
    }
    const group =
      glazing.has(o.material.name) || o.material.transparent ? glass : solid;
    const casts = group === solid && !diffusers.has(o.material.name);
    const key = rgb.join(",");
    if (!shared.has(key)) shared.set(key, new Map());
    const verts = shared.get(key);
    function emit(p) {
      const x = Math.round((p.x - lower[0]) / scale),
        y = Math.round((p.y - lower[1]) / scale),
        z = Math.round((p.z - lower[2]) / scale);
      const k = x + y * 65536 + z * 4294967296;
      let idx = verts.get(k);
      if (idx === undefined) {
        idx = positions.length / 3;
        verts.set(k, idx);
        positions.push(x, y, z);
        colours.push(...rgb);
      }
      return idx;
    }
    const point = (p, i) =>
      p
        .fromBufferAttribute(pos, g.index ? g.index.getX(i) : i)
        .applyMatrix4(o.matrixWorld);
    for (let i = 0, n = g.index?.count ?? pos.count; i < n; i += 3) {
      point(a, i);
      point(b, i + 1);
      point(c, i + 2);
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      const longest = Math.max(
        ab.lengthSq(),
        ac.lengthSq(),
        b.distanceToSquared(c),
      );
      const area = cross.crossVectors(ab, ac).lengthSq();
      const view = area > 0.048 ** 2 && area > 0.031 ** 2 * longest;
      const cast = casts && area > 0.003 ** 2 && area > 0.009 ** 2 * longest;
      if (!view && !cast) continue;
      const x = emit(a),
        y = emit(b),
        z = emit(c);
      if (view) group.push(x, y, z);
      if (cast) sun.push(x, y, z);
    }
  });
  const [x, z] = models[code];
  const origin = [x, baseOf(code), z].map((v, i) => v + Math.fround(lower[i]));
  const step = Math.fround(scale);
  const xyz = Float64Array.from(positions, (v, i) => origin[i % 3] + step * v);
  const before = [solid.length / 3, sun.length / 3];
  sunlight(xyz, sun);
  outside(xyz, solid);
  if (process.env.DETAIL_STATS)
    console.log(code, before[0], solid.length / 3, before[1], sun.length / 3);
  // A vertex referenced by both passes shares its quantized position.
  const map = new Int32Array(positions.length / 3).fill(-1);
  const verts = [],
    rgb = [];
  for (const indices of [solid, glass, sun]) {
    for (let i = 0; i < indices.length; i++) {
      const v = indices[i];
      if (map[v] === -1) {
        map[v] = verts.length / 3;
        for (let j = 0; j < 3; j++) {
          verts.push(positions[v * 3 + j]);
          rgb.push(colours[v * 3 + j]);
        }
      }
      indices[i] = map[v];
    }
  }
  if (!solid.length) throw Error(code + " has no solid elevations");
  return packDistance({
    lower,
    upper,
    scale,
    positions: verts.concat(leafPositions),
    colours: rgb.concat(leafColours),
    kind,
    leaves,
    uv,
    sun,
    solid,
    glass,
    hash,
  });
}
const inputs = await Promise.all(
  [
    import.meta.url,
    new URL("./exposed.mjs", import.meta.url),
    new URL("../src/daylight.js", import.meta.url),
    new URL("../src/distance-colours.js", import.meta.url),
    new URL("../src/distant-mesh.js", import.meta.url),
  ].map((v) => readFile(new URL(v))),
);
const dest = "public/mobile/art";
await mkdir(dest, { recursive: true });
let disk = 0,
  mem = 0,
  rebuilt = 0;
for (const code of Object.keys(models)) {
  const bin = await readFile("public/art/" + code + ".glb");
  const h = createHash("sha256").update(bin);
  for (const b of inputs) h.update(b);
  h.update(JSON.stringify([models[code], baseOf(code)]));
  const hash = h.digest().subarray(0, 20);
  const path = dest + "/" + code + ".distant";
  let bytes, compressed;
  try {
    compressed = await readFile(path);
    const prev = gunzipSync(compressed);
    bytes = prev.buffer.slice(
      prev.byteOffset,
      prev.byteOffset + prev.byteLength,
    );
    if (!hash.equals(unpackDistance(bytes).hash)) bytes = null;
  } catch {
    bytes = null;
  }
  if (!bytes) {
    const { scene } = await loader.parseAsync(
      bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength),
      "",
    );
    bytes = encode(code, scene, hash);
    compressed = gzipSync(new Uint8Array(bytes), { level: 7 });
    await writeFile(path, compressed);
    rebuilt++;
  }
  disk += compressed.length;
  mem += bytes.byteLength;
}
console.log("Phone distance meshes", {
  rebuilt,
  compressed: disk,
  decoded: mem,
});
