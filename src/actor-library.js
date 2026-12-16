import { Color, Group, Matrix4, Object3D, SkinnedMesh, Sphere, Vector3 } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import {
  actorId,
  actors,
  dyes,
  hairColours,
  hairId,
  naturalHair,
  outfitId,
  isCustom,
  traitsOf,
} from "./appearance.js";
import { fitCollar, fitOutfit, fitPonytail } from "./wardrobe.js";
import { dress } from "./portrait.js";
import { swatches } from "./traits.js";

const finishes = new WeakMap();
function finish(material, index, apply, source) {
  if (!index) return material;
  if (!finishes.has(material)) finishes.set(material, []);
  const variants = finishes.get(material);
  if (variants[index]) return variants[index];
  const tinted = material.clone();
  apply(tinted, index, source);
  variants[index] = tinted;
  return tinted;
}

// Preserve the lightness of seams, contact shadows and fold highlights.
export const clothDye = `
      float folds=dot(vec3(.2126,.7152,.0722),diffuseColor.rgb);
      vec3 cloth=coatTone*clamp(folds*12.25,0.,2.76);
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth,clamp(clothMask,0.,1.)*.936);`;
function fabric(tinted, index) {
  // Staff uniform swatches are local to their station. Keep the saved
  // and networked profile palette independent of any scripted outfits.
  const dye = new Color(
    typeof index === "string" ? index : swatches.fabric[index][1],
  );
  tinted.customProgramCacheKey = () => "dyed-outerwear";
  tinted.onBeforeCompile = (shader) => {
    shader.uniforms.coatTone = { value: dye };
    shader.vertexShader =
      "attribute float _cloth;\nvarying float clothMask;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nclothMask = _cloth;",
      );
    shader.fragmentShader =
      "uniform vec3 coatTone;\nvarying float clothMask;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
${clothDye}`,
      );
  };
}
// The curl mesh uses intersecting, double-sided strips. Light both sides
// from the crown's ellipsoid instead of exposing dark bands on the backs
// of strips. Use the shared normalized head space before skinning.
export function curlNormals(shader) {
  shader.vertexShader = shader.vertexShader.replace(
    "#include <beginnormal_vertex>",
    `#include <beginnormal_vertex>
    if (uv.y < 2.0 / 3.0)
      objectNormal = normalize((position - vec3(0., .762, -.024)) * vec3(1.47, 1., 1.));`,
  );
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <normal_fragment_begin>",
    `#include <normal_fragment_begin>
    if (vMapUv.y < 2.0 / 3.0) normal *= faceDirection;`,
  );
}
function hair(tinted, index, { median, curls }) {
  const tint = new Color(hairColours[index][1]);
  tinted.customProgramCacheKey = () => (curls ? "dyed-curls" : "dyed-hair");
  tinted.onBeforeCompile = (shader) => {
    if (curls) curlNormals(shader);
    shader.uniforms.hairTint = { value: tint };
    shader.uniforms.hairLight = { value: median };
    // The lower third of the cutout texture contains only the brows.
    // Recolour in linear space before lighting and preserve the alpha mask.
    shader.fragmentShader =
      "uniform vec3 hairTint;\nuniform float hairLight;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
      if (vMapUv.y < 2.0 / 3.0) {
        float lightness = dot(vec3(.2126,.7152,.0722), diffuseColor.rgb);
        float strand = sqrt(max(lightness / hairLight, 0.0));
        diffuseColor.rgb = hairTint * clamp(strand, .12, 2.3);
      }`,
      );
  };
}
function parts(scene) {
  const meshes = [];
  scene.traverse((o) => {
    if (o.isSkinnedMesh) meshes.push(o);
  });
  if (!meshes.length) throw new Error("Actor contains no skinned surfaces");
  return meshes;
}

// Only the full models carry the complete animation set. If a saved face
// is temporarily unavailable, borrow another rig and stream the requested
// surfaces normally. Prefer an outfit we were going to download anyway.
export async function loadRig(look, load) {
  const order = new Set([actorId(look), outfitId(look), ...actors.keys()]);
  let firstError;
  for (const id of order) {
    try {
      return { model: await load(actors[id][0]), id };
    } catch (error) {
      firstError ??= error;
    }
  }
  throw firstError;
}

// All distance levels share one live skeleton. Replacing only its bound
// surfaces preserves the current action, foot phase and hand contacts.
export function actorLibrary(
  local,
  original,
  load,
  phone = false,
  portrait,
  lime,
) {
  const ready = new Map(),
    pending = new Map(),
    delayed = new Map();
  const queue = [];
  let inFlight = 0,
    register,
    prepare;
  const originals = parts(local.scene);
  const meshCache = new WeakMap();
  const hairSource = new WeakMap();
  function accept(id, root) {
    const skins = parts(root);
    const joints = originals[0].skeleton.bones;
    for (const mesh of skins) {
      const bones = mesh.skeleton.bones;
      if (
        joints.length !== bones.length ||
        joints.some((b, i) => bones[i].name !== b.name)
      )
        throw Error("Incompatible actor skeleton " + id);
      if (mesh.geometry.hasAttribute("_cloth")) {
        fitCollar(mesh.geometry, id >> 1);
      } else {
        const hair = naturalHair[id >> 1];
        hairSource.set(mesh, hair);
        if (hair.ponytail && id & 1) fitPonytail(mesh.geometry);
        if (hair.curls) {
          mesh.material.roughness = 0.82;
          mesh.material.onBeforeCompile = curlNormals;
        }
      }
    }
    ready.set(id, skins);
  }
  accept(original * 2, local.scene);
  function pump() {
    while (queue.length && inFlight < (phone ? 1 : 2)) {
      const key = queue.shift();
      inFlight++;
      const filename = actors[key >> 1][key & 1];
      Promise.resolve()
        .then(() => load(filename))
        .then(({ scene }) => accept(key, scene))
        .catch((error) => {
          console.warn(
            "Keeping current outfit until " + filename + " loads",
            error,
          );
          delayed.set(key, performance.now() + 30000);
        })
        .finally(() => {
          pending.delete(key);
          inFlight--;
          pump();
        });
    }
  }
  function request(key) {
    if (
      ready.has(key) ||
      pending.has(key) ||
      delayed.get(key) > performance.now()
    )
      return;
    pending.set(key, true);
    if (key & 1) queue.push(key);
    else queue.unshift(key);
    pump();
  }
  // Reuse a fitted pair across all colours, room slots and preview changes.
  const fitted = new Map();
  function surfaces(look, high, tailor) {
    const face = actorId(look) * 2 + Number(!high);
    const outfit = outfitId(look) * 2 + Number(!high);
    request(face);
    if (face === outfit && !tailor)
      return ready.get(face) ?? ready.get(face ^ 1) ?? originals;
    request(outfit);
    // Prefer a matching pair. If one download failed the two resolutions
    // can still share a skeleton and join along the same neck planes.
    const fallback = !ready.has(face) || !ready.has(outfit);
    const a = fallback && ready.has(face ^ 1) ? face ^ 1 : face;
    const b = fallback && ready.has(outfit ^ 1) ? outfit ^ 1 : outfit;
    if (!ready.has(a) || !ready.has(b)) return ready.get(a) ?? originals;
    if (tailor) return tailor(ready.get(a), ready.get(b), look, !high);
    const key = a * actors.length * 2 + b;
    if (!fitted.has(key))
      fitted.set(key, fitOutfit(ready.get(a), ready.get(b), outfitId(look)));
    return fitted.get(key);
  }
  function make(look, near = false, uniform) {
    const scene = clone(local.scene);
    const cloned = parts(scene);
    const skeleton = cloned[0].skeleton;
    const parent = cloned[0].parent;
    for (const mesh of cloned) mesh.removeFromParent();
    // SkinnedMesh otherwise caches a sphere from the first rendered pose.
    // Track this rig's joints across outfit and LOD swaps, without skinning
    // every vertex again just to decide visibility.
    const headBounds = new Sphere(new Vector3(0, 1.6, 0), 0.5);
    const bodyBounds = new Sphere(new Vector3(0, 0.93, 0), 1.32);
    const toLocal = new Matrix4();
    function updateBounds({ head, hips }) {
      head.updateWorldMatrix(true, false);
      parent.updateWorldMatrix(true, false);
      toLocal.copy(parent.matrixWorld).invert();
      headBounds.center
        .setFromMatrixPosition(head.matrixWorld)
        .applyMatrix4(toLocal);
      bodyBounds.center
        .setFromMatrixPosition(hips.matrixWorld)
        .applyMatrix4(toLocal);
    }
    // Between two poses the joints only move with the root. The bindings and
    // the uploaded joints cancel that motion out, so leave both as they are.
    let resting = false,
      uploaded = false;
    const held = (o) => {
      const { updateMatrixWorld } = o;
      return function (force) {
        if (!resting) updateMatrixWorld.call(this, force);
        else if (this.isSkinnedMesh)
          Object3D.prototype.updateMatrixWorld.call(this, force);
      };
    };
    for (const bone of skeleton.bones)
      if (!bone.parent?.isBone) bone.updateMatrixWorld = held(bone);
    const { update } = skeleton;
    skeleton.update = function () {
      if (resting && uploaded) return;
      uploaded = true;
      update.call(this);
    };
    function hold(value) {
      resting = value;
      if (!resting) uploaded = false;
    }
    let current = null,
      lastStyle,
      wardrobe,
      high = near,
      views = [],
      spare = null;
    // Cache only the bindings for a live rig. Geometry and materials
    // remain shared even when every pedestrian has a different outfit.
    function bindings(target, style, custom) {
      return target.map((source) => {
        if (!meshCache.has(source)) meshCache.set(source, new WeakMap());
        const cache = meshCache.get(source);
        let mesh = cache.get(skeleton);
        if (!mesh) {
          mesh = new SkinnedMesh(source.geometry, source.material);
          mesh.name = source.name;
          mesh.position.copy(source.position);
          mesh.rotation.copy(source.rotation);
          mesh.scale.copy(source.scale);
          mesh.bind(skeleton, source.bindMatrix);
          mesh.boundingSphere =
            hairSource.has(source) || source.geometry.hasAttribute("_region")
              ? headBounds
              : bodyBounds;
          mesh.castShadow = mesh.receiveShadow = true;
          mesh.updateMatrixWorld = held(mesh);
          cache.set(skeleton, mesh);
        }
        const m = source.material;
        if (custom && wardrobe) mesh.material = m;
        else if (source.geometry.hasAttribute("_cloth"))
          mesh.material = finish(
            m,
            uniform ?? (custom ? traitsOf(style).fabric : style % dyes),
            fabric,
          );
        else if (hairSource.has(source))
          mesh.material = finish(
            m,
            custom ? 0 : hairId(style),
            hair,
            hairSource.get(source),
          );
        else mesh.material = m;
        return mesh;
      });
    }
    function detail(range, style = look) {
      high = range < (phone ? 8 : 14) + (high ? 3 : 0);
      const custom = isCustom(style);
      if (custom && portrait) wardrobe ??= dress(portrait);
      const target = surfaces(style, high, custom && wardrobe);
      if (target === current && lastStyle === style) return false;
      lastStyle = style;
      current = target;
      for (const mesh of views) mesh.removeFromParent();
      views = bindings(target, style, custom);
      for (const mesh of views) parent.add(mesh);
      register?.(scene);
      return true;
    }
    function warm(style = look) {
      if (!prepare) return;
      const custom = isCustom(style);
      const target = surfaces(style, !high, custom && wardrobe);
      if (target === current || target === spare) return;
      spare = target;
      const group = new Group();
      for (const mesh of bindings(target, style, custom))
        if (!mesh.parent) group.add(mesh);
      register?.(group);
      prepare(group)?.catch?.(() => {});
      group.clear();
    }
    detail(near ? 0 : 100);
    return {
      scene,
      animations: local.animations,
      get surfaces() {
        return views;
      },
      detail,
      hold,
      warm,
      updateBounds,
      lime,
      phone,
    };
  }
  function loaded(id) {
    if (ready.has(2 * id) || ready.has(2 * id + 1)) return true;
    request(2 * id + 1);
    return false;
  }
  return {
    make,
    get detailed() {
      return !!portrait;
    },
    async retryPortrait() {
      portrait = (await load("portrait")).scene;
    },
    available(look) {
      return loaded(actorId(look)) && loaded(outfitId(look));
    },
    bind(fn, compile) {
      register = fn;
      prepare = compile;
    },
    preload() {
      for (let i = 0; i < actors.length; i++) request(2 * i + 1);
    },
  };
}
