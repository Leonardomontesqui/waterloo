import { lionsX, lionsRows } from "./lions-survey.js";
import { resurrectionRows, resurrectionX } from "./resurrection-survey.js";
import { collegeGrade, collegeX, collegeRows } from "./college-grade.js";
import { echCuts } from "./ech-frame.js";
import { ec1Cuts } from "./ec1-frame.js";
import { parkTerrain } from "./park-grade.js";
import { pacVerges } from "./pac-grounds.js";
import { nrbCuts } from "./nrb-grade.js";
import { lesterLobbies } from "./lester-lobbies.js";
import { artsCuts } from "./arts-grade.js";
import { phillipX } from "./phillip-grade.js";
import { columbiaStart, columbiaWestGround } from "./columbia-west-grade.js";
import { columbiaEnd } from "./columbia-ties.js";
import { cooperative, towerGround, housingJoin, housingEnd } from "./phillip-courts.js";
import { environmentPavingCuts } from "./environment-grade.js";
import { gardenCuts } from "./rock-court-grade.js";
import { alleyCut } from "./plaza-grade.js";
import { pollockBanks, pollockLimit } from "./cph-grade.js";
import { wrightCourt } from "./dwe-grade.js";
import { pasPaving } from "./pas-grade.js";
import { engineeringCuts, e2Limit } from "./e2-grade.js";
import { physicsCut } from "./physics-grade.js";
import { modernPaving } from "./modern-grade.js";
import { avenueCut, gatewayCuts, southBanks, westRingX } from "./south-grade.js";
import { phoOutline } from "./pho-floor.js";
import { needlesCut } from "./needles-grade.js";
import {
  eastGrade,
  eastCut,
  tutteWest,
  transects as eastern,
} from "./east-grade.js";
import { surveyLimit, universityEdge } from "./university-grade.js";
import { northRows, northX, northGrade, northSector } from "./north-grade.js";
import { ShapeUtils, Vector2 } from "three";
import {
  contours as porterRows,
  transects as porterX,
  westGrade,
} from "./porter-grade.js";
import {
  scienceRows,
  earthX,
  scienceGrade,
} from "./earth-grade.js";

// The approach under the CPH bridge drops more than two metres. Split
// the walks and road on the same triangles as the lawn and walking surface.
const slopedBanks = [...southBanks, ...pollockBanks, wrightCourt];
const surveyedCourts = [
  // The vestibule, patio and broad steps sit on continuous brick paving.
  [[325, 205.36], null, [351.944, 227.54]],
  ...engineeringCuts,
  physicsCut,
  // New DWE foot court, between Engineering and the top of the drive.
  [[157, 234.5], null, [258, 242]],
  [[258, 227.54], null, [351.944, 242]],
  ...gatewayCuts,
  ...gardenCuts,
  ...pasPaving,
  ...modernPaving,
  needlesCut,
  ...environmentPavingCuts,
  ...artsCuts,
  [[128.4, 208.8], null, [176, 264.11]],
];
const nrbPlanes = cutPlanes(nrbCuts);
export const gatewayCurbCuts = [
  ...nrbPlanes.map(inside=>({inside,bounds:[360,270,480,379],asphalt:true})),
  ...cutPlanes(gatewayCuts).map((inside, i) => ({
    inside,
    bounds: [...gatewayCuts[i][0], ...gatewayCuts[i][2]],
    asphalt: true,
  })),
  { inside: avenueCut, bounds: [westRingX, 400.36, 260.47, 592], asphalt: true },
];
// Clip each paving triangle on a surveyed grade break. Keeping the same
// breaklines in both surfaces prevents the paths vanishing into the hill.
export function halves(ring, offset) {
  if (!ring.length) return [[], []];
  const a = [],
    b = [];
  let p = ring.at(-1),
    s = offset(p);
  for (const q of ring) {
    const h = offset(q);
    if (s * h < 0) {
      const f = s / (s - h),
        r = [p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])];
      for (let i = 2; i < p.length; i++) r.push(p[i] + f * (q[i] - p[i]));
      a.push(r);
      b.push(r);
    }
    if (h >= 0) a.push(q);
    if (h <= 0) b.push(q);
    p = q;
    s = h;
  }
  return [a, b];
}
// Trim the apron at the four sides of a sunken drive *after* expanding the
// centreline to its full width. A curved approach can leave two pieces.
export function outsideCut(points, [[west, north], , [east, south]]) {
  return outside(points, [
    ([x]) => x - west,
    ([x]) => east - x,
    ([, z]) => z - north,
    ([, z]) => south - z,
  ]);
}
function outside(points, boundaries) {
  const patches = [];
  let inside = points;
  for (const distance of boundaries) {
    const [next, outer] = halves(inside, distance);
    if (outer.length >= 3) patches.push(outer);
    if (next.length < 3) break;
    inside = next;
  }
  return patches;
}

// The service lane is higher than the restaurant floor. Cut both the
// asphalt and the underlying bank at the masonry, preserving each survey
// triangle's slope right up to the wall. The rear extension makes the
// pavilion concave, so subtract it separately from the main footprint.
const hallCuts = cutPlanes(echCuts);
const ec1Bases = cutPlanes(ec1Cuts);
const lobbyCuts=cutPlanes(lesterLobbies.map(({footprint})=>footprint));
const pavilionCuts = cutPlanes([
  [...phoOutline.slice(0, 5), ...phoOutline.slice(7, -1)],
  phoOutline.slice(4, 8),
]);
// The stage of EC5 1111 is below the lobby. Limit the lawn cut to
// inside the theatre walls, with the stair to 1813 beside the screen.
const theatreCuts = cutPlanes([
  [[451.97, -327.36], [466.692, -327.36], [466.692, -318.014], [451.97, -318.014]],
]);
// G2N shares the taxi entrance level, beneath the grade of the lane. The
// setback at the northeast corner leaves the sidewalk beside 1160 intact.
const g2nCuts = cutPlanes([
  [[262.059, -10.002], [294.955, -10.002], [294.955, 7.83], [262.059, 7.83]],
  [[294.955, -6.228], [299.367, -6.228], [299.367, 7.83], [294.955, 7.83]],
]);
function cutPlanes(rings) {
  return rings.map((ring) =>
    ring.map(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return ([a, c]) => (u - x) * (c - z) - (v - z) * (a - x);
    }),
  );
}
// An oblique excavation crosses the city lawn, east bank, south bank
// and Lot A strips. Clip those surfaces in XZ and interpolate each
// triangle's height exactly at the new edges.
export function outsideResidence(b) {
  const base=Object.create(b);
  base.face=(p,material,uv,index=[0,1,2,0,2,3])=>{
    const away=pts=>pts.every(([x])=>x<360)||pts.every(([x])=>x>480)||pts.every(([,,z])=>z<270)||pts.every(([,,z])=>z>379);
    if(away(p))return b.face(p,material,uv,index);
    const keep=[];
    for(let i=0;i<index.length;i+=3){
      const tri=index.slice(i,i+3);
      const pts=tri.map(j=>p[j]);
      if(away(pts)){keep.push(...tri);continue;}
      const ring=pts.map(([x,y,z])=>[x,z,y]);
      let pieces=[ring];
      for(const cut of nrbPlanes)
        pieces=pieces.flatMap(piece=>cut.some(f=>piece.every(q=>f(q)<=0))?[piece]:outside(piece,cut));
      if(pieces.length===1&&pieces[0]===ring){keep.push(...tri);continue;}
      for(const piece of pieces){
        const faces=[];
        for(let j=2;j<piece.length;j++)
          if(faceArea(piece[0],piece[j-1],piece[j])<0)faces.push(0,j-1,j);
        if(faces.length)b.face(piece.map(([x,z,y])=>[x,y,z]),material,piece,faces);
      }
    }
    if(keep.length)b.face(p,material,uv,keep);
  };
  return base;
}
export function gradeFace(b, p, material, uv, index, terrain = false) {
  // The Engineering courts take over from the first whole transect
  // south of E3. Clip both triangles at the same x station to preserve
  // the original bank height and texture coordinates along the join.
  const station = terrain ? pollockLimit(Math.min(...p.map((v) => v[2]))) : e2Limit[0];
  if (terrain && p.every(([, , z]) => z >= e2Limit[1]) && p.some(([x]) => x < station)) {
    if (p.every(([x]) => x <= station)) return;
    for (let i = 0; i < index.length; i += 3) {
      const tri = index.slice(i, i + 3).map((k) => p[k]);
      const [q] = halves(tri, ([x]) => x - station);
      if (q.length >= 3)
        b.face(q, material, q.map(([x, , z]) => [x, z]),
          q.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]);
    }
    return;
  }
  const crossesLabs =
    p.some(([x]) => x > 262.059) && p.some(([x]) => x < 299.367) &&
    p.some(([, , z]) => z > -10.002) && p.some(([, , z]) => z < 7.83);
  const crossesPavilion =
    p.some(([x]) => x >= 387) && p.some(([x]) => x <= 415) &&
    p.some(([, , z]) => z >= 40) && p.some(([, , z]) => z <= 72);
  const lobby=p.some(([x])=>x>824)&&p.some(([x])=>x<837)&&p.some(([, ,z])=>z>4)&&p.some(([, ,z])=>z<103);
  // The ground rises to the second floor at Phillip Street. Excavate
  // the office and studio footprint after triangulating both banks.
  const hall = p.some(([x]) => x > 453) && p.some(([x]) => x < 576) &&
    p.some(([, , z]) => z > -118) && p.some(([, , z]) => z < -43);
  const theatre = terrain && p.some(([x]) => x > 451.97) && p.some(([x]) => x < 466.692) &&
    p.some(([, , z]) => z > -327.36) && p.some(([, , z]) => z < -318.014);
  // The eastern corner of EC1 meets parking at almost floor height.
  const ec1 = p.some(([x]) => x > 476) && p.some(([x]) => x < 560) &&
    p.some(([, , z]) => z > -417) && p.some(([, , z]) => z < -331);
  if (!crossesLabs && !crossesPavilion && !lobby && !ec1 && !hall && !theatre) return b.face(p, material, uv, index);
  const cuts = ec1 ? ec1Bases : hall ? hallCuts : theatre ? theatreCuts : lobby ? lobbyCuts : crossesLabs && crossesPavilion
    ? [...g2nCuts, ...pavilionCuts]
    : crossesLabs ? g2nCuts : pavilionCuts;
  for (let i = 0; i < index.length; i += 3) {
    const triangle = index.slice(i, i + 3).map((k) => [...uv[k], p[k][1]]);
    let pieces = [triangle];
    for (const cut of cuts)
      pieces = pieces.flatMap((piece) =>
        cut.some((d) => piece.every((v) => d(v) <= 0))
          ? [piece]
          : outside(piece, cut),
      );
    for (const piece of pieces) {
      const tris = [];
      for (let j = 2; j < piece.length; j++)
        if (faceArea(piece[0], piece[j - 1], piece[j]) < 0)
          tris.push(0, j - 1, j);
      if (tris.length)
        b.face(
          piece.map(([x, z, y]) => [x, y, z]),
          material,
          piece.map(([x, z]) => [x, z]),
          tris,
        );
    }
  }
}

function faceArea(a, c, d) {
  const x = Math.fround(a[0]),
    z = Math.fround(a[1]);
  return (
    (Math.fround(c[0]) - x) * (Math.fround(d[1]) - z) -
    (Math.fround(d[0]) - x) * (Math.fround(c[1]) - z)
  );
}
// Cut a concave lot back to a surveyed, convex apron. Work triangle by
// triangle so that a single oblique edge can leave disconnected patches.
export function drapeOutside(b, points, h, material, apron) {
  const [planes] = cutPlanes([apron]);
  for (const face of ShapeUtils.triangulateShape(
    points.map((p) => new Vector2(...p)),
    [],
  )) {
    const tri = face.map((i) => points[i]);
    const patches = planes.some((d) => tri.every((p) => d(p) <= 0))
      ? [tri]
      : outside(tri, planes);
    for (const patch of patches) drape(b, patch, h, material);
  }
}

// PAC's outer lawn is a set of skewed triangles. Keep each cut on its
// supporting plane and pass the uncovered part back to the adjoining grid.
function verge(points) {
  const [a, b, c] = points;
  const x = points.map((p) => p[0]),
    z = points.map((p) => p[1]);
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const ux = c[0] - a[0],
    uz = c[1] - a[1];
  const det = dx * uz - dz * ux;
  const sx = ((b[2] - a[2]) * uz - (c[2] - a[2]) * dz) / det;
  const sz = (dx * (c[2] - a[2]) - ux * (b[2] - a[2])) / det;
  return {
    l: Math.min(...x),
    r: Math.max(...x),
    n: Math.min(...z),
    s: Math.max(...z),
    planes: cutPlanes([det > 0 ? points : [a, c, b]])[0],
    height: (x, z) => a[2] + (x - a[0]) * sx + (z - a[1]) * sz,
  };
}
const verges = pacVerges.map(verge);
let approach;

// University Avenue continues across the park survey at the west end of Lot H.
function universityApproach() {
  if (approach) return approach;
  const { points, faces: { grass } } = parkTerrain();
  approach = [];
  for (let i = 0; i < grass.length; i += 3) {
    const a = points[grass[i]], b = points[grass[i + 1]], c = points[grass[i + 2]];
    if (a[0] >= 26 && b[0] >= 26 && c[0] >= 26) continue;
    if (a[1] >= 752.59 && b[1] >= 752.59 && c[1] >= 752.59) continue;
    approach.push(verge([a, b, c]));
  }
  return approach;
}

function layVerge(b, points, h, m, panels) {
  const triangles = ShapeUtils.triangulateShape(
    points.map((p) => new Vector2(...p)),
    [],
  );
  for (const tri of triangles) {
    let rest = [tri.map((i) => points[i])];
    for (const { planes, height } of panels) {
      rest = rest.flatMap((piece) => {
        if (planes.some((d) => piece.every((p) => d(p) <= 1e-8)))
          return [piece];
        let top = piece;
        for (const distance of planes) {
          [top] = halves(top, distance);
          if (top.length < 3) return [piece];
        }
        const indices = [];
        for (let i = 2; i < top.length; i++)
          if (faceArea(top[0], top[i - 1], top[i]) > 0)
            indices.push(0, i, i - 1);
        if (!indices.length) return [piece];
        b.face(
          top.map(([x, z]) => [x, height(x, z) + h, z]),
          m,
          top,
          indices,
        );
        return outside(piece, planes);
      });
    }
    for (const patch of rest) drape(b, patch, h, m, undefined, false, true);
  }
}

export function drape(b, points, h, m, cut, clipped = false, offVerge = false) {
  if (cut) {
    for (const patch of outsideCut(points, cut)) drape(b, patch, h, m);
    return;
  }
  const chemistry = points.some(
    ([x, z]) => x >= 73 && x < 217 && z >= -142 && z <= 73,
  );
  const across =
    points.some(
      ([x, z]) =>
        x > eastCut[0][0] || (x > tutteWest && z > -211.84 && z < -153.76),
    ) &&
    points.some(([x, z]) => x < surveyLimit(z)) &&
    points.some(([, z]) => z > eastCut[0][1]) &&
    points.some(([, z]) => z < universityEdge[1]);
  const ring = points.some(([x,z]) => northSector(x,z));
  const colleges = !ring && !across && !chemistry &&
    points.some(([x]) => x < collegeX.at(-1)) && points.some(([x]) => x > collegeX[0]) &&
    points.some(([,z]) => z < collegeRows.at(-1)[0]) && points.some(([,z]) => z > collegeRows[0][0]);
  const resurrection = !ring && !across && !chemistry &&
    points.some(([x]) => x < resurrectionX.at(-1) - 1e-7) && points.some(([x]) => x > resurrectionX[0]) &&
    points.some(([,z]) => z < resurrectionRows.at(-1)[0] - 1e-7) && points.some(([,z]) => z > resurrectionRows[0][0]);
  const lions = !ring && !across && !chemistry &&
    points.some(([x]) => x < lionsX.at(-1) - 1e-7) && points.some(([x]) => x > lionsX[0]) &&
    points.some(([,z]) => z < lionsRows.at(-1)[0]) && points.some(([,z]) => z > lionsRows[0][0]);
  const contours = lions ? lionsRows : resurrection ? resurrectionRows : colleges ? collegeRows : ring ? northRows : chemistry ? scienceRows : porterRows;
  const transects = lions ? lionsX : resurrection ? resurrectionX : colleges ? collegeX : ring ? northX : chemistry ? earthX : porterX;
  const grade = lions || resurrection || colleges ? collegeGrade : across ? eastGrade : ring ? northGrade : chemistry ? scienceGrade : westGrade;
  const east = transects.at(-1),
    west = transects[0],
    north = contours[0][0],
    south = contours.at(-1)[0];
  const minX = Math.min(...points.map((p) => p[0])),
    maxX = Math.max(...points.map((p) => p[0]));
  const minZ = Math.min(...points.map((p) => p[1])),
    maxZ = Math.max(...points.map((p) => p[1]));
  if (lions && resurrection && maxX > east + 1e-7) {
    for (const part of halves(points, ([x]) => x - east))
      if (part.length >= 3) drape(b, part, h, m);
    return;
  }
  // The chapel lawn has denser, irregular survey stations. Split the
  // two shared edges so each side follows its own ground triangles.
  if (resurrection && colleges && (maxX > east + 1e-7 || maxZ > south + 1e-7)) {
    const side = maxX > east + 1e-7 ? ([x]) => x - east : ([,z]) => z - south;
    for (const part of halves(points, side))
      if (part.length >= 3) drape(b, part, h, m);
    return;
  }
  // Split the long footway at the ridge / east bank join. A vertex on the
  // far bank mustn't flatten the rest of the path through the LHI lawn.
  if (across && ring && minX < east - 1e-7 && maxX > east + 1e-7) {
    for (const part of halves(points, ([x]) => x - east))
      if (part.length >= 3) drape(b, part, h, m);
    return;
  }
  if (!offVerge && minX < 4 && maxX > -205 && minZ < -112 && maxZ > -314) {
    const panels = verges.filter(
      ({ l, r, n, s }) => minX < r && maxX > l && minZ < s && maxZ > n,
    );
    if (panels.length) return layVerge(b, points, h, m, panels);
  }
  for (const cut of surveyedCourts) {
    if (
      maxX > cut[0][0] + 1e-7 &&
      minX < cut[2][0] - 1e-7 &&
      maxZ > cut[0][1] + 1e-7 &&
      minZ < cut[2][1] - 1e-7
    ) {
      for (const patch of outsideCut(points, cut))
        drape(b, patch, h, m, undefined, clipped);
      return;
    }
  }
  if (maxZ > 400.36 && minZ < 592 && avenueCut.every(f=>points.some(p=>f(p)>1e-7))) {
    for(const patch of outside(points,avenueCut)) drape(b,patch,h,m,undefined,clipped);
    return;
  }
  for (const bank of slopedBanks) {
    const [[sw, sn], , [se, ss]] = bank.cut;
    if (maxX <= sw + 1e-7 || maxZ <= sn + 1e-7 || minX >= se - 1e-7 || minZ >= ss - 1e-7) continue;
    bank.draw(b, points, m, [], h);
    for (const patch of outsideCut(points, bank.cut))
      drape(b, patch, h, m, undefined, clipped);
    return;
  }
  if (!offVerge && minX < 26 && maxX > -106 && minZ < 752.59 && maxZ > 635) {
    const panels = universityApproach().filter(
      ({ l, r, n, s }) => minX < r && maxX > l && minZ < s && maxZ > n,
    );
    if (panels.length) return layVerge(b, points, h, m, panels);
  }
  if (
    !clipped &&
    across &&
    maxX > alleyCut[0][0] &&
    minX < alleyCut[2][0] &&
    maxZ > alleyCut[0][1] &&
    minZ < alleyCut[2][1]
  ) {
    // Clip triangles individually. The parking outline wraps around three
    // retail blocks, so a single pass on the ring would join separate lots.
    for (const tri of ShapeUtils.triangulateShape(
      points.map((p) => new Vector2(...p)),
      [],
    )) {
      for (const patch of outsideCut(
        tri.map((i) => points[i]),
        alleyCut,
      )) {
        drape(b, patch, h, m, undefined, true);
      }
    }
    return;
  }
  if (
    !across &&
    (minX >= east ||
      maxX <= west ||
      minZ >= south ||
      maxZ <= north ||
      (minX >= 36.37 && minZ >= 163.803))
  ) {
    b.floor(points, h, m);
    return;
  }
  const sourceHeight = ([x, z]) => [x, (grade(x, z) ?? 0) + h, z];
  const pieces = [];
  function patch(poly) {
    if (poly.length < 3) return;
    const tris = [];
    for (let j = 2; j < poly.length; j++) {
      const a = poly[0],
        c = poly[j - 1],
        d = poly[j];
      // The vertex buffer uses floats. Remove clipped slivers that
      // collapse or reverse when two points round to the same location.
      if (faceArea(a, c, d) > 0) tris.push(0, j, j - 1);
    }
    if (tris.length) pieces.push([poly.map(sourceHeight), poly, tris]);
  }
  // The survey includes sections which are level for many panels, in
  // particular along the station apron and E7. If all the clipped vertices
  // agree with one plane, keeping the original face is exact. Checking only
  // its three corners could bridge an unseen grade break.
  function emit(ring) {
    if (pieces.length > 1) {
      const p = ring.map(sourceHeight);
      const [[x, y, z], [u, v, w], [r, s, t]] = p;
      const det = (u - x) * (t - z) - (w - z) * (r - x);
      if (det > 1e-7 && faceArea(...ring) > 0) {
        const dx = ((v - y) * (t - z) - (w - z) * (s - y)) / det;
        const dz = ((u - x) * (s - y) - (v - y) * (r - x)) / det;
        if (
          pieces.every(([row]) =>
            row.every(
              ([a, b, c]) =>
                Math.abs(b - y - dx * (a - x) - dz * (c - z)) < 1e-7,
            ),
          )
        ) {
          gradeFace(b, p, m, ring, [0, 2, 1]);
          return;
        }
      }
    }
    for (const [poly, uv, index] of pieces) gradeFace(b, poly, m, uv, index);
  }
  // A convex road panel intersected with a triangle remains convex.
  // Clip it once against each surveyed cell. Splitting first creates a
  // redundant diagonal across every marking, curb ramp and lane.
  if (across && minX >= columbiaStart && maxZ <= columbiaEnd && points.length === 4) {
    const [a,b0,c,d] = points;
    const turns = [faceArea(a,b0,c), faceArea(b0,c,d), faceArea(c,d,a), faceArea(d,a,b0)];
    if (turns.every(t => t > 0) || turns.every(t => t < 0)) {
      const panel = turns[0] > 0 ? points : [a,d,c,b0];
      sections(panel, columbiaWestGround);
      for (const [poly, uv, index] of pieces) gradeFace(b, poly, m, uv, index);
      return;
    }
  }
  for (const tri of ShapeUtils.triangulateShape(
    points.map(([x, z]) => new Vector2(x, z)),
    [],
  )) {
    const ring = tri.map((i) => points[i]);
    pieces.length = 0;
    // The co-op walk and the ICON garage have much denser survey rows
    // than the street. Split at the back of the sidewalk so those breaks
    // only subdivide the paving that actually crosses them.
    let rest = ring;
    if (across && maxX > columbiaStart && minZ < columbiaEnd) {
      const [lower, upper] = halves(ring, p => p[1] - columbiaEnd);
      const [street, west] = halves(upper, p => p[0] - columbiaStart);
      if (street.length >= 3) sections(street, columbiaWestGround);
      if (west.length >= 3) sections(west, eastern);
      rest = lower;
    }
    if (rest.length < 3) {
      emit(ring);
      continue;
    }
    if (across && maxX > 604 && minZ < housingEnd) {
      const [south, north] = halves(rest, p => p[1] - housingEnd);
      const [court, street] = halves(north, p => p[0] - phillipX(p[1]));
      if(south.length>=3) sections(south,eastern);
      if(street.length>=3) sections(street,eastern);
      if(court.length>=3){
        const [coop, towers] = halves(court, p => p[1] - housingJoin);
        if(coop.length>=3) sections(coop,cooperative);
        if(towers.length>=3) sections(towers,towerGround);
      }
    } else sections(rest,eastern);
    emit(ring);
  }
  function sections(ring, eastern) {
    let tail = ring;
    const count = across ? eastern.length : contours.length;
    for (let j = 0; j < count && tail.length >= 3; j++) {
      const z = across ? eastern[j].z : contours[j][0];
      if (z < minZ) continue;
      let row;
      [tail, row] = halves(tail, (p) => p[1] - z);
      if (j === 0) {
        patch(row);
        continue;
      }
      const n = across ? eastern[j - 1].z : contours[j - 1][0],
        dz = z - n;
      const a = across ? eastern[j - 1].points : null,
        c = across ? eastern[j].points : null;
      const width = across ? c.length : transects.length;
      for (let i = 0; i < width && row.length >= 3; i++) {
        const x = across ? c[i][0] : transects[i];
        const u = across ? a[i][0] : x;
        if (Math.max(x, u) < minX) continue;
        if (
          i &&
          Math.min(
            across ? a[i - 1][0] : transects[i - 1],
            across ? c[i - 1][0] : transects[i - 1],
          ) > maxX
        )
          break;
        let slice;
        [row, slice] = halves(
          row,
          (p) => (p[0] - x) * dz - (p[1] - z) * (x - u),
        );
        if (!i || slice.length < 3) {
          patch(slice);
          continue;
        }
        const dx = x - (across ? a[i - 1][0] : transects[i - 1]);
        const both = halves(slice, (p) => (p[0] - x) * dz - (p[1] - z) * dx);
        patch(both[0]);
        patch(both[1]);
      }
      patch(row);
    }
    patch(tail);
  }
}

// Subdivide curbs and painted lines where the lane changes slope.
// A single horizontal box would disappear into the uphill pavement.
export function roadLine(b, a, c, y, w, h, colour) {
  if (
    Math.max(a[0], c[0]) < eastCut[0][0] ||
    Math.min(a[0], c[0]) > surveyLimit(Math.min(a[1], c[1])) ||
    Math.min(a[1], c[1]) > universityEdge[1] ||
    Math.max(a[1], c[1]) < eastCut[0][1]
  ) {
    b.line(a, c, y, w, h, colour);
    return;
  }
  const dx = c[0] - a[0],
    dz = c[1] - a[1],
    len = Math.hypot(dx, dz);
  const mx = (a[0] + c[0]) / 2,
    mz = (a[1] + c[1]) / 2;
  const l = eastGrade(...a) ?? 0,
    r = eastGrade(...c) ?? 0;
  if (
    len > 8 ||
    (len > 0.15 && Math.abs((eastGrade(mx, mz) ?? 0) - (l + r) / 2) > 0.004)
  ) {
    roadLine(b, a, [mx, mz], y, w, h, colour);
    roadLine(b, [mx, mz], c, y, w, h, colour);
  } else
    b.box(
      mx,
      y + (l + r) / 2,
      mz,
      Math.hypot(len, r - l) + 0.003,
      h,
      w,
      colour,
      -Math.atan2(dz, dx),
      0,
      Math.atan2(r - l, len),
    );
}
