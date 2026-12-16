import { CylinderGeometry, DoubleSide, MeshStandardMaterial, TorusGeometry } from "three";
import { PI, textures as t, canvas } from "./build.js";
import { finish, graphite, nickel, plaster, quarter } from "./icon-interior.js";
import { print } from "./icon-amenity-finishes.js";

const black = 0x191c23;
const courtWidth = 11.7824;
const ring = new TorusGeometry(0.228, 0.012, 7, 36);
const web = new CylinderGeometry(0.223, 0.143, 0.395, 24, 1, true);
let basketball, cord;

function net() {
  if (!cord) {
    const map = canvas(384, 128, (g) => {
      g.strokeStyle = "#fff";
      g.lineWidth = 2.15;
      g.lineJoin = "round";
      g.beginPath();
      for (let i = -1; i <= 12; i++) {
        for (const s of [-1, 1]) {
          g.moveTo(i * 32, 0);
          for (let j = 1; j <= 5; j++)
            g.lineTo(i * 32 + (j % 2) * 16 * s, j * 25.6);
        }
      }
      g.stroke();
    });
    cord = new MeshStandardMaterial({ map, alphaTest: 0.32, side: DoubleSide });
  }
  return cord;
}

function surface() {
  if (basketball) return basketball;
  const map = canvas(1024, 956, (g, w, h) => {
    g.scale(w / courtWidth, h / 10.998);
    g.fillStyle = "#38383b";
    g.fillRect(0, 0, courtWidth, 10.998);
    g.fillStyle = "#d3cfc3";
    g.fillRect(0.437, 0.53, courtWidth - 0.874, 9.876);
    g.lineWidth = 0.052;
    g.strokeStyle = "#202126";
    g.strokeRect(0.437, 0.53, courtWidth - 0.874, 9.876);
    g.translate(courtWidth / 2, 0);
    g.strokeRect(-2.365, 0.53, 4.73, 5.2);
    function arc(z, r, l = 0, u = 2 * PI) {
      g.beginPath();
      g.arc(0, z, r, l, u);
      g.stroke();
    }
    arc(1.716, 5.336, 0, PI);
    arc(5.73, 1.67, 0, PI);
    g.setLineDash([0.22, 0.18]);
    arc(5.73, 1.67, PI, 2 * PI);
    g.setLineDash([]);
    arc(1.716, 1.104, 0, PI);
    arc(10.406, 1.18);
    g.fillStyle = "#d3cfc3";
    g.fillRect(-1.147, 10.363, 2.294, 0.099);
    g.fillStyle = "#78b2b7";
    g.textAlign = "center";
    g.font = "500 0.51px Jost";
    g.fillText("I C O N", 0, 10.293, 1.842);
  });
  basketball = new MeshStandardMaterial({
    map,
    roughness: 0.43,
    normalMap: t.slateTile.normalMap,
  });
  basketball.normalScale.setScalar(0.032);
  return basketball;
}

export function court(b) {
  b.face(
    [
      [-courtWidth / 2, 0, -8.818],
      [-courtWidth / 2, 0, 2.18],
      [courtWidth / 2, 0, 2.18],
      [courtWidth / 2, 0, -8.818],
    ],
    surface(),
    [
      [0, 1],
      [0, 0],
      [1, 0],
      [1, 1],
    ],
  );
  const f = b.frame(0, -8.818);
  for (const s of [-1, 1]) {
    for (const h of [0.21, 3.479])
      f.tube(
        [-s * 5.891, h, 0.052],
        [s * 5.891, h + 3.088, 0.052],
        0.055,
        graphite,
      );
    f.box(0, 3.31, 0.193 + s * 0.091, 11.779, 0.243, 0.182, graphite, t.painted);
    f.tube([s * 0.57, 3.31, 0.36], [s * 0.57, 3.1, 1.344], 0.072, graphite);
    f.tube([s * 0.57, 3.31, 0.36], [s * 0.57, 3.926, 1.344], 0.073, graphite);
    f.box(s * 0.883, 3.428, 1.35, 0.044, 1.048, 0.066, graphite);
    f.box(s * 0.303, 3.289, 1.391, 0.037, 0.464, 0.011, 0x292b2c);
    for (const v of [2.033, 8.179]) {
      f.box(s * 3.313, 6.479, v, 0.625, 0.142, 0.486, black);
      f.box(s * 3.313, 6.4005, v, 0.509, 0.015, 0.363, plaster, t.daylight);
    }
  }
  f.glass(0, 3.428, 1.35, 1.723, 1.048, t.atrium);
  for (const s of [-1, 1]) {
    f.box(0, 3.428 + s * 0.55, 1.35, 1.814, 0.052, 0.07, graphite);
    f.box(0, 3.289 + s * 0.25, 1.391, 0.64, 0.036, 0.011, 0x292b2c);
  }
  f.box(0, 3.033, 1.455, 0.166, 0.07, 0.167, 0xa43d23);
  f.shape(ring, 0, 3.05, 1.741, 1, 1, 1, 0xc6421e, t.painted, quarter);
  f.shape(web, 0, 2.852, 1.741, 1, 1, 1, plaster, net());
}

function treadmill(f) {
  f.block(0, 0, 0.896, 2.011);
  f.contact(0, 0, 1.554, 2.86);
  f.box(0, 0.118, 0.022, 0.846, 0.172, 1.914, graphite);
  f.box(0, 0.211, 0.127, 0.632, 0.014, 1.651, 0x1a1b1d, finish().fabric);
  f.pad(0, 0.248, -0.838, 0.843, 0.185, 0.387, 0x514d4d, t.painted);
  for (const s of [-1, 1]) {
    const u = s * 0.386;
    f.box(u, 0.223, 0.161, 0.083, 0.037, 1.606, nickel, t.zinc);
    f.tube([u, 0.215, -0.779], [u, 1.134, -0.398], 0.079, 0x8b8888);
    f.tube([u, 1.134, -0.398], [u, 1.135, -0.012], 0.052, black);
  }
  f.pad(0, 1.125, -0.427, 0.928, 0.123, 0.207, graphite, t.painted);
  f.pole(0, 1.21, -0.42, 0.088, 0.174, nickel, t.zinc);
  f.pad(0, 1.432, -0.432, 0.523, 0.393, 0.079, black, t.painted, -0.249);
  f.box(0, 1.447, -0.39, 0.425, 0.256, 0.017, 0x34414b, t.glass, -0.249);
  f.box(0, 1.137, -0.315, 0.071, 0.043, 0.023, 0xc7432a);
}

export function cycle(f) {
  f.block(0, 0, 0.57, 1.196);
  f.contact(0, 0, 1.003, 1.866);
  for (const s of [-1, 1]) {
    f.pole(0, 0.049, s * 0.524, 0.073, 0.574, graphite, t.painted, 0, quarter);
    f.tube([0, 0.078, s * 0.524], [0, 0.283, -0.011], 0.052, nickel);
    f.tube([0, 0.283, 0], [0, 0.912, s * 0.417], 0.055, 0x922429);
  }
  f.tube([0, 0.834, -0.367], [0, 0.825, 0.356], 0.045, graphite);
  f.pole(0, 0.369, 0.378, 0.574, 0.064, black, t.painted, 0, quarter);
  f.pole(0, 0.369, 0.378, 0.467, 0.075, nickel, t.zinc, 0, quarter);
  f.pole(0, 0.369, 0.378, 0.402, 0.083, 0xab2824, t.painted, 0, quarter);
  f.pole(0, 0.369, 0.378, 0.312, 0.088, graphite, t.painted, 0, quarter);
  f.pad(0, 0.954, -0.375, 0.194, 0.092, 0.257, black, finish().leather);
  f.pole(0, 1.018, 0.411, 0.044, 0.263, nickel, t.zinc);
  f.pole(0, 1.142, 0.411, 0.043, 0.426, black, t.painted, 0, quarter);
  for (const s of [-1, 1]) {
    f.tube([s * 0.203, 1.138, 0.411], [s * 0.156, 1.263, 0.533], 0.043, black);
    f.tube(
      [s * 0.106, 0.283, 0],
      [s * 0.117, 0.283 + s * 0.145, 0],
      0.026,
      nickel,
    );
    f.box(s * 0.164, 0.283 + s * 0.145, 0, 0.115, 0.024, 0.065, graphite);
  }
}

function bench(f) {
  f.block(0, 0, 1.782, 1.506);
  f.contact(0, 0, 2.25, 2.23);
  for (const s of [-1, 1]) {
    f.pole(s * 0.547, 0.049, 0, 0.094, 1.445, nickel, t.zinc, quarter);
    f.pole(s * 0.547, 0.641, 0.441, 0.087, 1.195, nickel, t.zinc);
    f.pole(0, 0.248, s * 0.486, 0.081, 0.482, nickel, t.zinc);
    for (const u of [0.645, 0.737])
      f.pole(u * s, 1.144, 0.375, 0.417, 0.076, black, t.painted, 0, quarter);
  }
  f.pole(0, 1.144, 0.375, 0.043, 1.79, nickel, t.zinc, 0, quarter);
  f.pad(0, 0.479, -0.039, 0.429, 0.112, 1.378, graphite, finish().leather);
}

function weights(f) {
  const { oak } = finish();
  f.block(0, 0, 3.809, 0.58);
  for (const s of [-1, 1]) {
    f.box(s * 1.718, 0.547, 0, 0.074, 0.878, 0.364, graphite, t.painted);
    f.box(s * 1.718, 0.057, 0, 0.092, 0.114, 0.557, graphite);
  }
  for (let j = 0; j < 2; j++) {
    const y = 0.379 + j * 0.561;
    f.box(0, y, 0, 3.79, 0.076, 0.494, 0x4e4a45, oak);
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.46, d = 0.164 + Math.floor(i / 2) * 0.023;
      f.pole(x, y + 0.038 + d / 2, 0, 0.039, 0.363, nickel, t.zinc, 0, quarter);
      for (const s of [-1, 1])
        f.pole(x + s * 0.131, y + 0.038 + d / 2, 0, d, 0.084, 0x23232a, t.painted, 0, quarter);
    }
  }
}

export function gym(b) {
  for (const x of [-16.211, -14.476, -12.741, -11.006, -9.271, -7.536]) {
    const f = b.frame(x, -7.128);
    treadmill(f);
    print(b, f, "console", 0, 1.449, -0.37, 0.419, 0.195, -0.254);
  }
  for (const x of [-19, -16.682, -14.32]) bench(b.frame(x, -3.235));
  for (const x of [-22.805, -21.39, -19.975])
    cycle(b.frame(x, -7.055, PI));
  const { oak } = finish();
  const truss = b.frame(-20.553, -8.757);
  for (const s of [-1, 1])
    truss.tube([s * 3.251, 0.156, 0], [-s * 3.251, 3.283, 0], 0.038, graphite);
  truss.box(0, 3.296, 0.136, 6.489, 0.302, 0.335, 0xaa7955, oak);
  b.box(-17.287, 3.269, -6.422, 0.235, 6.538, 4.752, 0x9b6c4d, 0, 0, 0, oak);
  b.block(-17.287, -6.422, 0.235, 4.752, true);
  for (const sign of [-1, 1]) {
    const f = b.frame(-17.287 + sign * 0.126, -6.404, sign * quarter);
    f.glass(0, 1.458, 0, 4.374, 2.647, t.glass, 0x989999);
  }
  for (const z of [-7.887, -4.992, -2.097, 0.798, 2.958]) {
    b.box(-14.928, 6.424, z, 17.724, 0.252, 0.152, graphite);
    for (const x of [-21.605, -17.076, -12.547, -8.018]) b.downlight(x, z, 6.298);
  }
  for (const x of [-21.746, -17.431, -12.113, -7.878]) {
    weights(b.frame(x, 8.701, PI));
    bench(b.frame(x, 6.115));
    b.downlight(x, 5.238, 3.266);
  }
  const back = b.frame(-14.92, 9.269, PI);
  for (let i = -2; i <= 2; i++)
    back.glass(i * 3.537, 1.683, 0, 3.509, 2.908, t.glass, 0x999b9c);
}
