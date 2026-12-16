import { busGuide } from "./bus-guide.js";
import { joinQueue, yieldBuses } from "./bus-yield.js";
import { busLine } from "./bus-line.js";
import { lfs } from "./bus-model.js";
import { busCode } from "./ride-code.js";

const size = 208;
const cell = (x, z) => (x + 128) * 256 + z;
const mod = (x, n) => ((x % n) + n) % n;

// Only the time ranges crossing the nine cells around a player are queried.
// Each active duty keeps its own identity when the destination changes.
export function busService(data, active, make, release, signal) {
  const cells = new Map();
  const guide = busGuide();
  let now = 0;
  for (const [index, row] of data.lines.entries()) {
    const line = busLine(row, data.names);
    const cars = Array.from({ length: line.count }, (_, i) => ({
      ...lfs,
      kind: "bus",
      code: busCode(index, i),
      line,
      phase: line.offset + i * line.interval,
      delay: 0,
      v: 0,
      active: false,
    }));
    guide.add(line, cars);
    let key, span;
    for (let i = 0; i < line.time.length; i++) {
      const next = cell(
        Math.floor(line.x[i] / size),
        Math.floor(line.z[i] / size),
      );
      if (key !== next) {
        key = next;
        span = { from: line.time[i], cars, step: line.interval };
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(span);
      }
      span.to = line.time[i + 1] ?? line.lap;
    }
  }
  const available = [];
  function tick(clock, player, objects) {
    if (clock < now || clock - now > 0.4) {
      for (const bus of active) {
        if (!bus.line) continue;
        bus.delay = 0;
        bus.line.sample(bus, clock);
        if (!bus.stop) signal.enter?.(bus, clock);
        joinQueue(bus, active, clock);
      }
    }
    now = clock;
    const rider = player.bus?.car;
    const focus = rider?.line ? rider : player;
    const cx = Math.floor(focus.x / size),
      cz = Math.floor(focus.z / size);
    for (let x = cx - 1; x <= cx + 1; x++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        const spans = cells.get(cell(x, z));
        if (!spans) continue;
        for (const span of spans) {
          const { cars, from, to, step } = span;
          const t = clock - cars[0].phase;
          const last = Math.floor((t - from) / step);
          for (let i = Math.floor((t - to) / step) + 1; i <= last; i++) {
            const bus = cars[mod(i, cars.length)];
            if (bus.active) continue;
            bus.line.sample(bus, clock);
            if (Math.hypot(bus.x - focus.x, bus.z - focus.z) > size) continue;
            if (!bus.stop) signal.enter?.(bus, clock);
            if (!joinQueue(bus, active, clock)) continue;
            bus.active = true;
            bus.last = clock;
            active.push(bus);
          }
        }
      }
    }
    for (const bus of active) {
      if (!bus.line) continue;
      const elapsed = clock - bus.last;
      bus.last = clock;
      bus.rate = 1;
      bus.step = elapsed > 0 && elapsed <= 0.4 ? elapsed : 0;
      bus.cap = bus.stop ? 0 : signal(bus, clock);
    }
    yieldBuses(active, objects);
    for (const bus of active) {
      if (bus.line && !bus.mesh && bus.v > 0) {
        bus.rate = Math.min(1, bus.cap / bus.v);
      } else if (bus.line && bus.step && bus.nominal > 0.04) {
        bus.rate = Math.min(
          (bus.v + bus.step * 1.35) / bus.nominal,
          bus.cap / bus.nominal,
          1 + Math.min(0.095, bus.delay / 1.6),
        );
      }
    }
    for (let i = active.length - 1; i >= 0; i--) {
      const bus = active[i];
      if (!bus.line) continue;
      bus.delay = Math.max(0, bus.delay + bus.step * (1 - bus.rate));
      bus.line.sample(bus, clock);
      bus.nominal = bus.v;
      bus.brake ||= bus.rate < 0.93;
      bus.v *= bus.rate;
      const margin = bus.delay > 0 ? 40 : 5;
      if (
        bus !== rider &&
        Math.hypot(bus.x - focus.x, bus.z - focus.z) > size + margin
      ) {
        if (bus.mesh) {
          release(bus);
          available.push(bus.mesh);
          bus.mesh = null;
        }
        bus.active = false;
        bus.y = undefined;
        bus.delay = 0;
        active.splice(i, 1);
        continue;
      }
      if (!bus.mesh) bus.mesh = available.pop() ?? make();
      if (
        bus.mesh.route !== bus.route ||
        bus.mesh.destination !== bus.destination
      ) {
        bus.mesh.setRoute(bus.route, bus.destination);
        bus.mesh.route = bus.route;
        bus.mesh.destination = bus.destination;
      }
    }
  }
  tick.routes = guide.routes;
  tick.label = (player) => guide.label(player, now);
  return tick;
}
