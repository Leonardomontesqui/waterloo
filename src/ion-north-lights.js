import {
  CircleGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
} from "three";
import { crossingEquipment } from "./track-gates.js";
import { research, northfield } from "./ion-north-route.js";

const disc = new CircleGeometry(1, 12);
const lens = new MeshBasicMaterial();
const red = new Color(6.25, 0.249, 0.057);
const lamps = {
  red,
  amber: new Color(5.9, 2.62, 0.04),
  green: new Color(0.04, 4.01, 1.02),
};
const heights = { red: 0.368, amber: 0, green: -0.368 };
const zinc = 0x868d8f,
  shade = 0x262628,
  ochre = 0xd89b35;

function bulbs(world, count) {
  const mesh = new InstancedMesh(disc, lens, count);
  mesh.name = "ION signal lenses";
  mesh.count = 0;
  world.group.add(mesh);
  const matrix = new Matrix4();
  return {
    begin() {
      mesh.count = 0;
    },
    on(x, y, z, angle, radius, color) {
      const i = mesh.count++;
      matrix.makeScale(radius, radius, 1);
      matrix.premultiply(rotation.makeRotationY(angle));
      mesh.setMatrixAt(i, matrix.setPosition(x, y, z));
      mesh.setColorAt(i, color);
    },
    end() {
      if (!mesh.count) return;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    },
  };
}
const rotation = new Matrix4();

function island(world, posts) {
  const signals = bulbs(world, posts.length * 2);
  let previous;
  return (phase) => {
    if (previous === phase) return;
    previous = phase;
    signals.begin();
    if (phase >= 0)
      for (const [s, r] of posts) {
        for (const side of [-1, 1]) {
          const [x, z] = research.point(
            s + 0.203 * (phase ? 1 : -1),
            r + 0.116 * side,
          );
          signals.on(
            x,
            2.445,
            z,
            research.angle + (side * Math.PI) / 2,
            0.116,
            red,
          );
        }
      }
    signals.end();
  };
}

function junction(b, approaches) {
  const lights = bulbs(b, approaches.length * 2);
  const heads = [];
  for (const [i, [, , dx, dz, half, x, z]] of approaches.entries()) {
    const angle = Math.atan2(-dx, -dz);
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const point = (r, h, q = 0) => [x + c * r + s * q, h, z - s * r + c * q];
    b.pole(x, 3.35, z, 0.17, 6.72, zinc);
    b.pole(x, 0.184, z, 0.344, 0.395, 0x777e7c);
    b.pole(x, 6.712, z, 0.201, 0.068, 0xb0b2ad);
    b.walls.between(-0.3, 6.75).add([x, z], [x, z], 0.158);
    const span = Math.min(8.8, half + 1.1);
    b.tube(point(0, 5.48), point(-span * 0.42, 6.19), 0.106, zinc);
    b.tube(point(-span * 0.42, 6.19), point(-span, 6.33), 0.094, zinc);
    for (const [u, y] of [
      [-span * 0.38, 5.52],
      [-span, 5.68],
    ]) {
      const box = (v, q, w, h, d, color) =>
        b.box(...point(u, y + v, q), w, h, d, color, angle);
      box(0, 0, 0.435, 1.26, 0.215, ochre);
      box(0, 0.114, 0.363, 1.173, 0.026, shade);
      for (const offset of [-0.368, 0, 0.368]) {
        b.pole(
          ...point(u, y + offset, 0.145),
          0.298,
          0.041,
          0x191a1c,
          angle,
          Math.PI / 2,
        );
        box(offset + 0.154, 0.228, 0.314, 0.022, 0.246, shade);
        for (const k of [-1, 1])
          b.box(
            ...point(u + 0.146 * k, y + offset + 0.089, 0.199),
            0.019,
            0.128,
            0.184,
            shade,
            angle,
          );
      }
      heads.push([...point(u, y, 0.171), angle, i >= 2]);
    }
  }
  let previousMain, previousSide;
  return ({ main, side }) => {
    if (main === previousMain && side === previousSide) return;
    previousMain = main;
    previousSide = side;
    lights.begin();
    for (const [x, y, z, angle, minor] of heads) {
      const aspect = minor ? side : main;
      lights.on(x, y + heights[aspect], z, angle, 0.135, lamps[aspect]);
    }
    lights.end();
  };
}

function gantry(b, lights) {
  const point = (s, h, r = 0) => {
    const [x, z] = northfield.point(-26.9 - s, -14.95 + r);
    return [x, h, z];
  };
  const [x, , z] = point(0, 0);
  b.walls.between(-0.35, 7.18).add([x, z], [x, z], 0.132);
  b.pole(x, 3.535, z, 0.254, 7.11, zinc);
  b.pole(x, 0.235, z, 0.508, 0.476, 0x8a897e);
  for (const y of [5.96, 6.91])
    b.tube(point(0, y), point(17.25, y), 0.087, zinc);
  for (let j = 0; j < 15; j++) {
    const a = j % 2 ? 5.96 : 6.91;
    b.tube(point(1.15 * j, a), point(1.15 * (j + 1), 12.87 - a), 0.049, zinc);
  }
  const a = northfield.angle - Math.PI / 2;
  for (const s of [10.37, 13.13, 15.89])
    b.tube(point(s, 5.96, -0.047), point(s, 6.91, -0.047), 0.109, zinc);
  for (const s of [10.37, 15.89]) {
    b.box(...point(s, 6.42, -0.081), 1.24, 0.092, 0.145, zinc, a);
    for (const side of [-1, 1]) {
      const u = s + side * 0.37;
      b.pole(...point(u, 6.42, -0.217), 0.549, 0.162, shade, a, Math.PI / 2);
      b.pole(
        ...point(u, 6.42, -0.315),
        0.303,
        0.048,
        0xffffff,
        a,
        Math.PI / 2,
        0,
        lights[side > 0 ? 1 : 0],
      );
      b.box(...point(u, 6.598, -0.421), 0.324, 0.031, 0.293, shade, a);
    }
  }
  b.panel(
    ...point(13.13, 6.415, -0.102),
    1.21,
    1.21,
    a,
    (g, w, h) => {
      g.translate(w / 2, h / 2);
      g.rotate(Math.PI / 4);
      for (let i = 0; i < 2; i++) {
        g.fillStyle = "#a52329";
        g.fillRect(-73, -11, 146, 22);
        g.fillStyle = "#e8e6da";
        g.fillRect(-69, -7, 138, 14);
        g.rotate(Math.PI / 2);
      }
    },
    128,
  );
}

export function northLamps(world, bars) {
  const level = () => 0;
  const gates = {
    bearinger: crossingEquipment(
      world,
      [680.14, -1465.06, -0.63695, 25, 18, null, 0.094],
      [
        [-7.02, 5.73, 5.69],
        [5.65, -6.96, 6.92],
        [-6.88, -6.42, 6.45],
        [10.01, -6.97, 4.88],
        [-6.22, 7.01, 4.19, 1],
        [6.22, 13.06, 6.02],
      ],
      level,
    ),
    trail: crossingEquipment(
      world,
      [746.9, -1552.4, -0.695, 6, 24, null, -0.81],
      [
        [-11.59, -2.71, 5.02],
        [12.36, -2.84, 4.73],
      ],
      level,
    ),
    oldAlbert: crossingEquipment(
      world,
      [926.97, -1726.3, -0.87983, 8, 14, null, 0.88],
      [
        [-6.94, 3.57, 5.45],
        [7.39, -1.97, 6.11],
      ],
      level,
    ),
    northfield: crossingEquipment(
      world,
      [...northfield.point(-38.75), northfield.angle, 23, 28],
      [
        [-12.01, 10.06, 4.09],
        [14.54, 10.08, 4.17],
        [-13.2, -7.65, 9.44],
      ],
      level,
      3,
    ),
  };
  gantry(world, gates.northfield.lights);
  const researchNorth = island(world, [
    [-3.98, -6.95],
    [-3.98, 6.95],
  ]);
  const researchSouth = island(world, [[83.86, -6.95]]);
  const arms = Object.entries(gates);
  const roads = ["colby", "king", "mall"].map((name) => [
    name,
    junction(world, bars[name]),
  ]);
  return (states, player) => {
    for (const [key, gate] of arms) {
      const state = states[key];
      gate.set(player, state.drop, state.flash);
    }
    researchNorth(states.researchNorth.flash);
    researchSouth(states.researchSouth.flash);
    for (const [key, update] of roads) update(states[key]);
  };
}
