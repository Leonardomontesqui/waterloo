import { groundY } from "./motion.js";

const cell = (x, z) => (Math.floor(x / 48) + 256) * 512 + Math.floor(z / 48);

function wait(call, clock) {
  const { stop, cars } = call;
  const { interval } = cars[0].line;
  const delta = clock - cars[0].phase - stop.arrival;
  const last = Math.floor(delta / interval);
  let best = Infinity;
  for (let i = last - 1; i <= last + 1; i++) {
    const car = cars[((i % cars.length) + cars.length) % cars.length];
    const left = i * interval - delta + car.delay;
    if (left + stop.hold > 2) best = Math.min(left, best);
  }
  return best;
}

function boardingPoint(stop) {
  const s = Math.sin(stop.angle),
    c = Math.cos(stop.angle);
  const x = stop.x - c * 1.95 + s * 4.897;
  const z = stop.z + s * 1.95 + c * 4.897;
  return {
    x,
    z,
    y: groundY(x, z),
    id: "GRT " + stop.id,
    name: stop.name.replace(/ Station \(.+\)$/, " Station"),
    pin: true,
    stop: stop.id,
    sample: stop.sample,
  };
}

export function busGuide() {
  const routes = [],
    cells = new Map();
  function add(line, cars) {
    let route;
    for (let i = 0; i < line.stops.length; i++) {
      const stop = line.stops[i],
        point = boardingPoint(stop);
      if (stop.duration) {
        route = {
          line,
          number: stop.route,
          name: stop.destination,
          points: [],
        };
        if (
          !routes.some(
            (r) => r.number === route.number && r.name === route.name,
          )
        )
          routes.push(route);
      }
      route.points.push(point);
      const next = line.stops[(i + 1) % line.stops.length];
      if (next.duration) route.points.push(boardingPoint(next));
      const key = cell(point.x, point.z);
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push({ point, stop, cars });
    }
  }
  function label(player, clock) {
    if (player.car || player.ion || player.board || player.indoor) return;
    let nearest = 6 ** 2,
      eta = Infinity,
      chosen;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const group = cells.get(cell(player.x + 48 * i, player.z + 48 * j));
        if (!group) continue;
        for (const call of group) {
          const { point, stop } = call;
          const d = (player.x - point.x) ** 2 + (player.z - point.z) ** 2;
          if (d > 36 || d > nearest + 1 || Math.abs(player.y - point.y) > 1.8)
            continue;
          const seconds = wait(call, clock);
          if (d + 1 < nearest || seconds < eta) {
            nearest = d;
            eta = seconds;
            chosen = stop;
          }
        }
      }
    if (!chosen) return;
    const headsign = chosen.route + " to " + chosen.destination;
    if (eta <= -1.45) return "Board " + headsign;
    if (eta <= 1) return headsign + " arriving";
    return headsign + " in " + Math.ceil(eta) + " s";
  }
  return { add, routes, label };
}
