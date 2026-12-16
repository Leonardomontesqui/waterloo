import { axes } from "./plan.js";

const bearing = -Math.atan2(0.512, 1);
export const shelters = [
  axes(1074.957, -4290.874, bearing + Math.PI),
  axes(1080.449, -4309.172, bearing),
];
export const daniel = axes(6402.42, 1433.88, -Math.atan2(4.54, -0.17));

export function marketSeatNear(x, z, y) {
  if (Math.abs(y) > 0.2) return;
  let frame, id;
  if (x >= 6400 && x < 6404 && z > 1431 && z < 1437) {
    frame = daniel;
    id = "Daniel Avenue/";
  } else {
    if (z > -4289 || z < -4312 || x < 1072 || x > 1083) return;
    const i = z < -4300 ? 1 : 0;
    frame = shelters[i];
    id = "Farmers Market/" + i + "/";
  }
  const [u, v] = frame.local(x, z);
  const j = Math.round(u / 0.61);
  if (Math.abs(j) > 1 || v < 0.1 || v > 0.88) return;
  const [sx, sz] = frame.point(j * 0.61, -0.314);
  return {
    id: id + (j + 1),
    x: sx, y: 0.485, z: sz, angle: frame.angle, approach: [x, z, y],
  };
}
