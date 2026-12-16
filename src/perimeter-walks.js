import { perimeterFrame, perimeterFloor } from "./perimeter-floor.js";

const { point, angle } = perimeterFrame;
function visit(counter, path, drink = false) {
  const points = path.map(([u, v]) => point(u, v));
  return {
    points,
    back: points.slice().reverse(),
    gates: [],
    h: perimeterFloor,
    counter: angle + counter,
    drink,
  };
}

export const perimeterWalks = [
  visit(
    Math.PI / 2,
    [
      [71.63, -34.942],
      [71.251, -31.884],
      [71.214, -25.917],
      [71.373, -24.076],
      [72.201, -23.149],
      [73.131, -22.917],
      [85.492, -22.894],
      [90.876, -22.876],
      [91.302, -22.609],
      [91.344, -22.409],
    ],
    true,
  ),
  visit(Math.PI, [
    [77.284, -25.653],
    [77.501, -24.891],
    [78.203, -24.476],
    [87.976, -23.954],
    [95.742, -23.858],
    [96.586, -24.319],
    [97.364, -25.316],
  ]),
];
