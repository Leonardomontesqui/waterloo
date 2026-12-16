import { Mesh, MeshStandardMaterial, PlaneGeometry } from "three";
import { texture } from "./build.js";

// The operator sticker is one printed image bonded to each face of the
// active glass leaf. The batcher tracks labels relative to the moving hinge.
let sticker, wordmark, entry;
export function laurierLeaf(leaf, width, side, glass, metal = 0xb2b3ad, solidBase = false) {
  const x = (-side * width) / 2;
  const field = width - 0.092;
  for (const edge of [-1, 1])
    leaf.box(
      x + (edge * (width - 0.047)) / 2,
      1.244,
      0,
      0.045,
      2.44,
      0.09,
      metal,
    );
  for (const [y, h] of [
    [0.141, 0.234],
    [1.024, 0.076],
    [2.406, 0.116],
  ])
    leaf.box(x, y, 0, field, h, 0.089, metal);
  for (const [low, high] of [
    [0.258, 0.986],
    [1.062, 2.348],
  ]) {
    if (solidBase && low < 1) {
      leaf.box(x, (low + high) / 2, 0, field, high - low, 0.058, metal);
      continue;
    }
    leaf.box(
      x,
      (low + high) / 2,
      0,
      field,
      high - low,
      0.019,
      0xc8d8da,
      0,
      0,
      0,
      glass,
    );
  }
  for (const sign of [-1, 1]) {
    for (const end of [-1, 1])
      leaf.box(
        x + end * 0.276,
        1.024,
        sign * 0.074,
        0.037,
        0.045,
        0.062,
        metal,
      );
    leaf.box(x, 1.024, sign * 0.124, 0.63, 0.04, 0.04, metal);
  }
}

export function laurierDecal(group, centre) {
  if (!sticker) {
    const map = texture("art/LAZ-operator");
    const material = new MeshStandardMaterial({
      map,
      alphaTest: 0.45,
      roughness: 0.54,
    });
    sticker = new Mesh(new PlaneGeometry(0.166, 0.235), material);
    sticker.name = "Laurier · automatic door";
  }
  stick(group, centre, sticker, 1.504);
}

export function libraryWordmark(group, centre) {
  if (!wordmark) {
    const material = new MeshStandardMaterial({
      map: texture("art/WLL-glass"),
      alphaTest: 0.4,
      roughness: 0.51,
    });
    wordmark = new Mesh(new PlaneGeometry(0.766, 0.172), material);
    wordmark.name = "Laurier Library · door lettering";
  }
  stick(group, centre, wordmark, 1.26);
}

export function philsEntry(group, centre) {
  if (!entry) {
    const material = new MeshStandardMaterial({
      map: texture("art/PHIL-entry"),
      alphaTest: 0.42,
      roughness: 0.52,
    });
    entry = new Mesh(new PlaneGeometry(0.292, 0.342), material);
    entry.name = "Phil’s · entrance vinyl";
  }
  stick(group, centre, entry, 1.528);
}

// The pub has paired timber leaves with a small inset light and no operator.
export function mortysLeaf(leaf, width, side, glass) {
  const x = -side * width * 0.5, oak = 0x80402a, edge = 0x613322;
  const field = width - 0.413;
  leaf.box(x, 0.572, 0, width - 0.006, 1.12, 0.081, oak);
  leaf.box(x, 2.297, 0, width - 0.006, 0.304, 0.081, oak);
  for (const end of [-1, 1])
    leaf.box(x + end * (field / 2 + 0.102), 1.639, 0, 0.204, 1.014, 0.081, oak);
  leaf.box(x, 1.639, 0, field, 1.014, 0.018, 0xd0d6d5, 0, 0, 0, glass);
  for (const face of [-1, 1]) {
    const latch = x - side * (width / 2 - 0.112);
    for (const end of [-1, 1]) {
      leaf.box(x + end * (field / 2 + 0.012), 1.639, face * 0.042, 0.028, 1.014, 0.027, edge);
      leaf.box(x, 1.639 + end * 0.521, face * 0.042, field + 0.052, 0.028, 0.027, edge);
      leaf.box(latch, 1.061 + end * 0.157, face * 0.075, 0.036, 0.033, 0.074, 0xa39680);
    }
    leaf.box(latch, 1.061, face * 0.118, 0.035, 0.365, 0.035, 0xc0b6a3);
    leaf.box(x, 0.133, face * 0.047, width - 0.044, 0.178, 0.014, 0x786655);
  }
}

let hours;
export function mortysHours(group, centre) {
  if (!hours) {
    const material = new MeshStandardMaterial({
      map: texture("art/K272-hours"),
      roughness: 0.76,
    });
    hours = new Mesh(new PlaneGeometry(0.361, 0.431), material);
    hours.name = "Morty’s Pub · hours";
  }
  stick(group, centre, hours, 1.559);
}

// The outer pair is half glazed. The notice is rectified from Laurier’s
// entrance tour. Only the inner pair has the automatic operator sticker.
let residenceNotice;
export function macdonaldNotice(group, centre) {
  if (!residenceNotice) {
    const material = new MeshStandardMaterial({
      map: texture("art/WMD-notice"),
      roughness: 0.6,
    });
    residenceNotice = new Mesh(new PlaneGeometry(0.266, 0.406), material);
    residenceNotice.name = "Macdonald House · entrance notice";
  }
  stick(group, centre, residenceNotice, 1.622);
}

export function macdonaldRoom(leaf, width) {
  leaf.box(width / 2, 1.233, 0, width - 0.005, 2.441, 0.078, 0xc9a371);
  for (const face of [-1, 1]) {
    leaf.box(width - 0.101, 1.061, face * 0.051, 0.077, 0.221, 0.031, 0xa6a49a);
    leaf.box(width - 0.101, 1.044, face * 0.087, 0.041, 0.043, 0.063, 0x535255);
    leaf.box(width - 0.158, 1.044, face * 0.117, 0.157, 0.036, 0.034, 0x6e6966);
  }
}

// The Wellness Centre's blue operator print and posted hours are on
// opposite leaves. Each side stays attached when the doors swing.
let wellnessOperator, wellnessHours;
export function wellnessDecals(group, centre, side) {
  if (!wellnessOperator) {
    wellnessOperator = new Mesh(
      new PlaneGeometry(0.19, 0.252),
      new MeshStandardMaterial({ map: texture("art/WSS-operator"), alphaTest: 0.45, roughness: 0.57 }),
    );
    wellnessOperator.name = "Student Wellness Centre · automatic door";
    wellnessHours = new Mesh(
      new PlaneGeometry(0.37, 0.44),
      new MeshStandardMaterial({ map: texture("art/WSS-hours"), alphaTest: 0.45, roughness: 0.69 }),
    );
    wellnessHours.name = "Student Wellness Centre · posted hours";
  }
  if (side === 1) stick(group, centre, wellnessOperator, 1.628);
  else stick(group, centre, wellnessHours, 1.718);
}

let bhimasPrint;
export function bhimasMark(group, centre) {
  if (!bhimasPrint) {
    const material = new MeshStandardMaterial({
      map: texture("art/K262-glass"),
      alphaTest: 0.4,
      roughness: 0.5,
    });
    bhimasPrint = new Mesh(new PlaneGeometry(0.709, 0.158), material);
    bhimasPrint.name = "Bhima’s Warung · door lettering";
  }
  stick(group, centre, bhimasPrint, 1.603);
}

// Each leaf carries half of the continuous vinyl wave on the King entrance.
let osmowsPrints;
export function osmowsMark(group, centre, side) {
  if (!osmowsPrints) {
    const material = new MeshStandardMaterial({
      map: texture("art/K210-glass"),
      alphaTest: 0.4,
      roughness: 0.47,
    });
    osmowsPrints = [0, 1].map((i) => {
      const face = new PlaneGeometry(0.883, 0.91);
      const uv = face.attributes.uv;
      for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + i) * 0.5);
      const mesh = new Mesh(face, material);
      mesh.name = "Osmow’s · entry film";
      return mesh;
    });
  }
  stick(group, centre, osmowsPrints[side < 0 ? 0 : 1], 1.208);
}

function stick(group, centre, print, y) {
  for (const direction of [-1, 1]) {
    const label = print.clone();
    label.position.set(centre, y, direction * 0.011);
    label.rotation.y = direction < 0 ? Math.PI : 0;
    group.add(label);
  }
}
