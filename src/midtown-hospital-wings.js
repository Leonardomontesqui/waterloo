const ground = -0.06;
const flashing = 0x555657;
const hues = [0xffffff, 0xe6e5e5, 0xebeeef, 0xf6f4f6];
const skin = (name) => (face, y, top) =>
  face.panel(0, face.length, y, top, name);

function wards(count, rows = 7, window = "ward") {
  return (f, y, top, i) => {
    const n = count || Math.round(f.length / 5.2) || 1;
    const bay = f.length / n,
      rise = (top - y - 0.22) / rows;
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < rows; k++) {
        const light = (i * 11 + j * 7 + k * 3 + j * k) % 13;
        const use = light < 3 && window === "ward" ? "bright" : window;
        f.panel(
          j * bay,
          (j + 1) * bay,
          y + rise * k,
          y + rise * (k + 1),
          use,
          0,
          hues[light % 4],
        );
      }
    }
    f.panel(0, f.length, top - 0.22, top, flashing);
    if (f.length > 6)
      f.box(
        0.12,
        f.length - 0.12,
        top - 0.19,
        top - 0.025,
        0,
        0.21,
        flashing,
        0x787979,
      );
  };
}

function mainTower(g) {
  const h = 24.65;
  const end = (f, y, top) => {
    const side = 0.45 * f.length;
    f.bays(0, side, y, top - 0.23, 1, 7, "slot", 0, hues);
    f.bays(side, side + 5.51, y, top - 0.23, 1, 7, "twin", 0, hues);
    f.bays(side + 5.51, f.length, y, top - 0.23, 1, 7, "brick");
    f.panel(0, f.length, top - 0.23, top, flashing);
  };
  const pair = wards(2);
  const curve = wards(1, 7, "curve");
  const arc = (a) => [-100.2 + 8.1 * Math.sin(a), 94 - 8.1 * Math.cos(a)];
  const front = [];
  for (let i = -2.5; i < 2.5; i++)
    front.push([...arc((i * Math.PI) / 10), curve]);
  const corner = [];
  for (let i = 4; i > 0; i--) {
    const a = (i * Math.PI) / 16;
    corner.push([
      -78.38 - 13.85 * Math.cos(a),
      64.54 + 13.85 * Math.sin(a),
      curve,
    ]);
  }
  g.block(
    [
      [-107.25, 68.97, wards(4)],
      [-129.96, 91, end],
      [-119.49, 102.18, pair],
      ...front,
      [...arc(Math.PI / 4), pair],
      [-81.59, 102.26, end],
      [-71.35, 91.88, wards(3)],
      ...corner,
      [-92.23, 64.54, wards(3)],
      [-91.76, 41.29],
      [-106.73, 41.16],
    ],
    ground,
    h,
    "brick",
  );

  const equipment = [
    [-105.39, 66.44],
    [-105.71, 70.68],
    [-109.71, 75.07],
    [-103.87, 81.93],
    [-96.24, 82.17],
    [-90.56, 75.06],
    [-94.44, 70.86],
    [-94.32, 66.44],
  ];
  g.block(equipment, h, 28.32, 0xa54c42, flashing);
  g.box(-105.15, 67.13, -94.78, 75.31, 28.32, 30.98, 0x994235, 0x5f5650);
  g.box(-103.61, 74.92, -96.96, 81.54, 28.32, 30.74, 0xa3483e, 0x5e5651);
  for (const [r, s, mast] of [
    [-106.4, 75, 13.9],
    [-93.4, 74, 15.6],
    [-95.4, 68, 11.1],
  ]) {
    g.post(r, s, 28.32, h + mast, 0.069, 0x817d77);
    g.post(r, s, h + mast, h + mast + 1.3, 0.035, 0x575656);
    for (let k = 30.4; k < h + mast - 0.7; k += 2.31)
      g.box(
        r - 0.31,
        s - 0.037,
        r + 0.3,
        s + 0.037,
        k,
        k + 0.06,
        0x655753,
        0x6a635d,
      );
  }
  for (const [r, s] of [
    [-120.9, 92.3],
    [-80.4, 93.25],
  ]) {
    g.box(r - 0.92, s - 0.87, r + 0.92, s + 0.87, h, h + 0.73, "vent", "steel");
  }
}

function northWings(g) {
  const high = wards(0, 6),
    vertical = wards(0, 5, "pier");
  g.block(
    [
      [-144.8, 11.21],
      [-145.26, 32.94],
      [-120, 33.45],
      [-120.32, 38.47],
      [-108, 38.93],
      [-87.57, 34.2],
      [-59.33, 34.81],
      [-53.26, 34.94, vertical],
      [-52.92, 13.11, vertical],
    ],
    ground,
    22.08,
    high,
  );
  g.block(
    [
      [-108.87, 31.95],
      [-109.14, 43.64],
      [-89.47, 43.92],
      [-89.22, 32.51],
    ],
    ground,
    29.79,
    wards(3, 8, "twin"),
  );
  g.face([-89.47, 43.92], [-89.22, 32.51]).panel(
    0.54,
    3.17,
    26.86,
    29.41,
    "hospital",
    0.038,
  );
  g.box(-131.44, 11.43, -100.23, 28.14, 22.08, 26.52, "screen", "gravel");
  g.box(-68.81, 13.38, -60.58, 28.08, 22.08, 23.27, "vent", "roof");
  g.block(
    [
      [-57.56, 13.08],
      [-57.86, 35.08],
      [-54, 35.17],
      [-53.55, 13.19],
    ],
    18.6,
    22.43,
    "siding",
    "steel",
  );

  g.block(
    [
      [-183.28, -20.48],
      [-183.72, 12.47],
      [-161.45, 12.84],
      [-161.74, 17.08],
      [-168.24, 24.36],
      [-168.66, 31.14],
      [-154.91, 31.36],
      [-154.78, 37.41],
      [-132.1, 38.03],
      [-132.03, 51.04],
      [-115.7, 51.71],
      [-115.97, 64.21],
      [-124.61, 72.96],
      [-135.48, 62.37],
      [-155.69, 81.81],
      [-138.75, 99.73],
      [-106.49, 72.09],
      [-104.42, 16.64],
      [-107.97, 4.94],
      [-132.46, 4.71],
      [-132.18, -19.65],
    ],
    ground,
    6.49,
    "brick",
  );
  g.box(-157.94, -12.09, -147.79, 4.72, 6.49, 10.44, "vent");
  g.box(-131.97, 39.15, -117.56, 50.44, 6.49, 11.69, "siding");
  g.block(
    [
      [-141.33, 74.88],
      [-130.8, 85.57],
      [-122.59, 77.67],
      [-132.63, 66.86],
    ],
    6.49,
    12.06,
    "dark",
  );
  g.block(
    [
      [-120.29, -30.36],
      [-120.7, -9.2],
      [-108.54, -9.03],
      [-108.74, 12.82],
      [-88.01, 14.69],
      [-65.17, 15.64],
      [-65.24, 44.92],
      [-39.06, 45.35],
      [-38.54, -22.97],
      [-42.04, -22.98],
      [-42.12, -18.65],
      [-47.15, -18.81],
      [-46.96, -29.02],
      [-68.53, -29.35],
      [-68.48, -31.35],
      [-94.93, -31.97],
      [-95, -29.89],
    ],
    ground,
    7.26,
    "pier",
  );
  g.box(-60.54, -28.63, -47.71, -7.28, 7.26, 11.79, "siding");
  g.box(-124.45, -17.52, -99.43, -10.35, ground, 10.46, "screen");
  g.box(-91.13, 32.21, -41.11, 51.2, ground, 6.87, "erBlue");
}

function emergency(g) {
  const glass = (f, y, top, i) => {
    const count = Math.max(1, Math.round(f.length / 4.52));
    f.bays(0, f.length, y, 4.13, count, 1, "erBlue", 0, hues);
    f.bays(
      0,
      f.length,
      4.13,
      top - 0.18,
      count,
      1,
      i % 2 ? "er" : "erBlue",
      0,
      hues,
    );
    f.panel(0, f.length, top - 0.18, top, "steel");
  };
  const opening = (f, y, top) => {
    f.panel(0, f.length, 4.13, top, "er");
    f.panel(0, 1.63, y, 4.13, "brick");
    f.panel(1.63, f.length, 3.39, 4.13, "siding");
    f.panel(1.63, f.length, y, 3.39, "lobby");
    const x = (f.length + 1.63) / 2;
    f.panel(x - 1.43, x + 1.43, 0.025, 3.34, "doors", 0.044);
    f.panel(x - 1.57, x + 1.57, 3.38, 4.01, "badge", 0.031);
    f.box(1.38, f.length - 0.14, top - 1.17, top - 1.04, 0, 0.51, "steel");
  };
  const curve = [];
  for (let i = 1; i <= 5; i++) {
    const a = (i * Math.PI) / 20;
    curve.push([
      -53.94 + Math.cos(a) * 15.5,
      75.07 + Math.sin(a) * 15.5,
      glass,
    ]);
  }
  g.block(
    [
      [-92.87, 44.02],
      [-93.16, 75.47],
      [-68.74, 112.78, wards(4, 2)],
      [-52.03, 97.34, "erBlue"],
      [-49.1, 94.23, "brick"],
      [-47.47, 92.6, opening],
      ...curve.reverse(),
      [-38.44, 75.07, glass],
      [-38.44, 43.25, glass],
      [-44.54, 43.07],
      [-44.58, 44.88],
    ],
    ground,
    8.42,
    glass,
  );
  g.block(
    [
      [-79.6, 44.16],
      [-79.75, 63.34],
      [-58.4, 63.68],
      [-58.14, 44.57],
    ],
    8.42,
    12.54,
    "screen",
  );
  g.box(-58.37, 47, -39.03, 56.86, 8.42, 11.94, "siding");
  g.box(-39.04, 66.85, -37.28, 70.54, ground, 12.22, "dark", flashing);
  g.face([-37.28, 70.54], [-37.28, 66.85]).panel(
    0.23,
    3.45,
    7.8,
    11.83,
    "wrhn",
    0.022,
  );
  const garage = (f, y, top) => {
    f.panel(0, f.length, y, 1.87, "siding");
    f.bays(
      0,
      f.length,
      1.87,
      top,
      Math.max(1, Math.round(f.length / 3.92)),
      1,
      "glass",
    );
  };
  g.block(
    [
      [-38.93, 55.17],
      [-38.93, 76.13, skin("ambulance")],
      [-25.43, 76.13, garage],
      [-25.43, 55.17, skin("ambulance")],
    ],
    ground,
    4.93,
    "siding",
  );
  g.box(-38.19, 54.14, -24.61, 77.06, 4.93, 5.44, "steel");
  for (const s of [54.14, 76.13])
    g.quad(
      [-38.19, s],
      [-24.61, s],
      [-24.61, s + 0.93],
      [-38.19, s + 0.93],
      4.93,
      4.93,
      "soffit",
    );
  g.quad(
    [-25.43, 55.07],
    [-24.61, 55.07],
    [-24.61, 76.13],
    [-25.43, 76.13],
    4.93,
    4.93,
    "soffit",
  );
}

function cancerCentre(g) {
  const frame = (f, y, top) => {
    const n = Math.max(1, Math.round(f.length / 4.1));
    f.panel(0, f.length, y, 0.35, "stone");
    f.bays(0, f.length, 0.35, 4.25, n, 1, "shop");
    f.panel(0, f.length, 4.25, 4.89, "steel");
    f.bays(0, f.length, 4.89, 9.12, n, 1, "glass", 0, hues);
    f.bays(0, f.length, 9.12, top, n, 1, "siding");
  };
  g.block(
    [
      [-149.21, 113],
      [-150.81, 169.5],
      [-173.05, 169.33],
      [-173.19, 179.88],
      [-138.81, 180.41],
      [-138.67, 177.18],
      [-130.63, 177.44],
      [-130.7, 180.64],
      [-125.04, 180.83],
      [-124.93, 172.11],
      [-121.83, 172.18],
      [-121.67, 166.65],
      [-118.62, 166.58, frame],
      [-118.2, 142.6, frame],
      [-122.78, 142.41, frame],
      [-122.9, 147.08],
      [-126.31, 147.07],
      [-125.65, 120.48, frame],
      [-134.18, 120.19],
      [-133.93, 111.05, frame],
      [-127.35, 104.91],
      [-124.17, 108.02],
      [-115.73, 99.68],
      [-127.1, 87.26],
      [-149.65, 108.18],
    ],
    ground,
    12.97,
    "brick",
  );
  g.box(-149.05, 110.85, -138.16, 167.67, 12.97, 18.1, "vent", "steel");
  for (let i = 0; i < 6; i++) {
    const s = 115 + i * 8.84;
    g.block(
      [
        [-160.43, s + 1.31],
        [-160.43, s + 5.04],
        [-148.93, s + 6.91],
        [-148.93, s],
      ],
      5.94,
      11.27,
      "dark",
      "copper",
    );
  }
  g.block(
    [
      [-188.67, 100.01],
      [-189.2, 126.49],
      [-185.61, 126.66],
      [-186.11, 155.01],
      [-171.91, 155.45],
      [-171.67, 129.88],
      [-176.42, 129.62],
      [-176.31, 126.53],
      [-169.71, 126.41],
      [-169.46, 114.71],
      [-167.89, 114.67],
      [-167.92, 171.4],
      [-146.24, 172],
      [-142.61, 108.88],
      [-157.17, 107.43],
      [-157.12, 99.71],
      [-166.48, 99.68],
      [-166.39, 89.69],
      [-185.37, 89.34],
      [-185.49, 100.24],
    ],
    ground,
    6.86,
    "siding",
    "gravel",
  );
  g.box(-173.01, 169.61, -136.32, 178.72, 12.97, 14.18, "screen");
  const f = g.face([-118.62, 166.58], [-118.2, 142.6]);
  f.box(1.48, 21.08, 3.69, 3.97, 0, 2.11, "steel", 0x797065);
  f.panel(1.87, 20.69, 3.72, 4.65, "cancer", 2.132);
  for (const t of [1.76, 5.1, 8.47, 12.78, 16.58, 20.36]) {
    f.box(t, t + 0.137, 0.01, 3.69, 1.86, 2.02, 0x865d43, 0x684839, true);
    f.stop(t, t + 0.137, 1.94, 0.094, -0.1, 3.69);
  }
}

export function hospitalWings(g) {
  northWings(g);
  mainTower(g);
  emergency(g);
  cancerCentre(g);
}

export function parkingDeck(g) {
  const level = 3.21;
  const deck = (f, y, top) => {
    const n = Math.max(1, Math.round(f.length / 8.1));
    for (let k = 0; k < 4; k++) {
      const a = y + k * level;
      f.bays(0, f.length, a, a + level, n, 1, "garage", 0, hues);
    }
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * f.length) / n;
      f.box(u - 0.18, u + 0.18, y, top - 0.32, 0, 0.22, "stone");
    }
  };
  g.block(
    [
      [-99.61, 185.1],
      [-99.54, 228.81],
      [-91.44, 228.81],
      [-91.45, 234.72],
      [-68.42, 234.67],
      [-68.41, 228.13],
      [-51.23, 228.14],
      [-51.2, 235.2],
      [-24.21, 235.23],
      [-24.18, 228.93],
      [-19.13, 228.95],
      [-19.1, 186.49],
      [-22.09, 186.42],
      [-22.07, 177.69],
      [-92.43, 177.81],
      [-92.41, 185.08],
    ],
    ground,
    ground + 4 * level,
    deck,
    "gravel",
  );
  g.block(
    [
      [-26.6, 177.33],
      [-26.6, 186.8],
      [-18.83, 186.8, skin("tower")],
      [-18.83, 177.33],
    ],
    ground,
    15.62,
    "brick",
  );
  g.box(-99.86, 177.52, -91.52, 185.67, ground, 14.81, "brick");
  g.box(-78.44, 182.23, -40.81, 186.76, 12.78, 13.51, "stone");
  for (let row = 0; row < 3; row++) {
    const s = 195.8 + row * 12.3;
    for (let i = 0; i < 26; i++) {
      const r = -96.2 + i * 2.89;
      g.cap(
        [
          [r, s],
          [r, s + 5.1],
          [r + 0.1, s + 5.1],
          [r + 0.1, s],
        ],
        12.808,
        0xe5deb9,
      );
    }
  }
}
