import {
  BufferGeometry,
  CircleGeometry,
  InstancedMesh,
  Matrix4,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from "three";
import {
  eastGrade,
  tutteCrossing,
  rampCrossing,
  e5Crossing,
  plazaCrossing,
} from "./east-grade.js";
import { crossingFrame } from "./track-crossings.js";
import { displacement, halfLength, parkDwell } from "./rail.js";
import { parkCrossings, parkHeight } from "./ion-park.js";
import { smoothstep } from "./ease.js";
import { plazaSouth, university } from "./university-rail.js";
import { gateTime } from "./ion.js";
import { universitySignals } from "./university-signals.js";

const halfTurn = Math.PI;
const beamFinish = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.56,
});
const porcelain = 0xe4e3d8,
  post = 0x7b8382,
  steel = 0x626863,
  lamp = 0x232425;
const bladeRed = 0xa22122;
const lens = new CircleGeometry(0.043, 10);

// Crossing arm with a square heel, tapered outer end and flush reflectors.
// The band boundaries share positions, avoiding coincident surface decals.
function beam(length) {
  const positions = [],
    colors = [],
    indices = [];
  const color = new Color();
  function face(a, c, d, e, tint) {
    const i = positions.length / 3;
    positions.push(...a, ...c, ...d, ...e);
    color.setHex(tint);
    for (let j = 0; j < 4; j++) colors.push(color.r, color.g, color.b);
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  function at(z) {
    const x = 0.043 - (0.022 * z) / length,
      y = 0.064 - (0.027 * z) / length;
    return [
      [-x, -y, z],
      [x, -y, z],
      [x, y, z],
      [-x, y, z],
    ];
  }
  const count = Math.round(length / 0.31);
  let a = at(-0.319);
  face(...a.slice().reverse(), post);
  for (let k = -1; k < count; k++) {
    const c = at(((k + 1) * length) / count);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      face(
        a[i],
        a[j],
        c[j],
        c[i],
        k < 0 ? steel : k % 2 ? bladeRed : porcelain,
      );
    }
    a = c;
  }
  face(...a, bladeRed);
  // Raised black housings for the small arm lamps. Their lit discs are
  // instanced so the stripe pattern and hinge need only one static mesh.
  for (const z of [0.267 * length, 0.643 * length, length - 0.087]) {
    function rim(x) {
      return [
        [x, 0.026, z - 0.049],
        [x, 0.026, z + 0.049],
        [x, 0.166, z + 0.049],
        [x, 0.166, z - 0.049],
      ];
    }
    const l = rim(-0.052),
      r = rim(0.052);
    face(...l, lamp);
    face(...r.slice().reverse(), lamp);
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      face(l[k], r[k], r[n], l[n], lamp);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Use the train's continuous local timetable. Invert the displacement
// once for each end, so joining multiplayer mid-pass produces the right
// phase, including the stop between the two platform crossings.
function timeAt(d, dwell) {
  let a = -74,
    c = 96;
  for (let i = 0; i < 20; i++) {
    const t = (a + c) / 2;
    if (displacement(t, dwell) < d) a = t;
    else c = t;
  }
  return (a + c) / 2;
}
export function crossingTimes(site, line) {
  const { local } = crossingFrame(site);
  const park = site[5] === "park",
    stop = park ? line.park : line.station,
    dwell = park ? parkDwell : undefined;
  function edge(v) {
    let a = stop - 90,
      c = park ? stop + 200 : line.park;
    for (let i = 0; i < 20; i++) {
      const d = (a + c) / 2,
        p = line.sample(d);
      if (local(p.x, p.z)[1] < v) a = d;
      else c = d;
    }
    return (a + c) * 0.5 - stop;
  }
  const half = halfLength;
  const reach = site[3] * 0.5 + 1;
  return [
    timeAt(edge(-reach) - half, dwell),
    timeAt(edge(reach) + half, dwell),
  ];
}
export function armTravel(t, [first, last]) {
  return smoothstep(Math.min((t - first + 7.5) / 4, (last + 5.2 - t) / 4));
}

function nearPass(time, [first, last]) {
  if (!Number.isFinite(time)) return time;
  const center = (first + last) / 2;
  return center + gateTime(time - center);
}

// Side and orientation vary by crossing. Seen from Ring Road, the west
// mechanism is left of the E5 stairs and right of the walk to the Plaza.
// William Tutte Way has two separate traffic lanes. There is no road
// barrier at the short walk off the south end of the island.
const sites = [
  [
    plazaSouth,
    [
      [-6.633, -2.044, 3.844],
      [6.736, -2.021, 3.844],
    ],
  ],
  // University is divided. The two curbside booms cover the approaching
  // lanes. The four shorter ones are set back on the sidewalk returns.
  [
    university,
    [
      [-8.274, 9.344, 9.061],
      [8.272, -9.537, 9.061],
      [-6.997, -14.537, 4.108],
      [6.797, -10.299, 4.108, -1],
      [-7.335, 10.305, 4.108, 1],
      [7.778, 14.58, 4.108],
      [-9.548, 0.319, 0],
      [9.879, -0.354, 0],
    ],
  ],
  [
    e5Crossing,
    [
      [-7.27, -3.479, 6.576],
      [7.27, 3.46, 6.576],
    ],
  ],
  [
    plazaCrossing,
    [
      [-7.22, 2.79, 4.976],
      [7.34, -2.756, 4.976],
    ],
  ],
  [
    tutteCrossing,
    [
      [-9.128, -4.637, 4.589],
      [9.158, 4.568, 4.589],
    ],
  ],
  [
    rampCrossing,
    [
      [-3.048, -1.912, 0],
      [3.61, 1.854, 0],
    ],
  ],
  [
    parkCrossings[0],
    [
      [-8.27, 6.694, 6.488],
      [8.21, -6.694, 6.488],
    ],
  ],
  [
    parkCrossings[1],
    [
      [-6.91, 3.241, 0],
      [6.91, -3.241, 0],
    ],
  ],
];

export function crossingEquipment(world, site, spec, baseOf, tracks = 2) {
  const [x, z, a] = site;
  const { at, local } = crossingFrame(site);
  const lights = [0, 1].map(() => new MeshBasicMaterial({ color: 0x51101a }));
  const arms = [];
  const beams = new Map();
  const assembly = new Group();
  assembly.name = "ION crossing";
  assembly.userData.center = assembly.position;
  assembly.userData.range = 178;
  assembly.position.set(x, baseOf(x, z) ?? 0, z);
  assembly.rotation.y = a;
  if (spec[0][2]) world.group.add(assembly);
  for (const [u, v, length, direction] of spec) {
    const side = Math.sign(u),
      dir = direction ?? -Math.sign(v);
    const [X, Z] = at(u, v);
    const base = baseOf(X, Z) ?? 0;
    const b = world.raised(base);
    const box = (r, y, q, w, h, d, color, rx = 0) => {
      const [px, pz] = at(u + r, v + q);
      b.box(px, y, pz, w, h, d, color, a, rx);
    };
    const round = (r, y, q, d, w, c, m) => {
      const [px, pz] = at(u + r, v + q);
      b.pole(px, y, pz, d, w, c, a, 0, halfTurn / 2, m);
    };
    b.pole(X, 1.89, Z, 0.112, 3.775, post);
    b.pole(X, 0.128, Z, 0.457, 0.263, 0x8f8e82);
    b.pole(X, 3.815, Z, 0.157, 0.177, steel);
    b.walls.between(-0.31, 3.91).add([X, Z], [X, Z], 0.204);
    // Galvanized crossbuck with red border and white centre strips.
    for (const k of [-1, 1]) {
      const q = k > 0 ? 0.103 : 0.068;
      box(q * side, 3.093, 0, 0.028, 0.194, 1.41, bladeRed, k * 0.775);
      box(
        (q + 0.018) * side,
        3.093,
        0,
        0.012,
        0.119,
        1.344,
        porcelain,
        k * 0.775,
      );
    }
    box(0, 2.251, 0, 0.065, 0.078, 1.06, steel);
    for (const k of [-1, 1]) {
      round(0.008 * side, 2.254, k * 0.291, 0.335, 0.214, lamp);
      round(0.108 * side, 2.254, k * 0.291, 0.477, 0.058, lamp);
      round(
        0.154 * side,
        2.254,
        k * 0.291,
        0.217,
        0.044,
        0xffffff,
        lights[(k + 1) / 2],
      );
      box(0.235 * side, 2.385, k * 0.291, 0.19, 0.029, 0.23, lamp);
    }
    if (tracks) {
      box(0.084 * side, 1.8, 0, 0.034, 0.282, 0.503, porcelain);
      const [px, pz] = at(u + 0.111 * side, v);
      b.panel(
        px,
        1.8,
        pz,
        0.492,
        0.276,
        a + (side * halfTurn) / 2,
        (g, w, h) => {
          g.fillStyle = "#ecebe2";
          g.fillRect(0, 0, w, h);
          g.fillStyle = "#141418";
          g.textAlign = "center";
          g.font = "bold 35px Arial";
          g.fillText(String(tracks), w / 2, 34);
          g.font = "bold 26px Arial";
          g.fillText("TRACKS", w / 2, 60, w * 0.92);
        },
        128,
      );
    }
    if (!length) continue;
    box(0, 0.81, 0, 0.449, 0.757, 0.53, post);
    box(0, 1.173, 0, 0.483, 0.096, 0.568, 0x8f9691);
    box(0.226 * side, 0.836, 0, 0.018, 0.574, 0.456, steel);
    const heel = -0.34 * side;
    round(heel, 1.103, 0, 0.273, 0.187, steel);
    if (!beams.has(length)) beams.set(length, beam(length));
    const mesh = new Mesh(beams.get(length), beamFinish);
    mesh.castShadow = mesh.receiveShadow = true;
    const along = v + (site[6] ?? 0) * (u + heel);
    mesh.position.set(u + heel, base + 1.103 - assembly.position.y, along);
    const markers = new InstancedMesh(lens, lights[side === 1 ? 0 : 1], 6);
    let i = 0;
    for (const q of [0.267 * length, 0.643 * length, length - 0.087]) {
      for (const sign of [-1, 1]) {
        const m = new Matrix4().makeRotationY((sign * halfTurn) / 2);
        markers.setMatrixAt(i++, m.setPosition(0.055 * sign, 0.112, q));
      }
    }
    mesh.add(markers);
    assembly.add(mesh);
    const start = at(u + heel, v),
      end = at(u + heel, v + dir * length);
    const wall = world.walls
      .between(base - 0.4, base + 1.16)
      .add(start, end, 0.059, false);
    wall.lowY = Infinity;
    mesh.rotation.set(-1.533, dir === 1 ? 0 : halfTurn, 0, "YXZ");
    arms.push({
      mesh,
      base,
      u: u + heel,
      dir,
      length,
      wall,
      dx: wall.dx,
      dz: wall.dz,
    });
  }
  let previous = -1,
    blink = -1,
    exiting = false;

  function set(player, drop, phase) {
    if (phase !== blink) {
      lights.forEach((m, i) => {
        if (i === phase) m.color.setRGB(6.25, 0.249, 0.057);
        else m.color.setHex(0x4b0b0b);
      });
      blink = phase;
    }
    if (!arms.length) return;
    // Latch an exit while the player straddles a closed arm. Restoring
    // collision before the entire body clears pushes them back inside.
    if (!player || drop < 0.12) exiting = false;
    else {
      const [u, v] = local(player.x, player.z);
      const outside = Math.max(arms[0].u - u, u - arms[1].u);
      const clearance = 0.44 + arms[0].wall.r;
      if (Math.abs(v) > site[3] / 2 + 0.8 || outside >= clearance)
        exiting = false;
      else if (outside <= 0) exiting = true;
    }
    const angle = 1.533 * (1 - drop);
    for (const { mesh, base, dir, length, wall, dx, dz } of arms) {
      if (drop !== previous) {
        mesh.rotation.set(-angle, dir === 1 ? 0 : halfTurn, 0, "YXZ");
        // Clip the collision segment to the part below head height.
        const fraction = Math.min(
          Math.cos(angle),
          0.68 / (length * Math.tan(angle)),
        );
        wall.dx = dx * fraction;
        wall.dz = dz * fraction;
      }
      wall.lowY = drop < 0.12 || exiting ? Infinity : base - 0.4;
    }
    previous = drop;
  }
  return { set, lights };
}

export function trackGates(world, line, east) {
  const updates = [];
  for (const [site, spec] of sites) {
    const times = crossingTimes(site, line);
    const signal = site === university ? universitySignals(world) : null;
    const park = site[5] === "park";
    const baseOf = park ? parkHeight : eastGrade;
    // The short ramp walk touches the west running line only. On the
    // other crossings the same arms also protect northbound arrivals.
    const reverse =
      east && site !== rampCrossing
        ? crossingTimes(site, east)
            .reverse()
            .map((t) => -t)
        : null;
    const crossing = crossingEquipment(
      world,
      site,
      spec,
      baseOf,
      site === rampCrossing ? 0 : 2,
    );
    updates.push((uwSouth, player, uwNorth, parkSouth, parkNorth) => {
      // University is very close to the wrap in the UW clock. Choose the
      // nearest service around this crossing, including the entire tail
      // of the previous train after the phase has jumped back a headway.
      const elapsed = park ? parkSouth : nearPass(uwSouth, times);
      const north = park || !reverse ? parkNorth : nearPass(uwNorth, reverse);
      signal?.(elapsed, times, north, reverse);
      const active =
        (elapsed >= times[0] - 9.3 && elapsed < times[1] + 5.4) ||
        (reverse && north >= reverse[0] - 9.3 && north < reverse[1] + 5.4);
      const phase = active ? Math.floor(elapsed * 2.24) & 1 : -2;
      const drop = Math.max(
        armTravel(elapsed, times),
        reverse ? armTravel(north, reverse) : 0,
      );
      crossing.set(player, drop, phase);
    });
  }
  return (
    elapsed,
    player,
    north = Infinity,
    parkSouth = Infinity,
    parkNorth = Infinity,
  ) => {
    for (const update of updates)
      update(elapsed, player, north, parkSouth, parkNorth);
  };
}
