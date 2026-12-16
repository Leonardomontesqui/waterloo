import { vehicleGrid } from "./vehicle-grid.js";
import { carReturn, states } from "./session.js";
import * as T from "three";
import { createCar } from "./car-model.js";
import { maxSteer, seatLayout } from "./car-layout.js";
import { accessDistance, alight, drive, parkCollider } from "./driving.js";
import { Player, clamp, groundY } from "./motion.js";
import { entryLength, entryPose, entrySpots } from "./car-entry.js";
import { axlePlane } from "./parking-grade.js";

// Keep parked cars in their original instanced sets even if someone
// leaves a car on the other side of campus. Only drivers need a separate
// scene with articulated wheels, transparent panes and furnishings.
export function garage(world, material, mobile = false) {
  const cars = [];
  const parked = vehicleGrid();
  const { walls, group } = world;
  const stamp = new T.Matrix4(),
    tilt = new T.Matrix4().makeRotationX(-Math.PI / 2);
  const shadowSize = new T.Vector3(3.44, 6.1, 1);
  const placement = new T.Matrix4();
  const moved = new Set(),
    waiting = new Map();
  const frame = new T.Matrix4(),
    inverse = new T.Matrix4(),
    point = new T.Vector3(),
    pose = {};
  const still = { x: 0, y: 0, run: false, brake: true };
  const active = new Set();
  let contacts;
  function register(model, poses, length, batch) {
    const part = batch.children[0];
    // Keep the exact glTF floor offset and scale for a round trip to
    // the parked batch, independent of the driver's suspension.
    for (let i = 0; i < poses.length; i++) {
      const [x, z, angle, scale = 1, paint, y = 0.033, slope] = poses[i];
      const origin = { x, y, z, angle, slope };
      const base = new T.Matrix4().makeRotationY(angle);
      if (slope) base.premultiply(slope);
      base.setPosition(x, y, z).invert();
      part.getMatrixAt(i, placement);
      const car = {
        id: cars.length,
        index: i,
        model,
        batch,
        paint,
        length: length * scale,
        origin,
        base: base.multiply(placement),
        clearance: Math.max(0.018, Math.min(0.046, y - groundY(x, z, y))),
        label: model.scenes?.[2]?.userData.layout === "suv" ? "SUV" : "sedan",
        ...origin,
      };
      car.edge = parkCollider(walls, car);
      cars.push(car);
      parked.add(car);
    }
  }
  function contact(car) {
    stamp.makeRotationY(car.angle);
    if (car.slope) stamp.premultiply(car.slope);
    stamp
      .multiply(tilt)
      .scale(shadowSize)
      .setPosition(car.x, car.y + 0.018, car.z);
    contacts.setMatrixAt(car.id, stamp);
    contacts.instanceMatrix.needsUpdate = true;
  }
  function finish() {
    contacts = new T.InstancedMesh(
      new T.PlaneGeometry(),
      material,
      cars.length,
    );
    contacts.name = "Vehicle contacts";
    contacts.frustumCulled = false;
    contacts.userData.drawOnly = true;
    contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (const car of cars) contact(car);
    group.add(contacts);
    for (const event of waiting.values()) parkAt(event);
    waiting.clear();
  }
  function nearest(p) {
    if (p.board || p.seated || p.speed > 3 || p.action || !contacts) return;
    let selected,
      distance = Infinity;
    for (const car of parked.near(p)) {
      const d = accessDistance(p, car, walls);
      if (d < distance) {
        selected = car;
        distance = d;
      }
    }
    return selected;
  }
  function take(car, driver) {
    walls.remove(car.edge);
    car.edge = null;
    car.batch.userData.setParked(car.index, false);
    const mesh = createCar(car.model, car);
    group.add(mesh.root);
    Object.assign(car, {
      mesh,
      driver,
      wheelbase: mesh.wheelbase,
      travel: 0,
      velocity: 0,
      steer: 0,
      shift: 0,
      gear: 1,
      brake: true,
      reverse: false,
      seat: new T.Matrix4().makeTranslation(...seatLayout(mesh.layout).cushion),
    });
    Object.assign(driver, {
      seated: "driver",
      seatBlend: 1,
      seatFrame: new T.Matrix4(),
      carLayout: mesh.layout,
      car,
      steer: 0,
      action: null,
      board: null,
      waving: 0,
      ride: 0,
      lean: 0,
      turn: 0,
    });
    parked.remove(car);
    active.add(car);
  }
  // Getting in or out runs as a timed entry on the car, only for cars with
  // a hinged door. A local driver getting in starts from a world position that
  // is moved into the cabin frame at the first sync. The length, which
  // includes that walk, is known from then on.
  function begin(car, mode, fields) {
    if (!car.mesh.door) return false;
    car.entry = { mode, t: 0, ...fields };
    return true;
  }
  // Pose the driver through an entry or exit: their root is held in the
  // car's frame, the door swings and one hand can follow a door point.
  function choreograph(car, p) {
    const { mesh, entry } = car;
    const cushion = seatLayout(mesh.layout).cushion;
    if (entry.start) {
      inverse.copy(mesh.cabin.matrixWorld).invert();
      point.set(entry.start.x, car.y, entry.start.z).applyMatrix4(inverse);
      entry.from = {
        x: point.x,
        z: point.z,
        yaw: entry.start.angle - car.angle,
      };
      entry.body = bodyBox(mesh);
      entry.start = null;
    }
    entryPose(entry, mesh.door, cushion, pose);
    entry.length ??= entryLength(entry, entrySpots(mesh.door, cushion));
    frame.makeRotationY(pose.yaw).setPosition(pose.x, pose.y, pose.z);
    p.seatFrame.multiplyMatrices(mesh.cabin.matrixWorld, frame);
    p.seatBlend = pose.seat;
    p.gaitSpeed = pose.speed;
    if (pose.reach) {
      const { point: at, side, w } = pose.reach;
      const dx = at.x - pose.x,
        dz = at.z - pose.z,
        c = Math.cos(pose.yaw),
        s = Math.sin(pose.yaw);
      p.reach = {
        side,
        w,
        point: new T.Vector3(dx * c - dz * s, at.y - pose.y, dx * s + dz * c),
      };
    } else p.reach = null;
  }
  // The body footprint in the cabin frame, for walking around the car.
  function bodyBox(mesh) {
    const box = new T.Box3(),
      part = new T.Box3(),
      local = new T.Matrix4();
    mesh.root.updateWorldMatrix(true, true);
    inverse.copy(mesh.cabin.matrixWorld).invert();
    mesh.root.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      part
        .copy(o.geometry.boundingBox)
        .applyMatrix4(local.multiplyMatrices(inverse, o.matrixWorld));
      box.union(part);
    });
    return box.isEmpty() ? null : [box.min.x, box.min.z, box.max.x, box.max.z];
  }
  function sync(car, range = 0) {
    const { mesh, driver: p } = car;
    mesh.update(car);
    mesh.detail(range, mobile);
    mesh.root.visible = range < (mobile ? 90 : 140);
    mesh.cabin.updateWorldMatrix(true, false);
    if (car.entry) choreograph(car, p);
    else {
      mesh.door?.set(0);
      p.seatFrame.multiplyMatrices(mesh.cabin.matrixWorld, car.seat);
      p.seatBlend = 1;
      p.gaitSpeed = undefined;
      p.reach = null;
    }
    p.steer = car.steer / maxSteer;
    contact(car);
  }
  function advance(car, dt) {
    const entry = car.entry,
      p = car.driver;
    if (!entry) return;
    entry.t += dt;
    if (p.gaitSpeed > 0.05)
      p.stride =
        (p.stride + (dt * p.gaitSpeed) / Player.strideLength(p.gaitSpeed)) % 1;
    if (entry.length === undefined || entry.t < entry.length) return;
    // In ends seated. Out ends on foot beside the door, or for a remote
    // driver holds there until their next packet parks the car.
    if (entry.mode === "in") car.entry = null;
    else if (entry.remote) entry.t = entry.length;
    else {
      const spot = entry.end;
      park(car);
      p.place(spot.x, spot.z, spot.angle, spot.y);
    }
  }
  // The driver's door must open and the path past its swing must be clear.
  function exitSpot(car) {
    const { mesh } = car;
    const spots = entrySpots(mesh.door, seatLayout(mesh.layout).cushion);
    mesh.cabin.updateWorldMatrix(true, false);
    const world = (spot) =>
      new T.Vector3(spot.x, 0, spot.z).applyMatrix4(mesh.cabin.matrixWorld);
    const out = world(spots.out),
      gap = world(spots.gap);
    out.y = groundY(out.x, out.z, car.y);
    if (
      Math.abs(out.y - car.y) > 0.4 ||
      walls.blocked(out, 0.34) ||
      walls.blocked({ x: gap.x, y: car.y, z: gap.z }, 0.22)
    )
      return null;
    return { x: out.x, z: out.z, y: out.y, angle: car.angle + spots.out.yaw };
  }
  function park(car, resting) {
    const p = car.driver;
    if (p) {
      active.delete(car);
      car.mesh.dispose();
      car.mesh = null;
      p.seatFrame = null;
      p.seated = null;
      p.seatBlend = 0;
      p.gaitSpeed = undefined;
      p.reach = null;
      car.entry = null;
      p.car = null;
      p.steer = 0;
      car.driver = null;
    }
    if (car.edge) walls.remove(car.edge);
    if (resting) Object.assign(car, resting);
    if (resting === car.origin) moved.delete(car);
    else {
      moved.add(car);
      car.left = Date.now();
    }
    placement.makeRotationY(car.angle);
    if (car.slope) placement.premultiply(car.slope);
    placement.setPosition(car.x, car.y, car.z).multiply(car.base);
    car.batch.userData.setParked(car.index, true, placement);
    car.edge = parkCollider(walls, car);
    parked.add(car);
    contact(car);
  }
  function follow(p, car) {
    p.x = car.x;
    p.z = car.z;
    p.y = car.y;
    p.angle = car.angle;
    p.speed = Math.abs(car.velocity);
    p.vx = Math.sin(p.angle) * car.velocity;
    p.vz = Math.cos(p.angle) * car.velocity;
  }
  function enter(p, car) {
    if (
      !car ||
      car.driver ||
      p.seated ||
      p.board ||
      p.action ||
      p.speed > 3 ||
      !Number.isFinite(accessDistance(p, car, walls))
    )
      return false;
    const start = { x: p.x, z: p.z, angle: p.angle };
    take(car, p);
    begin(car, "in", { start });
    follow(p, car);
    // The sitting pose has its own continuous blend. Older rooms only
    // know the base on-foot and scooter cycles and reject unknown codes.
    p.change(states.includes("drive") ? "drive" : "idle");
    sync(car);
    return true;
  }
  function leave(p, travel = false) {
    if (!p.car) return false;
    if (p.car.entry && !travel) return false;
    if (!travel && p.speed > 0.45) return false;
    const end = !travel && p.car.mesh.door && exitSpot(p.car);
    if (end) return begin(p.car, "out", { end });
    const spot = alight(p.car, walls);
    if (!spot && !travel) return false;
    park(p.car);
    if (spot) p.place(spot.x, spot.z, spot.angle, spot.y);
    else p.place(p.x, p.z, p.angle, p.y);
    return true;
  }
  function step(p, input, dt) {
    p.time += dt;
    const car = p.car;
    drive(car, car.entry ? still : input, walls, dt);
    follow(p, car);
    advance(car, dt);
  }
  function remote(p, id, steer, flags, range) {
    const car = cars[id];
    if (p.car && p.car !== car) park(p.car);
    if (!car || (car.driver && car.driver !== p)) return false;
    if (!car.driver) {
      take(car, p);
      if (flags & 4) begin(car, "in", { remote: true });
    }
    if (flags & 8 && car.entry?.mode !== "out")
      begin(car, "out", { remote: true });
    const now = performance.now();
    const gap = Math.min(0.1, (now - (car.clock ?? now)) / 1000);
    advance(car, gap);
    car.clock = now;
    const changed =
      car.x !== p.x || car.z !== p.z || car.angle !== p.angle || !car.edge;
    const along =
      (p.x - car.x) * Math.sin(p.angle) + (p.z - car.z) * Math.cos(p.angle);
    car.travel += along;
    if (Math.abs(along) > 3) car.velocity = 0;
    else if (gap > 0)
      car.velocity +=
        (clamp(along / gap, -20, 20) - (car.velocity ?? 0)) *
        Math.min(1, gap * 8);
    car.x = p.x;
    car.y = p.y;
    car.z = p.z;
    car.angle = p.angle;
    car.steer = steer * maxSteer;
    car.brake = !!(flags & 1);
    car.reverse = !!(flags & 2);
    if (changed) {
      car.slope = axlePlane(
        p.x,
        p.z,
        p.angle,
        groundY,
        car.wheelbase * 0.5,
        p.y,
      ).slope;
      if (car.edge) walls.remove(car.edge);
      car.edge = parkCollider(walls, car);
    }
    sync(car, range);
    return car.mesh.cabin.visible;
  }
  function parkAt(packet) {
    const [id, x, z, angle, y, age = 0] = packet;
    if (!contacts) {
      waiting.set(id, packet);
      return;
    }
    const car = cars[id];
    if (!car) return;
    park(car, {
      x,
      z,
      angle,
      y,
      slope: axlePlane(x, z, angle, groundY, 1.35, y).slope,
    });
    car.left = Date.now() - age * 1000;
  }
  // Taking a car out of traffic swaps it for a matching parked car that
  // nobody can see. Its bay refills later like any other taken car.
  function hijack(p, target, sight = 220) {
    let pick = null;
    for (const car of cars) {
      if (car.driver || moved.has(car) || car.label !== target.label) continue;
      if (Math.hypot(car.x - p.x, car.z - p.z) < sight) continue;
      pick = car;
      if (car.paint === target.paint) break;
    }
    if (!pick) return null;
    const { x, z, angle } = target;
    const y = groundY(x, z, target.y) + pick.clearance;
    park(pick, {
      x,
      z,
      angle,
      y,
      slope: axlePlane(x, z, angle, groundY, 1.35, y).slope,
    });
    if (enter(p, pick)) return pick;
    park(pick, pick.origin);
    return null;
  }
  // Another player's car can be taken while it is stopped. Their own
  // game puts them out when the server passes the request on.
  function held(p) {
    if (p.board || p.seated || p.speed > 3 || p.action) return;
    let selected,
      distance = Infinity;
    for (const car of active) {
      if (car.driver === p || car.entry || Math.abs(car.velocity ?? 0) > 2)
        continue;
      const d = accessDistance(p, car, walls);
      if (d < distance) {
        selected = car;
        distance = d;
      }
    }
    return selected;
  }
  function snatch(p, car) {
    if (!active.has(car) || car.driver === p) return false;
    park(car);
    return enter(p, car);
  }
  // A car someone drove off goes back to its own bay a while after it was
  // left, once neither place is in view and nothing stands in the bay.
  function restock(p, now = Date.now(), sight = mobile ? 110 : 160) {
    for (const car of moved) {
      if (car.driver || now - car.left < carReturn * 1000) continue;
      const home = car.origin;
      if (
        Math.hypot(car.x - p.x, car.z - p.z) < sight ||
        Math.hypot(home.x - p.x, home.z - p.z) < sight ||
        cars.some(
          (o) => o !== car && Math.hypot(o.x - home.x, o.z - home.z) < 3,
        )
      )
        continue;
      park(car, home);
    }
  }
  function reset(p) {
    if (p.car) leave(p, true);
    waiting.clear();
    for (const car of active) park(car, car.origin);
    for (const car of moved) park(car, car.origin);
    if (!p.indoor) walls.resolve(p, 0.31);
  }
  return {
    cars,
    active,
    *nearby(p, radius) {
      yield* parked.near(p, radius);
      yield* active;
    },
    register,
    finish,
    nearest,
    enter,
    leave,
    step,
    sync,
    remote,
    parkAt,
    restock,
    hijack,
    held,
    snatch,
    reset,
    release(p) {
      if (p.car) park(p.car);
    },
  };
}
