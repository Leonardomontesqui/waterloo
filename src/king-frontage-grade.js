import { universityReginaLot } from "./university-regina-fronts-site.js";
import { universitySunviewLevel } from "./university-sunview-fronts-grade.js";
import { kingDupontWestLevel } from "./king-dupont-west-grade.js";
import { kingBridgeLot } from "./king-bridge-fronts-lots.js";
import { kingAllenLevel, kingAllenLot } from "./king-allen-fronts-grade.js";
import { kingYoungLevel } from "./king-young-grade.js";
import { kingCentralLevel } from "./king-central-fronts-grade.js";
import { kingHickoryLevel, kingHickoryLot } from "./king-hickory-fronts-grade.js";
import { marslandCampusLot } from "./marsland-campus-city.js";
import { tibbitsLevel } from "./tibbits-campus-grade.js";
import { tibbitsLot } from "./tibbits-city.js";
import { rtStationLevel } from "./rt-station-site.js";
import { tobyJenkinsLot } from "./toby-jenkins-city.js";
import { openTextParkingLevel } from "./open-text-parking-grade.js";
import { hagey300Lot } from "./hagey-300-city.js";
import { rtCommunityLot } from "./rt-community-city.js";
import { coraLot } from "./cora-city.js";
import { wesGrahamLot } from "./wes-graham-city.js";
import { columbiaHallLot } from "./columbia-hall-city.js";
import { harperSkateLevel } from "./harper-skate-grade.js";
import { harperLot } from "./harper-site.js";
import { evolv1Level } from "./evolv1-walks.js";
import { farmersMarketLevel } from "./farmers-market-seats.js";
import { frederickLevel } from "./frederick-floor.js";
import { centralLevel } from "./grt-central-floor.js";
import { kciLevel, kciLot } from "./kci-grade.js";
import { kingNorthPavement } from "./king-north-lots.js";
import { kingStudentLevel } from "./king-student-grade.js";
import { kingUptownLevel } from "./king-uptown-grade.js";
import { kingWeberLevel, weberPavement } from "./king-weber-grade.js";
import { laurelHeightsLot } from "./laurel-heights-parking.js";
import { laurelShoppingLot } from "./laurel-shopping-city.js";
import { midtownHospitalLot } from "./midtown-hospital-city.js";

export function kingFrontageLevel(x, z, height) {
  if (z > 143 && z < 164 && x > 2232 && x < 2292) return tibbitsLevel(x, z);
  if (z > -963 && z < -855 && x > -284 && x < -194) return openTextParkingLevel(x, z, height);
  if (z < -4286) return farmersMarketLevel(x, z);
  if (z > 4100) return frederickLevel(x, z);
  if (z > -1100 && z < -1075 && x > 374 && x < 405) return rtStationLevel(x, z);
  if (z > -1096 && z < -1010 && x > 230 && x < 359) return evolv1Level(x, z);
  return kingAllenLevel(x, z) ?? harperSkateLevel(x, z) ?? centralLevel(x, z) ?? kciLevel(x, z) ??
    kingHickoryLevel(x, z) ?? kingStudentLevel(x, z, height) ??
    kingCentralLevel(x, z) ?? kingWeberLevel(x, z) ?? kingYoungLevel(x, z) ??
    kingDupontWestLevel(x, z) ?? universitySunviewLevel(x, z) ?? kingUptownLevel(x, z, height);
}

export function kingFrontageLot(x, z) {
  if (kingBridgeLot(x, z) || universityReginaLot(x, z)) return true;
  if (kingAllenLot(x, z) || kciLot(x, z) || wesGrahamLot(x, z) || coraLot(x, z)) return true;
  if (rtCommunityLot(x, z) || hagey300Lot(x, z) || tobyJenkinsLot(x, z)) return true;
  if (harperLot(x, z) || columbiaHallLot(x, z)) return true;
  if (laurelHeightsLot(x, z) || laurelShoppingLot(x, z)) return true;
  if (midtownHospitalLot(x, z) || tibbitsLot(x, z) || marslandCampusLot(x, z)) return true;
  if (z > 4100) return frederickLevel(x, z) !== undefined;
  if (x > -7 && x < 2 && z > 1199 && z < 1205) return true;
  return centralLevel(x, z) !== undefined || weberPavement(x, z) ||
    kingHickoryLot(x, z) || kingNorthPavement(x, z);
}
