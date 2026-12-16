import { trafficPlan } from "../src/traffic.js";

const plan = trafficPlan({ cars: 0, buses: 1 });
const start = [280.394, -142.12],
  end = [275.34, -240];
const {
  road,
  stops,
  vehicles: [bus],
} = plan;
const from = road.locate(...start).s,
  to = road.locate(...end).s + road.length;
const samples = [...stops];
for (let u = from + 6; u < to - 3; u += 6) {
  if (stops.every((stop) => Math.abs(stop.u - u) > 2)) samples.push({ u });
}
const rows = samples
  .sort((a, b) => a.u - b.u)
  .map(({ u, id }) => {
    bus.u = u % road.length;
    const { x, z } = plan.pose(bus);
    return id ? [x, z, id] : [x, z];
  });
process.stdout.write(JSON.stringify([start, ...rows, end]));
