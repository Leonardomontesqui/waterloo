// Run from the repository root after installing the optional art tools.
import { Document, NodeIO } from "@gltf-transform/core";
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
  KHRTextureBasisu,
} from "@gltf-transform/extensions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { writeFileSync } from "node:fs";
import { heads, faceMesh, accessory, features } from "./makehuman.mjs";
import { parts, atlas } from "./atlas.mjs";

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const doc = new Document();
const scene = doc.createScene("MakeHuman portrait parts");
const buffer = doc.createBuffer();
const texture = doc
  .createTexture("Hair, irises and eyebrows")
  .setImage(await atlas())
  .setMimeType("image/ktx2");
const material = doc
  .createMaterial("Head details")
  .setBaseColorTexture(texture)
  .setDoubleSided(true)
  .setAlphaMode("MASK")
  .setAlphaCutoff(0.31)
  .setRoughnessFactor(0.84)
  .setMetallicFactor(0);
function smooth(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function strands(points, name) {
  // Lift side-swept fringes away from the eye line while retaining the
  // parting, the fitted roots and the strands behind the ears.
  const lift = { short03: 0.034, bob01: 0.048, bob02: 0.055, braid01: 0.021 }[
    name
  ];
  // Fit the free ends around the back of the collar. Long strands are
  // also weighted to the upper spine by the runtime fitter.
  for (const p of points) {
    if (lift) {
      const amount =
        lift *
        smooth(0.043, 0.093, p[2]) *
        (1 - smooth(0.713, 0.855, p[1])) *
        (1 - smooth(0.019, 0.072, p[0]));
      p[1] += amount;
      p[0] -= amount * 0.33;
    }
    if (!["ponytail01", "long01", "braid01", "bob01", "bob02"].includes(name))
      continue;
    const s = 1 - smooth(0.5, 0.697, p[1]);
    if (name === "long01" || name === "braid01" || name === "ponytail01") {
      p[2] -=
        s *
        (name === "ponytail01" ? 0.084 : 0.069) *
        (1 - smooth(-0.085, 0.043, p[2]));
      p[2] += s * 0.11 * smooth(0.011, 0.078, p[2]);
    }
    if (name === "ponytail01" || name === "braid01") {
      const radius = smooth(0.662, 0.739, p[1]) * 0.022;
      p[0] *= 1 + radius;
      p[1] += (p[1] - 0.745) * radius;
      p[2] += (p[2] + 0.012) * radius;
    }
  }
}
const neutral = heads.map((h) => h.mesh.map(h.fit));
let total = 0;
function surface(name, source, sets, rect) {
  const skin = name === "face";
  const ids = new Map(),
    vertices = [],
    uv = [],
    tri = [];
  function index([point, tex]) {
    const key = point + "/" + tex;
    if (ids.has(key)) return ids.get(key);
    const id = vertices.length;
    vertices.push(point);
    ids.set(key, id);
    const [u, v] = source.coords[tex];
    if (skin) uv.push(u * 0.5, v * 0.5);
    else {
      const [x, y, w] = rect;
      uv.push((x + 1 + (w - 2) * u) / 2048, (y + 1 + (w - 2) * v) / 2048);
    }
    return id;
  }
  for (const { corners } of source.faces) {
    // Keep one complete strip below the collar seam for every face.
    if (skin && !corners.some(([i]) => sets.some((p) => p[i][1] > 0.6)))
      continue;
    const loop = corners.map(index);
    for (let i = 2; i < loop.length; i++)
      tri.push(loop[0], loop[i - 1], loop[i]);
  }
  const positions = Float32Array.from(vertices.flatMap((i) => sets[0][i]));
  const targets = Object.fromEntries(
    sets
      .slice(1)
      .map((pts, k) => [
        "head" + (k + 1),
        (i) => pts[i].map((v, j) => v - sets[0][i][j]),
      ]),
  );
  if (skin) {
    for (const [label, offsets] of Object.entries(features))
      targets[label] = (i) => {
        const [x, y, z] = sets[0][i];
        // Keep the skull, temples and join to the neck fixed when sculpting.
        const strength =
          smooth(0.618, 0.646, y) *
          (1 - smooth(0.706, 0.754, y)) *
          smooth(-0.069, -0.012, z);
        return (offsets.get(i) || [0, 0, 0]).map((n) =>
          label.startsWith("shape") || label.startsWith("jaw")
            ? n * strength
            : n,
        );
      };
  }
  const attr = (type, array) =>
    doc.createAccessor().setType(type).setBuffer(buffer).setArray(array);
  const pos = (data) =>
    attr(
      "VEC3",
      Int16Array.from(data, (v) => {
        if (!Number.isFinite(v) || Math.abs(v) > 1)
          throw Error(name + " invalid coordinate " + v);
        return Math.round(v * 32767);
      }),
    ).setNormalized(true);
  for (const low of [false, true]) {
    let index = new Uint32Array(tri);
    const budget = skin
      ? 1310
      : name === "high-poly"
        ? 128
        : name.startsWith("eyebrow")
          ? 62
          : 690;
    if (low && tri.length > budget * 3) {
      [index] = MeshoptSimplifier.simplify(
        index,
        positions,
        3,
        budget * 3,
        0.12,
        ["Permissive", "RegularizeLight"],
      );
    }
    const [remap, count] = MeshoptEncoder.reorderMesh(index, true, true);
    const order = [];
    for (let i = 0; i < vertices.length; i++)
      if (remap[i] < count) order[remap[i]] = i;
    const primitive = doc
      .createPrimitive()
      .setIndices(attr("SCALAR", new Uint16Array(index)));
    primitive.setAttribute(
      "POSITION",
      pos(order.flatMap((i) => sets[0][vertices[i]])),
    );
    primitive.setAttribute(
      "TEXCOORD_0",
      attr(
        "VEC2",
        Uint16Array.from(
          order.flatMap((i) => [uv[i * 2], uv[i * 2 + 1]]),
          (v) => Math.round(Math.max(0, Math.min(1, v)) * 65535),
        ),
      ).setNormalized(true),
    );
    for (const [key, fn] of Object.entries(targets)) {
      const delta = pos(order.flatMap((i) => fn(vertices[i])));
      primitive.addTarget(
        doc.createPrimitiveTarget(key).setAttribute("POSITION", delta),
      );
    }
    if (!skin) primitive.setMaterial(material);
    const label = (low ? "low_" : "") + name;
    const mesh = doc.createMesh(label).addPrimitive(primitive);
    const node = doc.createNode(label).setMesh(mesh);
    scene.addChild(node);
    total += index.length / 3;
    console.log(label, count, index.length / 3);
  }
}
surface("face", faceMesh, neutral);
for (const { name, collection, rect } of parts) {
  const { surface: source, fit } = accessory(collection, name);
  if (collection === "hair") for (const points of fit) strands(points, name);
  surface(name, source, fit, rect);
}
const extensions = [
  EXTMeshoptCompression,
  KHRMeshQuantization,
  KHRTextureBasisu,
];
for (const ext of extensions) doc.createExtension(ext).setRequired(true);
const io = new NodeIO()
  .registerExtensions(extensions)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const data = await io.writeBinary(doc);
writeFileSync("public/portrait.glb", data);
console.log(
  "Triangles across all choices and LODs",
  total,
  "bytes",
  data.length,
);
