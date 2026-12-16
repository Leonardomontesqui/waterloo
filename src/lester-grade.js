// CanElevation class 2 sections in centimetres. The street climbs 5.3 m
// from Columbia, crests beside 275 and drops almost 7 m to University.
// Keep distinct gutter, crown and boulevard heights, even on the crest.
export const lesterNorth = -397.53;
export const lesterAxis = (z) => 811.532 + 0.0347 * z;
const northX = [
  786, 788, 790, 792, 793, 794, 796, 799, 802, 803, 804, 805, 806, 808, 812,
  816,
];
const northY = [
  637, 637, 631, 627, 617, 614, 618, 619, 615, 618, 634, 637, 636, 653, 692,
  707.5,
];
export const columbiaLester = northX.map((x, i) => [x, northY[i] / 100]);

// z, rear court, west frontage, west walk, west gutter, crown, east
// gutter, east walk, east frontage, east court and Sunview approach.
// prettier-ignore
const north = [
 [-397.53,604,637, 631,617,619,615,637, 707.5,692,806],
 [-389,619,652, 635,616,621,614,641, 690,653,819],
 [-375,623,655, 641,612,618,615,639, 683,656,821],
 [-362,548,669, 646,619,623,619,643, 670,611,777],
 [-352,616,684, 653,622,627,620,647, 661,606,761],
 [-341,643,670, 655,629,633,627,654, 698,623,766],
 [-328,588,668, 665,636,639,635,659, 705,661,782],
 [-315,629,683, 673,648,655,648,670, 696,671,761],
 [-300,621,715, 691,663,668,661,685, 699,648,782],
 [-281,625,720, 713,678,684,676,702, 699,698,781],
 [-263,683,747, 728,694,699,693,718, 706,695,745],
 [-251.67,748,751, 735,705,710,702,726, 728,718,678],
 [-238,723,767, 750,724,730,720,747, 739,735,724],
 [-221,742,801, 767,745,748,740,767, 767,756,758],
 [-210,744,801, 788,764,768,763,779, 779,795,845],
 [-197,747,833, 815,797,802,798,820, 842,857,910],
 [-188,751,851, 846,821,829,827,830, 838,854,887],
 [-177,760,902, 886,849,856,850,876, 878,883,916],
 [-167,763,931, 910,879,884,877,907, 905,911,924],
 [-154,771,956, 948,921,928,919,949, 969,978,943],
 [-143,864,995, 982,956,961,951,980, 987,993,988],
 [-131,1021,1024, 1014,988,996,989,1010, 1038,1023,1100],
 [-119,1074,1059, 1044,1019,1023,1014,1042, 1066,1048,1175],
 [-109,1079,1097, 1066,1043,1048,1037,1067, 1075,1063,1211],
 [-96,1121,1126, 1091,1070,1075,1068,1093, 1095,1077,1234],
 [-86,1046,1122, 1111,1092,1096,1090,1110, 1113,1089,1260],
 [-78,1047,1154, 1129,1105,1112,1104,1127, 1148,1120,1295],
 [-68,1056,1165, 1146,1129,1132,1126,1159, 1182,1186,1350],
 [-59,1141,1191, 1160,1138,1142,1136,1171, 1173,1203,1350],
 [-53,1141,1186, 1153,1140,1145,1140,1171, 1175,1231,1369],
 [-45,1183,1175, 1163,1145,1152,1144,1169, 1220,1388,1376],
 [-42.18,1181,1176, 1160,1145,1151,1143,1167, 1230,1421,1375],
 [-38.062,1167,1180, 1154,1143,1150,1141,1162, 1205,1411,1373],
 [-35.766,1149,1180, 1156,1138,1146,1140,1161, 1204,1390,1373],
];

// From the Elora service road to 150 University, use the same number
// of stations as the existing University survey further south.
// prettier-ignore
const south = [
 [-35.766,[796,828,1058,1186, 1156,1138,1146,1140,1161,1390]],
 [-27.781,[824,824,1026,1187, 1151,1131,1137,1129,1156,1416]],
 [-21.02,[843,826,1005,1169, 1145,1118,1122,1115,1141,1411]],
 [-13.61,[845,828,992,1104, 1137,1104,1108,1101,1128,1378]],
 [-10.231,[847,826,968,1087, 1126,1095,1100,1091,1117,1353]],
 [1.09,[836,820,923,1096, 1087,1063,1068,1057,1083,1263]],
 [17.621,[808,820,873,1019, 1027,1000,1005,993,1011,1181]],
 [26.02,[785,782,822,998, 994,966,970,953,977,1154]],
 [33.14,[779,782,812,951, 959,931,936,926,945,1081]],
 [39.64,[783,783,794,895, 929,902,907,896,916,1067]],
 [45.38,[782,783,782,824, 906,879,883,870,896,1049]],
 [52.36,[779,780,776,769, 870,842,847,841,873,984]],
 [64.76,[753,759,759,743, 801,780,793,788,813,866]],
 [68.837,[699,711,743,740, 784,766,773,766,792,836]],
 [70.58,[666,676,735,718, 777,760,765,758,784,835]],
 [73.84,[647,632,731,714, 761,740,749,744,766,833]],
 [77.86,[631,620,685,703, 741,723,731,728,748,836]],
 [82.316,[694,718,713,705, 720,702,710,706,729,826]],
 [93.311,[626,638,642,668, 669,652,660,653,672,798]],
 [98.327,[606,598,605,657, 648,633,638,629,651,763]],
 [104.46,[606,598,609,651, 620,601,608,602,623,730]],
 [106.482,[605,598,608,650, 611,595,601,593,615,715]],
 [110.31,[604,607,607,621, 596,575,583,579,597,680]],
 [113.815,[604,606,606,603, 582,564,570,562,580,630]],
 [119.37,[606,604,603,576, 559,544,549,544,555,536]],
];

function profile(z) {
  const c = lesterAxis(z);
  let j = 1;
  while (south[j][0] < z) j++;
  const [n, a] = south[j - 1],
    [s, b] = south[j];
  const f = (z - n) / (s - n);
  return [
    690,
    744,
    762,
    787,
    c - 7.7377,
    c - 4.7377,
    c + 0.2623,
    c + 3.2623,
    c + 7.2623,
    845,
    975,
  ].map((x, i) => [x, i === 10 ? 0 : (a[i] + (b[i] - a[i]) * f) / 100]);
}
function sample(points, x) {
  let i = 1;
  while (i < points.length - 1 && points[i][0] < x) i++;
  const [a, h] = points[i - 1],
    [b, k] = points[i];
  return h + ((x - a) * (k - h)) / (b - a);
}

// Extend the WCRI / Society terrain rows beyond their old zero-height
// boundary. Extra columns at the north end keep Columbia's exact section.
export function lesterHousing({ z, points }, towers) {
  const base = points.slice(0, towers ? -5 : -1);
  const dx = 0.0347 * Math.max(0, z - lesterNorth);
  const xs = [766, ...northX.map((x) => x + dx), 832 + dx, 867 + dx, 975];
  if (z < lesterNorth) {
    const t = Math.max(0, (z + 445) / (lesterNorth + 445));
    const returnEdge = [
      ...columbiaLester.slice(-3),
      [832, 6.92],
      [867, 8.06],
      [975, 0],
    ];
    return {
      z,
      points: base.concat(
        xs.map((x) => {
          const y = x >= 832 ? 0 : sample(points, x);
          return [x, x < 808 ? y : y + t * (sample(returnEdge, x) - y)];
        }),
      ),
    };
  }
  if (z >= -38.062) {
    const edge = profile(Math.max(z, -35.766));
    // Retain Phillip Square's entire building court through x787.
    edge[3] = base.at(-1);
    // Match the columns on either side of the WCRI survey seam. Joining
    // x748 directly to x787 cut a metre-deep trough through the paved
    // court of 265 Lester. Resample the straight 762–787 bank and keep
    // the surveyed elevations, gutters and total column count unchanged.
    base.splice(-1, 0, [763, sample(base, 763)]);
    const extra = [
      793,
      796,
      798,
      800,
      802,
      ...edge.slice(4, 9).map(([x]) => x),
      823,
      825,
      830,
      835,
      840,
      845,
      870,
      910,
      975,
    ];
    return { z, points: base.concat(extra.map((x) => [x, sample(edge, x)])) };
  }
  let i = 1;
  while (north[i][0] < z) i++;
  const n = north[i - 1],
    s = north[i];
  const [, rear, west, wg, wl, c, el, eg, east, yard, outer] = n.map(
    (h, k) => h + ((s[k] - h) * (z - n[0])) / (s[0] - n[0]),
  );
  const ys = [rear, west, wg, wl, c, el, eg, east, yard, outer, 0];
  const breakline = [
    766,
    786 + dx,
    790 + dx,
    793 + dx,
    798 + dx,
    801 + dx,
    805 + dx,
    816 + dx,
    832 + dx,
    867 + dx,
    975,
  ].map((x, k) => [x, ys[k] / 100]);
  if (z === lesterNorth) breakline.splice(1, 7, ...columbiaLester);
  return { z, points: base.concat(xs.map((x) => [x, sample(breakline, x)])) };
}

// Force both grids to interpolate the same surface on the southern tie.
export function lesterLot(z, west, xs) {
  const section = [west, ...profile(z)];
  return xs.map((x) => [x, sample(section, x)]);
}

export function lesterApproach(row, housingGrade) {
  const { z, points } = row;
  if (z >= 82.316 && z <= 119.37) points.splice(-11, 11, ...profile(z));
  if (z <= 82.316)
    for (const point of points) {
      if (point[0] > 603) point[1] = housingGrade(point[0], z) ?? point[1];
    }
  return row;
}

// The survey stops east of Lester. Match the two different return banks
// there before carrying the generated north-south road over the join.
// Preserve the measured yards and the entire first and last cross section.
export function sunviewBank(rows) {
  const north = rows.find((row) => row.z === -80.03);
  const south = rows.find((row) => row.z === -13.61);
  const start = north.points.at(-2)[1],
    end = sample(south.points, 879);
  return rows.map(({ z, points }) => {
    const lower = z >= -38.062;
    const yard = lower ? [846, sample(points, 846)] : points.at(-3);
    const x = lower ? 879 : points.at(-2)[0];
    const y =
      z > north.z && z < south.z
        ? start + (end - start) * ((z - north.z) / (south.z - north.z))
        : sample(points, x);
    const axis = 919.3 + (z - 3.4) * (z < 3.4 ? 2.9 / 190.5 : 4.2 / 174);
    const ease = Math.min(1, (z - rows[0].z) / 44, (rows.at(-1).z - z) / 44);
    const slope = (y / (975 - x)) * (1 - ease) + 0.014 * ease;
    const centre = (y * (975 - axis)) / (975 - x);
    const shoulder = (d) => [axis + d, centre - slope * d];
    return {
      z,
      points: [
        ...points.slice(0, -3),
        yard,
        [x, y],
        shoulder(-6.35),
        shoulder(6.35),
        points.at(-1),
      ],
    };
  });
}
