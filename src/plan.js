// Odd-even containment for the concave public walkways. The polygons are
// also used for the visible floor so stepping outside changes the HUD there.
export function onPlan(x, z, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [x0, z0] = points[j],
      [x1, z1] = points[i];
    if (z0 > z !== z1 > z && x < x0 + ((x1 - x0) * (z - z0)) / (z1 - z0))
      inside = !inside;
  }
  return inside;
}

export function insetRun(a, b, inset) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  if (!length) return [a, b];
  const f = Math.min(0.2, inset / length);
  return [
    [a[0] + dx * f, a[1] + dz * f],
    [b[0] - dx * f, b[1] - dz * f],
  ];
}

// Convert between a floor drawing's orthogonal axes and the campus grid.
// The same transform places the walls, movable doors and floor probes.
export function axes(x0, z0, angle) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const point = (u, v) => [x0 + c * u + s * v, z0 - s * u + c * v];
  const local = (x, z) => [
    (x - x0) * c - (z - z0) * s,
    (x - x0) * s + (z - z0) * c,
  ];
  const door = (building, u, v, a, width, y, internal = false) => {
    const [x, z] = point(u, v);
    return { building, x, z, width, angle: angle + a, y, internal };
  };
  return { angle, point, local, door };
}

// Register the collisions in the same frame as a floor mesh. This keeps the
// original drawing coordinates in the modelling code, including seat banks.
export function floorWalls(walls, frame) {
  const add = (a, b, ...args) =>
    walls.add(frame.point(...a), frame.point(...b), ...args);
  function rect(x, z, w, d, high = true) {
    const corners = [
      [x - w / 2, z - d / 2],
      [x + w / 2, z - d / 2],
      [x + w / 2, z + d / 2],
      [x - w / 2, z + d / 2],
    ];
    corners.forEach((p, i) => add(p, corners[(i + 1) % 4], 0, high));
  }
  return { add, rect };
}
