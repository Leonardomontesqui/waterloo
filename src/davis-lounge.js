import { ExtrudeGeometry, Shape, SphereGeometry } from "three";
import { Build, PI, textures as t } from "./build";
import {
  beanBags,
  cabinets,
  coffeeTable,
  deckEdge,
  fig,
  hallWall,
  lounge,
  loungeDoor,
  partitions,
  sideDoor,
  sofaDepth,
  sofas,
  sofaWidth,
  stools,
  workTable,
} from "./davis-lounge-plan.js";
import {
  loungeBeanBag,
  loungeSofa,
  pottedFig,
} from "./davis-lounge-furniture.js";

const floor = 4.23;
const plaster = 0xe9e6df,
  navy = 0x16283a,
  walnut = 0x6b4a32,
  charcoal = 0x23272b,
  steel = 0x5b6063;
const ball = new SphereGeometry(0.5, 14, 10);
const upholstery = [0x1f5c63, 0x39424d, 0xc2902c];

// Local +Z is the front of a piece of furniture. Offsets turn with it.
function frame(b, x, z, angle) {
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  const at = (u, v) => [x + u * cos + v * sin, z - u * sin + v * cos];
  return {
    at,
    box(u, y, v, w, h, d, colour, rx = 0, m) {
      const [px, pz] = at(u, v);
      b.box(px, floor + y, pz, w, h, d, colour, angle, rx, 0, m);
    },
    shape(g, u, y, v, w, h, d, colour, rx = 0, m) {
      const [px, pz] = at(u, v);
      b.shape(g, px, floor + y, pz, w, h, d, colour, angle, rx, 0, m);
    },
    pole(u, y, v, d, h, colour, rx = 0) {
      const [px, pz] = at(u, v);
      b.pole(px, floor + y, pz, d, h, colour, angle, rx);
    },
  };
}

// Screen recess, control shelf and marquee overhang in one side profile.
const sideProfile = (() => {
  const s = new Shape();
  for (const [i, [v, y]] of [
    [-0.4, 0],
    [0.3, 0],
    [0.3, 0.86],
    [0.41, 0.93],
    [0.41, 1.0],
    [0.14, 1.08],
    [0.02, 1.52],
    [0.3, 1.56],
    [0.3, 1.8],
    [-0.4, 1.8],
  ].entries())
    s[i ? "lineTo" : "moveTo"](-v, y);
  const g = new ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  // The outline was drawn looking along +X. Thickness becomes local X.
  g.translate(0, 0, -0.5);
  g.rotateY(PI / 2);
  return g;
})();

const games = [
  {
    title: "GOOSE CHASE",
    body: 0x1c2f45,
    trim: "#ffd54a",
    ink: "#1c2f45",
    stripe: ["#ffd54a", "#f2743a", "#e83f5b"],
  },
  {
    title: "SEGFAULT",
    body: 0x2b2030,
    trim: "#63e6c1",
    ink: "#191320",
    stripe: ["#63e6c1", "#5aa9f0", "#b57af2"],
  },
];

function pixels(g, rows, x, y, size, colours) {
  rows.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c === ".") return;
      g.fillStyle = colours[c];
      g.fillRect(x + i * size, y + j * size, size + 0.5, size + 0.5);
    }),
  );
}
const goose = [
  "....kk..",
  "...kwkk.",
  "...kkoo.",
  "...kk...",
  "..bbb...",
  ".bbbbbb.",
  "bbbwbbb.",
  ".bbbbb..",
  "..o.o...",
];
const bug = ["r.rr.r", ".rrrr.", "rrkkrr", ".rrrr.", "r.rr.r"];

function screen(game) {
  return (g, w, h) => {
    g.fillStyle = "#05070c";
    g.fillRect(0, 0, w, h);
    g.scale(w / 240, h / 180);
    g.font = "bold 12px monospace";
    g.textAlign = "left";
    if (game === 0) {
      g.fillStyle = "#11243a";
      g.fillRect(0, 0, 240, 132);
      g.fillStyle = "#2c6e3f";
      g.fillRect(0, 132, 240, 48);
      g.fillStyle = "#3f8f55";
      for (let i = 0; i < 12; i++)
        g.fillRect(i * 21 + 3, 138 + (i % 3) * 9, 9, 3);
      const colours = {
        k: "#15171a",
        w: "#f4f1e8",
        b: "#8a7a66",
        o: "#f08a2b",
      };
      pixels(g, goose, 34, 82, 6, colours);
      pixels(g, goose, 150, 96, 4, colours);
      pixels(g, goose, 196, 104, 3, colours);
      // The runner is a single block figure with a satchel.
      g.fillStyle = "#ffd54a";
      g.fillRect(104, 104, 10, 10);
      g.fillStyle = "#e83f5b";
      g.fillRect(101, 114, 16, 14);
      g.fillStyle = "#5aa9f0";
      g.fillRect(101, 128, 6, 8);
      g.fillRect(111, 128, 6, 8);
      g.fillStyle = "#f4f1e8";
      g.fillText("1UP  004200", 8, 16);
      g.fillText("HI  031415", 142, 16);
      g.fillStyle = "#ffd54a";
      g.textAlign = "center";
      g.fillText("WATCH THE NEST!", 120, 44);
    } else {
      g.fillStyle = "#0b1020";
      g.fillRect(0, 0, 240, 180);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8; i++)
          pixels(g, bug, 22 + i * 25, 30 + j * 20, 2.6, {
            r: ["#e83f5b", "#f2743a", "#ffd54a", "#63e6c1"][j],
            k: "#0b1020",
          });
      g.fillStyle = "#63e6c1";
      g.fillRect(108, 156, 24, 6);
      g.fillRect(117, 150, 6, 6);
      g.fillStyle = "#f4f1e8";
      g.fillRect(119, 118, 2, 10);
      g.fillRect(64, 132, 2, 8);
      g.fillText("SCORE 0x1F40", 8, 16);
      g.fillText("LIVES 3", 176, 16);
      g.fillStyle = "#5aa9f0";
      g.fillRect(0, 170, 240, 2);
    }
    // Scan lines over the whole picture tube.
    g.fillStyle = "rgba(0,0,0,.22)";
    for (let y = 0; y < 180; y += 3) g.fillRect(0, y, 240, 1);
  };
}

function marquee({ title, trim, ink, stripe }) {
  return (g, w, h) => {
    g.fillStyle = ink;
    g.fillRect(0, 0, w, h);
    stripe.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, h * (0.08 + i * 0.07), w, h * 0.045);
      g.fillRect(0, h * (0.74 + i * 0.07), w, h * 0.045);
    });
    g.fillStyle = trim;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "900 " + h * 0.34 + "px Arial";
    g.fillText(title, w / 2, h * 0.52, w * 0.9);
  };
}

function sideArt({ ink, stripe }, mirror) {
  return (g, w, h) => {
    g.fillStyle = ink;
    g.fillRect(0, 0, w, h);
    if (mirror) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    stripe.forEach((c, i) => {
      g.strokeStyle = c;
      g.lineWidth = w * 0.09;
      g.beginPath();
      g.moveTo(-w * 0.1, h * (0.92 - i * 0.1));
      g.lineTo(w * 0.55, h * (0.62 - i * 0.1));
      g.lineTo(w * 1.1, h * (0.62 - i * 0.1));
      g.stroke();
    });
  };
}

function coinDoor(g, w, h) {
  g.fillStyle = "#17191c";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#5d6368";
  g.lineWidth = w * 0.03;
  g.strokeRect(w * 0.04, h * 0.04, w * 0.92, h * 0.92);
  for (const x of [0.3, 0.7]) {
    g.fillStyle = "#d9302c";
    g.fillRect(w * (x - 0.1), h * 0.2, w * 0.2, h * 0.3);
    g.fillStyle = "#ffb199";
    g.font = "bold " + h * 0.16 + "px Arial";
    g.textAlign = "center";
    g.fillText("25¢", w * x, h * 0.41);
    g.fillStyle = "#0a0b0c";
    g.fillRect(w * (x - 0.012), h * 0.56, w * 0.024, h * 0.16);
  }
}

function cabinet(b, x, z, angle, kind) {
  const game = games[kind];
  const f = frame(b, x, z, angle);
  const tilt = (mesh, rx) => {
    mesh.rotation.order = "YXZ";
    mesh.rotation.x = rx;
    return mesh;
  };
  const face = (u, y, v, w, h, draw, px, turn = 0, rx = 0) => {
    const [px0, pz0] = f.at(u, v);
    return tilt(b.panel(px0, floor + y, pz0, w, h, angle + turn, draw, px), rx);
  };
  for (const side of [-1, 1]) {
    const [px, pz] = f.at(side * 0.325, 0);
    b.shape(sideProfile, px, floor, pz, 0.03, 1, 1, game.body, angle);
    face(
      side * 0.342,
      0.78,
      -0.05,
      0.66,
      1.5,
      sideArt(game, side < 0),
      128,
      (side * PI) / 2,
    );
  }
  // Carcass between the two sides, then the stepped front.
  f.box(0, 0.9, -0.18, 0.62, 1.8, 0.42, charcoal);
  f.box(0, 0.43, 0.16, 0.62, 0.86, 0.26, game.body);
  f.box(0, 0.965, 0.25, 0.62, 0.05, 0.34, charcoal, 0.25);
  f.box(0, 1.3, 0.02, 0.62, 0.5, 0.06, 0x0b0c0e, -0.266);
  f.box(0, 1.68, 0.12, 0.62, 0.24, 0.34, charcoal);
  face(0, 1.305, 0.062, 0.5, 0.375, screen(kind), 256, 0, -0.266);
  face(0, 1.68, 0.294, 0.6, 0.2, marquee(game), 256);
  face(0, 0.42, 0.294, 0.3, 0.26, coinDoor, 160);
  // One ball-top stick and three buttons per player.
  for (const side of [-1, 1]) {
    f.pole(side * 0.16 - 0.07, 1.03, 0.22, 0.016, 0.1, steel, 0.25);
    f.shape(
      ball,
      side * 0.16 - 0.07,
      1.095,
      0.235,
      0.038,
      0.038,
      0.038,
      0xd9302c,
      0,
      t.painted,
    );
    for (const [i, c] of [0xffd54a, 0x5aa9f0, 0xf4f1e8].entries())
      f.pole(
        side * 0.16 + 0.01 + i * 0.05,
        0.99 - (i - 1) * 0.002,
        0.25 + (i % 2) * 0.03,
        0.032,
        0.016,
        c,
        0.25,
      );
  }
  f.box(0, 0.03, 0.295, 0.62, 0.06, 0.012, 0x0b0c0e);
}

function mural(g, w, h) {
  g.fillStyle = "#16283a";
  g.fillRect(0, 0, w, h);
  g.scale(w / 1200, h / 520);
  g.strokeStyle = "rgba(99,230,193,.16)";
  g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.moveTo(40 + i * 140, 0);
    g.lineTo(40 + i * 140, 520);
    g.stroke();
  }
  g.fillStyle = "#63e6c1";
  g.font = "900 96px Arial";
  g.textAlign = "left";
  g.fillText("SE", 70, 170);
  g.fillStyle = "#f4f1e8";
  g.font = "bold 40px Arial";
  g.fillText("SOFTWARE ENGINEERING", 70, 232);
  g.font = "24px Arial";
  g.fillStyle = "#9fb3c4";
  g.fillText("Undergraduate lounge, DC 2577", 70, 274);
  g.font = "22px monospace";
  g.fillStyle = "#ffd54a";
  ["while (awake) {", "    ship();", "    nap(couch);", "}"].forEach(
    (line, i) => g.fillText(line, 760, 150 + i * 34),
  );
  g.fillStyle = "#63e6c1";
  g.fillRect(70, 330, 380, 6);
}

function whiteboard(g, w, h) {
  g.fillStyle = "#f5f5f1";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#8d949a";
  g.lineWidth = w * 0.012;
  g.strokeRect(0, 0, w, h);
  g.scale(w / 600, h / 300);
  g.font = "italic 22px cursive";
  g.fillStyle = "#2a5f9e";
  g.fillText("Sprint retro — Thurs 6pm", 34, 52);
  g.fillStyle = "#b3372f";
  g.fillText("High score: 31415 (beat it)", 34, 96);
  g.strokeStyle = "#2f7d4f";
  g.lineWidth = 2.5;
  g.stroke(
    new Path2D(
      "M60 220h90v-50h-90zM150 195h60M210 170h90v50h-90zM300 195h60M360 170h90v50h-90zM405 170v-34h-300v34",
    ),
  );
  g.fillStyle = "#2f7d4f";
  g.font = "16px cursive";
  g.fillText("parse", 82, 200);
  g.fillText("plan", 238, 200);
  g.fillText("ship", 388, 200);
}

function poster(title, sub, bg, fg) {
  return (g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.font = "900 " + w * 0.2 + "px Arial";
    g.fillText(title, w / 2, h * 0.42, w * 0.86);
    g.font = "bold " + w * 0.075 + "px Arial";
    g.fillText(sub, w / 2, h * 0.56, w * 0.86);
    g.fillRect(w * 0.2, h * 0.7, w * 0.6, h * 0.012);
  };
}

function closedDoor(g, w, h) {
  g.fillStyle = "#111d2a";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#142437";
  g.fillRect(w * 0.045, h * 0.02, w * 0.91, h * 0.98);
  g.fillStyle = "#a9adab";
  g.fillRect(w * 0.83, h * 0.46, w * 0.06, h * 0.085);
  g.fillRect(w * 0.73, h * 0.535, w * 0.16, h * 0.012);
}

export function seLounge(world) {
  const b = new Build(Infinity);
  const { west, east, north, south, ceiling } = lounge;
  const top = floor + ceiling;
  const midX = (west + east) / 2,
    midZ = (north + south) / 2,
    wide = east - west,
    long = south - north;
  const jamb = [loungeDoor.z - 0.489, loungeDoor.z + 0.489];
  const carpet = t.broadloom.clone();
  carpet.color.set(0xa9b6bc);
  b.floor(
    [
      [west, north],
      [east, north],
      [east, jamb[0]],
      [deckEdge, jamb[0]],
      [deckEdge, jamb[1]],
      [east, jamb[1]],
      [east, south],
      [west, south],
    ],
    floor + 0.004,
    carpet,
  );
  b.box(midX, top + 0.05, midZ, wide + 0.2, 0.1, long + 0.2, 0xf1efe9);
  const wall = (l, r, n, s, colour = plaster, low = 0, high = ceiling) =>
    b.box(
      (l + r) / 2,
      floor + (low + high) / 2,
      (n + s) / 2,
      r - l,
      high - low,
      s - n,
      colour,
    );
  const skin = east + 0.1;
  wall(west - 0.12, west, north - 0.12, south + 0.12, 0x24415e);
  wall(west, skin, north - 0.12, north);
  wall(west, skin, south, south + 0.12);
  wall(east, skin, north, jamb[0]);
  wall(east, skin, jamb[1], south);
  wall(east, skin, ...jamb, plaster, 2.13);
  for (const [l, r, n, s] of partitions) wall(l, r, n, s);
  // Navy reveals carry the door casing through the thick wall.
  const casing = loungeDoor.x - 0.134;
  wall(east - 0.012, casing, jamb[0] - 0.04, jamb[0] + 0.019, navy, 0, 2.115);
  wall(east - 0.012, casing, jamb[1] - 0.019, jamb[1] + 0.04, navy, 0, 2.115);
  wall(east - 0.012, casing, jamb[0] - 0.04, jamb[1] + 0.04, navy, 2.115, 2.17);

  // Rubber base around the plaster.
  const base = (l, r, n, s) => wall(l, r, n, s, charcoal, 0.004, 0.1);
  const [screen, inner, shaft] = partitions;
  base(west, east, north, north + 0.016);
  base(inner[1], shaft[0], south - 0.016, south);
  base(east - 0.016, east, screen[3], shaft[2]);
  base(shaft[0] - 0.016, shaft[0], shaft[2] - 0.016, south - 0.016);
  base(shaft[0], east - 0.016, shaft[2] - 0.016, shaft[2]);
  for (const [l, r, n, s] of [screen, inner]) {
    const along = r - l > s - n;
    if (along) {
      base(l, r, n - 0.016, n);
      base(l, r - 0.016, s, s + 0.016);
      base(l - 0.016, l, n - 0.016, s + 0.016);
    } else {
      base(l - 0.016, l, n, s);
      base(r, r + 0.016, n, s - 0.016);
      base(l - 0.016, r + 0.016, n - 0.016, n);
    }
  }
  for (const x of [223.6, 226.2, 228.8])
    for (const z of [-63.6, -60.9, -58.2, -55.6])
      b.box(x, top - 0.012, z, 1.2, 0.03, 0.3, 0xffffff, 0, 0, 0, t.lit);
  b.box(221.49, top - 0.012, -55.6, 1.2, 0.03, 0.3, 0xffffff, 0, 0, 0, t.lit);

  b.panel(west + 0.012, floor + 1.62, -60.9, 5.2, 2.25, PI / 2, mural, 1024);
  b.box(226.7, floor + 1.5, south - 0.015, 2.0, 1.02, 0.03, steel);
  b.panel(226.7, floor + 1.5, south - 0.034, 1.92, 0.96, PI, whiteboard, 512);
  b.panel(
    sideDoor,
    floor + 1.07,
    south - 0.012,
    0.978,
    2.13,
    PI,
    closedDoor,
    256,
  );
  b.sign(
    hallWall + 0.012,
    floor + 1.585,
    -64.33,
    0.2,
    0.15,
    PI / 2,
    "2577",
    "#16335c",
    "#f3f0e6",
  );
  b.panel(
    hallWall + 0.012,
    floor + 1.92,
    -64.33,
    0.44,
    0.2,
    PI / 2,
    (g, w, h) => {
      g.fillStyle = "#16283a";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#63e6c1";
      g.textAlign = "center";
      g.font = "900 " + h * 0.5 + "px Arial";
      g.fillText("SE LOUNGE", w / 2, h * 0.68, w * 0.9);
    },
    256,
  );
  b.panel(
    221.45,
    floor + 1.6,
    north + 0.012,
    0.6,
    0.85,
    0,
    poster("SE", "CLASS PROFILE", "#f4f1e8", "#16283a"),
    256,
  );
  b.panel(
    225.15,
    floor + 1.6,
    north + 0.012,
    0.6,
    0.85,
    0,
    poster("FYDP", "SYMPOSIUM", "#e83f5b", "#fff5ec"),
    256,
  );
  b.panel(
    225,
    floor + 1.55,
    south - 0.012,
    0.6,
    0.85,
    PI,
    poster("INSERT", "COIN TO CONTINUE", "#191320", "#ffd54a"),
    256,
  );

  sofas.forEach(([x, z, angle, cushions], i) =>
    loungeSofa(
      frame(b, x, z, angle),
      cushions,
      sofaWidth(cushions),
      sofaDepth,
      upholstery[i],
    ),
  );
  {
    const [x, z, w, d] = coffeeTable;
    b.box(x, floor + 0.4, z, w, 0.04, d, walnut);
    b.box(x, floor + 0.14, z, w - 0.16, 0.025, d - 0.14, 0x4f3625);
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        b.box(
          x + u * (w / 2 - 0.06),
          floor + 0.19,
          z + v * (d / 2 - 0.06),
          0.04,
          0.38,
          0.04,
          charcoal,
        );
    // Two controllers and a pile of course notes.
    b.box(x - 0.28, floor + 0.435, z + 0.05, 0.15, 0.03, 0.09, 0x1b1d20, 0.5);
    b.box(x - 0.05, floor + 0.435, z - 0.12, 0.15, 0.03, 0.09, 0xd9302c, -0.3);
    b.box(x + 0.32, floor + 0.44, z + 0.04, 0.21, 0.04, 0.28, 0xf1efe9, 0.2);
    b.box(x + 0.33, floor + 0.47, z + 0.03, 0.2, 0.02, 0.27, 0x2a5f9e, -0.1);
  }
  // A woven runner ties the seating group together.
  b.box(
    coffeeTable[0],
    floor + 0.012,
    coffeeTable[1] + 0.25,
    3.3,
    0.016,
    2.5,
    0xb9a27a,
  );
  b.box(
    coffeeTable[0],
    floor + 0.014,
    coffeeTable[1] + 0.25,
    2.9,
    0.016,
    2.1,
    0x2f4a5c,
  );
  cabinets.forEach(([x, z, angle, kind]) => cabinet(b, x, z, angle, kind));
  {
    const [x, z, w, d] = workTable;
    b.box(x, floor + 0.74, z, w, 0.04, d, 0xd9c5aa);
    for (const u of [-1, 1])
      b.box(
        x + u * (w / 2 - 0.12),
        floor + 0.36,
        z,
        0.05,
        0.72,
        d - 0.16,
        charcoal,
      );
    b.box(x - 0.2, floor + 0.775, z + 0.05, 0.33, 0.015, 0.23, 0x9aa0a6, 0.2);
    b.box(
      x - 0.2,
      floor + 0.89,
      z - 0.07,
      0.33,
      0.22,
      0.012,
      0x1b1d20,
      0.2,
      -0.2,
    );
    for (const [sx, sz, a] of stools) {
      b.pole(sx, floor + 0.46, sz, 0.36, 0.045, upholstery[0], a);
      b.pole(sx, floor + 0.23, sz, 0.04, 0.44, steel);
      b.pole(sx, floor + 0.012, sz, 0.34, 0.024, charcoal);
    }
  }
  for (const [x, z, r, colour, angle] of beanBags)
    loungeBeanBag(b, x, floor + 0.006, z, r, colour, angle);
  pottedFig(b, fig[0], floor + 0.004, fig[1], 0.6);

  const room = b.finish();
  room.name = "DC 2577 · SE Lounge";
  room.userData.center = room.position.clone().set(midX, floor + 1.4, midZ);
  room.userData.range = 34;
  world.group.add(room);
}
