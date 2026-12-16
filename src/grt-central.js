import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import {
  central, corner, deck, drop, island, kerb, kingWalk, link, north, seat, sidewalk, south,
} from "./grt-central-floor.js";

const { point } = central;
const images = {
  white: [29, 0, 3, 3], logo: [13.19, 0.38, 2.7, 1.35], alu: [12, 10, 4, 4],
  concrete: [20, 8, 6, 6], pad: [0, 14, 8, 8], steel: [8, 14, 4, 4],
  dark: [12, 14, 4, 4], pane: [16, 14, 6, 8], arch: [0, 22, 8, 8],
  tactile: [16, 22, 12, 4], slats: [16, 26, 12, 4], lamp: [26, 5, 6, 3],
};
let finish, glazing;

function paving(mesh, road) {
  const grey = 0xe7f4ff;
  let joint;
  for (let i = 1; i < sidewalk.length; i++) {
    const [a, l, y] = sidewalk[i - 1], [b, r, h] = sidewalk[i];
    const count = Math.ceil((b - a) / 3.55);
    const section = (t) => {
      const u = a + (b - a) * t, edge = kerb(u);
      return [edge, edge + 0.165, edge + 0.78, 4.94, 5.22, 8.11, l + t * (r - l)]
        .map((d) => point(u, d));
    };
    const ramp = a === 11.1;
    const bands = [
      ["concrete"], [ramp ? "tactile" : "pad", ramp ? 0x9a7168 : 0x998f88],
      ["concrete", grey], ["pad", 0x9b9594], ["concrete", grey], ["pad", 0xe7edf3],
    ];
    let start = section(0);
    for (let j = 0; j < count; j++) {
      const end = section((j + 1) / count);
      for (let k = 0; k < bands.length; k++)
        mesh.quad(start[k], start[k + 1], end[k + 1], end[k],
          y + (h - y) * j / count, y + (h - y) * (j + 1) / count, ...bands[k]);
      start = end;
    }
    joint = start;
    mesh.wall(point(b, kerb(b)), point(a, kerb(a)), -0.011, [y, h], "concrete");
    mesh.wall(point(a, l), point(b, r), -0.011, [h, y], "concrete");
    if (i === 1) mesh.wall(point(a, kerb(a)), point(a, l), -0.011, y, "concrete");
  }
  const turn = corner.map(([u, d]) => point(u, d));
  const centre = point(17.8, 8.11);
  mesh.cap([...turn, centre], drop, "concrete", grey);
  for (let i = 1; i < joint.length; i++)
    mesh.cap([joint[i - 1], joint[i], centre], drop, "concrete", grey);
  for (let i = 1; i < turn.length; i++)
    mesh.wall(turn[i], turn[i - 1], -0.011, drop, "concrete");
  // Make room for the rear overhang on King. Close the two wedges between
  // independent road ribbons here and across Victoria from the stop.
  road.polygon([...turn.slice(1, -1), point(20.525, 21.845), point(21.70906, 1.3772)], 0.022);
  road.polygon([[2392.407, 3478.4314], [2395.5, 3481.7], [2392.4082, 3478.4302]], 0.022);
  road.polygon([[2401.1462, 3454.6101], [2404.3, 3451.4], [2400.8572, 3454.2979]], 0.022);

  // Red crossing and stop line at the foot of the dropped curb.
  const at = (u, t) => point(u, kerb(u) - t * 9.0004);
  const mark = (l, r, a, b, y, skin, tint) =>
    mesh.quad(at(l, b), at(l, a), at(r, a), at(r, b), y, y, skin, tint);
  const white = 0xe4e1d5;
  for (let i = 0; i < 3; i++)
    mark(11.1, 14.61, i / 3, (i + 1) / 3, drop, "pad", 0xc47d73);
  for (const left of [11.1, 14.47]) mark(left, left + 0.14, 0, 1, 0.043, white);
  for (let i = 0; i < 8; i++)
    mark(11.59, 14.12, (i + 0.24) / 8, (i + 0.76) / 8, 0.043, white);
  mark(9.23, 9.68, 0.028, 0.49, drop, white);
}

function kingPaving(mesh, road) {
  // The swept rear corners of routes 7 and 8 run just outside the straight
  // OSM ribbon. Both ends of the asphalt taper are on its east edge.
  road.polygon(island.filter(([u]) => u < 0).map(([u, d]) => north.point(u, d)), 0.022);
  // The next two southbound road segments meet at a slight angle.
  road.polygon([[2458.529297, 3521.564453], [2458.611084, 3521.660645], [2461.996338, 3518.703125]], 0.022);

  const grey = 0xe7f4ff;
  mesh.wall(link[3], link[0], -0.011, drop, "concrete");
  mesh.wall(link[1], link[2], -0.011, drop, "concrete");
  for (const [frame, rows] of [[north, island], [south, kingWalk]]) {
    const narrow = rows === island;
    const bands = narrow
      ? [["concrete"], ["concrete", grey], ["pad", 0xb7b0ac]]
      : [["concrete"], ["pad", 0x998f88], ["concrete", grey], ["pad", 0x9b9594], ["concrete", grey]];
    const section = ([u, l, r]) => (narrow ? [l, l + 0.16, r - 0.14, r]
      : [l, l + 0.165, l + 0.78, 4.81, 5.09, r]).map((d) => frame.point(u, d));
    let a = section(rows[0]);
    if (narrow) mesh.wall(a[0], a.at(-1), -0.011, drop, "concrete");
    else {
      const seam = [link[0], link[1], ...a.slice().reverse()];
      mesh.cap(seam.map((p) => p.map(Math.fround)), drop, "concrete", grey);
    }
    for (let i = 1; i < rows.length; i++) {
      const b = section(rows[i]), y = rows[i - 1][3], h = rows[i][3];
      for (let k = 0; k < bands.length; k++) {
        const finish = narrow && k === 1 && i === rows.length - 1
          ? ["tactile", 0x9a7168] : bands[k];
        mesh.quad(a[k], a[k + 1], b[k + 1], b[k], y, h, ...finish);
      }
      mesh.wall(b[0], a[0], -0.011, [y, h], "concrete");
      if (narrow || i === 1)
        mesh.wall(a.at(-1), b.at(-1), -0.011, [h, y], "concrete");
      a = b;
    }
    mesh.wall(a.at(-1), a[0], -0.011, drop, "concrete");
  }
}

function shelter(mesh, glass) {
  const f = mesh.face(point(0, 0), point(1, 0));
  const box = (l, r, y, h, a, b, skin) => f.box(l, r, y, h, a, b, skin, skin, true);
  const front = 9.64, back = 11.22;
  for (const u of [-2.52, -1.0, 0.52, 2.04])
    box(u - 0.046, u + 0.046, deck - 0.017, 2.52, back - 0.046, back + 0.046, "steel");
  for (const u of [-2.52, 2.04]) {
    box(u - 0.046, u + 0.046, deck - 0.017, 2.52, front - 0.046, front + 0.046, "steel");
    const a = point(u, front), b = point(u, back);
    glass.wall(a, b, 0.279, 2.436, "pane");
    mesh.collision(a, b, 0.049, -0.05, 2.58);
    for (const y of [0.246, 1.192])
      box(u - 0.031, u + 0.031, y, y + 0.053, front + 0.036, back - 0.036, "alu");
  }
  for (const u of [-2.52, -1, 0.52])
    glass.wall(point(u + 1.52, back), point(u, back), 0.279, 2.436, "pane");
  for (const y of [0.246, 1.192])
    box(-2.511, 2.031, y, y + 0.053, back - 0.031, back + 0.031, "alu");
  f.stop(-2.52, 2.04, back, 0.049, -0.05, 2.58);

  box(-2.7, 2.22, 2.424, 2.545, 9.39, 11.47, "dark");
  f.panel(-0.13, -0.35, 2.43, 2.539, "logo", 9.382);
  f.deck(1.36, -1.84, 9.94, 10.06, 2.416, "lamp");
  const arch = (t) => 2.57 + Math.sin(t * Math.PI / 6) * 0.222;
  for (let k = 0; k < 6; k++) {
    const l = 9.39 + k * 2.08 / 6, r = 9.39 + (k + 1) * 2.08 / 6;
    const a = point(-2.7, l), b = point(-2.7, r), c = point(2.22, r), d = point(2.22, l);
    const y = arch(k), h = arch(k + 1);
    mesh.quad(b, c, d, a, h, y, "arch", 0x869ba3);
    mesh.wall(a, b, 2.545, [h, y], "alu");
    mesh.wall(c, d, 2.545, [y, h], "alu");
  }
  f.panel(2.22, -2.7, 2.545, 2.57, "alu", 9.39);
  f.panel(-2.7, 2.22, 2.545, 2.57, "alu", 11.47);

  const [u, d] = seat;
  box(u - 0.932, u + 0.932, deck + 0.39, deck + 0.455, d - 0.235, d + 0.235, "slats");
  box(u - 0.923, u + 0.923, deck + 0.524, deck + 0.842, d + 0.23, d + 0.28, "slats");
  for (const s of [u - 0.804, u + 0.804]) {
    box(s - 0.04, s + 0.04, 0.093, 0.531, d - 0.155, d + 0.162, "dark");
    box(s - 0.029, s + 0.029, 0.516, 0.914, d + 0.198, d + 0.248, "steel");
    box(s - 0.027, s + 0.027, 0.739, 0.781, d - 0.19, d + 0.228, "alu");
    box(s - 0.023, s + 0.023, 0.534, 0.751, d - 0.132, d - 0.092, "steel");
  }
  f.stop(u - 0.716, u + 0.716, d, 0.232, -0.05, 0.95);
}

export function centralStop(group, edges, details, road) {
  if (!finish) {
    const map = texture("art/Frederick");
    map.flipY = false;
    finish = new MeshStandardMaterial({ map, roughness: 0.73, vertexColors: true });
    glazing = new MeshStandardMaterial({
      map, roughness: 0.23, side: DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
    });
  }
  const mesh = frontageMesh(group, edges, { images, material: finish });
  const glass = frontageMesh(group, edges, { images, material: glazing });
  paving(mesh, road);
  shelter(mesh, glass);
  kingPaving(mesh, road);
  mesh.finish("Central Station bus stop");
  const panes = glass.finish("Central Station windbreaks");
  panes.castShadow = false;
  details.push((p, phone) => {
    const d = (p.x - 2400) ** 2 + (p.z - 3485) ** 2;
    panes.visible = d < (phone ? 65 : 130) ** 2;
  });
}
