import { site, union } from "./king-south-kit.js";

// The restored enamel marker sits on the outer edge of the east sidewalk.
function cityMarker(mesh, kit) {
  const { p, rect, block } = kit;
  const u = 11.19, v = 51.72;
  const steel = 0x303135;
  const panel = (width, depth, y, top, skin) => {
    const f = block(u - width, v - depth, u + width, v + depth, y, top, steel, null, steel);
    for (const i of [0, 2]) f[i].panel(0, 2 * width, y, top, skin, 0.019);
    if (skin === "waterloo") f[2].deck(0, 2 * width, 0, -2 * depth, y, steel);
  };
  const foot = rect(u - 0.166, v - 0.166, u + 0.166, v + 0.166);
  kit.sides(foot, -0.06, 0.13, steel);
  mesh.cap(foot, 0.13, steel);
  const post = Array.from({ length: 10 }, (_, i) => {
    const a = i * -Math.PI / 5;
    return p(u + 0.133 * Math.cos(a), v + 0.133 * Math.sin(a));
  });
  kit.sides(post, 0.13, 2.43, steel);
  mesh.collision(p(u, v), p(u, v), 0.156);
  panel(0.408, 0.155, 2.43, 8.03, "waterloo");
  panel(0.566, 0.182, 8.03, 8.86, "city");
}

// The driveway ends below follow the compiled sidewalk edge at +19 mm.
function approach(mesh, kit, edge, end, tint = 0xe5dfd8) {
  const under = edge.map(([u, v]) => kit.p(u, v));
  const ring = [kit.p(end, edge[0][1]), ...under, kit.p(end, edge.at(-1)[1])];
  mesh.cap(ring, 0.019, "stone", tint);
  mesh.wall(ring[0], ring[1], -0.03, 0.019, "stone", tint);
  mesh.wall(ring.at(-2), ring.at(-1), -0.03, 0.019, "stone", tint);
}

function travel(mesh, fine, kit) {
  const { p, sides, block } = kit;
  approach(mesh, kit, [[11.5532, -29.45], [11.532, -22.57]], 17.78);
  const plan = [
    p(43.02, -29.45), p(17.78, -29.45), p(17.78, -22.04),
    p(19.16, -22.04), p(19.16, -16.56), p(43.02, -16.56),
  ];
  sides(plan, -0.11, 0.4, "stone", 0x856c56, true);
  const faces = sides(plan, 0.4, 3.47, "stone", 0xde9f70, false, 4.1);
  sides(plan, 3.47, 3.59, "metal", 0xe2c9a8);
  const signs = sides(plan, 3.59, 4.73, "stone", 0xbab6a0);
  sides(plan, 4.73, 4.86, "metal", 0xb2a995);
  mesh.cap(plan, 4.86, "roof", 0xa0a19b);
  const [north, west, , end, south] = faces;
  const awning = (f, x, w) => {
    const l = x - w / 2, r = x + w / 2;
    mesh.quad(f.point(l, 0.92), f.point(r, 0.92), f.point(r, 0.01), f.point(l, 0.01),
      3.07, 3.66, "tent");
    f.panel(l, r, 2.86, 3.07, "band", 0.92);
    const underside = fine.face(f.point(r, 0.91), f.point(l, 0.91));
    fine.quad(underside.point(0), underside.point(w), underside.point(w, 0.9),
      underside.point(0, 0.9), 3.035, 3.625, 0xb8b3a7);
  };
  const window = (f, x, w) => {
    f.panel(x - w / 2, x + w / 2, 1.05, 3.14, "display", 0.038);
    awning(f, x, w + 0.46);
  };
  north.bays(2.7, 13.5, 1.06, 2.99, 3, 1, "display", 0.041, 0xd3d2ca);
  north.panel(15, 17.24, 0.012, 3.02, "agency", 0.043);
  window(north, 20.72, 4.4);
  west.panel(0.39, 2.59, 0.013, 3.02, "agency", 0.044);
  window(west, 4.92, 4.43);
  end.panel(1.26, 4.42, 1.28, 2.81, "mural", 0.04);
  end.panel(0.45, 1.05, 1.41, 2.22, "vent", 0.036);
  for (const x of [5.75, 15.18]) window(south, x, 4.51);
  for (const x of [2.06, 10.47, 19.91])
    south.panel(x - 1.42, x + 1.42, 1.27, 2.84, "mural", 0.043);
  for (const [i, x] of [[1, 4.35], [4, 10.47], [0, 16.24]])
    signs[i].panel(x - 2.31, x + 2.31, 3.59, 4.7, "vision", 0.069);
  for (let i = 1; i <= 4; i++) {
    const f = fine.face(plan[i], plan[i + 1]);
    f.box(i === 3 ? 0.068 : 0, f.length, 0.99, 1.052, 0, 0.06, 0x99745d);
  }
  block(37.45, -25.15, 39.38, -22.86, 4.86, 5.69, "vent", null, "metal");
  const board = block(15.12, -22.41, 17.46, -22.12, -0.1, 3.39, "metal", 0xebe9dd, "metal", true);
  board[2].panel(0.07, 2.27, 0.32, 2.58, "beach", 0.027);
  board[2].panel(0.03, 2.31, 2.61, 3.37, "vision", 0.027);
  board[0].panel(0.08, 2.26, 1.4, 2.21, "vision", 0.028);
}

const offices = {
  236: [18.68, 9.6, 28.92, 18.31, 5.8, 8.92, 1.28, 0xd6a491, 0xaf8880],
  238: [18.86, 20.63, 29.08, 28.32, 5.6, 8.55, -4.205, 0xe9bca4, 0x626974],
  242: [18.68, 31.04, 28.49, 38.88, 5.37, 8.4, -4.28, 0xb6938b, 0x736868],
  244: [19.12, 41.52, 29.29, 49.27, 5.71, 8.83, 1.3, 0xca9885, 0x9a8781],
  246: [19.06, 51.85, 29.57, 60.24, 5.75, 8.96, -4.555, 0xe5b8a5, 0x9b807b],
};

function office(mesh, fine, kit, id) {
  const [l, t, r, b, eave, peak, run, color, roof] = offices[id];
  const { rect, sides, block, pitch } = kit;
  const plan = rect(l, t, r, b);
  const brick = id === 242 || id === 244 ? "clinker" : "brick";
  sides(plan, -0.1, 0.67, "base", 0xafaaa0, true, 2.3);
  const faces = sides(plan, 0.67, eave, brick, color, false, brick === "brick" ? 3.6 : 2.3);
  pitch(l, t, r, b, eave, peak, run, roof, run < 0 && color);
  const west = faces[1], mid = (b - t) / 2;
  for (const i of [0, 2, 3]) {
    const f = faces[i];
    for (const at of [0.21, 0.55, 0.822]) {
      const x = at * f.length;
      f.panel(x - 0.53, x + 0.53, 3.86, 5.09, "sash" + (i % 3), 0.046);
      if (i !== 3 || at !== 0.55)
        f.panel(x - 0.51, x + 0.51, 1.22, 2.67, "sash" + ((id + i) % 3), 0.046);
    }
  }
  for (const k of [-1, 1]) {
    const x = mid + k * 1.81;
    west.panel(x - 0.87, x + 0.87, 3.91, 5.16, "paired" + (k < 0 ? 0 : 1), 0.052);
  }
  if (id !== 244) {
    block(l + 1.95, t + 0.23, l + 2.79, t + 0.86, eave - 0.08,
      Math.min(peak + 0.42, 9.26), "clinker", color, 0x62564c);
  }
  if (id === 236) {
    approach(mesh, kit, [[11.8198, 13.91], [11.8529, 15.66]], 15.99);
    const porch = block(15.99, 10.49, l, 16.22, -0.1, 2.88, brick, color, null, true, 3);
    pitch(15.99, 10.49, l, 16.22, 2.88, 4.4, -0.98, roof);
    porch[1].panel(0.58, 2.73, 0.69, 2.5, "paired0", 0.045);
    porch[1].panel(3.39, 4.57, 0.24, 2.53, "door0", 0.042);
    porch[0].panel(0.5, 2.12, 0.76, 2.52, "paired1", 0.043);
    block(r, 10.78, 31.29, 16.61, -0.1, 3.22, brick, color, "roof", true, 1);
    block(15.42, 13.52, 15.99, 15.36, -0.06, 0.245, "stone", 0xbfae9c, "stone", true, 3);
  } else if (id === 244) {
    approach(mesh, kit, [
      [12.037, 41.71], [12.0498, 44.2742], [12.0255, 47.0072],
      [12.6441, 46.9419], [13.152, 47.1727], [13.1597, 48.75],
    ], 13.91, 0xb3aea4);
    const shop = block(13.91, 42.02, l, 48.42, -0.1, 2.6, brick, 0xd5a18a, null, true, 3);
    shop[1].panel(0.82, 4.02, 0.97, 2.31, "agencyWindow", 0.043);
    shop[1].panel(4.62, 5.85, 0.015, 2.36, "door0", 0.05);
    const fascia = rect(13.35, 41.54, l, 48.9), curb = rect(13.68, 41.84, l, 48.6);
    mesh.cap(curb, 3.86, "roof");
    const wall = rect(13.91, 42.02, l, 48.42);
    const trim = sides(fascia, 2.57, 2.76, "metal", null, false, 0, 3);
    trim[1].panel(3.51, 4.6, 2.58, 2.76, "nameplate", 0.025);
    for (let i = 0; i < 3; i++) {
      mesh.quad(fascia[i], fascia[i + 1], curb[i + 1], curb[i], 2.76, 3.86, "shingle", 0xdfb5a3, 0.34);
      mesh.quad(fascia[i + 1], fascia[i], wall[i], wall[i + 1], 2.57, 2.57, 0xd7d3c4);
    }
  } else {
    if (id === 238) {
      approach(mesh, kit, [[11.913, 18.84], [11.926, 19.529], [11.9663, 27.59]], l, 0xc6bfb4);
      const ridge = [kit.p(l - 0.36, t + 4.08), kit.p(l - 0.36, t + 4.16)];
      const left = kit.p(l - 0.36, t + 2.14), right = kit.p(l - 0.36, t + 6.1);
      const join = [kit.p(21.94, t + 4.08), kit.p(21.94, t + 4.16)];
      mesh.quad(left, right, ridge[1], ridge[0], 5.76, 7.51, "brick", color, 0.61);
      mesh.quad(kit.p(21.94, t + 2.14), left, ridge[0], join[0], 5.76, 7.51, "shingle", roof);
      mesh.quad(right, kit.p(21.94, t + 6.1), join[1], ridge[1], 5.76, 7.51, "shingle", roof);
      mesh.cap([join[0], ridge[0], ridge[1], join[1]], 7.51, "shingle", roof);
    } else if (id === 242) {
      approach(mesh, kit, [[11.9727, 28.87], [11.9928, 32.88]], l, 0xc4b8ac);
      approach(mesh, kit, [[12.0064, 35.6], [12.0157, 37.46]], l);
    }
    west.bays(0.86, 3.89, 1.12, 2.72, 3, 1, "sash1", 0.04);
    west.panel(mid + 0.82, mid + 2.09, 0.27, 2.64, "door1", 0.05);
    const f = fine.face(plan[1], plan[2]);
    f.box(0.78, 3.97, 1.008, 1.121, 0, 0.118, 0xc2b8ad);
    const hi = id === 238 ? mid + 0.37 : 0.1;
    const span = id === 238 ? mid + 2.67 : mid * 2 - 0.1;
    mesh.quad(west.point(hi, 1.31), west.point(span, 1.31),
      west.point(span, 0), west.point(hi, 0), 2.86, 3.7, "shingle", roof, 0.43);
    west.box(hi, span, 2.76, 2.86, 0, 1.31, 0x72605a);
    west.box(mid + 0.54, mid + 2.42, -0.05, 0.27, 0, 0.77, "stone");
    west.stop(mid + 0.54, mid + 2.42, 0.62, 0.16);
    if (id === 246)
      block(r, 52.06, 35.86, 58.91, -0.1, 5.71, brick, color, "roof", true, 1);
  }
}

export function unionCorner(mesh, fine, id) {
  const kit = site(mesh, union);
  if (id === 234) return travel(mesh, fine, kit);
  office(mesh, fine, kit, id);
  if (id === 246) cityMarker(mesh, kit);
}
