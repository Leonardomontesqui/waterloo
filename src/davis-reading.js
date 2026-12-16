import * as T from "three";
import { Build, canvas, PI, textures as t } from "./build";
import { libraryChair } from "./davis-study-areas";

const powder = 0x353c3e,
  cream = 0xeae6da,
  marine = 0x315774;

// Moulded seat and sprung back from the quiet study photograph. The
// gap below the slotted back is open. The shell is a folded sheet, and
// the five cast arms and rollers share one instance per swivel base.
export function swivel(striped = false) {
  const shell = new T.BufferGeometry();
  const pos = [],
    uv = [],
    indices = [];
  function strip(rows) {
    for (const [i, [y, z, w, v]] of rows.entries()) {
      const offset = pos.length / 3;
      for (const k of [-1, 0, 1]) {
        pos.push(
          k * w,
          y + (v === 0 ? 0.018 * k * k : 0),
          z - (v ? 0.035 * k * k : 0),
        );
        uv.push(
          0.5 + k * 0.5,
          striped ? (v ? 0.237 + v * 0.763 : i * 0.041) : v,
        );
      }
      if (i)
        for (const j of [offset - 3, offset - 2])
          indices.push(j, j + 3, j + 1, j + 1, j + 3, j + 4);
    }
  }
  strip([
    [0.416, -0.219, 0.179, 0],
    [0.435, -0.232, 0.2, 0],
    [0.459, -0.192, 0.223, 0],
    [0.443, 0.113, 0.218, 0],
    [0.465, 0.192, 0.207, 0],
    [0.502, 0.201, 0.201, 0],
  ]);
  strip([
    [0.553, 0.181, 0.201, 0.025],
    [0.688, 0.178, 0.204, 0.338],
    [0.792, 0.196, 0.216, 0.627],
    [0.91, 0.229, 0.223, 0.932],
    [0.929, 0.235, 0.21, 1],
  ]);
  shell.setIndex(indices);
  shell.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  shell.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  shell.computeVertexNormals();
  const colour = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    roughness: 0.51,
    alphaTest: 0.5,
    map: canvas(96, 96, (g, w, h) => {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, w, h);
      if (striped) {
        // DC 1568 has the same slotted back with a striped cushion and
        // a charcoal five-star base. Reuse its existing chair mesh.
        g.fillStyle = "#28292a";
        g.fillRect(0, 0, w, h);
        for (const y of [76, 81, 86, 91]) {
          g.fillStyle = "#a5845e";
          g.fillRect(0, y, w, 2);
          g.fillStyle = "#88877e";
          g.fillRect(0, y + 2, w, 2);
        }
        for (const v of [37, 42, 47, 52, 57]) g.clearRect(16, v, 64, 2);
      } else {
        for (const v of [27, 35, 43, 51, 59]) g.clearRect(16, v, 64, 2.5);
      }
    }),
  });
  // Open triangular tubes meet at the central post. Vertex tint keeps
  // the rubber rollers and seat fittings within the metal base batch.
  const frame = new T.BufferGeometry(),
    p = [],
    idx = [],
    albedo = [];
  function strut(a, b, width, depth, finish = striped ? 0x313235 : 0xb6b5ad) {
    const origin = new T.Vector3(...a),
      end = new T.Vector3(...b);
    const axis = end.clone().sub(origin).normalize();
    const vertical = Math.abs(axis.y) > 0.9;
    const across = axis
      .clone()
      .cross(new T.Vector3(0, vertical ? 0 : 1, vertical ? 1 : 0))
      .normalize();
    const up = axis.clone().cross(across);
    const c = new T.Color(finish);
    const i = p.length / 3;
    for (const v of [origin, end])
      for (const [x, y] of [
        [-1, -0.57],
        [1, -0.57],
        [0, 1],
      ]) {
        p.push(
          ...v
            .clone()
            .addScaledVector(across, x * width)
            .addScaledVector(up, y * depth)
            .toArray(),
        );
        albedo.push(...c.toArray());
      }
    for (let j = 0; j < 3; j++) {
      const u = i + j,
        v = i + ((j + 1) % 3);
      idx.push(u, v, u + 3, v, v + 3, u + 3);
    }
  }
  strut([0, 0.109, 0], [0, 0.445, 0], 0.042, 0.044, 0x676560);
  for (let j = 0; j < 5; j++) {
    const a = (j * 2 * PI) / 5;
    const tip = [0.273 * Math.sin(a), 0.078, 0.273 * Math.cos(a)];
    strut([0, 0.125, 0], tip, 0.021, 0.03);
    strut([tip[0], 0.006, tip[2]], tip, 0.029, 0.033, 0x434446);
  }
  for (const s of [-1, 1]) {
    strut(
      [s * 0.182, 0.477, 0.197],
      [s * 0.187, 0.569, 0.153],
      0.016,
      0.016,
      0x4d5456,
    );
    strut([s * 0.213, 0.46, 0.076], [s * 0.24, 0.652, 0.082], 0.018, 0.018);
    strut(
      [s * 0.24, 0.652, 0.12],
      [s * 0.24, 0.644, -0.072],
      0.028,
      0.022,
      0x45494a,
    );
  }
  frame.setIndex(idx);
  frame.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  frame.setAttribute("color", new T.Float32BufferAttribute(albedo, 3));
  frame.computeVertexNormals();
  const steel = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    roughness: 0.49,
    vertexColors: true,
  });
  return (b, x, z, a, c) => {
    b.shape(shell, x, 0.046, z, 1, 1, 1, c, a, 0, 0, colour);
    b.shape(frame, x, 0.046, z, 1, 1, 1, 0xffffff, a, 0, 0, steel);
  };
}

// The south edge of 1533 has a mix of single- and double-sided tables.
// Separate clearances at the column lines leave the view between them.
function laneTables(b, actions) {
  const chairBuild = b.raised(0.046);
  for (const [x, sides] of [
    [196.142, 1],
    [198.582, 0],
    [201.149, -1],
    [203.084, 1],
    [205.65, 0],
    [208.679, 0],
    [211.708, 0],
    [214.738, 0],
    [218.987, 0],
    [222.437, 0],
    [225.844, 0],
    [229.294, 0],
    [232.828, 1],
    [235.31, 0],
  ]) {
    const z = -37.246,
      w = sides ? 0.756 : 1.455;
    b.box(x, 0.79, z, w, 0.046, 2.057, 0xdac7a8);
    b.box(x, 1.044, z, 0.036, 0.49, 2.027, 0x607283);
    b.box(x, 0.984, z, w, 0.342, 0.041, 0x607283);
    for (const s of [-1, 1]) {
      b.box(x, 0.414, z + s * 0.932, w - 0.189, 0.731, 0.048, 0x9c9a92);
      if (!sides || s === sides)
        for (const t of [-1, 1])
          libraryChair(
            chairBuild,
            x + s * (w * 0.5 + 0.183),
            z + t * 0.506,
            (s * PI) / 2 + 0.027 * t,
          );
    }
    b.contact(x, z, w + 0.989, 2.536, 0.052);
    b.walls.rect(x, z, w + 0.295, 2.047, false);
    actions.push({ building: "DC", name: "Study at DC", x, z });
  }
  // The run turns east below 1505G and breaks at the stair enclosure.
  const x = 249.311,
    z = -40.36;
  b.box(x, 0.79, z, 0.758, 0.045, 4.062, 0xdbc2a4);
  for (const v of [-2.02, -1.01, 0, 1.01, 2.02])
    b.box(x, 0.646, z + v, 0.759, 1.197, 0.037, 0x667c87);
  for (const v of [-1.524, -0.506, 0.506, 1.524])
    libraryChair(chairBuild, x - 0.55, z + v, -PI / 2);
  b.walls.rect(x - 0.074, z, 0.944, 4.008, false);
  actions.push({ building: "DC", name: "Study at DC", x, z });
}

// Individual study area 1509, between the seven bicycle-court lights
// and rooms A–E. The island has stations at both ends.
function quiet(b, actions) {
  const seat = swivel();
  const green = 0x609f98,
    white = 0xe3ded4,
    lime = 0xacbb41;
  function run(x, z, a, colours, pitch, screen) {
    const c = Math.cos(a),
      s = Math.sin(a),
      span = colours.length * pitch;
    const at = (u, v) => [x + c * u + s * v, z - s * u + c * v];
    function part(u, h, v, w, r, d, m) {
      const [X, Z] = at(u, v);
      b.box(X, h, Z, w, r, d, m, a);
    }
    part(0, 0.796, 0, span - 0.008, 0.043, 0.759, cream);
    if (screen) part(0, 1.072, -0.364, span - 0.009, 0.533, 0.02, marine);
    for (let i = 0; i <= colours.length; i++) {
      const u = i * pitch - span * 0.5;
      part(u, 1.064, 0, 0.022, 0.529, 0.748, marine);
      if (i % 2 === 0 || i === colours.length) {
        const v = i === 0 ? 0.037 : i === colours.length ? -0.037 : 0;
        for (const p of [-0.314, 0.314])
          part(u + v, 0.409, p, 0.042, 0.726, 0.041, powder);
      }
      if (i === colours.length) continue;
      const [X, Z] = at(u + pitch * 0.5, 0.554);
      seat(
        b,
        X,
        Z,
        a + [0.037, -0.082, 0.058, 0.124, -0.036][i % 5],
        colours[i],
      );
      part(u + pitch * 0.5, 0.849, -0.315, 0.157, 0.057, 0.039, white);
    }
    b.walls.rect(
      x + s * 0.081,
      z + c * 0.081,
      Math.abs(c) * span + Math.abs(s) * 0.986,
      Math.abs(s) * span + Math.abs(c) * 0.986,
      false,
    );
    b.contact(x + s * 0.1, z + c * 0.1, span + 0.77, 1.498, 0.052, a);
    actions.push({ building: "DC", name: "Study at DC", x, z });
  }
  run(
    244.541,
    -101.377,
    0,
    [white, lime, white, white, green, green, white, green, white],
    1.038,
    false,
  );
  run(249.285, -98.667, -PI / 2, [white, green, lime, white], 1.029, false);
  run(245.129, -98.25, PI / 2, [white, green, lime, white], 0.904, true);
  run(244.364, -98.25, -PI / 2, [green, white, white, green], 0.904, false);
  run(242.548, -98.25, -PI / 2, [green, green], 0.948, true);
  run(246.946, -98.25, PI / 2, [white, green], 0.948, true);

  // Pale returns on each pair, with the silver pressure plate showing
  // through the narrow internal reveal.
  for (const u of [239.839, 242.098, 244.342, 246.565, 247.704]) {
    b.box(u, 1.369, -101.877, 0.151, 2.363, 0.268, cream);
  }
  for (const x of [241.272, 243.114, 244.953, 246.797, 248.628]) {
    b.box(x, 3.384, -98.537, 0.182, 0.094, 5.526, 0xcacaca);
    b.box(x, 3.328, -98.537, 0.126, 0.021, 5.48, cream, 0, 0, 0, t.lit);
    for (const v of [-100.692, -96.287])
      b.box(x, 3.65, v, 0.014, 0.439, 0.014, 0x848782);
  }
  b.box(249.641, 3.331, -101.697, 0.334, 1.022, 0.387, cream);
  b.box(249.683, 1.423, -101.734, 0.216, 2.812, 0.231, cream);
  b.box(244.705, 3.661, -96.308, 9.951, 0.108, 0.125, 0xbab8af);
  b.box(240.756, 2.865, -97.935, 0.031, 0.312, 2.195, 0x292926);
  for (const side of [-1, 1])
    b.sign(
      240.756 + side * 0.021,
      2.865,
      -97.935,
      2.193,
      0.311,
      (side * PI) / 2,
      "QUIET  STUDY",
      "#292926",
    );
  for (const z of [-98.745, -97.147])
    b.box(240.756, 3.448, z, 0.011, 0.862, 0.011, 0x77797a);
}
export function readingWindows(hall, actions) {
  for (const [label, fit, x, z, r] of [
    ["1509", quiet, 244.76, -98.416, 46],
    ["1533", laneTables, 221.409, -37.797, 69],
  ]) {
    const b = new Build(Infinity);
    b.walls = hall.walls;
    fit(b, actions);
    const g = b.finish();
    g.name = "DC · " + label;
    g.userData.range = r;
    g.userData.center = g.position.clone().set(x, 1, z);
    hall.group.add(g);
  }
}
