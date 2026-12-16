import * as T from "three";
import { hingedLeaves } from "./door-joinery.js";
import { schoolJoinery, workshopJoinery } from "./park-finish.js";

export function parkDoor(pivot, d) {
  const school = d.building === "SH";
  const material = school ? schoolJoinery : workshopJoinery;
  const [front, back, top, w, h] = school
    ? [5, 252, 479, 238, 423]
    : [4, 221, 3, 209, 360];
  return hingedLeaves(pivot, d, d, (side, width) => {
    const leaf = new T.Group();
    const height = school ? 2.102 : 2.087;
    const geometry = new T.BoxGeometry(width, height, 0.058);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const x = uv.getX(i),
        y = 1 - uv.getY(i);
      if (i < 16)
        uv.setXY(
          i,
          ((school ? 8 : 494) + 126 * y) / 1024,
          ((school ? 974 : 515) + 17 * x) / 1024,
        );
      else
        uv.setXY(
          i,
          ((i < 20 ? front : back) + x * w) / 1024,
          (top + y * h) / 1024,
        );
    }
    const panel = new T.Mesh(geometry, material);
    panel.castShadow = panel.receiveShadow = true;
    panel.position.set(-side * width * 0.5, height / 2 + 0.01, 0);
    leaf.add(panel);
    return leaf;
  });
}
