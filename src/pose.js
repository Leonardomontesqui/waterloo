import {
  AnimationClip,
  AnimationMixer,
  Euler,
  Vector3,
  Quaternion,
} from "three";
import { actorContacts } from "./actor-contacts.js";
import { limeMotion } from "./lime-rider.js";
import { gestureTiming } from "./gesture-timing.js";
import { Player, clamp, damp, delta, groundY } from "./motion.js";
import { smoothstep } from "./ease.js";
import { holding } from "./session.js";

// The mixer only writes tracks that changed since its previous sample. Restore
// its last output before sampling, never the bind pose. Only the additive
// layer (lean, planted feet, hands on the bar) needs to be taken off each frame.
export function poseSampler(mixer, bones) {
  const root = bones.hips?.position.clone();
  const saved = Object.values(bones).map((bone) => [
    bone,
    bone.quaternion.clone(),
  ]);
  return (dt) => {
    for (const [bone, rotation] of saved) bone.quaternion.copy(rotation);
    if (root) bones.hips.position.copy(root);
    mixer.update(dt);
    if (root) root.copy(bones.hips.position);
    for (const [bone, rotation] of saved) rotation.copy(bone.quaternion);
  };
}

// Solve in character space while the player's root is unrotated. The bend
// vector fixes which side of the arm/leg the elbow or knee is allowed to use.
function limbSolver() {
  const origin = new Vector3(),
    axis = new Vector3(),
    bend = new Vector3(),
    joint = new Vector3(),
    dir = new Vector3(),
    local = new Vector3();
  const parent = new Quaternion(),
    change = new Quaternion();
  function aim(bone, tip, direction, weight) {
    bone.parent.getWorldQuaternion(parent).invert();
    local.copy(tip.position).normalize().applyQuaternion(bone.quaternion);
    dir.copy(direction).normalize().applyQuaternion(parent);
    change.setFromUnitVectors(local, dir).multiply(bone.quaternion);
    bone.quaternion.slerp(change, weight);
  }
  function reach(a, b, c, target, pole, t) {
    a.getWorldPosition(origin);
    const l1 = origin.distanceTo(b.getWorldPosition(joint)),
      l2 = joint.distanceTo(c.getWorldPosition(dir));
    axis.subVectors(target, origin);
    const length = Math.max(
      Math.abs(l1 - l2) + 0.0001,
      Math.min(l1 + l2 - 0.0001, axis.length()),
    );
    axis.normalize();
    bend.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize();
    const along = (l1 * l1 + length * length - l2 * l2) / (2 * length);
    joint
      .copy(axis)
      .multiplyScalar(along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
    aim(a, b, joint, t);
    aim(b, c, axis.multiplyScalar(length).sub(joint), t);
  }
  return { aim, reach };
}

const cycles = ["stroll", "walk", "jog", "sprint"];
const contactEnd = [0.604, 0.565, 0.307, 0.253];

// All targets are in the unrotated avatar frame. The baked clips already
// transfer heel to toe at their measured stride lengths. Constrain the ball
// of the shoe while the character changes heading, blends gaits or climbs.
function footPlacement(bones, p, floor) {
  const { reach } = limbSolver();
  const legs = ["L", "R"].map((side, i) => ({
    hip: bones["thigh_" + side],
    knee: bones["calf_" + side],
    ankle: bones["foot_" + side],
    toe: bones["toe_" + side],
    pole: new Vector3(i ? -0.095 : 0.095, 0, 1),
    anchor: null,
    elevation: 0,
  }));
  // Store the two ends of each sole relative to their actual bind joints.
  for (const leg of legs) {
    const { ankle, toe } = leg;
    const heel = ankle.getWorldPosition(new Vector3());
    const tip = toe.getWorldPosition(new Vector3());
    heel.y = 0;
    heel.z -= 0.073;
    tip.y = 0.004;
    tip.z += 0.071;
    leg.heel = ankle.worldToLocal(heel);
    leg.tip = toe.worldToLocal(tip);
  }
  const ball = new Vector3(),
    target = new Vector3(),
    probe = new Vector3(),
    orientation = new Quaternion(),
    parent = new Quaternion();
  let turnPhase = 0;
  return (dt, phase, stance, walk, yaw, pivot) => {
    const sin = Math.sin(p.angle),
      cos = Math.cos(p.angle);
    turnPhase = (turnPhase + (Math.abs(yaw) * dt) / 2.5) % 1;
    for (let i = 0; i < 2; ++i) {
      const leg = legs[i],
        { hip, knee, ankle, toe, pole } = leg;
      ankle.getWorldPosition(target);
      toe.getWorldPosition(ball);
      const wx = p.x + ball.x * cos + ball.z * sin,
        wz = p.z - ball.x * sin + ball.z * cos;
      const height = p.indoor ? 0 : floor(wx, wz, p.y) - p.y;
      // A different storey across a wall, parapet or bridge is not a step.
      leg.elevation = damp(
        leg.elevation,
        Math.abs(height) < 0.19 ? height : 0,
        21,
        dt,
      );
      const t = (phase + i * 0.5) % 1;
      if (t > 0.045 && t < stance && walk > 0.37 && pivot < 0.4) {
        if (!leg.anchor) leg.anchor = { x: wx, z: wz };
        const dx = leg.anchor.x - wx,
          dz = leg.anchor.z - wz;
        const envelope = clamp(
          Math.min((t - 0.045) * 19, (stance - t) * 11),
          0,
          1,
        );
        const lock = envelope * Math.min(1, 0.09 / (Math.hypot(dx, dz) || 1));
        target.x += (dx * cos - dz * sin) * lock;
        target.z += (dx * sin + dz * cos) * lock;
      } else leg.anchor = null;

      // During a pivot, lift and replace alternate shoes. The loaded foot
      // stays down as the other leg steps around the turning centre.
      const step = (turnPhase + i * 0.5) % 1;
      const lift = pivot * Math.max(0, Math.sin(step * 2 * Math.PI));
      let rise = leg.elevation + 0.071 * lift;
      rise += Math.max(
        0,
        -probe.copy(leg.heel).applyMatrix4(ankle.matrixWorld).y,
        -probe.copy(leg.tip).applyMatrix4(toe.matrixWorld).y,
        0.021 - ball.y,
      );
      if (Math.abs(rise) < 0.0005 && !leg.anchor && pivot < 0.001) continue;
      target.y += rise;
      target.z +=
        pivot *
        (i ? 1 : -1) *
        Math.sign(yaw) *
        Math.cos(step * 2 * Math.PI) *
        0.054;
      ankle.getWorldQuaternion(orientation);
      reach(hip, knee, ankle, target, pole, 1);
      knee.getWorldQuaternion(parent);
      ankle.quaternion.copy(parent.invert().multiply(orientation));
    }
  };
}

// Lower and tip the pelvis, then bend each leg back onto the sampled ankle
// so a walk cycle keeps its footfalls under a crouched body.
function crouchPose(bones, rotate) {
  const { reach } = limbSolver();
  const legs = ["L", "R"].map((side, i) => ({
    hip: bones["thigh_" + side],
    knee: bones["calf_" + side],
    ankle: bones["foot_" + side],
    pole: new Vector3(i ? -0.18 : 0.18, 0, 1),
    target: new Vector3(),
    turn: new Quaternion(),
  }));
  const hips = new Vector3(),
    parent = new Quaternion();
  return (c, walk) => {
    if (!bones.hips) return;
    for (const leg of legs) {
      leg.ankle.getWorldPosition(leg.target);
      leg.ankle.getWorldQuaternion(leg.turn);
    }
    bones.hips.getWorldPosition(hips);
    hips.y -= 0.4 * c;
    hips.z -= 0.09 * c;
    bones.hips.parent.updateWorldMatrix(true, false);
    bones.hips.position.copy(bones.hips.parent.worldToLocal(hips));
    rotate(bones.hips, 0.32 * c, 0, 0);
    rotate(bones.spine, 0.14 * c * (1 - 0.4 * walk), 0, 0);
    rotate(bones.neck, -0.38 * c, 0, 0);
    for (const side of ["_L", "_R"]) {
      rotate(bones["upperarm" + side], -0.42 * c, 0, 0);
      rotate(bones["forearm" + side], -0.38 * c, 0, 0);
    }
    for (const { hip, knee, ankle, pole, target, turn } of legs) {
      reach(hip, knee, ankle, target, pole, 1);
      knee.getWorldQuaternion(parent);
      ankle.quaternion.copy(parent.invert().multiply(turn));
    }
  };
}

// Motion capture from Quaternius' Universal Animation Library, retargeted by
// scripts/moves.mjs. Each gesture maps action time to clip time through
// [action, clip] pairs so the fist, palm or bread leaves at the contact beat.
export const moveLength = {
  jump_start: 1.33,
  jump_air: 2.5,
  jump_land: 1.27,
  climb: 0.67,
  jab: 0.87,
  cross: 1,
  guard: 0.87,
  hit_head: 0.43,
  hit_chest: 0.33,
  throw: 1.33,
  push: 2.67,
  dash: 1.1,
  knockback: 0.83,
  get_up: 1.53,
  carry: 2,
};
const t = gestureTiming;
const upperBody = [
  "guard",
  "jab",
  "cross",
  "throw",
  "push",
  "dash",
  "hit_head",
  "hit_chest",
  "carry",
];
const quick = new Set(upperBody.slice(1).flatMap((n) => [n, n + "_upper"]));
const legs = /^(hips|thigh|calf|foot|toe)_?/;
const gestureMoves = {
  punch: (side) =>
    side === -1
      ? ["jab", [0, 0.05, t.punch.contact, 0.23, t.punch.duration, 0.87]]
      : ["cross", [0, 0.13, t.punch.contact, 0.33, t.punch.duration, 1]],
  react: () => ["hit_head", [0, 0, t.react.duration, 0.43]],
  stagger: () => ["hit_chest", [0, 0, t.stagger.duration, 0.33]],
  toss: () => ["throw", [0, 0.05, t.toss.contact, 0.37, t.toss.duration, 0.95]],
  barge: () => [
    "dash",
    [0, 0.02, t.barge.contact, 0.12, t.barge.duration, 0.8],
  ],
};
function remap(keys, time) {
  let i = 0;
  while (i + 4 < keys.length && keys[i + 2] < time) i += 2;
  const u = clamp((time - keys[i]) / (keys[i + 2] - keys[i]), 0, 1);
  return keys[i + 1] + u * (keys[i + 3] - keys[i + 1]);
}

// Every clip drives the same joints and stays active, including at the
// loop boundary. All four locomotion clips share a *distance* phase, while
// the upper body responds independently to changes in speed and heading.
export function studentPose(
  { scene: body, animations, updateBounds },
  p,
  floor = groundY,
) {
  const mixer = new AnimationMixer(body),
    actions = {},
    bones = {};
  body.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
  });
  for (const clip of animations) {
    const action = mixer.clipAction(clip).play();
    action.paused = cycles.includes(clip.name) || clip.name in moveLength;
    action.weight = 0;
    actions[clip.name] = action;
  }
  const sample = poseSampler(mixer, bones),
    plant = footPlacement(bones, p, floor);
  const rotation = new Quaternion(),
    parent = new Quaternion(),
    local = new Quaternion(),
    euler = new Euler();
  function rotate(bone, x, y, z) {
    bone.parent.getWorldQuaternion(parent);
    rotation.setFromEuler(euler.set(x, y, z, "YXZ"));
    local.copy(parent).invert().multiply(rotation).multiply(parent);
    bone.quaternion.premultiply(local);
  }

  const contacts = actorContacts(bones, limbSolver(), rotate);
  const kneel = crouchPose(bones, rotate);
  // Moving characters play gestures and the guard on the upper body only,
  // so their legs keep the stride instead of sliding in a planted stance.
  const layers = Object.keys(moveLength).filter((name) => actions[name]);
  const rest = bones.hips?.quaternion.clone(),
    restHips = rest?.clone().invert();
  function upright(tracks, share) {
    const hips = tracks.find((track) => track.name === "hips.quaternion"),
      spine = tracks.find((track) => track.name === "spine.quaternion");
    if (!restHips || !hips || spine?.times.length !== hips.times.length)
      return tracks;
    const lean = spine.clone(),
      h = new Quaternion(),
      q = new Quaternion();
    for (let i = 0; i < lean.times.length; i++)
      q.fromArray(lean.values, i * 4)
        .premultiply(h.fromArray(hips.values, i * 4).slerp(rest, 1 - share))
        .premultiply(restHips)
        .toArray(lean.values, i * 4);
    return tracks.map((track) => (track === spine ? lean : track));
  }
  for (const name of upperBody) {
    if (!actions[name]) continue;
    const clip = actions[name].getClip();
    const tracks = name === "push" ? upright(clip.tracks, 0.4) : clip.tracks;
    const upper = new AnimationClip(
      name + "_upper",
      clip.duration,
      tracks.filter((track) => !legs.test(track.name)),
    );
    const action = mixer.clipAction(upper).play();
    action.paused = true;
    action.weight = 0;
    actions[upper.name] = action;
    layers.push(upper.name);
  }
  const want = new Map(),
    level = new Map();
  let previousSpeed = p.speed,
    previousAngle = p.angle,
    walk = 0,
    gait = 0,
    wave = 0,
    look = 0,
    riding = null,
    turn = 0,
    pitch = 0,
    pivot = 0,
    settle = 0,
    leap = 0,
    prevY = p.y,
    fall = 0,
    airSpeed = 0,
    wasAir = false,
    wasHop = false,
    running = false,
    landTime = 9,
    landDepth = 0,
    guardTime = 0,
    guard = 0,
    crouch = 0,
    sawTime = 0,
    bite = 0,
    bars = null,
    grip = 0;
  function cue(name, time, weight) {
    if (weight > 0.001) want.set(name, { time, weight });
  }
  function gesture(name, time, weight) {
    const moving = clamp(walk * 1.3, 0, 1);
    cue(name, time, weight * (1 - moving));
    cue(name + "_upper", time, weight * moving);
  }
  // Pick the clips for the current state, then fade every move clip toward
  // its target weight. Locomotion fills whatever weight the moves leave.
  function choose(sit, knocked, air, hopping) {
    want.clear();
    if (sit || p.board) return;
    if (knocked) {
      const rise = Player.downTime - moveLength.get_up;
      if (p.time < rise) cue("knockback", Math.min(p.time, 0.83), 1);
      else cue("get_up", Math.min(moveLength.get_up, p.time - rise), 1);
      return;
    }
    if (hopping) {
      const u = p.hop
        ? p.hop.time / p.hop.duration
        : clamp(p.time / 0.62, 0, 1);
      cue("climb", 0.05 + 0.58 * u, 1);
      return;
    }
    if (air) {
      if (running) cue("climb", Math.min(0.62, 0.07 + p.time * 0.95), 1);
      else if (p.time + 0.2 < moveLength.jump_start)
        cue("jump_start", p.time + 0.2, 1);
      else cue("jump_air", (p.time + 0.2 - moveLength.jump_start) % 2.5, 1);
      return;
    }
    if (running)
      cue("climb", Math.min(0.67, 0.62 + landTime), 1 - landTime / 0.3);
    else
      cue(
        "jump_land",
        0.06 + landTime,
        landDepth * (1 - smoothstep((landTime - 0.3) / 0.5)) * (1 - walk),
      );
    const make = gestureMoves[p.action];
    let amount = 0;
    if (p.action === "shove") {
      const time = p.actionTime,
        reach = t.shove.contact;
      const release = 1 - smoothstep((time - reach - 0.1) / 0.24);
      const thrust = smoothstep((time - reach * 0.4) / (reach * 0.6)) * release;
      const wind = smoothstep(time / (reach * 0.4)) * (1 - thrust) * release;
      cue("guard_upper", 0.87, wind);
      cue("push_upper", 0.25, thrust * 0.85);
      amount = Math.max(wind, thrust);
    } else if (make) {
      const [name, keys] = make(p.actionSide);
      const duration = keys[keys.length - 2],
        time = p.actionTime;
      amount = smoothstep(Math.min(time / 0.08, (duration - time) / 0.18));
      gesture(name, remap(keys, time), amount);
    }
    gesture("guard", 0.87, guard * (1 - amount));
    if (holding(p))
      cue("carry_upper", ((p.stride ?? 0) % 1) * moveLength.carry, 1 - amount);
  }
  // Whole-body clips share one unit of weight with locomotion. An upper
  // layer is weighted against that unit so it owns its share of the torso.
  function blend(dt) {
    let whole = 0,
      upper = 0;
    for (const name of layers) {
      const target = want.get(name);
      if (target) actions[name].time = target.time;
      const goal = target?.weight ?? 0,
        now = level.get(name) ?? 0;
      const rate = goal > now ? (quick.has(name) ? 20 : 9) : 7;
      const w = damp(now, goal, rate, dt);
      level.set(name, w < 0.001 ? 0 : w);
      if (name.endsWith("_upper")) upper += level.get(name);
      else whole += level.get(name);
    }
    const scale = whole > 1 ? 1 / whole : 1,
      lift = 1 / (1 - Math.min(0.97, upper));
    for (const name of layers)
      actions[name].weight =
        level.get(name) * (name.endsWith("_upper") ? lift : scale);
    return 1 - Math.min(1, whole);
  }
  return (dt) => {
    body.position.set(0, 0, 0);
    body.rotation.set(0, 0, 0);
    const sit = p.seated ? clamp(p.seatBlend ?? 1, 0, 1) : 0;
    const knocked = p.state === "down",
      air = p.state === "jump",
      hopping = p.state === "vault";
    const rise = dt ? (p.y - prevY) / dt : 0;
    prevY = p.y;
    if (air) {
      if (!wasAir) running = hopping || wasHop || airSpeed > 2.5;
      fall = damp(fall, rise, 18, dt);
      airSpeed = damp(airSpeed, p.speed, 6, dt);
    } else if (!hopping) airSpeed = p.speed;
    if ((wasAir && !air) || (wasHop && !hopping)) {
      if (!knocked) {
        landTime = 0;
        landDepth = clamp(-fall / 7, 0.5, 1);
        if (wasHop) running = true;
      }
      fall = 0;
    }
    wasAir = air;
    wasHop = hopping;
    landTime += dt;
    if (p.action === "punch") guardTime = 2.2;
    if (p.action === "react" || p.action === "stagger") guardTime = 0;
    guardTime = Math.max(p.fighting ? 0.3 : 0, guardTime - dt);
    const speed =
      p.gaitSpeed ??
      (p.board || sit || knocked || air || hopping ? 0 : p.speed);
    const standing = p.state === "idle";
    walk = damp(walk, clamp(speed / 1.1, 0, 1), 17, dt);
    gait = damp(gait, Player.gait(speed), 14, dt);
    guard = damp(guard, guardTime > 0 && !air && speed < 3.6 ? 1 : 0, 9, dt);
    wave = damp(
      wave,
      standing && !p.action && !p.tap && !sit && p.waving > 0 ? 1 : 0,
      10,
      dt,
    );
    look = damp(
      look,
      standing &&
        !p.tap &&
        !p.action &&
        !sit &&
        p.time > 5 &&
        p.time % 12 < 5 &&
        wave < 0.001
        ? 1
        : 0,
      4,
      dt,
    );
    p.waving = Math.max(0, (p.waving || 0) - dt);
    if (wave < 0.001) {
      wave = 0;
      actions.wave.time = 0;
    }
    choose(sit, knocked, air, hopping);
    const rest = blend(dt);
    // Complete the last swing as the body settles over the supporting leg.
    settle = damp(settle, speed < 0.09 ? 0.115 : 0, 12, dt);
    const phase = (p.stride + settle) % 1;
    let stance = 0;
    for (let i = 0; i < cycles.length; ++i) {
      const action = actions[cycles[i]];
      const weight = Math.max(0, 1 - Math.abs(gait - i));
      action.time = phase * action.getClip().duration;
      action.weight = weight * walk * rest;
      stance += weight * contactEnd[i];
    }
    actions.wave.weight = wave * (1 - walk) * rest;
    actions.look_around.weight = look * (1 - walk) * (1 - wave) * rest;
    actions.idle.weight = (1 - walk) * (1 - wave) * (1 - look) * rest;
    sample(dt);

    const yaw = dt ? delta(previousAngle, p.angle) / dt : 0;
    const accel = dt ? (speed - previousSpeed) / dt : 0;
    previousAngle = p.angle;
    previousSpeed = speed;
    turn = damp(turn, p.board || sit ? 0 : clamp(yaw, -9, 9), 13, dt);
    pitch = damp(
      pitch,
      p.board || sit ? 0 : clamp(accel * 0.011, -0.135, 0.132),
      11,
      dt,
    );
    pivot = damp(
      pivot,
      clamp((Math.abs(turn) - 1.5) / 5, 0, 1) * clamp(1 - speed / 2, 0, 1),
      17,
      dt,
    );
    const bank = clamp(-0.006 * turn * speed, -0.176, 0.176);
    // Relax one shoulder while waiting, without moving planted feet.
    const restSide = standing && !p.action ? (p.stance ?? 0) * (1 - walk) : 0;
    rotate(
      bones.spine,
      pitch,
      turn * 0.014 + restSide * 0.13,
      bank + restSide * 0.08,
    );
    rotate(
      bones.neck,
      -pitch * 0.58,
      turn * 0.024 - restSide * 0.18,
      -bank * 0.51 - restSide * 0.06,
    );
    const thrust = level.get("push_upper") ?? 0;
    if (thrust)
      for (const side of ["_L", "_R"])
        rotate(bones["upperarm" + side], 0.5 * thrust, 0, 0);
    crouch = damp(
      crouch,
      p.board || sit || knocked || hopping || air ? 0 : clamp(p.crouch ?? 0, 0, 1),
      14,
      dt,
    );
    if (crouch > 0.001) kneel(crouch, walk);
    riding = p.board ? limeMotion(riding, p, dt) : null;
    if (sit) {
      contacts.sit(p, sit);
    } else if (riding) {
      contacts.ride(body, p, riding);
    } else if (!knocked && !hopping) {
      leap = damp(leap, air ? 1 : 0, 22, dt);
      if (leap < 0.5 && rest > 0.5 && !p.seated)
        plant(dt, phase, stance, walk, turn, pivot);
      if (p.tap) contacts.tap(p);
      if (p.serve) contacts.serve(p.serve);
    }
    if (holding(p)) {
      sawTime += dt;
      bite = damp(bite, p.sawing ? 1 : 0, 7, dt);
      p.saw ??= { position: new Vector3(), quaternion: new Quaternion() };
      contacts.saw(p.saw, bite, sawTime, knocked);
    } else bite = 0;
    if (p.bars) bars = p.bars;
    grip = damp(grip, p.bars ? 1 : 0, 12, dt);
    if (bars && grip > 0.01)
      contacts.bars(bars.points, grip, p.bars ? bars.effort : 0);
    if (p.reach)
      contacts.hold(p.reach.side, p.reach.point, p.reach.w, 0.7, p.reach.prop);
    updateBounds?.(bones);
    return riding;
  };
}
