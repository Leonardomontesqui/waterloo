// DC 2577 is a Software Engineering undergraduate room on the second floor,
// above the library and across the east gallery from 2531. The outline, both
// entrances and the service shaft follow the June 2024 floor plan.
// The plan is shared by the walking surface, the collision map and the room.
const { PI } = Math;
export const lounge = {
  west: 220.72,
  east: 230,
  north: -64.47,
  south: -54.03,
  ceiling: 2.88,
};
// The gallery face of the wall and the edge of the gallery deck.
export const hallWall = 230.319;
export const deckEdge = 230.444;
export const loungeDoor = {
  name: "2577",
  x: 230.295,
  z: -63.5,
  angle: PI / 2,
  width: 0.978,
  clear: 0.94,
  single: true,
  internal: true,
  hinge: 1,
  swing: -1,
  kind: "club",
};
// West, east, north and south faces of the short walls that screen the two
// entrances, then of the shaft in the corner.
export const partitions = [
  [227.27, lounge.east, -62.8, -62.68],
  [222.26, 222.38, -57, lounge.south],
  [228.27, lounge.east, -55.04, lounge.south],
];
// The second door leads to corridor 2825, which stays shut.
export const sideDoor = 221.35;
// Centre, heading of the front and number of cushions.
export const sofas = [
  [223.28, -63.95, 0, 3],
  [221.25, -62, PI / 2, 3],
  [225.31, -62, -PI / 2, 2],
];
export const sofaWidth = (cushions) => 0.36 + cushions * 0.62;
export const sofaDepth = 0.88;
export const coffeeTable = [223.28, -62.05, 1.15, 0.62];
export const cabinets = [
  [223.2, -54.45, PI, 0],
  [224.1, -54.45, PI, 1],
];
export const cabinetSize = [0.68, 0.82];
export const workTable = [226.7, -56, 1.5, 0.8];
export const stools = [
  [226.25, -56.68, 0.12],
  [227.15, -56.68, -0.1],
  [226.25, -55.32, PI + 0.08],
  [227.15, -55.32, PI - 0.14],
];
export const beanBags = [
  [229.3, -61.2, 0.48, 0x2e6f73, -1.2],
  [229.4, -60, 0.44, 0xd6a436, -1.75],
];
export const fig = [229.5, -55.6];
export function inLounge(x, z) {
  return (
    x >= lounge.west &&
    z >= lounge.north &&
    z <= lounge.south &&
    (x <= lounge.east ||
      (x <= deckEdge && Math.abs(z - loungeDoor.z) <= loungeDoor.width / 2))
  );
}
// Called with the collision layer between the second and third decks.
export function loungeWalls(layer) {
  const { west, east, north, south } = lounge;
  const jambs = [-1, 1].map((s) => loungeDoor.z + (s * loungeDoor.width) / 2);
  layer.poly([
    [east, jambs[0]],
    [east, north],
    [west, north],
    [west, south],
    [east, south],
    [east, jambs[1]],
  ]);
  for (const z of jambs) layer.add([east, z], [hallWall, z], 0.02);
  for (const [l, r, n, s] of partitions)
    layer.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
  for (const [x, z, angle, cushions] of sofas) {
    const along = Math.abs(Math.sin(angle)) > 0.5;
    const w = sofaWidth(cushions);
    layer.rect(x, z, along ? sofaDepth : w, along ? w : sofaDepth, false);
  }
  layer.rect(...coffeeTable, false);
  for (const [x, z] of cabinets) layer.rect(x, z, ...cabinetSize);
  layer.rect(...workTable, false);
  for (const [x, z] of stools) layer.add([x, z], [x, z], 0.2, false);
  for (const [x, z, r] of beanBags) layer.add([x, z], [x, z], r, false);
  layer.add(fig, fig, 0.2, false);
}
