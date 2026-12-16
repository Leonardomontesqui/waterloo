// Use the upcoming curve, including both overhangs. A tangent projected
// straight through a turn can strand the bus opposite an unobstructed lane.
function preview(bus) {
  const { x, z, angle, arc, length } = bus.line;
  const poses = (bus.poses ??= []);
  const distance = (bus.distances ??= []);
  // Give an express bus catching up to a queue its full braking distance.
  bus.reach = Math.max(56, 6 + (bus.v * bus.v) / 3.6);
  let n = 1;
  poses[0] = bus;
  distance[0] = 0;
  bus.dx = Math.sin(bus.angle);
  bus.dz = Math.cos(bus.angle);
  let i = bus.index;
  for (let j = 1; j < x.length; j++) {
    if (++i === x.length) i = 0;
    const d = arc[i] - bus.travel;
    const gap = d >= 0 ? d : d + length;
    if (gap > bus.reach) break;
    const p = (poses[n] ??= {});
    if (p.index !== i) {
      p.index = i;
      p.x = x[i];
      p.z = z[i];
      p.dx = Math.sin(angle[i]);
      p.dz = Math.cos(angle[i]);
    }
    distance[n++] = gap;
  }
  bus.n = n;
}

function brake(bus, gap, lead = 0) {
  const speed = Math.sqrt(Math.max(0, 3.6 * (gap - 2.7) + lead * lead));
  bus.cap = Math.min(bus.cap, speed);
}

function obstacles(bus, objects) {
  for (const p of objects) {
    const x = p.x - bus.x,
      z = p.z - bus.z;
    if (x * x + z * z > (bus.reach + 10) ** 2) continue;
    if (p.y != null && Math.abs(p.y - bus.y) > 2.1) continue;
    for (let i = 0; i < bus.n; i++) {
      const q = bus.poses[i];
      const dx = p.x - q.x,
        dz = p.z - q.z;
      const ahead = q.dx * dx + q.dz * dz;
      if (
        ahead < 2 ||
        ahead > 6.2 + p.r ||
        Math.abs(dx * q.dz - dz * q.dx) >= 1.34 + p.r
      )
        continue;
      brake(
        bus,
        bus.distances[i],
        Math.max(0, (p.vx || 0) * q.dx + (p.vz || 0) * q.dz),
      );
      break;
    }
  }
}

function overlap(x, z, ax, az, bx, bz, half) {
  const c = Math.abs(ax * bx + az * bz);
  const s = Math.abs(ax * bz - az * bx);
  const side = 1.33 * (1 + c) + half * s;
  if (Math.abs(x * az - z * ax) > side || Math.abs(x * bz - z * bx) > side)
    return false;
  const front = half * (1 + c) + 1.33 * s;
  return (
    Math.abs(x * ax + z * az) <= front && Math.abs(x * bx + z * bz) <= front
  );
}

// A timetable can put a newly visible bus inside a queue. Follow its own
// path back to the first free space before showing it or opening its doors.
export function joinQueue(bus, active, clock) {
  for (let back = 0; back < 56; back += 2) {
    let occupied = false;
    for (const other of active) {
      if (other === bus) break;
      if (!other.line) continue;
      const x = bus.x - other.x,
        z = bus.z - other.z;
      if (x * x + z * z > 225) continue;
      if (
        overlap(
          x, z,
          Math.sin(bus.angle), Math.cos(bus.angle),
          Math.sin(other.angle), Math.cos(other.angle),
          7.2,
        )
      ) {
        occupied = true;
        break;
      }
    }
    if (!occupied) return true;
    bus.delay += bus.dwell + 2 / Math.max(1, bus.v);
    bus.line.sample(bus, clock);
  }
  bus.delay = 0;
  return false;
}

function conflict(a, b) {
  const dx = a.x - b.x,
    dz = a.z - b.z;
  if (dx * dx + dz * dz > (Math.max(a.reach, b.reach) + 26) ** 2) return;
  if (!a.n || !b.n || (a.stop && b.stop)) return;
  let da = Infinity,
    db = Infinity;
  for (let i = 0; i < a.n; i++) {
    const p = a.poses[i];
    for (let j = 0; j < b.n && b.distances[j] < db; j++) {
      const q = b.poses[j];
      const x = p.x - q.x,
        z = p.z - q.z;
      if (x * x + z * z > 161) continue;
      if (!overlap(x, z, p.dx, p.dz, q.dx, q.dz, 6.17)) continue;
      if (da === Infinity) da = a.distances[i];
      db = b.distances[j];
      break;
    }
    if (db === 0) break;
  }
  if (da === Infinity) return;
  // The vehicle already occupying the shared strip clears it first.
  // Otherwise yield to the earlier arrival, even on simultaneous approaches.
  // A crossing bus can swing its rear into the gap while moving away.
  const forward = a.dx * b.dx + a.dz * b.dz;
  const across = Math.abs(a.dx * b.dz - a.dz * b.dx);
  // A bus passing in the next lane can still turn across the exit of a bay.
  // Match its speed only once the queue is following the same lane.
  const following =
    Math.abs(dx * a.dz - dz * a.dx) < 2.6 &&
    Math.abs(dx * b.dz - dz * b.dx) < 2.6;
  const alignment = following ? Math.max(0, forward - across) : 0;
  // Allow half a 3 m preview interval for a crossing between samples.
  const margin = 1.5 * across;
  const arrival = (bus, d) =>
    d === 0 ? 0 : bus.cap === 0 ? Infinity : d / Math.max(3, bus.v);
  if (da === 0 && db === 0) {
    if (dx * a.dx + dz * a.dz > 0) brake(b, 0);
    else brake(a, 0);
  } else if (arrival(a, da) <= arrival(b, db)) {
    brake(b, db - margin, da ? 0 : a.v * alignment);
  } else {
    brake(a, da - margin, db ? 0 : b.v * alignment);
  }
}

export function yieldBuses(active, objects) {
  for (const bus of active) {
    if (!bus.line) continue;
    preview(bus);
    if (!bus.stop) obstacles(bus, objects);
  }
  for (let i = 0; i < active.length; i++) {
    const a = active[i];
    if (!a.line) continue;
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j];
      if (b.line) conflict(a, b);
    }
  }
}
