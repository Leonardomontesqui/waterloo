export function universityReginaLot(x, z) {
  if (x < 1687 || x > 2025 || z < 75 || z > 245) return false;
  if (z > 188) return (x < 1725 && x > 1689) || (x > 1749 && x < 1822 && z < 219);
  if (z >= 165) return false;
  return (x > 1696 + (158 - z) * 0.32 && x < 1736 + (158 - z) * 0.32) ||
    (x > 1759 && x < 1818 && z > 134) || (x > 1830 && x < 1852 && z > 146) ||
    (x > 1972 && z > 131 && z < 165);
}

export function block(m, a, b, depth) {
  const f = m.face(a, b);
  return [a, b, f.point(f.length, -depth), f.point(0, -depth)];
}

export function shell(m, ring, height, wall, y = -0.024, top = "roof") {
  const faces = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const f = m.face(a, b);
    if (y < 0.1) f.stop(0, f.length);
    const skin = Array.isArray(wall) ? wall[i] : wall;
    if (skin) f.panel(0, f.length, y, height, skin);
    faces.push(f);
  }
  if (top) m.cap(ring, height, top);
  return faces;
}

export function plant(f, mid, depth, y, width, size, height) {
  f.box(mid - width / 2, mid + width / 2, y, y + height, -depth - size,
    -depth, "louvre", 0xafa99c, true);
}
