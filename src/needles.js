import { nhPlates, nhLandings, nhStairs, nhGuards } from "./needles-floor.js";
import { needlesWalls } from "./needles-walls";
import { needlesFurniture } from "./needles-furniture";
import { textures as t } from "./build";
import { plate, stepGuard } from "./health-detail";
import { staircase } from "./staircase";
import { stairEdges } from "./levels.js";

export function needlesHall(b) {
  for (const { q, y, holes, i } of nhPlates)
    plate(b, q, y, holes, 0.267, i === 0 ? t.stone : t.terrazzo, i === 0 ? 0.004 : 0);
  for (const { q, y, outer } of nhLandings)
    if (!outer) plate(b, q, y, [], 0.172);
  for (const [a, c, y] of nhGuards) {
    stepGuard(b, a, c, y, y, true);
    b.walls.between(y - 0.18, y + 1.039).add(a, c, 0.048, false);
  }
  for (const f of nhStairs) {
    if (f.outer) continue;
    staircase(b, f, f.low === 0.191 ? 0.009 : 0);
    stairEdges(b.walls, f, false);
    if (f.low === 0.191) {
      const [x, z] = f.at(f.run / 2, 0);
      for (const side of [-1, 1])
        b.face(
          [
            [x - f.run / 2, f.low - 0.1, z + side * 1.119],
            [x + f.run / 2, f.high - 0.1, z + side * 1.119],
            [x + f.run / 2, f.low - 0.1, z + side * 1.119],
          ],
          t.stone,
          [
            [0, 0],
            [2.486, 1.486],
            [2.486, 0],
          ],
          [0, 1, 2],
        );
    }
  }
  needlesWalls(b);
  needlesFurniture(b);
}
