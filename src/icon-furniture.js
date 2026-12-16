import { PI, textures as t } from "./build.js";
import { finish, graphite, nickel } from "./icon-interior.js";
import { chairShell, chairSled } from "./student-chair.js";

export function chair(b, x, z, a, tall = false) {
  const f = b.frame(x, z, a);
  const rise = tall ? 0.218 : 0;
  f.shape(chairShell, 0, rise, 0, 1, 1, 1, 0x302a29, t.painted);
  f.shape(chairSled, 0, 0, 0, 1, 1 + rise / 0.56, 1, nickel, t.zinc);
  f.contact(0, 0, 0.83, 0.79);
  f.block(0, 0, 0.408, 0.433);
}

export function sofa(b, x, z, a) {
  const f = b.frame(x, z, a);
  const cloth = finish().fabric;
  f.block(0, 0, 2.08, 0.855);
  f.contact(0, 0, 3.26, 1.68);
  f.pad(0, 0.217, 0, 2.063, 0.212, 0.834, 0x776f69, cloth);
  for (const side of [-1, 1]) {
    for (const v of [-0.321, 0.32])
      f.box(side * 0.94, 0.068, v, 0.062, 0.136, 0.064, 0x362e27);
    f.pad(side * 0.957, 0.431, 0, 0.174, 0.51, 0.84, 0x9b9185, cloth);
  }
  for (let i = -1; i <= 1; i++) {
    f.pad(i * 0.579, 0.383, 0.079, 0.577, 0.16, 0.69, 0xbbb5a9, cloth);
    f.pad(i * 0.579, 0.629, -0.29, 0.578, 0.61, 0.206, 0xbab1a3, cloth, -0.138);
    f.seat(i * 0.579, 0.46, 0.072, 0.806);
  }
}

export function lobbySeat(b, x, z, a) {
  const f = b.frame(x, z, a);
  const leather = finish().leather;
  f.contact(0, 0, 1.95, 1.36);
  f.block(0, 0, 1.366, 0.742);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const u = side * (end < 0 ? 0.604 : 0.555);
      f.tube([u, 0.013, end * 0.349], [u, 0.062, end * 0.201], 0.026, nickel);
      f.tube([u, 0.062, end * 0.201], [u, 0.322, -end * 0.248], 0.028, nickel);
    }
    f.pad(
      0.342 * side,
      0.355,
      0.055,
      0.68,
      0.107,
      0.662,
      0x18191e,
      leather,
      -0.126,
    );
    f.pad(
      0.342 * side,
      0.613,
      -0.276,
      0.68,
      0.586,
      0.091,
      0x18191e,
      leather,
      -0.307,
    );
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        f.pad(
          0.342 * side + (i - 1) * 0.223,
          0.642 + (j - 1) * 0.165,
          -0.227 - (j - 1) * 0.052,
          0.228,
          0.179,
          0.069,
          0x24262c,
          leather,
          -0.307,
        );
      }
    f.seat(0.342 * side, 0.42, 0.089, 0.787);
  }
}

export function table(b, x, z, a, w, d, timber = false) {
  const f = b.frame(x, z, a);
  f.box(
    0,
    0.398,
    0,
    w,
    0.055,
    d,
    timber ? 0xba865e : 0xe5dfd4,
    timber ? finish().oak : t.painted,
  );
  for (const k of [-1, 1]) {
    const u = k * (w / 2 - 0.041);
    f.box(u, 0.014, 0, 0.029, 0.028, d - 0.052, nickel, t.zinc);
    for (const l of [-1, 1])
      f.box(u, 0.199, l * (d / 2 - 0.048), 0.027, 0.35, 0.027, nickel, t.zinc);
  }
  f.contact(0, 0, w + 0.653, d + 0.525);
  f.block(0, 0, w, d);
}

export function television(f, x, y, v, width) {
  const height = width * 0.576;
  f.box(x, y, v + 0.037, width, height, 0.074, graphite, t.painted);
  f.glass(x, y, v + 0.077, width - 0.03, height - 0.032, t.glass, 0x181826);
  f.box(
    x + width * 0.39,
    y - height / 2 + 0.007,
    v + 0.076,
    0.009,
    0.004,
    0.002,
    0x9f462c,
  );
}

export function elevator(b, x, z, a, label) {
  const f = b.frame(x, z, a);
  const face = 0xa7a5a0;
  for (const side of [-1, 1]) {
    f.box(side * 0.304, 1.1, 0.032, 0.602, 2.193, 0.057, face, t.zinc);
    f.box(side * 0.657, 1.1, 0.062, 0.091, 2.2, 0.121, 0x706f70, t.zinc);
  }
  f.box(0, 2.252, 0.062, 1.405, 0.102, 0.121, nickel, t.zinc);
  f.box(0, 0.008, 0.1, 1.22, 0.016, 0.077, nickel, t.zinc);
  f.decal(
    0,
    2.445,
    0.005,
    0.37,
    0.121,
    (g, w, h) => {
      g.fillStyle = "#15171a";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f3dfbc";
      g.font = "500 " + h * 0.84 + "px Jost";
      g.textAlign = "center";
      g.fillText(label, w * 0.5, h * 0.81);
    },
    150,
  );
}

export function callPanel(b, x, z, a) {
  b.panel(
    x,
    1.216,
    z,
    0.124,
    0.295,
    a,
    (g, w, h) => {
      g.fillStyle = "#aba9a4";
      g.fillRect(0, 0, w, h);
      for (const s of [-1, 1]) {
        const y = h * (0.5 + s * 0.18);
        g.fillStyle = "#28292b";
        g.beginPath();
        g.arc(0.5 * w, y, 0.27 * w, 0, 2 * PI);
        g.fill();
        g.strokeStyle = "#f6f0db";
        g.lineWidth = 0.045 * w;
        g.beginPath();
        g.moveTo(0.39 * w, y - s * 0.045 * w);
        g.lineTo(0.5 * w, y + s * 0.06 * w);
        g.lineTo(0.61 * w, y - s * 0.045 * w);
        g.stroke();
      }
    },
    90,
  );
}

export function pendant(f, x, v, ceiling, y) {
  f.pole(x, (ceiling + y) / 2, v, 0.009, ceiling - y, graphite);
  f.pole(x, y, v, 0.059, 0.093, 0x613e22, t.zinc);
  f.oval(x, y - 0.119, v, 0.119, 0.18, 0.119, 0xffc374, t.lit);
}

export function magazine(f, u, y, v, color, w = 0.259) {
  f.box(u, y + 0.008, v, w, 0.016, w * 1.31, 0xf2e7d7);
  f.box(u, y + 0.018, v, w + 0.008, 0.004, w * 1.32, color);
  f.box(
    u - w * 0.21,
    y + 0.021,
    v + w * 0.38,
    w * 0.37,
    0.003,
    w * 0.125,
    0xded5bc,
  );
}
