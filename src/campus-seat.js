import { kingDupontWestSeatNear } from "./king-dupont-west-grade.js";
import { kingWilliamSeatNear } from "./king-william-fronts-seats.js";
import { rtStationSeat } from "./rt-station-site.js";
import { rtCommunitySeat } from "./rt-community-city.js";
import { harperSeat } from "./harper-site.js";
import { lazSeatNear } from "./lazaridis-seats.js";
import { cigiSeatNear } from "./cigi-seats.js";
import { conestogaSeat } from "./conestoga-actions.js";
import { cifSeatNear } from "./cif-floor.js";
import { uwpCourtSeat } from "./uwp-court-floor.js";
import { optSeatNear } from "./opt-floor.js";
import { brhSeatNear } from "./brh-floor.js";
import { schoolSeatNear } from "./park-schoolhouse.js";
import { cityHallSeatNear } from "./city-hall-court.js";
import { gallerySeatNear } from "./clay-glass-floor.js";
import { workshopSeatNear } from "./park-workshop.js";
import { picnicSeatNear } from "./park-picnic.js";
import { ec2SeatNear } from "./ec2-floor.js";
import { ec4SeatNear } from "./ec4-floor.js";
import { towerSeatNear } from "./uwp-floor.js";
import { collegeSeatNear } from "./college-halls.js";
import { villageSeatNear } from "./village-floor.js";
import { echSeatNear } from "./ech-floor.js";
import { ec1SeatNear } from "./ec1-floor.js";
import { ev1SeatNear } from "./ev1-floor.js";
import { ev2SeatNear } from "./ev2-floor.js";
import { ev3SeatNear } from "./environment-three-floor.js";
import { environmentSeatNear } from "./environment-seats.js";
import { westParkSeat } from "./park-west-seats.js";
import { perimeterSeatNear } from "./perimeter-floor.js";
import { gardenSeatNear } from "./rock-seats.js";
import { marslandSeatNear } from "./marsland.js";
import { pavilionSeatNear } from "./gathering.js";
import { couttsSeatNear } from "./coutts-floor.js";
import { m3SeatNear } from "./math-three-seats.js";
import { pasSeatNear } from "./pas-seats.js";
import { modernSeatNear } from "./modern-seats.js";
import { needlesSeatNear } from "./needles-seats.js";
import { e2SeatNear } from "./e2-floor.js";
import { quadSeatNear } from "./laurier-quad-seats.js";
import { northlandSeatNear } from "./northland-seats.js";
import { farmersMarketSeat } from "./farmers-market-seats.js";
import { marketSeatNear } from "./grt-market-seats.js";
import { allenSeatNear } from "./allen-station-seats.js";
import { kingWestSeatNear } from "./king-west-seats.js";
import { hospitalSeatNear } from "./hospital-station-seats.js";
import { e3SeatNear } from "./e3-floor.js";
import { lakeSeatNear } from "./silver-lake-seats.js";
import { researchSeatNear } from "./ion-research.js";
import { conestogaSeatNear } from "./conestoga-station.js";
import { northfieldSeatNear } from "./ion-northfield.js";
import { boardwalkSeatNear } from "./boardwalk-seats.js";
import { boardwalkShelterSeatNear } from "./boardwalk-shelter-seats.js";
import { boardwalkPlazaSeat } from "./boardwalk-plaza-plan.js";
import { frederickSeatNear } from "./frederick-floor.js";
import { centralSeatNear } from "./grt-central-floor.js";
import { southBench } from "./south-benches.js";
import { kingUptownSeatNear } from "./king-uptown-seats.js";
import { ercSeatNear } from "./erc-floor.js";
import { nrbSeatNear } from "./nrb-floor.js";
import { gradSeatNear } from "./grad-floor.js";
import { lectureSeatNear } from "./lecture-floor.js";
import { hageySeatNear } from "./hagey-floor.js";
import { ec5SeatNear } from "./ec5-floor.js";
import { cphSeatNear } from "./cph-floor.js";
import { dweSeatNear } from "./dwe-floor.js";
import { tcSeatNear } from "./tatham-floor.js";
import { schSeatNear } from "./sch-floor.js";
import { physicsSeatNear } from "./physics-teaching.js";
import { arenaSeatNear } from "./pac-court-floor.js";
import { poolSeatNear } from "./pac-pool-floor.js";
import { healthSeatNear } from "./health-seats.js";
import { scienceSeatNear } from "./science-seats.js";
import { porterSeatNear } from "./porter-classes.js";
import { mcSeatNear } from "./mc-classrooms.js";
import { davisSeatNear } from "./davis-seats.js";
import { quantumSeatNear } from "./quantum-classrooms.js";
import { engineeringSeatNear } from "./engineering-seats.js";
import { delta } from "./motion.js";
import { lerp, smoothstep } from "./ease.js";

export function seatNear(p) {
  if (
    p.indoor ||
    p.board ||
    p.car ||
    p.tap ||
    p.down ||
    p.air ||
    p.seated ||
    p.action ||
    p.vault ||
    p.speed > 2.8
  )
    return;
  return (
    lazSeatNear(p.x, p.z, p.y) ??
    conestogaSeat(p.x, p.z, p.y) ??
    pavilionSeatNear(p.x, p.z, p.y) ??
    perimeterSeatNear(p.x, p.z, p.y) ??
    gardenSeatNear(p.x, p.z, p.y) ??
    marslandSeatNear(p.x, p.z, p.y) ??
    westParkSeat(p.x, p.z, p.y) ??
    arenaSeatNear(p.x, p.z, p.y) ??
    cigiSeatNear(p.x, p.z, p.y) ??
    cifSeatNear(p.x, p.z, p.y) ??
    brhSeatNear(p.x, p.z, p.y) ??
    schoolSeatNear(p.x, p.z, p.y) ??
    cityHallSeatNear(p.x, p.z, p.y) ??
    gallerySeatNear(p.x, p.z, p.y) ??
    workshopSeatNear(p.x, p.z, p.y) ??
    picnicSeatNear(p.x, p.z, p.y) ??
    optSeatNear(p.x, p.z, p.y) ??
    poolSeatNear(p.x, p.z, p.y) ??
    scienceSeatNear(p.x, p.z, p.y) ??
    healthSeatNear(p.x, p.z, p.y) ??
    porterSeatNear(p.x, p.z, p.y) ??
    mcSeatNear(p.x, p.z, p.y) ??
    davisSeatNear(p.x, p.z, p.y) ??
    quantumSeatNear(p.x, p.z, p.y) ??
    engineeringSeatNear(p.x, p.z, p.y) ??
    couttsSeatNear(p.x, p.z, p.y) ??
    e3SeatNear(p.x, p.z, p.y) ??
    ec2SeatNear(p.x, p.z, p.y) ??
    ec4SeatNear(p.x, p.z, p.y) ??
    villageSeatNear(p.x, p.z, p.y) ??
    towerSeatNear(p.x, p.z, p.y) ??
    collegeSeatNear(p.x, p.z, p.y) ??
    uwpCourtSeat(p.x, p.z, p.y) ??
    echSeatNear(p.x, p.z, p.y) ??
    ercSeatNear(p.x, p.z, p.y) ??
    ec1SeatNear(p.x, p.z, p.y) ??
    nrbSeatNear(p.x, p.z, p.y) ??
    gradSeatNear(p.x, p.z, p.y) ??
    lectureSeatNear(p.x, p.z, p.y) ??
    hageySeatNear(p.x, p.z, p.y) ??
    ec5SeatNear(p.x, p.z, p.y) ??
    cphSeatNear(p.x, p.z, p.y) ??
    dweSeatNear(p.x, p.z, p.y) ??
    ev3SeatNear(p.x, p.z, p.y) ??
    pasSeatNear(p.x, p.z, p.y) ??
    m3SeatNear(p.x, p.z, p.y) ??
    modernSeatNear(p.x, p.z, p.y) ??
    needlesSeatNear(p.x, p.z, p.y) ??
    ev1SeatNear(p.x, p.z, p.y) ??
    ev2SeatNear(p.x, p.z, p.y) ??
    environmentSeatNear(p.x, p.z, p.y) ??
    tcSeatNear(p.x, p.z, p.y) ??
    schSeatNear(p.x, p.z, p.y) ??
    lakeSeatNear(p.x, p.z, p.y) ??
    researchSeatNear(p.x, p.z, p.y) ??
    conestogaSeatNear(p.x, p.z, p.y) ??
    northfieldSeatNear(p.x, p.z, p.y) ??
    boardwalkSeatNear(p.x, p.z, p.y) ??
    boardwalkShelterSeatNear(p.x, p.z, p.y) ??
    boardwalkPlazaSeat(p.x, p.z, p.y) ??
    harperSeat(p.x, p.z, p.y) ??
    rtCommunitySeat(p.x, p.z, p.y) ??
    rtStationSeat(p.x, p.z, p.y) ??
    frederickSeatNear(p.x, p.z, p.y) ??
    centralSeatNear(p.x, p.z, p.y) ??
    southBench(p.x,p.z,p.y) ??
    kingDupontWestSeatNear(p.x, p.z, p.y) ??
    kingUptownSeatNear(p.x, p.z, p.y) ??
    kingWilliamSeatNear(p.x, p.z, p.y) ??
    physicsSeatNear(p.x, p.z, p.y) ??
    e2SeatNear(p.x, p.z, p.y) ??
    northlandSeatNear(p.x, p.z, p.y) ??
    farmersMarketSeat(p.x, p.z, p.y) ??
    marketSeatNear(p.x, p.z, p.y) ??
    allenSeatNear(p.x, p.z, p.y) ??
    hospitalSeatNear(p.x, p.z, p.y) ??
    kingWestSeatNear(p.x, p.z, p.y) ??
    quadSeatNear(p.x, p.z, p.y)
  );
}

// Rotate in the aisle first, then lower the hips onto the cushion. Reverse
// from the current phase on a second press, even partway through sitting.
export function takeSeat(p, target = seatNear(p)) {
  if (!target) return;
  p.seated = {
    kind: "campus",
    target,
    origin: [p.x, p.z, p.y],
    angle: p.angle,
    t: 0,
    leaving: false,
  };
  p.vx = p.vz = p.turn = p.lean = p.waving = p.speed = p.seatBlend = 0;
  p.change("idle");
  return true;
}

export function leaveSeat(p) {
  const seat = p.seated;
  if (seat?.kind !== "campus" || seat.leaving) return;
  seat.leaving = true;
  if (seat.t >= 1) {
    seat.origin = seat.target.approach;
    seat.angle = seat.target.angle;
  }
}

export function advanceSeat(p, dt, input) {
  const seat = p.seated;
  if (seat.t === 1 && Math.hypot(input.x, input.y) > 0.34) leaveSeat(p);
  const { target, origin, leaving } = seat;
  const phase = (seat.t = Math.min(
    1,
    Math.max(0, seat.t + dt * (leaving ? -1.54 : 1.16)),
  ));
  const slide = smoothstep((phase - 0.123) / 0.733);
  p.time += dt;
  p.x = slide === 1 ? target.x : lerp(origin[0], target.x, slide);
  p.z = slide === 1 ? target.z : lerp(origin[1], target.z, slide);
  p.angle =
    seat.angle + delta(seat.angle, target.angle) * smoothstep(phase / 0.673);
  p.seatBlend = smoothstep((phase - 0.37) / 0.63);
  p.y = phase === 1 ? target.y : lerp(origin[2], target.y, p.seatBlend);
  if (phase === 0 && leaving) p.seated = null;
}

export function gatheringName(x, z) {
  if ((x - 8) ** 2 + (z + 206) ** 2 <= 8.601 ** 2)
    return "Skén:nen Tsi Nón:we Tewaya’taróroks";
}
