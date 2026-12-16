import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, ShapeUtils, Vector2 } from "three";
import { texture } from "./build.js";
import { marketBatch } from "./farmers-market-finish.js";
import { picnicCourts } from "./farmers-market-court.js";
import { marketDay, marketSheds } from "./farmers-market-vendors.js";
import paving from "./farmers-market-paving.json" with { type: "json" };
import { wayID } from "./city-plan.js";
import { marketHeight, marketLocal, marketPoint } from "./farmers-market-seats.js";

// Service ways become part of the continuous paving on market days.
const aisles = {
  "2_-11": new Set([3988621479, 3199169731, 2988473779, 2065111543, 676004943, 638334851]),
  "2_-12": new Set([2381741763, 2564186379, 2913427327, 3007985959]),
  "3_-12": new Set([3184595087, 1303060267]),
};

export function farmersMarketLanes(key, rows) {
  const mask = aisles[key];
  return mask ? rows.map(row => row && mask.has(wayID(row)) ? null : row) : rows;
}

export function farmersMarketLot(x, z) {
  if (x < 1010 || x > 1320 || z < -4568 || z > -4220) return false;
  const [u, v] = marketLocal(x, z);
  if (u < -131 || v < -132 || v > 101) return false;
  if (v < -68) return u < -16;
  if (v < 66) return u < 21.5;
  return u < -22 && v < 84 - 0.14 * u;
}

let asphalt;

function apron(group) {
  asphalt ??= new MeshStandardMaterial({
    map: texture("art/FarmersMarketPaving"), roughness: 0.96, polygonOffset: true, polygonOffsetUnits: -6,
  });
  const positions = [], index = [], uv = [];
  for (const ring of paving) {
    const first = positions.length / 3;
    for (const [u, v] of ring) {
      const [x, z] = marketPoint(u, v);
      positions.push(x, marketHeight, z);
      uv.push(u / 16.4, v / 16.4);
    }
    const boundary = ring.map(([u, v]) => new Vector2(u, v));
    for (const [a, b, c] of ShapeUtils.triangulateShape(boundary, []))
      index.push(first + a, first + c, first + b);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const plaza = new Mesh(g, asphalt);
  plaza.name = "St. Jacobs market apron";
  plaza.receiveShadow = true;
  group.add(plaza);
}

function stripes(group) {
  const paint = marketBatch(group, [], true);
  const crossing = paint.face(marketPoint(-17.47, 101.96), marketPoint(-15.86, 114.16));
  for (let i = 0; i < 8; i++) {
    const t = 3.14 + 1.014 * i;
    crossing.deck(t, t + 0.45, -1.47, 1.47, 0.04, "scuff");
  }

  // Faded pitch outlines and the blue arrows at the hall doors.
  const f = paint.at(0, 0);
  const yellow = 0xffdf7e;
  function line(l, r, a, b) {
    f.deck(l, r, a, b, 0.046, "scuff", yellow);
  }
  for (const [u, side, a, b] of [
    [-28.3, -1, -53.6, -3.52], [-28.3, -1, 3.53, 49.6],
    [-52.7, 1, -53.6, -3.52], [-52.7, 1, 3.53, 49.6],
    [-61.7, -1, -53.6, -3.52], [-61.7, -1, 3.53, 28.9],
    [-86.9, 1, -53.6, -3.52], [-86.9, 1, 3.53, 28.9],
    [-95.3, -1, -53.6, -3.52], [-95.3, -1, 3.53, 28.9],
    [-108, 1, -53.6, -3.52], [-108, 1, 3.53, 28.9],
    [-32.3, -1, -94, -64.51], [-52.7, 1, -94, -64.51],
    [-61.7, -1, -94, -64.51], [-86.9, 1, -94, -64.51],
  ]) {
    line(u - 0.043, u + 0.043, a, b);
    for (let v = a; v < b - 0.8; v += 3.13) {
      const x = u + side * 0.058;
      line(Math.min(x, x + side * 2.53), Math.max(x, x + side * 2.53), v, v + 0.072);
    }
  }
  for (const v of [-53.72, -3.5, 3.4, -94.13, -64.5]) {
    for (const [a, b] of [[-86.94, -61.66], [-52.74, v < -60 ? -32.26 : -28.26]])
      line(a, b, v, v + 0.084);
    if (v > -54) line(-108.04, -95.26, v, v + 0.084);
  }
  for (const [u, v, turn] of [[-26.9, -6.3, 3], [-26.9, 7.3, 1], [-49.4, 1.64, 0], [-49.4, -1.14, 2]]) {
    const arrow = paint.at(u, v, turn), p = arrow.point;
    arrow.deck(-0.84, 0.28, -0.11, 0.11, 0.047, "scuff", 0x82ccdc);
    paint.quad(p(0.28, 0.46), p(0.95, 0.024), p(0.95, -0.024), p(0.28, -0.46),
      0.047, 0.047, "scuff", 0x82ccdc);
  }
  for (const [u, a, b] of [[-22.6, -39, 36], [-34.7, -15, 32.2], [-43.64, -25, 16], [-79.78, -15, 49]])
    f.deck(u, u + 0.088, a, b, 0.041, "dirt", 0xc9c2bc);
  const markings = paint.finish("St. Jacobs pitch lines and crossing");
  markings.castShadow = false;
  return markings;
}

const replaced = {
  "2_-11": [1136343773], "2_-12": [76771145, 2361166397], "3_-12": [3533601355],
};

export function farmersMarketGrounds(key, data, group, edges, details) {
  const rows = replaced[key];
  if (!rows) return data;
  if (key === "2_-11") {
    apron(group);
    const markings = stripes(group);
    const frame = marketBatch(group, edges);
    marketSheds(frame);
    marketDay(frame, group, edges, details);
    const shells = frame.finish("St. Jacobs outdoor market");
    const court = marketBatch(group, edges);
    picnicCourts(court);
    const picnic = court.finish("St. Jacobs shaded picnic courts");
    const [x, z] = marketPoint(-52, -14);
    details.push((p, phone) => {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      markings.visible = d < (phone ? 192 : 238) ** 2;
      picnic.visible = d < (phone ? 227 : 340) ** 2;
      shells.visible = d < (phone ? 265 : 430) ** 2;
    });
  }
  return { ...data, b: data.b.filter(row => !rows.includes(wayID(row))) };
}
