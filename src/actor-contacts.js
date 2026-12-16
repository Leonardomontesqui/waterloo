import { holdOrder } from "./coffee-order.js";
import { tapPhase, tapWeight } from "./ion-fare.js";
import { Matrix4, Quaternion, Vector3 } from "three";
import { limeGrip, limeLayout } from "./lime-layout.js";
import { bikeGrip, bikeLayout, bikePedal } from "./bike-model.js";
import { maxSteer, seatLayout, steeringRotation } from "./car-layout.js";
import { smoothstep } from "./ease.js";

const up = new Vector3(0, 1, 0);
const across = new Vector3(1, 0, 0);

// Joint angles fitted to the skinned fingertips at the two lever stops.
// Three joints per finger, in contactLimb order, in radians.
// Saw grips in the saw's own frame: a point on the handle, the side of it the
// palm presses on, and the way the thumb lies along it.
const sawGrips = [
  {
    point: new Vector3(0, -0.1325, -0.2455),
    palm: new Vector3(1, 0, 0),
    thumb: new Vector3(0, 0.581, 0.814),
    radius: 0.018,
  },
  {
    point: new Vector3(0.01, 0, 0),
    palm: new Vector3(0, -0.95, 0.3),
    thumb: new Vector3(-1, 0, 0),
    radius: 0.016,
  },
];
const restingGrip = [
  0, 0.195, 0.405, 0.1, 0.385, 0.53, 1.21, 0.13, 0.62, 0.94, 0.285, 0.93,
];
const squeeze = [0.28, -0.11, 0.295, 0.39, 0.015, 0.335];

function contactLimb(bones, side) {
  const limb = (n) => bones[n + (side > 0 ? "_L" : "_R")];
  const fingers = [];
  for (const [f, name] of ["index", "middle", "ring", "pinky"].entries()) {
    for (let i = 0; i < 3; ++i) {
      const bone = limb(name + "_0" + (i + 1));
      fingers.push({
        bone,
        base: bone.quaternion.clone(),
        bend: -[1.13 + f * 0.026, 1.44, 0.98][i],
      });
    }
  }
  // Aim the thumb around the index finger in the palm's own frame.
  function thumbPose(axes) {
    const parent = new Quaternion();
    return axes.map((v, i) => {
      const bone = limb("thumb_0" + (i + 1));
      const local = new Vector3(...v)
        .normalize()
        .applyQuaternion(parent.clone().invert());
      const rotation = new Quaternion()
        .setFromUnitVectors(up.clone().applyQuaternion(bone.quaternion), local)
        .multiply(bone.quaternion);
      parent.multiply(rotation);
      return { bone, rotation };
    });
  }
  const thumbs = thumbPose([
    [side * 0.52, 0.77, 0.33],
    [side * 0.19, 0.88, -0.41],
    [side * 0.03, 0.42, -0.92],
  ]);
  // The right thumb rests on the throttle paddle, the left curls underneath.
  const gripThumb = thumbPose([
    [side * 0.65, 0.375, 0.66],
    [side * 0.61, 0.75, side < 0 ? 0.14 : -0.15],
    [side * 0.14, 0.85, side < 0 ? 0.3 : -0.545],
  ]);
  return {
    side,
    fingers,
    thumbs,
    gripThumb,
    shoulder: limb("shoulder"),
    arm: limb("upperarm"),
    elbow: limb("forearm"),
    wrist: limb("hand"),
    thigh: limb("thigh"),
    knee: limb("calf"),
    foot: limb("foot"),
    sole: new Vector3(),
    soleRotation: limb("foot").getWorldQuaternion(new Quaternion()),
    toe: limb("toe"),
    toeRotation: limb("toe").quaternion.clone(),
  };
}

export function actorContacts(bones, { aim, reach }, rotate) {
  const limbs = [contactLimb(bones, -1), contactLimb(bones, 1)];
  const target = new Vector3(),
    pole = new Vector3(),
    x = new Vector3(),
    y = new Vector3(),
    z = new Vector3();
  const basis = new Matrix4(),
    q = new Quaternion(),
    parent = new Quaternion();

  function closeHand(limb, amount) {
    for (const { bone, base, bend } of limb.fingers) {
      q.setFromAxisAngle(across, bend).premultiply(base);
      bone.quaternion.slerp(q, amount);
    }
    for (const { bone, rotation } of limb.thumbs)
      bone.quaternion.slerp(rotation, amount);
  }

  function orientHand(limb, weight) {
    // The local +Y axis points to the knuckles. +Z points to the index finger.
    y.normalize();
    x.crossVectors(y, z);
    if (x.lengthSq() < 1e-6)
      x.crossVectors(y, Math.abs(y.x) < 0.8 ? across : up);
    x.normalize();
    z.crossVectors(x, y);
    q.setFromRotationMatrix(basis.makeBasis(x, y, z));
    limb.elbow.getWorldQuaternion(parent);
    q.premultiply(parent.invert());
    limb.wrist.quaternion.slerp(q, weight);
  }

  function serve(w) {
    const arm = limbs[0];
    rotate(bones.spine, 0.169 * w, 0.142 * w, 0);
    rotate(bones.chest, 0.071 * w, 0.066 * w, 0);
    rotate(bones.neck, 0.143 * w, -0.14 * w, 0);
    target.set(-0.174, 1.129, 0.612);
    pole.set(-0.49, -1, -0.364);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    y.set(0, -0.07, 1);
    z.set(0, 1, 0);
    orientHand(arm, w);
    closeHand(arm, 0.3 * w);
  }

  function pickup(time, item) {
    const h = holdOrder(time, item);
    if (!h.weight) return;
    const reachOut = h.weight * (1 - h.lift),
      arm = limbs[0];
    rotate(bones.spine, 0.184 * reachOut, 0.117 * h.weight, 0.036 * reachOut);
    rotate(bones.chest, 0.062 * reachOut, 0.117 * reachOut, 0);
    rotate(bones.neck, 0.105 * reachOut - 0.035 * h.sip, -0.164 * h.weight, 0);
    rotate(arm.shoulder, 0, 0.124 * h.weight, -0.076 * h.weight);
    // Right thumb sits just under the rim. Tilt the wrist with the cup.
    y.set(0.151, -Math.sin(h.pitch), Math.cos(h.pitch)).normalize();
    z.set(0, Math.cos(h.pitch), Math.sin(h.pitch));
    target.set(h.x - 0.044, h.y + 0.006, h.z).addScaledVector(y, -0.087);
    target.y += Math.sin(h.weight * Math.PI) * 0.083;
    pole.set(-0.61, -1, -0.372);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, h.weight);
    orientHand(arm, h.weight);
    closeHand(arm, h.curl * 0.436);
  }
  // Card long edge follows the fingers. At contact its broad face is
  // parallel to the metal reader or upright vending-machine display.
  function tap(p) {
    const phase = tapPhase(p.tap);
    if (p.tap.reader.collect) return pickup(phase, p.tap.reader);
    const w = tapWeight(phase);
    if (!w) return;
    const arm = limbs[0];
    const r = p.tap.reader;
    const sx = Math.cos(p.angle),
      sz = Math.sin(p.angle);
    const dx = r.x - p.x,
      dz = r.z - p.z;
    rotate(
      bones.spine,
      (r.flat ? 0.197 : r.machine ? 0.045 : 0.158) * w,
      0.17 * w,
      0,
    );
    rotate(bones.chest, 0.034 * w, 0.116 * w, 0);
    rotate(
      bones.neck,
      (r.flat ? 0.19 : r.machine ? 0.06 : 0.166) * w,
      -0.18 * w,
      0,
    );
    rotate(arm.shoulder, 0, 0.129 * w, -0.081 * w);
    if (r.flat) y.set(0, 0, 1);
    else y.set(0, r.machine ? 1 : 0.71, r.machine ? 0 : 1).normalize();
    z.set(1, 0, 0);
    x.crossVectors(y, z);
    target
      .set(sx * dx - sz * dz, r.y - p.y, sz * dx + sx * dz)
      .addScaledVector(y, -0.146)
      .addScaledVector(x, 0.052);
    // Lead with the elbow as the card comes out of the pocket, then
    // lower it by the last three centimetres onto the pad.
    target.y += Math.sin(w * Math.PI) * 0.142;
    target.x -= (1 - w) * 0.079;
    pole.set(-0.55, -1, -0.27);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    orientHand(arm, w);
    closeHand(arm, w * 0.179);
  }

  const axis = new Vector3(),
    radial = new Vector3(),
    wheel = new Vector3();
  const direction = new Vector3(),
    cushion = new Vector3(),
    ankle = new Vector3();
  const seatRoot = new Vector3();

  function steerHands(arm, layout, angle, blend) {
    axis.fromArray(layout.axis);
    wheel.fromArray(layout.wheel).sub(cushion);
    radial.set(arm.side, 0, 0).applyAxisAngle(axis, angle);
    // The wrist, knuckles and fingertips sit on three different sides of
    // the rim. Rotate the entire grip frame as the steering wheel moves.
    direction.set(0, 0.192, 0.9814).applyAxisAngle(axis, angle);
    target
      .copy(wheel)
      .addScaledVector(radial, layout.grip + 0.033)
      .addScaledVector(direction, -0.075);
    pole.set(arm.side * 0.41, -1, -0.515);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, blend);
    y.copy(direction);
    z.crossVectors(radial, y).multiplyScalar(-arm.side);
    orientHand(arm, blend);
    closeHand(arm, blend * 0.615);
  }

  const limeBar = {
    axis: limeLayout.axis,
    grip: limeGrip,
    radius: limeLayout.gripRadius,
  };
  const bikeBar = { axis: bikeLayout.axis, grip: bikeGrip, radius: 0.016 };
  function gripBar(arm, steer, brake, w, bar = limeBar) {
    const side = arm.side;
    axis.fromArray(bar.axis);
    // The grips are swept 18.7 degrees toward the rider. In the palm frame
    // the knuckles face forwards, index toward the stem, palm down.
    z.set(-side, 0.021, 0.338).normalize().applyAxisAngle(axis, steer);
    y.set(side * 0.338, -0.24, 1).applyAxisAngle(axis, steer);
    x.crossVectors(y, z).normalize();
    y.crossVectors(z, x);
    bar
      .grip(side, steer, target)
      .addScaledVector(x, -side * (bar.radius + 0.026))
      .addScaledVector(y, -0.072);
    target.y += Math.sin(w * Math.PI) * 0.115;
    pole.set(side * 0.67, -1, -0.485);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    orientHand(arm, w);
    // Index and middle cover the brake. Ring and little finger stay wrapped
    // around the rubber, even when the lever is pulled all the way in.
    for (let i = 0; i < arm.fingers.length; i++) {
      const { bone, base } = arm.fingers[i];
      const bend = restingGrip[i] + (i < 6 ? squeeze[i] * brake : 0);
      q.setFromAxisAngle(across, -bend).premultiply(base);
      bone.quaternion.slerp(q, w);
    }
    for (const { bone, rotation } of arm.gripThumb)
      bone.quaternion.slerp(rotation, w);
  }

  let legLength = 0;
  function rideBike(body, p, drive) {
    const t = p.ride;
    const approach =
      p.state === "mount" && p.mountWalk > 0
        ? smoothstep((p.time - p.mountWalk + 0.19) / 0.19)
        : 1;
    if ((!t && !approach) || !bikeLayout.ready) return;
    const { steer, brake, crank = 0 } = drive;
    bikeBar.axis = bikeLayout.axis;
    const hand = smoothstep(
      (t + (p.state === "mount" ? approach * 0.15 : 0)) / 0.68,
    );
    const leaving = p.state === "dismount";
    for (const leg of limbs) leg.foot.getWorldPosition(leg.sole);
    if (!legLength) {
      const [leg] = limbs;
      leg.thigh.getWorldPosition(target);
      leg.knee.getWorldPosition(pole);
      legLength = target.distanceTo(pole) + pole.distanceTo(leg.sole);
    }
    const dip = Math.sin(t * Math.PI);
    if (leaving) body.position.x = 0.58 * (1 - t);
    const [, seat, back] = bikeLayout.saddle;
    const [, cy, cz] = bikeLayout.crank,
      [, py, pz] = bikeLayout.pedals[0];
    const low = cy - Math.hypot(py, pz) + 0.075,
      reachable = Math.sqrt(
        Math.max(0, (legLength * 0.97) ** 2 - (back + 0.04 - cz) ** 2),
      );
    target.set(0, Math.min(seat + 0.09, low + reachable), back - 0.02);
    bones.hips.position.lerp(target, t);
    bones.hips.position.y += dip * 0.05;
    rotate(
      bones.spine,
      (0.3 - 0.06 * brake) * t + dip * 0.1,
      0.12 * steer * t,
      0,
    );
    rotate(bones.neck, -0.2 * t, 0.21 * steer * t, 0);
    for (const leg of limbs) {
      const side = leg.side;
      const w = smoothstep((t - (side > 0 !== leaving ? 0 : 0.5)) * 2);
      bikePedal(side, crank, target);
      target.y += 0.075;
      target.z -= 0.06;
      if (leaving) leg.sole.x += 0.58;
      else leg.sole.lerp(ankle.set(side * 0.17, 0.088, 0), approach);
      target.lerp(leg.sole, 1 - w);
      target.y += 0.3 * Math.sin(w * Math.PI);
      pole.set(side * 0.2, 0.3, 1);
      reach(leg.thigh, leg.knee, leg.foot, target, pole, 1);
      leg.knee.getWorldQuaternion(parent).invert();
      q.copy(leg.soleRotation).premultiply(parent);
      leg.foot.quaternion.slerp(q, leaving ? w : approach);
      leg.toe.quaternion.slerp(leg.toeRotation, leaving ? w : approach);
      gripBar(leg, steer, brake, hand, bikeBar);
    }
  }

  function ride(body, p, drive) {
    if (p.board?.kind === "bike") return rideBike(body, p, drive);
    const t = p.ride;
    const approach =
      p.state === "mount" && p.mountWalk > 0
        ? smoothstep((p.time - p.mountWalk + 0.19) / 0.19)
        : 1;
    if (!t && !approach) return;
    const { steer, brake } = drive;
    const hand = smoothstep(
      (t + (p.state === "mount" ? approach * 0.15 : 0)) / 0.68,
    );
    const leaving = p.state === "dismount";
    // Anchor the pavement end of each step before shifting the pelvis.
    for (const leg of limbs) leg.foot.getWorldPosition(leg.sole);
    const dip = Math.sin(t * Math.PI);
    if (leaving) body.position.x = 0.58 * (1 - t);
    target.set(0, 1.028 - 0.042 * brake, -0.129 - 0.051 * brake);
    bones.hips.position.lerp(target, t);
    bones.hips.position.y -= dip * (leaving ? 0.098 : 0.077);
    rotate(bones.hips, 0, -0.18 * t, 0);
    rotate(
      bones.spine,
      (0.135 - 0.075 * brake) * t + dip * 0.122,
      t * (0.16 + 0.24 * steer),
      0,
    );
    rotate(bones.neck, -0.098 * t, 0.21 * steer * t, 0);

    for (const leg of limbs) {
      const lead = leg.side > 0;
      const w = smoothstep((t - (lead !== leaving ? 0 : 0.5)) * 2);
      // Stagger the shoes on the 160 mm mat. The rear toes point out,
      // clearing the front heel, with both soles level on the deck.
      target.set(
        lead ? 0.044 : -0.027,
        limeLayout.deckHeight + (lead ? 0.084 : 0.089),
        lead ? limeLayout.mat[1] - 0.186 : limeLayout.mat[0] + 0.078,
      );
      if (leaving) leg.sole.x += 0.58;
      else
        leg.sole.lerp(
          ankle.set(lead ? 0.156 : -0.171, 0.088, lead ? 0 : -0.087),
          approach,
        );
      target.lerp(leg.sole, 1 - w);
      target.y += 0.122 * Math.sin(w * Math.PI);
      pole.set(lead ? 0.11 : -0.43, 0, 1);
      reach(leg.thigh, leg.knee, leg.foot, target, pole, 1);

      leg.knee.getWorldQuaternion(parent).invert();
      q.setFromAxisAngle(up, lead ? -0.054 : -0.268)
        .multiply(leg.soleRotation)
        .premultiply(parent);
      leg.foot.quaternion.slerp(q, leaving ? w : approach);
      leg.toe.quaternion.slerp(leg.toeRotation, leaving ? w : approach);
      gripBar(leg, steer, brake, hand);
    }
  }

  function restHands(arm, blend) {
    target.set(arm.side * 0.143, 0.183, 0.235 + arm.side * 0.021);
    pole.set(arm.side * 0.54, -1, -0.661);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, blend);
    y.set(-arm.side * 0.214, -0.201, 1);
    z.set(-arm.side, 0.24, 0.04);
    orientHand(arm, blend);
    closeHand(arm, 0.19 * blend);
  }

  function sit(p, blend) {
    const driver = p.seated === "driver";
    const layout = driver
      ? (seatLayout(p.carLayout) ?? seatLayout("sedan"))
      : null;
    const angle = driver ? steeringRotation((p.steer || 0) * maxSteer) : 0;
    if (layout) cushion.fromArray(layout.cushion);
    const floor = layout ? layout.floor - cushion.y : -0.445;
    const lean = Math.sin(Math.PI * blend);
    // Capture standing ankle transforms before changing the pelvis height.
    for (const leg of limbs) leg.foot.getWorldPosition(leg.sole);
    seatRoot.set(0, driver ? 0.094 : 0.109, 0);
    bones.hips.position.lerp(seatRoot, blend);
    const pitch = (driver ? -0.214 : 0.116) * blend + 0.41 * lean;
    rotate(bones.spine, pitch * 0.69, 0, 0);
    rotate(bones.spine1, pitch * 0.31, 0, 0);
    rotate(bones.neck, -pitch * 0.7, angle * 0.093 * blend, 0);
    for (const leg of limbs) {
      const side = leg.side;
      const pedal = driver && side < 0;
      if (pedal) {
        target.fromArray(layout.pedal).sub(cushion);
        target.x += 0.008;
        target.y = floor + 0.111;
        target.z -= 0.124;
      } else if (driver) {
        target.set(0.163, floor + 0.085, 0.665);
      } else target.set(side * 0.155, floor + 0.082, 0.422 + side * 0.047);
      target.lerp(leg.sole, 1 - blend);
      pole.set(side * 0.14, blend, 1);
      reach(leg.thigh, leg.knee, leg.foot, target, pole, 1);
      ankle.set(
        side * 0.064,
        pedal ? (layout.pedal[1] - layout.floor - 0.067) / 0.145 : -0.368,
        1,
      );
      aim(leg.foot, bones[side > 0 ? "toe_L" : "toe_R"], ankle, blend);
      if (driver) steerHands(leg, layout, angle, blend);
      else restHands(leg, blend);
    }
  }

  // Place one hand at a point in the unrotated avatar frame, such as a
  // door handle or the edge of a swinging door.
  function hold(side, point, w, closure = 0, prop) {
    if (w < 0.001) return;
    const arm = limbs[side > 0 ? 1 : 0];
    if (prop === "cup") {
      y.set(0.151, 0, 1);
      z.set(0, 1, 0);
      closure = 0.446;
    } else if (prop === "screen") {
      rotate(bones.neck, 0.314 * w, -0.081 * w, 0);
      y.set(0.273, 0.875, 0.448);
      z.set(1, -0.214, -0.151);
    }
    target.copy(point);
    pole.set(arm.side * 0.5, -1, -0.35);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    orientHand(arm, w);
    closeHand(arm, closure * w);
  }

  // Close one hand around a bar. The palm direction points from the hand
  // into the bar, the thumb direction runs along it.
  function grasp(arm, point, palm, thumb, radius, curl, w) {
    z.copy(thumb).normalize();
    x.copy(palm).multiplyScalar(arm.side).normalize();
    y.crossVectors(z, x).normalize();
    x.crossVectors(y, z);
    target
      .copy(point)
      .addScaledVector(x, -arm.side * (radius + 0.013))
      .addScaledVector(y, -0.088);
    pole.set(arm.side * 0.6, -1, -0.45);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    orientHand(arm, w);
    for (const { bone, base, bend } of arm.fingers) {
      q.setFromAxisAngle(across, bend * curl).premultiply(base);
      bone.quaternion.slerp(q, w);
    }
    for (const { bone, rotation } of arm.thumbs)
      bone.quaternion.slerp(rotation, w);
  }

  const point = new Vector3(),
    palm = new Vector3(),
    thumb = new Vector3(),
    chest = new Vector3(),
    tilt = new Quaternion(),
    level = new Quaternion();
  // The saw hangs from the chest, so it carries the walk and both hands
  // stay on their handles. bite leans it into the fence.
  function saw(frame, bite, time, limp) {
    rotate(bones.spine, 0.1 * bite, -0.08 - 0.1 * bite, 0);
    rotate(bones.chest, 0.06 * bite, -0.08 - 0.08 * bite, 0);
    rotate(bones.neck, 0.1 * bite, 0.12 + 0.16 * bite, 0);
    bones.chest.getWorldPosition(chest);
    bones.chest.getWorldQuaternion(tilt);
    level.identity().slerp(tilt, limp ? 1 : 0.25);
    const shake = 0.004 * bite;
    frame.position
      .set(
        -0.1 - 0.02 * bite + Math.sin(time * 91) * shake,
        -0.18 - 0.03 * bite + Math.sin(time * 77) * shake,
        0.385 + 0.02 * bite,
      )
      .applyQuaternion(level)
      .add(chest);
    q.setFromAxisAngle(up, 0.3 - 0.12 * bite);
    frame.quaternion.copy(level).multiply(q);
    q.setFromAxisAngle(across, 0.08 + 0.06 * bite);
    frame.quaternion.multiply(q);
    for (let i = 0; i < 2; i++) {
      const grip = sawGrips[i];
      point
        .copy(grip.point)
        .applyQuaternion(frame.quaternion)
        .add(frame.position);
      palm.copy(grip.palm).applyQuaternion(frame.quaternion);
      thumb.copy(grip.thumb).applyQuaternion(frame.quaternion);
      grasp(limbs[i], point, palm, thumb, grip.radius, 0.7, 1);
    }
  }

  // Right and left points on two upright bars, in the avatar frame.
  function bars(points, w, effort) {
    rotate(bones.spine, 0.1 * w - 0.12 * effort, 0, 0);
    rotate(bones.neck, 0.06 * w, 0, 0);
    for (let i = 0; i < 2; i++) {
      const side = limbs[i].side;
      palm.set(-side, 0, 0.25);
      grasp(limbs[i], points[i], palm, up, 0.008, 0.92, w);
    }
  }

  return { sit, tap, serve, hold, ride, saw, bars };
}
