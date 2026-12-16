import { Vector3 } from "three";
import { clamp, damp, delta } from "./motion.js";
import { ionLengths } from "./ion-model.js";
import { highwayLevel, highwayPoint } from "./king-highway.js";
import { bridgeLevel } from "./university-bridge.js";
import { skyY } from "./skywalk-floor.js";
import { weberDeck, weberPoint } from "./weber-bridge.js";

// Leave enough distance to line up with the road or tracks before the
// vehicle goes under a low span, even with a long side view in portrait.
function approach(point, allowance) {
  const [x, z] = point([0, 0]);
  const [u, v] = point([0, 1]);
  const dx = u - x,
    dz = v - z;
  return (a, b) => {
    const along = (a - x) * dz - (b - z) * dx;
    if (Math.abs(along) > 85) return Infinity;
    return Math.abs((a - x) * dx + (b - z) * dz) - allowance;
  };
}
const weberApproach = approach(weberPoint, 51);
const highwayApproach = approach(highwayPoint, 48);

function approachGap({ x, z }, bus) {
  if (z < -1400) return bus ? highwayApproach(x, z) : weberApproach(x, z);
  if (x < 210 || x > 480 || z < -110 || z > 406) return Infinity;
  return bus
    ? Math.hypot(x - 376, z - 260) - 29
    : Math.hypot(x - 340, z - 22) - 57;
}

function ceiling(origin, sin, cos, reach) {
  const { x, y, z } = origin;
  let deck;
  if (z < -1820 && x > 965 && x < 1515) deck = weberDeck;
  else if (z < -1400 && x > 1900 && x < 2530) deck = highwayLevel;
  else if (z > -105 && z < 390 && x > 185 && x < 510)
    deck = z > 135 ? bridgeLevel : skyY;
  else return Infinity;
  let maximum = Infinity;
  for (let d = -14; d < reach + 14; d += 0.5) {
    const level = deck(x + sin * d, z + cos * d, 10);
    if (level > y + 1.6) {
      const gap = Math.max(0, -d, d - reach);
      maximum = Math.min(maximum, level - y - 1.4 + 0.031 * gap * gap);
    }
  }
  return maximum;
}

// Small posts can pass through the line of sight without pulling the
// camera forward. Keep the eye itself clear of them.
function clearReach(walls, origin, sin, cos, span, rise) {
  for (let d = 0.5; d < span + 0.5; d += 0.7) {
    const x = origin.x + sin * d,
      z = origin.z + cos * d;
    const y = origin.y + (rise * d) / span;
    for (const wall of walls.near(x, z)) {
      if (
        !wall.high ||
        wall.water ||
        wall.vehicle ||
        y < wall.lowY ||
        y > wall.highY
      )
        continue;
      const length = wall.dx * wall.dx + wall.dz * wall.dz;
      if (length < 0.0001 && wall.r < 0.8) continue;
      const u = x - wall.x,
        v = z - wall.z;
      const t = clamp((u * wall.dx + v * wall.dz) / (length || 1), 0, 1);
      if (
        (u - t * wall.dx) ** 2 + (v - t * wall.dz) ** 2 <
        (wall.r + 0.42) ** 2
      )
        return Math.max(0.1, d - 0.67);
    }
  }
  return span;
}

export function transitView() {
  const focus = new Vector3();
  const bounds = Array.from(
    { length: 8 * ionLengths.length },
    () => new Vector3(),
  );
  const eye = { x: 0, y: 0, z: 0, overCars: true };
  const aim = new Vector3(),
    offset = new Vector3();
  let ride, yaw, pitch, zoom, distance, lift, last, reach, steering;

  function toggle(p) {
    const aboard = p.bus || p.ion;
    ride = ride === aboard ? null : aboard;
    yaw = distance = lift = reach = undefined;
    steering = false;
    zoom = 1;
    last = -Infinity;
  }

  function orbit(dx, dy, now) {
    if (yaw === undefined) return false;
    yaw += dx;
    pitch = clamp(pitch + dy, 0.085, 1.12);
    last = now;
    return true;
  }

  function scroll(dy) {
    if (!ride) return false;
    zoom = clamp(zoom + dy * 0.0018, 0.84, 1.8);
    return true;
  }

  function range(n, sin, cos, up, horizontal, vertical) {
    const flat = Math.sqrt(1 - up * up);
    let fit = 0;
    for (let j = 0; j < n; j++) {
      const corner = bounds[j];
      const along = sin * corner.x + cos * corner.z;
      const across = cos * corner.x - sin * corner.z;
      const high = flat * corner.y - up * along;
      const depth = flat * along + up * corner.y;
      fit = Math.max(
        fit,
        depth +
          Math.max(Math.abs(across) / horizontal, Math.abs(high) / vertical),
      );
    }
    return fit;
  }

  function steer(walls, dt, bus, count, horizontal, vertical) {
    const old = Math.atan2(offset.x, offset.z);
    const elevation = Math.atan2(offset.y, Math.hypot(offset.x, offset.z));
    const target = Math.atan2(aim.x, aim.z);
    const tilt = Math.atan2(aim.y, Math.hypot(aim.x, aim.z));
    const length = offset.length();
    const step = Math.max(0.002, dt * (bus ? 1.62 : 1.4));
    const angle = old + clamp(delta(old, target), -step, step);
    const pitch = elevation + clamp(tilt - elevation, -step, step);
    const radius = clamp(
      aim.length(),
      (1 - step) * length,
      (1 + step) * length,
    );
    let best = Infinity;

    // Shorten the arm only as far as the body still fits. A view on the
    // far side of a wall can be clear at both ends and blocked in between.
    function tryView(a, incline) {
      const v = clamp(incline, 0.006, 1.567);
      const sin = Math.sin(a),
        cos = Math.cos(a);
      const up = Math.sin(v),
        flat = Math.cos(v);
      const fit = 0.923 * range(count, sin, cos, up, horizontal, vertical);
      let distance = Math.max(radius, fit);
      const span = distance * flat;
      const clear = clearReach(walls, focus, sin, cos, span, distance * up);
      if (clear < span) {
        distance = clear / flat;
        if (distance < fit) return;
      }
      const cost =
        (v - pitch) ** 2 +
        ((a - angle) * Math.max(0.33, flat)) ** 2 +
        ((distance - radius) / length) ** 2;
      if (cost >= best) return;
      eye.x = focus.x + distance * flat * sin;
      eye.y = focus.y + distance * up;
      eye.z = focus.z + distance * flat * cos;
      const roof =
        weberDeck(eye.x, eye.z) ??
        highwayLevel(eye.x, eye.z, 10) ??
        bridgeLevel(eye.x, eye.z, 10) ??
        skyY(eye.x, eye.z, 10);
      if (roof > focus.y + 1.6 && eye.y > roof - 1.38) return;
      if (walls.resolve(eye, 0.25, true)) return;
      best = cost;
      aim.copy(eye).sub(focus);
    }
    tryView(angle, pitch);
    if (best <= step * step * 0.6) return;
    tryView(old, elevation);
    tryView(old, pitch);
    tryView(angle, elevation);
    for (let d = step * 0.6; d < 1.8 && d * d < best * 4; d *= 1.8) {
      for (const side of [-d, d]) {
        tryView(angle + side, pitch);
        tryView(angle, pitch + side);
        tryView(angle + side, pitch + d);
      }
    }
  }

  // Keep the boom inside the street when widening the view. A distant
  // eye can swing to the other side of a block to avoid a single corner.
  function fieldOfView(base) {
    if (zoom <= 1) return base;
    return (360 / Math.PI) * Math.atan(Math.tan((base * Math.PI) / 360) * zoom);
  }

  function update(p, camera, walls, dt, now, dragging, base = camera.fov) {
    if (!ride) return false;
    if (ride !== (p.bus || p.ion)) {
      ride = null;
      yaw = undefined;
      return false;
    }
    const bus = p.bus?.car;
    const cars = p.ion?.trip.model.cars;
    let heading;
    if (bus) {
      focus.copy(bus.mesh.root.position);
      focus.y += 1.7;
      heading = bus.angle;
    } else {
      const a = cars[0].position,
        b = cars[4].position;
      heading = Math.atan2(a.x - b.x, a.z - b.z);
      if (p.ion.trip.direction < 0) heading += Math.PI;
      focus.set(0, 0, 0);
      for (const car of cars) focus.add(car.position);
      focus.divideScalar(cars.length);
      focus.y += 1.95;
    }

    const manual = dragging || now - last <= 2400;
    const gap =
      steering || manual ? Math.max(0, approachGap(focus, bus)) : Infinity;
    const follow = !manual && gap >= 36;
    if (distance !== undefined && !follow) steering = true;
    const pan = 1.45 * dt;
    const rear = heading + Math.PI;
    // Use both halves of the cab change to turn. A narrow screen needs
    // more clearance over the buildings when all five cars are broadside.
    const swing = (p.ion?.trip.cabTurn || 0) * Math.PI;
    const behind = rear + (bus ? 0.32 : 0.25) - swing;
    let elevation = bus ? 0.33 : 0.245;
    if (swing && follow) {
      const arc = Math.sin(Math.min(Math.abs(swing) * 1.65, Math.PI / 2));
      const rise = p.ion.trip.stop === "conestoga" ? 0.15 : 1.1;
      elevation += arc * clamp(2.6 - camera.aspect * 1.33, 0, rise);
    }
    if (yaw === undefined || (follow && p.ion?.trip.fade === 1)) {
      yaw = behind;
      pitch = elevation;
    } else if (follow) {
      const turn = delta(yaw, behind);
      yaw += clamp(turn * (1 - Math.exp(-6 * dt)), -pan, pan);
      pitch = damp(pitch, elevation, 4, dt);
    }

    let n = 0;
    // Project each section separately. The cabs swing out on the King bend.
    for (let i = 0; i < (bus ? 1 : cars.length); i++) {
      const body = bus ? bus.mesh.root : cars[i];
      const end = (bus ? bus.length : ionLengths[i]) / 2;
      const side = bus ? bus.width / 2 : 1.335;
      const roof = bus?.height ?? 3.86;
      for (let j = 0; j < 8; j++) {
        const corner = bounds[n++];
        corner.set(j & 1 ? side : -side, j & 2 ? roof : 0, j & 4 ? end : -end);
        corner.applyQuaternion(body.quaternion).add(body.position).sub(focus);
      }
    }

    const vertical =
      Math.tan((Math.min(camera.fov, base) * Math.PI) / 360) * 0.775;
    const horizontal = vertical * camera.aspect;
    let tilt = pitch;
    if (gap < 66) {
      const limit = (bus ? 0.15 : 0.11) + gap * 0.029;
      const axis = Math.abs(delta(rear, yaw)) > Math.PI / 2 ? heading : rear;
      yaw = axis + clamp(delta(axis, yaw), -limit, limit);
      tilt = Math.min(pitch, 0.112 + gap * 0.022);
    }
    const up = Math.sin(tilt);
    const axial =
      !follow && Math.abs(delta(yaw, rear)) > Math.PI / 2 ? heading : rear;
    const correction = delta(yaw, axial);
    // On an inside corner the line straight behind can hit the same wall.
    // Check both sides of the requested view before bringing the eye in.
    const turn = Math.abs(correction);
    const direction = Math.sign(correction) || 1;
    const outside = follow ? Math.min(pan + 0.035, Math.PI / 2 - turn) : 0;
    let step = 0,
      side = direction;
    for (;;) {
      const angle = yaw + side * step;
      const sin = Math.sin(angle),
        cos = Math.cos(angle);
      const fit = range(n, sin, cos, up, horizontal, vertical);
      const wanted = Math.max(fit, bus ? 14.2 : 27.4) * Math.min(1, zoom);
      const radius = Math.max(fit, damp(distance ?? wanted, wanted, 6, dt));
      const limit = ceiling(focus, sin, cos, radius);
      const target = Math.min(up * radius, limit);
      const rise = follow && lift < target ? damp(lift, target, 5, dt) : target;
      const span = Math.sqrt(radius * radius - rise * rise);
      let clear = clearReach(walls, focus, sin, cos, span, rise);
      // Under a low deck, look along the vehicle instead of lifting
      // through the road. In open streets only steer the automatic view.
      const constrained = limit < 0.7 * radius;
      const sweep = constrained || !follow ? turn : turn + 0.14;
      eye.x = focus.x + sin * span;
      eye.y = focus.y + rise;
      eye.z = focus.z + cos * span;
      const close = follow && walls.resolve(eye, 0.65, true);
      if (
        (clear < span - 0.14 || close) &&
        step < sweep &&
        (constrained || follow)
      ) {
        if (
          (!constrained || close) &&
          step > 0 &&
          step < outside &&
          side === direction
        ) {
          side = -direction;
        } else {
          step = Math.min(sweep, step + (step < 0.06 ? 0.004 : 0.02));
          side = direction;
        }
        continue;
      }
      distance = radius;
      yaw = angle;
      clear = Math.min(clear, damp(reach ?? clear, clear, 8, dt));
      reach = clear;
      let height = rise;
      if (clear < span * (follow ? 0.8 : 0.96) && limit > rise) {
        for (let i = 0; i < 5; i++) {
          const d = Math.hypot(clear, height);
          const min = range(n, sin, cos, height / d, horizontal, vertical);
          if (d >= min) break;
          height = Math.sqrt(min * min - clear * clear);
        }
      }
      lift = Math.min(
        limit,
        Math.max(height, damp(lift ?? height, height, 5, dt)),
      );
      if (!follow || close || clear !== span || lift !== rise) {
        eye.y = focus.y + lift;
        do {
          eye.x = focus.x + sin * clear;
          eye.z = focus.z + cos * clear;
          clear -= 0.32;
        } while (clear > 0.1 && walls.resolve(eye, 0.25, true));
      }
      aim.copy(eye).sub(focus);
      break;
    }

    if (steering && follow) {
      const aligned = now - last > 7700 && Math.abs(delta(yaw, behind)) < 0.05;
      if (
        p.ion?.trip.fade === 1 ||
        (aligned &&
          aim.distanceToSquared(offset) < (dt * aim.length() * 1.6) ** 2)
      )
        steering = false;
    }
    if (steering) {
      steer(walls, dt, bus, n, horizontal, vertical);
      if (!follow) {
        const actual = Math.atan2(aim.x, aim.z);
        yaw = actual + clamp(delta(actual, yaw), -0.42, 0.42);
      }
    }
    offset.copy(aim);
    camera.position.copy(focus).add(offset);
    camera.lookAt(focus);
    return true;
  }

  return {
    toggle,
    update,
    fieldOfView,
    orbit,
    scroll,
    get yaw() {
      return steering && ride && yaw !== undefined
        ? Math.atan2(offset.x, offset.z)
        : yaw;
    },
    get active() {
      return !!ride;
    },
  };
}
