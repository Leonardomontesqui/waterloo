import * as T from "three";
import { canvas, textures as t } from "./build.js";
import { eastGrade } from "./east-grade.js";
import { groundY } from "./motion.js";
import {
  bays,
  bayDistance,
  icon,
  lester,
  mendTime,
  societyRear,
} from "./fence-lines.js";

const lesterLots = [
  -388.9, -373.67, -358.44, -343.2, -327.95, -312.71, -297.47, -282.24, -267.0,
  -251.76, -139.66, -124.12, -108.59, -93.05, -60.87, -46.5, -30.94, 0.1, 16.29,
  33,
];

const stains = [0xe8ddd0, 0xd2cdc6, 0xf5e2c8, 0xb9a48f, 0xdcd3c6, 0xa89784];
const board = { height: 1.83, clear: 0.05, post: 0.089, pitch: 2.44 };
const steel = { height: 1.8, post: 0.064, pitch: 2.44, rods: 20 };
const rails = [0.15, 0.87, 1.59];

export const fenceBays = [];

let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function boards(variants) {
  const W = 512,
    H = 384;
  return canvas(W, H * variants, (g) => {
    for (let k = 0; k < variants; k++) {
      const top = k * H,
        count = 17;
      for (let i = 0; i < count; i++) {
        const x0 = Math.round((i * W) / count),
          x1 = Math.round(((i + 1) * W) / count);
        const l = 112 + random() * 26,
          warm = random() * 14;
        g.fillStyle = `rgb(${l + warm},${l * 0.86 + warm * 0.4},${l * 0.7})`;
        g.fillRect(x0, top, x1 - x0, H);
        for (let s = 0; s < 26; s++) {
          const x = x0 + 1 + random() * (x1 - x0 - 2),
            dark = random() < 0.6;
          g.strokeStyle = dark
            ? `rgba(58,42,28,${0.06 + random() * 0.14})`
            : `rgba(214,196,170,${0.05 + random() * 0.1})`;
          g.lineWidth = 0.5 + random() * 1.1;
          g.beginPath();
          let y = top,
            u = x;
          g.moveTo(u, y);
          while (y < top + H) {
            y += 18 + random() * 30;
            u = Math.min(x1 - 1, Math.max(x0 + 1, u + (random() - 0.5) * 1.6));
            g.lineTo(u, Math.min(y, top + H));
          }
          g.stroke();
        }
        for (let n = random() < 0.55 ? 1 : 0; n > 0; n--) {
          const cx = x0 + 6 + random() * (x1 - x0 - 12),
            cy = top + 30 + random() * (H - 80),
            r = 2 + random() * 3.5;
          g.fillStyle = "rgba(62,40,24,0.75)";
          g.beginPath();
          g.ellipse(cx, cy, r, r * 1.5, 0, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = "rgba(70,48,30,0.25)";
          g.lineWidth = 1;
          g.beginPath();
          g.ellipse(cx, cy, r * 2, r * 4, 0, 0, Math.PI * 2);
          g.stroke();
        }
        for (const y of rails) {
          const py = top + (1 - (y + 0.0445) / board.height) * H;
          g.fillStyle = "rgba(40,36,34,0.8)";
          for (const f of [0.3, 0.7])
            g.fillRect(x0 + (x1 - x0) * f - 1, py - 1, 2, 2);
          g.fillStyle = "rgba(48,34,20,0.18)";
          for (const f of [0.3, 0.7])
            g.fillRect(x0 + (x1 - x0) * f - 1, py + 1, 2, 10);
        }
        g.fillStyle = "rgba(34,26,18,0.85)";
        g.fillRect(x1 - 1, top, 1, H);
      }
      for (let y = 0; y < 34; y++) {
        g.fillStyle = `rgba(52,40,26,${0.32 * (1 - y / 34) ** 2})`;
        g.fillRect(0, top + H - 1 - y, W, 1);
      }
      g.fillStyle = "rgba(36,28,20,0.55)";
      g.fillRect(0, top, W, 2);
    }
  });
}

function geometry() {
  const pos = [],
    nor = [],
    uv = [],
    index = [],
    groups = [];
  const box = (x0, x1, y0, y1, z0, z1, map, skip = "") => {
    const faces = [
      [
        "px",
        [1, 0, 0],
        [
          [x1, y0, z1],
          [x1, y0, z0],
          [x1, y1, z0],
          [x1, y1, z1],
        ],
      ],
      [
        "nx",
        [-1, 0, 0],
        [
          [x0, y0, z0],
          [x0, y0, z1],
          [x0, y1, z1],
          [x0, y1, z0],
        ],
      ],
      [
        "py",
        [0, 1, 0],
        [
          [x0, y1, z1],
          [x1, y1, z1],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
      ],
      [
        "ny",
        [0, -1, 0],
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y0, z1],
          [x0, y0, z1],
        ],
      ],
      [
        "pz",
        [0, 0, 1],
        [
          [x0, y0, z1],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
      ],
      [
        "nz",
        [0, 0, -1],
        [
          [x1, y0, z0],
          [x0, y0, z0],
          [x0, y1, z0],
          [x1, y1, z0],
        ],
      ],
    ];
    for (const [name, n, corners] of faces) {
      if (skip.includes(name)) continue;
      const base = pos.length / 3;
      for (const c of corners) {
        pos.push(...c);
        nor.push(...n);
        uv.push(...(map ? map(name, c) : [0, 0]));
      }
      index.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  };
  const strip = (centers, r) => {
    const P = steel.pitch;
    for (const [sx, sz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const base = pos.length / 3;
      centers.forEach(([x, y, z], k) => {
        const [px, py] = centers[Math.max(0, k - 1)],
          [nx, ny] = centers[Math.min(centers.length - 1, k + 1)];
        const tx = nx - px,
          ty = ny - py,
          tl = Math.hypot(tx, ty);
        const dot = (sx * tx) / tl;
        let mx = sx - (dot * tx) / tl,
          my = -(dot * ty) / tl,
          mz = sz;
        mx *= P;
        const ml = Math.hypot(mx, my, mz);
        for (const e of [-1, 1]) {
          pos.push((x + r * (sx || e * sz)) / P, y, z + r * (sz || -e * sx));
          nor.push(mx / ml, my / ml, mz / ml);
          uv.push(0, 0);
        }
        if (k)
          index.push(
            base + 2 * k - 2,
            base + 2 * k - 1,
            base + 2 * k + 1,
            base + 2 * k - 2,
            base + 2 * k + 1,
            base + 2 * k,
          );
      });
    }
  };
  const group = (material) => {
    const last = groups.at(-1);
    if (last) last.count = index.length - last.start;
    groups.push({ start: index.length, count: 0, material });
  };
  const done = () => {
    const last = groups.at(-1);
    if (last) last.count = index.length - last.start;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    for (const { start, count, material } of groups)
      g.addGroup(start, count, material);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  };
  return { box, group, done, strip };
}

function boardBay(variant, variants) {
  const { box, done } = geometry();
  const h = board.height,
    row = (v) => (variant + v) / variants;
  const face = (name, [x, y, z]) => {
    if (name === "pz" || name === "nz") return [x, row(y / h)];
    if (name === "py" || name === "ny") return [x, row(0.98 + z)];
    return [0.03 + z, row(y / h)];
  };
  box(0.0004, 0.9996, 0, h, -0.05, -0.031, face);
  const grain = (name, [x, y, z]) => [
    0.535 +
      (name === "py" || name === "ny" ? z + 0.03 : (y % 0.72) - 0.15) * 0.25,
    row(0.25 + x * 0.5),
  ];
  for (const y of rails) box(0, 1, y, y + 0.089, -0.03, 0.008, grain, "pxnx");
  return done();
}

function steelBay() {
  const { box, done } = geometry();
  for (const y of [0.12, 1.62])
    box(0, 1, y, y + 0.04, -0.0125, 0.0125, null, "pxnx");
  for (let i = 0; i < steel.rods; i++) {
    const x = (i + 0.5) / steel.rods,
      w = 0.008 / steel.pitch;
    box(x - w, x + w, 0.05, steel.height, -0.008, 0.008, null, "ny");
  }
  return done();
}

// Six rods either side of the middle can be pulled apart by hand. Each is
// a strip of short rings so the morph target can bow it between the rails.
const spread = { 7: -0.05, 8: -0.11, 9: -0.16, 10: 0.16, 11: 0.11, 12: 0.05 };
const bow = (y) =>
  Math.sin(Math.PI * Math.min(1, Math.max(0, (y - 0.16) / 1.46))) ** 1.5;
function bendableBay(amount) {
  const { box, done, strip } = geometry();
  for (const y of [0.12, 1.62])
    box(0, 1, y, y + 0.04, -0.0125, 0.0125, null, "pxnx");
  const levels = [0.05, 0.16];
  for (let k = 1; k < 14; k++) levels.push(0.16 + (1.46 * k) / 14);
  levels.push(1.62, 1.8);
  for (let i = 0; i < steel.rods; i++) {
    const x = ((i + 0.5) / steel.rods) * steel.pitch;
    if (!(i in spread)) {
      const w = 0.008 / steel.pitch;
      box(
        x / steel.pitch - w,
        x / steel.pitch + w,
        0.05,
        steel.height,
        -0.008,
        0.008,
        null,
        "ny",
      );
      continue;
    }
    strip(
      levels.map((y) => {
        return [x + spread[i] * amount * bow(y), y, 0];
      }),
      0.008,
    );
  }
  return done();
}

function frame(a, c, y0, y1, lift) {
  const dx = c[0] - a[0],
    dz = c[1] - a[1],
    L = Math.hypot(dx, dz);
  return new T.Matrix4()
    .makeBasis(
      new T.Vector3(dx, y1 - y0, dz),
      new T.Vector3(0, 1, 0),
      new T.Vector3(-dz / L, 0, dx / L),
    )
    .setPosition(a[0], y0 + lift, a[1]);
}

function install(b, mesh, list, kind, wall) {
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.cuttable = kind;
  b.group.add(mesh);
  for (const bay of list) {
    bay.mesh = mesh;
    bay.kind = kind;
    bay.walls = b.walls;
    Object.assign(bay, wall);
    bay.edge = b.walls.add(bay.a, bay.c, bay.r, bay.high);
    bay.edge.top = bay.top;
    bay.cut = false;
    fenceBays.push(bay);
  }
}

export function lotFences(b) {
  const variants = 3;
  const map = boards(variants);
  map.wrapS = T.RepeatWrapping;
  const wood = new T.MeshStandardMaterial({ map, roughness: 0.93 });
  const postWood = t.wood;
  const ground = ([x, z]) => eastGrade(x, z) ?? 0;

  const woodBays = [
    ...bays(lester, board.pitch).map(([a, c], i) => {
      const mid = (a[1] + c[1]) / 2,
        lot = lesterLots.filter((z) => z < mid).length;
      return { id: "lester-" + i, a, c, lot };
    }),
    ...bays(societyRear, board.pitch).map(([a, c], i) => ({
      id: "society-" + i,
      a,
      c,
      lot: lesterLots.length + 1,
    })),
  ];
  const tint = new T.Color();
  const lotStain = lesterLots.map(
    (_, i) => stains[(i * 5 + 2) % stains.length],
  );
  lotStain.push(stains[0], stains[3]);
  wood.customProgramCacheKey = () => "fence-band";
  wood.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "attribute float band;\n" +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\nvMapUv.y += band;",
      );
  };
  const mesh = new T.InstancedMesh(
    boardBay(0, variants),
    wood,
    woodBays.length,
  );
  const band = new Float32Array(woodBays.length);
  seed = 977;
  woodBays.forEach((bay, i) => {
    band[i] = Math.floor(random() * variants) / variants;
    const jitter = 0.94 + random() * 0.08;
    bay.index = i;
    bay.matrix = frame(bay.a, bay.c, ground(bay.a), ground(bay.c), board.clear);
    mesh.setMatrixAt(i, bay.matrix);
    mesh.setColorAt(i, tint.set(lotStain[bay.lot]).multiplyScalar(jitter));
  });
  mesh.geometry.setAttribute("band", new T.InstancedBufferAttribute(band, 1));
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
  install(b, mesh, woodBays, "board", { r: 0.05, high: true, top: 1.88 });
  const posts = new Map();
  for (const { a, c } of woodBays)
    for (const p of [a, c]) posts.set(p.join(), [p, a, c]);
  for (const [p, a, c] of posts.values()) {
    const y = ground(p),
      h = board.height + board.clear + 0.12;
    const angle = -Math.atan2(c[1] - a[1], c[0] - a[0]);
    const [x, z] = p;
    const ox = Math.sin(angle) * 0.015,
      oz = Math.cos(angle) * 0.015;
    b.box(
      x + ox,
      y + (h - 0.3) / 2,
      z + oz,
      board.post,
      h + 0.3,
      board.post,
      0x8a7a66,
      angle,
      0,
      0,
      postWood,
    );
    b.walls.add(p, p, 0.06, true).top = h;
  }

  const metal = new T.MeshStandardMaterial({
    color: 0x1b1c1e,
    roughness: 0.46,
    metalness: 0.42,
  });
  const steelBays = icon.flatMap((run, r) =>
    bays(run, steel.pitch).map(([a, c], i) => ({ id: `icon-${r}-${i}`, a, c })),
  );
  const rods = new T.InstancedMesh(steelBay(), metal, steelBays.length);
  steelBays.forEach((bay, i) => {
    bay.index = i;
    bay.matrix = frame(bay.a, bay.c, ground(bay.a), ground(bay.c), 0);
    rods.setMatrixAt(i, bay.matrix);
  });
  rods.computeBoundingBox();
  rods.computeBoundingSphere();
  const straight = bendableBay(0);
  straight.morphAttributes.position = [bendableBay(1).getAttribute("position")];
  straight.morphAttributes.normal = [bendableBay(1).getAttribute("normal")];
  bent = new T.InstancedMesh(straight, metal, steelBays.length);
  bent.setMorphAt(0, weights);
  bent.count = 0;
  bent.castShadow = bent.receiveShadow = true;
  bent.boundingSphere = rods.boundingSphere.clone();
  bent.boundingBox = rods.boundingBox.clone();
  rods.add(bent);
  install(b, rods, steelBays, "steel", {
    r: 0.04,
    high: false,
    top: steel.height,
  });
  const h = steel.height + 0.06;
  for (const run of icon)
    for (const p of [...bays(run, steel.pitch).map(([a]) => a), run.at(-1)]) {
      const y = ground(p);
      b.box(
        p[0],
        y + (h - 0.3) / 2,
        p[1],
        steel.post,
        h + 0.3,
        steel.post,
        0x1b1c1e,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(
        p[0],
        y + h + 0.01,
        p[1],
        steel.post + 0.016,
        0.02,
        steel.post + 0.016,
        0x1b1c1e,
        0,
        0,
        0,
        t.zinc,
      );
      b.walls.add(p, p, 0.05, false).top = h;
    }
}

let bent;
const falling = new Set(),
  bending = new Set(),
  down = new Set(),
  pulled = [];
const turn = new T.Matrix4(),
  pivot = new T.Matrix4(),
  back = new T.Matrix4(),
  hidden = new T.Matrix4().makeScale(0, 0, 0),
  weights = { morphTargetInfluences: [0] };

export function fenceBayAt(x, z, reach = 1.2, test = () => true) {
  let best,
    near = reach;
  for (const bay of fenceBays) {
    if (bay.cut || !test(bay)) continue;
    const d = bayDistance([bay.a, bay.c], x, z);
    if (d < near) {
      near = d;
      best = bay;
    }
  }
  return best;
}

function shut(bay) {
  if (bay.edge) return;
  bay.edge = bay.walls.add(bay.a, bay.c, bay.r, bay.high);
  bay.edge.top = bay.top;
}
function open(bay) {
  if (!bay.edge) return;
  bay.walls.remove(bay.edge);
  bay.edge = null;
}
function place(bay, matrix) {
  bay.mesh.setMatrixAt(bay.index, matrix);
  bay.mesh.instanceMatrix.needsUpdate = true;
}

// A pulled steel bay moves to the bendable mesh. amount 0 puts it back.
export function bendFence(bay, amount) {
  if (amount > 0) {
    if (bay.slot === undefined) {
      bay.slot = pulled.push(bay) - 1;
      bent.count = pulled.length;
      bent.setMatrixAt(bay.slot, bay.matrix);
      bent.instanceMatrix.needsUpdate = true;
      place(bay, hidden);
    }
    weights.morphTargetInfluences[0] = amount;
    bent.setMorphAt(bay.slot, weights);
    bent.morphTexture.needsUpdate = true;
    return;
  }
  if (bay.slot === undefined) return;
  const last = pulled.pop();
  if (last !== bay) {
    pulled[bay.slot] = last;
    last.slot = bay.slot;
    bent.setMatrixAt(last.slot, last.matrix);
    weights.morphTargetInfluences[0] = last.pull ?? 1;
    bent.setMorphAt(last.slot, weights);
    bent.morphTexture.needsUpdate = true;
  }
  bent.count = pulled.length;
  bent.instanceMatrix.needsUpdate = true;
  bay.slot = undefined;
  bay.pull = 0;
  if (!bay.cut) place(bay, bay.matrix);
}

// One step of a pull. Bends the bay and keeps p.bars on the middle two bars,
// right hand first, in the frame of the avatar.
const grips = new T.Vector3();
export function pullBars(p, bend, dt) {
  const bay = bend.bay;
  bend.pull = Math.min(1, bend.pull + dt / 1.6);
  const amount = bend.pull * bend.pull * (3 - 2 * bend.pull);
  if (!bay.bent && !bay.cut) {
    bay.pull = amount;
    bay.touched = performance.now();
    bendFence(bay, Math.max(0.001, amount));
  }
  const foot = grips.set(0.5, 0, 0).applyMatrix4(bay.matrix).y,
    y = Math.min(1.45, Math.max(0.35, p.y + 1.12 - foot)),
    s = Math.sin(p.angle),
    c = Math.cos(p.angle);
  const bars = (bend.bars ??= {
    points: [new T.Vector3(), new T.Vector3()],
    effort: 0,
  });
  for (const i of [9, 10]) {
    const x = ((i + 0.5) / steel.rods) * steel.pitch + spread[i] * amount * bow(y);
    grips.set(x / steel.pitch, y, 0).applyMatrix4(bay.matrix);
    const dx = grips.x - p.x,
      dz = grips.z - p.z;
    bars.points[i - 9].set(c * dx - s * dz, grips.y - p.y, s * dx + c * dz);
  }
  if (bars.points[0].x > bars.points[1].x) bars.points.reverse();
  bars.effort = 4 * bend.pull * (1 - bend.pull);
  p.bars = bars;
}

// A bent bay keeps its wall. Whoever squeezes through opens it for the pass.
export function squeeze(bay, through) {
  if (bay.cut) return;
  if (through) open(bay);
  else shut(bay);
}

export function bendDone(bay, fall = true, mendIn = mendTime) {
  if (!bay || bay.cut || bay.bent) return;
  bay.bent = true;
  bay.pull = fall ? (bay.pull ?? 0) : 1;
  bendFence(bay, Math.max(bay.pull, 0.001));
  if (fall) bending.add(bay);
  bay.mendAt = performance.now() / 1000 + mendIn;
  down.add(bay);
}

function lay(bay, u) {
  const side = bay.side,
    steelBay = bay.kind === "steel",
    z = steelBay ? side * 0.0125 : side > 0 ? 0.008 : -0.05;
  pivot.makeTranslation(0, -(steelBay ? 0 : board.clear) * u, z);
  turn.makeRotationX(side * bay.tilt * u * u);
  back.makeTranslation(0, 0, -z);
  bay.mesh.setMatrixAt(
    bay.index,
    bay.lying.copy(bay.matrix).multiply(pivot).multiply(turn).multiply(back),
  );
  bay.mesh.instanceMatrix.needsUpdate = true;
}

// The panel turns about its foot until its face first meets the ground.
function settle(bay) {
  const [ax, az] = bay.a,
    [cx, cz] = bay.c,
    L = Math.hypot(cx - ax, cz - az);
  const ux = (-(cz - az) / L) * bay.side,
    uz = ((cx - ax) / L) * bay.side;
  const ga = groundY(ax, az, 20),
    gc = groundY(cx, cz, 20);
  let tilt = 2.2;
  const height = bay.kind === "steel" ? steel.height : board.height;
  for (const f of [0.04, 0.5, 0.96]) {
    const x = ax + (cx - ax) * f,
      z = az + (cz - az) * f,
      g = ga + (gc - ga) * f;
    for (let d = 0.2; d < height + 0.05; d += 0.2)
      tilt = Math.min(
        tilt,
        Math.atan2(d, groundY(x + ux * d, z + uz * d, 20) - g),
      );
  }
  bay.tilt = tilt;
}

// A cut panel falls away from the saw and lies on the ground until it is
// put back. side is +1 or -1 along the bay normal.
export function cutFence(
  bay,
  cut = true,
  side = 1,
  fall = true,
  mendIn = mendTime,
) {
  if (!bay || bay.cut === cut) return;
  bay.cut = cut;
  if (cut) {
    bendFence(bay, 0);
    bay.bent = false;
    bending.delete(bay);
    open(bay);
    bay.side = side;
    bay.lying ??= new T.Matrix4();
    bay.fall = fall ? 0 : 1;
    bay.mendAt = performance.now() / 1000 + mendIn;
    settle(bay);
    lay(bay, bay.fall);
    if (fall) falling.add(bay);
    down.add(bay);
  } else {
    falling.delete(bay);
    place(bay, bay.matrix);
    shut(bay);
  }
}

function mend(bay) {
  down.delete(bay);
  bending.delete(bay);
  if (bay.cut) cutFence(bay, false);
  else {
    bay.bent = false;
    bendFence(bay, 0);
    shut(bay);
  }
}

export function fenceTick(dt, p) {
  for (const bay of falling) {
    bay.fall = Math.min(1, bay.fall + dt * 1.25);
    lay(bay, bay.fall);
    if (bay.fall === 1) falling.delete(bay);
  }
  for (const bay of bending) {
    bay.pull = Math.min(1, bay.pull + dt * 2);
    bendFence(bay, bay.pull);
    if (bay.pull === 1) bending.delete(bay);
  }
  if (pulled.length)
    for (const bay of pulled.slice())
      if (!bay.bent && performance.now() - bay.touched > 400) bendFence(bay, 0);
  if (!down.size) return;
  const now = performance.now() / 1000;
  for (const bay of down)
    if (now > bay.mendAt) {
      if (p && bayDistance([bay.a, bay.c], p.x, p.z) < 2.6)
        bay.mendAt = now + 5;
      else mend(bay);
    }
}

export function fenceById(id) {
  return fenceBays.find((bay) => bay.id === id);
}
