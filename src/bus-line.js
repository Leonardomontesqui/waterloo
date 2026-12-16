const cruise = 13.2,
  acceleration = 1.1,
  braking = 1.55;
const mod = (x, n) => x - n * Math.floor(x / n);
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// Bake a centripetal Catmull-Rom path into short chords once. Every stop is
// a knot so the stationary bus retains the exact door clearance at the kerb.
function path(points, stops) {
  const knots = [];
  let stop = 0;
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i] / 100,
      z = points[i + 1] / 100;
    const dx = points[(i + 2) % points.length] / 100 - x;
    const dz = points[(i + 3) % points.length] / 100 - z;
    // Limit the influence of a bend on the following straightaway.
    const pieces = Math.ceil(Math.hypot(dx, dz) / 24);
    for (let j = 0; j < pieces; j++) {
      const here = !j && i === 2 * stops[stop]?.index ? stops[stop++] : null;
      knots.push({ x: x + (dx * j) / pieces, z: z + (dz * j) / pieces, here });
    }
  }
  const n = knots.length;
  let size = 0;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function tangent(a, b, c, u, v) {
    return (b - a) / u - (c - a) / (u + v) + (c - b) / v;
  }
  for (let i = 0; i < n; i++) {
    const a = knots[(i + n - 1) % n],
      b = knots[i],
      c = knots[(i + 1) % n];
    const u = Math.sqrt(distance(a, b)),
      v = Math.sqrt(distance(b, c));
    b.tx = tangent(a.x, b.x, c.x, u, v);
    b.tz = tangent(a.z, b.z, c.z, u, v);
    b.t = v;
    b.count = Math.ceil((v * v) / 3);
    size += b.count;
  }
  const xs = new Float64Array(size),
    zs = new Float64Array(size);
  const angles = new Float32Array(size);
  let index = 0;
  for (let i = 0; i < n; i++) {
    const a = knots[i],
      b = knots[(i + 1) % n],
      count = a.count;
    if (a.here) a.here.sample = index;
    for (let j = 0; j < count; j++) {
      const t = j / count,
        k = t * t * (3 - 2 * t),
        u = t * (1 - t) ** 2 * a.t,
        v = t * t * (t - 1) * a.t;
      const x = a.x + (b.x - a.x) * k + u * a.tx + v * b.tx;
      const z = a.z + (b.z - a.z) * k + u * a.tz + v * b.tz;
      const w = 6 * t * (1 - t),
        g = (1 - t) * (1 - 3 * t) * a.t,
        h = t * (3 * t - 2) * a.t;
      const angle = Math.atan2(
        (b.x - a.x) * w + g * a.tx + h * b.tx,
        (b.z - a.z) * w + g * a.tz + h * b.tz,
      );
      xs[index] = x;
      zs[index] = z;
      angles[index++] = angle;
    }
  }
  return { x: xs, z: zs, angle: angles };
}

export function busLine({ points, calls, interval, offset }, names) {
  const stops = [];
  let route, destination;
  for (const [index, id, number, to, duration] of calls) {
    if (number) {
      route = number;
      destination = to;
    }
    stops.push({
      index,
      id,
      route,
      destination,
      name: names[id],
      duration,
      hold: number ? 19 : 13,
    });
  }
  const { x, z, angle } = path(points, stops);
  const n = x.length;
  const arc = new Float64Array(n + 1);
  const time = new Float64Array(n);
  const turn = new Float32Array(n);
  const steer = new Float32Array(n);
  const speed = new Float32Array(n);
  const accel = new Float32Array(n);
  const service = new Uint16Array(n);
  const curvature = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ds = Math.hypot(x[j] - x[i], z[j] - z[i]);
    arc[i + 1] = arc[i] + ds;
    const a = angle[j] - angle[i];
    turn[i] = Math.atan2(Math.sin(a), Math.cos(a));
    curvature[i] = turn[i] / ds;
  }
  let current = 0;
  for (let i = 0; i < n; i++) {
    const before = curvature[(i + n - 1) % n],
      after = curvature[(i + 1) % n];
    steer[i] = Math.atan((6.1976 * (before + 2 * curvature[i] + after)) / 4);
    const bend = Math.max(0.001, Math.abs(curvature[i]), Math.abs(before));
    if (stops[current]?.sample === i) current++;
    else speed[i] = Math.min(cruise, Math.max(2.65, Math.sqrt(1.45 / bend)));
    service[i] = current - 1;
  }
  // The first knot is a terminal, so one backward and one forward pass
  // enforce the braking and acceleration limits around the full loop.
  for (let i = n - 1; i > 0; i--)
    speed[i] = Math.min(
      speed[i],
      Math.sqrt(speed[(i + 1) % n] ** 2 + 2 * braking * (arc[i + 1] - arc[i])),
    );
  for (let i = 1; i < n; i++)
    speed[i] = Math.min(
      speed[i],
      Math.sqrt(speed[i - 1] ** 2 + 2 * acceleration * (arc[i] - arc[i - 1])),
    );
  let lap = 0;
  for (let i = 0; i < n; i++) {
    const stop = stops[service[i]];
    time[i] = lap;
    if (stop.sample === i) lap += stop.hold;
    const v = speed[(i + 1) % n];
    const span = (2 * (arc[i + 1] - arc[i])) / (speed[i] + v);
    accel[i] = (v - speed[i]) / span;
    lap += span;
  }
  // The vehicle changes destination at rest. Match the running times
  // between terminals while preserving each door position at the kerb.
  const legs = stops.filter((s) => s.duration);
  let clock = 0;
  for (let i = 0; i < legs.length; i++) {
    const start = legs[i],
      end = legs[i + 1];
    const origin = time[start.sample];
    const rate = ((end ? time[end.sample] : lap) - origin) / start.duration;
    for (let j = start.sample; j < (end?.sample ?? n); j++) {
      time[j] = clock + (time[j] - origin) / rate;
      speed[j] *= rate;
      accel[j] *= rate * rate;
      const stop = stops[service[j]];
      if (stop.sample === j) {
        stop.hold /= rate;
        stop.arrival = time[j];
        stop.x = x[j];
        stop.z = z[j];
        stop.angle = angle[j];
      }
    }
    clock += start.duration;
  }
  lap = clock;
  const count = lap / interval;

  function at(t) {
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1;
      if (time[mid] > t) hi = mid;
      else lo = mid;
    }
    return lo;
  }

  function sample(car, clock) {
    const t = mod(clock - car.phase - car.delay, lap);
    const i = at(t),
      j = (i + 1) % n;
    const last = stops[service[i]];
    const leave = time[i] + (last.sample === i ? last.hold : 0);
    const elapsed = Math.max(0, t - leave);
    const ds = elapsed * (speed[i] + 0.5 * accel[i] * elapsed);
    const f = ds / (arc[i + 1] - arc[i]);
    car.index = i;
    car.x = x[i] + f * (x[j] - x[i]);
    car.z = z[i] + f * (z[j] - z[i]);
    car.angle = angle[i] + f * turn[i];
    car.steer = steer[i] + f * (steer[j] - steer[i]);
    car.v = speed[i] + accel[i] * elapsed;
    car.brake = accel[i] < -0.28 || t < leave;
    car.travel = arc[i] + ds;
    car.stop = t < leave ? last : null;
    car.next = stops[(service[i] + 1) % stops.length];
    car.served = !car.stop;
    car.hold = car.stop?.hold ?? 0;
    car.dwell = car.stop ? t - time[i] : 0;
    car.open = car.stop
      ? ease(Math.min(car.dwell - 0.35, car.hold - car.dwell - 0.45) / 1.08)
      : 0;
    car.route = last.route;
    car.destination = last.destination;
  }
  return {
    x,
    z,
    angle,
    arc,
    time,
    stops,
    lap,
    length: arc[n],
    interval,
    count,
    offset,
    sample,
  };
}
