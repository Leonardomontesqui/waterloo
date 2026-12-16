import { universityCarterFronts } from "./university-carter-fronts.js";
import { universityReginaFronts } from "./university-regina-fronts.js";
import { kingUniversityFixtures } from "./king-university-fixtures.js";
import { universitySunviewFronts } from "./university-sunview-fronts.js";
import { universityHazelFronts } from "./university-hazel-fronts.js";
import { universityWeberFronts } from "./university-weber-fronts.js";
import { universityKeatsFronts } from "./university-keats-fronts.js";
import { kingDupontWest } from "./king-dupont-west.js";
import { kingBridgeFronts } from "./king-bridge-fronts.js";
import { kingAllenFronts } from "./king-allen-fronts.js";
import { kingNoecker } from "./king-noecker.js";
import { kingDupontEast } from "./king-dupont-east.js";
import { kingYoung } from "./king-young.js";
import { kingCentralFronts } from "./king-central-fronts.js";
import { kingHickoryFronts } from "./king-hickory-fronts.js";
import { kingBricker } from "./king-bricker.js";
import { kingWilliamFronts } from "./king-william-fronts.js";
import { marslandCampus } from "./marsland-campus.js";
import { tibbitsCampus } from "./tibbits-campus.js";
import { rtStationGarden } from "./rt-station-garden.js";
import { tobyJenkins } from "./toby-jenkins.js";
import { openTextParking } from "./open-text-parking.js";
import { hagey300 } from "./hagey-300.js";
import { accelerator } from "./accelerator.js";
import { rtCommunity } from "./rt-community.js";
import { cora } from "./cora.js";
import { wesGraham } from "./wes-graham.js";
import { barrelYards } from "./barrel-yards.js";
import { boardwalkCinema } from "./boardwalk-cinema.js";
import { boardwalkMedical } from "./boardwalk-medical.js";
import { westsideMarket } from "./westside-market.js";
import { deltaHotel } from "./delta-hotel.js";
import { openText } from "./open-text.js";
import { evolv1 } from "./evolv1.js";
import { factorySquare } from "./factory-square.js";
import { farmersMarketGrounds } from "./farmers-market-grounds.js";
import { stJacobsMarket } from "./st-jacobs-market.js";
import { frederickStation } from "./frederick-station.js";
import { frederickCorners } from "./frederick-corners.js";
import { centralStop } from "./grt-central.js";
import { kciSchool } from "./kci-school.js";
import { kingNorthShops } from "./king-north-shops.js";
import { kingStudent } from "./king-student.js";
import { kingUptown } from "./king-uptown.js";
import { kingSouth } from "./king-south.js";
import { lutherVillage } from "./luther-village.js";
import { memorialComplex } from "./memorial-complex.js";
import { midtownHospital } from "./midtown-hospital.js";
import { laurelHeights } from "./laurel-heights.js";
import { columbiaHall } from "./columbia-hall.js";
import { harperLibrary } from "./harper-library.js";
import { laurelShopping } from "./laurel-shopping.js";
import { visitorStation } from "./visitor-station.js";
import { westmountPlace } from "./westmount-place.js";
import { kingWeber } from "./king-weber.js";

const sections = [
  barrelYards,
  boardwalkCinema,
  boardwalkMedical,
  westsideMarket,
  deltaHotel,
  factorySquare,
  evolv1,
  openTextParking,
  openText,
  accelerator,
  hagey300,
  tobyJenkins,
  cora,
  rtCommunity,
  rtStationGarden,
  wesGraham,
  kciSchool,
  kingNoecker,
  kingStudent,
  kingHickoryFronts,
  kingBricker,
  kingCentralFronts,
  kingYoung,
  kingDupontEast,
  kingDupontWest,
  kingSouth,
  universityWeberFronts,
  universityCarterFronts,
  kingAllenFronts,
  kingWilliamFronts,
  kingWeber,
  kingUptown,
  kingNorthShops,
  kingBridgeFronts,
  laurelHeights,
  harperLibrary,
  columbiaHall,
  laurelShopping,
  lutherVillage,
  memorialComplex,
  midtownHospital,
  tibbitsCampus,
  marslandCampus,
  kingUniversityFixtures,
  universityKeatsFronts,
  universitySunviewFronts,
  universityHazelFronts,
  universityReginaFronts,
  stJacobsMarket,
  farmersMarketGrounds,
  visitorStation,
  westmountPlace,
];

// A section replaces only the rendered blocks. Keep the original outlines
// for the chart, street compiler and tree clearance.
export function kingFrontage(key, data, group, edges, details, road, path) {
  frederickCorners(key, road);
  if (key === "6_8") centralStop(group, edges, details, road);
  if (key === "7_10") frederickStation(group, edges);
  for (const build of sections) data = build(key, data, group, edges, details, road, path);
  return data;
}
