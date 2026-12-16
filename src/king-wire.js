import { MeshStandardMaterial } from "three";
import { signalFaces } from "./allen-wire-signals.js";
import { frontageMesh } from "./king-student-mesh.js";

const zinc = 0x9fa7aa,
  steel = 0x757f82,
  graphite = 0x555859;
const black = 0x232629,
  sleeve = 0x93472d,
  yellow = 0xd69c33;
const hardware = new MeshStandardMaterial({ vertexColors: true, metalness: 0.16, roughness: 0.66 });

export function offset([x, z], angle, r, along = 0) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [x + r * c + along * s, z - r * s + along * c];
}

function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function fittings(mesh) {
  // A triangular wire stays visible when seen directly from below.
  function bar(a, y, b, top, radius, tint, sides = 3, tip = radius) {
    const dx = b[0] - a[0],
      dy = top - y,
      dz = b[1] - a[1];
    const span = Math.hypot(dx, dz),
      length = Math.hypot(span, dy);
    const x = span ? dz / span : 1,
      z = span ? -dx / span : 0;
    const cap = [];
    let p, q, h;
    for (let i = 0; i <= sides; i++) {
      const angle = i * ((Math.PI * 2) / sides);
      const u = Math.cos(angle),
        v = Math.sin(angle) / length;
      const r = x * u + z * dy * v,
        s = z * u - x * dy * v;
      const lo = [a[0] + r * radius, a[1] + s * radius];
      const hi = [b[0] + r * tip, b[1] + s * tip];
      const rise = v * span;
      if (i)
        mesh.quad(
          p,
          lo,
          hi,
          q,
          [y + h * radius, y + rise * radius],
          [top + rise * tip, top + h * tip],
          tint,
        );
      if (sides === 8 && i) cap.push(hi);
      p = lo;
      q = hi;
      h = rise;
    }
    if (cap.length) mesh.cap(cap, top, tint);
  }

  function mast(p, top, radius, tint, base = 0.019) {
    bar(p, base - 0.025, p, base + 0.1, radius * 1.52, 0x9f9e93, 8, radius * 1.45);
    bar(p, base + 0.09, p, base + 0.154, radius * 1.35, 0x43464a, 8);
    bar(p, base + 0.145, p, top, radius, tint, 8, radius * 0.66);
    mesh.collision(p, p, radius * 1.37, base - 0.1, top);
  }

  function box(p, yaw, w, d, y, h, color) {
    const face = mesh.face(offset(p, yaw, -w / 2), offset(p, yaw, w / 2));
    face.box(0, w, y - h / 2, y + h / 2, -d / 2, d / 2, color, color, true);
  }
  return { bar, mast, box };
}

// The contact wire is level while the messenger sags between supports.
function span(bar, a, b) {
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10));
  bar(a, 5.592, b, 5.592, 0.017, black);
  let prev = a,
    height = 6.249;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const p = mix(a, b, k),
      y = 6.249 - 1.04 * k * (1 - k);
    bar(prev, height, p, y, 0.013, 0x464949);
    if (i < n) bar(p, 5.592, p, y, 0.011, 0x52504d);
    prev = p;
    height = y;
  }
}

function arm(bar, p, yaw, r) {
  const at = (k) => offset(p, yaw, r * k);
  const contact = at(1),
    end = at(1 + 0.28 / Math.abs(r));
  bar(p, 6.42, end, 6.42, 0.042, zinc, 5);
  bar(p, 4.97, contact, 6.42, 0.04, zinc, 5);
  for (const y of [4.97, 6.42]) {
    const rise = 6.42 - y;
    bar(at(0.09), y + rise * 0.09, at(0.155), y + rise * 0.155, 0.063, sleeve, 6);
  }
  bar(contact, 6.42, contact, 6.21, 0.04, graphite, 5);
  bar(at(0.53), 5.739, at(1.08), 5.68, 0.023, steel);
  bar(at(1.08), 5.68, contact, 5.592, 0.023, black);
  bar(contact, 6.42, at(1.08), 5.68, 0.012, graphite);
  return contact;
}

function lights({ bar, box }, p, yaw, y) {
  for (const side of [-1, 1]) {
    const q = offset(p, yaw, side * 2.42),
      tip = offset(p, yaw, side * 3.28);
    bar(p, y - 1.16, q, y - 0.06, 0.065, zinc, 5);
    bar(q, y - 0.06, tip, y, 0.052, zinc, 5);
    box(tip, yaw, 0.89, 0.34, y, 0.129, steel);
    box(tip, yaw, 0.66, 0.293, y - 0.08, 0.047, 0xe0e3d9);
  }
}

function junction(mesh, { bar, mast, box }, faces, crossing, origin, yaw, corners, north, south) {
  function head(column, p, angle, y) {
    const walk = column >= 2;
    const w = walk ? 0.43 : 0.472,
      h = walk ? 0.452 : 1.217;
    const d = walk ? 0.226 : 0.194;
    const at = (r, t) => offset(p, angle, r, t);
    box(p, angle, w, d, y, h, walk ? black : yellow);
    const front = d / 2 + 0.007;
    faces.lamp(crossing, column, at(-w / 2, front), at(w / 2, front), y - h / 2, y + h / 2);
    if (walk) {
      box(at(0, 0.076), angle, 0.45, 0.38, y + 0.235, 0.041, black);
      return;
    }
    for (const row of [-0.355, 0, 0.355]) {
      const centre = y + row;
      const path = [
        [-0.132, -0.01],
        [-0.116, 0.08],
        [-0.055, 0.129],
        [0.055, 0.129],
        [0.116, 0.08],
        [0.132, -0.01],
      ];
      for (let i = 1; i < path.length; i++) {
        const [l, a] = path[i - 1],
          [r, b] = path[i];
        mesh.quad(
          at(l, 0.104),
          at(r, 0.104),
          at(r, 0.26),
          at(l, 0.26),
          [centre + a, centre + b],
          [centre + b, centre + a],
          black,
        );
      }
    }
  }

  function corner(p, angle, reach, column) {
    mast(p, 6.16, 0.113, zinc);
    const bend = offset(p, angle, reach * 0.68);
    const end = offset(p, angle, reach);
    bar(p, 4.98, bend, 5.68, 0.075, zinc, 6, 0.059);
    bar(bend, 5.68, end, 5.79, 0.059, zinc, 6);
    box(end, angle, 0.13, 0.132, 5.75, 0.399, graphite);
    head(column, offset(end, angle, 0, 0.147), angle, 5.75);
    const walk = angle + (Math.sign(reach) * Math.PI) / 2;
    bar(p, 2.801, offset(p, walk, 0, 0.245), 2.801, 0.046, steel, 5);
    head(3 - column, offset(p, walk, 0, 0.29), walk, 2.801);
    box(offset(p, walk, 0, 0.15), walk, 0.142, 0.115, 1.17, 0.258, yellow);
    box(offset(p, walk, 0, 0.208), walk, 0.083, 0.023, 1.19, 0.109, black);
  }

  for (const [u, v, r, t, a, b] of corners) {
    const sign = Math.sign(u * v);
    if (a) corner(offset(origin, yaw, u, v), yaw + (v > 0 ? Math.PI : 0), a * sign, 0);
    if (b) corner(offset(origin, yaw, r, t), yaw - (Math.sign(r) * Math.PI) / 2, -b * sign, 1);
  }
  for (const p of [north, south]) {
    const angle = p === north ? yaw : yaw + Math.PI;
    const y = 4.36;
    bar(p, y, offset(p, angle, 0, 0.28), y, 0.047, steel, 5);
    head(0, offset(p, angle, 0, 0.329), angle, y);
  }
}

export function wireBuilder(group, edges, map) {
  const mesh = frontageMesh(group, edges, { material: hardware });
  const kit = fittings(mesh);
  const faces = signalFaces(group, map);
  return {
    mast(p, top, radius, base) {
      kit.mast(p, top, radius, zinc, base);
    },
    carry(last, p, yaw, west, east, height, base, radius = 0.15) {
      kit.mast(p, height ? height - 0.92 : 7.68, radius, base ? graphite : zinc, base ?? 0.024);
      for (const r of [west, east]) {
        const contact = arm(kit.bar, p, yaw, r);
        const index = r < 0 ? 0 : 1;
        span(kit.bar, last[index], contact);
        last[index] = contact;
      }
      if (height) lights(kit, p, yaw, height);
    },
    conductor(a, b) {
      span(kit.bar, a, b);
    },
    junction(...site) {
      junction(mesh, kit, faces, ...site);
    },
    finish(name) {
      mesh.finish(name).castShadow = false;
      faces.finish();
    },
  };
}
