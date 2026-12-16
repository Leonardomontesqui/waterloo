export const caseRooms = [5.36, 23.8, 42.24];
export const caseFocus = -16.01;
export const caseRows = [6, 6, 9, 11, 13, 14, 14].map((count, i) => {
  const r = 3.25 + i * 1.34;
  const start = Math.asin(0.94 / (r - 0.83));
  const end = Math.min(
    i === 0 ? 1.31 : 0.929,
    Math.asin(Math.min(1, 7.45 / r)),
  );
  return { r, start, end, count, y: 0.08 + 0.135 * i };
});

export function casePosition(center, r, angle) {
  return [center + r * Math.sin(angle), caseFocus - r * Math.cos(angle)];
}

export function caseLevel(u, v) {
  if (v <= -28.7 || v >= -13.4 || u < -3.86 || u >= 51.46) return;
  const center = caseRooms[Math.floor((u + 3.86) / 18.44)];
  const dz = caseFocus - v;
  const d = Math.min(Math.hypot(u - center, dz), dz / 0.58);
  const riser = Math.round((d - 2.3) / 1.34);
  if (riser < 1) return caseRows[0].y;
  if (riser > 6) return caseRows[6].y;
  const up = Math.max(0, Math.min(1, 0.5 + (d - 2.3 - 1.34 * riser) / 0.27));
  return caseRows[riser - 1].y + 0.135 * up;
}

export function caseChairs(chair) {
  for (const center of caseRooms) {
    for (const { r, start, end, count, y } of caseRows) {
      const half = (end - start) / (2 * count);
      for (const sign of [-1, 1]) {
        for (const [a, approach] of [
          [start + half, Math.asin(0.47 / r)],
          [end - half, end + 0.544 / r],
        ]) {
          const [x, z] = casePosition(center, r, sign * a);
          chair(
            x,
            z,
            y + 0.46,
            -sign * a,
            ...casePosition(center, r, sign * approach),
            y,
          );
        }
      }
    }
    chair(center - 5.4, -16.14, 0.54, Math.PI / 2, center - 5.4, -15.31);
  }
}
