// Header in 32-bit words, little endian. All positions use the same local
// 16-bit lattice. Only the leaf vertices at the end of the buffer need UVs.
const magic = 0x33445755; // UWD3
const headerBytes = 20 * 4;
export const leafKinds = { canopy: 1, bed: 2 };

export function leafKind(code, name) {
  if (name === "LAZ • ficus" || name === code + " • foliage")
    return leafKinds.canopy;
  if (name === "King • perennials") return leafKinds.bed;
  return 0;
}

export function packDistance({
  lower,
  upper,
  scale,
  positions,
  colours,
  solid,
  glass,
  sun,
  hash,
  leaves = [],
  uv = [],
  kind = 0,
}) {
  const count = positions.length / 3;
  const Index = count < 65535 ? Uint16Array : Uint32Array;
  const start = (headerBytes + 9 * count + 3) & ~3;
  const n = solid.length + glass.length + sun.length + leaves.length;
  const end = start + n * Index.BYTES_PER_ELEMENT;
  const bytes = new ArrayBuffer(end + uv.length);
  new Uint32Array(bytes, 0, 4).set([magic, count, solid.length, glass.length]);
  new Float32Array(bytes, 16, 7).set([...lower, ...upper, scale]);
  new Uint8Array(bytes, 44, 20).set(hash);
  new Uint32Array(bytes, 64, 4).set([
    sun.length,
    leaves.length,
    uv.length / 2,
    kind,
  ]);
  new Uint16Array(bytes, headerBytes, positions.length).set(positions);
  new Uint8Array(bytes, headerBytes + 6 * count, colours.length).set(colours);
  const ids = new Index(bytes, start, n);
  ids.set(solid);
  ids.set(glass, solid.length);
  ids.set(sun, solid.length + glass.length);
  ids.set(leaves, solid.length + glass.length + sun.length);
  new Uint8Array(bytes, end).set(uv);
  return bytes;
}
export function unpackDistance(bytes) {
  if (bytes.byteLength < headerBytes)
    throw new Error("Short distant building mesh");
  const [shadows, leaves, leafCount, kind] = new Uint32Array(bytes, 64, 4);
  const [format, count, walls, windows] = new Uint32Array(bytes, 0, 4);
  const Index = count < 65535 ? Uint16Array : Uint32Array;
  const start = (headerBytes + 9 * count + 3) & ~3;
  const n = walls + windows + shadows + leaves;
  const end = start + n * Index.BYTES_PER_ELEMENT;
  if (
    format !== magic ||
    !count ||
    walls % 3 ||
    windows % 3 ||
    shadows % 3 ||
    leaves % 3 ||
    leafCount > count ||
    !!leaves !== !!leafCount ||
    (leaves ? !Object.values(leafKinds).includes(kind) : kind !== 0) ||
    bytes.byteLength !== end + leafCount * 2
  )
    throw new Error("Invalid distant building mesh");
  const info = new Float32Array(bytes, 16, 7);
  const indices = new Index(bytes, start, n);
  return {
    lower: info.subarray(0, 3),
    upper: info.subarray(3, 6),
    scale: info[6],
    hash: new Uint8Array(bytes, 44, 20),
    positions: new Uint16Array(bytes, headerBytes, count * 3),
    colours: new Uint8Array(bytes, headerBytes + 6 * count, count * 3),
    solid: indices.subarray(0, walls),
    glass: indices.subarray(walls, walls + windows),
    sun: indices.subarray(walls + windows, n - leaves),
    leaves: indices.subarray(n - leaves),
    uv: new Uint8Array(bytes, end),
    kind,
  };
}
