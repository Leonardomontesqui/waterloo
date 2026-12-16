import { bendCentre } from "./south-bend-stations.js";
import { environmentRing } from "./environment-grade.js";
import { createCar } from "./car-model.js";
import { createBus, lfs } from "./bus-model.js";
import { asset } from "./asset.js";
import { axlePlane } from "./parking-grade.js";
import { groundY } from "./motion.js";
import { weberDeck } from "./weber-bridge.js";
import { bridgeLevel } from "./university-bridge.js";
import { accessDistance } from "./driving.js";
import { busActions } from "./bus-ride.js";
import { busService } from "./bus-service.js";
import { busSignals } from "./bus-crossings.js";

// Ring Road centre line, in driving order with Davis on the right. The
// Tutte junction, Davis, E3 and south Ring follow the painted centre stripe.
// prettier-ignore
const centre=[[276.83,-248.82],[277.379,-230.184],[277.59,-213.11],[277.58,-192.731],[279.442,-169.53],[279.83,-166.27],[280.342,-161.08],[281.121,-153.76],[281.393,-150.95],[282.244,-142.12],[282.429,-140.32],[283.534,-130.12],[284.513,-122.61],[285.024,-119.18],[286.599,-109.47],[287.214,-105.64],[288.323,-99.27],[290.625,-86.41],[291.314,-82.48],[291.742,-80.03],[292.954,-73.44],[294.001,-68.42],[296.021,-59.42],[296.394,-57.75],[298.357,-49.31],[300.035,-42.18],[300.269,-41.23],[301.541,-36.484],[301.887,-34.422],[306.935,-14.247],[307.576,-11.904],[308.039,-10.231],[309.563,-4.847],[311.239,1.09],[312.954,7.11],[314.718,13.01],[316.039,17.621],[316.91,20.33],[317.728,22.812],[323.186,37.981],[323.907,39.64],[326.023,45.38],[327.618,49.689],[328.626,52.36],[331.25,59.41],[332.42,62.46],[337.84,77.01],[343.596,90.989],[351.47,109.223],[358.228,125.129],[363.121,135.882],[372.912,157.612],[382.071,177.643],[385.205,184.479],[388.155,191.507],[390.186,198.43],[391.032,205.133],[390.918,212.378],[390.183,220.06],[387.942,230.094],[385.543,236.748],[382.691,242.588],[378.683,248.826],[374.741,253.569],[370.614,257.617],[366.18,261.16],[355.91,269.05],[336.64,284.38],[331.89,288.24],[321.18,296.48],[300.98,310.12],[280.98,320],[259.72,327.53],[247.185,332.049],[237.223,335.776],[227.864,339.184],[219.611,342.596],[216.63,344.285],[205.956,348.547],[196.328,352.603],[190.209,355.491],[183.849,359.413],[178.072,363.154],[174.591,365.754],[168.32,371.354],[160.596,378.653],[143.77,394.634],[126.824,410.833],[106.358,430.37],[79.438,456.077],[50.67,483.47],[41.116,492.589],[29.562,503.482],[21.772,510.983],[10.177,522.156],[1.271,530.398],[-3.477,534.615],...bendCentre,...environmentRing.slice().reverse().map(([z,x])=>[x,z]),[-102.59,235.15],[-96.43,217.39],[-89.29,197.84],[-82.63,177.33],[-78.44,164.28],[-74.61,151.22],[-71.18,138.84],[-69.01,126.65],[-66.27,105.67],[-63.71,85.38],[-61.32,66.8],[-59.87,55.39],[-58.4,45.81],[-57.22,36.03],[-55.46,20.88],[-54.56,11.52],[-54.13,4.15],[-54.11,-1.78],[-54.9,-8.13],[-55.98,-13.16],[-58.95,-21.17],[-62.36,-27.85],[-65.28,-32.75],[-67.87,-36.06],[-70.95,-40.06],[-74.34,-43.7],[-80.56,-50.16],[-94.28,-63.23],[-111.20,-79.94],[-129.72,-98.46],[-153.19,-122.13],[-178.02,-147.24],[-189.38,-158.74],[-200.77,-170.36],[-204.21,-175.25],[-206.6,-179.94],[-208.85,-183.09],[-211.29,-186.57],[-215.59,-193.48],[-218.99,-200.06],[-221.97,-207.32],[-224.5,-215],[-226.58,-222.71],[-228.14,-229.5],[-229.1,-238.01],[-229.47,-245.61],[-229.32,-255.12],[-228.28,-263.76],[-226.95,-271.83],[-226.09,-277.52],[-225.12,-283.18],[-224.22,-287.65],[-221.88,-293.87],[-214.97,-308.81],[-201.8,-329.89],[-192.88,-341.18],[-178.77,-353.71],[-165.12,-361.46],[-162.05,-363.22],[-144.75,-370.04],[-141.94,-371.15],[-121.61,-375.55],[-85.72,-376.47],[-13,-374.02],[-9.61,-373.98],[5.08,-373.55],[24.11,-373.84],[39.69,-374.24],[42.24,-374.3],[44.79,-374.37],[48.74,-374.29],[53.83,-374.18],[63.31,-374.24],[77.919,-374.642],[94.63,-374.668],[109.41,-374.581],[117.26,-374.55],[157.66,-374.313],[190.767,-374.15],[201.61,-374.082],[207.806,-373.91],[215.02,-372.791],[222.981,-370.873],[229.904,-368.384],[236.415,-365.147],[242.534,-361.912],[249.696,-358.09],[257.762,-350.542],[262.753,-344.446],[267.802,-336.717],[271.688,-328.434],[274.584,-319.831],[275.842,-313.502],[276.815,-305.717],[277.108,-298.767],[277.009,-284.241],[276.867,-260.078],[276.84,-252.72]];
// Marked and mapped crossings: centre and half width along the road.
// prettier-ignore
export const crossings=[[277.64,-187.51,2.4],[278.72,-172.45,2.4],[302.2,-31.4,3],[306.5,-16.2,2.5],[320.3,30,3.6],[382.071,177.643,1.83],[387.942,230.094,1.94],[216.73,345.21,2],[177.91,363.14,2],[106.42,430.44,2],[41.03,492.7,2],[10.22,522.16,2.5],[-120.8,477.5,2],[-141.5,366.6,2],[-118.8,281.6,2],[-114.5,269.7,2],[-89.9,199,2],[-61.3,66.8,2],[-58.4,45.8,2],[-54.7,10.5,2],[-65.4,-32.9,2],[-71,-40.1,2],[-189.38,-158.74,2.121],[-226.8,-279.9,2],[-178.8,-353.7,2],[-144.8,-370,2],[-9.6,-374,2],[39.7,-374.2,2],[63.3,-374.2,2],[109.4,-374.4,2],[117.3,-374.3,2],[249.696,-358.09,2.108]];
// The Davis Centre stop: bus centre beside the shelter, with the bay
// taper inside the painted BUS ONLY lane.
export const busStop = [288.27, -68.53];

export const laneOffset = 1.85;
export const roadHalf = 4.2;
export const stuckLimit = 30;
const lateral = 1.4,
  slowest = 4.2,
  comfort = 2.6,
  hardest = 8.5;

const mod = (a, n) => ((a % n) + n) % n;
const signed = (a, n) => mod(a + n / 2, n) - n / 2;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const smooth = (t) => t * t * (3 - 2 * t);

export function ringRoad(points = centre, spacing = 1) {
  const m = points.length;
  let total = 0;
  const acc = [0];
  for (let i = 0; i < m; i++) {
    const [x, z] = points[i],
      [u, v] = points[(i + 1) % m];
    total += Math.hypot(u - x, v - z);
    acc.push(total);
  }
  const n = Math.round(total / spacing),
    ds = total / n;
  let x = new Float64Array(n),
    z = new Float64Array(n);
  for (let i = 0, k = 0; i < n; i++) {
    const s = i * ds;
    while (acc[k + 1] < s) k++;
    const f = (s - acc[k]) / (acc[k + 1] - acc[k] || 1);
    const a = points[k],
      b = points[(k + 1) % m];
    x[i] = a[0] + (b[0] - a[0]) * f;
    z[i] = a[1] + (b[1] - a[1]) * f;
  }
  const reach = Math.max(1, Math.round(3 / ds));
  for (let pass = 0; pass < 6; pass++) {
    const X = new Float64Array(n),
      Z = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const a = mod(i - reach, n),
        b = mod(i + reach, n);
      X[i] = (x[a] + 2 * x[i] + x[b]) / 4;
      Z[i] = (z[a] + 2 * z[i] + z[b]) / 4;
    }
    x = X;
    z = Z;
  }
  const tx = new Float64Array(n),
    tz = new Float64Array(n),
    k = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n),
      b = mod(i + 1, n);
    const dx = x[b] - x[a],
      dz = z[b] - z[a],
      l = Math.hypot(dx, dz) || 1;
    tx[i] = dx / l;
    tz[i] = dz / l;
  }
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n),
      b = mod(i + 1, n);
    k[i] = Math.abs(tx[a] * tz[b] - tz[a] * tx[b]) / (2 * ds);
  }
  const cell = 8,
    grid = new Map();
  const key = (i, j) => i * 100003 + j;
  for (let i = 0; i < n; i++)
    for (let a = Math.floor((x[i] - 10) / cell); a <= (x[i] + 10) / cell; a++)
      for (
        let b = Math.floor((z[i] - 10) / cell);
        b <= (z[i] + 10) / cell;
        b++
      ) {
        const id = key(a, b);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(i);
      }
  function point(s) {
    const f = mod(s, total) / ds,
      i = Math.floor(f) % n,
      j = (i + 1) % n,
      w = f - Math.floor(f);
    const px = tx[i] + (tx[j] - tx[i]) * w,
      pz = tz[i] + (tz[j] - tz[i]) * w,
      l = Math.hypot(px, pz) || 1;
    return {
      x: x[i] + (x[j] - x[i]) * w,
      z: z[i] + (z[j] - z[i]) * w,
      tx: px / l,
      tz: pz / l,
    };
  }
  // Station along the centre line and offset to the right of the
  // driving order. Null away from the road.
  function locate(px, pz) {
    const list = grid.get(key(Math.floor(px / cell), Math.floor(pz / cell)));
    if (!list) return null;
    let best = -1,
      d = Infinity;
    for (const i of list) {
      const e = (x[i] - px) ** 2 + (z[i] - pz) ** 2;
      if (e < d) {
        d = e;
        best = i;
      }
    }
    if (d > 144) return null;
    const along = (px - x[best]) * tx[best] + (pz - z[best]) * tz[best];
    const lat = (px - x[best]) * -tz[best] + (pz - z[best]) * tx[best];
    return {
      s: mod(best * ds + along, total),
      lat,
      tx: tx[best],
      tz: tz[best],
    };
  }
  const window = Math.round(9 / ds);
  const bend = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let most = 0;
    for (let j = -window; j <= window; j++)
      most = Math.max(most, k[mod(i + j, n)]);
    bend[i] = most;
  }
  return { n, ds, length: total, x, z, tx, tz, k, bend, point, locate };
}

// A lane is the road seen in one direction. Its parameter u grows in the
// direction of travel and maps to the centre-line station.
function lane(road, dir) {
  const { length: L } = road;
  const station = (u) => (dir > 0 ? mod(u, L) : mod(-u, L));
  return {
    dir,
    road,
    station,
    param: (s) => (dir > 0 ? mod(s, L) : mod(-s, L)),
    bend: (u) => road.bend[Math.round(station(u) / road.ds) % road.n],
    at(u, offset = 0) {
      const p = road.point(station(u));
      const fx = dir * p.tx,
        fz = dir * p.tz,
        side = laneOffset + offset;
      return { x: p.x - fz * side, z: p.z + fx * side, fx, fz };
    },
  };
}

// Speeds and a timetable for one kind of vehicle in one lane. Every
// client reads the same position from the shared clock.
function timetable(track, { cruise, accel, stops = [], dwell = 0, bay }) {
  const { road } = track,
    { n, ds } = road;
  const v = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    const u = j * ds;
    v[j] = Math.min(
      cruise,
      Math.max(slowest, Math.sqrt(lateral / Math.max(track.bend(u), 1e-5))),
    );
    if (bay && bay(u) > 0.05) v[j] = Math.min(v[j], 6.5);
  }
  const stopsAt = new Map();
  for (const stop of stops) {
    const at = Math.round(stop.u / ds) % n;
    stopsAt.set(at, stop);
    v[at] = 0;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let j = n - 1; j >= 0; j--)
      v[j] = Math.min(v[j], Math.sqrt(v[(j + 1) % n] ** 2 + 2 * 1.2 * ds));
    for (let j = 0; j < n; j++)
      v[j] = Math.min(v[j], Math.sqrt(v[mod(j - 1, n)] ** 2 + 2 * accel * ds));
  }
  const arrive = new Float64Array(n + 1),
    leave = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    leave[j] = arrive[j] + (stopsAt.has(j) ? dwell : 0);
    arrive[j + 1] = leave[j] + (2 * ds) / Math.max(0.2, v[j] + v[(j + 1) % n]);
  }
  const lap = arrive[n];
  function sample(t) {
    const laps = Math.floor(t / lap),
      r = t - laps * lap;
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (arrive[mid] <= r) lo = mid;
      else hi = mid;
    }
    const base = laps * road.length;
    if (r < leave[lo])
      return { u: base + stopsAt.get(lo).u, v: 0, waiting: r - arrive[lo] };
    const span = arrive[lo + 1] - leave[lo];
    // A bay falls between the metre samples. Both adjoining intervals
    // must meet the same doorway, including a join just after departure.
    const start = stopsAt.get(lo)?.u ?? lo * ds;
    const end = stopsAt.get(lo + 1)?.u ?? (lo + 1) * ds;
    return {
      u: base + start + ((end - start) * (r - leave[lo])) / span,
      v: (end - start) / span,
    };
  }
  const speed = (u) => {
    const f = mod(u, road.length) / ds,
      i = Math.floor(f) % n;
    return v[i] + (v[(i + 1) % n] - v[i]) * (f - Math.floor(f));
  };
  const when = (u) => leave[Math.round(mod(u, road.length) / ds) % n];
  return { lap, sample, speed, when, v };
}

const kinds = {
  car: {
    width: 1.85,
    cruise: 10.5,
    accel: 1.5,
    front: 1.4,
    rear: -1.4,
    height: 1.6,
  },
  bus: {
    ...lfs,
    cruise: 10.5,
    accel: 0.9,
  },
};

export function trafficPlan({
  road = ringRoad(),
  cars = 3,
  buses = 2,
  dwell = 14,
} = {}) {
  const L = road.length;
  const ahead = lane(road, 1),
    back = lane(road, -1);
  // Body centres at the curbs, not the GTFS flag or the shelter roof.
  // The four stations describe the lead-in, level boarding area and return
  // measured along the direction of travel. The steering axle enters first.
  const stops = [];
  function berth(id, point, [enter, level, leave, end]) {
    const site = road.locate(...point);
    if (!site) return;
    stops.push({
      id,
      u: ahead.param(site.s),
      depth: site.lat - laneOffset,
      enter,
      level,
      leave,
      end,
    });
  }
  berth(1123, busStop, [-40, -20, 9, 24]);
  berth(2515, [158.175, 373.9], [-28, -4, 4, 20.7]);
  berth(2516, [-131.24, 332.92], [-25, -7, 11, 29]);
  berth(2530, [-51.482, 27.708], [-22.5, -1.5, 2.25, 22]);
  berth(2518, [-200.586, -322.057], [-20, -4, 0, 16]);
  berth(2519, [4.07, -368.455], [-20, -2.94, 11, 42]);
  const stopU = stops[0]?.u;
  const bay = (u) => {
    for (const stop of stops) {
      const d = signed(u - stop.u, L);
      if (d < stop.enter || d > stop.end) continue;
      const { depth, level, enter, leave, end } = stop;
      if (d < level) return depth * smooth((d - enter) / (level - enter));
      if (d > leave) return depth * smooth((end - d) / (end - leave));
      return depth;
    }
    return 0;
  };
  function nearby(u) {
    return stops.find((stop) => Math.abs(signed(stop.u - u, L)) < 150);
  }
  ahead.bay = bay;
  const carTable = timetable(ahead, kinds.car);
  const backTable = timetable(back, kinds.car);
  const busTable = timetable(ahead, { ...kinds.bus, stops, dwell, bay });
  const lanes = [ahead, back];
  for (const track of lanes)
    track.crossings = crossings
      .map(([x, z, half]) => {
        const at = road.locate(x, z);
        return at && { u: track.param(at.s), half };
      })
      .filter(Boolean);
  const vehicles = [];
  const add = (kind, track, table, phase, length) =>
    vehicles.push({
      id: vehicles.length,
      kind,
      lane: track,
      table,
      phase,
      length: length ?? kinds[kind].length,
      ...kinds[kind],
      u: 0,
      v: 0,
      offset: 0,
      travel: 0,
      wait: 0,
      stuck: 0,
      gone: false,
      dwell: 0,
      served: false,
      brake: false,
      hard: false,
      started: false,
    });
  for (let i = 0; i < cars; i++)
    add(
      "car",
      ahead,
      carTable,
      ((i + 0.37) / cars) * carTable.lap,
      4.62 + 0.16 * (i % 2),
    );
  for (let i = 0; i < cars; i++)
    add(
      "car",
      back,
      backTable,
      ((i + 0.12) / cars) * backTable.lap,
      4.62 + 0.16 * ((i + 1) % 2),
    );
  for (let i = 0; i < buses; i++)
    add("bus", ahead, busTable, (i / buses) * busTable.lap);

  function settle(car, clock) {
    const s = car.table.sample(clock + car.phase);
    car.u = mod(s.u, L);
    car.v = s.v;
    car.offset = car.kind === "bus" ? bay(car.u) : 0;
    if (car.kind !== "bus") return;
    const berth = nearby(car.u);
    const past = berth && signed(car.u - berth.u, L);
    car.served = past >= 0 && past < 60 && s.waiting === undefined;
    car.dwell = s.waiting ?? 0;
    car.hold = dwell;
    car.open = 0;
  }
  // Cars and buses have different lap times. At join time their two
  // timetable samples can coincide. Start in the widest gap, then work
  // back through each queue, including a queue straddling station zero.
  function startFleet(clock) {
    for (const car of vehicles) {
      settle(car, clock);
      car.started = true;
    }
    for (const lane of lanes) {
      const queue = vehicles
        .filter((car) => car.lane === lane)
        .sort((a, b) => a.u - b.u || a.id - b.id);
      const count = queue.length;
      if (count < 2) continue;
      let first = count - 1;
      let largest = L + queue[0].u - queue[first].u;
      for (let i = 0; i < count - 1; i++) {
        const space = queue[i + 1].u - queue[i].u;
        if (space > largest) {
          largest = space;
          first = i;
        }
      }
      let lead = queue[first],
        position = lead.u;
      for (let k = 1; k < count; k++) {
        const car = queue[mod(first - k, count)];
        const target = car.u - (k > first ? L : 0);
        const limit = position - (lead.length + car.length) / 2 - 2.4;
        position = target;
        if (
          car.served ||
          lead.served ||
          Math.abs(car.offset - lead.offset) <
            (car.width + lead.width) / 2 + 0.3
        ) {
          position = Math.min(target, limit);
          car.u = mod(position, L);
          if (car.kind === "bus") {
            car.offset = bay(car.u);
            if (position < target) {
              car.dwell = 0;
              car.served = false;
            }
          }
          car.v = Math.min(
            car.v,
            Math.sqrt(lead.v ** 2 + 2 * comfort * (limit - position)),
          );
        }
        lead = car;
      }
    }
  }
  // Where a body stands: front and rear axles follow the lane, and the
  // centre sits between them, so a long bus cuts inside a bend.
  function pose(car) {
    const { lane: track } = car;
    const off = (u) => (car.kind === "bus" ? (track.bay?.(u) ?? 0) : 0);
    const f = track.at(car.u + car.front, off(car.u + car.front)),
      r = track.at(car.u + car.rear, off(car.u + car.rear));
    const dx = f.x - r.x,
      dz = f.z - r.z,
      l = Math.hypot(dx, dz) || 1;
    const angle = Math.atan2(dx, dz);
    // The front tyres follow the bend of the pull-out, even on a
    // straight road. A positive lane offset points to the vehicle's right.
    const axle = car.u + car.front;
    const turn =
      Math.atan2(f.fx, f.fz) - Math.atan(off(axle + 0.5) - off(axle - 0.5));
    return {
      x: r.x - (dx / l) * car.rear,
      z: r.z - (dz / l) * car.rear,
      angle,
      steer: Math.atan2(Math.sin(turn - angle), Math.cos(turn - angle)),
    };
  }
  function survey(list) {
    const found = [];
    for (const o of list) {
      const at = road.locate(o.x, o.z);
      if (!at) continue;
      const vx = o.vx ?? 0,
        vz = o.vz ?? 0;
      found.push({
        ...o,
        s: at.s,
        lat: at.lat,
        vlat: vx * -at.tz + vz * at.tx,
        vs: vx * at.tx + vz * at.tz,
        face:
          o.angle === undefined
            ? 0
            : Math.sin(o.angle) * -at.tz + Math.cos(o.angle) * at.tx,
      });
    }
    return found;
  }
  function limit(car, free, lead = 0) {
    return Math.sqrt(
      Math.max(0, 2 * comfort * free + lead * lead * (comfort / 3.5)),
    );
  }
  function watch(car, others, seen) {
    const { lane: track } = car,
      dir = track.dir;
    let safe = Infinity,
      blocker = null,
      urgent = false;
    const look = Math.max(20, (car.v * car.v) / (2 * comfort) + 16);
    const centreLat = laneOffset + car.offset;
    const take = (v, who, sudden) => {
      if (v < safe) {
        safe = v;
        blocker = who;
        urgent = sudden;
      }
    };
    for (const o of others) {
      if (o === car || o.gone || o.lane !== track) continue;
      const gap = mod(o.u - car.u, L);
      if (gap > look + 20 || gap <= 0) continue;
      // Once a bus starts merging out of its bay, reserve the through
      // lane for both its leader and its follower, including on clock join.
      const side = o.served ? 0 : o.offset;
      if (
        Math.abs(side - (car.served ? 0 : car.offset)) >
        (o.width + car.width) / 2 + 0.3
      )
        continue;
      const free = gap - (o.length + car.length) / 2 - 2.4;
      take(limit(car, free, o.v), o, false);
    }
    for (const o of seen) {
      const u = track.param(o.s),
        along = signed(u - car.u, L),
        lat = dir * o.lat,
        vlat = dir * o.vlat;
      if (along < -car.length / 2 || along > look) continue;
      // Someone standing on the platform just outside a closed door
      // isn't in the lane. Keep the extra buffer for a person stepping in.
      const atPlatform =
        car.kind === "bus" &&
        car.offset > 1 &&
        lat > centreLat &&
        o.still &&
        !o.car;
      const half = car.width / 2 + o.r + (atPlatform ? 0 : 0.35);
      const reach = clamp(
        (along - car.length / 2) / Math.max(car.v, 2),
        0,
        1.8,
      );
      const lo = Math.min(lat, lat + vlat * reach),
        hi = Math.max(lat, lat + vlat * reach);
      if (hi > centreLat - half && lo < centreLat + half) {
        const free = along - car.length / 2 - o.r - (o.car ? 2.2 : 1.5);
        const lead = o.car ? Math.max(0, dir * o.vs) : 0;
        take(limit(car, free, lead), o, true);
      }
      if (o.car) continue;
      for (const c of track.crossings) {
        const ahead = mod(c.u - car.u, L) - car.length / 2;
        if (ahead < -0.5 || ahead > look + 6) continue;
        if (Math.abs(signed(u - c.u, L)) > c.half + 0.9) continue;
        const side = Math.sign(lat) || 1,
          edge = Math.abs(lat);
        const onRoad = edge < roadHalf;
        const stepping =
          edge < roadHalf + 2.3 &&
          (side * vlat < -0.25 ||
            (o.still && edge < roadHalf + 1.3 && side * dir * o.face < -0.5));
        if (!onRoad && !stepping) continue;
        const free = ahead - c.half - 1.2;
        if (free < (car.v * car.v) / (2 * 6) - 0.5 && !onRoad) continue;
        take(limit(car, Math.max(0, free)), o, false);
      }
    }
    if (car.kind === "bus" && !car.served) {
      const berth = nearby(car.u);
      const gap = berth && signed(berth.u - car.u, L);
      if (gap > -0.6 && gap < 140)
        take(car.dwell > 0 ? 0 : limit(car, Math.max(0, gap)), null, false);
    }
    return { safe, blocker, urgent };
  }
  function clearBehind(bus) {
    for (const o of vehicles) {
      if (o === bus || o.gone || o.lane !== bus.lane || o.offset > 1.5)
        continue;
      const d = signed(o.u - bus.u, L);
      if (d > -24 && d < 9) return false;
    }
    return true;
  }
  function step(
    dt,
    clock,
    obstacles = [],
    near = () => true,
    far = () => false,
    unseen = () => true,
  ) {
    const seen = survey(obstacles);
    const events = [];
    if (vehicles.length && !vehicles[0].started) startFleet(clock);
    const plans = vehicles.map((car) => {
      const s = car.table.sample(clock + car.phase);
      if (car.gone) {
        if (unseen(car, s.u)) {
          settle(car, clock);
          car.gone = false;
          car.stuck = 0;
        }
        return null;
      }
      let e = signed(s.u - car.u, L);
      const remote = far(car, s.u);
      if (remote === "snap" && Math.abs(e) > 40) {
        settle(car, clock);
        e = 0;
      }
      const here = car.table.speed(car.u);
      const top = remote ? 1.7 * here + 1 : Math.min(13, 1.2 * here + 0.6);
      const goal = clamp(s.v + 0.3 * e, 0.6 * here, top);
      const view = watch(car, vehicles, near(car) ? seen : []);
      return { goal, waiting: s.waiting, ...view };
    });
    for (let i = 0; i < vehicles.length; i++) {
      if (!plans[i]) continue;
      const car = vehicles[i],
        { goal, waiting, safe, blocker, urgent } = plans[i];
      const before = car.v,
        target = Math.min(goal, safe);
      if (target >= car.v) car.v = Math.min(target, car.v + car.accel * dt);
      else {
        const rate = safe <= goal ? (urgent ? hardest : 5) : comfort;
        car.v = Math.max(target, car.v - rate * dt);
      }
      car.hard = before - car.v > 4.2 * dt;
      car.brake = before - car.v > 1.2 * dt || car.v < 0.3;
      car.u = mod(car.u + car.v * dt, L);
      car.travel += car.v * dt;
      car.offset = car.kind === "bus" ? bay(car.u) : 0;
      if (car.kind === "bus") {
        const berth = nearby(car.u);
        const gap = berth && signed(car.u - berth.u, L);
        if (!car.served && Math.abs(gap) < 0.7 && car.v < 0.2) {
          car.v = 0;
          // Hold to the clock when on time. Recover a delay by trimming
          // the wait, never by skipping the opening and closing cycle.
          if (!car.dwell)
            car.hold = Math.max(dwell * 0.6, dwell - (waiting ?? 0));
          car.dwell += dt;
          // Set the parking brake, hold the entrance, then let the leaves
          // settle against the seals before releasing the brake. Waiting for
          // a traffic gap after that must never restart the opening cycle.
          const release = car.hold;
          const phase = clamp(
            Math.min(
              (car.dwell - 0.32) / 1.12,
              (release - 0.32 - car.dwell) / 1.28,
            ),
            0,
            1,
          );
          car.open = smooth(phase);
          if (car.dwell >= release && clearBehind(car)) {
            car.served = true;
            car.dwell = 0;
            events.push({ car, type: "depart", stop: berth.id });
          }
        } else {
          car.dwell = 0;
          car.open = 0;
          if (car.served && (!berth || gap > 60 || gap < -1))
            car.served = false;
        }
      }
      if (blocker?.player && car.v < 0.4) {
        car.wait += dt;
        if (car.wait > 1.7) {
          car.wait = -1.3;
          events.push({ car, type: "horn", for: blocker });
        }
      } else car.wait = 0;
      car.stuck = car.v < 0.3 && !car.dwell ? car.stuck + dt : 0;
      if (car.stuck > stuckLimit) {
        car.gone = true;
        car.v = 0;
        car.brake = false;
        events.push({ car, type: "gone" });
      }
    }
    return events;
  }
  return {
    road,
    lanes,
    vehicles,
    stopU,
    stops,
    bay,
    step,
    pose,
    settle,
    tables: { car: carTable, back: backTable, bus: busTable },
  };
}

const paints = [0x294150, 0xc7cfce, 0x762526, 0x232a31, 0x697378, 0xddd9cc];

// At the overpass the same X/Z point can be a pedestrian in the
// gallery or a pedestrian on Ring Road. A new vehicle may also inherit
// the observer's height until its first tyre samples are available.
const onOverpass = ({ x, z, y }) => bridgeLevel(x, z, y) !== undefined;
const roadLevel = (x, z, h) =>
  weberDeck(x, z) ?? groundY(x, z, bridgeLevel(x, z, h) === undefined ? h : 0);

// The visible fleet. Every client runs the same timetable; yielding to
// local people only delays a vehicle until it catches up again.
export function roadTraffic(world, { mobile = false, tone, hit, alarm } = {}) {
  const plan = trafficPlan();
  const { vehicles } = plan;
  const show = mobile ? 95 : 150,
    sense = 130,
    solid = 70;
  const nearby = vehicles.filter((car) => car.kind === "bus");
  let buses, service;
  function release(car) {
    if (car.edge) {
      world.walls.remove(car.edge);
      car.edge = null;
    }
    car.mesh.root.visible = false;
  }
  update.loadBuses = (loader, cast) =>
    (buses ??= Promise.all([
      loader.loadAsync(asset("/art/GRT-LFS.glb")),
      fetch(asset("/grt.json"))
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([{ scene }, data]) => {
      let serial = 0;
      const make = () => {
        const model = createBus(scene, serial++ % 2, cast);
        model.root.visible = false;
        world.group.add(model.root);
        return model;
      };
      if (data) {
        service = busService(
          data,
          nearby,
          make,
          release,
          busSignals(world.track),
        );
        if (
          data.lines.some((line) => line.calls.some((call) => call[2] === 30))
        ) {
          // The city block continues off Ring Road through the terminal.
          // The short loop remains available when the street feed is missing.
          for (const car of nearby) vehicles.splice(vehicles.indexOf(car), 1);
          nearby.length = 0;
        }
      }
      for (const car of nearby) car.mesh = make();
    }));
  const struck = new WeakMap();
  const people = [];
  function sound(car, d) {
    const g = clamp(1 - d / 75, 0, 1);
    if (!tone || g < 0.04) return;
    const [a, b] = car.kind === "bus" ? [311, 370] : [415, 494];
    tone(a, 0.42, 0.05 * g, "sawtooth");
    tone(b, 0.42, 0.04 * g, "sawtooth");
  }
  function touch(car, pose, target, local) {
    const s = Math.sin(pose.angle),
      c = Math.cos(pose.angle);
    const dx = target.x - pose.x,
      dz = target.z - pose.z;
    const dir = car.v < 0 ? -1 : 1;
    const along = dir * (dx * s + dz * c),
      across = dx * c - dz * s;
    if (
      Math.abs(across) > car.width / 2 + 0.32 ||
      along < 0 ||
      along > car.length / 2 + 0.35
    )
      return;
    if (Math.abs((target.y ?? 0) - (car.y ?? 0)) > 1.6) return;
    const closing =
      Math.abs(car.v) - dir * ((target.vx ?? 0) * s + (target.vz ?? 0) * c);
    if (closing < 1.3) return;
    const now = performance.now();
    if (now - (struck.get(target) ?? -1e9) < 1500) return;
    struck.set(target, now);
    const side = Math.sign(across) || 1;
    const from = { x: pose.x, z: pose.z };
    if (local) hit?.(from, closing, side);
    else if (closing > 4.5) target.react?.(side, 100, from);
    else target.stumble?.(side, from, 2 + closing * 0.4, false);
    alarm?.(target.x, target.z);
  }
  function update(dt, p, clock, peers) {
    clock ??= Date.now() / 1000;
    const pedestrians = world.group.pedestrians ?? [];
    people.length = 0;
    const close = (o, r = sense + 20) =>
      Math.abs(o.x - p.x) < r && Math.abs(o.z - p.z) < r;
    if (!p.ion && !p.bus && !p.car && !p.indoor && !onOverpass(p))
      people.push({
        x: p.x,
        z: p.z,
        r: 0.35,
        vx: p.vx,
        vz: p.vz,
        angle: p.angle,
        still: p.speed < 0.3,
        player: true,
      });
    for (const n of pedestrians)
      if (close(n) && !onOverpass(n))
        people.push({
          x: n.x,
          z: n.z,
          r: n.down ? 0.9 : 0.32,
          vx: Math.sin(n.angle) * n.speed,
          vz: Math.cos(n.angle) * n.speed,
          angle: n.angle,
          still: n.speed < 0.2,
        });
    for (const peer of peers?.values?.() ?? [])
      if (
        peer.zone === "world" &&
        !peer.car &&
        close(peer) &&
        !onOverpass(peer) &&
        !peer.aboard
      )
        people.push({
          x: peer.x,
          z: peer.z,
          r: 0.35,
          vx: peer.vx,
          vz: peer.vz,
          angle: peer.angle,
          still: (peer.speed ?? 0) < 0.3,
          player: true,
        });
    const fleet = world.fleet;
    for (const car of fleet?.nearby?.(p, sense + 20) ?? fleet?.cars ?? []) {
      if (!close(car)) continue;
      const s = Math.sin(car.angle),
        c = Math.cos(car.angle),
        end = car.length / 2 - 0.95,
        v = car.driver ? (car.velocity ?? 0) : 0;
      for (const k of [-1, 0, 1])
        people.push({
          x: car.x + s * end * k,
          z: car.z + c * end * k,
          r: 0.95,
          vx: s * v,
          vz: c * v,
          car: true,
          player: !!car.driver,
        });
    }
    if (service) {
      const before = people.length;
      for (const car of vehicles) {
        if (!car.mesh?.root.visible || car.gone) continue;
        for (const f of [-1, 1]) {
          const end = f * (car.length / 2 - 0.95);
          people.push({
            x: car.x + Math.sin(car.angle) * end,
            z: car.z + Math.cos(car.angle) * end,
            y: car.y,
            r: 0.95,
            vx: Math.sin(car.angle) * car.v,
            vz: Math.cos(car.angle) * car.v,
          });
        }
      }
      service(clock, p, people);
      people.length = before;
      for (const car of nearby) {
        if (!car.line || car.x > 462 || car.x < -320 || Math.abs(car.z) > 620)
          continue;
        const vx = Math.sin(car.angle),
          vz = Math.cos(car.angle);
        for (const u of [-4.8, -2.4, 0, 2.4, 4.8])
          people.push({
            x: car.x + u * vx,
            z: car.z + u * vz,
            r: 1.3,
            car: true,
            vx: vx * car.v,
            vz: vz * car.v,
          });
      }
    }
    const range = (car) => {
      const at = plan.lane(car);
      return Math.hypot(at.x - p.x, at.z - p.z);
    };
    const events = plan.step(
      dt,
      clock,
      people,
      (car) => range(car) < sense,
      (car, u) => {
        if (range(car) < show + 20) return false;
        const at = car.lane.at(u);
        return Math.hypot(at.x - p.x, at.z - p.z) > show + 20 ? "snap" : true;
      },
      (car, u) => {
        const at = car.lane.at(u);
        return Math.hypot(at.x - p.x, at.z - p.z) > show + 20;
      },
    );
    for (let i = 0; i < vehicles.length + nearby.length; i++) {
      const car =
        i < vehicles.length ? vehicles[i] : nearby[i - vehicles.length];
      if (i >= vehicles.length && !car.line) continue;
      const pose = car.line ? car : plan.pose(car);
      const d = p.bus?.car === car ? 0 : Math.hypot(pose.x - p.x, pose.z - p.z);
      car.range = d;
      const seen = d < show && !!car.mesh && !car.gone;
      if (car.mesh) car.mesh.root.visible = seen;
      if (car.edge) {
        world.walls.remove(car.edge);
        car.edge = null;
      }
      if (!seen) continue;
      // The front overhang is shorter than the engine overhang. Sample the
      // actual axle midpoint, then bring the datum back to the body centre.
      const mid = (car.front + car.rear) / 2;
      const ground = axlePlane(
        pose.x + Math.sin(pose.angle) * mid,
        pose.z + Math.cos(pose.angle) * mid,
        pose.angle,
        roadLevel,
        (car.front - car.rear) / 2,
        car.y ?? (car.line ? 0 : p.y),
      );
      car.y = ground.height - mid * ground.forward + 0.02;
      Object.assign(car, {
        x: pose.x,
        z: pose.z,
        angle: pose.angle,
        slope: ground.slope,
      });
      car.mesh.detail?.(d, mobile);
      car.mesh.update({
        x: pose.x,
        y: car.y,
        z: pose.z,
        angle: pose.angle,
        slope: ground.slope,
        steer: pose.steer,
        travel: car.travel,
        brake: car.brake,
        open: car.open,
      });
      if (d < solid) {
        const r = car.width / 2,
          end = car.length / 2 - r,
          s = Math.sin(pose.angle),
          c = Math.cos(pose.angle);
        car.edge = world.walls
          .between(car.y - 0.38, car.y + car.height)
          .add(
            [pose.x - s * end, pose.z - c * end],
            [pose.x + s * end, pose.z + c * end],
            r,
          );
        car.edge.vehicle = true;
        if (car.v > 1.3) {
          if (!p.ion && !p.bus && !p.car && !p.down && !p.indoor)
            touch(car, pose, p, true);
          for (const n of pedestrians)
            if (
              !n.down &&
              Math.abs(n.x - pose.x) < 8 &&
              Math.abs(n.z - pose.z) < 8
            )
              touch(car, pose, n, false);
        }
      }
    }
    for (const car of fleet?.active ?? fleet?.cars ?? []) {
      const v = car.velocity ?? 0;
      if (!car.driver || Math.abs(v) < 1.3 || !close(car, 12)) continue;
      const body = { width: 1.82, length: car.length, y: car.y, v };
      if (car !== p.car && !p.ion && !p.bus && !p.car && !p.down && !p.indoor)
        touch(body, car, p, true);
      for (const n of pedestrians)
        if (!n.down && Math.abs(n.x - car.x) < 6 && Math.abs(n.z - car.z) < 6)
          touch(body, car, n, false);
    }
    for (const e of events)
      if (e.type === "horn") sound(e.car, e.car.range ?? Infinity);
    return events;
  }
  plan.lane = (car) => car.lane.at(car.u, car.offset);
  update.parked = (p, walls) => {
    let best = null,
      distance = Infinity;
    for (const car of vehicles) {
      if (car.kind !== "car" || car.gone || !car.mesh?.root.visible) continue;
      if (car.v > 2) continue;
      const d = accessDistance(p, car, walls);
      if (d < distance) {
        best = car;
        distance = d;
      }
    }
    return best;
  };
  update.take = (car) => {
    car.gone = true;
    car.v = 0;
    car.stuck = 0;
    car.mesh.root.visible = false;
    if (car.edge) world.walls.remove(car.edge);
    car.edge = null;
  };
  update.plan = plan;
  const ride = busActions(plan, nearby);
  Object.assign(update, ride);
  update.routes = () => service?.routes;
  update.label = (player) => ride.label(player) ?? service?.label(player);
  update.models = (sedan, suv) => {
    let i = 0;
    for (const car of vehicles) {
      if (car.kind !== "car") continue;
      const model = car.length > 4.7 ? suv : sedan;
      car.paint = paints[i % paints.length];
      car.label = car.length > 4.7 ? "SUV" : "sedan";
      car.mesh = createCar(
        { scene: model.scene, scenes: [model.scene, model.scenes?.[1]] },
        { length: car.length, paint: car.paint },
      );
      car.mesh.root.visible = false;
      world.group.add(car.mesh.root);
      i++;
    }
  };
  return update;
}
