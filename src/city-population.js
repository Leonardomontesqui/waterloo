import { marslandCampusParking } from "./marsland-campus-city.js";
import { tibbitsParking } from "./tibbits-city.js";
import { tobyJenkinsParking } from "./toby-jenkins-city.js";
import { openTextVisitorParking } from "./open-text-parking-grade.js";
import { hagey300Parking } from "./hagey-300-city.js";
import { coraParking } from "./cora-city.js";
import { laurelShoppingParking } from "./laurel-shopping-city.js";
import { harperParking } from "./harper-site.js";
import data from "./city-population.json" with { type: "json" };
import { tileSize } from "./city-plan.js";
import { farmersMarketWalks } from "./farmers-market-seats.js";
import { weberDeck } from "./weber-bridge.js";
import { memorialBays } from "./bauer-drive-parking.js";
import { midtownParking } from "./midtown-hospital-city.js";
import { laurelHeightsParking } from "./laurel-heights-parking.js";
import { westsideBays } from "./westside-market-parking.js";
import { northfieldParking } from "./northfield-parking.js";
import { kingNorthParking } from "./king-north-parking.js";
import { bridgeportParking } from "./bridgeport-parking.js";
import { conestogaParking } from "./conestoga-parking.js";

// scripts/city-population.py packs positions in eighths of a metre relative
// to the owner tile and headings in milliradians. Only decode nearby walks.
function* placements(group) {
  for (const [key, rows] of Object.entries(data)) {
    const [x, z] = key.split("_").map((v) => +v * tileSize);
    const list = rows[group];
    for (let i = 0; i < list.length; i += 3)
      yield [x + list[i] / 8, z + list[i + 1] / 8, list[i + 2] / 1000];
  }
}

export function cityScooters() {
  return Array.from(placements(1), ([x, z, angle]) => ({ x, z, angle }));
}

// Append these groups after the original fleet. Separate by neighbourhood
// so the existing instancing and distance culling can skip distant regions.
export function cityParking(colors) {
  const groups = new Map();
  let n = 0;
  for (const [x, z, angle] of placements(2)) {
    const type = n % 2;
    const key = Math.floor(x / 3200) + "_" + Math.floor(z / 3200) + "_" + type;
    if (!groups.has(key)) groups.set(key, { type, poses: [] });
    const color = colors[(n * 5 + Math.round(Math.abs(x))) % colors.length];
    groups.get(key).poses.push([x, z, angle, 1, color]);
    n++;
  }
  const dealers = [0, 1].map((type) => ({ type, poses: [] }));
  for (const [x, z, angle] of kingNorthParking) {
    const color = colors[(n * 5 + Math.round(Math.abs(x))) % colors.length];
    dealers[n++ % 2].poses.push([x, z, angle, 1, color]);
  }
  return [
    ...groups.values(),
    ...bridgeportParking(colors),
    ...dealers,
    ...conestogaParking(colors),
    ...northfieldParking(colors),
    ...memorialBays().map((poses, type) => ({ type, poses })),
    ...midtownParking(colors),
    ...westsideBays().map((poses, type) => ({ type, poses })),
    ...laurelHeightsParking(colors),
    ...harperParking(colors),
    ...laurelShoppingParking(colors),
    ...coraParking(colors),
    ...hagey300Parking(colors),
    ...openTextVisitorParking(colors),
    ...tobyJenkinsParking(colors),
    ...tibbitsParking(colors),
    ...marslandCampusParking(colors),
  ];
}

const decoded = new Map();
function* around(x, z, radius) {
  for (let i = Math.floor((x - radius) / tileSize); i <= Math.floor((x + radius) / tileSize); i++) {
    for (let j = Math.floor((z - radius) / tileSize); j <= Math.floor((z + radius) / tileSize); j++) {
      const key = i + "_" + j;
      if (!data[key]) continue;
      if (!decoded.has(key)) {
        const [walks, stops, bays] = data[key];
        const ox = i * tileSize, oz = j * tileSize;
        const routes = farmersMarketWalks.filter(([a, b]) =>
          a >= ox && a < ox + tileSize && b >= oz && b < oz + tileSize,
        );
        for (let k = 0; k < walks.length; k += 4) {
          const route = [ox + walks[k] / 8, oz + walks[k + 1] / 8,
            ox + walks[k + 2] / 8, oz + walks[k + 3] / 8];
          if (key === "3_-6") {
            const deck = weberDeck(route[0], route[1]);
            if (deck !== undefined) route.push(deck);
          }
          routes.push(route);
        }
        decoded.set(key, { ox, oz, routes, stops, bays });
      }
      yield decoded.get(key);
    }
  }
}

export function cityWalks({ x, z }) {
  const choices = [];
  // The owner is the first endpoint, at most 24 m from the midpoint.
  // The entire shuttle stays inside the crowd's 92 m release radius.
  for (const { routes } of around(x, z, 93))
    for (const route of routes) {
      const [a, b, c, d] = route;
      const distance = (x - (a + c) / 2) ** 2 + (z - (b + d) / 2) ** 2;
      if (distance < 67 ** 2) choices.push({ route, distance });
    }
  return choices.sort((a, b) => a.distance - b.distance);
}

// Keep planted trees and their colliders out of walks, dismounts and
// pull-outs. Include the neighbouring owners at tile seams.
export function reserveCitySpace([x, z], mark) {
  const half = tileSize / 2;
  const near = (a, b, r) =>
    Math.abs(a - x - half) <= half + r && Math.abs(b - z - half) <= half + r;
  for (const { ox, oz, routes, stops, bays } of around(x + half, z + half, half + 55)) {
    for (const [a, b, c, d] of routes) {
      if (!near(a, b, 55)) continue;
      const steps = Math.ceil(Math.hypot(c - a, d - b) / 2);
      for (let i = 0; i <= steps; i++)
        mark(a + (c - a) * i / steps, b + (d - b) * i / steps, 1.5);
    }
    for (let i = 0; i < stops.length; i += 3)
      mark(ox + stops[i] / 8, oz + stops[i + 1] / 8, 1.5);
    for (let i = 0; i < bays.length; i += 3) {
      const a = ox + bays[i] / 8, b = oz + bays[i + 1] / 8;
      if (!near(a, b, 12)) continue;
      const angle = bays[i + 2] / 1000;
      for (let t = -2; t <= 6; t += 2)
        mark(a + Math.sin(angle) * t, b + Math.cos(angle) * t, 3);
    }
  }
}
