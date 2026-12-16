import { columbiaSite, columbiaTrees } from "./columbia-courts.js";
import { lotFences } from "./lot-fence.js";
import { icefield } from "./cif.js";
import { optWalls } from "./opt-floor.js";
import { brhWalls } from "./brh-floor.js";
import { eastCampusTwo } from "./ec2.js";
import { eastCampusFour } from "./ec4.js";
import { westmountHouses, privateHouse } from "./westmount-homes.js";
import { lakeVillage } from "./clv-centre.js";
import { collegeHalls } from "./college-halls.js";
import { lazaridis } from "./lazaridis.js";
import { residenceCounters } from "./residence-counters.js";
import { villages, villageShell } from "./villages.js";
import { eastCampusHall } from "./ech.js";
import { eastCampusOne } from "./ec1.js";
import { campusCourt } from "./campus-court";
import { eloraHouse } from "./elora.js";
import { residenceTrees } from "./residence-planting.js";
import { society } from "./society.js";
import { societySite } from "./society-floor.js";
import { campusServices } from "./campus-services.js";
import { cigiWalls } from "./cigi-walls.js";
import { gallery } from "./clay-glass-floor.js";
import { galleryWalls } from "./clay-glass-walls.js";
import { uptownTrees, townSquareWalls } from "./uptown-walls.js";
import { memorialFlags } from "./marsland.js";
import { campusFlags } from "./south-gateway.js";
import { planWalls } from "./plan-walk.js";
import { serviceOutlines } from "./campus-services-plan.js";
import { wcri } from "./wcri.js";
import { wcriSite } from "./wcri-floor.js";
import { icon } from "./icon.js";
import { mathematicsThree } from "./math-three.js";
import { residence } from "./residence.js";
import { residenceSite } from "./residence-floor.js";
import { iconSite } from "./icon-floor.js";
import { environmentOne } from "./ev1.js";
import { psychology } from "./pas.js";
import { modernLanguages } from "./modern.js";
import { environmentTwo } from "./ev2.js";
import { environmentThree } from "./environment-three.js";
import { courtOutline } from "./court-floor.js";
import { coutts } from "./coutts.js";
import { engineeringTwo } from "./e2.js";
import { energyResearch } from "./erc.js";
import { newResidence } from "./nrb.js";
import { gradHouse } from "./grad.js";
import { artsLecture } from "./arts-lecture.js";
import { hagey } from "./hagey.js";
import { needlesHall } from "./needles.js";
import { southRing } from "./south-ring.js";
import { eastCampusFive } from "./ec5.js";
import { pollock } from "./cph.js";
import { douglasWright } from "./dwe.js";
import { tatham } from "./tatham.js";
import { southCampusHall } from "./sch.js";
import { physics } from "./physics.js";
import { courtShops } from "./court-shops";
import { westOutline } from "./west-plaza-floor.js";
import { westShops } from "./west-shops";
import { phoOutline } from "./pho-floor.js";
import { phoShops } from "./pho-shops.js";
import { northShops } from "./north-shops";
import { rowOutline } from "./plaza-floor";
import { woodbridgeHall } from "./woodbridge";
import { workshops } from "./workshops";
import {
  eastGrade,
  shopDatum,
  engineeringDatum,
} from "./east-grade.js";
import { perimeter as studentPerimeter } from "./student-floor.js";
import { chemistry } from "./chemistry";
import { scienceCourt } from "./earth";
import { earthWalls } from "./earth-walls";
import { quantum } from "./quantum";
import { science } from "./science";
import { federation } from "./federation";
import { pacWalls } from "./pac.js";
import { mathPerimeter } from "./mc-floor";
import { pearlSullivan } from "./pearl-sullivan";
import { engineeringWalls } from "./engineering";
import { models } from "./models";
import { lesterSite } from "./lester-sites.js";
import { plazaShell } from "./retail";
import { skywalk, engineeringWest } from "./crossing";
import { slc } from "./landmarks";
import { math } from "./math";
import { health } from "./health";
import { davis } from "./davis";
import { PI, textures as tx, bounds } from "./build";
const steel = 0x41494c,
  white = 0xd5d4ca,
  cream = 0xb8b1a1;
const glass = ["E5", "PSE", "STC", "SLC", "EIT", "AHS"];
function pane(b, a, c, base, h, num, code) {
  const [x, z] = a,
    [u, v] = c,
    w = Math.hypot(x - u, z - v);
  if (w < 0.2) return;
  const angle = -Math.atan2(v - z, u - x);
  b.wall(a, c, base, h, tx.windows);
  const n = Math.max(1, Math.round(w / 1.85));
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b.box(
      x + (u - x) * k,
      base + h / 2,
      z + (v - z) * k,
      0.09,
      h,
      code === "SLC" ? 0.46 : 0.19,
      white,
      angle,
    );
  }
  for (let i = 0; i <= num; i++)
    b.line(a, c, base + (h * i) / num, 0.24, 0.23, steel);
}
function shell(b, p, levels, code, material, base = 0) {
  const h = levels * 3.85,
    full = glass.includes(code),
    isBrick =
      material === "brick" ||
      (!full &&
        material !== "concrete" &&
        code !== "DC" &&
        code !== "LIB" &&
        code !== "PAC");
  if (code !== "SLC" && code !== "PAC")
    b.walls.between(-Infinity, base + h + 0.17).poly(p);
  b.floor(p, base + h, tx.stone);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      c = p[i],
      dx = c[0] - a[0],
      dz = c[1] - a[1],
      w = Math.hypot(dx, dz);
    if (w < 0.06) continue;
    const angle = -Math.atan2(dz, dx);
    // Carry the sill and coping past the corner so their ends sit
    // inside the perpendicular trim instead of on the masonry face.
    const trim = (y, depth, height, colour) =>
      b.box(
        (a[0] + c[0]) / 2,
        y,
        (a[1] + c[1]) / 2,
        w + 0.024,
        height,
        depth,
        colour,
        angle,
      );
    if (full && w > 3) {
      pane(b, a, c, base, h, levels * 2, code);
    } else {
      b.wall(a, c, base, h, isBrick ? tx.brick : tx.stone);
      if (w >= 2.6) {
        const n = Math.ceil(w / 5);
        for (let j = 0; j < levels; j++) {
          const y = base + 2.12 + 3.85 * j;

          b.box(
            (a[0] + c[0]) / 2,
            y,
            (a[1] + c[1]) / 2,
            w - 0.8,
            1.96,
            0.17,
            0x819ba9,
            angle,
            0,
            0,
            tx.windows,
          );
          trim(y - 1, 0.31, 0.12, cream);
        }
        const postHeight = h - 0.1;
        for (let k = 1; k < n; k++)
          b.box(
            a[0] + (dx * k) / n,
            base + postHeight / 2,
            a[1] + (dz * k) / n,
            0.2,
            postHeight,
            0.24,
            steel,
            angle,
          );
      }
    }
    trim(base + h, 0.36, 0.34, steel);
  }
}
export function architecture(b, data) {
  westmountHouses(b, data);
  lakeVillage(b, data);
  collegeHalls(b, data);
  campusServices(b);
  planWalls(b.walls, townSquareWalls);
  planWalls(b.walls, galleryWalls, gallery.point);
  data.trees.push(...uptownTrees);
  cigiWalls(b.walls, data);
  campusFlags(b, "Waterloo Memorial Park", memorialFlags);
  wcri(b, data);
  icon(b, data);
  society(b);
  lotFences(b);
  residence(b);
  newResidence(b);
  eloraHouse(b);
  campusCourt(b);
  villages(b, data);
  lazaridis(b);
  residenceCounters(b);
  data.trees.push(...residenceTrees, ...columbiaTrees);
  data.trees.push(
    [705.618, -437.987, 0, 0.266, 2.375],
    [701.124, -437.895, 0, 0.253, 1.142],
    [696.352, -437.79, 0, 0.289, 4.948],
  );
  for (const [code, name, levels, material, footprint] of data.buildings) {
    const p = footprint;
    if (!p.length || code === "DC-S" || serviceOutlines[code]) continue;
    if (name === "Resurrection College" || (!code && privateHouse(p))) continue;
    if (code === "REN") continue;
    if (code === "OPT") {
      optWalls(b.walls);
      continue;
    }
    if (name === "OpenText Building 2") continue;
    if (name === "Bright Starts Co-operative Early Learning Centre") continue;
    if (code === "CIF") {
      icefield(b);
      continue;
    }
    if (name === "Feridun Hamdullahpur Field House" || p[0][0] === -230.36) continue;
    if (code === "UTD" || name?.startsWith("United College")) continue;
    if (name === "Brubacher House") {
      brhWalls(b.walls);
      continue;
    }
    if (p[0][0] === -404.5) continue; // The matching board shed
    if (name === "Conrad Grebel University College") continue;
    if (villageShell(code, name, p[0])) continue;
    if (name.startsWith("St. Jerome's ")) continue;
    // The two construction footprints include the former bridge envelope.
    if (p[0][0] === 399.47 || p[0][0] === 458.44) continue;
    if (columbiaSite(p[0])) continue;
    if (!code && lesterSite(p)) continue;
    if (wcriSite(name, p) || iconSite(name, p) || societySite(name, p)) continue;
    if (!code && p[0][0] >= 630 && p[0][0] <= 728 &&
        p[0][1] >= 97.5 && p[0][1] <= 156) continue;
    if (name === "Elora House" || residenceSite(name, p)) continue;
    if (name === "Claudette Millar Hall") continue;
    if (name === "Eby Hall" || name === "UW Place Grand Commons") continue;
    if (name === "Wilmot Court" || name === "Wellesley Court") continue;
    if (p === courtOutline) {
      courtShops(b, data);
      continue;
    }
    if (p === westOutline) {
      westShops(b);
      continue;
    }
    if (p === phoOutline) {
      phoShops(b);
      continue;
    }
    if (p === rowOutline) {
      northShops(b);
      continue;
    }
    // Old bus stops and the small service cabinet on Laurel Trail are
    // tagged as buildings. Their open sides matter on foot.
    if (
      !code &&
      ((p[0][0] === 283.45 && p[0][1] === -66.94) ||
        (p[0][0] === -201.4 && p[0][1] === -310.88) ||
        (p[0][0] === 320.69 && p[0][1] === -45.46) ||
        (p[0][0] === 153.63 && p[0][1] === 371.29))
    )
      continue;
    if (code === "B1" || code === "B2" || code === "LIB") continue;
    if (code === "EC2") {
      eastCampusTwo(b, data);
      continue;
    }
    if (code === "EC4") {
      eastCampusFour(b, data);
      continue;
    }
    if (code === "ECH") {
      eastCampusHall(b, data);
      continue;
    }
    if (code === "EC1") {
      eastCampusOne(b, data);
      continue;
    }
    if (code === "PHY") {
      physics(b);
      continue;
    }
    if (code === "E2") {
      engineeringTwo(b);
      continue;
    }
    if (code === "GH") {
      gradHouse(b);
      continue;
    }
    if (code === "AL") {
      artsLecture(b);
      continue;
    }
    if (code === "HH") {
      hagey(b);
      continue;
    }
    if (code === "EC5") {
      eastCampusFive(b, data);
      continue;
    }
    if (code === "CPH") {
      pollock(b);
      continue;
    }
    if (code === "DWE") {
      douglasWright(b);
      continue;
    }
    if (code === "RCH") {
      coutts(b);
      continue;
    }
    if (code === "E6") {
      woodbridgeHall(b, data);
      continue;
    }
    if (code === "EIT" || code === "ESC") continue;
    if (code === "C2") {
      chemistry(b, data);
      earthWalls(b.walls);
      scienceCourt(b);
      continue;
    }
    if (code === "STC") {
      science(b, data);
      continue;
    }
    if (code === "FED") {
      federation(b, data);
      continue;
    }
    if (code === "PAS") {
      psychology(b);
      continue;
    }
    if (code === "ERC") {
      energyResearch(b, data);
      continue;
    }
    if (code === "M3") {
      mathematicsThree(b);
      continue;
    }
    if (code === "ML") {
      modernLanguages(b);
      continue;
    }
    if (code === "NH") {
      needlesHall(b);
      continue;
    }
    if (code === "EV1") {
      environmentOne(b);
      continue;
    }
    if (code === "EV2") {
      environmentTwo(b);
      continue;
    }
    if (code === "EV3") {
      environmentThree(b);
      continue;
    }
    if (code === "HS") continue;
    if (code === "BMH") {
      health(b, data);
      continue;
    }
    if (code === "AHS" || code === "LHI") continue;
    if (code === "TC") {
      tatham(b);
      continue;
    }
    if (code === "SCH") {
      southCampusHall(b);
      southRing(b);
      continue;
    }
    if (code === "E3") {
      // The lower labs have their own wall runs. The overpass outline
      // on the footprint is clear at street level.
      const layer = b.walls.between(-1.96, 2.163);
      workshops(b);
      const taxi = p.findIndex(([x, z]) => x === 260.62 && z === -10.1);
      const west = p.findIndex(([x, z]) => x === 257.71 && z === 18.19);
      layer.poly([...p.slice(west, taxi), [257.914, -9.867]]);
      layer.poly([[263.392, -9.867], ...p.slice(taxi + 1, taxi + 4)]);
      continue;
    }
    if (code === "E5") {
      engineeringWest(b, data);
      engineeringWalls(b.walls);
      continue;
    }
    if (code === "PSE") {
      pearlSullivan(b, data);
      continue;
    }
    if (code === "QNC") {
      quantum(b, data);
      continue;
    }
    // The surveyed shop walls and doors are registered by marketCourt.
    // A second perimeter here seals both the arcade and the covered walk.
    if (!code && plazaShell(name, p)) continue;
    if (name === "Univ of Waterloo Interlocking") {
      b.walls.poly(p);
      continue;
    }
    if (code === "MC") mathPerimeter(b.walls.between(-1.36, 3.927), p);
    else if (code === "SLC") studentPerimeter(b.walls);
    else if (code === "PAC") pacWalls(b.walls);
    else if (code !== "DC" && models[code]) b.walls.poly(p);
    if (code === "SLC") slc(b);
    if (code === "MC") math(b);
    else if (code === "DC") {
      davis(b, data);
    } else if (!models[code])
      shell(
        b,
        p,
        Math.min(+levels || { PAC: 3 }[code] || 2, 19),
        code,
        material,
        eastGrade(...p[0]) ?? 0,
      );
  }
  b.floor(
    [
      [304.54, 35.13],
      [308.51, 35.13],
      [310.6, 30.9],
      [318.14, 30.43],
      [322.46, 44.84],
      [304.54, 44.84],
    ],
    0.031 + shopDatum,
    tx.path,
  );
  skywalk(b);
  for (const path of [
    ...data.bridges.filter(
      // The E2 model owns its two high-level links to PHY and DWE.
      (path) =>
        path[0][0] !== 399.42 && // Lot A bridge
        path[0][0] !== 469.25 && // glazed E7–E6 link
        path[0][0] !== 33.16 &&
        path[0][0] !== -6.05 &&
        path[0][0] !== 155.91 &&
        path[0][0] !== 109.65 &&
        path[0][0] !== -85.61 &&
        path[0][0] !== -22.92 && // Hallman 1653 over the lower walk
        path[0][0] !== 191.34 &&
        path[0][0] !== 266.81 &&
        !(
          path[0][0] > 369 &&
          path[0][0] < 371 &&
          path[0][1] > 7 &&
          path[0][1] < 9
        ),
    ),
  ])
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        c = path[i];
      const datum = a[0] > 400 ? engineeringDatum : 0;
      b.line(a, c, datum + 7.6, 3.7, 4.2, 0xb4d1dc, tx.windows);
      for (const h of [5.5, 9.7]) b.line(a, c, h + datum, 4, 0.28, white);
      const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2);
      for (let j = 0; j < n; j++)
        b.box(
          a[0] + ((c[0] - a[0]) * j) / n,
          datum + 7.6,
          a[1] + ((c[1] - a[1]) * j) / n,
          0.1,
          4.2,
          3.96,
          white,
          -Math.atan2(c[1] - a[1], c[0] - a[0]),
        );
    }
}
