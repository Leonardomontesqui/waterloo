import { profilePhillip } from "./phillip-profile.js";
import { stationBasin } from "./station-pond.js";
import { joinPhillip, columbiaEnd, columbiaNorth } from "./columbia-ties.js";
import { columbiaWestGrade, columbiaStart } from "./columbia-west-grade.js";
import { lesterApproach } from "./lester-grade.js";
import { marketSurvey } from "./market-grade.js";
import { bridgeportGrade } from "./bridgeport-floor.js";
import { phillipSection } from "./phillip-grade.js";
import { housingGrade, housingEnd } from "./phillip-courts.js";
import { alleyGrade, engineeringDatum, plazaDatum } from "./plaza-grade.js";
export { engineeringDatum, plazaDatum };
import { laneCut } from "./service-grade.js";
import { northfieldGrade } from "./northfield-floor.js";
import { northlandGrade } from "./northland-floor.js";
import { universityRise } from "./university-rail.js";
import { extendUniversity, surveyLimit, universityEdge, universityOutside } from "./university-grade.js";
// Cross sections from NRCan's one metre model. Relative to the main hall
// at Davis. At the platform the returns include canopy, rails, and fencing.
// Keep the running lines on one track bed, then drop into the swale.
// The last rows at the north and south tie into the unsurveyed ground.
export const shopDatum = 1.094;
export const stationDatum = 1.872;
export const ringSteps = {
  toe: 311.986,
  crest: 315.264,
  low: 0.392,
  high: 1.803,
  north: -34.882,
  south: -28.348,
  treads: 8,
};
const E = engineeringDatum,
  S = stationDatum,
  A = shopDatum,
  P = plazaDatum;
const west = 266.62,
  east = 832,
  north = columbiaNorth,
  south = 227.54;
// Tutte Way rises from the accessible landing west of Ring Road.
// Carry that grade past the western edge of the main survey grid.
export const tutteWest = 244.918;
export const eastCut = [
  [west, north],
  [east, north],
  [east, south],
  [west, south],
  // The west edge of the G2N labs projects beyond the east terrain grid.
  // Keep the flat lawn below the survey out of the lower floor as well.
  [west, 7.83],
  [262.059, 7.83],
  [262.059, 3.481],
  [252.186, 3.481],
  [252.186, laneCut[3][1]],
  laneCut[3],
  laneCut[0],
  [west, laneCut[0][1]],
  [west, -153.76],
  [tutteWest, -161.08],
  [tutteWest, -201.37],
  [west, -211.84],
];

// The parking lane between the old plaza and the uphill return at Kismet.
// x stations are more closely spaced at the turn, where the slope changes
// direction. The flat aprons and the stairs have their own walk surface.
// prettier-ignore
const parkingSections=new Map([
 [68.837,[3.94,4.012,4.078,4.104,4.387,4.746,4.892,5.024,5.062,5.156,5.223]],
 [70.58,[3.884,3.95,4.015,4.05,4.42,4.758,4.883,5.047,5.067,5.21,5.29]],
 [73.84,[3.845,4.017,4.105,4.168,4.29,4.592,4.996,5.278,5.44,5.329,5.387]],
 [77.86,[3.891,4.101,4.292,4.329,4.38,4.584,5.338,5.438,5.535,5.493,5.512]],
 [82.316,[4.106,4.129,4.273,4.308,4.315,4.308,5.127,5.432,5.511,5.498,5.473]],
 [93.311,[3.63,4.107,4.237,4.24,4.277,4.304,5.038,5.421,5.474,5.459,5.38]],
 [98.327,[3.39,4.204,4.239,4.244,4.285,4.304,5.017,5.386,5.481,5.464,5.387]],
 [104.46,[3.597,4.248,4.227,4.246,4.298,4.301,4.347,4.865,5.234,5.458,5.445]],
 [106.482,[4.22,4.249,4.174,4.196,4.268,4.293,4.311,4.839,5.177,5.46,5.454]],
 [110.31,[4.172,4.243,4.063,4.096,4.182,4.263,4.319,4.622,4.842,5.247,5.415]],
 [113.815,[4.204,4.175,4.044,4.054,4.173,4.189,4.302,4.633,4.789,5.128,5.364]],
 [119.37,[3.926,3.907,3.868,4.139,4.182,4.254,4.318,4.596,4.87,5.066,5.291]],
]);
const xStops = [
  478.974, 481.29, 491.414, 520.975, 536.491, 546.09, 560.072, 568.097, 572.687,
  578.318, 584.921,
];
function marketPoints(z, start, edge) {
  const samples = parkingSections.get(z);
  // Bring the parking aisle samples into line with the south survey.
  // Otherwise the low return at the catch basin projects diagonally across
  // the stalls, through the light base and up the ramp at Aunty’s.
  let stops = xStops;
  if (z === 119.37)
    stops = [481.29, 491.414, 512, 535, 544, 552, ...xStops.slice(6)];
  // Hold the bottom of the five steps down at the west tree island.
  if (z >= 93.311 && z <= 104.46)
    stops = [474.025, 478.974, ...xStops.slice(2)];
  return stops.map((x, i) => {
    if (samples) return [x, samples[i]];
    const k = (i + 1) / (xStops.length + 1);
    const t = z === 64.76 ? (x - 469.04) / (edge[0] - 469.04) : k;
    return [
      start[0] + (edge[0] - start[0]) * t,
      start[1] + (edge[1] - start[1]) * t,
    ];
  });
}

// Left bank, ballast shoulders, drain, east terrace. Each row has the
// same topology. Along Ring Road the first four stations now follow the
// gutter, crown, opposite gutter and bank. At the service junction the
// retaining line takes the first station and the road meets its kerb cuts.
// The fifth station picks up the west shoulder of the paved Laurel Trail.
// Keep the broad flat strip below E3 before the rise to the Plaza tracks.
function row(z, approach, bed, bank, edge, lot, market) {
  const last = bank.at(-1);
  const [left, right, h] = bed;
  const aisle = market ?? [
    last[0] * 0.25 + edge[0] * 0.75,
    last[1] * 0.25 + edge[1] * 0.75,
  ];
  const points = [
    [z >= -201.37 && z <= -161.08 ? tutteWest : west, 0],
    ...approach,
    [left, h],
    [right, h],
    ...bank,
    lot ?? [(last[0] + edge[0]) / 2, (last[1] + edge[1]) / 2],
    aisle,
    ...marketPoints(z, aisle, edge),
    [edge[0], edge[1]],
    [east, 0],
  ];
  return z < 130.11 ? marketSurvey(phillipSection(points, z)) : { z, points };
}
// prettier-ignore
export const transects = extendUniversity([
 row(north,[[272,0],[278,0],[286,0],[293,0]],[301,319,0],[[324,0],[331,0],[343,0],[391,0],[425,0]],[624,0]),
 // The EC2 and EC4 lots sit above the terminal. Fit their high points
 // and aisle gutters to the ground returns. The old terrain drops to
 // zero through this area, causing a full-storey dip under East Campus.
 row(-430,[[272,0],[278,0],[286,0],[293,0]],[301,319,0],[[324,0],[331,0],[343,0],[391,0],[425,0]],[624,0]),
 row(-397.53,[[272,0],[278,0],[286,0],[293,0]],[301,319,0],[[324,0],[331,0],[343,0],[391,0],[425,0]],[624,0]),
 // EC5 north door and parking aisle. Tie the LiDAR return here into
 // the existing EC1 crest at 515.85 without moving its other stations.
 row(-365,[[271.5,.06],[278.7,.21],[285.5,.36],[292,.49]],[297.6,314.8,.55],[[319.8,.43],[330.5,.46],[345.6,1.10],[380.7,1.21],[439,3.16]],[618,1.94],[515.85,3.98],[566.925,3.66]),
 row(-328.14,[[271,.12],[279,.42],[284,.73],[291,1.01]],[294,310,1.178],[[315,.92],[321,.98],[328,2.351],[369,2.59],[399,2.76]],[614,4.139],[427,3.31],[460,3.78]),
 row(-288.51,[[271,.26],[279,.88],[286,1.21],[291,1.33]],[292.9,307.3,1.696],[[312,.76],[317,.721],[326,2.216],[369,2.073],[399,2.556]],[627,4.081],[427,2.62],[460,3.364]),
 row(-251.67,[[271,.38],[280,1.02],[288,1.85],[291,1.38]],[293.4,307.1,1.834],[[312,.635],[317,.559],[326,2.129],[369,2.444],[399,2.136]],[611,3.89],[427,2.49],[460,3.218]),
 row(-211.84,[[271.63,.981],[277.43,1.291],[282.17,1.286],[286.792,1.62]],[289.093,311.7,S],[[316,.722],[319,1.26],[324,2.16],[369,2.013],[399,2.281]],[622,2.623],[427,2.28],[460,2.514]),
 row(-201.37,[[273.51,.964],[277.19,1.309],[281.41,1.261],[285.29,1.437]],[289.754,312.8,S],[[315,1.188],[318,1.61],[322,S],[342,S],[422,S]],[622,2.101]),
 row(-191.81,[[273.44,.991],[276.976,1.217],[281.27,1.166],[284.47,1.401]],[291.374,315.7,S],[[318,S],[321,S],[328,S],[349,S],[422,S]],[622,E]),
 row(-178.14,[[273.48,.961],[278.11,1.134],[282.49,1.127],[288.52,1.331]],[297.3,317.1,S],[[321,S],[324,S],[341,S],[349,S],[422,S]],[622,E]),
 // The foot of the bus platform stays level until the head of the
 // pond. Without this shoulder, the sidewalk drops into the swale.
 row(-170.071,[[272.95,.943],[278.941,1.099],[283.412,1.071],[288.831,1.478]],[294.816,317.64,S],[[321,S],[325,S],[342,S],[349,S],[422,S]],[622,E]),
 row(-166.27,[[272.7,.911],[279.33,1.086],[283.74,1.046],[288.9,1.548]],[293.782,317.8,S],[[321,.736],[325,.528],[342,.51],[349,S],[422,S]],[622,E]),
 // The gravel shelves stay inside the surveyed waterline. A low sill
 // across the south end divides the pond from the deeper dry swale.
 row(-161.08,[[273.23,.872],[279.87,1.069],[284.46,1.028],[288.921,1.435]],[294.034,317.86,S],[[321,-.143],[325.31,-1.119],[338.46,-1.182],[349,2.046],[415,E]],[622,E]),
 row(-153.76,[[273.98,.799],[280.631,1.018],[285.24,.967],[289.452,1.268]],[294.724,318.51,S],[[322,-.581],[326.83,-1.156],[340.51,-1.172],[350.5,E],[369,1.898]],[622,E],[392,2.278],[412,1.935]),
 row(-140.32,[[275.43,.721],[282.024,.908],[286.79,.878],[291.307,1.282]],[295.632,320.65,S],[[323,-.644],[328.01,-1.187],[341.01,-1.167],[350.92,E],[369,2.216]],[622,E],[392,2.319],[412,2.109]),
 row(-122.61,[[277.24,.562],[283.837,.802],[288.953,.772],[293.407,1.289]],[297.246,323.38,S],[[325,-.137],[330,-1.161],[340.05,-1.073],[351.06,E],[369,1.938]],[622,E],[392,2.151],[412,1.862]),
 row(-109.47,[[279.324,.475],[285.995,.711],[291.27,.747],[295.251,1.212]],[299.097,325.23,S],[[328,-.379],[331.01,-.782],[336.18,-.804],[351.09,E],[369,1.991]],[622,E],[392,2.17],[412,2.031]),
 row(-99.27,[[281.085,.499],[287.744,.672],[292.995,.661],[296.791,1.119]],[301.131,326.69,S],[[329,-.196],[333.01,-1.85],[336.67,-1.836],[351.2,E],[438,E]],[622,E]),
 row(-80.03,[[284.49,.542],[291.06,.627],[296.367,.546],[300.405,1.022]],[304.689,329.39,S],[[332,-.299],[335.96,-1.817],[339.66,-1.848],[351.4,E],[438,E]],[622,E]),
 row(-73.44,[[285.693,.497],[292.341,.594],[297.586,.499],[301.541,.921]],[306.367,330.52,S],[[333,-.18],[337.12,-1.328],[340.367,-1.312],[352.27,E],[438,E]],[622,E]),
 row(-57.75,[[289.064,.413],[295.88,.537],[301.045,.436],[305.396,.919]],[310.183,332.83,1.784],[[335,-.03],[338.89,-.613],[342,-.55],[354.03,E],[438,E]],[622,E]),
 row(-42.18,[[292.809,.333],[299.479,.391],[304.582,.339],[309.044,.962]],[314.093,335.44,1.753],[[337,.966],[340.81,1.178],[347.382,E],[352.31,E],[438,E]],[622,E]),
 row(-38.062,[[293.001,0],[300.52,.311],[305.628,.312],[311.986,.392]],[315.264,337.23,1.803],[[340,1.358],[343,1.765],[347.1,E],[352,E],[438,E]],[622,E]),
 row(-35.766,[[293.001,0],[301.115,.264],[306.13,.258],[311.986,.392]],[315.264,337.62,1.803],[[340,1.891],[344,2.011],[346.97,E],[351.6,E],[438,E]],[622,E]),
 row(-27.781,[[293.001,0],[303.138,.258],[306.13,.258],[311.986,.392]],[315.264,338.97,1.803],[[341,1.886],[345,2.034],[346.97,E],[351.6,E],[438,E]],[622,E]),
 row(-21.02,[[293.001,0],[305.026,.264],[309.21,.265],[313.19,.412]],[318.164,340.03,1.781],[[342.68,1.393],[344.88,1.941],[347.82,E],[354,E],[438,E]],[622,E]),
 row(-13.61,[[293.001,0],[303.556,.233],[311.244,.282],[315,.536]],[319.706,340.75,1.774],[[343,1.06],[345,1.902],[347.83,E],[354,E],[438,E]],[622,E]),
 row(-10.231,[[293.001,0],[304.9,.261],[312.46,.301],[316,.565]],[320.06,341.34,1.768],[[344,1.165],[346,1.893],[349.14,E],[354,E],[438,E]],[622,E]),
 row(1.09,[[276,.29],[293,.498],[307,.621],[318.694,1.028]],[322.26,343.87,1.748],[[345,1.015],[347,1.521],[350.57,E],[356,E],[438,E]],[622,E]),
 row(17.621,[[276,.386],[293,.806],[303,A],[323.94,A]],[330.747,348.6,1.736],[[350.52,1.121],[352.74,1.566],[355.71,E],[359,E],[438,E]],[622,E]),
 row(26.02,[[276,.411],[294,.853],[302,A],[332.77,A]],[336.6,351.03,1.717],[[353.66,1.285],[355.73,1.856],[357,E],[386.41,E],[560,E]],[622,E]),
 row(33.14,[[276,.432],[294,.89],[302,A],[333.21,A]],[339.11,354.54,1.727],[[356.5,1.943],[359,E],[373,E],[386.41,E],[560,E]],[622,E]),
 row(39.64,[[276,.438],[293,.932],[302,A],[333.093,A]],[339.15,355.29,1.727],[[357.01,1.97],[359,E],[366,2.317],[386.41,P],[560,P]],[643,P]),
 // At the pavilion the restaurant sits on a concrete plinth. The alley stays
 // below the patio and the asphalt falls towards Sweet Dreams.
 row(45.38,[[277,.455],[293,.961],[301,A],[333.923,A]],[340.31,357.43,1.629],[[359.16,1.45],[361.611,2.18],[380.68,2.69],[405.36,3.201],[419.78,P]],[643,P]),
 row(52.36,[[278,.467],[294,.982],[301,A],[338.22,A]],[343.8,360.08,1.543],[[361.74,.897],[365.03,2.059],[383.36,2.795],[412.41,3.199],[419.78,P]],[643,P]),
 row(64.76,[[279,.388],[298,.799],[309,A],[340.44,A]],[348.91,364.84,1.372],[[366.8,.668],[370.51,1.99],[383.888,2.81],[415.1,3.068],[419.78,P]],[643,P],[444.147,P],[469.04,P]),
 row(68.837,[[279,.306],[297,.641],[311,1.015],[339.8,1.087]],[350.827,366.53,1.316],[[368.56,.593],[372.35,1.89],[387.03,2.798],[415.62,2.863],[419.78,P]],[643,P],[444.147,P],[469.04,P]),
 row(70.58,[[279,.266],[296,.57],[311,.936],[339.5,1.085]],[351.652,367.25,1.301],[[369.23,.572],[373.18,1.85],[388.4,2.827],[415.995,2.753],[419.78,3.191]],[643,P],[439.663,3.378],[467.52,P]),
 row(73.84,[[279,.192],[295,.469],[312,.832],[338.44,1.08]],[353.37,369.04,1.243],[[370.72,.512],[374.82,1.79],[388.916,2.762],[413.78,2.636],[419.78,2.841]],[643,P],[449.373,3.235],[469.521,P]),
 // West retail walk. There is a 650 mm rise at the paired cross gables.
 // The road still falls away from the curb on either side of this change.
 row(77.86,[[278,.131],[294,.321],[314,.726],[337.3,1.065]],[355.08,370.31,1.202],[[372.3,.432],[376.4,1.727],[388.783,2.612],[409.97,2.529],[418.828,2.581]],[643,P],[445.645,3.089],[469.872,P]),
 row(82.316,[[279,.094],[294,.26],[316,.557],[338.5,.96]],[357.111,372.29,1.145],[[374.41,.404],[378.48,1.738],[389.836,2.491],[411.706,2.506],[421.38,2.489]],[643,P],[448.744,3.014],[470.61,P]),
 row(93.311,[[281,.014],[295,.036],[322,.181],[341,.698]],[362.12,377.2,1.004],[[379.68,.306],[383.81,1.697],[392.6,2.512],[416.443,2.51],[425.118,2.369]],[643,P],[447.29,2.71],[471.218,P]),
 row(98.327,[[282,.01],[297,.025],[322,.144],[341,.492]],[364.46,379.61,.948],[[381.93,.221],[386.191,1.66],[394.88,2.221],[418.806,2.513],[431.18,2.304]],[643,P],[448.25,2.677],[471.122,P]),
 row(104.46,[[284,.007],[300,.011],[323,.058],[341,.26]],[365.51,382.56,.881],[[384.69,.168],[389.01,1.594],[397.66,2.338],[421.344,2.481],[429.917,2.331]],[643,P],[451.583,2.661],[470.437,P]),
 row(106.482,[[285,0],[300,.008],[323,.042],[341,.13]],[365.736,383.6,.852],[[385.53,.113],[390.017,1.574],[398.53,2.217],[422.301,2.419],[432.04,2.32]],[643,P],[455.583,2.751],[471.39,P]),
 row(110.31,[[286,0],[302,0],[324,0],[341,0]],[365.821,385.38,.817],[[387.31,.062],[391.88,1.556],[400.201,2.109],[423.857,2.16],[433.016,2.271]],[643,P],[458.103,2.823],[471.385,P]),
 row(113.815,[[286,0],[305,0],[327,0],[345,0]],[366.37,387.12,.779],[[388.931,.088],[393.522,1.512],[401.86,1.923],[425.731,1.956],[434.821,2.193]],[643,P],[459.221,2.831],[472.296,P]),
 row(119.37,[[286,0],[306,0],[330,0],[352,0]],[368.593,389.77,.711],[[391.48,.111],[395.96,1.47],[404.266,1.925],[428.157,1.905],[437.481,2.186]],[643,P],[461.43,2.809],[477.983,3.859]),
 row(130.11,[[287,0],[311,0],[345,0],[366,0]],[373.097,394.85,.587],[[396.38,.196],[400.88,1.411],[409.634,1.89],[432.806,1.878],[442.09,2.085]],[643,P],[467.214,2.75],[480.6,P]),
 row(147.624,[[287,0],[311,0],[345,0],[369,0]],[381.091,403.471,.381],[[405.312,.004],[409.89,1.056],[417.1,1.73],[440.934,1.847],[449.858,1.89]],[643,P],[471.16,2.602],[493.771,P]),
 row(154.092,[[287,0],[311,0],[345,0],[370,0]],[384.767,406.679,.311],[[408.741,-.077],[413.109,.941],[419.92,1.423],[443.144,1.866],[452.315,1.89]],[643,2.977],[472.475,2.521],[496.318,3.08]),
 row(160.38,[[287,0],[311,0],[345,0],[370,0]],[387.891,409.77,.243],[[412.03,-.157],[416.33,.823],[422.97,1.152],[446.173,1.866],[455.777,1.893]],[643,2.613],[472.996,2.336],[498.786,2.884]),
 row(167.4,[[289,0],[312,0],[346,0],[370,0]],[391.038,413.119,.164],[[415.875,.181],[419.844,.426],[429.583,1.069],[450.837,1.807],[459.126,1.876]],[643,2.175],[478.26,2.124],[499.917,2.408]),
 // The access path fills the low point in the swale at the south
 // crossing. Leave the cut beyond the path open to the storm ditch.
 row(173.496,[[292,0],[314,0],[346,0],[371,0]],[393.583,416.91,.086],[[419.321,.157],[423.154,.283],[434.125,.864],[459.51,2.087],[480.511,2.019]],[643,2.063]),
 row(178.73,[[294,0],[315,0],[346,0],[372,0]],[396.197,418.25,.029],[[421.63,-.305],[426.14,.46],[439,.83],[466,2.18],[501,2.135]],[643,1.915]),
 row(205.66,[[301,0],[323,0],[355,0],[379,0]],[409.38,431.85,0],[[434.31,-.14],[438,.04],[458,.22],[486,0],[514,0]],[643,0]),
 row(211.843,[[301,0],[323,0],[355,0],[379,0]],[412.05,435.1,0],[[437.81,0],[443,.017],[462,.096],[492,0],[524,0]],[643,0]),
 row(south,[[301,0],[320,0],[360,0],[392,0]],[423,442,0],[[445,0],[451,0],[478,0],[505,0],[536,0]],[643,0]),
]).map(row => joinPhillip(lesterApproach(row, housingGrade))).map(profilePhillip);

export const stationPond = stationBasin(transects);

function band(z) {
  let low = 0,
    high = transects.length - 1;
  while (low + 1 < high) {
    const i = (low + high) >> 1;
    if (z < transects[i].z) high = i;
    else low = i;
  }
  return low;
}

export function eastGrade(x, z) {
  if (x > 1880 && z > 1000) return bridgeportGrade(x, z);
  if (z < -2970 && z > -3120 && x > 2210 && x < 2370) return northlandGrade(x, z);
  if (z < -2680 && x > 2270) return northfieldGrade(x, z);
  if (x < tutteWest || x > surveyLimit(z) || z < north || z > universityEdge[1]) return;
  if (z <= columbiaEnd && x >= columbiaStart) return columbiaWestGrade(x,z);
  if (universityOutside(x,z)) return;
  if (x < west && (z < -211.84 || z > -153.76)) return;
  if (z > laneCut[0][1] && z < laneCut[3][1] && x < laneCut[1][0]) return;
  if (x >= 604 && z <= housingEnd) {
    const ground = housingGrade(x, z);
    if (ground !== undefined) return ground;
  }
  if (x >= 321 && x <= 351.09 && z >= -166.27 && z <= -109.47) {
    const bank = stationPond.grade(x, z);
    if (bank !== undefined) return bank;
  }
  const plaza = alleyGrade(x, z);
  if (plaza !== undefined) return plaza;
  const i = band(z);
  const { z: n, points: a } = transects[i],
    { z: s, points: b } = transects[i + 1];
  const f = (z - n) / (s - n);
  const mix = (k) => a[k][0] + f * (b[k][0] - a[k][0]);
  if (x < mix(0)) return;
  let j = 0;
  while (j < a.length - 2 && x > mix(j + 1)) j++;
  // Every panel is split from the north-west to the south-east corner.
  const diag = a[j][0] + f * (b[j + 1][0] - a[j][0]);
  const r = x > diag ? a : b;
  const slope = (r[j + 1][1] - r[j][1]) / (r[j + 1][0] - r[j][0]);
  return a[j][1] * (1 - f) + b[j + 1][1] * f + (x - diag) * slope;
}

// [centre x, centre z, yaw, width along the tracks, span across them].
// The south ramp crosses only the west line. William Tutte Way carries
// two pedestrian/cycle walks and the bus lane in a single paved table.
export const plazaCrossing = [347.42, 36.37, 0.185, 4.76, 15.32];
export const e5Crossing = [330.38, -31.79, 0.016, 6.414, 15.32];
export const rampCrossing = [317.889, -78.744, 0.1478, 3.38, 5.876];
export const tutteCrossing = [307.93, -179.34, 0.0248, 14.996, 19.44];
export const crossings = [
  tutteCrossing,
  rampCrossing,
  e5Crossing,
  plazaCrossing,
];
export const bevel = 0.444;
export function crossingRise(x, z) {
  if (z > 165) return universityRise(x,z);
  if (x < 297 || x > 357 || z < -188 || z > 42) return 0;
  for (const [cx, cz, a, width, span] of crossings) {
    if (Math.abs(z - cz) > width / 2 + 2) continue;
    const u = (x - cx) * Math.cos(a) - (z - cz) * Math.sin(a),
      v = (x - cx) * Math.sin(a) + (z - cz) * Math.cos(a);
    const reach = Math.min(span / 2 - Math.abs(u), width / 2 - Math.abs(v));
    if (reach > 0) return Math.min(1, reach / bevel) * 0.132;
  }
  return 0;
}
