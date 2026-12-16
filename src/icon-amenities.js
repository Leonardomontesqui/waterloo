import { CylinderGeometry, SphereGeometry, Vector3 } from "three";
import { Build, textures as t } from "./build.js";
import { floorWalls } from "./plan.js";
import { Interior, finish, graphite, nickel, plaster, quarter } from "./icon-interior.js";
import { amenityFrame, amenityLevel } from "./icon-amenity-floor.js";
import { print } from "./icon-amenity-finishes.js";
import { terraces } from "./icon-amenity-terrace.js";
import { leisure, study } from "./icon-amenity-rooms.js";
import { court, gym } from "./icon-recreation.js";
import { studioGallery } from "./icon-studio.js";
import { games } from "./icon-games.js";

const high = 6.55, low = 3.15;
const spindle = new CylinderGeometry(0.5, 0.5, 1, 7);
const ball = new SphereGeometry(0.5, 9, 6);

class Deck extends Build {
  scale = 1;
  h = low;
  frame = Interior.prototype.frame;
  tile = Interior.prototype.tile;
  downlight = Interior.prototype.downlight;
  partition = Interior.prototype.partition;
  seats = [];
  actions = [];
  constructor(walls, frame) {
    super(Infinity);
    this.datum = 0.008;
    this.walls = floorWalls(walls.between(23.18, 26.646), frame);
    this.rails = floorWalls(walls.between(23.18, 30.05), frame);
    this.above = floorWalls(walls.between(26.646, 30.05), frame);
  }
  block(x, z, w, d, high = false) {
    this.walls.rect(x, z, w, d, high);
  }
  shape(g, x, y, z, w, h, d, color, ry, rx, rz, mat) {
    if (g.type === "SphereGeometry" && w < 0.21) g = ball;
    if (g.type === "CylinderGeometry" && w < 0.2 && g.parameters.radialSegments === 12)
      g = spindle;
    super.shape(g, x, y, z, w, h, d, color, ry, rx, rz, mat);
  }
}

function partition(b, x, h, tint, wood) {
  const a = -3.197, z = -0.583;
  b.partition(x - 0.08, -8.817, x + 0.08, a, tint, h, wood);
  b.partition(x - 0.08, z, x + 0.08, 9.27, tint, h, wood);
  b.box(x, (h + 2.539) / 2, -1.89, 0.16, h - 2.539, z - a, tint, 0, 0, 0, wood);
  for (const k of [a, z]) {
    b.box(x, 1.253, k, 0.202, 2.494, 0.067, nickel, 0, 0, 0, t.zinc);
    b.rails.add([x, k], [x, k], 0.06);
  }
  b.box(x, 2.523, -1.89, 0.213, 0.108, 2.648, nickel, 0, 0, 0, t.zinc);
  // Glazed returns sit inside the two end tracks, leaving a clear central opening.
  for (const s of [-1, 1]) {
    const f = b.frame(x, -1.89 + s * 1.07, quarter);
    f.glass(0, 1.233, 0, 0.401, 2.39);
    f.box(s * 0.2, 1.234, 0, 0.04, 2.468, 0.056, nickel, t.zinc);
    f.box(0, 0.048, 0, 0.376, 0.096, 0.056, nickel, t.zinc);
    f.block(0, 0, 0.437, 0.09, true);
  }
}

function envelope(b) {
  const { oak } = finish();
  for (const [l, r, front, h, n] of [
    [-36.0678, -23.8848, -8.951, low, 6],
    [-23.8848, 5.9712, -8.988, high, 15],
    [5.9712, 15.2652, -8.951, low, 6],
  ]) {
    const x = (l + r) / 2, w = r - l;
    b.rails.add([l, front], [r, front], 0.075);
    b.rails.add([l, 9.28], [r, 9.28], 0.035);
    b.box(x, h + 0.024, 0.215, w - 0.012, 0.048, 18.262, h === high ? graphite : plaster);
    b.box(x, 0.076, front + 0.119, w, 0.1, 0.101, graphite);
    for (const y of h === low ? [0.831, 2.567] : [2.041, 3.312, 5.101])
      b.box(x, y, front + 0.085, w - 0.021, 0.046, 0.073, graphite);
    for (let i = 0; i <= n; i++) {
      const u = l + (i * w) / n;
      b.box(u, h / 2, front + 0.087, 0.044, h - 0.042, 0.076, graphite);
    }
  }
  // Leave the upper east glazing open to the spin studio.
  b.box(-10.401, 1.647, 9.354, 51.333, 3.294, 0.126, 0x908981);
  b.box(0.445, 4.928, 9.351, 10.923, 3.227, 0.101, graphite);
  b.box(-14.933, 3.433, 9.35, 17.832, 0.271, 0.11, graphite);
  b.box(-14.933, 6.511, 9.35, 17.832, 0.076, 0.11, graphite);
  for (const [x, tint] of [[-23.8848, 0x946349], [-5.9712, 0x494849], [5.9712, 0x524943]])
    partition(b, x, high, tint, oak);
  for (const [x, side, surface] of [[-23.8848, 1, "timber"], [-5.9712, 1, "ash"], [5.9712, -1, "ash"]]) {
    const f = b.frame(x, 0, side * quarter);
    for (const [l, r] of [[-8.815, -3.197], [-0.583, surface === "ash" ? 2.179 : 3.1]]) {
      for (let i = 0; i < 2; i++)
        print(b, f, surface, -side * (l + r) / 2, 1.635 + 3.27 * i, 0.088, r - l, 3.27);
    }
    print(b, f, surface, side * 1.89, 4.56, 0.088, 2.614, 3.96);
    for (const s of [-1, 1])
      print(b, b.frame(x, -1.89, s * quarter), "exit", 0, 2.768, 0.115, 0.42, 0.21);
  }
  b.tile(-36.06, -8.93, -23.8848, 9.31, t.broadloom);
  b.tile(-23.8848, -8.94, -5.9712, 9.31, t.slateTile);
  b.tile(-5.9712, -8.94, 5.9712, -8.818, t.slateTile);
  b.tile(-5.9712, 2.18, 5.9712, 9.31, t.broadloom);
  b.tile(5.9712, -8.93, 15.251, 9.31, t.broadloom);
  for (const x of [-5.9312, 5.9312])
    b.tile(x - 0.04, -8.818, x + 0.04, 2.18, t.slateTile);
  for (const x of [-5.8912, 5.8912]) {
    const f = b.frame(x, 0, x < 0 ? quarter : -quarter);
    for (const [a, c] of [[-8.806, -3.239], [-0.54, 2.17]])
      f.box((a + c) * Math.sign(x) / 2, 0.087, 0.011, c - a, 0.174, 0.022, graphite);
  }
  b.box(-0.004, 3.243, 5.74, 11.776, 0.186, 7.102, plaster);
  for (const s of [-1, 1]) {
    const x = s * 3.541;
    b.partition(x - 2.345, 2.18, x + 2.345, 2.34, 0x515054, low, oak);
  }
  b.box(0, 4.844, 2.26, 11.756, 3.412, 0.124, 0x413f40, 0, 0, 0, oak);
  for (const x of [-4.405, -2.516, 0, 2.461, 4.75]) b.downlight(x, 3.294);
}

export function installAmenities(build) {
  const frame = amenityFrame();
  const b = new Deck(build.walls, frame);
  envelope(b);
  court(b);
  gym(b);
  studioGallery(b);
  games(b);
  study(b);
  leisure(b);
  terraces(b);
  const group = b.finish();
  const [x, z] = frame.point(0, 0);
  group.position.set(x, amenityLevel, z);
  group.rotation.y = frame.angle;
  group.name = "ICON level 8";
  group.userData = {
    range: 64, eyeMin: 18, eyeMax: 34,
    center: new Vector3(x, amenityLevel + 2.52, z),
  };
  for (const mesh of group.children) mesh.castShadow = false;
  build.group.add(group);
  for (const p of [...b.seats, ...b.actions]) {
    [p.x, p.z] = frame.point(p.x, p.z);
    p.y = amenityLevel + (p.y ?? 0);
    if (!p.approach) continue;
    p.angle += frame.angle;
    p.id = "ICON/8/" + p.id.slice(5);
    p.approach = [...frame.point(...p.approach), amenityLevel + p.approach[2]];
  }
  return { group, actions: b.actions, seats: b.seats };
}
