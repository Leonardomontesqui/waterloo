import { isLaurier } from "./laurier.js";
import {
  bhimasMark,
  osmowsMark,
  laurierDecal,
  laurierLeaf,
  libraryWordmark,
  macdonaldNotice,
  macdonaldRoom,
  mortysHours,
  mortysLeaf,
  philsEntry,
  wellnessDecals,
} from "./laurier-door.js";
import { aluminiumEntrance } from "./aluminium-entrance.js";
import { lakeDoor } from "./clv-door.js";
import { renisonDoor } from "./ren-door.js";
import { icefieldDoors } from "./cif-doors.js";
import { accountingLeaf } from "./hagey.js";
import { museumDoor } from "./brh-door.js";
import { parkDoor } from "./park-doors.js";
import { grebelDoors } from "./grebel-doors.js";
import { clinicSliders } from "./hs-entrance.js";
import { echDoor } from "./ech-door.js";
import { churchLeaf } from "./king-door.js";
import { ercServiceLeaf } from "./erc.js";
import { ev1Vestibule } from "./ev1.js";
import { ev3Entrance } from "./environment-three-doors.js";
import { engineeringRoomDoor } from "./engineering-room-doors";
import { interviewLeaf } from "./tatham.js";
import { workshopLeaf } from "./workshop-leaf.js";
import { physicsDoor } from "./physics-doors";
import { poolEntrance } from "./pac-pool-doors.js";
import { squashEntrance } from "./pac-squash-doors.js";
import { galleryDoors } from "./davis-gallery-doors";
import { earthEntrance } from "./earth-entrances";
import { scienceEntrance } from "./science-entrances";
import { studentEntrance } from "./student-entrances";
import { tunnelPair } from "./mc-tunnel-door";
import { theatreDoors } from "./davis-lecture-doors";
import { pacEntrance } from "./pac-doors";
import { driveDoors } from "./door-motion.js";
import { collectDoors } from "./door-batches";
import * as T from "three";
import { Build, textures as t } from "./build";
import { openings } from "./openings";
import { libraryDoors } from "./davis-library-doors";
import { davisSliders } from "./davis-entrance";
import { mathEntrance } from "./mathematics-entrance";
import { porterDoors } from "./porter-doors";
import { windLobby } from "./icon-door.js";
import { shopEntrance } from "./shop-entrances";

export function installDoors(world) {
  const frames = [];
  const shopGlass = t.atrium.clone();
  shopGlass.opacity = 0.435;
  shopGlass.depthWrite = false;
  shopGlass.envMapIntensity = 0.89;
  shopGlass.color.set(0x474240);
  shopGlass.roughness = 0.123;
  const smoked = t.atrium.clone();
  smoked.opacity = 0.655;
  smoked.color.set(0x405064);
  smoked.envMapIntensity = 0.825;
  for (const d of openings) {
    const pivot = new T.Group();
    pivot.position.set(d.x, d.y, d.z);
    pivot.rotation.y = d.angle;
    if (d.kind === "aluminium") {
      frames.push({ pivot, leaves: aluminiumEntrance(pivot, d), d, opening: 0 });
      continue;
    }
    if (!d.building || d.building === "MC") {
      frames.push({ pivot, leaves: mathEntrance(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "CLV") {
      frames.push({ pivot, leaves: lakeDoor(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "REN") {
      frames.push({ pivot, leaves: renisonDoor(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "CIF" || d.building === "OPT") {
      frames.push({ pivot, leaves: icefieldDoors(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "BRH") {
      frames.push({ pivot, leaves: museumDoor(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "SH" || d.building === "FARM") {
      frames.push({ pivot, leaves: parkDoor(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "CGR") {
      frames.push({ pivot, leaves: grebelDoors(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "HS" || d.building === "PI") {
      frames.push({ pivot, leaves: clinicSliders(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "ECH") {
      frames.push({ pivot, leaves: echDoor(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "PHY") {
      frames.push({ pivot, leaves: physicsDoor(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "ESC" || d.building === "EIT") {
      frames.push({ pivot, leaves: earthEntrance(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "EV3") {
      frames.push({ pivot, leaves: ev3Entrance(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "EV1" && d.vestibule) {
      frames.push({ pivot, leaves: ev1Vestibule(pivot, d), d, opening: 0 });
      continue;
    }
    if (["PAS", "M3", "ML", "NH", "EV1", "EV2", "STC", "B2", "B1", "QNC", "AHS", "LHI", "BMH"].includes(d.building)) {
      frames.push({ pivot, leaves: scienceEntrance(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "PAC" && d.kind === "squash") {
      frames.push({pivot,leaves:squashEntrance(pivot,d), d,opening:0});
      continue;
    }
    if (d.building === "PAC" && d.kind === "pool") {
      frames.push({pivot,leaves:poolEntrance(pivot,d), d,opening:0});
      continue;
    }
    if (d.building === "PAC") {
      frames.push({ pivot, leaves: pacEntrance(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "SLC") {
      frames.push({ pivot, leaves: studentEntrance(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.kind === "tunnel") {
      frames.push({ pivot, leaves: tunnelPair(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.kind === "slide" && (d.building === "ICON-N" || d.building === "ICON-S")) {
      frames.push({ pivot, leaves: windLobby(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.kind === "shop") {
      frames.push({
        pivot,
        leaves: shopEntrance(pivot, d, shopGlass),
        d,
        opening: 0,
      });
      continue;
    }
    if (d.building === "DC" && d.kind === "theatre") {
      frames.push({ pivot, leaves: theatreDoors(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "DC" && (d.kind === "study" || d.library)) {
      frames.push({ pivot, leaves: libraryDoors(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.kind === "slide" && d.vestibule) {
      frames.push({ pivot, leaves: davisSliders(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "DC") {
      frames.push({ pivot, leaves: galleryDoors(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.building === "LIB") {
      frames.push({ pivot, leaves: porterDoors(pivot, d), d, opening: 0 });
      continue;
    }
    if (d.kind === "engineering-room") {
      frames.push({ pivot, leaves: engineeringRoomDoor(pivot, d), d, opening: 0 });
      continue;
    }
    const hardware = d.hardware ?? (d.kind === "workshop" ? 0x322b29 : ["AHS", "BMH", "PSE", "E5", "E3", "E6", "RCH", "E2", "DWE", "HH", "CPH", "TC"].includes(
      d.building,
    )
      ? 0xaab1aa
      : 0x383935);
    const posts = new Build(Infinity);
    const count = d.banks ?? 1;
    const width = d.width / count;
    const leaves = [];
    for (let bank = 0; bank < count; bank++) {
      const centre = width * (bank + 0.5 - count / 2);
      for (const side of [-1, 1]) {
        posts.box(
          centre + side * (width / 2 - 0.048),
          1.261,
          0,
          0.093,
          2.532,
          0.16,
          hardware,
        );
        if (d.single && side === 1) continue;
        const leaf = new Build(),
          w = d.single ? width - 0.14 : width * 0.5 - 0.06;
        const x = -side * w * 0.5;
        const laurier = isLaurier(d.building);
        if (d.building === "K210" || d.building === "K262") {
          laurierLeaf(leaf, w, side, shopGlass, d.hardware);
        } else if (d.building === "K272") {
          mortysLeaf(leaf, w, side, shopGlass);
        } else if (d.building === "WSS") {
          laurierLeaf(leaf, w, side, shopGlass, d.hardware, d.wellness);
        } else if (d.building === "WMD") {
          if (d.single) macdonaldRoom(leaf, w);
          else laurierLeaf(leaf, w, side, shopGlass, d.hardware, !d.internal);
        } else if (laurier) {
          const clear = ["WLL", "FNCC", "PHIL", "K232", "K247", "K248", "WSC", "WBA", "K192", "WPE", "WSB", "WDH", "WTA", "DAWB"].includes(d.building);
          laurierLeaf(leaf, w, side, clear ? shopGlass : t.atrium);
        } else if (d.kind === "tatham") {
          interviewLeaf(leaf, d, w, side, t.insideGlass);
        } else if (d.kind === "split") {
          engineeringStairDoor(leaf, d, w);
        } else if (d.kind === "workshop") {
          workshopLeaf(leaf, d, w, side, t.insideGlass);
        } else if (d.kind === "church") {
          churchLeaf(leaf, w, side);
        } else if (d.kind === "erc-service") {
          ercServiceLeaf(leaf, w, side);
        } else if (d.kind === "saf-room" || d.kind === "hh-theatre") {
          accountingLeaf(leaf, w, side, t.insideGlass, d.kind === "hh-theatre");
        } else if (d.kind === "link") {
          // Charcoal fire doors in the E3 tower. Narrow vertical light
          // with a high transom and a low stainless kickplate.
          const colour = 0x393a3b;
          leaf.box(x, 0.481, 0, w, 0.955, 0.082, colour);
          leaf.box(x, 2.242, 0, w, 0.361, 0.082, colour);
          leaf.box(-side * (w - 0.151), 1.514, 0, 0.302, 1.121, 0.082, colour);
          leaf.box(
            (-side * (w - 0.451)) / 2,
            1.514,
            0,
            w - 0.451,
            1.121,
            0.082,
            colour,
          );
          leaf.box(
            -side * (w - 0.376),
            1.514,
            0,
            0.147,
            1.121,
            0.029,
            0xffffff,
            0,
            0,
            0,
            t.insideGlass,
          );
          for (const f of [-1, 1]) {
            leaf.box(x, 0.118, 0.044 * f, w, 0.207, 0.015, 0x898686);
            leaf.box(
              -side * (w - 0.162),
              1.106,
              f * 0.068,
              0.113,
              0.296,
              0.031,
              0x8a8683,
            );
            leaf.box(
              -side * (w - 0.21),
              1.137,
              0.124 * f,
              0.222,
              0.038,
              0.087,
              0xc0bcad,
            );
            leaf.pole(
              -side * (w - 0.691),
              1.476,
              0.053 * f,
              0.193,
              0.01,
              0xf6b800,
              0,
              Math.PI / 2,
            );
            leaf.box(
              -side * (w - 0.691),
              1.336,
              0.054 * f,
              0.172,
              0.082,
              0.014,
              0x155794,
            );
          }
        } else if (d.kind === "lecture") {
          const wood = d.finish ?? 0xae8a60;
          // The vision light sits next to the meeting stile.
          leaf.box(x, 0.38, 0, w - 0.009, 0.728, 0.071, wood);
          leaf.box(x, 2.247, 0, w - 0.009, 0.43, 0.071, wood);
          leaf.box(-side * 0.339, 1.388, 0, 0.665, 1.293, 0.071, wood);
          leaf.box(-side * (w - 0.091), 1.388, 0, 0.172, 1.293, 0.071, wood);
          const u = -side * (w * 0.5 + 0.246);
          leaf.box(
            u,
            1.389,
            0,
            w - 0.837,
            1.305,
            0.027,
            0xffffff,
            0,
            0,
            0,
            t.insideGlass,
          );
          for (const face of [-1, 1]) {
            for (const s of [-1, 1]) {
              leaf.box(
                u + s * (w - 0.847) * 0.5,
                1.39,
                face * 0.037,
                0.024,
                1.322,
                0.019,
                0x303137,
              );
              leaf.box(
                u,
                1.39 + s * 0.645,
                face * 0.037,
                w - 0.839,
                0.026,
                0.02,
                0x303137,
              );
            }
            leaf.box(
              -side * (w - 0.113),
              1.058,
              face * 0.071,
              0.043,
              0.427,
              0.044,
              hardware,
            );
            leaf.box(x, 0.143, face * 0.041, w - 0.061, 0.22, 0.019, hardware);
          }
        } else {
          for (let at of [0, -side * w])
            leaf.box(at, 1.234, 0, 0.081, 2.434, 0.09, hardware);
          for (let [y, h] of [
            [0.173, 0.294],
            [1.08, 0.088],
            [2.42, 0.101],
          ])
            leaf.box(x, y, 0, w, h, 0.094, hardware);
          for (let f of [-1, 1]) {
            leaf.box(x, 1.076, f * 0.104, w - 0.22, 0.057, 0.046, 0xbbbbb2);
          }
          leaf.box(
            x,
            1.327,
            0,
            w - 0.054,
            2.143,
            0.034,
            d.building === "C2" ? 0x514e44 : 0xb9d3de,
            0,
            0,
            0,
            d.internal
              ? t.insideGlass
              : d.smokedGlass || d.name?.startsWith("Taxi stand")
                ? smoked
                : t.atrium,
          );
        }
        const group = leaf.finish();
        if (d.building === "K210") {
          if (!d.single) osmowsMark(group, x, side);
        } else if (d.building === "K262") {
          if (d.restaurant && side === 1) bhimasMark(group, x);
        } else if (d.building === "K272") {
          if (side === 1) mortysHours(group, x);
        } else if (d.building === "WMD" && !d.internal) {
          if (side === 1) macdonaldNotice(group, x);
        } else if (d.wellness) wellnessDecals(group, x, side);
        else if (d.building === "PHIL") philsEntry(group, x);
        else if (laurier && side === 1 && bank === count - 1)
          laurierDecal(group, x);
        if (d.building === "WLL") libraryWordmark(group, x);
        group.position.set(centre + side * (d.single ? w * 0.5 : w), 0, 0);
        pivot.add(group);
        leaves.push([group, side, { bank, width: w, depth: 0 }]);
      }
    }
    posts.box(0, 2.509, 0, d.width, 0.144, d.headerDepth ?? 0.185, hardware);
    pivot.add(posts.finish());

    frames.push({ pivot, leaves, d, opening: 0 });
  }
  return driveDoors(world.walls, frames, collectDoors(world, frames));
}

// One latch-side vision light and a full-width crash bar. Orient the
// light on the left as seen from DC and on the right outside Stair 3.
function engineeringStairDoor(leaf, d, w) {
  const third = d.name === "Stair 3",
    dc = d.name === "Davis 2",
    finish = d.floor ? 0xe2d9ca : third ? 0x534e4d : 0x8b8982;
  const slot = w - 0.241;
  leaf.box(w * 0.5, 0.463, 0, w, 0.908, 0.076, finish);
  leaf.box(w * 0.5, 2.252, 0, w, 0.36, 0.076, finish);
  // The stiles butt against the rails at the bottom and top of the light.
  const sill = 0.463 + 0.908 / 2, head = 2.252 - 0.36 / 2;
  const centre = (head + sill) / 2, rise = head - sill;
  leaf.box((slot - 0.061) / 2, centre, 0, slot - 0.061, rise, 0.076, finish);
  leaf.box(
    (slot + 0.061 + w) * 0.5,
    centre,
    0,
    w - slot - 0.061,
    rise,
    0.076,
    finish,
  );
  leaf.box(
    slot,
    1.494,
    0,
    0.121,
    1.166,
    0.024,
    0xc1cfd0,
    0,
    0,
    0,
    t.insideGlass,
  );
  for (const k of [-1, 1]) {
    leaf.box(w * 0.5, 0.114, k * 0.043, w - 0.036, 0.189, 0.012, 0xaaa7a1);
    leaf.box(w * 0.5, 1.055, k * 0.081, w - 0.153, 0.074, 0.079, 0x797774);
    leaf.box(w * 0.5, 1.068, k * 0.129, w - 0.204, 0.059, 0.048, 0xc9c4b4);
    leaf.box(w - 0.108, 1.09, k * 0.083, 0.122, 0.179, 0.079, 0x524f47);
    leaf.box(w - 0.108, 1.094, k * 0.139, 0.098, 0.079, 0.044, 0xb3b2ab);
  }
  if (d.floor) {
    leaf.sign(
      w * 0.409,
      1.732,
      0.046,
      0.245,
      0.284,
      0,
      String(d.floor),
      "#e2d9ca",
      "#171919",
    );
    leaf.sign(
      w * 0.409,
      1.525,
      0.046,
      0.308,
      0.096,
      0,
      d.name.toUpperCase(),
      "#e2d9ca",
      "#171919",
    );
    leaf.box(w * 0.478, 1.031, 0.144, w - 0.16, 0.072, 0.045, 0x222124);
    return;
  }
  const outside = dc ? -1 : 1;
  const label = third ? "3" : dc ? "2" : d.name === "Upper passage" ? "3" : "2";
  leaf.sign(
    w * 0.417,
    1.689,
    0.046 * outside,
    third ? 0.233 : 0.122,
    third ? 0.29 : 0.117,
    outside > 0 ? 0 : Math.PI,
    label,
    third ? "#514c4b" : "#e2decc",
    third ? "#e8dfca" : "#191a17",
  );
  if (third) {
    leaf.sign(
      w * 0.417,
      1.476,
      0.046,
      0.392,
      0.105,
      0,
      "STAIR 3",
      "#514c4b",
      "#ede4d1",
    );
    leaf.pole(
      slot - 0.182,
      1.497,
      0.048,
      0.179,
      0.013,
      0xf0b620,
      0,
      Math.PI / 2,
    );
    leaf.sign(
      slot - 0.182,
      1.496,
      0.061,
      0.173,
      0.047,
      0,
      "CAUTION",
      "#211e16",
      "#fff",
    );
    leaf.box(slot - 0.182, 1.369, 0.045, 0.154, 0.077, 0.013, 0x27609b);
  }
}
