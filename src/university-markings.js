import { canvas, textures as t } from "./build.js";
import { interpolate, offsetLine } from "./ring-paving.js";
import { railPoint as at } from "./university-rail.js";

// Four elongated road stencils share one cutout material. The bike is
// seen from rider height, so the wheels are ellipses in plan.
function stencils() {
  const mat = t.painted.clone();
  mat.roughness = 0.94;
  mat.metalness = 0;
  mat.alphaTest = 0.44;
  mat.map = canvas(512, 1024, (g) => {
    g.fillStyle = g.strokeStyle = "#e8e5db";
    // Left, shared left and through, and straight arrows.
    const fill = (d) => g.fill(new Path2D(d));
    fill("M154 479V238Q154 150 98 145V235L21 128L98 18V94Q207 99 207 238V479Z");
    g.save();
    g.translate(256, 0);
    fill(
      "M134 486V341L97 283V362L17 220L97 204V236L134 284V140H91L159 18L228 140H185V486Z",
    );
    g.restore();
    g.save();
    g.translate(256, 512);
    fill("M97 491V148H53L125 18L203 148H154V491Z");
    g.restore();
    g.translate(0, 512);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = 11;
    for (const u of [55, 201]) {
      g.beginPath();
      g.ellipse(u, 344, 40, 69, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.stroke(
      new Path2D(
        "M55 344L94 239L120 344L55 344L91 253L170 253L120 344L170 253L201 344L164 221L189 212 M75 236L107 236",
      ),
    );
    fill("M115 164V85L72 115L129 17L186 115L142 85V164Z");
    g.fillRect(19, 442, 218, 12);
  });
  return mat;
}
function pigment(hex) {
  const mat = t.painted.clone();
  mat.metalness = 0;
  mat.roughness = 0.93;
  mat.color.set(hex);
  return mat;
}

function skip(p, edge, on, off, width = 0.116, m = p.white) {
  let phase = 0;
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1],
      b = edge[i];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = -phase; d < length; d += on + off) {
      const start = Math.max(0, d),
        end = Math.min(d + on, length);
      if (end - start > 0.022)
        p.line(
          interpolate(a, b, start / length),
          interpolate(a, b, end / length),
          width,
          m,
          0.033,
        );
    }
    phase = (phase + length) % (on + off);
  }
}

export function avenueMarkings(p) {
  const stencil = stencils(),
    green = pigment(0x679c65),
    red = pigment(0x995846);
  const paint = (pts, w = 0.123, m = p.white, h = 0.033) =>
    p.stripe(pts, w, m, h);
  const bar = (a, b, w = 0.403, m = p.white, h = 0.035) =>
    p.line(a, b, w, m, h);
  const dash = (pts, on = 3.4, off = 6.9, width, m) =>
    skip(p, pts, on, off, width, m);
  const mark = (x, z, a, tile = 0, w = 1.74, l = 3.52) =>
    p.decal(x, z, a, w, l, tile, 0.041, stencil);
  const east = Math.PI / 2,
    west = -east;
  // The yellow lines diverge twice. The eastbound left pocket serves
  // University Shops Plaza. The next one serves Phillip itself.
  // prettier-ignore
  const medianA=[at(28.031,51.986),[464.04,205.6],[473.29,200.21],[479.43,196.72]];
  // prettier-ignore
  const medianB=[at(28.243,54.371),[464.95,206.63],[473.89,201.46],[480.25,197.86]];
  paint(medianA, 0.103, p.yellow);
  paint(medianB, 0.108, p.yellow);
  // Two-way centre lane. End the left turn chevrons at the junctions.
  // prettier-ignore
  for(const run of [
    [[500.85,187.01],[514.73,182.44],[528.54,178.68],[542.86,175.64],[556.55,173.7],[574.01,173.44],[595.03,173.45]],
    [[498.99,190.58],[515.73,185.31],[530.27,181.28],[544.32,178.52],[558.18,176.96]],
    [[627.33,173.45],[645.6,173.49],[658.17,173.48],[677.93,173.61],[693.17,173.66],[712.23,173.81],[730.92,174.09],[749.87,174.47],[765.47,174.87],[779.37,175.15],[795.35,176.55],[805.92,176.63]],
    [[628.24,176.37],[647.18,176.45],[664.1,174.26]],
    [[830.64,176.86],[848.22,176.93],[875.56,177.02],[902.11,177.24],[913.71,177.37]]
  ]) paint(run,.112,p.yellow);
  dash(
    [
      [480.25, 197.86],
      [489.38, 193.89],
      [498.99, 190.58],
    ],
    1.4,
    2.4,
    0.104,
    p.yellow,
  );
  // The lane dividers follow both carriageways around the bend.
  // prettier-ignore
  for (const run of [
    [at(38.398,47.119),[475.25,195.71],[486.72,190.16],[500.7,184.35],[515.22,179.08],[530.19,175.02],[544.65,172.36],[561.1,170.69],[576.83,170.2],[596.85,170.19]],
    [at(41.893,56.701),[481.09,203.52],[492.06,198.4],[505.02,193.12],[517.25,188.95],[528.25,185.37],[543.44,182.07],[557.81,180.26],[572.97,179.86],[587.65,179.78],[597.28,179.72]],
    [[627.9,170.16],[647.11,170.23],[672.67,170.33],[696.93,170.44],[716.56,170.74],[743.21,171.54],[771.88,172.57],[801.36,173.27]],
    [[626.21,179.78],[643.5,179.86],[670.39,179.99],[695.87,180.04],[713.5,180.14],[748.57,180.19],[768.68,180.22],[790.21,180.23]],
    [[832.03,173.6],[854.46,173.68],[886.36,173.77],[911.9,173.82]],
    [[831.46,180.35],[857,180.38],[884.93,180.45],[911.77,180.6]],
  ]) dash(run);
  paint(
    [
      [563.72, 176.75],
      [580.52, 176.7],
      [598.32, 176.73],
    ],
    0.115,
  );
  dash(
    [
      [558.36, 176.93],
      [563.72, 176.75],
    ],
    1.56,
    2.14,
  );
  dash(
    [
      [665.91, 176.8],
      [697.22, 176.77],
      [725.58, 176.65],
      [752.23, 176.65],
      [790.11, 176.72],
    ],
    3.28,
    5.44,
  );
  for (const [x, z, a] of [
    [474.97, 203.4, 2.08],
    [561.81, 175.32, 1.64],
    [585.61, 175.26, east],
    [632.49, 174.94, west],
    [648.33, 175, west],
    [677.37, 175.58, east],
    [714.04, 175.21, west],
    [505.91, 178.43, west - 0.32],
    [609.46, 196.37, 0.08],
  ])
    mark(x, z, a);
  mark(606.16, 150.46, -0.03, 3);
  mark(610.22, 150.44, -0.03, 1);
  // Diagonal, elongated X marks just ahead of the ION crossing.
  for (const [x, z, r, w] of [
    [556.12, 171.54, 2.81, 1.12],
    [556.03, 175.38, 2.85, 0.94],
    [556.14, 168.79, 1.45, 0.41],
  ])
    for (const d of [-1, 1])
      bar(
        [x - r, z - d * w + 0.33],
        [x + r, z + d * w - 0.33],
        w > 0.6 ? 0.375 : 0.19,
      );

  // White cycle lane edges. The painted buffer separates from the curb
  // before each turn right through the cycle lane.
  // prettier-ignore
  const northBike = [
    [at(40.407,44.293),[468.53,196.46],[473,194.18]],
    [[506.36,180.22],[516.43,176.88],[526.02,174.16],[539.24,171.68],[552.69,169.65],[571.47,167.56],[593.84,167.18]],
    [[696.21,167.82],[714.08,168.26],[739.39,168.86],[761.64,169.37],[778.39,169.83],[803.63,170.06]],
    [[830.18,170.17],[849.48,170.16],[870.83,170.18],[887.14,170.09],[913.03,170.26]],
  ];
  // prettier-ignore
  const southBike = [
    [at(38.387,61.675),[476.69,211.9],[488.2,206.05],[500.11,200.63],[513.39,195.71],[528.5,191.08],[544.02,187.64],[558.13,185.22],[575.29,183.75],[597.51,183.44]],
    [[624.71,183.33],[642.19,183.33]],
    [[674.46,183.41],[700.13,183.42],[724.13,183.55],[742.44,183.64],[765.58,183.76],[788.61,183.86],[810.12,183.92]],
    [[830.97,184.03],[854.24,183.95],[879.62,184.09],[912.96,184.24]],
  ];
  for (const edge of [...northBike, ...southBike]) paint(edge, 0.135);
  dash(
    [
      [473, 194.18],
      [484.4, 188.72],
      [496.51, 183.74],
      [506.36, 180.22],
    ],
    1.14,
    1.83,
    0.128,
  );
  paint(
    [
      [495.43, 184.16],
      [504.91, 180.87],
      [519.09, 176.17],
      [532.76, 173.09],
    ],
    0.132,
  );
  paint(
    [
      [492.62, 183.04],
      [510.65, 177.09],
      [531.85, 172.2],
      [544.72, 169.94],
      [553.5, 168.72],
      [572.51, 166.74],
      [591.32, 166.43],
    ],
    0.116,
  );
  dash(
    [
      [632.08, 167.35],
      [656.25, 167.46],
      [675.21, 167.46],
      [696.21, 167.82],
    ],
    1.45,
    2.75,
    0.124,
  );
  dash(
    [
      [642.19, 183.33],
      [657.56, 183.4],
      [674.46, 183.41],
    ],
    1.21,
    2.08,
    0.126,
  );
  for (const [x, z, a] of [
    [460.88, 218.91, 2.09],
    [534.51, 190.45, 1.83],
    [548.54, 169.39, -1.71],
    [598.21, 184.17, east],
    [592.98, 166.22, west],
    [703.61, 166.94, west],
    [800.61, 169.06, west],
    [836.15, 169.39, west],
    [806.29, 184.64, east],
    [839.77, 184.93, east],
  ])
    mark(x, z, a, 2, 1.12, 2.57);

  // Crossing paint is drawn as short strips across each change of grade.
  // Green crossrides have a dashed outline on both long edges.
  function zebra(a, b, w, n) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = ((b[1] - a[1]) / d) * w * 0.5,
      dz = ((a[0] - b[0]) / d) * w * 0.5;
    for (let i = 0; i < n; i++) {
      const [x, z] = interpolate(a, b, (i + 0.5) / n);
      bar([x - dx, z - dz], [x + dx, z + dz], 0.51);
    }
    for (const offset of [-w * 0.5, w * 0.5])
      paint(offsetLine([a, b], offset), 0.101);
  }
  function crossride(a, b, w = 1.49) {
    bar(a, b, w, green, 0.034);
    for (const side of [-w * 0.5, w * 0.5])
      dash(offsetLine([a, b], side), 0.51, 0.64, 0.18);
  }
  zebra([599.55, 164.55], [602.37, 184.93], 2.61, 21);
  zebra([623.47, 164.63], [623.3, 185.1], 2.43, 21);
  zebra([602.44, 162.35], [619.22, 162.25], 2.29, 17);
  zebra([605.13, 188.05], [616.83, 188.12], 2.31, 12);
  crossride([600.82, 166.58], [622.14, 166.4]);
  crossride([603.74, 184.72], [622.07, 184.94]);
  crossride([605.14, 147.624], [605.26, 158.14], 1.48);
  bar([597.91, 174.74], [599.32, 184.94], 0.504);
  bar([625.82, 164.83], [625.59, 173.44], 0.51);
  bar([604.01, 159.04], [609.44, 159.06], 0.58);
  bar([609.57, 190.79], [616.01, 190.84], 0.446);
  paint(
    [
      [609.59, 147.624],
      [609.81, 160.28],
    ],
    0.108,
    p.yellow,
  );
  zebra([806.9, 168.01], [813.49, 185.28], 2.87, 20);
  zebra([811.32, 166.12], [821.47, 166.21], 2.65, 11);
  zebra([818.36, 188.7], [828.03, 188.76], 2.42, 10);
  crossride([808.45, 169.12], [829.19, 169.32]);
  crossride([814.26, 184.94], [830.51, 185.11]);
  bar([792.5, 176.89], [792.7, 184.89], 0.456);
  bar([830.41, 170.73], [830.49, 176.69], 0.487);
  bar([813.12, 163.18], [816.45, 163.31], 0.448);
  bar([822.63, 190.74], [826.9, 190.76], 0.459);
  // Cast iron tactile plates at the main crossing and secondary junction.
  for (const [a, b] of [
    [
      [598.14, 164.28],
      [600.33, 163.81],
    ],
    [
      [600.86, 185.61],
      [603.78, 186.03],
    ],
    [
      [622.22, 164.18],
      [624.82, 164.96],
    ],
    [
      [622.12, 185.61],
      [624.27, 185.28],
    ],
    [
      [601.69, 161.1],
      [600.28, 163.26],
    ],
    [
      [618.43, 160.42],
      [619.96, 162.9],
    ],
    [
      [604.32, 187.27],
      [604.35, 189.12],
    ],
    [
      [617.96, 187.72],
      [617.01, 189.18],
    ],
    [
      [805.11, 167.36],
      [807.92, 166.95],
    ],
    [
      [811.39, 186.26],
      [813.38, 187.65],
    ],
    [
      [811.39, 163.99],
      [809.23, 166.62],
    ],
    [
      [822.35, 163.96],
      [823.94, 165.92],
    ],
    [
      [814.5, 188.52],
      [815.48, 190.43],
    ],
    [
      [827.14, 189.82],
      [828.46, 188.07],
    ],
  ])
    bar(a, b, 0.481, red, 0.065);
}
