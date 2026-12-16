// Retarget Quaternius' Universal Animation Library clips (CC0) onto the
// MakeHuman game skeleton and write them to public/anim/moves.json.
// Usage: node scripts/moves.mjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const cache = new URL("../.refs/ual/", import.meta.url).pathname;
const fps = 30;
const sides = ["L", "R"];
const fingers = ["index", "middle", "ring", "pinky", "thumb"];

const unreal = {
  hips: "pelvis",
  spine: "spine_01",
  spine1: "spine_02",
  chest: "spine_03",
  neck: "neck_01",
  head: "Head",
};
const rigify = {
  hips: "DEF-hips",
  spine: "DEF-spine.001",
  spine1: "DEF-spine.002",
  chest: "DEF-spine.003",
  neck: "DEF-neck",
  head: "DEF-head",
};
for (const s of sides) {
  const l = s.toLowerCase();
  Object.assign(unreal, {
    ["shoulder_" + s]: "clavicle_" + l,
    ["upperarm_" + s]: "upperarm_" + l,
    ["forearm_" + s]: "lowerarm_" + l,
    ["hand_" + s]: "hand_" + l,
    ["thigh_" + s]: "thigh_" + l,
    ["calf_" + s]: "calf_" + l,
    ["foot_" + s]: "foot_" + l,
    ["toe_" + s]: "ball_" + l,
  });
  Object.assign(rigify, {
    ["shoulder_" + s]: "DEF-shoulder." + s,
    ["upperarm_" + s]: "DEF-upper_arm." + s,
    ["forearm_" + s]: "DEF-forearm." + s,
    ["hand_" + s]: "DEF-hand." + s,
    ["thigh_" + s]: "DEF-thigh." + s,
    ["calf_" + s]: "DEF-shin." + s,
    ["foot_" + s]: "DEF-foot." + s,
    ["toe_" + s]: "DEF-toe." + s,
  });
  for (const f of fingers)
    for (const i of [1, 2, 3]) {
      unreal[`${f}_0${i}_${s}`] = `${f}_0${i}_${l}`;
      rigify[`${f}_0${i}_${s}`] =
        f === "thumb" ? `DEF-thumb.0${i}.${s}` : `DEF-f_${f}.0${i}.${s}`;
    }
}
for (const map of [unreal, rigify])
  for (const k in map) map[k] = T.PropertyBinding.sanitizeNodeName(map[k]);
// The bone each target bone points at, for matching the two rest poses.
const aim = { hips: "spine", spine: "spine1", spine1: "chest", chest: "neck" };
aim.neck = "head";
for (const s of sides) {
  aim["shoulder_" + s] = "upperarm_" + s;
  aim["upperarm_" + s] = "forearm_" + s;
  aim["forearm_" + s] = "hand_" + s;
  aim["hand_" + s] = "middle_01_" + s;
  aim["thigh_" + s] = "calf_" + s;
  aim["calf_" + s] = "foot_" + s;
  aim["foot_" + s] = "toe_" + s;
  for (const f of fingers) {
    aim[`${f}_01_${s}`] = `${f}_02_${s}`;
    aim[`${f}_02_${s}`] = `${f}_03_${s}`;
  }
}

const packs = [
  {
    zip: "universal_animation_librarystandard",
    file: "Animation Library[Standard]/Godot/AnimationLibrary_Godot_Standard.glb",
    map: rigify,
    clips: {
      jump_start: "Jump_Start",
      jump_air: "Jump_Loop",
      jump_land: "Jump_Land",
      guard: "Punch_Enter",
      jab: "Punch_Jab",
      cross: "Punch_Cross",
      hit_chest: "Hit_Chest",
      hit_head: "Hit_Head",
      push: "Push_Loop",
    },
  },
  {
    zip: "universal_animation_library_2standard",
    file: "Universal Animation Library 2 [Standard]/Unreal-Godot/UAL2_Standard.glb",
    map: unreal,
    clips: {
      climb: "ClimbUp_1m_RM",
      knockback: "Hit_Knockback",
      get_up: "LayToIdle",
      throw: "OverhandThrow",
      dash: "Shield_Dash_RM",
      carry: "Walk_Carry_Loop",
    },
  },
];

async function fetchPack(zip) {
  const dir = cache + zip;
  if (fs.existsSync(dir)) return dir;
  fs.mkdirSync(cache, { recursive: true });
  const url = `https://opengameart.org/sites/default/files/${zip}.zip`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(url + " " + response.status);
  fs.writeFileSync(dir + ".zip", Buffer.from(await response.arrayBuffer()));
  execFileSync("unzip", ["-oq", dir + ".zip", "-d", dir]);
  return dir;
}
async function load(path) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "rigOnly",
    beforeRoot() {
      parser.loadMaterial = async () => new T.MeshBasicMaterial();
    },
  }));
  const file = fs.readFileSync(path);
  return loader.parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    "",
  );
}
const bonesOf = (scene) => {
  const out = {};
  scene.traverse((o) => {
    if (o.isBone) out[o.name] = o;
  });
  return out;
};
const worldPos = (o) => o.getWorldPosition(new T.Vector3());
const worldRot = (o) => o.getWorldQuaternion(new T.Quaternion());
// Bones in parent-first order, as the skeleton lists them.
function ordered(bones) {
  const list = [];
  const visit = (b) => {
    list.push(b);
    for (const c of b.children) if (c.isBone) visit(c);
  };
  for (const b of Object.values(bones)) if (!b.parent?.isBone) visit(b);
  return list;
}

const target = await load(
  new URL("../public/student.glb", import.meta.url).pathname,
);
const tb = bonesOf(target.scene);
const order = ordered(tb);
target.scene.updateMatrixWorld(true);
const bindLocal = new Map(order.map((b) => [b, b.quaternion.clone()]));
const hipHeight = worldPos(tb.hips).y;
const hipRest = worldPos(tb.hips);
const forward = (bones, foot, toe) =>
  Math.sign(worldPos(bones[toe]).z - worldPos(bones[foot]).z);
const out = { fps, bones: [], clips: {} };
out.bones = order.map((b) => b.name);

for (const pack of packs) {
  const dir = await fetchPack(pack.zip);
  const source = await load(dir + "/" + pack.file);
  const sb = bonesOf(source.scene);
  const map = pack.map;
  const rest = source.animations.find((a) => a.name === "A_TPose");
  const mixer = new T.AnimationMixer(source.scene);
  const pose = (clip, time) => {
    mixer.stopAllAction();
    const action = mixer.clipAction(clip);
    action.play();
    action.time = time;
    mixer.update(0);
    source.scene.updateMatrixWorld(true);
  };
  pose(rest, 0);
  if (forward(sb, map.foot_L, map.toe_L) !== forward(tb, "foot_L", "toe_L")) {
    source.scene.rotation.y = Math.PI;
    pose(rest, 0);
  }
  const sourceHips = worldPos(sb[map.hips]).y;
  const scale = hipHeight / sourceHips;
  // Turn each target bone so it points the same way as its source bone in
  // the source rest pose, then keep the remaining offset per bone.
  for (const b of order) b.quaternion.copy(bindLocal.get(b));
  target.scene.updateMatrixWorld(true);
  for (const b of order) {
    const child = aim[b.name];
    if (!child || !map[b.name] || !map[child] || !tb[child]) continue;
    const want = worldPos(sb[map[child]]).sub(worldPos(sb[map[b.name]]));
    const have = worldPos(tb[child]).sub(worldPos(b));
    if (want.lengthSq() < 1e-10 || have.lengthSq() < 1e-10) continue;
    const turn = new T.Quaternion().setFromUnitVectors(
      have.normalize(),
      want.normalize(),
    );
    const parent = worldRot(b.parent);
    const world = turn.multiply(worldRot(b));
    b.quaternion.copy(parent.invert().multiply(world));
    b.updateMatrixWorld(true);
  }
  const offset = new Map();
  for (const b of order)
    if (map[b.name])
      offset.set(b, worldRot(sb[map[b.name]]).invert().multiply(worldRot(b)));
  const restHips = worldPos(sb[map.hips]);
  const rootBone = sb.root;
  const restRoot = rootBone ? worldPos(rootBone) : new T.Vector3();

  for (const [name, clipName] of Object.entries(pack.clips)) {
    const clip = source.animations.find((a) => a.name === clipName);
    if (!clip) throw new Error("missing " + clipName);
    const frames = Math.max(2, Math.round(clip.duration * fps) + 1);
    const tracks = Object.fromEntries(order.map((b) => [b.name, []]));
    const hips = [];
    for (let f = 0; f < frames; f++) {
      pose(clip, Math.min(clip.duration, f / fps));
      for (const b of order) b.quaternion.copy(bindLocal.get(b));
      target.scene.updateMatrixWorld(true);
      for (const b of order) {
        if (map[b.name]) {
          const world = worldRot(sb[map[b.name]]).multiply(offset.get(b));
          b.quaternion.copy(worldRot(b.parent).invert().multiply(world));
        }
        b.updateMatrixWorld(true);
        tracks[b.name].push(
          ...b.quaternion.toArray().map((v) => +v.toFixed(4)),
        );
      }
      const r = rootBone ? worldPos(rootBone).sub(restRoot) : new T.Vector3();
      const h = worldPos(sb[map.hips])
        .sub(restHips)
        .sub(r)
        .multiplyScalar(scale);
      const local = tb.hips.parent.worldToLocal(h.add(hipRest));
      hips.push(...local.toArray().map((v) => +v.toFixed(4)));
    }
    for (const [bone, values] of Object.entries(tracks)) {
      const first = values.slice(0, 4);
      if (values.every((v, i) => Math.abs(v - first[i % 4]) < 2e-4))
        tracks[bone] = first;
    }
    out.clips[name] = { frames, tracks, hips };
    console.log(name, clipName, frames, "frames");
  }
}
fs.mkdirSync(new URL("../public/anim/", import.meta.url), { recursive: true });
fs.writeFileSync(
  new URL("../public/anim/moves.json", import.meta.url),
  JSON.stringify(out),
);
console.log(
  "wrote",
  (fs.statSync(new URL("../public/anim/moves.json", import.meta.url)).size /
    1024) |
    0,
  "KB",
);
