import { school } from "./kci-grade.js";

// Use the street compiler's actual sidewalk edges, including the tile join at Z 2800.
export function kciWalk(path) {
  const { point } = school;
  path.polygon([
    point(58.51, -12.3764278),
    [1801.78, 2748], [1839.66, 2794.52], [1842.96, 2798.54], [1844.16, 2800],
    point(-37.35, -12.426053),
    point(-37.35, -12.84), point(-31.95, -12.84), point(-31.95, -15.29),
    point(-22.28, -15.29), point(-22.28, -12.95), point(-13, -12.95),
    point(-13, -16.25), point(13, -16.25), point(13, -12.95), point(58.51, -12.95),
  ], 0.019);
}
