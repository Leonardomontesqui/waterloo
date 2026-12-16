import { Build, textures as t } from "./build.js";
import { pane, rail, cautionLabel } from "./door-joinery.js";

export function windLobby(pivot, door) {
  const width = door.width / 2 - 0.003;
  return [-1, 1].map((side) => {
    const b = new Build(Infinity);
    const rim = 0xaaa9a5;
    const opening = width - 0.084;
    for (const d of [-1, 1])
      rail(b, (d * (width - 0.042)) / 2, 1.117, 0, 0.042, 2.206, 0.046, rim);
    for (const y of [0.054, 1.07, 2.18])
      rail(b, 0, y, 0, opening, y === 1.07 ? 0.052 : 0.08, 0.046, rim);
    pane(b, 0, 1.117, 0, opening, 2.046, t.insideGlass);
    pane(b, -side * 0.234, 1.396, 0.005, 0.138, 0.173, cautionLabel());
    const group = b.finish();
    group.position.x = side * (width / 2 + 0.003);
    pivot.add(group);
    return [group, side, { width, depth: 0, slide: 0.736 }];
  });
}
