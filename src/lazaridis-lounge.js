export const sofas = [
  [9.9, 4.03, 0.81],
  [19.42, 4.03, 4.18],
];
export const labs = [
  [40.92, -3.53],
  [47.12, -3.53],
  [40.92, 2.04],
  [47.12, 2.04],
];

export function loungeSeat(chair) {
  for (const [x, z, a] of sofas) {
    for (let i = 0; i < 7; i++) {
      const t = a + (i + 0.5) * 0.666;
      const dx = Math.cos(t),
        dz = Math.sin(t);
      chair(
        x + 2.18 * dx,
        z + 2.18 * dz,
        0.533,
        -Math.PI / 2 - t,
        x + 1.231 * dx,
        z + 1.231 * dz,
      );
    }
  }
  for (const [x, z] of labs) {
    for (let i = 0; i < 3; i++) {
      const t = (i * 2 * Math.PI) / 3;
      const u = x + 1.147 * Math.sin(t),
        v = z + 1.147 * Math.cos(t);
      for (const k of [-1, 1]) {
        const dx = k * Math.cos(t),
          dz = -k * Math.sin(t);
        chair(
          u + 0.701 * dx,
          v + 0.701 * dz,
          0.54,
          t - (k * Math.PI) / 2,
          u + 1.464 * dx,
          v + 1.464 * dz,
        );
      }
    }
  }
  for (const c of [-1.53, 10.91, 23.29])
    for (const v of c < 0 ? [-1.13, 9.46] : [9.46]) {
      const dir = v < 0 ? 1 : -1;
      for (const dx of [-2.531, -1.507, -0.483, 0.541, 1.565])
        chair(c + dx, v, 0.591, dir > 0 ? Math.PI : 0, c + dx, v + 0.756 * dir);
    }
  for (const c of [-3.8, 2.68, 9.16, 15.64, 22.12])
    for (const k of [-1, 1]) {
      const approach = c + k * 2.804;
      if (approach < -6 || approach > 24.6) continue;
      for (const v of [22.72, 24.92])
        chair(c + 1.571 * k, v, 0.551, v < 23 ? 0 : Math.PI, approach, v);
    }
  for (const v of [23.07, 24.29, 25.51, 26.73])
    chair(-16.35, v, 0.537, Math.PI / 2, -15.4, v);
}
