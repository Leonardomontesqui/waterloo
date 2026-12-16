import { Matrix4 } from "three";
import { limeLayout, limeSteer } from "./lime-layout.js";
import { createLime, parkedRange } from "./lime-model.js";
import { createBike } from "./bike-model.js";
import { clamp, damp, delta, groundY } from "./motion.js";

const wheelbase = limeLayout.frontAxle[2] - limeLayout.rearAxle[2];

// Pose the hands and the front assembly from the same sample. Remote riders
// have positions and headings but no local velocity or controller inputs.
export function limeMotion(last, p, dt) {
  const s = last ?? { steer: 0, brake: 0, travel: 0, crank: 0 };
  const rolling = p.state !== "mount" && p.state !== "dismount";
  if (dt > 0) {
    let turn = p.turn || 0;
    if (last && s.rolling && rolling) {
      const angle = delta(s.angle, p.angle);
      const mid = s.angle + angle * 0.5;
      const advance = (p.x - s.x) * Math.sin(mid) + (p.z - s.z) * Math.cos(mid);
      // A remote rig can be reused after a teleport. Do not spin the wheels
      // through the whole map or count lateral tyre slip as forward travel.
      if (Math.hypot(p.x - s.x, p.z - s.z) <= 0.15 + dt * 12) {
        s.travel += advance;
        if (p.state === "ride") s.crank += advance * 1.2;
        turn ||= angle / dt;
      }
    }
    const steer = rolling
      ? limeSteer(Math.atan2(wheelbase * turn, Math.max(p.speed, 1.2)))
      : 0;
    s.steer = damp(s.steer, steer, 18, dt);
    s.brake = damp(s.brake, p.state === "brake" ? 1 : 0, 13, dt);
  }
  s.angle = p.angle;
  s.x = p.x;
  s.z = p.z;
  s.rolling = rolling;
  // Swing the centre stand back before the rider's full weight arrives.
  s.ride = clamp((p.ride - 0.09) / 0.53, 0, 1);
  return s;
}

function align(root, x, z, yaw, h, lean) {
  const a = wheelbase * 0.5,
    dx = Math.sin(yaw) * a,
    dz = Math.cos(yaw) * a;
  const front = groundY(x + dx, z + dz, h),
    rear = groundY(x - dx, z - dz, h);
  const centred = Math.abs(front - h) < 0.17 && Math.abs(rear - h) < 0.17;
  const pitch = centred ? Math.atan((rear - front) / wheelbase) : 0;
  root.position.set(x, centred ? (front + rear) * 0.5 : h, z);
  root.rotation.set(pitch, yaw, lean, "YXZ");
}

// The local player owns the parked set. Peer slots request just one moving
// rig, lazily, when the first scooter actually enters that slot.
export function limeRigs(scene, root, { lime, phone }, parked, camera) {
  if (!lime) return () => {};
  let ridden, cycle, cyclePaint, inverse;
  const active = new Map();
  const spare = [];
  const range2 = parkedRange(phone) ** 2;
  return (p, drive) => {
    const eye = camera?.position ?? p;
    // The same few parked rigs can serve the whole map. Release before
    // assigning so fast travel can reuse every rig from the previous area.
    for (const [s, model] of active) {
      if (
        !p.indoor && s !== p.board &&
        (s.x - eye.x) ** 2 + (s.z - eye.z) ** 2 < range2
      ) continue;
      model.root.visible = false;
      model.detail(Infinity, phone);
      model.root.removeFromParent();
      active.delete(s);
      spare.push(model);
    }
    if (!p.indoor) for (const s of parked.near?.(eye) ?? parked) {
      const { x, z, angle } = s;
      const d2 = (x - eye.x) ** 2 + (z - eye.z) ** 2;
      if (s === p.board || d2 >= range2) continue;
      let model = active.get(s);
      if (!model) {
        model = spare.pop() ?? createLime(lime, { parked: true });
        active.set(s, model);
        scene.add(model.root);
        model.root.visible = true;
        align(model.root, x, z, angle, groundY(x, z), 0);
      }
      const d = camera
        ? camera.position.distanceTo(model.root.position)
        : Math.sqrt(d2);
      model.detail(d, phone);
    }
    const pedal = p.board?.kind === "bike";
    if (cycle && (!drive || !pedal || cyclePaint !== p.board.paint)) {
      cycle.root.removeFromParent();
      cycle = null;
    }
    if (ridden && (!drive || pedal)) ridden.root.visible = false;
    if (!drive) return;
    if (pedal && !cycle) {
      cycle = createBike(p.board.paint);
      if (!cycle) return;
      cyclePaint = p.board.paint;
      root.add(cycle.root);
    }
    if (!pedal && !ridden) {
      ridden = createLime(lime);
      root.add(ridden.root);
    }
    const model = pedal ? cycle : ridden;
    const bike = model.root;
    bike.visible = true;
    model.update(drive);
    if (p.state === "mount") {
      // Until the rider reaches it, leave the scooter on its original patch
      // of pavement. Only the avatar turns and advances during the approach.
      const { x, z, angle } = p.board;
      align(bike, x, z, angle, groundY(x, z), 0);
      // On a grade the rider and handlebars need a common frame before
      // the first shoe lands. Keep the wheels fixed during that weight shift.
      if (p.ride > 0) {
        const amount = Math.min(1, p.ride * 2);
        root.quaternion.slerp(bike.quaternion, amount);
        root.position.y += (bike.position.y - root.position.y) * amount;
      }
      root.updateMatrix();
      inverse ??= new Matrix4();
      bike.applyMatrix4(inverse.copy(root.matrix).invert());
    } else {
      bike.position.set(0, 0, 0);
      bike.rotation.set(0, 0, 0);
      align(root, p.x, p.z, p.angle, p.y, p.lean);
    }
  };
}
