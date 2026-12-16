import { balcony, king, site } from "./king-south-kit.js";

const plaster = 0xede2d6, soffit = 0xbcb5a9;
const panes = [0xf4eee5, 0xe4e2d9, 0xf5f6f2, 0xced5d7, 0xe5dbce, 0xfaf7ed];
const variations = panes.map((_, n) => [...panes.slice(n), ...panes.slice(0, n)]);

function arcade(mesh, fine, kit) {
  const { p, sides, block } = kit;
  const base = [
    p(-13.55, 61.94), p(-72.1, 61.94), p(-72.1, 88.7),
    p(-44.47, 88.7), p(-44.47, 81.93), p(-13.55, 81.93),
  ];
  const faces = sides(base, -0.075, 4.48, "alum", plaster, true, 4.1);
  for (const [i, f] of faces.entries()) {
    const n = [9, 4, 5, 1, 5, 3][i];
    for (let j = 0; j < n; j++) {
      const l = j * f.length / n, r = (j + 1) * f.length / n;
      const retail = i === 5 || (i === 0 && !j);
      const door = j === [2, 1, 3, 0, 2, 1][i];
      f.panel(l + 0.48, r - 0.48, 0.24, 3.97,
        retail ? "clothier" : "loftOffice", 0.043, panes[(j + i) % panes.length]);
      if (door) f.panel(l + 0.61, l + 2.76, 0.033, 3, "agency", 0.091);
      if (retail) f.panel(l + 0.49, r - 0.49, 3.08, 3.97, "nunes", 0.116);
      if (i === 2 && door) {
        f.panel(l + 0.47, r - 0.47, 3.14, 3.92, "lofts", 0.137);
        f.box(l + 0.22, r - 0.22, 2.99, 3.13, 0.06, 1.64, 0x504639);
      }
    }
  }
  // The covered drive from King turns south into the lot halfway under the tower.
  faces[0].deck(-0.41, 58.85, 0.25, -28.56, 4.48, soffit);
  for (const u of [-70.8, -62.3, -54.1, -45.95, -32.57, -24.61, -17.01, -14.1]) {
    block(u - 0.51, 88.84, u + 0.51, 89.94, -0.06, 4.48, "stone", plaster, null, true);
    const f = fine.face(p(u - 0.51, 89.94), p(u + 0.51, 89.94));
    f.box(-0.075, 1.095, 0.02, 0.39, -1.15, 0.06, "base", "base", true);
  }
  const apron = [
    [-11.66045, 55.64], [-13.26, 55.64], [-13.26, 58.0601], [-11.86409, 58.0631],
    [-11.88141, 60.26452], [-17.9214, 60.23445], [-17.92596, 60.24161],
    [-78.16227, 60.0186], [-78.16227, 61.2898], [-78.90923, 90.878],
    [-66.4833, 91.23924], [-42.175, 90.8424], [-41.2873, 89.2231],
    [-38.6269, 83.7906], [-37.5625, 82.7435], [-36.6032, 82.5302],
    [-20.46962, 82.55268], [-20.4759, 87.05276], [-35.2035, 87.0323],
    [-37.2686, 91.24894], [-39.28932, 90.25934], [-37.3163, 91.34086],
    [-37.7188, 92.0754], [-13.95229, 92.7663], [-12.6212, 92.7663],
    [-12.54652, 90.99593], [-12.51945, 90.27949], [-12.44813, 90.26879],
    [-12.45553, 87.79065], [-12.45475, 87.45959], [-12.44656, 87.06573],
    [-12.45884, 82.57464], [-12.30661, 82.57983], [-11.91904, 69.99082],
    [-11.74369, 60.26452],
  ];
  mesh.cap(apron.map(([u, s]) => p(u, s)), 0.019, "pavers", 0xe8e0d9);
}

function balconies(mesh, f, l, r) {
  for (let j = 0; j < 10; j++) balcony(mesh, f, l, r, 12.106 + 3.206 * j, 1.08);
}

function tower(mesh, kit) {
  const { p, rect, sides, block } = kit;
  const base = rect(-72.4, 61.69, -13.14, 90.5);
  const podium = sides(base, 4.48, 11.79, "alum", plaster, false, 3.5);
  for (const [i, f] of podium.entries()) {
    const n = i % 2 ? 5 : 10, w = f.length / n;
    for (let j = 0; j < n; j++) {
      const inset = j === 2 || (i % 2 === 0 && j === 7);
      f.bays(j * w + 0.33, (j + 1) * w - 0.33, 5.28, 11.32,
        1, 2, inset ? "loftInset" : "glazed", 0.057, panes);
    }
  }
  mesh.cap(base, 11.79);
  podium[2].deck(8.93, 50.62, 2.06, 0, 11.79, soffit);
  const plan = [
    p(-13.21, 61.77), p(-31.3, 61.77), p(-31.3, 70.61), p(-53.12, 70.61),
    p(-53.12, 61.77), p(-72.26, 61.77), p(-72.26, 90.43), p(-63.47, 90.43),
    p(-63.47, 92.56), p(-21.78, 92.56), p(-21.78, 90.43), p(-13.21, 90.43),
  ];
  const patterns = ["tibtt", "tt", "ttitt", "tt", "ttbit", "ittibtb", "ti", "b", "ittibittbi", "b", "it", "btitbbt"];
  const skin = { b: "loftThin", t: "loftTall", i: "loftInset" };
  for (let i = 0; i < plan.length; i++) {
    const f = mesh.face(plan[i], plan[(i + 1) % plan.length]);
    const row = patterns[i], w = f.length / row.length;
    for (let j = 0; j < row.length; j++)
      f.bays(j * w, (j + 1) * w, 11.79, 43.85, 1, 10, skin[row[j]], 0, variations[(i + j) % panes.length]);
    if (i === 8 || i === 0 || i === 4) {
      const start = i === 4 ? f.length - w : 0;
      balconies(mesh, f, start + 0.06, start + w - 0.06);
      if (i === 8) balconies(mesh, f, f.length - w + 0.06, f.length - 0.06);
    }
    f.panel(0, f.length, 43.85, 44.04, "metal", 0, 0xb3aba3);
  }
  mesh.cap(plan, 44.04);
  const terrace = rect(-53.12, 61.94, -31.3, 70.61);
  mesh.face(...terrace).bays(0, 21.82, 11.79, 14.7, 4, 1, "loftOffice", 0, panes);
  mesh.cap(terrace, 14.7, "base");
  const upper = [
    p(-13.39, 70.87), p(-72.04, 70.87), p(-72.04, 90.34), p(-63.47, 90.34),
    p(-63.47, 92.43), p(-21.78, 92.43), p(-21.78, 90.34), p(-13.39, 90.34),
  ];
  for (const [i, f] of sides(upper, 44.04, 48.75, "buff").entries())
    f.bays(0.49, f.length - 0.49, 44.22, 48.37, Math.max(1, Math.round(f.length / 5.12)), 1, "glazed", 0.064, panes);
  mesh.cap(upper, 48.75);
  const crown = rect(-63.47, 70.93, -21.78, 92.43);
  for (const [i, f] of sides(crown, 48.75, 51.96, "buff").entries())
    f.bays(0.63, f.length - 0.63, 48.87, 51.73, i % 2 ? 4 : 7, 1, "loftOffice", 0.06, panes);
  mesh.cap(crown, 51.96);
  block(-58.02, 74.61, -26.1, 87.74, 51.96, 54.5, "pier", 0xddd8cc);
  block(-49.98, 75.2, -33.67, 85.81, 54.5, 56.62, "vent", null, "metal");
}

export function bauerLofts(mesh, fine) {
  const kit = site(mesh, king);
  arcade(mesh, fine, kit);
  tower(mesh, kit);
}
