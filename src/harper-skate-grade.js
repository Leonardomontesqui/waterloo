import { ShapeUtils, Vector2 } from "three";
import { harper } from "./harper-site.js";

// Rim and toe pairs on the 2024 ortho, 23 px/m from (7, 3) in the library plan.
// Optional fields give the coping rise and the outer toe of the starter roll-in.
const intermediate = [
  [155,585,207,584], [155,646,207,640], [159,666,208,646], [173,684,212,649],
  [193,696,219,650], [212,699,230,650], [279,700,278,650], [299,700,295,644,0.08],
  [312,700,306,644,0.25], [323,700,316,644,0.49], [367,701,357,644,0.49],
  [393,698,377,642,0.49], [419,689,396,636,0.49], [445,674,422,622,0.49],
  [455,668,432,616,0.25], [467,661,444,614,0.07], [484,651,461,604],
  [562,605,537,560], [581,589,541,556], [590,568,541,551], [589,545,537,543],
  [554,481,505,505], [540,464,501,502], [515,452,496,502], [490,453,489,504],
  [473,461,472,514], [436,484,455,525], [423,490,437,534], [409,484,419,536],
  [367,458,401,533], [347,451,385,525], [323,453,348,503], [303,464,341,502],
  [288,485,336,510], [279,524,329,544], [274,531,317,561], [263,531,298,574],
  [202,530,283,580], [184,535,221,580], [167,548,213,581], [157,566,209,582],
];

const starter = [
  [538,238,585,249], [557,215,588,248], [578,206,592,249], [600,208,599,251],
  [750,266,730,302], [769,277,740,308], [783,294,748,318], [791,304,753,325,0.38],
  [820,341,776,356,0.38], [831,364,780,367,0.38], [831,427,780,418,0.38],
  [826,448,777,433,0.38], [812,470,770,445,0.38], [789,486,755,451,0.38],
  [769,492,745,451], [742,494,734,447], [718,485,725,439], [695,464,721,426],
  [684,443,720,413], [683,426,723,394,0.03,674,435], [683,407,725,376,0.23,653,441],
  [680,390,718,360,0.35,627,433], [671,381,705,347,0.35,617,407], [651,374,690,341,0.23,621,383],
  [631,367,666,336,0.03,631,372], [616,361,625,320], [545,335,565,298], [528,321,562,295],
  [519,301,563,289], [523,278,567,283],
];

const upper = 0.509, lower = 0.022;
const point = (x, z, y) => [7 + x / 23, 3 + z / 23, y];
const mix = (a, b, t) => a + (b - a) * t;
const cut = (a, b, t, y) => [mix(a[0], b[0], t), mix(a[1], b[1], t), y];

// Outer concrete edge and foot of the graded turf where the west deck rises.
const west = [
  [650,619,672,660], [432,742,448,789], [405,750,411,800], [362,753,362,803],
  [178,748,166,796], [151,741,118,775,0.19], [128.8,714.38,128.8,714.38,0.019],
  [128.8,660.33,128.8,660.33,0.019], [116,629,67,645,0.22], [116,572,60,569],
  [124,547,73,526], [142,521,103,484], [160,506,127,464], [212,473,164,435],
  [197,447,182,420], [264,405,267,351], [282,432,297,373], [314,418,312,367],
  [344,412,346,361], [366,415,384,366], [404,433,408,382], [426,435,427,385],
  [447,432,440,388], [469,421,451,379],
];
const east = [
  [492,388], [495,358], [481,322], [479,297], [483,273], [507,215], [526,189],
  [550,174], [575,168], [597,169], [617,174], [798,246], [818,248], [836,240],
  [847,226], [854.45,149.04], [910.34,167.9], [879,305], [874,328], [874,349],
  [910,349], [910,427], [873,427], [865,460], [851,485], [829,509], [804,528],
  [687,598],
];
const bank = [
  [469,421,492,388], [493,414,511,386], [516,413,532,388], [540,420,554,394],
  [561,435,578,410], [580,456,603,438], [617,518,648,505], [626,539,662,536],
  [629,559,670,558], [629,578,676,576], [650,619,687,598],
];
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const grade = p => (p[2] === lower || p[2] === -0.018 ? 0 : p[2] - 0.019);
const lawn = ([x, z, u = x, v = z]) => point(u, v, -0.018);
export const harperSkateCuts = [[...west, ...east].map(p => harper.point(...lawn(p)))];

let surface;
export function harperSkateSurface() {
  if (surface) return surface;
  const faces = [], bins = new Map();
  function add(a, b, c, kind) {
    const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (d === 0 && kind !== "wall" && kind !== "turf") return;
    if (d === 0 && (same(a, b) || same(b, c) || same(c, a))) return;
    if (d > 0) [a, b] = [b, a];
    faces.push([a, b, c, kind]);
    if (Math.abs(d) < 1e-8) return;
    const [x0, z0] = a, x1 = b[0] - x0, z1 = b[1] - z0, x2 = c[0] - x0, z2 = c[1] - z0;
    const ya = grade(a), yb = grade(b), yc = grade(c);
    const face = [x0, z0, x1, z1, x2, z2, x1 * z2 - x2 * z1, ya, yb - ya, yc - ya];
    const left = Math.floor(Math.min(x0, b[0], c[0]) / 2), right = Math.floor(Math.max(x0, b[0], c[0]) / 2);
    const top = Math.floor(Math.min(z0, b[1], c[1]) / 2), bottom = Math.floor(Math.max(z0, b[1], c[1]) / 2);
    for (let j = top; j <= bottom; j++) for (let i = left; i <= right; i++) {
      const k = i + 32 * j;
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k).push(face);
    }
  }
  function cap(outline, holes, kind) {
    const points = [...outline, ...holes.flat()];
    const plan = loop => loop.map(p => new Vector2(p[0], p[1]));
    for (const [i, j, k] of ShapeUtils.triangulateShape(plan(outline), holes.map(plan)))
      add(points[i], points[j], points[k], kind);
  }
  function strip(a, b, kind, loop = false) {
    for (let i = 0; i < a.length - (loop ? 0 : 1); i++) {
      const j = (i + 1) % a.length;
      const style = typeof kind === "string" ? kind : kind(i, j);
      if (!style) continue;
      add(a[i], a[j], b[i], style);
      add(b[i], a[j], b[j], style);
    }
  }
  // Ease up from the bowl floor, then follow a tangent the player's climb rate can track.
  function sweep(t, p, q) {
    const rise = q[2] - p[2], run = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const r = Math.max(0.32, Math.min(1, 2 * (1 - rise / (run * 0.92))));
    return t < r ? t * t / (r * (2 - r)) : (2 * t - r) / (2 - r);
  }
  function bowl(trace, deck, depth) {
    const y = deck - depth, deep = trace === intermediate;
    const pairs = trace.flatMap((a, i) => [0.23, 0.77].map(t => {
      const b = trace[(i + 1) % trace.length];
      const pair = Array.from({ length: 5 }, (_, k) => mix(a[k] || 0, b[k] || 0, t));
      if (a[5] || b[5]) pair.push(mix(a[5] || a[0], b[5] || b[0], t), mix(a[6] || a[1], b[6] || b[1], t));
      return pair;
    }));
    const toe = pairs.map(([, , x, z]) => point(x, z, y));
    const rim = pairs.map(([x, z, , , h]) => point(x, z, deck + h));
    const lip = rim.map(([x, z, h], i) => {
      const a = rim[(i + rim.length - 1) % rim.length], b = rim[(i + 1) % rim.length];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const normal = (deep ? 1 : -1) / Math.hypot(dx, dz);
      const span = pairs[i][5], raised = h > deck && !span, steel = 0.14;
      const move = (width, top) => [x - dz * width * normal, z + dx * width * normal, top];
      if (span) {
        const end = point(span, pairs[i][6], deck);
        return [
          cut(rim[i], end, 0.13, mix(h, deck, 0.06)),
          cut(rim[i], end, 0.45, mix(h, deck, 0.35)),
          cut(rim[i], end, 0.76, mix(h, deck, 0.81)), end,
        ];
      }
      const width = raised ? 0.4 : 0;
      return [
        move(steel, h), move(steel + width * 0.61, h),
        move(steel + width, raised ? deck + (h - deck) * 0.72 : deck),
        move(steel + width + (h - deck) * 0.81, deck),
      ];
    });
    cap(toe, [], deep ? "floor" : "sand");
    let prev = toe;
    for (const t of [0.16, 0.33, 0.51, 0.69, 0.85, 1]) {
      const row = t === 1 ? rim : toe.map((p, i) => cut(p, rim[i], t, mix(y, rim[i][2], sweep(t, p, rim[i]))));
      strip(prev, row, "ramp", true);
      prev = row;
    }
    for (let k = 0; k < 4; k++) {
      const row = lip.map(p => p[k]);
      strip(prev, row, (i, j) => pairs[i][5] || pairs[j][5] ? "ramp" :
        ["steel", "rim", "trim", "wall"][k], true);
      prev = row;
    }
    return prev;
  }

  const top = west.map(([x, z, , , y = upper]) => point(x, z, y));
  const low = east.map(([x, z]) => point(x, z, lower));
  const crest = bank.map(([x, z]) => point(x, z, upper));
  const base = bank.map(([, , x, z]) => point(x, z, lower));
  const landing = [point(165, 693, upper), point(148, 658, upper), point(140, 621, upper)];
  cap([...top.slice(0, 5), ...landing, ...top.slice(9), ...crest.slice(1, -1)], [bowl(intermediate, upper, 1.37)], "deck");
  cap([...top.slice(4, 10), ...landing.reverse()], [], "deck");
  cap([...low, ...base.slice(1, -1).reverse()], [bowl(starter, lower, 0.94)], "deck");
  let last = crest;
  for (const t of [0.12, 0.29, 0.52, 0.77, 1]) {
    const row = crest.map((p, i) => cut(p, base[i], t, mix(lower, upper, (1 - t) ** 2)));
    strip(last, row, "bank");
    add(last[0], row[0], lawn(west.at(-1)), "turf");
    add(last.at(-1), row.at(-1), lawn(west[0]), "turf");
    last = row;
  }
  strip(top, west.map(lawn), i => i !== 6 && "turf");
  strip(low, east.map(lawn), i => i !== 15 && "wall");
  for (const [i, j, k] of [[0, west.length - 1, 0], [bank.length - 1, 0, east.length - 1]]) {
    const foot = lawn(west[j]);
    add(foot, base[i], lawn(east[k]), "turf");
  }
  surface = { faces, bins };
  return surface;
}

export function harperSkateLevel(x, z) {
  if (x < -1771 || x > -1731 || z < -1363 || z > -1322) return;
  const [u, v] = harper.local(x, z);
  const bin = harperSkateSurface().bins.get(Math.floor(u / 2) + 32 * Math.floor(v / 2));
  if (!bin) return;
  for (const [x0, z0, x1, z1, x2, z2, d, y0, y1, y2] of bin) {
    const a = ((u - x0) * z2 - (v - z0) * x2) / d;
    const b = ((v - z0) * x1 - (u - x0) * z1) / d;
    if (a >= -1e-7 && b >= -1e-7 && a + b <= 1.0000001)
      return y0 + a * y1 + b * y2;
  }
}
