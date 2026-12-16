import { CubicBezierCurve3, Vector3 } from "three";
import { trackSampler } from "./rail.js";
import { streetTrack } from "./ion-uptown.js";

function frame(name, x, z, angle, length, centre) {
  const dx = Math.sin(angle);
  const dz = Math.cos(angle);
  return {
    name,
    x,
    z,
    angle,
    dx,
    dz,
    length,
    centre,
    width: 4.6,
    offset: 3.81,
    deck: 0.48,
    point: (s, r = 0) => [x + s * dx + r * dz, z + s * dz - r * dx],
    location: (u, v) => [
      (u - x) * dx + (v - z) * dz,
      (u - x) * dz - (v - z) * dx,
    ],
  };
}

export const research = frame(
  "Research & Technology",
  459.896,
  -1134.7254,
  -0.406780711225,
  79.9,
  55.67,
);
export const northfield = frame(
  "Northfield",
  1361.472,
  -2615.93,
  -0.04301326287,
  77,
  23.05,
);

function bed(s) {
  return (
    0.024 +
    1.102 * Math.max(0, Math.min(1, (s + 76) / 68)) -
    0.0068 * Math.max(0, s - 9)
  );
}

// Conestoga's s increases into the terminal. Its two platforms flank the rails.
export const conestoga = {
  ...frame("Conestoga", 2405.85, -2208.75, -0.1114, 81.36, 22.8),
  width: 4.094,
  offset: 2.136,
  edge: 3.65,
  deck: bed(22.8) + 0.352,
  rise: (s) =>
    bed(s) + 0.352 * Math.max(0, Math.min(1, s / 5.9, (81.36 - s) / 8.51)),
};

function ease(u) {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
}

export function northfieldGrade(s) {
  return streetTrack * ease((-s - 9) / 18);
}

function grade(x, z) {
  if (x < 800) return streetTrack * ease(Math.min(-z - 1434, 1496 + z) / 18);
  if (x < 1400) return northfieldGrade(northfield.location(x, z)[0]);
  return streetTrack * (1 - ease(Math.min(x - 1580, 1695 - x) / 18));
}

function path(first, initial = 0) {
  const points = [first],
    distances = [initial];
  function add(x, z, y = grade(x, z)) {
    const p = new Vector3(x, y, z);
    const d = distances.at(-1) - points.at(-1).distanceTo(p);
    distances.push(d);
    points.push(p);
    return d;
  }
  function bend(
    a,
    b,
    c,
    d,
    x,
    z,
    samples,
    { rise, origin = points.at(-1) } = {},
  ) {
    const curve = new CubicBezierCurve3(
      origin,
      new Vector3(a, 0, b),
      new Vector3(c, 0, d),
      new Vector3(x, 0, z),
    );
    const p = new Vector3();
    for (let i = 1; i <= samples; i++) {
      const t = i / samples;
      curve.getPoint(t, p);
      add(p.x, p.z, rise?.(t));
    }
    return distances.at(-1);
  }
  return {
    add,
    bend,
    get end() {
      return points.at(-1);
    },
    get distance() {
      return distances.at(-1);
    },
    sampler: () => trackSampler(points.reverse(), distances.reverse()),
  };
}

// Bearings follow the spur away from campus. The running lines spread out
// before each island, then close to the narrower median on Northfield.
function spur(run, base, south) {
  const sign = south ? -1 : 1;
  const v = run.end.clone().sub(base.sample(0.2)).normalize();
  let previous = Math.atan2(v.x, -v.z);
  function fit(x, z, angle) {
    const p = run.end;
    const span = Math.hypot(p.x - x, p.z - z);
    const arm = span / 3;
    run.bend(
      p.x + arm * Math.sin(previous),
      p.z - arm * Math.cos(previous),
      x - arm * Math.sin(angle),
      z + arm * Math.cos(angle),
      x,
      z,
      Math.ceil(span),
    );
    previous = angle;
  }
  function tie(x, z, degrees, half) {
    const a = (degrees * Math.PI) / 180;
    fit(x + sign * half * Math.cos(a), z + sign * half * Math.sin(a), a);
  }
  function island(site) {
    const offset = site.offset * sign;
    fit(...site.point(84, offset), -site.angle);
    const stop = run.add(...site.point(site.centre, offset));
    run.add(...site.point(-4, offset));
    return stop;
  }
  tie(391.37, -963.19, 14.62, 3.16);
  tie(407.34, -1011.52, 21.24, 3.56);
  const stop = island(research);
  tie(480.97, -1182.6, 24.99, 3.54);
  tie(522.04, -1251.53, 36.44, 2.66);
  tie(678.6, -1463.1, 36.52, 2.63);
  tie(746.5, -1551.93, 39.82, 2.63);
  tie(843.79, -1654.85, 47.09, 2.63);
  tie(926.96, -1726.13, 50.41, 2.63);
  tie(1105.75, -1874.22, 50.68, 2.63);
  tie(1212.29, -1983.56, 35.89, 2.63);
  tie(1250.38, -2042.07, 30.38, 2.63);
  tie(1288.56, -2106.86, 28.46, 2.76);
  tie(1335.04, -2228.53, 13.43, 3.38);
  tie(1348.36, -2324.83, 2.61, 3.64);
  const north = island(northfield);
  const turn = south
    ? run.bend(
        1358.505,
        -2635.595,
        1358.956,
        -2646.542,
        1369.77,
        -2656.956,
        140,
      )
    : run.bend(1365.929, -2630.886, 1365.539, -2639.957, 1375, -2650.72, 120);
  if (south)
    run.bend(1382.022, -2668.754, 1394.455, -2667.245, 1408, -2667.146, 125);
  else run.bend(1385.866, -2663.083, 1399.439, -2662.936, 1408, -2662.874, 110);
  previous = (90.42 * Math.PI) / 180;
  tie(1480, -2664.41, 90.46, 2.136);
  tie(1575, -2660.54, 89.13, 2.136);
  tie(1728, -2663.37, 89.35, 2.136);
  tie(1904, -2663.38, 90.05, 2.136);
  tie(2155, -2661.79, 90, 2.136);
  fit(
    2230.4,
    south ? -2665.416 : -2660.643,
    Math.PI / 2 - (south ? 0.02797 : 0.04588),
  );
  return {
    research: stop,
    northfield: north,
    northfieldTurn: turn,
    king: run.distance,
  };
}

// Match the 14 spans in king_north.ion_lines. The tangent ends one
// sample into the S bend, so its control origin stays off the running line.
function king(run, south) {
  const { add, bend } = run;
  let kingTurn;
  if (south) {
    add(2268.61, -2666.485);
    const from = run.distance;
    bend(2284.93, -2667.23, 2296.85, -2659.03, 2300.32, -2643.58, 14);
    kingTurn = (from + run.distance) / 2;
    add(2311.14, -2595.43);
    add(2322.08, -2549.24);
    bend(2372.65, -2332.37, 2377.87, -2324.29, 2387.49, -2316.09, 14, {
      origin: new Vector3(2369.92, 0, -2343.74),
    });
    bend(2399.85, -2305.55, 2411.19, -2298.91, 2414.771, -2286.75, 14);
  } else {
    add(2268.69, -2662.4);
    const from = run.distance;
    bend(2282.44, -2663.04, 2293.22, -2655.67, 2296.22, -2642.32, 14);
    kingTurn = (from + run.distance) / 2;
    add(2306.97, -2594.48);
    add(2317.91, -2548.29);
    bend(2368.92, -2329.01, 2374.54, -2321.04, 2384.91, -2312.2, 14, {
      origin: new Vector3(2365.77, 0, -2342.72),
    });
    bend(2397.53, -2301.44, 2407.56, -2294.68, 2410.286, -2285.429, 14);
  }
  const [x, z] = conestoga.point(-56, (south ? 1 : -1) * conestoga.offset);
  bend(
    run.end.x + 0.2825 * 7.1,
    run.end.z + 0.9593 * 7.1,
    x - conestoga.dx * 7.2,
    z - conestoga.dz * 7.2,
    x,
    z,
    12,
    { rise: (t) => streetTrack + (bed(-56) - 0.024) * t },
  );
  return kingTurn;
}

export function northLine(base, south) {
  const run = path(base.sample(0));
  const segment = spur(run, base, south);
  const kingTurn = king(run, south);
  const end = run.end;
  const split = run.distance;
  const sample = run.sampler();
  function terminal(west) {
    const branch = path(end, split);
    const side = west ? -1 : 1;
    const r = conestoga.offset;
    function mark(s, offset = r) {
      return branch.add(...conestoga.point(s, side * offset), bed(s) - 0.142);
    }
    // Follow the scissor crossover on the approach to the far platform.
    if (south === west) {
      mark(-54, -r);
      mark(-49, 0.19 - r);
      mark(-44, 0.61 - r);
      mark(-20, r - 0.61);
      mark(-15, r - 0.19);
      mark(-10);
    }
    mark(-8);
    mark(9);
    const centre = mark(conestoga.centre);
    const start = mark(74.58);
    const approach = branch.sampler();
    return {
      ...base,
      ...segment,
      kingTurn,
      conestoga: centre,
      start,
      sample(d, out) {
        if (d >= 0) return base.sample(d, out);
        return d < split ? approach(d, out) : sample(d, out);
      },
    };
  }
  return { ...terminal(false), west: terminal(true) };
}
