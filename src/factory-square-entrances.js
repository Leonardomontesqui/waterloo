const silver = 0xb8c1c5,
  jamb = 0x46535c;
const top = 10.82,
  crown = 9.14;

function phillip({ face, wall, stop, cut, at }) {
  const front = (u, v) => face([u, v], [u + 1, v]);
  const beam = front(156.23, 124.14);
  beam.panel(0, 20.01, crown, top, "tenants");
  beam.panel(0, 1.62, -0.21, crown, "trim");
  beam.deck(1.62, 20.01, 0, -5.19, crown, "honey", 0xcfd2c6);
  wall([176.24, 124.14], [176.24, 118.95], crown, top, "panel");
  wall([156.23, 118.82], [156.23, 124.14], -0.21, top, "trim");
  wall([157.85, 124.14], [157.85, 122.91], -0.21, 3.12, "trim");
  wall([157.85, 124.14], [157.85, 123.66], 3.12, 3.78, "trim");
  wall([157.85, 124.14], [157.85, 118.95], 3.78, crown, "trim");
  stop([156.23, 118.82], [156.23, 124.14], top);
  stop([156.23, 124.14], [157.85, 124.14], top);
  stop([157.85, 124.14], [157.85, 122.91]);

  const back = front(157.85, 118.95);
  back.panel(0, 4.41, 3.78, crown, "trim", 0, 0x8c959f);
  back.panel(4.41, 17.64, 3.78, crown, "office");
  back.panel(17.64, 18.39, -0.21, crown, "trim");
  back.panel(13.61, 17.64, -0.21, 3.12, "glass");
  back.panel(14.03, 17.64, 3.12, 3.78, "spandrel");
  cut.wall(at(166.65, 123.5), at(168.9, 123.5), 3.582, 4.862, "number");
  back.stop(13.61, 18.39);
  const entry = front(157.85, 122.91);
  entry.panel(0, 5.4, -0.21, 3.12, "glass");
  entry.panel(5.4, 7.51, -0.21, 3.12, "entry");
  entry.panel(7.51, 8.74, -0.21, 3.12, "pane");
  entry.panel(8.74, 10.85, -0.21, 3.12, "entry");
  entry.panel(10.85, 13.61, -0.21, 3.12, "glass");
  entry.stop(0, 13.61);
  wall([171.46, 122.91], [171.46, 118.95], -0.21, 3.12, "glass");
  stop([171.46, 122.91], [171.46, 118.95]);
  const ledge = front(157.85, 123.66);
  ledge.deck(0, 14.03, -4.71, 0, 3.78, "roof");
  ledge.deck(0, 13.61, 0, -0.75, 3.12, silver);
  ledge.deck(13.61, 14.03, 0, -4.71, 3.12, silver);
  ledge.panel(0, 14.03, 3.12, 3.78, "spandrel");
  wall([171.88, 123.66], [171.88, 118.95], 3.12, 3.78, "spandrel");

  const lane = face([176.24, 0.32], [156.23, 0.32]);
  lane.bays(0, 20.01, 7.05, 9.25, 3, 1, "windows");
  lane.bays(0, 20.01, 9.25, top, 3, 1, "block");
  lane.panel(0, 6.78, -0.21, 7.05, "block");
  lane.panel(6.78, 10.84, -0.21, 4.22, "glass");
  lane.panel(10.84, 13.01, -0.21, 4.22, "entry");
  lane.panel(13.01, 16.16, -0.21, 4.22, "glass");
  lane.panel(6.78, 16.16, 4.22, 7.05, "panel");
  lane.panel(16.16, 20.01, -0.21, 7.05, "block");
  lane.stop(0, 20.01, 0, 0.055, -0.21, top);
}

function transit({ face, wall, stop, mesh, at, cut, brace }) {
  const a = [14.66, -9.88],
    b = [5.14, -3.36],
    c = [5.14, -9.88],
    d = [3.54, -9.88];
  const outside = face(a, d);
  outside.panel(0, outside.length, crown, top, "spandrel");
  outside.panel(9.52, outside.length, -0.21, crown, "trim");
  wall(b, c, -0.21, crown, "honey");
  stop(c, d, top);
  stop(c, b, top);
  const side = face(d, [3.54, 8.44]);
  side.bays(0, 18.32, 6.41, top, 3, 1, "panel");
  side.panel(0, 6.52, -0.21, 6.41, "trim");
  side.panel(6.52, 15.54, -0.21, 6.41, "glass");
  side.panel(15.54, 18.32, -0.21, 6.41, "trim");
  side.stop(0, 18.32, 0, 0.056, -0.21, top);
  wall([3.54, 8.44], [5.24, 8.44], -0.21, top, "trim");
  stop([3.54, 8.44], [5.24, 8.44]);
  const s = face(a, b);
  s.panel(0, s.length, 3.24, crown, "ion");
  for (const [l, r, skin] of [
    [0, 2.76, "glass"],
    [2.76, 4.87, "entry"],
    [4.87, 6.46, "glass"],
    [6.46, 8.57, "entry"],
    [8.57, s.length, "glass"],
  ])
    s.panel(l, r, -0.21, 3.24, skin === "glass" ? (r - l < 2 ? "pane" : "sideGlass") : skin);
  s.panel(0, s.length, 2.89, 3.24, "spandrel", 0.026, 0xe7f0f1);
  cut.wall(s.point(4.66, 0.048), s.point(6.77, 0.048), 2.81, 3.86, "number");
  s.stop(0, s.length, 0, 0.055, -0.21, top);
  const slope = face([26.09, -1.96], a);
  slope.panel(0, slope.length, -0.21, 2.72, "trim");
  slope.bays(0, slope.length, 2.72, 4.43, 3, 1, "baySide");
  slope.bays(0, slope.length, 4.43, top, 2, 1, "panel");
  slope.stop(0, slope.length, 0, 0.045, -0.21, top);
  wall([26.09, 0.32], [26.09, -1.96], -0.21, top, "trim");
  stop([26.09, 0.32], [26.09, -1.96]);
  const soffit = [c, a, b];
  const middle = at((c[0] + a[0] + b[0]) / 3, (c[1] + a[1] + b[1]) / 3);
  const half = ([x, z], [u, v]) => at((x + u) / 2, (z + v) / 2);
  for (let i = 0; i < 3; i++) {
    const p = soffit[i];
    mesh.quad(
      at(...p),
      half(p, soffit[(i + 1) % 3]),
      middle,
      half(p, soffit[(i + 2) % 3]),
      crown,
      crown,
      "honey",
    );
  }
  const shoe = [7.9, -8.33];
  for (const [u, v] of [
    [5.43, -9.43],
    [13.4, -9.48],
  ])
    brace([shoe[0] + Math.sign(u - shoe[0]) * 0.164, shoe[1], -0.02], [u, v, 9.15], 0.27, jamb);
  stop(shoe, shoe, 2.9, 0.315);
  for (const side of [-1, 1])
    stop([shoe[0] + side * 0.19, shoe[1]], [shoe[0] + side * 0.64, shoe[1] - 0.15], 2.1, 0.155);
  const dock = face([55.18, 0.32], [26.09, 0.32]);
  dock.bays(0, dock.length, 3.71, 6.19, 4, 1, "block");
  dock.panel(0, 2.26, -0.21, 3.71, "block");
  dock.panel(2.26, 7.13, -0.21, 3.71, "bay");
  dock.panel(7.13, 11.91, -0.21, 3.71, "block");
  dock.panel(11.91, 14.1, -0.21, 3.71, "entry");
  dock.panel(14.1, 25.4, -0.21, 3.71, "block");
  dock.panel(25.4, dock.length, -0.21, 3.71, "baySide");
  dock.stop(0, dock.length);
}

function loading({ face, stop, wall }) {
  const edge = face([112.39, -9.9], [94.48, -9.9]);
  edge.panel(0, 18.74, 4.42, 6.19, "panel");
  edge.panel(0, 3.78, -0.21, 4.42, "ribs");
  edge.panel(14.42, 18.74, -0.21, 4.42, "block");
  edge.deck(3.78, 14.42, 0, -3.64, 4.42, 0x878d93);
  wall([108.61, -9.9], [108.61, -6.26], -0.21, 4.42, "block", 0x989ba0);
  wall([97.97, -6.26], [97.97, -9.9], -0.21, 4.42, "block", 0x989ba0);
  const back = face([108.61, -6.26], [97.97, -6.26]);
  back.panel(0, 10.64, 3.2, 4.42, "block", 0, 0x737a7f);
  for (const [a, b, skin] of [
    [0, 1.43, "block"],
    [1.43, 4.13, "roller"],
    [4.13, 6.19, "block"],
    [6.19, 8.89, "roller"],
    [8.89, 10.64, "block"],
  ])
    back.panel(a, b, -0.21, 3.2, skin, 0, 0x989da3);
  edge.stop(0, 3.78);
  edge.stop(14.42, 18.74);
  back.stop(0, 10.64);
  stop([108.61, -9.9], [108.61, -6.26]);
  stop([97.97, -6.26], [97.97, -9.9]);
}

export function factoryEntrances(kit) {
  phillip(kit);
  transit(kit);
  loading(kit);
}
