const ivory = 0xe2e0d9;
const pine = 0x164a38;
const lintel = 0x49392f;
const slate = 0x758089;

function gable({ mesh, rect, sides }, l, t, r, b, eave, peak, end, trim, roof = slate) {
  const edge = rect(l, t, r, b), v = (t + b) / 2;
  const ridge = rect(l, v - 0.032, r, v + 0.032);
  sides(edge, eave, eave + 0.16, trim);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mesh.quad(edge[i], edge[j], ridge[j], ridge[i], eave + 0.16, peak, i % 2 ? end : "shingle", roof);
  }
  mesh.cap(ridge, peak, "shingle", roof);
}

function sash(f, xs, levels, skin, w, h, offset = 0.037) {
  for (const x of xs)
    for (const y of levels) f.panel(x - w / 2, x + w / 2, y, y + h, skin, offset);
}

function kuntzAlley({ block, pitch }) {
  const [north, west, south, east] = block(49.74, -229.42, 59.64, -212.5,
    -0.07, 7.86, "clinker", 0xe0cfc4, null, true);
  pitch(49.74, -229.42, 59.64, -212.5, 7.86, 10.44, -6.5, 0x747b85);
  for (const f of [north, south]) sash(f, [1.81, 5.7, 8.24], [1.08, 4.86], "sash1", 1.31, 2.07);
  for (const f of [west, east]) {
    sash(f, [1.65, 4.14, 11.86, 15.16], [1.08, 4.86], "sash0", 1.37, 2.11);
    sash(f, [7.86], [5.05], "paired0", 1.81, 1.91);
  }
  const porch = block(48.35, -224, 49.74, -219.8, -0.05, 3.92, "brick", 0xbcaaa3, null, true, 3);
  pitch(48.35, -224, 49.74, -219.8, 3.92, 4.86, -1.41, slate, null, 0.2);
  porch[1].panel(1.2, 3, 0.11, 2.62, "oak", 0.049);
  porch[1].panel(0.53, 3.67, 2.74, 3.77, "coupal", 0.045);
  porch[1].panel(0.57, 1.06, 1.68, 1.93, "n150", 0.034);
  block(59.64, -223.96, 61.06, -218.82, -0.06, 4.69, "brick", 0xccb8ac, "roof", true, 1);
  block(53.9, -212.5, 58.84, -210.72, -0.04, 3.48, "clinker", null, "roof", true, 0);
  const front = block(54.42, -230.87, 56.6, -229.42, -0.04, 3.77, "brick", null, "roof", true, 2);
  front[0].panel(0.48, 1.7, 0.1, 2.54, "door1", 0.045);
  block(51.66, -218.14, 52.36, -217.06, 8.26, 11.54, "brick", 0xc4b6ac, "stone");
}

function eckert({ p, mesh, sides, pitch, block }) {
  const ring = [
    p(60.12, -198.68), p(48.39, -198.68), p(48.39, -194.81), p(47.62, -194.81),
    p(46.6, -193.9), p(46.6, -191.48), p(47.62, -190.4), p(48.39, -190.4),
    p(48.39, -189.58), p(60.12, -189.58),
  ];
  block(45.92, -194.56, 46.46, -190.72, -0.04, 0.12, "stone", 0xbaac88, "garden");
  const faces = sides(ring, -0.07, 7.53, "buff", 0xf9edd6, true, 4.2);
  pitch(48.39, -198.68, 60.12, -189.58, 7.53, 9.6, 2.05, 0x5c796b);
  const bay = [...ring.slice(2, 8), p(49.24, -190.4), p(49.24, -194.81)];
  sides(bay, 7.53, 7.73, lintel);
  const [x, z] = p(48.53, -192.61);
  const crest = bay.map(([a, b]) => [x + (a - x) * 0.04, z + (b - z) * 0.04]);
  for (let i = 0; i < bay.length; i++) {
    const j = (i + 1) % bay.length;
    mesh.quad(bay[i], bay[j], crest[j], crest[i], 7.73, 8.35, "shingle", 0x55726a);
  }
  mesh.cap(crest, 8.35, "shingle", 0x55726a);
  for (const f of [faces[0], faces[8]]) sash(f, [1.83, 5.81, 9.96], [1.01, 4.45], "kuntzWindow", 1.32, 2.25);
  for (const i of [3, 4, 5]) {
    const f = faces[i];
    sash(f, [f.length / 2], [1.09, 4.41], "kuntzWindow", f.length * 0.72, 2.35);
  }
  const front = faces[1];
  front.panel(1.17, 2.86, 0.14, 2.95, "kuntzDoor", 0.036);
  front.panel(0.54, 1.02, 1.6, 1.85, "n156", 0.043);
  sash(front, [2], [4.46], "kuntzWindow", 1.49, 2.29);
  front.deck(-0.16, 3.75, 2.18, 0, 3.29, ivory);
  block(46.21, -198.84, 48.39, -194.93, 3.29, 3.54, "dentil", ivory, null, false, 3);
  pitch(46.21, -198.84, 48.39, -194.93, 3.54, 4.05, -0.84, 0x617e70, null, 0);
  for (const v of [-198.43, -195.48])
    block(46.45, v, 46.65, v + 0.22, 0, 3.29, "fluted", ivory, null, true);
  const rear = block(60.12, -196.52, 66.06, -190.5, -0.05, 5.4, "buff", 0xe6d8c3, null, true, 1);
  sash(rear[3], [1.33, 4.66], [1.14], "sash1", 1.28, 1.74);
  pitch(60.12, -196.52, 66.06, -190.5, 5.4, 6.94, 0.66, slate);
}

function portico(lot) {
  const { rect, mesh, block } = lot;
  const [north, west, south] = block(47.44, -183.42, 59.75, -174.32, -0.04, 7.78, ivory, null, null, true);
  gable(lot, 44.4, -183.68, 60.02, -174.06, 7.78, 9.79, 0xe7e4de, 0xc8c4be);
  const ceiling = rect(44.4, -183.66, 47.44, -174.1);
  mesh.quad(...ceiling.reverse(), 7.78, 7.78, 0xc2b7a6);
  for (const f of [north, south]) {
    sash(f, [2.08, 5.87, 10.37], [1.41, 4.78], "greekWindow", 1.19, 2.27);
    f.panel(0.04, f.length - 0.04, 0.05, 0.85, "stone", 0.029, 0x988d81);
  }
  sash(west, [2.19, 4.64, 7.08], [4.78], "greekWindow", 1.22, 2.3);
  sash(west, [4.64, 7.08], [1.41], "greekWindow", 1.22, 2.3);
  west.panel(1.51, 2.97, 0.28, 3.19, "door1", 0.042);
  west.panel(1.94, 2.54, 3.41, 3.7, "n160", 0.047);
  for (const v of [-183.02, -178.87, -174.72]) {
    block(44.68, v - 0.41, 45.5, v + 0.41, -0.06, 1.46, "base", ivory, null, true);
    block(44.61, v - 0.5, 45.57, v + 0.5, 1.46, 1.59, 0xd4cdbd, null, ivory);
    block(44.85, v - 0.22, 45.33, v + 0.22, 1.59, 7.78, "fluted", 0xf7f5ee, null);
  }
  const back = block(59.75, -182.2, 65.85, -175.25, -0.03, 5.61, ivory, null, null, true, 1);
  sash(back[2], [1.91, 4.82], [1.28], "greekWindow", 1.04, 2.12);
  gable(lot, 59.52, -182.4, 66.07, -175.02, 5.61, 7.08, 0xc7c5c4, 0xb6b1a8);
  block(58.28, -185.75, 69.28, -180.6, -0.05, 5.9, "buff", 0xc9bdb2, "roof", true);
}

function kumpf(lot) {
  const { block, pitch } = lot;
  const [north, porch] = block(27.24, -87.98, 43.6, -79.2, -0.04, 6.64, "siding", null, null, true);
  gable(lot, 26.91, -88.32, 43.92, -78.86, 6.64, 8.85, ivory, pine);
  sash(north, [1.48, 4.92], [1.02, 4.27], "kumpf", 1.82, 1.93);
  for (const [a, b, r, n] of [[-94.4, -87.98, 36.7, 3], [-79.2, -73.5, 43.57, 2]]) {
    const wing = block(26.98, a, r, b, -0.04, 3.35, "siding", 0xf4efe6, null, true, n === 3 ? 2 : 0);
    for (const f of [wing[1], wing[n === 3 ? 0 : 2]]) {
      const count = f === wing[1] ? n : Math.round(f.length / 3.4);
      for (let j = 0; j < count; j++)
        sash(f, [(j + 0.5) * f.length / count], [0.67], "kumpf", 1.86, 2.08);
    }
    pitch(26.98, a, r, b, 3.35, 5.5, (r - 26.98) / 2 - 2, 0x828588);
  }
  porch.panel(1.47, 2.71, 0.11, 2.65, "kumpfDoor", 0.045);
  porch.panel(2.93, 3.42, 1.58, 1.83, "n172", 0.033);
  sash(porch, [4.48, 6.92], [0.79], "kumpf", 1.96, 2.01);
  sash(porch, [2.13, 4.48, 6.92], [4.01], "sash1", 1.03, 1.71);
  block(25.98, -94.12, 26.91, -88.13, -0.04, 0.114, "stone", 0xc1ada0, "garden");
  block(25.41, -82.33, 26.91, -79.52, -0.04, 0.103, "stone", 0xb4a497, "garden");
  porch.box(-0.07, 8.86, 3.18, 3.44, 0, 1.92, pine);
  for (const x of [0.08, 7.63]) {
    porch.box(x, x + 1.05, 0.015, 3.196, 0.97, 1.79, "kumpfPost", "lattice", true);
    porch.box(x, x + 1.05, 3.428, 6.243, 0.97, 1.79, "kumpfPost", "lattice", true);
    porch.stop(x, x + 1.05, 1.38, 0.41, -0.1, 6.25);
  }
  porch.box(4.24, 4.46, 0.015, 3.196, 1.49, 1.74, pine, pine, true);
  porch.stop(4.22, 4.48, 1.62, 0.13, -0.12, 3.15);
  porch.box(4.24, 4.46, 3.428, 6.24, 1.49, 1.74, pine, pine, true);
  porch.bays(1.13, 7.63, 3.45, 4.4, 2, 1, "kumpfRail", 1.71);
  porch.deck(-0.15, 8.93, 1.99, 0, 6.23, pine);
  block(25.25, -88.13, 27.24, -79.05, 6.23, 6.49, pine, null, null, false, 3);
  pitch(25.25, -88.13, 27.24, -79.05, 6.49, 7.24, -2.89, 0x878889, null, 0);
  block(30.71, -83.98, 31.42, -83.2, 8.06, 9.89, "brick", 0xa9a7a1, "stone");
}

export function heritage(lot, id) {
  if (id === 150) kuntzAlley(lot);
  else if (id === 156) eckert(lot);
  else if (id === 160) portico(lot);
  else kumpf(lot);
}

function labatt(lot) {
  const { block, pitch } = lot;
  const [north, , , east] = block(-50.8, -136.78, -29.4, -126.87, -0.04, 7.2, "buff",
    0xf5dfc5, null, true);
  pitch(-50.8, -136.78, -29.4, -126.87, 7.2, 9.1, 5.64, slate);
  sash(north, [15.02, 19.08], [1.02, 4.42], "kuntzWindow", 1.38, 1.98);
  sash(east, [2.44], [1.18, 4.85], "paired0", 2.54, 1.32);
  const wing = block(-41.42, -140.52, -29.43, -136.78, -0.05, 7.22, "buff", 0xf2e4ca, null, true, 2);
  sash(wing[0], [1.84, 5.88, 9.56], [1.21, 4.64], "sash0", 1.62, 1.82);
  pitch(-41.42, -140.52, -29.43, -136.78, 7.22, 8.62, 4.06, slate);
  const bay = block(-32.03, -139.67, -28.84, -133.31, 0, 7.29, "buff", 0xf2e0cc, null, true, 1);
  gable(lot, -37.36, -139.88, -28.43, -133.09, 7.29, 9.79, 0xc6b699, lintel);
  bay[3].panel(1.3, 5.06, 0.29, 7.23, lintel, 0.043);
  sash(bay[3], [3.18], [0.81, 4.29], "labatt", 3.43, 2.4, 0.074);
  east.panel(4.34, 5.6, 0.11, 2.83, "oak", 0.05);
  east.box(3.78, 6.45, 3.01, 3.32, 0, 1.95, lintel);
  for (const x of [-41.41, -35.63])
    block(x, -132.94, x + 0.81, -131.92, 7.81, 11.13, "buff", null, "stone");
}

export function erbGood(lot) {
  const { mesh, block, rect, pitch } = lot;
  labatt(lot);
  block(-13.59, -119.96, -12.44, -105.34, -0.06, 0.114, "stone", 0xc9b798, "garden");
  block(-13.59, -97.38, -12.45, -91.76, -0.06, 0.111, "stone", 0xc9b798, "garden");
  const hall = block(-55.28, -129.42, -25.1, -119.72, -0.04, 4.7, "buff",
    0xdad3c9, "roof", true);
  hall[3].bays(0.28, 9.56, 0.24, 3.49, 4, 1, "upper", 0.041);
  hall[3].panel(3.82, 5.86, 0.12, 3.56, "oak", 0.074);
  hall[3].box(0.07, 9.63, 3.72, 4.09, 0, 1.32, "dentil", ivory);
  const rear = block(-63.34, -119.72, -37.82, -110.52, -0.05, 9.66, "buff", 0xd8c8b4, "roof", true, 0);
  rear[2].bays(0.64, 24.83, 1.23, 3.25, 8, 1, "paired0", 0.05);

  // Keep the driveway under the east gables open through to the rear lot.
  const lo = -37.82, hi = -14.1;
  const entry = block(lo, -120.78, hi, -104.62, -0.07, 3.97, "buff", null, null, true);
  const chapel = block(lo, -97.67, hi, -91.64, -0.07, 3.97, "buff", null, null, true);
  const upper = block(lo, -120.78, hi, -91.64, 3.97, 7.42, "buff", 0xf1e1d2, null);
  pitch(lo, -120.78, hi, -91.64, 7.42, 9.43, -5.21, 0x656f76);
  mesh.quad(...rect(lo, -104.62, hi, -97.67).reverse(), 3.97, 3.97, 0x88837d);
  for (const f of upper) f.stop(0, f.length, 0, 0.04, 3.97, 7.42);
  for (const f of [entry[2], chapel[0]]) {
    f.bays(1.2, 22.33, 0.89, 3.19, 7, 1, "upper", 0.05);
    f.panel(10.04, 13.39, 0.11, 3.25, "oak", 0.077);
  }
  entry[3].panel(0.21, 11.08, 3.29, 3.56, lintel, 0.062);
  entry[3].panel(4.19, 7.82, 1.14, 3.02, "erb", 0.038);
  sash(upper[3], [7.53, 8.99, 14.17, 15.58, 19.55, 20.93], [4.32], "kuntzWindow", 0.98, 2.16);
  for (const v of [-117.78, -107.06, -94.83]) {
    const end = block(hi, v - 2.31, -13.72, v + 2.31, -0.06, 7.23, "buff", 0xeeebdf, null, true, 1);
    gable(lot, -21, v - 2.49, -13.29, v + 2.49, 7.23, 9.44, 0xc6bba7, lintel);
    end[3].panel(0.62, 4, 0.72, 3.54, "erbBay", 0.04);
    end[3].panel(0.62, 4, 4.21, 6.81, v < -114 ? "erb" : "labatt", 0.04);
  }
  for (const f of [upper[0], upper[2], chapel[2]])
    sash(f, [4, 8.96, 13.92, 18.88], [f === chapel[2] ? 0.83 : 4.36], "paired0", 2.33, 2.33);
}
