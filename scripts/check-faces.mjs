// Find partially overlapping coplanar faces in the actual meshopt files.
// node scripts/check-faces.mjs WBA WSC
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { models } from "../src/model-list.js";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

// Clip the projected triangles. Unlike an edge or vertex comparison this
// also finds one long slab intersecting an entire run of smaller wall bays.
function overlap(a, b, k, tolerance) {
  const x = (k + 1) % 3,
    y = (k + 2) % 3;
  let ring = a.points.map((p) => [p[x], p[y]]);
  for (let j = 0; j < 3 && ring.length; j++) {
    const u = b.points[j],
      v = b.points[(j + 1) % 3];
    const side = ([p, q]) =>
      ((v[x] - u[x]) * (q - u[y]) - (v[y] - u[y]) * (p - u[x])) *
      Math.sign(b.normal[k]);
    const next = [];
    let p = ring.at(-1),
      s = side(p);
    for (const q of ring) {
      const t = side(q);
      if (s < 0 !== t < 0) {
        const f = s / (s - t);
        next.push([p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])]);
      }
      if (t >= 0) next.push(q);
      p = q;
      s = t;
    }
    ring = next;
  }
  if (ring.length < 3) return 0;
  const depth = (face, u, v) =>
    (face.d - u * face.normal[x] - v * face.normal[y]) / face.normal[k];
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const [u, v] = ring[i],
      [r, s] = ring[(i + 1) % ring.length];
    if (Math.abs(depth(a, u, v) - depth(b, u, v)) > tolerance) return 0;
    area += u * s - r * v;
  }
  return Math.abs(area / (2 * a.normal[k]));
}

// Default to surfaces within 0.2 mm over at least 150 cm². Larger gaps
// may represent intentional relief, so report near misses separately.
export function surfaceConflicts(scene, minimum = 0.015, tolerance = 0.0002) {
  const cells = new Map(),
    conflicts = new Map(),
    a = new Vector3(),
    b = new Vector3();
  let number = 0;
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      o.material.name === "Atrium laminate" ||
      /foliage|ficus|grasses|perennials/i.test(o.material.name)
    )
      return;
    const g = o.geometry,
      p = g.attributes.position;
    const v = Array.from({ length: p.count }, (_, i) =>
      new Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld),
    );
    for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
      const [u, w, t] = [0, 1, 2].map(
        (j) => v[g.index ? g.index.getX(i + j) : i + j],
      );
      a.subVectors(w, u).cross(b.subVectors(t, u));
      if (a.lengthSq() < 4 * minimum ** 2) continue;
      a.normalize();
      const normal = a.toArray(),
        abs = normal.map(Math.abs);
      const k = abs.indexOf(Math.max(...abs)),
        material = o.material.name;
      const lo = b.copy(u).min(w).min(t).toArray(),
        hi = b.copy(u).max(w).max(t).toArray();
      const face = {
        normal,
        material,
        lo,
        hi,
        points: [u.toArray(), w.toArray(), t.toArray()],
        d: a.dot(u),
      };
      number++;
      const start = lo.map((q) => Math.floor((q - tolerance) / 3)),
        end = hi.map((q) => Math.floor((q + tolerance) / 3));
      for (let x = start[0]; x <= end[0]; x++)
        for (let y = start[1]; y <= end[1]; y++)
          for (let z = start[2]; z <= end[2]; z++) {
            const key = [k, Math.sign(normal[k]), x, y, z].join("/");
            let bucket = cells.get(key);
            if (!bucket) cells.set(key, (bucket = []));
            for (const other of bucket) {
              if (other.last === number || other.material === material)
                continue;
              other.last = number;
              if (
                other.lo.some(
                  (q, j) =>
                    q > hi[j] + tolerance || other.hi[j] < lo[j] - tolerance,
                )
              )
                continue;
              const [r, s, h] = other.normal;
              if (a.x * r + a.y * s + a.z * h < 0.9998) continue;
              const area = overlap(face, other, k, tolerance);
              if (area < minimum) continue;
              const label = other.material + " / " + material;
              const entry = conflicts.get(label) ?? {
                materials: label,
                area: 0,
                count: 0,
                sample: lo.map((q) => +q.toFixed(3)),
              };
              entry.area += area;
              entry.count++;
              conflicts.set(label, entry);
            }
            bucket.push(face);
          }
    }
  });
  return [...conflicts.values()].sort((a, b) => b.area - a.area);
}

export async function checkModel(code, minimum, tolerance) {
  const data = await readFile(
    new URL("../public/art/" + code + ".glb", import.meta.url),
  );
  const { scene } = await loader.parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    "",
  );
  return surfaceConflicts(scene, minimum, tolerance);
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const ids = process.argv.slice(2).filter((arg) => arg !== "--near");
  const tolerance = process.argv.includes("--near") ? 0.0019 : 0.0002;
  for (const code of ids.length ? ids : Object.keys(models)) {
    if (!Object.hasOwn(models, code)) throw Error("Unknown model " + code);
    const conflicts = await checkModel(code, undefined, tolerance);
    console.log(
      code,
      conflicts.reduce((n, e) => n + e.count, 0),
      "overlaps,",
      conflicts.reduce((n, e) => n + e.area, 0).toFixed(3),
      "m²",
    );
    if (process.env.DETAIL_STATS)
      for (const e of conflicts)
        console.log(" ", e.area.toFixed(3), e.materials, e.sample);
  }
}
