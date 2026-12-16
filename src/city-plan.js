// The city beyond campus comes in square tiles of OpenStreetMap features.
// Features whose centre lies in the campus rectangle are modelled by hand.
export const tileSize = 400;
export const campusRect = [715, 680];
export const roadWidths = [14, 11, 9, 8, 7, 4.5, 5, 2.2, 3, 3.2];
export const onCampus = (x, z) =>
  Math.abs(0.894 * x + 0.447 * z) < campusRect[0] &&
  Math.abs(-0.447 * x + 0.894 * z) < campusRect[1];

// Identify the replaced ways by geometry, independent of row order.
// Clip operations can introduce fractional decimetres at a model boundary.
export function wayID(row) {
  let h = 0x811c9dc5;
  for (const v of row) h = Math.imul(h ^ Math.round(v * 100), 0x01000193);
  return h >>> 0;
}
