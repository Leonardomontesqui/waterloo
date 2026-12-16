import { queueUptownBus, uptownBusSpeed } from "./bus-uptown.js";
import { northRoadSignal } from "./ion-north-signals.js";
import { tutteCrossing } from "./east-grade.js";
import { university } from "./university-rail.js";
import { crossingTimes } from "./track-gates.js";
import { gateTime, northArrival } from "./ion.js";

function crossing(site, lines, span) {
  const [x, z, yaw] = site;
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  const south = crossingTimes(site, lines[0]);
  const north = crossingTimes(site, lines[1])
    .reverse()
    .map((t) => -t);
  function closed(time, [first, last]) {
    const middle = (first + last) / 2;
    const t = middle + gateTime(time - middle);
    return t >= first - 11.5 && t < last + 6.1;
  }
  return (bus, clock, dx, dz) => {
    const a = bus.x - x,
      b = bus.z - z;
    if (Math.abs(a) > 85 || Math.abs(b) > 58) return Infinity;
    const speed = dx * c - dz * s;
    if (Math.abs(speed) < 0.65) return Infinity;
    const gap = (-(a * c - b * s) - Math.sign(speed) * span) / speed - 6.1;
    if (
      gap < -0.25 ||
      gap > 68 ||
      Math.abs((a + gap * dx) * s + (b + gap * dz) * c) > site[3] / 2 + 3
    )
      return Infinity;
    if (!closed(clock, south) && !closed(clock - northArrival, north))
      return Infinity;
    return gap;
  };
}

export function busSignals(track) {
  const station = crossing(tutteCrossing, track.lines, 10.8);
  const avenue = crossing(university, track.lines, 10);
  const bar = {};
  const signal = (bus, clock) => {
    const dx = Math.sin(bus.angle),
      dz = Math.cos(bus.angle);
    let gap = Math.min(station(bus, clock, dx, dz), avenue(bus, clock, dx, dz));
    const aspect = northRoadSignal(
      clock,
      track.trips,
      bus.x + dx * 6.1,
      bus.z + dz * 6.1,
      dx,
      dz,
      bar,
    );
    if (
      aspect === "red" ||
      (aspect === "amber" && bar.distance > (bus.v * bus.v) / 5.6)
    )
      gap = Math.min(gap, bar.distance - 1.1);
    return Math.min(
      Math.sqrt(Math.max(0, 3.4 * gap)),
      uptownBusSpeed(bus, clock, track.trips),
    );
  };
  signal.enter = (bus, clock) => queueUptownBus(bus, clock, track.trips);
  return signal;
}
