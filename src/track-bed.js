import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
} from "three";
import { location } from "./island.js";
import { parkCentre } from "./ion-park.js";
import { ballastProfile } from "./park-rail.js";
import { crossingRise } from "./east-grade.js";

// The car solver and both edges of the rail head use the same arc-length
// table. An unbroken span on a tangent can be far longer than one in the
// turn onto University Avenue. Keep its chord within a fraction of a head.
export function trackSpans(line) {
  const cuts = [0];
  function split(d, end) {
    const a = line.sample(d),
      c = line.sample(end);
    if (end - d > 0.75) {
      for (let i = 1; i < 8; i++) {
        const t = i / 8;
        const p = line.sample(d + (end - d) * t);
        if (
          Math.abs(p.y - (a.y + (c.y - a.y) * t)) > 0.003 ||
          Math.hypot(p.x - a.x - (c.x - a.x) * t, p.z - a.z - (c.z - a.z) * t) >
            0.009
        ) {
          const mid = (d + end) / 2;
          split(d, mid);
          split(mid, end);
          return;
        }
      }
    }
    cuts.push(end);
  }
  for (let d = 0; d < line.length; d += 24)
    split(d, Math.min(d + 24, line.length));
  return cuts;
}

// Local coordinates of the foot, web and burnished head, in metres.
// Each pair describes an exposed edge and its finish. The foot disappears
// into the concrete ties. The uninterrupted top catches light on the bend.
const oxide = 0x643e2b,
  shoulder = 0x815238,
  seat = 0x392d27,
  glint = 0xc5bfaf;
const profile = [
  [-0.072, 0.045, seat],
  [-0.066, 0.084, shoulder],
  [-0.014, 0.091, oxide],
  [-0.014, 0.122, shoulder],
  [-0.035, 0.135, 0x966342],
  [-0.034, 0.154, glint],
  [0.034, 0.154, 0x966342],
  [0.035, 0.135, shoulder],
  [0.014, 0.122, oxide],
  [0.014, 0.091, shoulder],
  [0.066, 0.084, seat],
  [0.072, 0.045],
];
const simple = [
  [-0.049, 0.016, oxide],
  [-0.034, 0.154, glint],
  [0.034, 0.154, oxide],
  [0.049, 0.016],
];

// West of the island the freight line steps away from the platform.
// The two diverging rail heads share the same sleepers. Use station chainage
// rather than world Z so both tapers terminate squarely on the curve.
export function freightOffset(s) {
  if (s < -11.5 || s > 94) return 0;
  const t = Math.min(1, (s + 11.5) / 12, (94 - s) / 12);
  return -0.39 * t * (2 - t);
}

// At Seagram the additional pair is already clear of the passenger
// running line before the road, and merges beyond the south crossing.
function freightAt(s, park) {
  if (park) {
    const t = Math.max(0, Math.min(1, (s + 39) / 13, (99 - s) / 13));
    return -0.39 * t * (2 - t);
  }
  return freightOffset(s);
}

function stationAt(line, s) {
  let lo = line.station - 82,
    hi = line.station + 102;
  for (let k = 0; k < 18; k++) {
    const d = (lo + hi) / 2;
    const p = line.sample(d);
    if (location(p.x, p.z)[0] > s) hi = d;
    else lo = d;
  }
  return (lo + hi) / 2;
}

export function trackBed(b, line, west) {
  const metal = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0.42,
  });
  let vertices = [],
    colors = [],
    indices = [];
  const rgb = new Color();
  function finish() {
    if (!indices.length) return;
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingBox();
    const mesh = new Mesh(g, metal);
    mesh.name = "Running rails";
    mesh.receiveShadow = true;
    b.group.add(mesh);
    vertices = [];
    colors = [];
    indices = [];
  }
  function section(d) {
    const p = line.sample(d);
    const forward = line.sample(d + 0.14).sub(line.sample(d - 0.14));
    const span = Math.hypot(forward.x, forward.z);
    const x = forward.z / span,
      z = -forward.x / span;
    return {
      p,
      x,
      z,
      s:
        d > line.park - 164
          ? d - line.park + parkCentre
          : location(p.x, p.z)[0],
      park: d > line.park - 164,
      at: (r, y) => [p.x + x * r, p.y + y, p.z + z * r],
    };
  }
  const steps = trackSpans(line);
  const breaks = [-11.5, -9, -6, -3, 0.5, 2.1, 76.8, 82, 85.5, 88.5, 91.5, 94];
  for (const s of breaks) steps.push(stationAt(line, s));
  for (const s of [-39, -36, -33, -30, -26, 0, 79.06, 86, 89, 92, 95, 99])
    steps.push(line.park - parkCentre + s);
  steps.sort((a, b) => a - b);

  let a = section(steps[0]);
  for (let j = 1; j < steps.length; j++) {
    const c = section(steps[j]);
    if (Math.floor(a.p.z / 75) !== Math.floor(c.p.z / 75)) finish();
    // Z is positive along the track. Walking the section from left to
    // right gives an upward cap and outward web normals on both sides.
    function strip(l0, h0, l1, h1, color, r0 = l0, r1 = l1) {
      const n = vertices.length / 3;
      vertices.push(
        ...a.at(l0, h0),
        ...c.at(r0, h0),
        ...c.at(r1, h1),
        ...a.at(l1, h1),
      );
      indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
      rgb.setHex(color);
      for (let k = 0; k < 4; k++) colors.push(rgb.r, rgb.g, rgb.b);
    }
    const shape = a.p.z > -210 && a.p.z < 188 ? profile : simple;
    const s = (a.s + c.s) / 2;
    const deflect = west && a.park === c.park && freightAt(s, a.park) !== 0;
    for (const k of [-0.717, 0.717]) {
      for (let i = 1; i < shape.length; i++) {
        const [l, h, color] = shape[i - 1],
          [r, y] = shape[i];
        strip(k + l, h, k + r, y, color);
      }
      if (deflect) {
        const l = k + freightAt(a.s, a.park),
          r = k + freightAt(c.s, c.park);
        // A switch blade tapers into the side of the running rail.
        // Slightly lower, weathered freight stock never shares a top face.
        strip(l - 0.035, 0.077, l - 0.035, 0.15, oxide, r - 0.035, r - 0.035);
        strip(l - 0.035, 0.15, l + 0.035, 0.15, 0x998269, r - 0.035, r + 0.035);
        strip(l + 0.035, 0.15, l + 0.035, 0.077, oxide, r + 0.035, r + 0.035);
      }
    }
    // Dark ribbed infill at each platform, flush except for the flangeways.
    if (
      a.park === c.park &&
      (a.park ? s > 0 && s < 79.06 : s > 2.1 && s < 76.8)
    ) {
      const tracks = west ? [-1.107, -0.717, 0.327, 0.717] : [-0.717, 0.717];
      const pads = [
        -1.486,
        ...tracks.flatMap((r) => [r - 0.089, r + 0.089]),
        1.49,
      ];
      for (let k = 0; k < pads.length; k += 2)
        strip(
          pads[k],
          0.142,
          pads[k + 1],
          0.142,
          k === 0 ? 0x312e2d : 0x292725,
        );
    }
    a = c;
  }
  finish();
}

// Far ties expose only the concrete crown. Close to the stations the two
// bevels sink into the gravel. No bottoms or end caps are visible from the
// train, and no ties are drawn beneath the crossing tables or infill.
export function trackTies(b, lines, stone) {
  const m = stone.clone();
  m.color.set(0xb1abaa);
  for (const [side, line] of lines.entries()) {
    for (let d = 0; d < line.length; d += 0.61) {
      const p = line.sample(d);
      const park = d > line.park - 164;
      const s = park ? d - line.park + parkCentre : location(p.x, p.z)[0];
      if (
        park
          ? s > -23.9 && s < 85.4
          : (s > 2.1 && s < 76.8) || crossingRise(p.x, p.z) > 0.09
      )
        continue;
      const v = line
        .sample(d + 0.305)
        .sub(line.sample(d - 0.305))
        .normalize();
      const w = 1 / Math.hypot(v.x, v.z);
      const left = -1.258 + (side ? 0 : freightAt(s, park));
      const close = park ? s > -84 && s < 144 : p.z > -211 && p.z < 177;
      const tiePoint = (r, t, y) => [
        p.x + v.z * w * r + v.x * t,
        p.y + y + v.y * t,
        p.z - v.x * w * r + v.z * t,
      ];
      const crown = (start, end, h0, h1) => {
        const q = [
          tiePoint(left, start, h0),
          tiePoint(left, end, h1),
          tiePoint(1.258, end, h1),
          tiePoint(1.258, start, h0),
        ];
        b.face(
          q,
          m,
          q.map(([x, , z]) => [x, z]),
        );
      };
      crown(-0.097, 0.097, 0.074, 0.074);
      if (close) {
        crown(-0.126, -0.097, 0.013, 0.074);
        crown(0.097, 0.126, 0.074, 0.013);
      }
    }
  }
}

// The gravel continues between the two tracks. A single section cuts out
// the strip of turf that used to show below the centre posts. The shoulder
// falls away just beyond the ends of the ties.
export function trackBallast(b, [west, east], material) {
  const xs = [west, east].map((line) =>
    trackSpans(line).map((d) => line.sample(d).z),
  );
  const lo = Math.max(xs[0][0], xs[1][0]),
    hi = Math.min(xs[0].at(-1), xs[1].at(-1));
  const stops = xs
    .flat()
    .filter((z) => z >= lo && z <= hi)
    .sort((a, b) => a - b);
  function rim(line, z, sign) {
    let left = 0,
      right = line.length;
    for (let k = 0; k < 18; k++) {
      const d = (left + right) / 2;
      if (line.sample(d).z < z) left = d;
      else right = d;
    }
    const d = (left + right) / 2,
      p = line.sample(d);
    const f = line.sample(d + 0.21).sub(line.sample(d - 0.21));
    const shift = (sign * Math.hypot(f.x, f.z)) / f.z;
    return ballastProfile.map(([offset, height]) => [
      p.x + offset * shift,
      p.y + height,
      z,
    ]);
  }
  let prev;
  for (const z of stops) {
    if (prev && z - prev[0][2] < 0.25 && z !== hi) continue;
    const row = [...rim(west, z, -1).reverse(), ...rim(east, z, 1)];
    if (prev)
      for (let i = 0; i < 3; i++) {
        const p = [prev[i], row[i], row[i + 1], prev[i + 1]];
        b.face(
          p,
          material,
          p.map(([x, , z]) => [x, z]),
        );
      }
    prev = row;
  }
}
