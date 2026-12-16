import { tibbits } from "./tibbits-campus-plan.js";

const { point, local } = tibbits;
const steel = 0x454a50;

function seating(m) {
  function arc(radius, start, end, count) {
    return Array.from({ length: count + 1 }, (_, i) => {
      const angle = start + (end - start) * i / count;
      return local(2261.7 + radius * Math.cos(angle), 111.95 + radius * Math.sin(angle));
    });
  }
  function riser(radius, depth, bottom, top, start, end, count, finish) {
    const inside = arc(radius, start, end, count);
    const outside = arc(radius + depth, start, end, count);
    m.cap(inside.concat([...outside].reverse()), top, finish);
    for (let j = 0; j < count; j++) {
      const f = m.face(inside[j], inside[j + 1]);
      f.panel(0, f.length, bottom, top, "retaining");
      const g = m.face(outside[j + 1], outside[j]);
      g.panel(0, g.length, bottom, top, "retaining");
      g.stop(0, g.length, -depth / 2, depth / 2, bottom, top);
    }
    for (const f of [m.face(outside[0], inside[0]), m.face(inside.at(-1), outside.at(-1))])
      f.panel(0, f.length, bottom, top, "slab");
  }
  riser(8.95, 1.84, 0, 0.39, 0.98, 2.83, 13, "slab");
  riser(9.84, 0.95, 0.39, 0.76, 0.98, 2.83, 13, "paving");
  for (const angle of [1.11, 2.91, 4.34, 5.95])
    riser(2.19, 0.48, 0, 0.48, angle - 0.4, angle + 0.4, 3, "limestone");
}

function light(m, x, z) {
  const [u, v] = local(x, z);
  m.post(u, v, 0.21, -0.06, 0.64, "slab", 6);
  m.post(u, v, 0.085, 0.64, 8.43, steel, 6);
  m.collision([x - 0.005, z], [x + 0.005, z], 0.21, -0.1, 8.43);
  m.shell(u - 0.12, v - 0.97, u + 0.12, v + 0.97, 8.22, 8.34, steel, steel);
  for (const d of [-0.87, 0.87]) {
    const f = m.side(u - 0.3, v + d, u + 0.3, v + d);
    f.box(0, 0.6, 8.14, 8.39, -0.22, 0.22, steel, 0xb7b7ad, true);
  }
}

function cycleStand(m, x) {
  const [u, v] = local(x, 135.01);
  const bends = [[-0.42, 0], [-0.42, 0.67], [-0.31, 0.8], [0.31, 0.8], [0.42, 0.67], [0.42, 0]];
  for (let i = 1; i < bends.length; i++) {
    const [a, h] = bends[i - 1], [b, y] = bends[i];
    m.beam([u, h, v + a], [u, y, v + b], 0.032, "steel");
  }
  m.collision(point(u, v - 0.42), point(u, v + 0.42), 0.045, -0.1, 0.82);
}

export function tibbitsCourts(m, trim) {
  seating(m);
  for (const [x, z] of [[2376.72, 98.89], [2404.49, 98.95], [2127.33, 102.47],
    [2123.4, 82.42], [2140.22, 77.77], [2153.42, 121.23]]) light(m, x, z);
  for (let i = 0; i < 14; i++) cycleStand(trim, 2371.52 + i * 0.99);
}
