import * as T from "three";
import { texture } from "./build.js";
import { trimTile } from "./city-overlap.js";
import { frontageMesh } from "./king-student-mesh.js";
import { images } from "./king-north-atlas.js";
import { northSites } from "./king-north-sites.js";
import { forecourts, kingNorthLot } from "./king-north-lots.js";
import * as blue from "./king-north-blue.js";
import * as dealers from "./king-north-dealers.js";
import * as retail from "./king-north-retail.js";

const draw = { ...blue, ...dealers, ...retail };
let material, fine;

export function kingNorthShops(key, data, group, edges, details, road) {
  const sites = northSites[key], lot = kingNorthLot(key);
  if (!sites && !lot) return data;
  if (!material) {
    const map = texture("art/KingNorth");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
    fine = material.clone();
    fine.polygonOffset = true;
    fine.polygonOffsetUnits = -10;
  }
  const atlas = { images, material };
  const mesh = frontageMesh(group, edges, atlas), trim = frontageMesh(group, edges, { images, material: fine });
  if (lot) forecourts(lot, mesh, trim, road);
  const buildings = [];
  for (const [name, x, z, ring] of sites ?? []) {
    if (x !== null) buildings.push([x, z]);
    draw[name]({ mesh, trim }, ring);
  }
  mesh.finish("King North " + key);
  const accent = trim.finish("King North trim " + key);
  if (accent) {
    accent.geometry.computeBoundingSphere();
    const { center, radius } = accent.geometry.boundingSphere;
    details.push((p, phone) => {
      accent.visible = center.distanceToSquared(p) < (radius + (phone ? 58 : 115)) ** 2;
    });
  }
  return trimTile(key, data, { buildings });
}
