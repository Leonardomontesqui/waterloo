export const asphalt = 0.035;
export const apron = 0.051;

export function stalls(detail, a, b, n, depth = 5.1, y = asphalt) {
  const f = detail.face(a, b);
  for (let i = 0; i <= n; i++) {
    const x = (f.length * i) / n;
    f.deck(x - 0.043, x + 0.043, 0, depth, y + 0.009, 0xddd7c9);
  }
}

export function belt(main, ring, rim, bottom, top, skin, tint) {
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    main.quad(ring[i], ring[j], rim[j], rim[i], bottom, top, skin, tint);
  }
}

export function shell(main, ring, height, skin, tint) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const f = main.face(a, b);
    f.bays(0, f.length, -0.065, height, Math.ceil(f.length / 4), 1, skin, 0, tint);
    f.stop(0, f.length);
  }
}

export function pylon(main, a, b, low, high, skin, frame = 0x282725) {
  const f = main.face(a, b);
  for (const x of [0, f.length]) {
    f.box(x - 0.069, x + 0.069, -0.04, high + 0.055, -0.08, 0.08, frame, undefined, true);
    f.stop(x, x, 0, 0.09);
  }
  f.panel(0.069, f.length - 0.069, low, high, skin, 0.076);
  f.panel(f.length - 0.069, 0.069, low, high, skin, -0.076);
  f.deck(0.069, f.length - 0.069, -0.076, 0.076, high, frame);
  f.deck(0.069, f.length - 0.069, 0.076, -0.076, low, frame);
}

export function storefront(f, l, r, high, count, door, d = 0.024) {
  const step = (r - l) / count;
  for (let i = 0; i < count; i++) {
    const a = l + step * i;
    f.panel(a, a + step, i === door ? 0.042 : 0.22, high,
      i === door ? "entry" : "glass", d, [0xe5f1fa, 0xc5d5df, 0xd7dde4][i % 3]);
  }
}
