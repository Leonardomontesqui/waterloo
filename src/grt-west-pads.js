// Region 2024 air photos, fitted to the narrower city roads at GRT stops.
// Each section runs from the asphalt edge to the near edge of the sidewalk.
// Keep the endpoints on the same Float32 grid as the two streamed ribbons.
// prettier-ignore
const pads = {
  // 3183 Westmount / Ottawa
  "1_16": landing([
    [495.682434, 6658.301758, 490.161560, 6656.616211],
    [492.397797, 6669.045898, 486.811554, 6667.425781],
  ]),
  // 1028 Block Line / Kingswood
  "6_19": landing([
    [2456.638672, 7847.916992, 2456.404297, 7857.644043],
    [2462.335205, 7848.608398, 2461.126953, 7858.292969],
    [2467.770264, 7849.268066, 2464.813232, 7857.958008],
  ]),
  // 4095 Ottawa / Fischer-Hallman
  "-1_16": landing([
    [-199.940140, 6522.714844, -201.386978, 6517.987793],
    [-220.938538, 6529.372070, -222.671082, 6523.922363],
  ]),
};

function landing(sections) {
  const [x0, z0] = sections[0],
    [x1, z1] = sections.at(-1);
  const length = Math.hypot(x1 - x0, z1 - z0);
  const dx = (x1 - x0) / length,
    dz = (z1 - z0) / length;
  const vertex = (x, z, y) => [Math.fround(x), Math.fround(z), y];
  const rows = sections.map(([x, z, u, v]) => {
    const w = Math.hypot(u - x, v - z);
    const inset = (d) =>
      vertex(x + ((u - x) * d) / w, z + ((v - z) * d) / w, 0.112);
    return [
      vertex(x, z, 0.022),
      inset(0.028),
      inset(0.215),
      vertex(u, v, 0.019),
    ];
  });
  // Return the two exposed ends of the concrete into the grass.
  function side([a, b, c, d], s) {
    const toe = ([x, z]) => vertex(x + s * dx, z + s * dz, 0);
    return [a, toe(b), toe(c), d];
  }
  rows.unshift(side(rows[0], -0.025));
  rows.push(side(rows.at(-1), 0.025));
  const faces = [];
  for (let i = 1; i < rows.length; i++) {
    const left = rows[i - 1],
      right = rows[i];
    for (let j = 1; j < left.length; j++) {
      const a = left[j - 1],
        b = right[j - 1],
        c = right[j],
        d = left[j];
      if (a !== b) faces.push([a, b, c]);
      if (c !== d) faces.push([a, c, d]);
    }
  }
  return { x0, z0, dx, dz, faces };
}

export function westStopPad(key, path) {
  const pad = pads[key];
  if (!pad) return;
  const { x0, z0, dx, dz, faces } = pad;
  for (const face of faces) {
    for (const [x, z, y] of face) {
      const i = path.point(x, y, z);
      path.index.push(i);
      // The paving scan has three by six panels. Run the joints along the kerb.
      path.uv[2 * i] = ((x - x0) * dx + (z - z0) * dz) / 5.4;
      path.uv[2 * i + 1] = ((z - z0) * dx - (x - x0) * dz - 0.215) / 10.8;
    }
  }
}

export function westStopLevel(x, z) {
  const pad = z > 7800 ? pads["6_19"] : x > 0 ? pads["1_16"] : pads["-1_16"];
  if (Math.abs(x - pad.x0) > 25 || Math.abs(z - pad.z0) > 14) return;
  for (const [a, b, c] of pad.faces) {
    const dx = x - a[0],
      dz = z - a[1];
    const bx = b[0] - a[0],
      bz = b[1] - a[1];
    const cx = c[0] - a[0],
      cz = c[1] - a[1];
    const det = bx * cz - cx * bz;
    const u = (dx * cz - cx * dz) / det,
      v = (bx * dz - dx * bz) / det;
    if (u >= -1e-8 && v >= -1e-8 && u + v <= 1.00000001)
      return a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]);
  }
}
