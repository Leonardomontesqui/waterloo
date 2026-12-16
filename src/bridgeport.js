import { outlets } from "./directory.js";
import { floorWalls } from "./plan.js";
import { bridgeport, centre, pads, cartReturns, lotLights, plazaSign, nursery } from "./bridgeport-lot.js";
import { marketFloor, marketFurniture, markets } from "./bridgeport-floor.js";

export function bridgeportPlaza(walls, actions) {
  const { add, rect } = floorWalls(walls, bridgeport);
  function loop(ring, gaps = []) {
    ring.forEach((a, i) => {
      if (!gaps.includes(i)) add(a, ring[(i + 1) % ring.length], 0.038, true);
    });
  }
  loop(centre, [4, 13]);
  for (const ring of pads) loop(ring);
  for (const [u, v] of cartReturns) rect(u, v, 8.73, 2.18);
  for (const [u, v] of lotLights) rect(u, v, 0.47, 0.47);
  rect(...plazaSign, 4.56, 0.72);
  for (const [u, width] of nursery) {
    const front = markets[1].frame.point;
    add(front(u - width / 2, 0.78), front(u + width / 2, 0.78), 0.42, false);
  }
  for (const side of [-1, 1]) {
    const u = 59 + side * 9.215;
    rect(u, 1.34, 3.3, 4.14);
    for (const n of [0.255, -0.345]) rect(u + side * n, 3.707, 0.16, 0.16, false);
    const front = markets[1].frame.point;
    add(front(7.06 * side, 0.55), front(12.71 * side, 0.55), 0.36, true);
  }
  for (const [u, width] of [[1.2, 47.12], [69.68, 25.68]]) {
    const count = Math.ceil(width / 6.12);
    for (let i = 0; i < count; i++)
      rect(u + 0.495 + (i * (width - 0.79)) / count, 1.503, 0.49, 0.52);
  }
  for (const { plan, frame, door } of markets) {
    loop(plan, [0]);
    for (const side of [-1, 1]) {
      const end = plan[side === 1 ? 1 : 0];
      const jamb = (door.width / 2) * side;
      add(end, frame.point(jamb, -0.06), 0.045, true);
      add(frame.point(2.95 * side, -door.vestibule), frame.point(jamb, -door.vestibule), 0.046, true);
      add(frame.point(2.95 * side, -0.06), frame.point(2.95 * side, -door.vestibule), 0.036, true);
    }
  }
  marketFurniture((building, kind, i, u, v, w, d) => {
    rect(u, v, w, d, kind === "aisle");
    if (kind !== "register") return;
    const [x, z] = bridgeport.point(u + w / 2, v + 0.57);
    const store = outlets[building][0];
    actions.push({
      building, store, name: "Shop at " + store.name, x, z, y: marketFloor,
      face: bridgeport.angle + Math.PI / 2, reach: 1.84, shop: true,
    });
  });
}
