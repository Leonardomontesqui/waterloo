import { canvas } from "./build.js";
import { parkGrade } from "./park-grade.js";

function trailPaint(t) {
  const m = t.painted.clone();
  m.alphaTest = 0.44;
  m.roughness = 0.87;
  m.metalness = 0;
  m.polygonOffset = true;
  m.polygonOffsetFactor = -1;
  m.polygonOffsetUnits = -1;
  m.name = "Laurel Trail markings";
  m.map = canvas(512, 256, (g) => {
    g.fillStyle = g.strokeStyle = "#e4e0d5";
    const disc = (x, y, r) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    };
    const paint = (d) => g.fill(new Path2D(d));
    g.save();
    disc(72, 16, 10);
    paint(
      "M62 28 Q70 23 77 29 L90 48 111 53 108 61 84 56 75 45 70 64 84 80 99 113 86 117 71 86 58 75 49 92 28 119 17 113 38 85 47 63 53 40 38 46 30 62 21 58 30 38 Z",
    );
    g.translate(128, 0);
    g.lineWidth = 5;
    for (const x of [29, 99]) {
      g.beginPath();
      g.ellipse(x, 80, 22, 32, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.stroke(
      new Path2D(
        "M29 80 44 42 87 42 60 80Z M60 80 41 30 M28 28H51 M99 80 82 16H96V23",
      ),
    );
    g.translate(128, 0);
    paint("M64 5 117 56 75 43 75 122 53 122 53 43 11 56 Z");
    g.fillRect(136, 8, 112, 112);
    g.restore();
    g.lineCap = "round";
    g.lineJoin = "round";
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(i * 128, 128);
      g.fillStyle = g.strokeStyle = "#f5f4e8";
      disc(64, 64, 59);
      g.fillStyle = "#14539d";
      disc(64, 64, 56);
      g.fillStyle = g.strokeStyle;
      if (i < 2) {
        g.lineWidth = 3.6;
        for (const x of [39, 89]) {
          g.beginPath();
          g.arc(x, 56, 13, 0, Math.PI * 2);
          g.stroke();
        }
        g.stroke(
          new Path2D("M39 56 51 36H79L63 56Z M63 56 48 29H42 M89 56 77 26H84"),
        );
      } else {
        g.lineWidth = 5.1;
        disc(47, 27, 5);
        disc(82, 30, 4.6);
        g.stroke(
          new Path2D(
            "M30 48 35 38 46 36 41 52 32 67 M41 52 53 66 M46 36 52 44 59 47 M82 39 77 52H92L98 63 M80 44H90",
          ),
        );
        g.lineWidth = 3.7;
        g.beginPath();
        g.arc(77, 57, 11, 0.13, 4.2);
        g.stroke();
      }
      if (i % 2) {
        g.translate(128, 0);
        g.scale(-1, 1);
      }
      paint("M79 76 60 95 68 103 43 105 45 80 53 88 72 69 Z");
      g.restore();
    }
  });
  return m;
}

export function trailMarkings(b, t) {
  const m = trailPaint(t);
  function stamp(x, z, angle, tile, width, length) {
    const s = Math.sin(angle),
      c = Math.cos(angle);
    const count = z > 1043 && z < 1048 && x > 753 ? 4 : 1;
    const point = ([u, v]) => {
      const a = x + (c * u * width + s * v * length) * 0.5;
      const d = z + (c * v * length - s * u * width) * 0.5;
      return [a, parkGrade(a, d) - 0.009, d];
    };
    const r = tile === stop ? 0.39 : 0.48;
    for (let j = 0; j < count; j++) {
      const v = (2 * j) / count - 1,
        w = v + 2 / count;
      const q = [
        [-1, v],
        [-1, w],
        [1, w],
        [1, v],
      ];
      b.face(
        q.map(point),
        m,
        q.map(([u, v]) => [(tile + 0.5 - u * r) / 4, 0.75 + v * r * 0.5]),
      );
    }
  }
  const pedestrian = 0,
    bike = 1,
    arrow = 2,
    stop = 3;
  function lane(x, z, a, tile, both = false) {
    const step = (v, icon, w, l) =>
      stamp(x + Math.sin(a) * v, z + Math.cos(a) * v, a, icon, w, l);
    step(0, tile, tile === bike ? 1.06 : 1.01, 2.12);
    if (both) step(-2.57, pedestrian, 1.01, 2.12);
    step(both ? 2.52 : 2.32, arrow, 0.59, 1.52);
  }
  lane(739.47, 1003.88, 0.364, pedestrian);
  lane(742.08, 1005.41, 0.364 + Math.PI, pedestrian);
  lane(754.66, 1045.6, 0.177, pedestrian);
  lane(756.03, 1044.84, 0.177 + Math.PI, pedestrian);
  lane(733.16, 1006.16, 0.366, bike);
  lane(751, 1046.96, 0.406 + Math.PI, bike);
  lane(905.14, 1214.69, 0.79, bike, true);
  lane(906.6, 1213.28, 0.79 + Math.PI, bike, true);
  lane(1003.12, 1306.85, 0.67 + Math.PI, bike, true);
  stamp(1012.8, 1317.87, 1.047, stop, 1.82, 0.27);
  return m;
}
