import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const sawSpot = { x: 611.3, z: -250.8, angle: 0.3, reach: 2 };
export const sawTime = 2.3;

let parts;
function model() {
  if (parts) return parts;
  const box = (w, h, d, x, y, z, rx = 0) =>
    new T.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z);
  const tube = (r, l, x, y, z, axis) => {
    const g = new T.CylinderGeometry(r, r, l, 8);
    if (axis === "x") g.rotateZ(Math.PI / 2);
    if (axis === "z") g.rotateX(Math.PI / 2);
    return g.translate(x, y, z);
  };
  const strut = (side) =>
    new T.CylinderGeometry(0.014, 0.014, 0.14, 8)
      .rotateZ(side * 0.2)
      .translate(side * 0.099, -0.066, 0);
  const rear = new T.CylinderGeometry(0.018, 0.018, 0.258, 10)
    .rotateX(Math.atan2(0.21, 0.15))
    .translate(0, -0.125, -0.235);
  const paint = (color, list) =>
    list.map((g) => {
      const c = new T.Color(color),
        n = g.attributes.position.count;
      const rgb = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(rgb, i * 3);
      g.setAttribute("color", new T.BufferAttribute(rgb, 3));
      return g;
    });
  const plastic = mergeGeometries([
    ...paint(0xd8531b, [
      box(0.15, 0.15, 0.29, 0, -0.15, -0.02),
      box(0.12, 0.03, 0.11, 0, -0.07, -0.095),
    ]),
    ...paint(0x222325, [
      rear,
      box(0.034, 0.02, 0.205, 0, -0.212, -0.255),
      tube(0.016, 0.21, 0, 0, 0, "x"),
      strut(-1),
      strut(1),
      box(0.14, 0.12, 0.012, 0, -0.03, 0.1, 0.16),
      box(0.16, 0.06, 0.05, 0, -0.19, 0.155),
      box(0.06, 0.05, 0.06, 0.09, -0.13, -0.07),
      tube(0.024, 0.02, -0.083, -0.14, 0.04, "x"),
    ]),
  ]);
  const steel = mergeGeometries([
    ...paint(0xa7abaf, [box(0.018, 0.075, 0.47, 0, -0.18, 0.39)]),
    ...paint(0x3b3c3e, [box(0.013, 0.088, 0.49, 0, -0.18, 0.392)]),
  ]);
  parts = [
    [
      plastic,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
      "Chainsaw body",
    ],
    [
      steel,
      new T.MeshStandardMaterial({
        vertexColors: true,
        metalness: 0.65,
        roughness: 0.42,
      }),
      "Chainsaw bar",
    ],
  ];
  return parts;
}

// Origin is the middle of the front handle, +z along the bar, +y up.
export function chainsaw() {
  const saw = new T.Group();
  saw.name = "Chainsaw";
  for (const [geometry, material, name] of model()) {
    const mesh = new T.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    saw.add(mesh);
  }
  return saw;
}

// The saw rests on the grass behind the Phillip sidewalk, by the steel fence,
// tipped to the slope under it.
export function restingSaw(ground) {
  const saw = chainsaw(),
    { x, z, angle } = sawSpot;
  const fx = Math.sin(angle),
    fz = Math.cos(angle);
  const at = (along, across) =>
    ground(x + fx * along + fz * across, z + fz * along - fx * across);
  const pitch = Math.atan2(at(-0.3, 0) - at(0.45, 0), 0.75),
    roll = Math.atan2(at(0, 0.15) - at(0, -0.15), 0.3);
  saw.position.set(x, at(0, 0) + 0.205, z);
  saw.rotation.set(pitch, angle, roll, "YXZ");
  saw.traverse((o) => {
    if (o.isMesh) o.receiveShadow = true;
  });
  return saw;
}

// A two-stroke idle under the cut. Gain stays low until the bar bites.
export function sawSound(audio) {
  const engine = audio.createOscillator(),
    beat = audio.createOscillator(),
    depth = audio.createGain(),
    pulse = audio.createGain(),
    level = audio.createGain(),
    tone = audio.createBiquadFilter();
  engine.type = "sawtooth";
  engine.frequency.value = 58;
  beat.frequency.value = 29;
  depth.gain.value = 0.4;
  pulse.gain.value = 0.6;
  tone.type = "lowpass";
  tone.frequency.value = 900;
  level.gain.value = 0;
  beat.connect(depth).connect(pulse.gain);
  engine.connect(tone).connect(pulse).connect(level).connect(audio.destination);
  engine.start();
  beat.start();
  return {
    set(on, cutting) {
      const t = audio.currentTime;
      level.gain.setTargetAtTime(on ? (cutting ? 0.05 : 0.012) : 0, t, 0.08);
      engine.frequency.setTargetAtTime(cutting ? 148 : 58, t, 0.15);
      tone.frequency.setTargetAtTime(cutting ? 2600 : 900, t, 0.15);
    },
  };
}
