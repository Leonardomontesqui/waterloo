import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { seatHeight, kingWestStops, pavement } from "./king-west-seats.js";

// The same GRT enamel, punched steel and safety frit used at Frederick.
const images = {
  white: [29, 0, 3, 3],
  logo: [13.19, 0.38, 2.7, 1.35],
  alu: [12, 10, 4, 4],
  steel: [8, 14, 4, 4],
  dark: [12, 14, 4, 4],
  pane: [16, 14, 6, 8],
  ribs: [8, 18, 8, 4],
  arch: [0, 22, 8, 8],
  slats: [16, 26, 12, 4],
  bin: [28, 22, 4, 4],
  lamp: [26, 5, 6, 3],
};
let metal, glass;

function furniture(f, box, { bench, bin }) {
  if (bin) {
    const [x, d] = bin;
    box(x - 0.225, x + 0.225, pavement - 0.006, 0.142, d - 0.225, d + 0.225, "dark");
    box(x - 0.274, x + 0.274, 0.138, 1.053, d - 0.258, d + 0.258, "bin", "ribs");
    box(x - 0.285, x + 0.285, 1.046, 1.092, d - 0.269, d + 0.269, "steel");
    f.stop(x, x, d, 0.305, -0.04, 1.1);
  }
  if (!bench) return;
  const [u, v] = bench;
  box(u - 0.912, u + 0.912, seatHeight - 0.065, seatHeight, v - 0.227, v + 0.227, "slats");
  box(u - 0.903, u + 0.903, 0.546, 0.864, v - 0.266, v - 0.216, "slats");
  for (const a of [u - 0.774, u + 0.774]) {
    box(a - 0.045, a + 0.045, pavement - 0.005, seatHeight - 0.058, v - 0.16, v + 0.161, "dark");
    box(a - 0.026, a + 0.026, 0.407, 0.802, v - 0.251, v - 0.206, "steel");
    box(a - 0.031, a + 0.031, 0.671, 0.708, v - 0.218, v + 0.208, "alu");
    box(a - 0.024, a + 0.024, 0.47, 0.683, v + 0.102, v + 0.145, "steel");
  }
  f.stop(u - 0.704, u + 0.704, v, 0.229, -0.035, 0.866);
}

function canopy(mesh, panes, f, box, stop, bottom, post, front) {
  const { point, width, depth, rise, bays } = stop;
  const edge = width / 2,
    lip = depth / 2;
  const cap = bottom + 0.127;
  const flat = !rise;
  const barrel = stop.id === 1897;
  const band = flat || barrel ? "alu" : "dark";
  // Transverse ribs and open soffit on the clear flat canopy at KCI.
  if (flat) {
    for (const sign of [-1, 1]) {
      const d = sign * (lip - 0.041);
      box(-edge, edge, bottom, cap, d - 0.041, d + 0.041, "steel", band);
      const u = sign * (edge - 0.052);
      box(u - 0.048, u + 0.048, bottom + 0.016, cap - 0.008, -lip + 0.075, lip - 0.075, band);
    }
    for (let i = 0; i <= bays; i++) {
      const s = post * ((2 * i) / bays - 1);
      box(s - 0.03, s + 0.03, bottom + 0.023, cap - 0.021, -lip + 0.063, lip - 0.063, band);
      if (i)
        panes.quad(
          point(s - (2 * post) / bays, -lip + 0.037),
          point(s - (2 * post) / bays, lip - 0.037),
          point(s, lip - 0.037),
          point(s, -lip + 0.037),
          cap - 0.029,
          cap - 0.029,
          "pane",
        );
    }
  } else {
    box(-edge, edge, bottom, cap, -lip, lip, band);
    const n = barrel ? 8 : rise > 0.15 ? 6 : 4;
    const curve = (t) => cap + 0.012 + (rise - 0.012) * Math.sin((Math.PI * t) / n);
    for (let j = 0; j < n; j++) {
      const a = -lip + (j * depth) / n,
        b = -lip + ((j + 1) * depth) / n;
      const y = curve(j),
        h = curve(j + 1);
      const l = point(-edge, a),
        r = point(edge, a),
        p = point(edge, b),
        q = point(-edge, b);
      mesh.quad(l, q, p, r, [y, h], [h, y], "arch", barrel ? 0xffffff : rise < 0.15 ? 0x778590 : 0xbec5c8);
      mesh.wall(l, q, cap, [h, y], band);
      mesh.wall(p, r, cap, [y, h], band);
    }
    f.panel(-edge, edge, cap, cap + 0.012, band, lip);
    f.panel(edge, -edge, cap, cap + 0.012, band, -lip);
  }
  if (width > 5) {
    f.panel(-0.119, 0.119, bottom + 0.012, cap - 0.012, "logo", lip + 0.005);
    for (const x of [-1.22, 1.22])
      box(
        x - 0.721,
        x + 0.721,
        bottom - 0.028,
        bottom + (flat ? 0.038 : 0.006),
        front - 0.16,
        front - 0.045,
        "alu",
        "lamp",
      );
  }
}

function shelter(mesh, panes, stop) {
  const { point, width, depth, height, rise, bays } = stop;
  const f = mesh.face(point(0, 0), point(1, 0));
  const box = (l, r, y, h, b, a, skin, trim = skin) => f.box(l, r, y, h, b, a, skin, trim, true);
  const post = width / 2 - 0.153,
    front = depth / 2 - 0.186;
  const beam = pavement + height - rise - 0.127;
  const silver = width > 5 || stop.id === 1897 ? "alu" : "dark";
  for (let i = 0; i <= bays; i++) {
    const x = post * ((2 * i) / bays - 1);
    const half = i === 0 || i === bays ? 0.039 : 0.026;
    box(x - half, x + half, pavement - 0.006, beam + 0.034, -front - half, -front + half, silver);
    if (i) panes.wall(point(x - (2 * post) / bays, -front), point(x, -front), 0.21, beam + 0.008, "pane");
  }
  for (const y of [0.183, 1.045])
    box(-post + 0.024, post - 0.024, y, y + 0.047, -front - 0.021, -front + 0.021, "steel", silver);
  f.stop(-post, post, -front, 0.046, -0.05, beam);
  for (const x of [-post, post]) {
    box(x - 0.041, x + 0.041, pavement - 0.004, beam + 0.031, front - 0.041, front + 0.041, silver);
    const a = point(x, -front),
      b = point(x, front);
    panes.wall(a, b, 0.21, beam + 0.008, "pane");
    mesh.collision(a, b, 0.049, -0.05, beam);
    for (const y of [0.181, 1.042])
      box(x - 0.024, x + 0.024, y, y + 0.047, -front + 0.027, front - 0.027, "steel", silver);
  }
  canopy(mesh, panes, f, box, stop, beam, post, front);
  furniture(f, box, stop);
}

export function kingWestShelters(key, group, edges, details) {
  const stops = kingWestStops[key];
  if (!stops) return;
  if (!metal) {
    const map = texture("art/Frederick");
    map.flipY = false;
    metal = new MeshStandardMaterial({ map, roughness: 0.56, metalness: 0.22, vertexColors: true });
    glass = new MeshStandardMaterial({
      map,
      roughness: 0.23,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    });
  }
  for (const stop of stops) {
    const mesh = frontageMesh(group, edges, { images, material: metal });
    const panes = frontageMesh(group, edges, { images, material: glass });
    shelter(mesh, panes, stop);
    const frame = mesh.finish("King West shelter " + stop.id);
    const glasswork = panes.finish("King West glazing " + stop.id);
    glasswork.castShadow = false;
    details.push((p, phone) => {
      const d = (p.x - stop.x) ** 2 + (p.z - stop.z) ** 2;
      frame.visible = d < (phone ? 135 : 220) ** 2;
      glasswork.visible = d < (phone ? 82 : 143) ** 2;
    });
  }
}
