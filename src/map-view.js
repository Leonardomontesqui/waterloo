import { cityExtent } from "./city-extent.js";

// Trail-side arrivals and the point to look at. These are outdoor
// destinations, with no door or interior to add to the proximity menu.
// prettier-ignore
export const parkStops = [
  ["EBY","Eby Farm playground",752.7,885.6,752,876],
  ["VIC","Victorian Gardens",968.9,951.5,970,927],
  ["TEN","Waterloo Tennis Club",852,652,851.7,648],
  ["STA","University Stadium",892.6,528.2,893,536],
  ["SK8","Waterloo Park skatepark",514.9,943,495,941],
  ["D1","West baseball diamonds",433.3,891,427.6,875.1],
  ["D3","East baseball diamonds",703,703,695,688.8],
  ["HT","Hilltop Pavilion",267.9,873,253,850],
  ["PI","Perimeter Institute",944.425,1161.402,937.058,1157.824,"Stephen Hawking Centre Black Hole Bistro 31 Caroline Street North"],
  ["CRI","Cricket field",927.3,733.5,993,775],
  ["SH","Waterloo Park schoolhouse",834.9,917.1,832,898],
  ["WPF","Waterloo Park west fields",136,738,98,738],
  ["BKT","Basketball courts",532,905.8,545,896],
  ["FARM","Eby Farmhouse",875,856.7,883,841],
  ["WVIC","Waterloo Visitor Information Centre",915.07064,1260.19904,912.56402,1262.85223,"10 Father David Bauer Drive Waterloo train station railway depot visitor centre"],
  ["MILL","Grist Mill",979,1151,992,1158],
  ["GAZ","West gazebo",175,879,164,876],
  ["SPL","Splash pad",500,922.8,495,910],
].map(([id, name, x, z, u, v, aliases]) => ({
  id, name, x, z, aliases, angle: Math.atan2(x-u, z-v), parkStop: true,
}));

// prettier-ignore
export const streetStops = [
  ["KCI","Kitchener-Waterloo Collegiate and Vocational School",1825.9343,2775.2905,1819.706,2780.375,"KCI 787 King Street West Kitchener GRT 7 2542"],
  ["GRH","Grand River Hospital",1616.9023,2621.1128,1590.0889,2620.4614,"WRHN Midtown Waterloo Regional Health Network 835 King Street West Kitchener Mount Hope Pine Street GRT 4 7 16"],
  ["LMC","Landmark Cinemas Waterloo",-3207.90275,2372.67869,-3215.23603,2374.10134,"415 The Boardwalk Waterloo IMAX movie theatre"],
  ["LHS","Laurel Heights Secondary School",-3629.5,-1786.33,-3638.01,-1815.49,"Laurelwood Drive Sir John A. Macdonald SJAM GRT 13"],
  ["JMH","John M. Harper Branch Library and Stork Family YMCA",-1813.39,-1358.79,-1810.72,-1347.13,"WPL Laurelwood 500 Fischer-Hallman Road North book return"],
  ["WFS2","Waterloo Fire Station 2",-2212.53,-485.37,-2213.02,-494.08,"470 Columbia Street West Waterloo Fire Rescue headquarters fire hall Gatestone"],
  ["LSC","Laurelwood Shopping Centre",-1871.41,-611.115,-1872.684,-623.047,"Sobeys LCBO TD CIBC Petro-Canada Columbia Street West Fischer-Hallman"],
  ["WSM","Westside Marketplace",-3445.69196,1266.527052,-3448.991859,1266.552792,"Goodness Me! Erb Street West Erbsville Road"],
  ["BSP","Splash Circle at The Boardwalk",-3034.05,2827.9,-3027.564,2822.237,"Water play splash pad GRT playground"],
  ["BMC","Boardwalk Medical Centre",-3045.19,2317.24,-3045.11,2311.24,"430 The Boardwalk clinic"],
  ["BM2","Boardwalk Medical Centre 2",-3141.33,2316.19,-3142.47,2310.3,"435 The Boardwalk clinic"],
  ["SJM","St. Jacobs Farmers’ Market",1157.92,-4383.12,1181.54,-4366.5,"Farmers Market Road Weber Street Peddler’s Village Market Tent Market Building"],
  ["SJB","Farmers Market Road",1073.39,-4293.24,1122.56,-4276.55,"GRT 19A 21 3833 St. Jacobs Market bus stop"],
  ["FRE","Frederick Station",3009.37,4178.68,3029.62,4180.29,"Kitchener King Street East Queen GRT ION 1088 1000"],
  ["GR6","Central Station",2403.779,3481.525,2396.974,3484.29,"Kitchener GRT 6 3226 King Street West Victoria Street North"],
  ["GR5","Daniel and Bloomingdale",6400.76,1419.03,6398,1433.1,"GRT 5 2434 Daniel Avenue Bloomingdale Road Bridgeport Kitchener"],
  ["GR31","Columbia and Sundew",-4428.4,498,-4430.01,499.49,"GRT 31 4023 Columbia Street West Sundew Drive Laurelwood"],
  ["GR12","Westmount and Ottawa",491.917,6667.108,499.378,6651.717,"GRT 12 3183 Westmount Road East Ottawa Street South Kitchener"],
  ["GR16","Block Line and Kingswood",2465.514,7850.027,2449.062,7845.370,"GRT 16 1028 Block Line Road Kingswood Drive Kitchener"],
  ["GR201","Ottawa and Fischer-Hallman",-218.923,6527.766,-201.944,6525.431,"GRT 201 4095 iXpress Ottawa Street South Fischer-Hallman Road Kitchener"],
  ["WCH","Waterloo City Hall",1362,1603,1351.3,1617.9,"Waterloo City Centre Regina Street South William Street"],
  ["SUN","Sun Life",1392.486,2257.801,1375.294,2272.404,"King Street South Union"],
  ["LVP","Luther Village on the Park",247.65,1023.02,257.30,1022.50,"Atrium Suites Sunshine Centre 139 141 Father David Bauer Drive Waterloo Park"],
  ["WMRC","Waterloo Memorial Recreation Complex",531.95817,1076.05681,524.282873,1076.673067,"101 Father David Bauer Drive Swimplex arena skating Community Pavilion Siskins"],
  ["DELTA","Delta Waterloo",777.05,1319.75,774.871,1320.744,"110 Erb Street West Delta Hotels Marriott Proof Kitchen + Lounge Barrel Yards"],
  ["BY","Barrel Yards",712.273,1138.737,715.819,1143.426,"Cooperage Onyx Staves 16 17 20 23 29 Barrel Yards Boulevard Silver Lake"],
  ["WMP","Westmount Place",-45.18,1266,-22.46,1240.97,"50 Westmount Road North Michaels plaza glass tower"],
  ["OT","OpenText Waterloo",-339.92691,-888.15422,-341.91594,-891.95436,"Open Text 275 Frank Tompa Drive David Johnston Research and Technology Park"],
  ["OTG","OpenText parking garage",-273.01613,-970.67836,-273.16403,-950.95892,"Open Text 275 Frank Tompa Drive north entrance ramp parking deck Research and Technology Park"],
  ["ACC","Accelerator Centre",-51.41036,-848.1492,-51.458,-841.92,"295 Hagey Boulevard David Johnston Research and Technology Park"],
  ["INNO","innoTECH Building",84.86,-844.17,84.83,-840.72,"Stantec 300 Hagey Boulevard Cora Research and Technology Park"],
  ["TJB","Toby Jenkins Applied Health Research Building",59.27,-937.07,57.48,-946.91,"340 Hagey Boulevard CCCARE University of Waterloo Research and Technology Park"],
  ["CORA","The Cora Building",-52.7,-1006.54,-52.7,-1013,"375 Hagey Boulevard Agfa Research and Technology Park solar carports"],
  ["RTV","R+T Park volleyball court",-117.4,-1066.1,-132.6,-1065.1,"375 Hagey Boulevard Cora sand beach volleyball patio Research and Technology Park"],
  ["WG","445 Wes Graham Way",-26.6645,-1147.3888,-34.1128,-1152.2808,"SAP David Johnston Research and Technology Park Hagey Boulevard"],
  ["RTG","R+T Park community space",403.83,-1070.54,393.13,-1070.17,"430 Wes Graham Way Research and Technology Park ION The Passenger Laurel Trail seating"],
  ["EVOLV1","evolv1",319.210,-1052.450,319.25373,-1058.32942,"420 Wes Graham Way Research and Technology Park R&T solar carports"],
  ["FSQ","Factory Square",739.168,-1113.483,729.608,-1125.042,"451 Phillip Street Research and Technology Park"],
  ["UERB","University and Erb",-344,1474,-326.8,1460.1,"University Avenue West Erb Street West Westcourt GRT 5 29 202"],
  ["UKE","University and Keats",-263.5,916.25,-277,899,"303 Westcourt Place Keats Way University Avenue West GRT 29"],
  ["USUN","University and Sunview",893.75,160.75,923.6,176,"108 University Avenue West Sunview Street Lester VIP"],
  ["UALB","University and Albert",1026.75,160.25,1049,137,"203 Albert Street 222 Albert Street University Avenue West Gladiator Burger"],
  ["UHAZ","Veterans’ Green",1411,158.75,1429,146,"Veterans Green Hazel Street Maple Court University Avenue West Canadian Veterans Memorial"],
  ["UREG","University and Regina",1720.3,163.11,1716,145,"20 University Avenue East Regina Street North Williams Fresh Cafe Royal Paan"],
  ["UGL","University and Glenridge",2879.36,102.58,2860,116,"Glenridge Drive Glen Royal University Avenue East Carter Mayfield Forwell Trail GRT 202"],
  ["UWEB","University and Weber",2065.12,164.98,2098.87,178.22,"University Avenue East Weber Street North GRT 8 29 202"],
  ["CCW","Conestoga College Waterloo",2271.80664,165.35598,2272.06167,149.41751,"John W Tibbits campus Cowan 108 University Avenue East Marsland Drive GRT 202"],
  ["CCT","Masonry Centre",2388.29,10.72,2387.75,-2.21,"Conestoga College Waterloo trades roofing centre Marsland Drive"],
  ["CCM","Conestoga College Marsland",2498.59,-219.37,2512.72,-242.15,"330 332 Marsland Drive Waterloo campus test centre"],
  ["KWIL","King and William",1197.5,1727.75,1218,1744,"King Street South 136 William Street East Gildner Green Kuntz Lane 150"],
  ["KDUP","King and Dupont",1314.5,1252.75,1302,1271,"King Street North Dupont Street Princess clock tower Uptown Waterloo Hotel"],
  ["KYOU","King and Young",1364,1022.25,1376,1001,"King Street North Young Street East Bridgeport Central Ethel's Lounge"],
  ["KNOE","King and Noecker",1453.5,709.75,1469,694,"King Street North Noecker Street K2 St Sophia ONE28"],
  ["KUNI","King and University",1619,190.5,1635,175,"King Street North University Avenue Laurier University Pharmacy City Pizza"],
  ["KHI","King and Hickory",1683.5,-43,1702,-31,"King Street North Hickory Street Columbia"],
  ["KCOL","King and Columbia",1836.264,-486.461,1840.828,-497.605,"King Street North Columbia Street"],
  ["KWEB","King and Weber",1940.29,-817.503,1927.754,-787.921,"King Street North Weber Street Farm Boy Goodwill"],
  ["KDL","King Street dealerships",2044.474,-1150.398,2042.332,-1186.717,"King Street North car lots"],
  ["K85","King and Highway 85",2178.044,-1575.916,2198.047,-1638.838,"King Street North Conestoga Parkway"],
  ["KWASH","King Street car wash",2269.353,-1889.049,2235.941,-1918.741,"567 King Street North"],
  ["KNP","King Northfield Plaza",2257.46,-2681.9,2253.52,-2689.72,"583 King Street North Northfield Drive West Ye's"],
  ["KNL","King and Northland",2227.437,-3017.617,2276.459,-3045.548,"King Street North Northland Road"],
  ["KBR","King and Bridge",2055.885,-3730.264,2049.273,-3759.528,"King Street North Bridge Street"],
  ["KMG","King and Martin Grove",1988.11,-3991.17,1983.69,-3966.98,"King Street North Martin Grove Road Highway 85 Bridge Street West Woolwich"],
].map(([id, name, x, z, u, v, aliases]) => ({
  id, name, x, z, aliases, angle: Math.atan2(x-u, z-v), streetStop: true,
}));

// Each frame specifies a centre, width and height in metres.
export const districts = {
  Campus: [48, -28, 1210, 1170],
  Plaza: [529, 103, 410, 313],
  Park: [572, 867, 1180, 908],
  Laurier: [1430, 261, 690, 620],
  Uptown: [1240, 1430, 666, 739],
  Bridgeport: [2020, 1100, 528, 432],
  Conestoga: [2540, -2040, 736, 768],
  Area: [1030, -614, 4200, 7120],
};

export function mapView(width, height) {
  const view = { width, height, x: 0, z: 0, scale: 1 };
  const [l, n, r, s] = cityExtent;
  const bound = (v, a, b) => Math.max(a, Math.min(v, b));
  function limit() {
    const dx = Math.min(width / (2 * view.scale), (r - l) / 2);
    const dz = Math.min(height / (2 * view.scale), (s - n) / 2);
    view.x = bound(view.x, l + dx, r - dx);
    view.z = bound(view.z, n + dz, s - dz);
  }
  function fit(x, z, w, h) {
    view.x = x;
    view.z = z;
    view.scale = Math.min(width / w, height / h);
    limit();
  }
  function at(u, v) {
    return {
      x: view.x + (u - width / 2) / view.scale,
      z: view.z + (v - height / 2) / view.scale,
    };
  }
  function move(point, u, v, scale = view.scale) {
    view.scale = bound(
      scale,
      Math.min(width / (r - l), height / (s - n)),
      Math.min(width, height) / 56,
    );
    view.x = point.x - (u - width / 2) / view.scale;
    view.z = point.z - (v - height / 2) / view.scale;
    limit();
  }
  function zoom(k, u = width / 2, v = height / 2) {
    move(at(u, v), u, v, view.scale * k);
  }
  return Object.assign(view, { fit, at, move, zoom });
}

// Pointer positions are CSS pixels. Hold the same map point under the
// cursor on a wheel zoom, or under the midpoint on a two-finger zoom.
export function mapGestures(canvas, view, refresh, pick) {
  const fingers = new Map();
  const local = (e) => {
    const box = canvas.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  const span = () => {
    const [a, b] = fingers.values();
    return b
      ? [
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])),
        ]
      : [...a, 1];
  };
  let from, point, initial, drag;
  function anchor() {
    from = span();
    point = view.at(...from);
    initial = view.scale;
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || fingers.size >= 2) return;
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, local(e));
    drag = fingers.size > 1;
    anchor();
  };
  canvas.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, local(e));
    const [u, v, d] = span();
    if (!drag && Math.hypot(u - from[0], v - from[1]) < 5) return;
    drag = true;
    view.move(point, u, v, (initial * d) / from[2]);
    refresh();
  };
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => {
        if (!fingers.delete(e.pointerId)) return;
        if (fingers.size) anchor();
        else if (!drag && e.type === "pointerup") pick(...local(e));
      };
  canvas.onwheel = (e) => {
    e.preventDefault();
    const delta =
      e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view.height : 1);
    view.zoom(
      Math.exp(-Math.max(-0.6, Math.min(0.6, delta * 0.0028))),
      ...local(e),
    );
    refresh();
  };
  canvas.onkeydown = (e) => {
    const arrows = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    if (arrows[e.key]) {
      const [x, z] = arrows[e.key];
      view.move(
        view,
        view.width * (0.5 - 0.16 * x),
        view.height * (0.5 - 0.16 * z),
      );
    } else if (e.key === "+" || e.key === "=") view.zoom(1.6);
    else if (e.key === "-") view.zoom(1 / 1.6);
    else return;
    e.preventDefault();
    refresh();
  };
}
