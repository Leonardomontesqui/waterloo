import { hospital, refuges } from "./hospital-platform.js";
import { at, benches, deck, machines, validators } from "./hospital-station-seats.js";
import { islandBatches } from "./ion-island-finish.js";
import {
  fareMachines,
  farePosts,
  outriggers,
  platformLamp,
  stationBenches,
  stationBins,
  stationCabinet,
  stationMap,
  windbreak,
} from "./ion-island-fittings.js";

const batches = islandBatches("art/ION-Hospital", at, deck, {
  blue: [0, 12, 3, 6],
  paving: [5, 12, 4, 4],
  domes: [3, 12, 2, 4],
  kerb: [3, 16, 6, 2],
});
const iron = 0x606267,
  silver = 0xb6b8b6,
  pewter = 0x8d8f90,
  trim = 0x45474a;
const slab = 0.024;
const { edge, length, rise } = hospital;

function platform(f) {
  const inside = edge - 0.58;
  const band = (s, t, a, b, y, h, skin, tint) =>
    f.quad(at(s, b), at(s, a), at(t, a), at(t, b), y, h, skin, tint);
  const sides = (a, b, l, r, y, h) => {
    f.wall(at(a, l), at(b, l), slab, [h, y], "kerb");
    f.wall(at(b, r), at(a, r), slab, [y, h], "kerb");
  };
  const end = (s, r, y) => f.wall(at(s, r), at(s, -r), slab, y, "kerb");
  for (const nose of refuges) {
    const ring = nose.map(([s, r]) => at(s, -r)).concat(nose.map(([s, r]) => at(s, r)).reverse());
    f.cap(ring, 0.16, "paving");
    ring.forEach((p, i) => f.wall(p, ring[(i + 1) % ring.length], slab, 0.16, "kerb"));
  }
  for (const [s, t] of [
    [-2.6, 0],
    [length, 84.75],
  ]) {
    const y = rise(0);
    for (const [a, b] of [
      [-edge, -inside],
      [inside, edge],
    ]) {
      band(s, t, a, b, y, y, "domes", 0xaf6552);
      sides(s, t, a, b, y, y);
    }
  }
  end(0, inside, rise(0));
  end(length, -inside, rise(length));

  // The yellow edge continues down both ramps. Black panels replace it at each door.
  function panels(start, stop, boarding = false) {
    const n = Math.max(1, Math.round((stop - start) / 2.2));
    for (let i = 0; i < n; i++) {
      const s = start + ((stop - start) * i) / n,
        t = start + ((stop - start) * (i + 1)) / n;
      const y = rise(s),
        h = rise(t);
      const color = boarding ? 0x383637 : 0xffcd17;
      band(s, t, -inside, inside, y, h, "paving");
      band(s, t, -edge, -inside, y, h, "domes", color);
      band(s, t, inside, edge, y, h, "domes", color);
      sides(s, t, -edge, edge, y, h);
    }
  }
  panels(0, 12);
  let prev = 12;
  for (const offset of [-12.5, -5.125, 5.125, 12.5]) {
    const s = hospital.centre + offset,
      half = Math.abs(offset) > 10 ? 0.7 : 0.85;
    panels(prev, s - half);
    panels(s - half, s + half, true);
    prev = s + half;
  }
  panels(prev, 76.5);
  panels(76.5, length);
}

const startWall = 67.145,
  endWall = 71.995,
  west = -0.725,
  east = -0.075;

function nameWall({ frame: f, glass: g, detail: d }) {
  const left = startWall + 0.97,
    right = endWall - 1.94;
  f.box(startWall, endWall, west - 0.01, east + 0.01, -0.003, 0.154, "plinth");
  f.block(startWall + 0.288, endWall - 0.288, (west + east) / 2, 0.336, 4.74);
  for (const side of [west, east]) {
    const panel = (a, b, y, h, skin) =>
      f.panel(side === west ? a : b, side, side === west ? b : a, side, y, h, skin);
    panel(startWall, endWall, 3.06, 4.708, "anchor");
    panel(startWall, endWall, 2.1, 3.06, side === west ? "back" : "wall");
    panel(startWall, left, 0.154, 2.1, "blue");
    panel(right, right + 0.97, 0.154, 2.1, "blue");
    panel(right + 0.97, endWall, 0.154, 2.1, "blue");
  }
  f.panel(startWall, east, startWall, west, 0.154, 4.708, "metal");
  f.panel(endWall, west, endWall, east, 0.154, 4.708, "apron");
  f.box(startWall - 0.01, endWall + 0.01, west - 0.01, east + 0.01, 4.708, 4.748, silver);
  for (const s of [left, right - 0.064]) f.box(s, s + 0.064, west, east, 0.154, 2.1, "metal");
  for (const h of [0.162, 1.102, 2.038])
    f.box(left + 0.064, right - 0.064, west + 0.003, east - 0.003, h, h + 0.062, "metal");
  g.panel(left + 0.063, -0.4, right - 0.063, -0.4, 0.218, 2.041, "reflector");
  for (const s of [startWall + 1.04, endWall - 1.075]) {
    d.post(s, west - 0.057, 2.836, 3.009, 0.078, silver);
    d.post(s, west - 0.057, 2.792, 2.842, 0.084, trim);
  }
}

function canopy(all) {
  const { frame: f, glass: g, detail: d } = all;
  const start = 46.47,
    end = 74.89;
  const roof = (r) => deck + 3.035 + Math.abs(r) * 0.096;
  // Only the east glass wing runs past the anchor wall.
  for (const [side, stop, n] of [
    [-1, startWall, 13],
    [1, end, 18],
  ]) {
    const e = 1.825 * side,
      p = 1.681 * side;
    for (let i = 0; i < n; i++) {
      const a = start + ((stop - start) * i) / n,
        b = start + ((stop - start) * (i + 1)) / n;
      g.quad(at(a, 0), at(b, 0), at(b, e), at(a, e), roof(0), roof(e), "canopy");
    }
    f.box(start, stop, p - 0.042, p + 0.042, 3.104, 3.181, pewter);
    f.box(start, stop, e - 0.011, e + 0.011, 3.168, 3.209, trim);
  }
  const posts = [46.76, 51.62, 56.13, 59.78, 64.43, 67.83, 71.23, 74.63];
  const westSigns = ["fairway", "info", "web", "name", "name", "name", "fairway"];
  const eastSigns = ["conestoga", "info", "web", "name", "name", "name", "conestoga"];
  for (const [i, s] of posts.entries()) {
    const r = s > startWall && s < endWall ? 0.095 : 0;
    f.post(s, r, -0.003, 3.015, 0.134, pewter, 12);
    d.post(s, r, -0.005, 0.143, 0.139, silver, 12);
    f.block(s, s, r, 0.139);
    outriggers(all, at, deck, s, r, 1.79, s < startWall);
    if (!i) continue;
    const shift = s > startWall ? 0.066 : 0;
    f.box(
      posts[i - 1] + 0.079,
      s - 0.079,
      shift - 0.11,
      shift + 0.11,
      2.68,
      3.018,
      westSigns[i - 1],
      eastSigns[i - 1],
      iron,
    );
  }
  f.box(46.557, 46.693, -0.056, 0.056, 2.416, 2.62, trim);
  f.box(46.487, 46.591, -1.13, 1.13, 2.335, 2.679, iron, iron, "info", "info", trim);
  f.box(59.55, 59.634, -1.295, 1.295, 2.277, 2.599, trim, trim, "msgN", "msgS");
  for (const r of [-0.957, 0.957]) {
    f.box(59.58, 59.612, r - 0.027, r + 0.027, 2.598, 2.995, trim);
    f.box(59.577, 59.734, r - 0.03, r + 0.03, 2.965, 3.005, iron);
  }
  for (const r of [-0.816, 0.816]) {
    d.post(64.43, r, 2.638, 3.004, 0.034, silver);
    d.post(64.43, r, 2.507, 2.647, 0.108, 0xe2e0d8);
    d.post(64.43, r, 2.423, 2.514, 0.084, trim);
  }
}

function gritBin(f, d, s) {
  const blue = 0x2458b2;
  f.box(s - 0.476, s + 0.476, -0.327, 0.327, -0.002, 0.516, blue);
  const a = at(s - 0.544, -0.392),
    b = at(s + 0.544, -0.392);
  const c = at(s + 0.544, 0.392),
    e = at(s - 0.544, 0.392);
  const lip = deck + 0.438,
    low = deck + 0.655,
    high = deck + 0.826;
  f.wall(a, b, lip, low, blue);
  f.wall(c, e, lip, high, blue);
  f.wall(e, a, lip, [low, high], blue);
  f.wall(b, c, lip, [high, low], blue);
  f.quad(a, b, c, e, low, high, 0x3768bd);
  f.quad(e, c, b, a, lip, lip, 0x184385);
  for (const x of [s - 0.358, s, s + 0.358]) d.box(x - 0.044, x + 0.044, 0.378, 0.435, 0.392, 0.787, 0x2152a9);
  f.block(s - 0.29, s + 0.29, 0, 0.399, 0.83);
}

function fixtures(all) {
  const { frame: f, detail: d } = all;
  windbreak(all, at, deck, 60.01, 63.884, 0.009);
  farePosts(f, at, deck, validators);
  fareMachines(f, machines);
  f.box(56.045, 56.215, 0.116, 0.292, 0.898, 1.595, iron, "intercom", "intercom", 0x0c4d85, 0x0c4d85);
  stationBenches(all, at, deck, benches);
  gritBin(f, d, 18.14);
  stationBins(f, [25.11, 65.56]);
  stationCabinet(f, 44.62);
  stationMap(f, d, 37.52);

  // Direction blades on the two wire masts, facing the tap pads at the approaches.
  f.box(13.187, 13.295, -1.068, 1.068, 2.322, 2.675, iron, iron, "north", iron, trim);
  f.box(76.625, 76.733, -1.068, 1.068, 2.322, 2.675, iron, iron, iron, "south", trim);
  f.box(22.329, 22.366, -0.373, 0.373, 2.386, 2.715, pewter, pewter, "tracks", pewter);
  for (const s of [-3.86, 4.32, 22.42, 31.25, 39.39]) {
    const y = (s < 0 ? 0.16 : rise(s)) - deck,
      h = s < 0 ? 5.59 : y + 3.495;
    f.post(s, 0, y - 0.006, h, 0.069, iron);
    f.block(s, s, 0, 0.072, h, y);
    platformLamp(f, d, s, h);
    if (s === 4.32 || s === 22.42) continue;
    const r = s === 31.25 ? -0.354 : 0.354,
      base = s < 0 ? 3.128 : h - 0.406;
    d.box(s - 0.032, s + 0.032, Math.min(r, 0), Math.max(r, 0), base, base + 0.048, silver);
    d.post(s, r, base - 0.101, base + 0.021, 0.097, 0xdbdacf);
    d.post(s, r, base - 0.17, base - 0.099, 0.077, 0x3c4245);
  }
}

export function hospitalStation(group, edges, details) {
  const all = batches(group, edges);
  platform(all.frame);
  nameWall(all);
  canopy(all);
  fixtures(all);
  const frame = all.frame.finish("Grand River Hospital Station");
  const glass = all.glass.finish("Grand River Hospital canopy and windscreens");
  const fittings = all.detail.finish("Grand River Hospital platform fittings");
  glass.castShadow = fittings.castShadow = false;
  const [x, z] = at(42);
  details.push((p, phone) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    frame.visible = d < (phone ? 185 : 310) ** 2;
    glass.visible = d < (phone ? 131 : 234) ** 2;
    fittings.visible = d < (phone ? 83 : 124) ** 2;
  });
}
