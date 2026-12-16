import { axes } from "./plan.js";

export const marketFrame = axes(-3450, 1245, 0.0078);
const bays = [
  [0, 2.61, 57.025, -1.573, 0xebefec],
  [1, 2.62, 68.105, -1.557, 0x343840],
  [0, 2.5, 73.645, 1.568, 0x933330],
  [0, 2.56, 87.495, -1.568, 0x3c4651],
  [1, 2.55, 98.575, -1.578, 0xe2e4e1],
  [1, 2.61, 126.275, 1.592, 0xa8acad],
  [0, 2.59, 134.585, -1.579, 0x28272b],
  [0, -44.545, -4.18, 0.032, 0xb6b8b9],
  [1, -33.625, -4.22, 0.011, 0x2b3d57],
  [1, 27, 30.07, 3.12, 0xd8dad7],
  [0, 43.44, 35.23, -0.04, 0xb14839],
  [1, 27, 52.53, -0.006, 0x464446],
  [0, 21.52, 64.73, 3.16, 0x2c313b],
  [0, 32.48, 81.99, 3.13, 0xdfe2e0],
];

export function westsideBays() {
  const parking = [[], []];
  for (const [type, u, v, angle, paint] of bays)
    parking[type].push([...marketFrame.point(u, v).map(Math.fround), marketFrame.angle + angle, 0.97, paint, 0.032]);
  return parking;
}
