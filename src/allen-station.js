import { islandBatches } from "./ion-island-finish.js";
import {
  outriggers,
  farePosts,
  fareMachines,
  stationBenches,
  stationBins,
  platformLamp,
  windbreak,
  stationCabinet,
  stationMap,
} from "./ion-island-fittings.js";
import { at, benches, deck, machines, validators } from "./allen-station-seats.js";

const allenBatches = islandBatches("art/ION-Allen", at, deck);
const iron = 0x626467,
  silver = 0xb5b7b4,
  pewter = 0x898989,
  trim = 0x45474a;
const posts = [48.91, 52.31, 55.71, 59.11, 63.76, 67.41, 71.92, 76.12];

function anchor({ frame: f, glass: g }) {
  const a = 51.545,
    b = 56.395,
    l = -0.585,
    r = 0.065;
  const left = a + 1.94,
    right = b - 0.97;
  f.box(a, b, l - 0.01, r + 0.01, -0.003, 0.154, "plinth");
  f.block(a + 0.295, b - 0.295, (l + r) / 2, 0.336, 5.2);
  for (const [side, dx] of [
    [l, 1],
    [r, -1],
  ]) {
    const panel = (v, u, low, high, skin) => f.panel(dx > 0 ? v : u, side, dx > 0 ? u : v, side, low, high, skin);
    panel(a, b, 3.06, 5.16, dx > 0 ? "reverse" : "anchor");
    panel(a, b, 2.1, 3.06, dx > 0 ? "back" : "wall");
    panel(a, a + 0.97, 0.154, 2.1, "olive");
    panel(a + 0.97, left, 0.154, 2.1, "stone");
    panel(right, b, 0.154, 2.1, "scarlet");
  }
  f.panel(a, r, a, l, 0.154, 5.16, "apron");
  f.panel(b, l, b, r, 0.154, 5.16, "metal");
  f.box(a - 0.01, b + 0.01, l - 0.01, r + 0.01, 5.16, 5.202, silver);
  for (const s of [left, right - 0.064]) f.box(s, s + 0.064, l, r, 0.154, 2.1, "metal");
  for (const h of [0.155, 1.102, 2.038])
    f.box(left + 0.064, right - 0.064, l + 0.001, r - 0.001, h, h + 0.062, "metal");
  g.panel(left + 0.063, -0.26, right - 0.063, -0.26, 0.212, 2.041, "reflector");
}

function canopy({ frame: f, detail: d, glass: g }) {
  const begin = 48.68,
    end = 76.38;
  const roof = (r) => deck + 3.035 + Math.abs(r) * 0.116;
  function pane(a, b, l, r) {
    g.quad(at(a, l), at(b, l), at(b, r), at(a, r), roof(l), roof(r), "canopy");
  }
  for (const [lo, hi, n] of [
    [begin, 51.545, 2],
    [51.545, 56.395, 3],
    [56.395, end, 12],
  ]) {
    const span = (hi - lo) / n;
    const middle = lo === 51.545;
    for (let k = 0; k < n; k++) {
      const a = lo + k * span,
        b = a + span;
      pane(a, b, -1.524, middle ? -0.585 : 0);
      pane(a, b, middle ? 0.065 : 0, 1.524);
    }
  }
  for (const sign of [-1, 1]) {
    const r = sign * 1.362;
    f.box(begin, end, r - 0.043, r + 0.043, 3.104, 3.181, pewter);
    const eave = sign * 1.52;
    f.box(begin, end, eave - 0.011, eave + 0.011, 3.168, 3.209, trim);
  }
  const west = ["fairway", "name", "name", "web", "info", "name", "fairway"];
  const east = ["conestoga", "name", "name", "web", "info", "name", "conestoga"];
  for (const [i, s] of posts.entries()) {
    const r = i === 1 || i === 2 ? 0.211 : 0;
    f.post(s, r, -0.003, 3.015, 0.134, pewter, 12);
    d.post(s, r, -0.005, 0.143, 0.139, silver, 12);
    f.block(s, s, r, 0.139);
    if (i) {
      const a = i === 3 ? 56.392 : posts[i - 1] + 0.079;
      const b = i === 1 ? 51.548 : s - 0.079;
      if (i === 2) {
        f.box(a, b, -0.638, -0.58, 2.68, 3.018, "name", iron, iron);
        f.box(a, b, 0.06, 0.321, 2.68, 3.018, iron, "name", iron);
      } else {
        f.box(a, b, -0.11, 0.11, 2.68, 3.018, west[i - 1], east[i - 1], iron);
      }
    }
    outriggers({ frame: f, detail: d }, at, deck, s, r);
  }
  f.box(48.681, 48.789, -1.132, 1.132, 2.322, 2.667, iron, iron, "north", "info", trim);
  f.box(76.242, 76.35, -1.132, 1.132, 2.322, 2.667, iron, iron, "john", "south", trim);
  f.box(48.714, 48.832, -0.313, 0.313, 1.971, 2.239, silver, silver, "tracks", silver);
  f.box(58.875, 58.962, -1.295, 1.295, 2.277, 2.599, trim, trim, "msgN", "msgS");
  for (const x of [-0.957, 0.957]) {
    f.box(58.905, 58.942, x - 0.027, x + 0.027, 2.598, 2.999, trim);
    f.box(58.901, 59.057, x - 0.03, x + 0.03, 2.971, 3.009, iron);
  }
}

function fares({ frame: f }) {
  farePosts(f, at, deck, validators);
  fareMachines(f, machines);
  f.box(67.325, 67.495, 0.116, 0.292, 0.898, 1.595, iron, "intercom", "intercom", 0x0c4d85, 0x0c4d85);
  f.box(52.232, 52.388, 0.323, 0.471, 0.91, 1.484, iron, "service", 0x094581);
}

function southernEnd({ frame: f, detail: d }) {
  stationBins(f, [57.96, 96.051]);
  stationCabinet(f, 78.615);
  stationMap(f, d, 85.8225);
}

function lighting({ frame: f, detail: d }) {
  for (const s of [34.592, 83.872, 91.62, 101.24, 125.58]) {
    const approach = s < 40 || s > 114;
    const y = approach ? 0.16 - deck : 0;
    const h = approach ? 5.59 : 3.495;
    f.post(s, 0, y - 0.003, h, 0.069, iron);
    f.block(s, s, 0, 0.072, h, y);
    if (!approach) platformLamp(f, d, s, h);
    if (s > 87 && s < 103) continue;
    const dir = s < 40 ? -1 : 1;
    const k = dir * 0.354,
      level = h - 0.406;
    d.box(s - 0.032, s + 0.032, Math.min(k, 0), Math.max(k, 0), level, level + 0.048, silver);
    d.post(s, k, level - 0.101, level + 0.021, 0.097, 0xdbdacf);
    d.post(s, k, level - 0.17, level - 0.099, 0.077, 0x3c4245);
  }
  for (const r of [-0.816, 0.816]) {
    d.post(59.11, r, 2.638, 3.004, 0.034, silver);
    d.post(59.11, r, 2.507, 2.647, 0.108, 0xe2e0d8);
    d.post(59.11, r, 2.423, 2.514, 0.084, trim);
  }
}

export function allenStation(group, edges, details) {
  const batches = allenBatches(group, edges);
  anchor(batches);
  canopy(batches);
  windbreak(batches, at, deck, 59.53, 63.404);
  fares(batches);
  stationBenches(batches, at, deck, benches);
  southernEnd(batches);
  lighting(batches);
  const frame = batches.frame.finish("Allen Station");
  const glass = batches.glass.finish("Allen canopy and windscreens");
  const fittings = batches.detail.finish("Allen platform fittings");
  glass.castShadow = fittings.castShadow = false;
  const [x, z] = at(76);
  details.push((p, phone) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    frame.visible = d < (phone ? 185 : 310) ** 2;
    glass.visible = d < (phone ? 131 : 234) ** 2;
    fittings.visible = d < (phone ? 83 : 124) ** 2;
  });
}
