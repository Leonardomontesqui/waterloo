import { lots, walks } from "./king-weber-grade.js";
import { apron, belt, pylon, shell, stalls, storefront } from "./king-weber-lots.js";

function frame(main, f, u, foot, top, y, high) {
  const ends = [[u - 0.17, foot - 0.18], [u - 0.17, foot + 0.18],
    [u + 0.17, foot + 0.18], [u + 0.17, foot - 0.18]];
  const lower = ends.map(([x, d]) => f.point(x, d));
  const upper = ends.map(([x, d]) => f.point(x, d + top - foot));
  belt(main, lower, upper, y, high, "timber");
  f.stop(u - 0.17, u + 0.17, foot, 0.19);
}

export function farm(main, detail, ring) {
  const walls = ring.slice().reverse();
  shell(main, walls, 7.35, "coursed");
  main.cap(walls, 7.35, "roof");
  main.lot(lots.farm);
  main.cap(walks.farm, apron, "paving");
  main.cap(walks.weber, apron, "paving");
  const f = main.face(ring[2], ring[1]);
  const g = detail.face(ring[2], ring[1]);
  const king = main.face(ring[3], ring[2]);
  f.deck(0, f.length, 0, 4.4, apron, "herring");
  king.deck(0, king.length, 0, 2.13, apron, "paving");
  f.bays(1.14, 18.49, 0.55, 4.32, 6, 1, "goodGlass", 0.03, 0xbccbd3);
  g.bays(1.14, 18.49, 0.66, 1.51, 6, 1, "produce", 0.046);
  f.box(0.34, 19.44, 4.37, 4.62, 0.02, 1.43, "timber", "wood", true);
  f.bays(20.45, 29.13, 0.04, 3.34, 4, 1, "farmDoor", 0.04);
  f.bays(20.45, 29.13, 3.44, 6.57, 3, 1, "glass", 0.04);
  for (const x of [20.32, 24.79, 29.26]) {
    frame(main, f, x, 0.43, 0.43, apron, 9.72);
    frame(main, f, x, 3.17, 4.07, apron, 9.72);
    g.box(x - 0.23, x + 0.23, 7.62, 8.01, 0.18, 4.34, "timber", "timber", true);
  }
  f.box(18.99, 30.57, 9.72, 10.14, -0.76, 4.91, "timber", "wood", true);
  for (const y of [4.16, 7.75]) f.box(20.12, 29.46, y, y + 0.24, 3.42, 3.72, "timber", undefined, true);
  f.panel(22.14, 27.49, 4.51, 9.51, "farm", 4.16);
  king.panel(26.56, 31.91, 1.78, 6.88, "farm", 0.044);
  king.bays(3.22, 20.47, 1.63, 4.73, 6, 1, "glass", 0.023);
  king.box(2.88, 20.87, 4.78, 5.09, 0, 1.04, "wood", "timber");
  const corner = main.face(ring[4], ring[3]);
  corner.panel(1.57, 6.14, 2.06, 6.49, "farm", 0.028);
  const west = main.face(ring[1], ring[0]);
  west.bays(21.8, 32.04, 0.042, 4.09, 2, 1, "wash", 0.025);
  west.panel(18.5, 19.85, 0.043, 2.28, "poolDoor", 0.024);
  for (const [x, d] of [[7.6, -10.2], [22.9, -19.5], [32.9, -21.6], [26.2, -32.8]])
    g.box(x - 1.46, x + 1.46, 7.35, 8.64, d - 1.7, d + 1.7, "louver", "cladding", true);
  for (let i = 0; i < 10; i++) {
    const x = 9.7 + i * 1.74;
    g.deck(x, x + 0.16, 4.63, 9.46, 0.048, 0xe7c46c);
  }
  for (const [a, b, count] of [
    [[1962.09, -904.58], [1950.08, -869.81], 13],
    [[1972.37, -937.08], [1965.38, -913.7], 9],
    [[1936.57, -904.59], [1929.48, -880.16], 9],
    [[1946.8, -942.05], [1941.1, -921.07], 8],
    [[1922.71, -910.42], [1915.55, -887.07], 9],
    [[1933.22, -947.12], [1926.76, -925.73], 8],
    [[1900.22, -891.29], [1906.14, -908.76], 7],
    [[1909.3, -925.68], [1916.57, -949.23], 9],
    [[1936.07, -878.32], [1939.18, -889.62], 4],
    [[1940.66, -896.1], [1943.52, -905.91], 4],
    [[1946.81, -918.81], [1953.58, -941.58], 9],
  ]) stalls(detail, a, b, count);
}

function roundedFront(main, a, b) {
  const f = main.face(a, b), w = f.length, r = 7.4;
  const ring = [f.point(0, -10.2)];
  for (let i = 0; i <= 5; i++) {
    const t = (i * Math.PI) / 10;
    ring.push(f.point(r - r * Math.cos(t), -r + r * Math.sin(t)));
  }
  for (let i = 0; i <= 5; i++) {
    const t = (i * Math.PI) / 10;
    ring.push(f.point(w - r + r * Math.sin(t), -r + r * Math.cos(t)));
  }
  ring.push(f.point(w, -10.2));
  main.cap(ring, 9.03, "roof");
  const signs = ["ga", "gb", "gc", "gd", "ge"];
  for (let i = 0; i < ring.length; i++) {
    const l = main.face(ring[i], ring[(i + 1) % ring.length]);
    const { length } = l;
    const arc = i > 0 && i < 6;
    const wrap = i >= 7 && i <= 11;
    const n = Math.max(1, Math.round(length / 4.3));
    const back = i === ring.length - 1;
    if (!back) {
      l.bays(0, length, -0.06, 2.19, n, 1, "dark");
      l.bays(0, length, 2.19, 6.19, n, 1, arc || wrap ? "goodGlass" : "trim");
      l.stop(0, length);
    }
    l.bays(0, length, back ? 7.09 : 6.19, 8.79, n, 1, arc ? signs[i - 1] : "trim");
    l.panel(0, length, 8.79, 9.03, "metal");
  }
  f.panel(15.19, 26.39, 6.38, 8.65, "goodwill", 0.029);
  return [ring[0], ring[ring.length - 1]];
}

export function goodwill(main, detail, ring) {
  const [nw, sw] = roundedFront(main, ring[6], ring[5]);
  const rear = [sw, ring[4], ring[3], ring[2], ring[1], ring[0], nw];
  main.cap(rear, 7.09);
  main.lot(lots.goodwill);
  main.cap(walks.goodwill, apron, "paving");
  for (let i = 0; i < rear.length - 1; i++) {
    const f = main.face(rear[i], rear[i + 1]);
    const n = Math.ceil(f.length / 4.5);
    f.bays(0, f.length, -0.035, 2.19, n, 1, "dark");
    f.bays(0, f.length, 2.19, 6.81, n, 1, "trim");
    f.panel(0, f.length, 6.81, 7.09, "metal");
    f.stop(0, f.length);
  }
  const doors = main.face(rear[0], rear[1]);
  doors.bays(0.9, 18.76, 0.32, 3.58, 5, 1, "goodGlass", 0.036);
  doors.panel(6.03, 9.48, 0.044, 3.58, "entry", 0.058);
  doors.box(0.21, 23.41, 3.58, 3.88, 0.04, 1.32, "metal", "trim", true);
  doors.panel(2.06, 13.14, 3.99, 6.42, "goodwill", 0.072);
  doors.deck(0, doors.length, 0, 2.41, apron, "paving");
  const receiving = main.face(rear[1], rear[2]);
  receiving.bays(4.56, 16.25, 0.042, 4.22, 2, 1, "wash", 0.041);
  receiving.box(0.29, 17.02, 4.35, 4.67, 0.026, 5.26, "metal", "cladding", true);
  receiving.panel(5.37, 11.8, 4.72, 6.65, "donation", 0.039);
  const east = main.face(rear[2], rear[3]);
  east.box(5.03, 19.52, 7.09, 8.4, -6.61, -0.16, "cladding", "roof", true);
  const g = detail.face(rear[0], rear[1]);
  g.box(14.01, 25.81, 7.09, 8.82, -7.86, -4.14, "louver", "cladding", true);
  pylon(main, [1993.48, -853.45], [1997.16, -852.32], 1.74, 5.64, "goodPost", 0xd5cabb);
  stalls(detail, [2011.45, -806.13], [2033.64, -798.95], 8, 4.84);
  stalls(detail, [2058.21, -815.9], [2059.96, -801.66], 5);
}

function officeBay(line, l, r, door = false) {
  for (let i = 0; i < 5; i++) {
    const y = 3.44 * i;
    const trim = i === 0 ? "atrium" : "office";
    line.bays(l, r, y, y + 3.44, Math.round((r - l) / 5.16), 1, "grey", 0);
    if (i === 0 && door) {
      line.panel(l + 0.24, r - 0.24, 0.053, 2.6, "entry", 0.045);
    } else {
      line.bays(l, r, y + 0.34, y + 1.94, Math.round((r - l) / 5.16), 1, trim, 0.033);
      line.box(l, r, y + 1.94, y + 3.37, 0.04, 0.61, "grey", "panels", true);
    }
  }
}

export function office(main, detail, [ne, se, sw, nw]) {
  const corners = [nw, sw, se, ne];
  main.lot(lots.office);
  main.cap(walks.office, apron, "paving");
  for (let i = 0; i < 4; i++) {
    const f = main.face(corners[i], corners[(i + 1) % 4]);
    const w = f.length;
    const narrow = i % 2 === 0;
    const columns = narrow ? [0, w * 0.57, w] : [0, w * 0.32, w * 0.63, w];
    for (let j = 0; j < columns.length - 1; j++) {
      const x = columns[j], right = columns[j + 1];
      const core = (i === 3 && j === 0) || (i === 1 && j === 2);
      if (core) {
        f.box(x, right, -0.04, 17.96, 0, 0.83, "grey", "panels", true);
        for (let k = 1; k < 5; k++)
          f.panel(x + 4.25, x + 5.86, k * 3.44 + 0.46, k * 3.44 + 1.88, "office", 0.856);
        f.panel(x + 3.53, x + 6.41, 0.04, 2.52, "entry", 0.87);
      } else officeBay(f, x, right, i === 2 && j === 0);
      if (j) f.box(x - 0.36, x + 0.36, -0.036, 17.63, 0.011, 0.92, "grey", "panels", true);
    }
    f.stop(0, w, 0.58);
    f.panel(0, w, -0.082, 0, "panels");
    f.box(0.06, w - 0.06, 17.17, 17.34, -0.02, 0.56, "metal", "grey", true);
  }
  main.cap(corners, 17.2);
  const front = main.face(ne, nw);
  front.box(9.54, 18.09, 17.2, 21.21, -11.72, -2.02, "cladding", "panels", true);
  front.box(11, 18.09, 17.2, 19.63, -15.04, -11.74, "cladding", "grey", true);
  front.box(0.16, 9.48, 2.7, 3.65, 0.89, 4.62, "dark", "panels", true);
  front.deck(0, 11.64, -0.02, 5.28, apron, "paving");
  front.panel(4.09, 5.11, 2.76, 3.6, "one", 4.65);
  for (const x of [0.69, 8.63]) {
    front.box(x - 0.14, x + 0.14, 0.021, 2.7, 3.93, 4.21, "dark", "grey", true);
    front.stop(x, x, 4.06, 0.15);
  }
  const east = main.face(se, ne);
  east.deck(0, east.length, 0, 3.92, apron, "paving");
  const plant = detail.face(ne, nw);
  plant.bays(10.1, 17.45, 18.81, 20.28, 4, 1, "louver", -1.99);
  stalls(detail, [2073.4, -963.71], [2071.34, -940.9], 8);
  stalls(detail, [2060.18, -910.77], [2048.6, -862.24], 17);
}

function umbrella(detail, f, u, d) {
  const rim = [], peak = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / -4;
    const x = Math.cos(a), z = Math.sin(a);
    rim.push(f.point(u + x * 1.34, d + z * 1.34));
    peak.push(f.point(u + x * 0.052, d + z * 0.052));
  }
  belt(detail, rim, peak, 2.23, 2.63, "metal", 0xb02625);
  belt(detail, rim.reverse(), peak.reverse(), 2.21, 2.61, "metal", 0x8d2320);
  f.box(u - 0.035, u + 0.035, 0.022, 2.67, d - 0.035, d + 0.035, 0x292420, undefined, true);
  f.box(u - 0.42, u + 0.42, 0.77, 0.84, d - 0.42, d + 0.42, "wood", "dark", true);
  f.stop(u - 0.4, u + 0.4, d, 0.38);
}

export function wildcraft(main, detail, ring) {
  const walls = ring.slice().reverse();
  shell(main, walls, 5.18, "dark", 0xa19d98);
  main.cap(walls, 5.18);
  main.lot(lots.wildcraft);
  const king = main.face(ring[1], ring[0]);
  const front = main.face(ring[2], ring[1]);
  const patio = main.face(ring[4], ring[3]);
  for (const f of [king, front, patio]) {
    const n = Math.ceil(f.length / 3);
    f.bays(0.24, f.length - 0.23, 0.22, 2.84, n, 1, "wildGlass", 0.026);
    f.bays(0.21, f.length - 0.19, 2.85, 3.46, n, 1, "slatted", 0.027);
    f.box(0, f.length, 3.49, 3.98, 0.04, 1.67, "dark", "panels", true);
    f.box(0.12, f.length - 0.11, 4.97, 5.36, 0.06, 0.41, "wood", "timber", true);
  }
  king.panel(6.2, 16.82, 3.99, 5.17, "wild", 1.69);
  front.box(0.04, 11.91, 5.18, 6.42, -9.52, 0.041, "dark", "panels", true);
  front.panel(0.04, 11.91, 5.25, 6.29, "wild", 0.084);
  front.panel(2.17, 5.48, 0.056, 2.77, "entry", 0.058);
  front.deck(0, front.length, 0, 3.03, apron, "herring");
  for (const x of [0.42, 11.41]) {
    front.box(x - 0.16, x + 0.16, 0.013, 3.49, 1.04, 1.38, "timber", undefined, true);
    front.stop(x, x, 1.2, 0.19);
  }
  const g = detail.face(ring[4], ring[3]);
  patio.deck(0, patio.length, 0.024, 6.28, apron, "herring");
  patio.box(0.36, patio.length - 0.2, 0.025, 0.76, 5.91, 6.29, "limestone", "concrete", true);
  patio.stop(0.36, patio.length - 0.2, 6.11, 0.17);
  patio.box(0.08, 0.38, 0.023, 0.77, 0.09, 5.89, "limestone", "panels", true);
  main.collision(patio.point(0.22), patio.point(0.22, 5.88), 0.16);
  for (const x of [2.07, 5.36, 8.64, 11.92]) umbrella(detail, g, x, 4.11);
  for (let i = 0; i < 4; i++) {
    const x = 2.18 + i * 5.06;
    king.box(x, x + 3.16, -0.025, 0.92, 1.77, 2.18, "limestone", "panels", true);
    king.stop(x, x + 3.16, 1.98, 0.22);
  }
  pylon(main, [1986, -989.93], [1982.4, -990.91], 0.59, 2.63, "wildSign", 0x3e332e);
  stalls(detail, [1945.86, -992.46], [1938.3, -963.82], 11);
  stalls(detail, [1928.66, -999.44], [1922.7, -976.78], 8);
}
