import { PI, textures as t } from "./build";
import { quietRooms } from "./davis-floor";
import { pane, vinyl } from "./door-joinery";
import { libraryChair } from "./davis-study-areas";

const chalk = 0xe9e7df,
  blue = 0x182d44,
  edge = 0x323734,
  aluminum = 0xb9b6ac;

// The library confirms two places, a whiteboard and power in each.
// Keep the numbers from the building plan until A–E are individually
// identified. The window at the end is in 1516, above the worktop.
export function studyBooths(b, actions) {
  const front = quietRooms[0].z,
    rear = -92.246;
  const left = quietRooms[0].left,
    right = quietRooms.at(-1).right;
  const centre = (left + right) / 2;
  const walls = b.walls;
  const ground = b.raised(0.046);
  const numbers = vinyl(128, 64 * quietRooms.length, (g, w, h) => {
    g.fillStyle = "#1f344c";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#f2f0ec";
    g.font = "bold 38px Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    quietRooms.forEach(({ name }, i) => g.fillText(name, 64, 32 + 64 * i, 116));
  });
  function wall(x, z, w, d) {
    b.box(x, 1.955, z, w, 3.825, d, chalk);
    b.box(x, 0.122, z, w + 0.011, 0.151, d + 0.012, edge);
    walls.rect(x, z, w, d);
  }
  wall(centre, rear, right - left, 0.101);
  b.box(centre, 3.072, front, right - left, 1.61, 0.108, chalk);
  b.box(centre, 3.24, -93.617, right - left, 0.126, 2.819, chalk);
  b.box(centre, 2.25925, front, right - left, 0.0155, 0.113, blue);
  for (const [i, room] of quietRooms.entries()) {
    const { x, z, width, left: l, right: r, name } = room;
    const m = (l + r) / 2,
      w = r - l;
    wall(l, -93.626, 0.116, 2.792);
    const jamb = x - width / 2;
    b.box(
      (l + jamb - 0.061) / 2,
      1.156,
      z,
      jamb - l + 0.061,
      2.221,
      0.134,
      blue,
    );
    walls.add([l, z], [jamb, z], 0.063);
    const start = x + width / 2,
      end = r - 0.061;
    const u = (start + end) / 2,
      span = end - start;
    walls.add([start, z], [r, z], 0.061);
    b.box(u, 0.205, z, span, 0.313, 0.125, blue);
    b.box(u, 1.078, z, span, 0.146, 0.122, blue);
    b.box(u, 2.213, z, span, 0.106, 0.123, blue);
    pane(b, u, 1.261, z, span, 1.816, t.insideGlass, 0xe1ecec);
    if (name === "1512") b.box(u, 1.256, z, 0.048, 1.821, 0.119, blue);
    b.box(start + 0.198, 1.567, z - 0.051, 0.277, 0.144, 0.037, blue);
    const lo = 1 - (i + 1) / quietRooms.length,
      hi = 1 - i / quietRooms.length;
    b.face(
      [
        [0.333, 1.498],
        [0.063, 1.498],
        [0.063, 1.637],
        [0.333, 1.637],
      ].map(([v, y]) => [start + v, y, z - 0.074]),
      numbers,
      [
        [0, lo],
        [1, lo],
        [1, hi],
        [0, hi],
      ],
    );
    const top = w - 0.348;
    b.box(m, 0.793, rear - 0.447, top, 0.061, 0.699, 0xd8c4a9);
    b.box(m, 0.983, rear - 0.064, 0.195, 0.081, 0.036, chalk);
    for (const sign of [-1, 1]) {
      b.box(
        m + sign * (top / 2 - 0.09),
        0.396,
        rear - 0.432,
        0.041,
        0.718,
        0.531,
        0x484747,
      );
      libraryChair(
        ground,
        m + sign * top * 0.251,
        rear - 0.938,
        PI + sign * 0.042,
        0x4a7478,
      );
      b.box(m + sign * 0.043, 0.983, rear - 0.086, 0.036, 0.054, 0.008, edge);
    }
    walls.rect(m, rear - 0.526, top, 0.946, false);
    b.box(m, 1.647, rear - 0.067, top, 0.963, 0.028, aluminum);
    b.box(m, 1.647, rear - 0.086, top - 0.053, 0.911, 0.017, 0xf4f6ef);
    b.box(m, 1.164, rear - 0.104, top, 0.028, 0.093, aluminum);
    b.box(m, 3.122, -93.61, 0.232, 0.118, 1.252, aluminum);
    b.box(m, 3.065, -93.61, 0.202, 0.023, 1.229, 0xfff6e6, 0, 0, 0, t.lit);
    actions.push({ building: "DC", name: "Study at DC", x: m, z: -93.668 });
  }
  b.box(right, 1.151, front, 0.122, 2.233, 0.142, blue);
}
