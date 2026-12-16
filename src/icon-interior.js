import {
  CylinderGeometry,
  MeshStandardMaterial,
  SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Build, PI, texture, textures as t } from "./build.js";
import { axes } from "./plan.js";
import { pane } from "./door-joinery.js";

export const plaster = 0xdbd9d2,
  graphite = 0x27272c,
  nickel = 0xbdbab2,
  quarter = PI / 2;
const cushion = new RoundedBoxGeometry(1, 1, 1, 1, 0.157);
const orb = new SphereGeometry(0.5, 12, 8);
const lamp = new CylinderGeometry(0.296, 0.5, 1, 18, 1, true);
const finishes = {};

export function finish() {
  if (!finishes.oak) {
    finishes.oak = new MeshStandardMaterial({
      map: texture("art/white_maple_veneer-Diffuse"),
      roughness: 0.5,
    });
    finishes.walnut = t.wood.clone();
    finishes.walnut.color.set(0x796863);
    finishes.walnut.normalScale.setScalar(0.23);
    finishes.stone = new MeshStandardMaterial({
      map: t.marble.map,
      roughness: 0.245,
      metalness: 0.115,
    });
    finishes.fabric = new MeshStandardMaterial({
      map: t.broadloom.map,
      roughness: 0.94,
      normalMap: t.broadloom.normalMap,
    });
    finishes.fabric.normalScale.setScalar(0.23);
    finishes.leather = new MeshStandardMaterial({
      roughness: 0.39,
      normalMap: t.broadloom.normalMap,
    });
    finishes.leather.normalScale.setScalar(0.064);
  }
  return finishes;
}

export class Interior extends Build {
  layout = [];
  seats = [];
  actions = [];
  constructor(w, d, h, material, scale = 1) {
    super(Infinity);
    this.w = w;
    this.d = d;
    this.h = h;
    this.scale = scale;
    this.walls.rect(0, 0, w * scale, d * scale);
    if (material) this.tile(-w / 2, -d / 2, w / 2, d / 2, material);
    this.box(0, h + 0.07, 0, w, 0.14, d, 0xf3f1ec);
  }
  tile(l, n, r, s, material, y = 0) {
    this.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y,
      material,
    );
  }
  block(x, z, w, d, high = false) {
    const rect = [x, z, w, d].map((v) => v * this.scale);
    this.layout.push(rect);
    this.walls.rect(...rect, high);
  }
  partition(l, n, r, s, color = plaster, h = this.h, mat) {
    const x = (l + r) / 2,
      z = (n + s) / 2;
    this.box(x, h / 2, z, r - l, h, s - n, color, 0, 0, 0, mat);
    this.block(x, z, r - l, s - n, true);
  }
  downlight(x, z, h = this.h) {
    this.pole(x, h - 0.009, z, 0.131, 0.018, nickel, 0, 0, 0, t.zinc);
    this.pole(x, h - 0.02, z, 0.097, 0.006, 0xfff2dd, 0, 0, 0, t.lit);
  }
  frame(x, z, angle = 0) {
    const { point } = axes(x, z, angle);
    const xyz = (u, y, v) => {
      const [x, z] = point(u, v);
      return [x, y, z];
    };
    const box = (u, y, v, w, h, d, c, m, rx = 0) =>
      this.box(...xyz(u, y, v), w, h, d, c, angle, rx, 0, m);
    const shape = (g, u, y, v, w, h, d, c, m, rx = 0, rz = 0) =>
      this.shape(g, ...xyz(u, y, v), w, h, d, c, angle, rx, rz, m);
    return {
      point,
      box,
      shape,
      pad: (...args) => shape(cushion, ...args),
      oval: (...args) => shape(orb, ...args),
      shade: (...args) => shape(lamp, ...args),
      pole: (u, y, v, dia, h, c, m, rx = 0, rz = 0) =>
        this.pole(...xyz(u, y, v), dia, h, c, angle, rx, rz, m),
      tube: (a, b, dia, c) => this.tube(xyz(...a), xyz(...b), dia, c),
      glass: (u, y, v, w, h, m = t.insideGlass, c = 0xffffff) =>
        pane(this, ...xyz(u, y, v), w, h, m, c, angle),
      contact: (u, v, w, d, y = 0.006) =>
        this.contact(...point(u, v), w, d, y, angle),
      block: (u, v, w, d, high) => {
        const swap = Math.abs(Math.sin(angle)) > 0.5;
        this.block(...point(u, v), swap ? d : w, swap ? w : d, high);
      },
      seat: (u, y, v, stand) => {
        const [x, z] = point(u, v);
        this.seats.push({
          x: x * this.scale,
          y: y + this.datum,
          z: z * this.scale,
          angle,
          id: "ICON/" + this.seats.length,
          approach: [...point(u, stand).map((v) => v * this.scale), this.datum],
        });
      },
      decal: (u, y, v, w, h, draw, px) =>
        this.panel(...xyz(u, y, v), w, h, angle, draw, px),
    };
  }
}
