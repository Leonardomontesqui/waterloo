import { research } from "./ion-research.js";
import { conestogaDoors, conestogaSlab } from "./conestoga-floor.js";
import { iconEntries } from "./icon-floor.js";
import { scooterGrid } from "./vehicle-grid.js";
import { cityScooters } from "./city-population.js";
import { osmows } from "./osmows.js";
import { bhimas } from "./bhimas-warung.js";
import { woods } from "./alvin-woods.js";
import { services } from "./student-services.js";
import { macdonald } from "./macdonald-house.js";
import { theatre } from "./theatre-auditorium.js";
import { mortys } from "./mortys-pub.js";
import { quad } from "./laurier-quad.js";
import { dining } from "./laurier-dining.js";
import { marketPlace } from "./bridgeport-floor.js";
import { schlegel } from "./schlegel-building.js";
import { peters } from "./peters-building.js";
import { king192 } from "./king-192.js";
import { alumni } from "./alumni-field.js";
import { bricker } from "./bricker-academic.js";
import { science } from "./laurier-science.js";
import { king248, king248Doors } from "./king-248.js";
import { king247, king247Doors } from "./king-247.js";
import { king232 } from "./king-232.js";
import { phils } from "./phils.js";
import { fncc } from "./fred-nichols.js";
import { wll } from "./laurier-library.js";
import { ksr } from "./king-residence.js";
import { music } from "./music-building.js";
import { athletic } from "./athletic-complex.js";
import { laz } from "./laurier.js";
import { courtArrivals } from "./uwp-court-floor.js";
import { towerFrame, towerFloor, towerDoors } from "./uwp-floor.js";
import { revFrame } from "./village-floor.js";
import { cigi } from "./cigi-floor.js";
import { depotPlace } from "./northfield-floor.js";
import { northfield as northfieldStop } from "./ion-north-route.js";
import { allen } from "./ion-allen-route.js";
import { hospital } from "./hospital-platform.js";
import { square, willis } from "./ion-uptown.js";
import { entrance as cifEntrance } from "./cif-floor.js";
import { optEntrance } from "./opt-floor.js";
import { gallery, galleryDoors, galleryY } from "./clay-glass-floor.js";
import { museumDoors } from "./brh-floor.js";
import { farmhouse } from "./brh-site.js";
import { ec4Frame, ec4Levels } from "./ec4-frame.js";
import { millar, millarDoors, millarFloor } from "./cmh-floor.js";
import { lakeFrame } from "./clv-centre.js";
import { cgr, resurrection, ren, stj, utd, hs } from "./college-halls.js";
import { serviceNames } from "./campus-services-plan.js";
import { echPoint, echFrame } from "./ech-frame.js";
import { ec1Point, ec1Frame } from "./ec1-frame.js";
import { nrbFrame } from "./nrb-frame.js";
import { cornerFront } from "./corner-floor.js";
import { marketFront } from "./market-floor.js";
import { courtRegisters } from "./court-floor.js";
import { couttsDoors, couttsPoint, couttsFloors } from "./coutts-floor.js";
import { strip } from "./west-plaza-floor.js";
import { shopFront } from "./plaza-floor.js";
import { e6Doors, e6Point, e6Levels } from "./woodbridge-floor.js";
import { towerY } from "./skywalk-floor.js";
import { station, rotation, levels } from "./engineering-floor.js";
import { ground as libraryDeck } from "./library-floor.js";
import { union, mainLevel, flex, studentDoors } from "./student-floor.js";
import { courtPoint, pacFrame } from "./pac.js";
import { fed, fedDoors } from "./federation-floor.js";
import { bookDoor, churchDoors, coffeeDoor, hallFrame, king, parkadeDoor, pizzaDoors, seedDoor } from "./king-floor.js";
import { parkPoint, parkSin, parkCos } from "./ion-park.js";
import { outlets, storefronts } from "./directory.js";
import { hallmanCourt, hFrame } from "./hallman-floor.js";
import { matthewsOpenings } from "./matthews-floor.js";
import { columbia } from "./health-levels.js";
import { biologyDoors } from "./biology-two-floor.js";
// Coordinates in metres in the rotated campus frame. Fronts face local +Z at angle 0.
const lazeez = shopFront("LZ");
const eby = towerDoors.find((d) => d.name === "Eby Hall");
const beck = towerDoors.find((d) => d.name === "Beck Hall");
const pac = studentDoors.find((door) => door.name === "PAC");
const bioNorth = biologyDoors.find((door) => door.name === "118");
const mall = conestogaDoors[0];
const movies = conestogaDoors[6];
const cityMuseum = conestogaDoors[7];
export const places = [
  ["DC", "Davis Centre", 237.4, -108.95, Math.PI / 2, "Davis Centre Library"],
  ["MC", "Mathematics & Computer", 63.45, -58.46, 0, "MC third floor"],
  ["C2", "Chemistry 2", 144.617, -86.731, Math.PI, "Chemistry 2"],
  ["GSC", serviceNames.GSC, 226.72, -196.935, Math.PI / 2],
  ["CSB", serviceNames.CSB, 180.134, -259.57, 0],
  ["COM", serviceNames.COM, 264.95, -274.31, Math.PI / 2],
  ["ERC", "Energy Research Centre", 88.2617, -258.8137, 0, "ERC · South entrance"],
  ["M3", "Mathematics 3", 90.715, -198.388, 0, "Bruce White Atrium"],
  ["SLC", "Student Life Centre", -23.67, -106.5, 0, "Student Life Centre"],
  ["PAC", "Physical Activities Complex", pac.x, pac.z, pac.angle, "PAC East"],
  [
    "QNC",
    "Quantum Nano Centre",
    -26.912,
    -33.896,
    -Math.PI / 2,
    "Quantum Nano Centre",
  ],
  ["LIB", "Dana Porter Library", 60.071, 208.117, 0, "Dana Porter Library"],
  ["B2", "Biology 2", -25.898, 27.372, -Math.PI / 2, "Biology 2"],
  ["STC", "Science Teaching Complex", -18.38, 44.606, -Math.PI / 2],
  [
    "ESC",
    "Earth Sciences & Chemistry",
    96.58,
    -11.235,
    -Math.PI / 2,
    "Earth Sciences & Chemistry",
  ],
  [
    "EIT",
    "Earth Sciences Museum",
    171.22,
    -14.207,
    Math.PI,
    "Earth Sciences Museum",
  ],
  ["E3", "Engineering 3", 304.524, 39.368, Math.PI / 2, "E3 Ring Road lobby"],
  ["E2", "Engineering 2", 260.955, 164.261, -Math.PI / 2, "E2 south entrance"],
  ["PHY", "Physics", 145.039, 133.565, 0, "Physics main lobby"],
  ["RCH", "J.R. Coutts Engineering Lecture Hall", couttsDoors[0].x, couttsDoors[0].z, 0, "RCH level 3"],
  ["BR", "Engineering 5 Bridge", 323.0, 28.6, 0.34],
  [
    "E5",
    "Engineering 5",
    ...station(67.38, 619.76),
    -Math.PI / 2 + rotation,
    "E5 Design Centre overlook",
  ],
  [
    "PSE",
    "Pearl Sullivan Engineering (E7)",
    ...station(552, 102),
    Math.PI + rotation,
    "E7 atrium",
  ],
  [
    "E6",
    "Engineering 6",
    e6Doors[0].x,
    e6Doors[0].z,
    e6Doors[0].angle,
    "E6 Woodbridge Group Atrium",
  ],
  ["ION", "University of Waterloo Station", 312.94, -137.96, -2.994],
  ["BWP", "Barrel Warehouse Park", 1031.444, 1544, 1.691],
  ["ION-RT", "Research & Technology Station", ...research.point(71.3, -1.19), research.angle - 0.127],
  ["WWS", "Willis Way Station", ...willis.point(11.48, -0.968), Math.atan2(-willis.dx, -willis.dz)],
  ["ION-ALL", "Allen Station", ...allen.point(8.47, 1.12), allen.angle + Math.PI],
  ["ION-GRH", "Grand River Hospital Station", ...hospital.point(41.6, 1.12), hospital.angle + Math.PI],
  ["ION-WPS", "Waterloo Public Square Station", ...square.point(65.75, 0.968), Math.atan2(square.dx, square.dz)],
  ["WP", "Waterloo Park West", 263.71, 696.66, -3.016],
  ["SL", "Waterloo Park · Silver Lake", 890.81, 970.43, -3.014],
  [
    "LWP",
    "Laurier–Waterloo Park Station",
    ...parkPoint(12.05, -0.91),
    Math.atan2(-parkSin, -parkCos),
  ],
  [
    "LZ",
    "Lazeez Shawarma",
    lazeez.x,
    lazeez.z,
    lazeez.angle,
    "Lazeez Shawarma",
  ],
  ["DWE", "Douglas Wright Engineering", 192.295, 245.878, -Math.PI / 2, "DWE · Main doors"],
  ["TC", "William M. Tatham Centre", 108.649, 313.435, Math.PI / 2, "TC · Main doors"],
  ["SCH", "South Campus Hall", 183.097, 322.864, 0, "SCH · Main doors"],
  ["MKV", "Mackenzie King Village", -555.7952, -300.9674, 1.56303, "MKV · Main east entrance"],
  ["V1", "Village 1", -446.60, -272.35, -Math.PI / 2, "V1 · West entrance"],
  ["REV", "Ron Eydt Village", ...revFrame.point(24.97, 3.78), revFrame.angle, "REV · Main entrance"],
  ["EC2", "East Campus 2", 385.6083, -275.34, 2.3501, "EC2 · Columbia entrance"],
  ["EC4", "East Campus 4", ...ec4Frame.point(38.803, 3.168), ec4Frame.angle + Math.PI, "EC4 · Main lobby"],
  ["ECH", "East Campus Hall", ...echPoint(337, 671), echFrame.angle - Math.PI / 2, "East Campus Hall · Fine Arts"],
  ["EC1", "East Campus 1", ...ec1Point(734, 315), ec1Frame.angle + Math.PI, "EC1 · Entrance lobby"],
  ["NRB", "New Residence Building", ...nrbFrame.point(48.198,8.39), nrbFrame.angle-Math.PI/2, "NRB · Entrance lobby"],
  ["GH", "Graduate House", 152.4394, 234.3315, -1.40464, "Graduate House · Rear entrance"],
  ["AL", "Arts Lecture Hall", 51.937, 273.187, Math.PI, "AL · Main doors"],
  ["HH", "Hagey Hall", 13.56, 429.529, 0, "HH · Humanities Theatre"],
  ["CIF", "Columbia Icefield", ...cifEntrance, "CIF · Main concourse"],
  ["CIGI", "CIGI Campus", ...cigi.point(24.65, -26.57), cigi.angle + Math.PI, "67 Erb Street West"],
  ["CCGG", "Canadian Clay & Glass Gallery", galleryDoors[0].x, galleryDoors[0].z, gallery.angle, "Canadian Clay & Glass Gallery"],
  ["WPL", "Waterloo Public Library", 1179.31355, 1193.45642, 1.694156, "Main Library · 35 Albert Street"],
  ["BMO", "BMO Nesbitt Burns", 1169.4841, 1284.95972, 3.212593],
  ["WPS", "Waterloo Public Square", 1211.753, 1485.805, 1.094],
  ["WTS", "Waterloo Town Square", 1186.197, 1483.327, 1.302796, "Waterloo Town Square · 75 King Street South"],
  ["OPT", "School of Optometry & Vision Science", ...optEntrance, "WEI · Reception"],
  ["BRH", "Brubacher House Museum", museumDoors[0].x, museumDoors[0].z, museumDoors[0].angle, "Brubacher House · Kitchen"],
  ["EC5", "East Campus 5", 451.8819, -310.5088, -0.8422, "EC5 · Terminal entrance"],
  [
    "FED",
    "Federation Hall",
    fedDoors[0].x,
    fedDoors[0].z,
    fedDoors[0].angle,
    "Federation Hall",
  ],
  ["HS", "Health Services", hs.doors[0].x, hs.doors[0].z, hs.doors[0].angle, "HS · Reception"],
  ["AHS", "Health Expansion", -23.435, -359.255, Math.PI],
  ["BMH", "B.C. Matthews Hall", matthewsOpenings[0].x, matthewsOpenings[0].z, matthewsOpenings[0].angle],
  ["LHI", "Lyle S. Hallman Institute", hallmanCourt.x, hallmanCourt.z, hallmanCourt.angle],
  ["PAS", "Psychology, Anthropology and Sociology", -66.338, 365.29, Math.PI, "PAS · Environment walkway"],
  ["ML", "Modern Languages", 2.512, 243.499, Math.PI / 2, "ML · Theatre of the Arts"],
  ["NH", "Ira G. Needles Hall", -42.165, 145.428, -Math.PI / 2, "NH · The Centre"],
  ["EV1", "Environment 1", -20.619, 304.953, Math.PI, "EV1 · Arts entrance"],
  ["EV2", "Environment 2", -119.545, 331.357, -Math.PI / 2, "EV2 · Ring Road"],
  ["EV3", "Environment 3", -105.887, 303.364, -Math.PI / 2, "EV3 · Atrium"],
  ["Resurrection", "Resurrection College", resurrection.doors[0].x, resurrection.doors[0].z, resurrection.doors[0].angle, "Resurrection · Lobby"],
  ["CLV", "Columbia Lake Village", ...lakeFrame.point(13.35,0.808), lakeFrame.angle-Math.PI/4, "CLV · Community Centre"],
  ["REN", "Renison University College", ...ren.frame.point(47.543,23.235), ren.frame.angle+Math.PI/2, "REN · Atrium"],
  ["STJ", "St. Jerome's University", ...stj.frame.point(0.901, 7.487), stj.frame.angle - Math.PI / 2, "STJ · Sweeney Hall"],
  ["SJ1", "St. Jerome's Classrooms & Library", ...stj.frame.point(82.617, 76.116), stj.frame.angle + Math.PI / 2, "STJ · The Funcken"],
  ["SJ2", "St. Jerome's Academic Centre", ...stj.frame.point(68.999, -34.857), stj.frame.angle + Math.PI, "STJ · SJ2 atrium"],
  ["UTD", "United College", ...utd.frame.point(18.616, 41.716), utd.frame.angle, "UTD · Main entrance"],
  ["CGR", "Conrad Grebel University College", ...cgr.frame.point(16.665,70.216), cgr.frame.angle+Math.PI/2, "CGR · Campus entrance"],
  ["EH", eby.name, eby.x, eby.z, eby.angle, eby.name],
  ["BH", beck.name, beck.x, beck.z, beck.angle, beck.name],
  ["CMH", "Claudette Millar Hall", millarDoors[0].x, millarDoors[0].z, millarDoors[0].angle, "CMH · Main lobby"],
  ["B1", "Biology 1", 71.33, 38.405, Math.PI / 2, "Biology 1"],
  ["FUW", "First United Church", churchDoors[0].x, churchDoors[0].z, churchDoors[0].angle, "First United · 16 William West"],
  ["PCR", "Pilot Coffee Roasters", coffeeDoor.x, coffeeDoor.z, coffeeDoor.angle, "Pilot Coffee · 114 King South"],
  ["WWB", "Words Worth Books", bookDoor.x, bookDoor.z, bookDoor.angle, "Words Worth · King Street"],
  ["FAM", "Famoso Neapolitan Pizzeria", pizzaDoors[0].x, pizzaDoors[0].z, pizzaDoors[0].angle, "Famoso · King Street"],
  ["OSC", "Ontario Seed Home Hardware", seedDoor.x, seedDoor.z, seedDoor.angle, "Ontario Seed · King Street"],
  ["LAZ", "Lazaridis Hall", ...laz.point(-11.31, 33.32), laz.angle, "Wilfrid Laurier University · 64 University Avenue West"],
  ["WAC", "Laurier Athletic Complex", ...athletic.point(-18.48, 9.52), athletic.angle, "Wilfrid Laurier University · Hawk Desk"],
  ["SCM", "Savvas Chamberlain Music Building", ...music.point(-13.45, -35.86), music.angle + Math.PI, "Wilfrid Laurier University · Maureen Forrester Recital Hall"],
  ["KSR", "King Street Residence", ...ksr.point(-10.46, 1.35), -Math.PI / 2, "Wilfrid Laurier University · 200 King Street North"],
  ["WLL", "Laurier Library", ...wll.point(14.704, -2.581), Math.PI / 2, "Wilfrid Laurier University · Albert Street"],
  ["FNCC", "Fred Nichols Campus Centre", ...fncc.point(22.947, -10.825), Math.PI / 2, "Wilfrid Laurier University · Wilf’s and the Terrace Food Court"],
  ["PHIL", "Phil’s Grandson’s Place", ...phils.point(-35.557, -5.194), phils.angle - Math.PI / 2, "Basement club · 220 King Street North"],
  ["K232", "232 King Street North", ...king232.point(-18.947, -0.4695), king232.angle - Math.PI / 2, "Wilfrid Laurier University · Community Hub"],
  ["K247", "247 King Street North", ...king247.point(25.84, 6.765), king247Doors[0].angle, "Jersey Mike’s Subs · King and University"],
  ["K248", "RBC Royal Bank", ...king248.point(-10.51236, -8.57277), king248Doors[0].angle, "King and University · 248 King Street North"],
  ["WSC", "Laurier Science Building", ...science.point(25.036, 10.282), 0, "Wilfrid Laurier University · Science Atrium"],
  ["WBA", "Bricker Academic Building", ...bricker.point(2.464, 10.821), 0, "Wilfrid Laurier University · Bricker Avenue"],
  ["AAF", "Ansley Alumni Field", ...alumni.point(0, 0), alumni.angle, "Laurier Golden Hawks · Soccer and rugby"],
  ["K192", "Co-op and Career Centre", ...king192.point(-9.344, -8.061), king192.angle - Math.PI / 2, "192 King Street North · Wilfrid Laurier University"],
  ["WPE", "Frank C. Peters Building", ...peters.point(-38.115, 8.3625), peters.angle - Math.PI / 2, "Wilfrid Laurier University · University Avenue and Albert Street"],
  ["WSB", "Schlegel Building", ...schlegel.point(12.89349, -12.55239), 3 * Math.PI / 4, "Wilfrid Laurier University · Arts Atrium"],
  ["WDH", "Dining Hall", ...dining.point(0.076, 17.116), 0, "Wilfrid Laurier University · Fresh Food Company"],
  ["WQD", "Laurier Quad", ...quad.point(0.682, 0.481), quad.angle, "Wilfrid Laurier University · Amphitheatre"],
  ["K272", "Morty’s Pub", ...mortys.point(-15.032, -1.789), mortys.angle - Math.PI / 2, "272 King Street North · Waterloo"],
  ["WTA", "Theatre Auditorium", ...theatre.point(5.875, -21.485), theatre.angle + Math.PI, "Wilfrid Laurier University · Faculty of Music"],
  ["WMD", "Macdonald House", ...macdonald.point(-1.548, -6.521), Math.PI, "Wilfrid Laurier University · Quad"],
  ["WSS", "Student Services Building", ...services.point(8.306, 0.529), Math.PI / 2, "Wilfrid Laurier University · Quad"],
  ["DAWB", "Dr. Alvin Woods Building", ...woods.point(2.618, 17.882), 0, "Wilfrid Laurier University · Lot 42"],
  ["K262", "Bhima’s Warung", ...bhimas.point(-11.323, -1.519), bhimas.angle - Math.PI / 2, "262 King Street North · Waterloo"],
  ["K210", "Osmow’s Shawarma", ...osmows.point(-9.34, 0), osmows.angle - Math.PI / 2, "210 King Street North · Waterloo"],
  ["CM", "Conestoga Mall", mall.x, mall.z, mall.angle, "550 King Street North"],
  ["CMG", "Galaxy Cinemas", movies.x, movies.z, movies.angle, "Conestoga Mall"],
  ["CMM", "City of Waterloo Museum", cityMuseum.x, cityMuseum.z, cityMuseum.angle, "Conestoga Mall"],
  ["GRT-BW", "The Boardwalk Station", -2956.392, 2932.867, 1.8],
  ["ION-CON", "Conestoga Station", 2409.688, -2197.453, -0.119],
  ["ION-NF", "Northfield Station", ...northfieldStop.point(9.752, -1.101), northfieldStop.angle + Math.PI],
  ["KPK", "Uptown Parkade", parkadeDoor.x, parkadeDoor.z, parkadeDoor.angle, "Uptown Parkade · King Street"],
  ["CPH", "Carl A. Pollock Hall", 337.806, 217.283, 0, "CPH · Main doors"],
].map(([id, name, x, z, angle, interior]) => ({
  id,
  name,
  x,
  z,
  angle,
  interior: interior || (outlets[id] ? name + " shops" : undefined),
}));
places.push(...storefronts);
places.push(...courtArrivals);
places.push(depotPlace);
export const iconTowers = iconEntries.map((door) => ({
  ...door,
  name: door.tower === "north" ? "ICON North Tower" : "ICON South Tower",
  aliases: "330 Phillip Street residence lobby study lounge amenities",
}));
places.push(
  marketPlace(0, "Walmart Supercentre", "Bridgeport Plaza 70 Bridgeport Road East groceries"),
  marketPlace(1, "Sobeys Bridgeport", "Bridgeport Plaza 94 Bridgeport Road East groceries"),
);
export const byId = Object.fromEntries(places.map((p) => [p.id, p]));
for (const tower of iconTowers) {
  byId[tower.id] = tower;
  byId[tower.id + "-amenities"] = tower;
}
Object.assign(byId.LZ, lazeez);
for (const place of [byId.CM, byId.CMG, byId.CMM]) {
  place.walkIn = [
    place.x - Math.sin(place.angle) * 4.718,
    place.z - Math.cos(place.angle) * 4.718,
  ];
  place.walkHeight = conestogaSlab;
}
byId.CM.aliases = "Conestoga shopping centre food court Indigo UNIQLO Apple Zehrs Winners Old Navy";
byId.CMM.aliases = "Conestoga Mall history gallery ceramics collection";
byId.CMG.aliases = "Cineplex Galaxy Waterloo cinema movie theatre";
byId["ION-ALL"].aliases = "ION 301 GRT Grand River Transit 6007 6117 King Street South Allen Street John Street";
byId["ION-GRH"].aliases = "ION 301 GRT Grand River Transit 6008 6116 King Street West Pine Street WRHN Midtown Kitchener";
byId["ION-RT"].aliases = "ION GRT Research and Technology R&T Park Wes Graham Way Laurel Trail Phillip Street";
byId["GRT-BW"].aliases = "Grand River Transit GRT 4 5 13 29 202 The Boardwalk Coffee Culture South St. Burger";
byId["ION-CON"].aliases = "ION Grand River Transit GRT Conestoga Mall 550 King Street North";
byId["ION-NF"].aliases = "ION 301 GRT Grand River Transit Northfield Drive West Kumpf Drive Parkside Drive";
byId.LAZ.aliases = "WLU Wilfrid Laurier University LH1001 LH1009 LH1010 LH1011";
byId.LAZ.walkIn = laz.point(-11.31, 28.6);
byId.LAZ.walkHeight = 0.08;
byId.WAC.aliases = "WLU Wilfrid Laurier University gymnasium fitness centre Golden Hawks pool King Street";
byId.WAC.walkIn = athletic.point(-18.48, 5.27);
byId.WAC.walkHeight = 0.08;
byId.SCM.aliases = "WLU Wilfrid Laurier University Faculty of Music Aird Maureen Forrester Recital Hall MFRH";
byId.SCM.walkIn = music.point(-13.45, -32.98);
byId.SCM.walkHeight = 0.08;
byId.KSR.aliases = "WLU Laurier King St Residence 200 King St North";
byId.KSR.walkIn = ksr.point(-7.68, 1.35);
byId.KSR.walkHeight = 0.117;
byId.WLL.aliases = "Wilfrid Laurier University WLU Waterloo campus library Robert Langen Art Gallery Makerspace";
byId.WLL.walkIn = wll.point(6.38, -2.581);
byId.WLL.walkHeight = 1.6;
byId.FNCC.aliases = "WLU Laurier Wilfs Wilf's Pub International News Terrace Food Court Students Union Concourse";
byId.FNCC.walkIn = fncc.point(19.965, -10.825);
byId.FNCC.walkHeight = 0.094;
byId.K210.aliases = "Osmows Osmow's Shawarma 210 King Street North Waterloo Laurier";
byId.K210.walkIn = osmows.point(-7.116, 0);
byId.K210.walkHeight = 0.164;
byId.K262.aliases = "Bhimas Warung 262 King Street North restaurant VIP Vape";
byId.K262.walkIn = bhimas.point(-8.981, -1.519);
byId.K262.walkHeight = 0.423;
byId.DAWB.aliases = "WLU Laurier Dr Alvin Woods Building DAWB AW classrooms 1-101A 2-101 2-104 2-105 2-106 2-108 3-103 3-105 3-106 4-101 4-106";
byId.DAWB.walkIn = woods.point(2.618, 15.318);
byId.DAWB.walkHeight = 0.155;
byId.WSS.aliases = "WLU Student Wellness Centre SWC Graduate Students Association GSA SS Veritas Cafe café";
byId.WSS.walkIn = services.point(5.986, 0.529);
byId.WSS.walkHeight = 0.158;
byId.WMD.aliases = "WLU Laurier MacDonald House Residence Mac House Little Mac Huskies double dormitory dorm";
byId.WMD.walkIn = macdonald.point(-1.548, -4.007);
byId.WMD.walkHeight = 0.174;
byId.WTA.aliases = "WLU Laurier TA Wilfrid Laurier University Theatre Auditorium John Aird Opera Laurier Theater Stage Midcampus";
byId.WTA.walkIn = theatre.point(5.875, -18.923);
byId.WTA.walkHeight = 0.72;
byId.K272.aliases = "Mortys Morty’s pub wings Laurier King St North Waterloo 272 restaurant patio";
byId.K272.walkIn = mortys.point(-12.953, -1.789);
byId.K272.walkHeight = 0.218;
byId.WQD.aliases = "The Quad WLU Waterloo campus Laurier lawn green amphitheatre amphitheater quadrangle";
byId.WQD.walkIn = quad.point(0.682, 0.481);
byId.WQD.walkHeight = -0.693;
byId.WDH.aliases = "WLU Waterloo Laurier DH Fresh Food Company Solarium Dining Hall FFC Senate and Board Chamber S&BC";
byId.WDH.walkIn = dining.point(0.076, 14.318);
byId.WDH.walkHeight = 0.154;
byId.WSB.aliases = "WLU Laurier Schlegel Centre SB101 SB102 SB103 SB105 SB106 SB107 SB203 SB204 SB305 Service Laurier Arts Atrium Peters";
byId.WSB.walkIn = schlegel.point(11.15542, -10.81432);
byId.WSB.walkHeight = 0.163;
byId.WPE.aliases = "WLU Laurier Welcome Centre P110 P115 P118 P120 P327 P331 P351 Study space";
byId.WPE.walkIn = peters.point(-35.82, 8.3625);
byId.WPE.walkHeight = 0.163;
byId.K192.aliases = "WLU Laurier Career Development Centre coop Experiential Learning Lodge";
byId.K192.walkIn = king192.point(-7.402, -8.061);
byId.K192.walkHeight = 0.166;
byId.AAF.aliases = "Alumni Field Ansley WLU Laurier Golden Hawks soccer rugby turf pitch lacrosse bleachers King Street North";
byId.AAF.walkIn = alumni.point(0, 0);
byId.AAF.walkHeight = 0.172;
byId.WBA.aliases = "BA BA101 BA102 BA110 BA111 BA112 BA113 computer lab lecture hall WLU Laurier";
byId.WBA.walkIn = bricker.point(2.464, 8.726);
byId.WBA.walkHeight = -0.493;
byId.WSC.aliases = "N1001 N1002 N1044 Science Courtyard WLU Bricker Avenue King Street North";
byId.WSC.walkIn = science.point(25.036, 8.292);
byId.WSC.walkHeight = 0.268;
byId.K248.aliases = "Royal Bank of Canada RBC 248 King St N Laurier University";
byId.K248.walkIn = king248.point(-8.45894, -7.91567);
byId.K248.walkHeight = 0.419;
byId.K247.aliases = "247 King St N Jersey Mike’s Subs Jersey Mikes King University Laurier plaza";
byId.K247.walkIn = king247.point(24.664, 5.197);
byId.K247.walkHeight = 0.177;
byId.K232.aliases = "WLU Laurier Community Hub CCRLA Special Constable 232 King St N";
byId.K232.walkIn = king232.point(-16.448, -0.4695);
byId.K232.walkHeight = 0.084;
byId.PHIL.aliases = "Phils Phil's Grandsons Place 220 King St North WLU nightclub";
byId.PHIL.walkIn = phils.point(-33.761, -5.194);
byId.PHIL.walkHeight = 0.108;
byId.MKV.walkIn = [-558.13, -300.986];
byId.MKV.walkHeight = -0.574;
byId.V1.walkIn = [-443.48, -272.35];
byId.V1.walkHeight = 0.774;
byId.REV.walkIn = revFrame.point(24.97, 1.6);
byId.REV.walkHeight = 0.399;
byId.FUW.walkIn = hallFrame.point(0, -1.523);
byId.FUW.walkHeight = 0.16;
byId.PCR.walkIn = king.point(15.022, 124.956);
byId.PCR.walkHeight = 0.16;
byId.WWB.walkIn = king.point(16.671, 77.323);
byId.WWB.walkHeight = 0.16;
byId.FAM.walkIn = king.point(-13.836, -93.343);
byId.FAM.walkHeight = 0.16;
byId.OSC.walkIn = king.point(17.712, -127.5535);
byId.OSC.walkHeight = 0.16;
byId.KPK.walkIn = king.point(20.42, -21.14);
byId.KPK.walkHeight = 0.16;
byId.CIGI.aliases = "Centre for International Governance Innovation BSIA Balsillie School of International Affairs auditorium Seagram Museum 57 Erb Street West";
byId.CIGI.walkIn = cigi.point(24.65, -22.64);
byId.CIGI.walkHeight = 0.49;
Object.assign(byId.CCGG, {
  aliases: "Canadian Clay and Glass Gallery 25 Caroline Street North pottery ceramics museum",
  walkIn: gallery.point(-7.28, 11.72),
  walkHeight: galleryY,
  exitOffset: 2.36,
});
byId.WPL.walkIn = [1174.65026, 1194.03462];
byId.WPL.walkHeight = 4.544;
byId.BMO.aliases = "Marsland Centre Bank of Montreal 20 Erb Street West";
byId.WTS.walkIn = [1183.274, 1482.527];
byId.WTS.walkHeight = 1.456;
byId.CIF.walkIn = [-89.45, -599.055];
byId.CIF.walkHeight = 4.8;
byId.OPT.walkIn = [optEntrance[0], optEntrance[1] - 1.83];
byId.OPT.walkHeight = 0.26;
byId.BRH.walkIn = farmhouse.point(-1.713, -3.517);
byId.BRH.walkHeight = museumDoors[0].y;
byId.E3.walkIn = [299.995, 39.841];
byId.E3.walkHeight = towerY[0];
byId.EC2.walkIn = [383.048, -272.829];
byId.EC2.walkHeight = 3.156;
byId.EC4.walkIn = ec4Frame.point(38.803, 7.347);
byId.EC4.walkHeight = ec4Levels[0];
byId.EH.walkIn = towerFrame.point(0.026, -7.39);
byId.BH.walkIn = towerFrame.point(64.102, 35.89);
byId.EH.walkHeight = byId.BH.walkHeight = towerFloor;
byId.CMH.walkIn = millar.point(-2.11, -28.744);
byId.CMH.walkHeight = millarFloor;
byId.ECH.walkIn = echPoint(355, 671);
byId.ECH.walkHeight = 2.24;
byId.EC1.walkIn = ec1Point(734, 365);
byId.EC1.walkHeight = 4.29;
byId.Resurrection.walkIn = [-571.845, 110.203];
byId.Resurrection.walkHeight = 3.38;
byId.CLV.walkIn = lakeFrame.point(10.458,-2.084);
byId.CLV.walkHeight = 4.736;
byId.REN.walkIn = ren.frame.point(44.6,23.235);
byId.REN.walkHeight = 1.645;
byId.STJ.walkIn = stj.frame.point(4.101, 7.487);
byId.STJ.walkHeight = -1.074;
byId.SJ1.walkIn = stj.frame.point(79.411, 76.116);
byId.SJ1.walkHeight = -3.278;
byId.SJ2.walkIn = stj.frame.point(68.999, -31.88);
byId.SJ2.walkHeight = -2.031;
byId.UTD.walkIn = utd.frame.point(18.616, 39.942);
byId.UTD.walkHeight = 5.914;
byId.CGR.walkIn = cgr.frame.point(13.415,70.216);
byId.CGR.walkHeight = -3.022;
byId.NRB.walkIn = nrbFrame.point(50.541, 8.39);
byId.NRB.walkHeight = -1.88;
byId.GH.walkIn = [154.414, 234.0004];
byId.GH.walkHeight = 3.982;
byId.AL.walkIn = [51.937, 276.211];
byId.AL.walkHeight = 1.675;
byId.HH.walkIn = [13.56, 425.248];
byId.HH.walkHeight = 2.135;
byId.EC5.walkIn = [454.957, -313.408];
byId.EC5.walkHeight = 3.962;
byId.CPH.walkIn = [337.806, 213.381];
byId.CPH.walkHeight = -1.68;
byId.DWE.walkIn = [194.586, 245.878];
byId.DWE.walkHeight = 2.03;
byId.TC.walkIn = [104.39, 313.435];
byId.TC.walkHeight = 1.602;
byId.PAS.walkIn = [-66.33, 369.016];
byId.PAS.walkHeight = 2.4;
byId.ERC.walkIn = [88.2617, -263.02];
byId.ERC.walkHeight = 0.05;
byId.M3.walkIn = [90.715, -203.632];
byId.M3.walkHeight = 0.592;
byId.ML.walkIn = [-1.305, 243.499];
byId.ML.walkHeight = 1.016;
byId.NH.walkIn = [-36.223, 145.428];
byId.NH.walkHeight = 1.677;
byId.EV1.walkIn = [-20.619, 309.93];
byId.EV1.walkHeight = 1.246;
byId.EV2.walkIn = [-113.339, 331.112];
byId.EV2.walkHeight = -2.769;
byId.EV3.walkIn = [-101.5, 303.36];
byId.EV3.walkHeight = -2.769;
byId.SCH.walkIn = [183.097, 320.193];
byId.SCH.walkHeight = 1.02;
byId.E2.walkIn = [264.435, 164.232];
byId.E2.walkHeight = -1.68;
byId.PHY.walkIn = [145.039, 130.65];
byId.PHY.walkHeight = -0.25;
byId.RCH.walkIn = couttsPoint(-3.63, 10.042);
byId.RCH.walkHeight = couttsFloors[2];
byId.E6.walkIn = e6Point(386, 244);
byId.E6.walkHeight = e6Levels[0];
byId.E5.walkIn = station(144, 619.76);
byId.E5.walkHeight = levels[1];
byId.PSE.walkIn = station(552, 208);
byId.PSE.walkHeight = levels[0];
byId.LIB.walkIn = [60.071, 201.178];
byId.LIB.walkHeight = libraryDeck;
byId.C2.walkIn = [144.617, -83.501];
byId.C2.walkHeight = -2.546;
byId.ESC.walkIn = [100.62, -11.32];
byId.ESC.walkHeight = -2.546;
byId.EIT.walkIn = [171.22, -8.137];
byId.EIT.walkHeight = -1.865;
byId.MC.walkIn = [63.45, -76.52];
byId.QNC.walkIn = [-19.718, -33.112];
byId.B1.walkIn = [66.471, 38.405];
byId.B2.walkIn = [-20.772, 27.372];
byId.STC.walkIn = [-10.719, 44.606];
byId.DC.walkIn = [233.2, -108.95];
byId.FED.walkIn = fed.point(25.864, -2.641);
byId.HS.walkIn = hs.frame.point(1.956, -9.784);
byId.HS.walkHeight = 0.068;
byId.AHS.walkIn = [-23.435, -354.09];
byId.AHS.walkHeight = columbia;
byId.LHI.walkIn = hFrame.point(30.416, -39.331);
byId.SLC.walkIn = [-23.67, -111];
byId.PAC.walkIn = courtPoint(54.791, -30.3385);
byId.PAC.walkHeight = mainLevel;
byId.PAC.walkAngle = pacFrame.angle + Math.PI / 2;
byId.SLC.walkHeight = mainLevel;
byId.SLCB = {
  ...byId.SLC,
  id: "SLCB",
  walkIn: union.point(-12.88, 20.877),
  walkHeight: flex,
  name: "Student Life Centre lower level",
  interior: "SLC lower level",
};
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Positions and headings in campus coordinates. Reserve index zero for
// the Davis Centre arrival. Each parked scooter moves independently.
// prettier-ignore
export const scooters = [
  // Davis Centre, main campus and the original STC stand.
  [255, -107.2, 1.9],
  [68.04, -51.05, 1.41],
  [143, -94, -0.38],
  [104, -193, 1.62],
  [-16, -108, -2.66],
  [58.21, 222.53, 2.8],
  [407.74, 5.23, -0.91],
  [445.676, 62.319, 2.1],
  [300, -137, -0.95],
  [-412, -224, 1.02],
  [30.09, 433.98, 0.9],
  [-46.31, 43.367, -1.232],
  [-45.239, 43.353, 0.767],
  [-44.294, 43.88, 2.768],
  // North campus, Columbia, Phillip and Lester.
  [-9.25, -203.65, 1.75],
  [-21.8, -379.52, 4.76],
  [29.27, -283.3, 0.27],
  [25.74, -331.04, 1.4],
  [-174.59, -360.61, 2.53],
  [-92.16, -536.52, 0.15],
  [101.1, -344.39, 0.62],
  [476.42, -284.08, 1.91],
  [611.15, -317.41, -0.15],
  [693.37, -436.42, 1.9],
  [616.1, -180.52, -0.27],
  [677.01, -149.19, -1.26],
  [613.58, -50.94, 6.19],
  [811.36, -114.88, 0.48],
  [312.13, -160.74, -0.02],
  // Engineering, Science and the east court.
  [399.89, -86.23, 1.34],
  [342.1, -32.16, 0.3],
  [448.16, -27.52, 0.04],
  [314.8, 45.13, -1.23],
  [333.5, 54.36, 0.92],
  [170.31, -32.04, 1.44],
  [82.6, -14.76, -0.92],
  [-49.91, -29.69, -1.62],
  [-37.18, 26.05, 2.61],
  [41.77, 13.95, -0.06],
  [146.56, 144.86, 1.7],
  [246.24, 162.92, -1.61],
  [194.96, 217.92, -2.71],
  [334.68, 224.76, 0.72],
  [181.11, 242.12, 4.48],
  [187.51, 342.7, 1.36],
  // Arts, Environment and the west side.
  [128.34, 309.28, 3.27],
  [50.24, 260.64, 1.98],
  [10.96, 241.5, 0.21],
  [-53.85, 145.71, 6.04],
  [-26.67, 292.57, -1.71],
  [-124.71, 333.35, -1.16],
  [-115.17, 301.94, -0.61],
  [143.65, 408.47, -0.96],
  [224.17, 401.92, -0.42],
  [-304, -131, -0.7],
  [-224.08, 77.34, 1.52],
  [-266.07, 233.51, -1.51],
  // University Shops Plaza, University Avenue and the residences.
  [493.25, 55.6, -1.12],
  [532.98, 54.52, 1.24],
  [596.61, 82.4, 0.23],
  [594.88, 152.68, 3.02],
  [510.02, 173.06, -1.64],
  [529.4, 366.66, 0.11],
  [634.04, 310.51, -1.04],
  [812.21, 188.72, 1.48],
  [780, 355, 1.62],
  // Seagram, Waterloo Park, Silver Lake and Perimeter.
  [568.92, 525.77, 1.92],
  [839.22, 469.73, -1.64],
  [1024, 431, -1.46],
  [257.05, 688.24, 0.2],
  [887.01, 955.81, 1.95],
  [753.06, 886.08, -1.53],
  [968.21, 953.16, 4.64],
  [852.36, 649.41, -1.53],
  [892.6, 528.2, 0.05],
  [514.9, 943, -1.67],
  [432.61, 892.66, -1.26],
  [703, 703, -2.63],
  [267.48, 872.19, -2.88],
  [894.91, 1208.05, 3.46],
  [928.36, 734.39, -0.46],
  [834.9, 917.1, -2.99],
  [136.04, 737.51, -1.19],
].map(([x, z, angle]) => ({ x, z, angle })).concat(cityScooters());
for (const scooter of scooters) scooterGrid.add(scooter);

// Keep the entire starting circle, the camera behind it and the path to
// the first Lime clear of the bike racks along the Davis Centre walk.
export function firstArrival(direction = Math.random(), area = Math.random()) {
  const angle = direction * 2 * Math.PI,
    radius = 3 * Math.sqrt(area);
  const x = 264 + Math.sin(angle) * radius,
    z = -111.15 + Math.cos(angle) * radius;
  return { x, z, yaw: Math.atan2(x - scooters[0].x, z - scooters[0].z) };
}

// Independent builders can install desks in a different order to the menu.
// Match by host as well as shop since several buildings serve the same chain.
export function counterAction(actions, host, index) {
  if (index === undefined) return;
  if (!host.walkIn) return actions.filter((a) => a.store)[index];
  const store = outlets[host.id]?.[index];
  if (store)
    return actions.find((a) => a.building === host.id && a.store === store);
}

// The normal points from the counter towards the waiting customer.
// SLC basement desks already use their walkable side as the action point.
export function counterArrival(zone) {
  const offset = zone.building === "SLCB" ? 0 : 1.32;
  return {
    x: zone.x + Math.sin(zone.face) * offset,
    z: zone.z + Math.cos(zone.face) * offset,
    y: zone.y ?? 0,
    yaw: zone.face,
  };
}

export function arrival(place, exit = false) {
  if (place.tower && place.arrival) {
    const [x, z] = place.arrival;
    return { x, z, yaw: place.angle + (exit ? Math.PI : 0), pitch: exit ? 0.08 : -0.10 };
  }
  if (place.id === "BWP")
    return { x: place.x, z: place.z, yaw: place.angle, pitch: -0.146 };
  if (["WWS", "ION-ALL", "ION-GRH", "ION-WPS", "ION-RT", "ION-NF", "ION-CON", "GRT-BW"].includes(place.id))
    return { x: place.x, z: place.z, yaw: place.angle, pitch: -0.09 };
  if (place.parkStop || place.streetStop)
    return { x: place.x, z: place.z, yaw: place.angle, pitch: -0.13 };
  // Approach Biology 1 through the northern cross-hall. Its east
  // vestibule faces the unfinished connection to Earth Sciences.
  if (place.id === "B1")
    return {
      x: bioNorth.x,
      z: bioNorth.z - (exit ? 2.2 : 4.995),
      yaw: exit ? 0 : Math.PI,
      pitch: exit ? 0.095 : -0.076,
    };
  // Frame approaches down the actual open space, especially along the two narrow lanes.
  const [approach, elevation, angle = place.angle] =
    {
      FUW: [2.85, -0.17],
      PCR: [2.364, -0.007],
      WWB: [3.916, -0.143],
      FAM: [3.376, -0.15],
      OSC: [5.332, -0.155],
      CM: [7.68, -0.121],
      CMG: [2.16, -0.149],
      CMM: [2.09, -0.113],
      LAZ: [10.15, -0.135],
      WAC: [12.46, -0.122],
      SCM: [13.6, -0.106],
      KSR: [13.35, -0.128],
      WLL: [6.68, -0.048],
      FNCC: [15.35, -0.126],
      K210: [9.33, -0.064],
      K262: [8.772, -0.027],
      DAWB: [5.16, -0.108],
      WSS: [7.825, -0.077],
      WMD: [8.936, -0.086],
      WTA: [8.261, -0.052],
      K272: [8.957, -0.056],
      WQD: [15.724, -0.16],
      WDH: [9.316, -0.078],
      WSB: [7.18, -0.11],
      WPE: [12.917, -0.062],
      K192: [8.008, -0.083],
      AAF: [33.69, -0.067],
      WBA: [9.847, -0.072],
      WSC: [15.176, -0.083],
      K248: [7.214, -0.139],
      K247: [7.134, -0.083],
      K232: [10.028, -0.081],
      PHIL: [11.12, -0.065],
      KPK: [5.3, -0.17],
      WMT: [11.7, -0.11],
      SBY: [2.91, -0.108],
      WP: [14.1, -0.088],
      CIGI: [17.32, -0.137],
      CCGG: [3.74, -0.086],
      WPL: [9.22, -0.095],
      BMO: [5.83, -0.076],
      WPS: [0, -0.097],
      WTS: [7.7, -0.09],
      SL: [14.3, -0.134],
      DC: [22, -0.09],
      XI: [4.941, -0.054, -1.28],
      DS: [13.617, -0.094, 0.19],
      HG: [12.12, -0.093, 0.135],
      AD: [12.62, -0.116, -0.141],
      CC: [12.534, -0.09, 0.013],
      KS: [12.28, -0.127, 1.482],
      HP: [12.37, -0.106, 1.317],
      C2: [5.647, 0.14, Math.PI],
      FED: [21.089, -0.129],
      CIF: [11.233, -0.088],
      OPT: [12.336, -0.118],
      BRH: [10.713, -0.15, museumDoors[0].angle + 0.123],
      HS: [6.9, -0.128],
      AHS: [19.1, -0.192],
      BMH: [20.2, -0.121],
      LHI: [6.65, -0.14],
      B2: [12.51, -0.164, -1.568],
      STC: [18.91, -0.126, -1.637],
      ESC: [15.12, -0.15, -1.556],
      EIT: [21.382, -0.247, 3.194],
      MC: [22, -0.106],
      LIB: [20.884, -0.127, 0],
      PSE: [18.2, -0.231],
      SLC: [18, -0.172, 0.317],
      PAC: [11.53, -0.121],
      M3: [18.913, -0.184, -0.181],
      LZ: [13.316, -0.085],
      PH: [13.188, -0.132, 0.795 + 0.212],
      BM: [12.617, -0.135, 0.795 - 0.297],
      RC: [11.648, -0.079],
      SS: [11.738, -0.076],
      IP: [12.014, -0.085],
      WF: [12.746, -0.109],
      ION: [15.025, 0.059, -2.994],
      E3: [11.27, -0.205],
      TC: [17.432, -0.168],
      PAS: [6.86, -0.19],
      ML: [8.898, -0.156],
      NH: [16.232, -0.144],
      EV1: [11.705, -0.16],
      EV2: [6.845, -0.15],
      EV3: [8.947, -0.185],
      SCH: [23.46, -0.165],
      EC2: [12.84, -0.192],
      EC4: [11.98, -0.16],
      WIN: [4.614, -0.125],
      WIS: [4.712, -0.121],
      WEN: [4.426, -0.121],
      WES: [5.619, -0.117],
      WAN: [3.486, -0.116],
      WAS: [4.86, -0.117],
      WON: [7.58, -0.113],
      WOS: [3.731, -0.117],
      EH: [8.53, -0.134],
      BH: [6.24, -0.139],
      MKV: [9.62, -0.153],
      V1: [12.869, -0.126],
      REV: [9.85, -0.127],
      ECH: [5.71, -0.097],
      GSC: [6.85, -0.098],
      CSB: [14.72, -0.241, 0.623],
      COM: [5.17, -0.094],
      ERC: [4.288, -0.196],
      EC1: [6.52, -0.126],
      Resurrection: [7.8, -0.13],
      CLV: [8.32, -0.129],
      REN: [6.8, -0.144],
      STJ: [8.3, -0.13],
      SJ1: [6.793, -0.149],
      SJ2: [14.32, -0.19],
      UTD: [6.61, -0.13],
      CGR: [9.9, -0.16],
      NRB: [8.733, -0.169],
      GH: [5.104, -0.115],
      AL: [11.613, -0.149],
      HH: [12.948, -0.119],
      EC5: [12.43, -0.169],
      CPH: [11.734, -0.164],
      DWE: [11.36, -0.078],
      E2: [12.36, -0.085],
      // Stop in the covered walks rather than parking stalls.
      STP: [2.07, 0], DQK: [1.9, 0], OSN: [1.69, 0], CPZ: [1.69, 0],
      MBK: [1.59, 0], FFK: [1.59, 0], CBK: [1.59, 0],
      machi: [1.24, 0], uniclaw: [1.27, 0], bbq: [1.29, 0],
      mels: [1.24, 0], onnuri: [1.33, 0], momoya: [1.27, 0], central: [1.26, 0],
      asakusa: [1.17, 0], gols: [1.25, 0], mizu: [1.19, 0], kabob: [1.17, 0],
      ipho: [1.19, 0], live150: [1.21, 0],
      HOO: [2.6, 0], HEY: [2.13, 0], HYG: [2.21, 0], TAH: [2.55, 0],
      // Stop inside the two long planters along the Blair arcade.
      "blair-myungga": [2.03, 0],
      "blair-ups": [2.03, 0],
      "blair-ken": [2.03, 0],
      PHY: [9.86, -0.084],
      RCH: [6.58, -0.077],
      BR: [26, -0.035],
      E5: [26, -0.249],
      E6: [17.106, -0.14],
      QNC: [24.741, -0.221, -1.477],
    }[place.id] ||
    (courtRegisters[place.id] || marketFront(place.id) || cornerFront(place.id)
      ? [12.402, -0.127]
      : place.angle === strip.angle
        ? [11.763, -0.108]
        : [place.store ? 4.7 : 7.7, 0]);
  // The Porter doors sit under the arcade. Exit on the outer landing
  // between the line of the overhang and the first stair nosing.
  const d = exit
      ? place.id === "LIB"
        ? 7.05
        : place.store
          ? 1.7
          : place.exitOffset ?? 4.6
      : approach,
    a = exit ? place.angle : angle;
  // PAC has two pairs of outer doors. Aim at an openable pair instead
  // of sending a player who walks straight ahead into the centre post.
  const heading = place.id === "PAC" ? a - Math.atan2(pac.width / 4, d) : a;
  return {
    yaw: exit ? a + Math.PI : heading,
    pitch: exit ? 0.095 : elevation,
    // Align the view with the right leaf of 2085 and the stair beyond.
    x: place.x + Math.sin(a) * d +
      (place.id === "MC" ? 0.46 : place.id === "PHY" ? -0.818 : 0),
    z: place.z + Math.cos(a) * d,
  };
}

export const entries = places.filter((p) => p.interior && !p.walkIn);
