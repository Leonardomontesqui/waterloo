import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from "three";
import { gateTime, headway, northArrival } from "./ion.js";
import { halfLength } from "./rail.js";

// King, cross street, walk along King, walk across King.
const closed = [0, 0, 0, 0];
const main = [2, 0, 1, 0],
  clearMain = [2, 0, 0, 0],
  amberMain = [1, 0, 0, 0];
const side = [0, 2, 0, 1],
  clearSide = [0, 2, 0, 0],
  amberSide = [0, 1, 0, 0];

function junction(south, north, a, b, at) {
  function pass(trip, v, offset) {
    const { line } = trip;
    return trip.phaseAt(line[at](v) + offset);
  }
  const first = pass(south, a, -halfLength);
  const last = pass(south, b, halfLength);
  const back = northArrival - pass(north, b, halfLength);
  const tail = northArrival - pass(north, a, -halfLength);
  // Combine the nearest pair of passes into one King green. Cross
  // traffic and pedestrians can use the longer gap between trains.
  const shift = headway * Math.round((first + last - back - tail) / (2 * headway));
  const start = Math.min(first, back + shift),
    end = Math.max(last, tail + shift);
  const centre = (start + end) / 2,
    width = Math.max(24, (end - start) / 2 + 4);
  return cycle(centre, width);
}

function cycle(centre, width) {
  return (clock) => {
    const t = gateTime(clock - centre);
    if (t < -width - 15) return side;
    if (t < -width - 7) return clearSide;
    if (t < -width - 3) return amberSide;
    if (t < -width) return closed;
    if (t < width - 8) return main;
    if (t < width) return clearMain;
    if (t < width + 4) return amberMain;
    return t < width + 7 ? closed : side;
  };
}

const crossings = [
  ["kingJohn", 146, 173, "allenAt"],
  ["kingUnion", 340, 375, "allenAt"],
  ["kingMountHope", -75, -53, "hospitalAt"],
  ["kingPine", 81, 112, "hospitalAt"],
  ["kingHospital", 147, 176, "hospitalAt"],
  ["kingGarage", 232, 256, "hospitalAt"],
  // Past the turnback, favour the two scheduled passes of route 7.
  ["kingKci", 18, 28],
  ["kingAgnes", 19, 30],
  ["kingWellington", 65, 28],
];
const states = Object.fromEntries(crossings.map(([key]) => [key, closed]));
let version = 0, route, phases, last;
export function allenSignals(clock, trips) {
  if (route !== trips) {
    phases = crossings.map(([, a, b, at]) =>
      at ? junction(trips[0], trips[1], a, b, at) : cycle(a, b),
    );
    route = trips;
  } else if (last === clock) return states;
  last = clock;
  for (let i = 0; i < phases.length; i++) {
    const key = crossings[i][0], state = phases[i](clock);
    if (states[key] !== state) {
      states[key] = state;
      version++;
    }
  }
  return states;
}

let lenses;
export function signalFaces(group, map) {
  // Each coloured lens or walker occupies an adjacent atlas cell.
  // Keep the faces in a single batch as the tile streams in and out.
  const positions = [],
    coords = [],
    indices = [],
    heads = [];
  function lamp(crossing, column, a, b, y, top) {
    const start = positions.length / 3,
      walk = column >= 2;
    const x = walk ? 1154 : 1798,
      w = walk ? 124 : 80;
    const lo = (walk ? 874 : 734) / 1024,
      hi = (walk ? 746 : 518) / 1024;
    positions.push(a[0], y, a[1], b[0], y, b[1], b[0], top, b[1], a[0], top, a[1]);
    coords.push(x / 2048, lo, (x + w) / 2048, lo, (x + w) / 2048, hi, x / 2048, hi);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    heads.push({ crossing, column, start, x, w });
  }

  function finish() {
    const geometry = new BufferGeometry();
    const uv = new Float32BufferAttribute(coords, 2);
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", uv);
    geometry.setIndex(indices);
    lenses ??= new MeshBasicMaterial({ map });
    const mesh = new Mesh(geometry, lenses);
    mesh.name = "King Street signal faces";
    let shown;
    mesh.onBeforeRender = () => {
      if (shown === version) return;
      shown = version;
      for (const { crossing, column, start, x, w } of heads) {
        const u = x + states[crossing][column] * (w + 4);
        uv.setX(start, u / 2048);
        uv.setX(start + 1, (u + w) / 2048);
        uv.setX(start + 2, (u + w) / 2048);
        uv.setX(start + 3, u / 2048);
      }
      uv.needsUpdate = true;
    };
    group.add(mesh);
  }
  return { lamp, finish };
}
