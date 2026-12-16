import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  LatheGeometry,
  MeshStandardMaterial,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvas, textures as t } from "./build.js";
import { finish } from "./icon-interior.js";
import { smoothstep } from "./ease.js";

const { PI } = Math;
const ramp = (from, to, x) => smoothstep((x - from) / (to - from));
// The carpet weave averages 0.28 in linear light.
const dyed = (cloth, shade = 1) => new Color(cloth).multiplyScalar(2.6 * shade);
const cushion = new RoundedBoxGeometry(1, 1, 1, 1, 0.145);

export function loungeSofa(f, cushions, width, depth, cloth) {
  const { fabric } = finish();
  const pad = (u, y, v, w, h, d, rx = 0, shade = 1) =>
    f.shape(cushion, u, y, v, w, h, d, dyed(cloth, shade), rx, fabric);
  const seat = (width - 0.36) / cushions;
  for (const u of [-1, 1])
    for (const v of [-1, 1])
      f.pole(u * (width / 2 - 0.11), 0.065, v * 0.33, 0.042, 0.13, 0x4a3323);
  pad(0, 0.222, 0.012, width - 0.06, 0.205, depth - 0.05, 0, 0.82);
  pad(0, 0.5, -0.357, width - 0.07, 0.62, 0.158, 0, 0.88);
  for (const side of [-1, 1])
    pad(side * (width / 2 - 0.095), 0.412, 0, 0.19, 0.458, depth, 0, 0.93);
  for (let i = 0; i < cushions; i++) {
    const u = (i + 0.5 - cushions / 2) * seat;
    pad(u, 0.389, 0.094, seat - 0.005, 0.172, 0.675);
    pad(u, 0.659, -0.212, seat - 0.007, 0.43, 0.187, -0.19);
  }
}

// Height, radius and backward lean of each ring of the sack.
const sack = [
  [0, 0, 0],
  [0.004, 0.23, 0],
  [0.018, 0.385, 0],
  [0.06, 0.459, 0],
  [0.126, 0.482, 0.004],
  [0.2, 0.48, 0.014],
  [0.274, 0.46, 0.031],
  [0.346, 0.429, 0.055],
  [0.415, 0.391, 0.085],
  [0.48, 0.347, 0.116],
  [0.541, 0.297, 0.145],
  [0.596, 0.24, 0.169],
  [0.642, 0.176, 0.186],
  [0.675, 0.108, 0.196],
  [0.692, 0.05, 0.2],
  [0.697, 0, 0.2],
];
export const beanBag = (() => {
  const sides = 42;
  const g = new LatheGeometry(
    sack.map(([y, r]) => new Vector2(r, y)),
    sides,
  );
  const { position, uv } = g.attributes;
  const rows = sack.length;
  for (let i = 0; i < position.count; i++) {
    const [y, r, lean] = sack[i % rows];
    const a = ((Math.floor(i / rows) % sides) / sides) * 2 * PI;
    const soft = ramp(0.02, 0.14, y) * (1 - ramp(0.56, 0.68, y));
    const seam = Math.abs(Math.cos(3 * a)) ** 14;
    const crease =
      Math.sin(5 * a + 9 * y) * 0.011 + Math.sin(11 * a - 17 * y) * 0.006;
    const radius = r * (1 + soft * (crease - 0.032 * seam));
    const front = Math.max(0, Math.cos(a));
    const dent =
      0.115 * front ** 2 * ramp(0.2, 0.4, y) * (1 - ramp(0.5, 0.7, y));
    position.setXYZ(
      i,
      Math.sin(a) * radius,
      y - 0.045 * front ** 2 * ramp(0.16, 0.36, y) * (1 - ramp(0.46, 0.66, y)),
      Math.cos(a) * radius - lean - dent,
    );
    uv.setXY(i, (a === 0 && i >= rows ? 1 : a / (2 * PI)) * 5, y * 2.4);
  }
  g.computeVertexNormals();
  const { normal } = g.attributes;
  for (let j = 0; j < rows; j++) {
    const k = sides * rows + j;
    const n = new Vector3()
      .fromBufferAttribute(normal, j)
      .add(new Vector3().fromBufferAttribute(normal, k))
      .normalize();
    normal.setXYZ(j, ...n);
    normal.setXYZ(k, ...n);
  }
  return g;
})();

// Half-width of a fiddle-leaf blade from stalk to tip, as a share of its length.
const blade = [0.03, 0.2, 0.25, 0.285, 0.35, 0.385, 0.32, 0.03];
function leaf(base, heading, pitch, length, tone) {
  const p = [],
    uv = [],
    colour = [],
    idx = [];
  const out = new Vector3(Math.sin(heading), 0, Math.cos(heading));
  const side = new Vector3(out.z, 0, -out.x);
  const at = base.clone();
  let lift = pitch;
  for (const [i, half] of blade.entries()) {
    const step = length / (blade.length - 1);
    const along = out
      .clone()
      .multiplyScalar(Math.cos(lift))
      .add(new Vector3(0, Math.sin(lift), 0));
    const up = new Vector3().crossVectors(along, side).normalize();
    for (const s of [-1, -0.5, 0, 0.5, 1]) {
      const cup = 0.2 * s * s + (Math.abs(s) === 0.5 ? 0.06 : 0);
      const wave = s * s * 0.05 * Math.sin(i * 2.3 + s * 1.7);
      const q = at
        .clone()
        .addScaledVector(side, s * half * length)
        .addScaledVector(up, (cup * half + wave) * length);
      p.push(q.x, q.y, q.z);
      uv.push(0.5 + s * half * 1.25, i / (blade.length - 1));
      colour.push(tone, tone, tone);
      if (i && s > -1) {
        const n = p.length / 3 - 1;
        idx.push(n - 6, n - 5, n, n - 6, n, n - 1);
      }
    }
    at.addScaledVector(along, step);
    lift -= 0.13;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new Float32BufferAttribute(colour, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const stems = [
  [
    [0, 0.33, 0],
    [0.02, 0.7, -0.01],
    [-0.02, 1.12, 0.02],
    [0.02, 1.58, 0],
  ],
  [
    [0.04, 0.33, 0.03],
    [0.11, 0.62, 0.07],
    [0.16, 0.95, 0.13],
    [0.15, 1.28, 0.17],
  ],
  [
    [-0.04, 0.33, -0.02],
    [-0.11, 0.58, -0.02],
    [-0.18, 0.84, -0.07],
    [-0.2, 1.08, -0.07],
  ],
].map((line) => new CatmullRomCurve3(line.map((p) => new Vector3(...p))));
export const figStems = mergeGeometries(
  stems.map((line) => new TubeGeometry(line, 9, 0.0125, 7)),
);
export const figLeaves = mergeGeometries(
  stems.flatMap((line, k) => {
    const count = [25, 16, 13][k];
    return Array.from({ length: count }, (_, i) => {
      const u = i / (count - 1);
      const base = line.getPointAt(0.3 + 0.7 * u);
      return leaf(
        base,
        i * 2.4 + k * 1.3,
        0.22 + 0.95 * u ** 2 + 0.14 * Math.sin(i * 5.1 + k),
        0.285 - 0.1 * u ** 3 + 0.03 * Math.sin(i * 3.7),
        0.82 + 0.22 * u + 0.09 * Math.sin(i * 7.3 + k),
      );
    });
  }),
);
export const planter = new LatheGeometry(
  [
    [0, 0],
    [0.142, 0],
    [0.153, 0.011],
    [0.19, 0.364],
    [0.188, 0.376],
    [0.179, 0.376],
    [0.172, 0.329],
    [0, 0.329],
  ].map(([r, y]) => new Vector2(r, y)),
  36,
);

let foliage;
function leafMaterial() {
  return (foliage ??= new MeshStandardMaterial({
    map: canvas(256, 512, (g, w, h) => {
      const fill = g.createLinearGradient(0, 0, w, 0);
      fill.addColorStop(0, "#2f5a2a");
      fill.addColorStop(0.5, "#44763a");
      fill.addColorStop(1, "#2f5a2a");
      g.fillStyle = fill;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#8fae6c";
      g.lineCap = "round";
      g.lineWidth = w * 0.03;
      g.beginPath();
      g.moveTo(w / 2, 0);
      g.lineTo(w / 2, h);
      g.stroke();
      for (let i = 0; i < 9; i++)
        for (const s of [-1, 1]) {
          const y = h * (0.97 - i * 0.105);
          g.lineWidth = w * 0.011;
          g.beginPath();
          g.moveTo(w / 2, y);
          g.quadraticCurveTo(
            w * (0.5 + s * 0.24),
            y - h * 0.045,
            w * (0.5 + s * 0.48),
            y - h * 0.125,
          );
          g.stroke();
        }
    }),
    vertexColors: true,
    roughness: 0.46,
    side: DoubleSide,
  }));
}

export function pottedFig(b, x, y, z, angle) {
  b.shape(planter, x, y, z, 1, 1, 1, 0xd5cfc3, angle);
  b.pole(x, y + 0.331, z, 0.33, 0.012, 0x33271d, 0, 0, 0, t.humus);
  b.shape(figStems, x, y, z, 1, 1, 1, 0x6d5844, angle);
  b.shape(figLeaves, x, y, z, 1, 1, 1, 0xffffff, angle, 0, 0, leafMaterial());
  b.contact(x, z, 0.72, 0.72, y + 0.012);
}

export function loungeBeanBag(b, x, y, z, radius, colour, angle) {
  const s = radius / 0.482;
  b.shape(
    beanBag,
    x,
    y,
    z,
    s,
    s,
    s,
    dyed(colour),
    angle,
    0,
    0,
    finish().fabric,
  );
  b.contact(x, z, radius * 3, radius * 3, y + 0.012, angle);
}
