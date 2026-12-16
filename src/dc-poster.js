import * as T from "three";
import { loadTexture } from "./image-texture.js";

export function installPoster(world, url) {
  const map = loadTexture(url);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const poster = new T.Mesh(
    new T.PlaneGeometry(2.1, 2.8),
    new T.MeshStandardMaterial({
      map,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  poster.name = "DC poster";
  poster.position.set(249.8, 2.75, -118.24);
  poster.rotation.y = Math.atan2(0.2107, 0.9776);
  poster.receiveShadow = true;
  world.group.add(poster);
}
