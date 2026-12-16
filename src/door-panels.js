import * as T from "three";
import { Build, PI, texture, textures as t } from "./build";
import {
  hinges,
  exitBar,
  rail,
  pane,
  pull,
  cautionLabel,
} from "./door-joinery";

const silver = 0xb4afa5;
let veneer;
export function maple() {
  if (!veneer) {
    const map = texture("art/white_maple_veneer-Diffuse"),
      normalMap = texture("art/white_maple_veneer-nor_gl"),
      roughnessMap = texture("art/white_maple_veneer-arm");
    normalMap.colorSpace = roughnessMap.colorSpace = T.NoColorSpace;
    veneer = new T.MeshStandardMaterial({
      map,
      normalMap,
      roughnessMap,
      normalScale: new T.Vector2(0.62, 0.62),
      roughness: 0.54,
    });
  }
  return veneer;
}

// A flush leaf with a cut-through vision panel. The veneer follows a
// single grain across both faces, including above and below the cut.
// Coordinates are fractions of the leaf, with the latch on the right.
export function panelSection(left, right, bottom, top) {
  const a = [
    [-0.5, 0],
    [0.5, 0],
    [0.5, 1],
    [-0.5, 1],
  ];
  const slot = [
    [left - 0.5, bottom],
    [right - 0.5, bottom],
    [right - 0.5, top],
    [left - 0.5, top],
  ];
  const pos = [],
    uv = [],
    indices = [];
  function quad(p, q, r, s) {
    const i = pos.length / 3;
    for (const [x, y, z] of [p, q, r, s]) {
      pos.push(x, y, z);
      uv.push(y * 2, 0.5 - x);
    }
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const p = a[i],
      q = a[j],
      u = slot[i],
      v = slot[j];
    quad([...p, 0.5], [...q, 0.5], [...v, 0.5], [...u, 0.5]);
    quad([...u, -0.5], [...v, -0.5], [...q, -0.5], [...p, -0.5]);
    quad([...p, -0.5], [...q, -0.5], [...q, 0.5], [...p, 0.5]);
    quad([...u, 0.5], [...v, 0.5], [...v, -0.5], [...u, -0.5]);
  }
  const g = new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return {
    g,
    u: (left + right) / 2,
    v: (bottom + top) / 2,
    width: right - left,
    height: top - bottom,
  };
}

// Hand and latch are always relative to the hinge rather than the viewer.
// A single pane sits in a rebated opening behind a narrow glazing bead.
export function flushPanel(
  b,
  side,
  w,
  bottom,
  top,
  panel,
  colour,
  finish,
  bead = 0x55534c,
) {
  const h = top - bottom;
  const x = -side * w * panel.u,
    y = bottom + h * panel.v;
  const width = w * panel.width,
    height = h * panel.height;
  b.shape(
    panel.g,
    -side * w * 0.5,
    bottom,
    0,
    w,
    h,
    0.046,
    colour,
    side === 1 ? PI : 0,
    0,
    0,
    finish,
  );
  for (const s of [-1, 1]) {
    b.box(
      x + s * width * 0.5,
      y,
      0,
      0.017,
      height + 0.016,
      0.053,
      bead,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      x,
      y + s * height * 0.5,
      0,
      width - 0.017,
      0.016,
      0.053,
      bead,
      0,
      0,
      0,
      t.zinc,
    );
  }
  pane(b, x, y, 0, width - 0.008, height - 0.008, t.insideGlass);
  return { x, y, width, height };
}

// Return depths are measured from the jamb face. Leave glass around
// the frame when a bay is wider than the clear pair and its two stops.
export function insetFrame(b, d, p) {
  const { colour, high, crown, backing, glass, headDepth = 0.147, sillRecess = 0 } = p;
  const { width, clear, post } = d;
  const extra = (width - clear) / 2;
  const jamb = Math.min(0.069, extra);
  const fixed = extra - jamb;
  const face = d.swing ?? 1;
  const sill = 0.012;
  for (const s of [-1, 1]) {
    const x = (s * (clear + jamb)) / 2;
    rail(b, x, high / 2, 0, jamb, high, 0.139, colour);
    if (d.swing)
      b.box(
        (s * (clear - 0.014)) / 2,
        (high + sill) / 2,
        -face * 0.043,
        0.014,
        high - sill,
        0.035,
        0x484744,
      );
    if (fixed > 0.001) {
      const middle = (s * (width - fixed)) / 2;
      if (p.sidelights) {
        const end = 0.033;
        const opening = fixed - end;
        b.box(
          (s * (width - end)) / 2,
          high / 2,
          0,
          end,
          high,
          0.116,
          colour,
          0,
          0,
          0,
          t.zinc,
        );
        pane(b, middle - (s * end) / 2, high / 2, 0, opening, high, glass);
        rail(
          b,
          middle - (s * end) / 2,
          0.081,
          0,
          opening,
          0.162,
          0.095,
          colour,
        );
      } else {
        b.box(
          middle,
          high / 2,
          0,
          fixed,
          high,
          p.returnDepth ?? 0.122,
          backing ?? colour,
        );
      }
    }
  }
  const divisions = [];
  if (post) {
    const n = d.banks ?? 2;
    for (let i = 1; i < n; i++) {
      const x = (clear + post) * (i / n - 0.5);
      divisions.push(x);
      rail(b, x, high / 2, 0, post, high, 0.153, colour);
    }
  }
  const head = 0.085;
  b.box(0, high + head / 2, 0, width, head, headDepth, colour, 0, 0, 0, t.zinc);
  b.box(0, (sill - sillRecess) / 2, 0, clear, sill + sillRecess, 0.155, silver, 0, 0, 0, t.zinc);
  const rise = crown - high - head;
  if (rise > 0.003) {
    const y = crown - rise / 2;
    if (backing) {
      b.box(0, y, 0, width, rise, p.returnDepth ?? 0.121, backing);
    } else {
      for (const s of [-1, 1])
        b.box(
          (s * (width - 0.061)) / 2,
          y,
          0,
          0.061,
          rise,
          0.137,
          colour,
          0,
          0,
          0,
          t.zinc,
        );
      for (const x of divisions)
        b.box(x, y, 0, post, rise, 0.145, colour, 0, 0, 0, t.zinc);
      pane(b, 0, y, -0.009, width - 0.121, rise, glass);
    }
  }
  if (d.assist) {
    const x = post ? clear / 4 : 0;
    const span = Math.min(clear / (d.banks ?? 1), 1.089);
    b.box(
      x,
      high + 0.042,
      -face * 0.112,
      span,
      0.108,
      0.101,
      0x83827c,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(x, high - 0.007, -face * 0.165, span - 0.056, 0.011, 0.015, 0x262526);
  }
}

// The narrow EPDM gasket lies under the extruded rails. One ring
// gives the dark perimeter on both sides without overlapping boxes.
function gasket() {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [
        -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0, -0.484, -0.494,
        0, 0.484, -0.494, 0, 0.484, 0.494, 0, -0.484, 0.494, 0,
      ],
      3,
    ),
  );
  g.setIndex([
    0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7,
  ]);
  g.computeVertexNormals();
  return g;
}
const seal = gasket(),
  rubber = new T.MeshStandardMaterial({ roughness: 0.88, side: T.DoubleSide });

export function fullLight(side, w, high, p) {
  const b = new Build(Infinity);
  const { stile, foot, top, colour, glass } = p;
  const x = -side * w * 0.5;
  const daylight = w - 2 * stile;
  const sill = p.sill ?? 0.016;
  const head = high - 0.006;
  for (const s of [-1, 1]) {
    rail(
      b,
      x + (s * (w - stile)) / 2,
      (sill + head) / 2,
      0,
      stile,
      head - sill,
      0.049,
      colour,
    );
  }
  rail(b, x, sill + foot / 2, 0, daylight, foot, 0.049, colour);
  rail(b, x, head - top / 2, 0, daylight, top, 0.049, colour);
  const height = head - top - sill - foot;
  const centre = sill + foot + height / 2;
  b.shape(seal, x, centre, 0, daylight, height, 1, 0x393b39, 0, 0, 0, rubber);
  pane(b, x, centre, 0, daylight * 0.968, height * 0.988, glass);
  if (p.label) pane(b, x, 1.471, 0.008, 0.166, 0.207, cautionLabel());
  return b;
}

export function panicPair(b, w, side, face = 1) {
  const x = (-side * w) / 2,
    latch = -side * (w - 0.079);
  b.box(
    latch,
    1.054,
    face * 0.028,
    0.061,
    0.409,
    0.009,
    silver,
    0,
    0,
    0,
    t.zinc,
  );
  pull(b, latch, 1.054, face, silver, 0.321);
  exitBar(b, x, 1.021, w, side, -face);
  hinges(b, side, face, 0.017, 2.114, silver);
}
