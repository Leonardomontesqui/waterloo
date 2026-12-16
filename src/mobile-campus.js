import { campusDecoder } from "./campus-decoder.js";
import { campusUploads } from "./campus-uploads.js";
import * as T from "three";
import { asset } from "./asset.js";
import { maskLeaves } from "./leaf-cards.js";
import { unpackDistance } from "./distant-mesh.js";
import {
  buildingCache,
  planDistance,
  detailRadii,
  desktopRadii,
} from "./building-cache.js";
import { fixedBounds } from "./static-bounds";
import { visiblePages } from "./visible-pages.js";
import { baseOf, models } from "./model-list.js";
import { loadModels } from "./models";
import { textures } from "./build";

const depth = new T.MeshBasicMaterial();
const matte = new T.MeshStandardMaterial({
  roughness: 0.56,
  vertexColors: true,
  flatShading: true,
  side: T.DoubleSide,
});
const glass = new T.MeshStandardMaterial({
  transparent: true,
  opacity: 0.453,
  metalness: 0.59,
  roughness: 0.178,
  depthWrite: false,
  vertexColors: true,
  flatShading: true,
  side: T.DoubleSide,
  forceSinglePass: true,
});
const foliage = new Map();
function leafMaterial(kind) {
  if (!foliage.has(kind)) {
    const material = new T.MeshStandardMaterial({
      roughness: 0.79,
      vertexColors: true,
      flatShading: true,
    });
    foliage.set(kind, maskLeaves(material, kind));
  }
  return foliage.get(kind);
}

async function distant(code) {
  const r = await fetch(asset("/mobile/art/" + code + ".distant"));
  if (!r.ok) throw Error("Missing distant mesh for " + code);
  const data = await new Response(
    r.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const {
    lower,
    scale,
    positions,
    colours,
    solid,
    glass: panes,
    leaves,
    uv,
    kind,
    sun,
  } = unpackDistance(data);
  const [x, z] = models[code];
  const group = new T.Group();
  group.position.fromArray(lower).add(new T.Vector3(x, baseOf(code), z));
  group.scale.setScalar(scale);
  const start = positions.length - 3 * (uv.length / 2);
  const coords = new T.BufferAttribute(positions.subarray(0, start), 3);
  const tones = new T.BufferAttribute(colours.subarray(0, start), 3, true);
  const caster = new T.Group();
  caster.position.copy(group.position);
  caster.scale.copy(group.scale);
  function add(indices, material, parent = group, attributes) {
    if (!indices.length) return;
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", attributes?.position ?? coords);
    if (parent === group) geo.setAttribute("color", attributes?.color ?? tones);
    if (attributes) geo.setAttribute("uv", attributes.uv);
    geo.setIndex(new T.BufferAttribute(indices, 1));
    const mesh = new T.Mesh(geo, material);
    mesh.castShadow = parent === caster;
    mesh.receiveShadow = parent === group;
    mesh.layers.set(parent === caster ? 1 : 2);
    mesh.userData.drawOnly = true;
    mesh.raycast = () => {};
    parent.add(mesh);
  }
  add(solid, matte);
  add(panes, glass);
  // Shadow geometry shares the exact same vertex buffer but must never
  // vanish with camera occlusion or when a new model finishes loading.
  add(sun, depth, caster);
  if (leaves.length) {
    // The leaf indices are local to the tail of the two streams. Both
    // passes share these attributes and test the same alpha mask.
    const attributes = {
      position: new T.BufferAttribute(positions.subarray(start), 3),
      color: new T.BufferAttribute(colours.subarray(start), 3, true),
      uv: new T.BufferAttribute(uv, 2, true),
    };
    const material = leafMaterial(kind);
    add(leaves, material, group, attributes);
    add(leaves, material, caster, attributes);
  }
  for (const part of [group, caster]) {
    part.updateMatrixWorld(true);
    for (const o of part.children) {
      fixedBounds(o);
      visiblePages(o, true);
    }
  }
  return {
    code,
    group,
    caster,
    distance: planDistance(
      positions,
      scale,
      group.position.x,
      group.position.z,
    ),
  };
}
function host(entry, player) {
  const { code, group: shell, distance } = entry;
  const root = (entry.root = new T.Group());
  root.add(shell, entry.caster);
  root.name = code;
  const [x, z] = models[code];
  root.userData.range = 300;
  if (code === "CM") root.userData.rangeDistance = distance;
  root.userData.center = new T.Vector3(x, baseOf(code), z);
  let near = false;
  root.userData.detail = (_camera, mobile, hidden = false) => {
    const model = entry.model;
    const limit = mobile ? detailRadii : desktopRadii;
    near =
      !!model &&
      entry.upload?.ready &&
      distance(player) < (near ? limit.hide : limit.show);
    // Keep the selected level independent of an occlusion query. A map
    // jump can bring it back into sight before a full mesh is available.
    shell.visible = !near;
    if (!near) for (const mesh of shell.children) mesh.visible = !hidden;
    if (model) model.visible = near && !hidden;
  };
  return root;
}

export async function loadCampus(loader, spawn, mobile, player = spawn) {
  const decode = campusDecoder(loader);
  const uploads = campusUploads({ mobile });
  async function load({ code, group }) {
    const [x, z] = models[code];
    const [mesh] = await loadModels(
      group ? decode([x, baseOf(code), z]) : loader,
      { [code]: models[code] },
      { hasDistant: !!group },
    );
    return mesh;
  }
  const entries = [];
  // Resolve only the compact campus before play. Fetch close meshes by
  // distance on both device classes, independent of the camera heading.
  const buildings = await Promise.all(
    Object.keys(models).map(async (code) => {
      let entry;
      try {
        entry = await distant(code);
      } catch (e) {
        console.warn("Using original mesh for " + code, e);
        return load({ code });
      }
      const root = host(entry, player);
      entries.push(entry);
      return root;
    }),
  );
  uploads.seed(entries);
  const shared = new Set(Object.values(textures));
  const sharedImages = new Set([...shared].map((m) => m.map?.source));
  let register;
  function dispose(model) {
    // Images are shared by building materials. Release this instance's
    // vertex buffers and programs, leaving the shared maps available.
    const materials = new Set(),
      images = new Set();
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      if (
        o.userData.drawOnly ||
        shared.has(o.material) ||
        materials.has(o.material)
      )
        return;
      materials.add(o.material);
      const map = o.material.map;
      // The pavilion blossoms, lamp weave and engineering snack labels
      // are painted for a particular mesh when its GLB is opened.
      if (
        map?.isCanvasTexture &&
        map.image &&
        !map.userData.sharedCampus &&
        !sharedImages.has(map.source) &&
        !images.has(map.source)
      ) {
        images.add(map.source);
        map.dispose();
        map.image.width = map.image.height = 0;
        map.image = null;
      }
      o.material.dispose();
    });
  }
  const cache = buildingCache(entries, {
    load,
    parallel: mobile ? 1 : 2,
    radii: mobile ? detailRadii : desktopRadii,
    attach(entry, model) {
      model.visible = false;
      entry.root.add(model);
      model.updateMatrixWorld(true);
      register?.(model);
      entry.upload = uploads.stage(model, entry.distance);
    },
    release(model) {
      uploads.retire(model, dispose);
    },
  });
  cache.step(spawn);
  return {
    buildings,
    cache,
    uploads,
    bind: (fn) => {
      register = fn;
    },
  };
}
