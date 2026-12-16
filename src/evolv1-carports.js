const steel = 0xc2c7c8;
const stripe = 0xe6e3d8;
const paint = 0.027;

function support(mesh, at, x, z, level, charging) {
  const a = at(x - 0.31, z - 1.29),
    b = at(x - 0.31, z + 1.29);
  const c = at(x + 0.31, z + 1.29),
    d = at(x + 0.31, z - 1.29);
  const side = charging ? "cable" : "foot";
  mesh.wall(a, b, -0.04, 1.03, side);
  mesh.wall(b, c, -0.04, 1.03, "foot");
  mesh.wall(c, d, -0.04, 1.03, side);
  mesh.wall(d, a, -0.04, 1.03, "foot");
  mesh.quad(a, b, c, d, 1.03, 1.03, "foot");
  mesh.collision(at(x, z - 1.03), at(x, z + 1.03), 0.37, -0.04, 1.9);
  // Protect the clearance at head height where the outward arms rake over the bays.
  mesh.collision(at(x, z - 1.79), at(x, z + 2.37), 0.095, -0.04, 2.54);

  function arm(start, end) {
    const r = 0.076;
    const lower = [
      [-r, -r],
      [-r, r],
      [r, r],
      [r, -r],
    ];
    const top = level(end) - 0.51;
    for (let j = 0; j < 4; j++) {
      const [p, q] = lower[j],
        [u, v] = lower[(j + 1) % 4];
      mesh.quad(
        at(x + p, z + start + q),
        at(x + u, z + start + v),
        at(x + u, z + end + v),
        at(x + p, z + end + q),
        1.03,
        top,
        "steel",
      );
    }
  }
  for (const sign of [-1, 1]) {
    arm(sign * 1.08, sign * 5.28);
    arm(sign * 0.86, sign * 0.09);
    if (charging) {
      const f = sign === 1 ? mesh.face(c, d) : mesh.face(a, b);
      for (const center of [0.75, 1.83])
        f.box(center - 0.13, center + 0.13, 1.03, 1.69, -0.18, 0.035, "charger", 0x303d46, true);
    }
  }
}

// A bank of six photovoltaic modules shares one textured surface.
// Rails and the four raking legs under each bank keep the profile in 3D.
function array(mesh, at, l, r, z, stalls, first, chargers = []) {
  const face = mesh.face(at(l, z), at(r, z));
  const level = (d) => 5.33 - d * 0.22;
  const pitch = (r - l) / stalls;
  const a = l - 0.48,
    b = r + 0.48;
  const n = Math.round((b - a) / 12);
  const extent = 6.29;
  const top = level(-extent),
    bottom = level(extent);
  for (let i = 0; i < n; i++) {
    const x = a + ((b - a) * i) / n,
      x1 = a + ((b - a) * (i + 1)) / n;
    for (let j = 0; j < 2; j++) {
      const v = (j - 1) * extent,
        w = j * extent;
      const nw = at(x, z + v),
        ne = at(x1, z + v),
        sw = at(x, z + w),
        se = at(x1, z + w);
      mesh.quad(sw, se, ne, nw, level(w), level(v), "pv");
      mesh.quad(nw, ne, se, sw, level(v) - 0.17, level(w) - 0.17, "rack");
    }
  }
  const nw = at(a, z - extent),
    ne = at(b, z - extent),
    sw = at(a, z + extent),
    se = at(b, z + extent);
  mesh.wall(ne, nw, top - 0.17, top, steel);
  mesh.wall(sw, se, bottom - 0.17, bottom, steel);
  mesh.wall(nw, sw, [top - 0.17, bottom - 0.17], [bottom, top], steel);
  mesh.wall(se, ne, [bottom - 0.17, top - 0.17], [top, bottom], steel);
  for (const d of [-5.28, 0, 5.28])
    face.box(
      -0.42,
      r - l + 0.42,
      level(d) - 0.51,
      level(d) - 0.15,
      d - 0.18,
      d + 0.18,
      steel,
      0xa6abac,
      true,
    );

  for (let i = first; i <= stalls; i += 3) {
    const x = l + pitch * i;
    const active = chargers.includes(i);
    support(mesh, at, x, z, level, active);
    if (active)
      for (let bay of [i - 1, i])
        for (let sign of [-1, 1]) {
          const center = (bay + 0.5) * pitch;
          face.deck(
            center - 0.69,
            center + 0.69,
            sign * 4.34 - 0.69,
            sign * 4.34 + 0.69,
            paint,
            "ev",
          );
        }
  }
  for (let i = 0; i <= stalls; i++) {
    const u = pitch * i;
    const gap = (i - first) % 3 === 0 ? 1.3 : 0.046;
    face.deck(u - 0.045, u + 0.045, -5.47, -gap, paint, stripe);
    face.deck(u - 0.045, u + 0.045, gap, 5.47, paint, stripe);
    if (gap < 1) face.deck(u - 0.045, u + 0.045, -gap, gap, paint, stripe);
    if (i < stalls) {
      const left = (i - first) % 3 === 0 ? 0.315 : 0.045;
      const right = (i + 1 - first) % 3 === 0 ? 0.315 : 0.045;
      face.deck(u + left, u + pitch - right, -0.046, 0.046, paint, stripe);
    }
  }
}

export function carports(mesh, at) {
  for (const z of [56.54, 73.67]) array(mesh, at, -19.67, 59.22, z, 27, 0);
  array(mesh, at, 77.1, 115.49, 56.54, 14, 1, [1, 4, 7, 10]);
  array(mesh, at, 75.9, 110.66, 73.67, 12, 0, [3, 6, 9]);
}
