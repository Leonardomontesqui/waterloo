import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";

const images = {
  mural: [0, 0, 512, 224],
  timber: [0, 224, 256, 144],
  ash: [256, 224, 256, 144],
  exit: [0, 368, 128, 64],
  fire: [128, 368, 256, 80],
  console: [384, 368, 128, 64],
  stone: [0, 432, 128, 80],
  wall: [128, 448, 256, 64],
  bands: [384, 432, 128, 80],
};
let finish;

export function print(b, f, name, u, y, v, w, h, slope = 0) {
  if (!finish) {
    const map = texture("art/ICON-deck");
    map.flipY = false;
    finish = new MeshStandardMaterial({ map, roughness: 0.65 });
  }
  const [l, t, width, height] = images[name];
  const panel = [[0, 1], [1, 1], [1, 0], [0, 0]];
  b.face(
    panel.map(([i, j]) => {
      const dy = (0.5 - j) * h;
      const [x, z] = f.point(u + (i - 0.5) * w, v + dy * slope);
      return [x, y + dy, z];
    }),
    finish,
    panel.map(([i, j]) => [
      (l + 4 + i * (width - 8)) / 512,
      (t + 4 + j * (height - 8)) / 512,
    ]),
  );
}
