import { axes } from "./plan.js";

export const deck = {
  ...axes(-238.8, -908.7, -0.0075),
  left: -43.72, right: 43.48, north: -52.22, south: 51.76,
  returnX: -26.22, returnZ: 17.23,
  rampLeft: -8.76, rampRight: 8.56, toe: -39.18, crest: 16.38,
  base: 0.018, top: 3.56,
};

function within(u, v) {
  return u >= deck.left && u <= deck.right && v >= deck.north && v <= deck.south &&
    (u >= deck.returnX || v <= deck.returnZ);
}

function inRamp(u, v) {
  return u >= deck.rampLeft && u <= deck.rampRight && v >= deck.toe && v <= deck.crest;
}

export function rampLevel(v) {
  return deck.base + (deck.top - deck.base) * (v - deck.toe) / (deck.crest - deck.toe);
}

export function openTextParkingLevel(x, z, height = 0) {
  const [u, v] = deck.local(x, z);
  if (!within(u, v)) return;
  if (inRamp(u, v)) return rampLevel(v);
  return height >= deck.top - 0.85 ? deck.top : deck.base;
}

// Limit the sight line from the 1.23 m follow target at maximum zoom.
function ceiling(gap, clearance) {
  return gap < 9.6 ? clearance + (clearance - 1.24) * gap / (10.2 - gap) : Infinity;
}

export function openTextParkingCeiling(x, z, height) {
  if (height >= deck.top - 0.85) return Infinity;
  const [u, v] = deck.local(x, z);
  const gap = inRamp(u, v) ? v - deck.toe :
    Math.max(0, deck.left - u, u - deck.right, deck.north - v, v - deck.south,
      Math.min(deck.returnX - u, v - deck.returnZ));
  const doorCanopy = Math.max(0, -44.64 - u, u + 40.75, 56.8 - v, v - 62.23);
  return Math.min(ceiling(gap, 2.4), ceiling(doorCanopy, 2.85));
}

export const visitorStart = 9.64, visitorWidth = 2.83;

export function openTextVisitorParking(colors) {
  const groups = [0, 1].map(type => ({ type, poses: [] }));
  for (const [i, bay] of [0, 3, 5, 9, 11].entries()) {
    const [x, z] = deck.point(visitorStart + (bay + 0.5) * visitorWidth, 60.12);
    const angle = deck.angle + (i % 3 ? Math.PI : 0);
    groups[i % 2].poses.push([Math.fround(x), Math.fround(z), angle, 1, colors[(5 * i + 3) % colors.length]]);
  }
  return groups;
}
