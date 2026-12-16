import { research, northfield, northfieldGrade } from "./ion-north-route.js";
import { nearest, railSection, trackMesh } from "./ion-north-track-mesh.js";
import { northWire } from "./ion-north-track-wire.js";

// Paired cross sections. Distances increase towards campus, with zero
// at the existing rail joint. The two trail crossings are staggered.
function sections(lines) {
  const station = (name, site, s, t = s) =>
    lines.map((line, i) => line[name] + (i ? t : s) - site.centre);
  const nf = (s) => station("northfield", northfield, s);
  const rt = (s, t) => station("research", research, s, t);
  const across = (x, z, a = x, b = z) =>
    lines.map((line, i) => nearest(line, i ? a : x, i ? b : z));
  const cuts = [
    [lines.map((l) => l.king), "street"],
    [across(1695, -2663), "bridge"],
    [across(1580, -2660), "street"],
    [
      lines.map((line) => {
        let lo = line.northfield - 67;
        let hi = line.northfield;
        for (let i = 0; i < 23; i++) {
          const mid = (lo + hi) / 2;
          const p = line.sample(mid);
          if (northfield.location(p.x, p.z)[0] < -29) lo = mid;
          else hi = mid;
        }
        return (lo + hi) / 2;
      }),
      "apron",
    ],
    [nf(-3.4), "northfield"],
    [nf(0), "northfield"],
    [nf(77), "northfield"],
    [nf(82), "open"],
    [nf(120), "open"],
    [nf(134), "open"],
    [nf(148), "open"],
    [nf(162), "open"],
    [nf(168), "open"],
    [across(929.55, -1731.5, 930.31, -1725.24), "walk"],
    [across(924.84, -1727.55, 923.19, -1719.28), "open"],
    [across(745.31, -1554.74, 752.17, -1554.68), "walk"],
    [across(741.85, -1550.02, 748.29, -1549.38), "open"],
    [across(697.5, -1494.43), "road"],
    [across(652.76, -1430.0), "open"],
    [rt(-23), "open"],
    [rt(-16), "open"],
    [rt(-9), "open"],
    [rt(-3.45), "ramp"],
    [rt(0), "island"],
    [rt(79.9), "ramp"],
    [rt(83.33), "open"],
    [rt(90), "open"],
    [rt(97), "open"],
    [rt(103), "open"],
    [[0, 0]],
  ];
  return cuts;
}

function face(b, material, a, c, d, e) {
  const p = [a, c, d, e];
  b.face(
    p,
    material,
    p.map(([x, , z]) => [x, z]),
  );
}

function joinStreet(row) {
  const point = row.at;
  // The embedded rail polygons in King Street share a 20 mm grid.
  row.at = (r, h) => {
    const [x, y, z] = point(r, h);
    return [Math.round(x * 50) / 50, y, Math.round(z * 50) / 50];
  };
}

function joinApron(row) {
  const [s, r] = northfield.location(row.p.x, row.p.z);
  if (Math.abs(s + 29) > 5) return;
  const weight = 1 - Math.abs(s + 29) / 5;
  const cosine = northfield.dz * row.x - northfield.dx * row.z;
  const point = row.at;
  row.at = (u, h) => {
    const [x, z] = northfield.point(s, r + u / cosine);
    const [a, y, b] = point(u, h);
    return [a + weight * (x - a), y, b + weight * (z - b)];
  };
}

function steel(mesh, a, b, open, freight, branch = false) {
  const gauge = (q) =>
    branch ? 0.7525 : 0.717 + 0.0355 * Math.min(1, -q.d / 22);
  function run(l, r, h, low, color, inset) {
    const w = b.d === 0 ? 0.034 : 0.035;
    mesh.quad(
      a.at(l - 0.035, h),
      b.at(r - w, h),
      b.at(r + w, h),
      a.at(l + 0.035, h),
      color,
    );
    for (const sign of [-1, 1]) {
      const points = [
        a.at(l + sign * 0.049, low),
        b.at(r + sign * 0.049, low),
        b.at(r + sign * w, h),
        a.at(l + sign * 0.035, h),
      ];
      if (sign > 0) points.reverse();
      mesh.quad(...points, 0x724732);
    }
    if (inset)
      mesh.quad(
        a.at(l - 0.092, h - 0.008),
        b.at(r - 0.092, h - 0.008),
        b.at(r + 0.092, h - 0.008),
        a.at(l + 0.092, h - 0.008),
        0x292725,
      );
  }
  for (const side of [-1, 1]) {
    const l = side * gauge(a),
      r = side * gauge(b);
    run(
      l,
      r,
      branch ? 0.15 : 0.154,
      0.016,
      branch ? 0x908271 : 0xbcb7aa,
      !open,
    );
    if (freight) {
      const offset = (s) =>
        -0.39 * Math.min(1, (s + 23) / 19.55, (103 - s) / 19.67);
      run(l + offset(a.rt), r + offset(b.rt), 0.15, 0.04, 0x94816a, false);
    }
  }
}

// The Waterloo Spur branches away from the west running line at the
// north end of the yard. Share the long bearers until both sets clear.
function turnout(s) {
  const t = Math.max(0, Math.min(1, (s - 120) / 48));
  return 4.15 * (1 - t * t * (3 - 2 * t));
}

function ties(mesh, line, start, end, west) {
  const spacing = 0.66;
  for (let j = Math.ceil(start / spacing); j * spacing < end; j++) {
    const d = j * spacing;
    const p = railSection(line, d);
    const branch = west ? turnout(d - line.northfield + northfield.centre) : 0;
    const width =
      west && Math.abs(d - line.research) < 77
        ? -1.48
        : -1.253 - (branch < 2.68 ? branch : 0);
    const value = [0xb3ada2, 0xb7b1a5, 0xbab3a6, 0xb2aca1][j & 3];
    const top = (r, s, y = 0.066) => p.at(r, y, s);
    mesh.quad(
      top(width, -0.1),
      top(width, 0.1),
      top(1.253, 0.1),
      top(1.253, -0.1),
      value,
      true,
    );
    for (const sign of [-1, 1]) {
      const s = sign * 0.1;
      const left = sign < 0 ? width : 1.253;
      const right = sign < 0 ? 1.253 : width;
      mesh.quad(
        top(left, s, 0.014),
        top(left, s),
        top(right, s),
        top(right, s, 0.014),
        0x7e766c,
        true,
      );
    }
  }
}

function transition(q) {
  return Math.max(0, Math.min(1, (-q.p.y - 0.006) / 0.112));
}

function platform(b, mesh, t, a, c, i, mode) {
  const sign = i ? 1 : -1;
  const left = i ? -1.51 : -1.74,
    right = i ? 1.74 : 1.51;
  const height = mode === "northfield" ? 0.13 : 0.142;
  const p = a.at(left, height),
    q = c.at(left, height);
  const u = c.at(right, height),
    v = a.at(right, height);
  if (mode === "island") mesh.quad(p, q, u, v, 0x373331);
  else face(b, t.path, p, q, u, v);
  const edge = sign * 1.74;
  const points = [
    a.at(edge, 0.005),
    c.at(edge, 0.005),
    c.at(edge, height),
    a.at(edge, height),
  ];
  if (sign > 0) points.reverse();
  mesh.quad(...points, 0x605950);
}

function guideway(b, mesh, t, a, c, i, mode) {
  const sign = i ? 1 : -1;
  const flat = mode === "street";
  const road = mode === "road" || mode === "bridge";
  function side(q, r, h) {
    if (q.d !== 0) return q.at(r, h);
    // The campus ballast is cut perpendicular to world Z.
    const dz = q.end - q.p.z;
    return [q.p.x + (r - q.z * dz) / q.x, q.p.y + h, q.end];
  }
  function edge(q, outside = false) {
    const k = flat ? 1 : road ? transition(q) : 0;
    const shift = i || q.nf < 81.99 ? 0 : turnout(q.nf);
    const width = (shift + (outside ? 2.17 : 1.89)) * (1 - k) + k * 1.6;
    const height = outside ? -0.056 : 0.018 + 0.124 * k;
    return side(q, sign * width, height);
  }
  const slab =
    flat || mode === "walk" || (road && transition(a) + transition(c) > 1);
  const mid = (q) =>
    side(
      q,
      -sign * (flat ? 1.6 : 1.38),
      mode === "walk"
        ? 0.142
        : 0.018 + 0.124 * (flat ? 1 : road ? transition(q) : 0),
    );
  const inner = [mid(a), mid(c)];
  const outer = [edge(a), edge(c)];
  if (mode === "walk") {
    outer[0][1] = a.p.y + 0.142;
    outer[1][1] = c.p.y + 0.142;
  }
  const crown = [outer[0], outer[1], inner[1], inner[0]];
  if (i) crown.reverse();
  face(b, slab ? t.path : t.ballast, ...crown);
  const shoulder = [edge(a, true), edge(c, true), outer[1], outer[0]];
  if (i) shoulder.reverse();
  face(b, slab ? t.path : t.ballast, ...shoulder);
  return inner;
}

function apron(b, t) {
  const profile = [
    [-29, 9.65],
    [-24, 7.59],
    [-19, 6.26],
    [-14, 5.61],
    [-9, 5.55],
  ];
  const edge = (s) => {
    const j = Math.min(3, Math.floor((s + 29) / 5));
    const [start, width] = profile[j];
    return width + (profile[j + 1][1] - width) * Math.min(1, (s - start) / 5);
  };
  const point = (s, r) => {
    const [x, z] = northfield.point(s, r);
    return [x, 0.13 + northfieldGrade(s) * (0.106 / 0.118), z];
  };
  for (let s = -29; s < -9; s++)
    face(
      b,
      t.path,
      point(s, -9.72),
      point(s + 1, -9.72),
      point(s + 1, edge(s + 1)),
      point(s, edge(s)),
    );
  face(
    b,
    t.path,
    point(-9, -9.72),
    point(-3.4, -9.72),
    point(-3.4, 5.55),
    point(-9, 5.55),
  );
}

function spur(b, mesh, t, line) {
  const [end] = northfield.location(1358.9, -2682.9);
  function section(s) {
    if (s > 82) {
      const row = railSection(line, line.northfield + s - northfield.centre);
      return { at: (r, y, offset) => row.at(r - turnout(s), y, offset) };
    }
    const h = s < -56 ? (-0.118 * (s - end)) / (-56 - end) : northfieldGrade(s);
    const t = Math.min(1, (s - end) / (-31 - end));
    const r = -7.96 + 2.511 * (1 - t) * (1 - t);
    return {
      at: (u, y, offset = 0) => {
        const [x, z] = northfield.point(s + offset, r + u);
        return [x, h + y, z];
      },
    };
  }
  const cuts = [end, -56, -29, -3.4, 82, 120, 168];
  for (let j = 1; j < cuts.length; j++) {
    const start = cuts[j - 1],
      stop = cuts[j];
    const pieces = Math.ceil(
      (stop - start) / (start < -3.4 || start >= 120 ? 1.5 : 9),
    );
    let a = section(start);
    for (let k = 1; k <= pieces; k++) {
      const c = section(start + ((stop - start) * k) / pieces);
      const open = start >= -3.4;
      steel(mesh, a, c, open, false, true);
      if (stop <= -29 || start === -3.4) {
        const material = open ? t.ballast : t.path;
        const h = open ? 0.018 : 0.142;
        const w = open ? 1.76 : 1.6;
        face(b, material, a.at(-w, h), c.at(-w, h), c.at(w, h), a.at(w, h));
      }
      a = c;
    }
  }
  for (let s = -3.1; turnout(s) >= 2.68; s += 0.66) {
    const { at } = section(s);
    mesh.quad(
      at(-1.25, 0.063, -0.1),
      at(-1.25, 0.063, 0.1),
      at(1.25, 0.063, 0.1),
      at(1.25, 0.063, -0.1),
      0x9e9181,
      true,
    );
  }
}

export function northTrack(b, lines, textures, anchors) {
  const mesh = trackMesh(b);
  const t = { ballast: textures.ballast, path: textures.path.clone() };
  t.path.polygonOffsetUnits = -9;
  const cuts = sections(lines);
  function section(distances) {
    return lines.map((line, i) => {
      const row = railSection(line, distances[i]);
      if (row.d === 0) row.end = lines[1].sample(0).z;
      if (row.d === line.king) joinStreet(row);
      if (row.d < line.northfield && row.d > line.northfield - 80)
        joinApron(row);
      row.rt = row.d - line.research + research.centre;
      row.nf = row.d - line.northfield + northfield.centre;
      return row;
    });
  }
  function segment(a, c, mode) {
    const width = c[0].d - a[0].d;
    if (width > 0.6) {
      const mid = section(a.map((p, i) => (p.d + c[i].d) / 2));
      if (
        width > 16 ||
        mid.some(
          ({ p }, i) =>
            Math.abs(p.y - (a[i].p.y + c[i].p.y) * 0.5) > 0.0018 ||
            Math.hypot(
              p.x - (a[i].p.x + c[i].p.x) * 0.5,
              p.z - (a[i].p.z + c[i].p.z) * 0.5,
            ) > 0.005,
        )
      ) {
        segment(a, mid, mode);
        segment(mid, c, mode);
        return;
      }
    }
    const island =
      mode === "ramp" || mode === "island" || mode === "northfield";
    const exposed =
      mode === "open" ||
      ((mode === "bridge" || mode === "road") &&
        transition(a[0]) + transition(c[0]) < 1);
    const inner = [];
    for (let i = 0; i < 2; i++) {
      const s = (a[i].rt + c[i].rt) / 2;
      const eastEnd = i && mode === "ramp" && s > research.length;
      steel(mesh, a[i], c[i], exposed || eastEnd, !i && s > -23 && s < 103);
      if (mode === "apron") continue;
      if (island && !eastEnd) platform(b, mesh, t, a[i], c[i], i, mode);
      else inner.push(guideway(b, mesh, t, a[i], c[i], i, mode));
    }
    if (inner.length === 2 && mode !== "street")
      face(
        b,
        exposed && mode !== "bridge" ? t.ballast : t.path,
        inner[0][0],
        inner[0][1],
        inner[1][1],
        inner[1][0],
      );
  }
  for (let j = 0; j < cuts.length - 1; j++) {
    const [at, mode] = cuts[j],
      end = cuts[j + 1][0];
    segment(section(at), section(end), mode);
    lines.forEach((line, i) => {
      if (mode === "open") ties(mesh, line, at[i], end[i], !i);
      if (mode === "bridge" || mode === "road") {
        const margin = mode === "bridge" ? 18.1 : 0;
        if (margin) ties(mesh, line, at[i] + margin, end[i] - margin, false);
      }
    });
  }
  apron(b, t);
  spur(b, mesh, t, lines[0]);
  northWire(b, lines, mesh, anchors);
  mesh.finish();
}
