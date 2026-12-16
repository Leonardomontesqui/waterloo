import { axes } from "./plan.js";

export const perimeterFrame = axes(833, 1133.54, -0.4522);
const { point, local, door, angle } = perimeterFrame;
const apron = -8.151;
const floor = apron + 0.016;
export { floor as perimeterFloor };

export const perimeterBubblers = [88.113, 90.737, 93.361].flatMap((u) =>
  [-28.504, -31.602, -34.7].map((v) => [...point(u, v), apron + 0.065]),
);

export const perimeterDoors = [104.21, 99.818].map((u, i) => ({
  ...door("PI", u, -23.625, Math.PI / 2, 2.254, floor, i === 1),
  kind: "slide",
  vestibule: 0,
}));

function visitorArea(x, z) {
  if (x < 892 || x > 939 || z < 1123 || z > 1161) return;
  const uv = local(x, z);
  const [u, v] = uv;
  if (
    (u >= 56.76 && u <= 104.21 && v >= -26.94 && v <= -20.31) ||
    (u >= 58 && u <= 74.083 && v >= -39.18 && v < -26.94) ||
    (u >= 86.529 && u <= 96.96 && v >= -20.31 && v <= -19.012)
  )
    return uv;
}

export function perimeterLevel(x, z) {
  const uv = visitorArea(x, z);
  if (!uv) return;
  const [u, v] = uv;
  return u > 99.832 && u < 104.2 && v > -25.987 && v < -21.243
    ? floor + 0.011
    : floor;
}

export function perimeterLocation(x, z, y) {
  if (y < floor - 0.31 || y > floor + 3.5) return;
  const uv = visitorArea(x, z);
  if (uv)
    return uv[1] < -26.94 ? "Black Hole Bistro" : "Stephen Hawking Centre";
}

export function perimeterActions(actions, store) {
  const [x, z] = point(72.65, -33.897);
  const [screenX, screenZ] = point(80.025, -26.66);
  actions.push(
    {
      building: "PI",
      name: "Order at " + store.name,
      store,
      x,
      z,
      y: floor,
      face: angle - Math.PI / 2,
      reach: 1.78,
    },
    {
      building: "PI",
      name: "Study the black hole exhibit",
      x: screenX,
      z: screenZ,
      y: floor,
      reach: 2.1,
    },
  );
}

const seats = [];
function seat(u, v, base, top, facing, du, dv) {
  const [x, z] = point(u, v);
  seats.push({
    id: "PI/" + seats.length,
    x,
    z,
    y: base + top,
    angle: angle + facing,
    approach: [...point(u + du, v + dv), base],
  });
}

for (const side of [-1, 1]) {
  for (const u of [23.7, 42.13, 55.15])
    seat(u + side * 0.354, -42.12, apron, 0.462, Math.PI, 0, -0.827);
  for (const u of [88.111, 93.161])
    seat(u + side * 1.054, -25.963, floor, 0.462, -side * 0.539, 0, 0.931);
  for (const u of [60.314, 64.4, 68.497])
    for (const v of [-36.572, -31.9])
      for (const end of [-1, 1])
        seat(
          u + end * 0.437,
          v + side * 0.719,
          floor,
          0.4695,
          side > 0 ? Math.PI : 0,
          end * 0.994,
          0,
        );
}

export function perimeterSeatNear(x, z, y) {
  if (x < 870 || x > 931 || z < 1103 || z > 1154 || Math.abs(y - floor) > 0.15)
    return;
  let near;
  let best = 0.447 ** 2;
  for (const seat of seats) {
    const [a, b] = seat.approach;
    const d = (x - a) ** 2 + (z - b) ** 2;
    if (d < best) {
      near = seat;
      best = d;
    }
  }
  return near;
}
