import { layers as sanctuaryWalls } from "./king-sanctuary-walls.js";
import { layers as churchWalls } from "./king-church-walls.js";
import { layers as coffeeWalls } from "./king-coffee-walls.js";
import { layers as williamWalls } from "./king-william-walls.js";
import { layers as booksWalls } from "./king-books-walls.js";
import { layers as willisWalls } from "./king-willis-walls.js";
import { layers as pizzaWalls } from "./king-pizza-walls.js";
import { layers as bankWalls } from "./king-bank-walls.js";
import { layers as erbWalls } from "./king-erb-walls.js";
import { layers as seedWalls } from "./king-seed-walls.js";
import { hallWalls } from "./city-hall-walls.js";
import { planWalls } from "./plan-walk.js";
import { layers as squareWalls } from "./king-square-walls.js";
import { king, kingDecks } from "./king-floor.js";

export function kingStreet(walls, data) {
  planWalls(walls, squareWalls);
  planWalls(walls, erbWalls);
  planWalls(walls, bankWalls);
  planWalls(walls, willisWalls);
  planWalls(walls, williamWalls);
  planWalls(walls, coffeeWalls);
  planWalls(walls, churchWalls);
  planWalls(walls, sanctuaryWalls);
  planWalls(walls, booksWalls);
  planWalls(walls, pizzaWalls);
  planWalls(walls, seedWalls);
  planWalls(walls, hallWalls);
  // Street maples, the Regina exit and the mature trees on the church lawn.
  for (const [u, v, species, scale, base = 0.16] of [
    [-6.847, -130.416, 0, 0.271, 2.211],
    [-6.217, -138.821, 0, 0.327, 2.147],
    [-6.337, -104.232, 0, 0.281, 2.281],
    [-6.819, -119.379, 0, 0.283, 2.27],
    [-4.691, -151.444, 0, 0.259, 2.378],
    [-48.216, -120.432, 0, 0.415],
    [-48.359, -114.213, 0, 0.515],
    [9.91, -146.55, 0, 0.307, 2.299],
    [10.13, -125.971, 0, 0.343, 2.047],
    [10.206, -117.557, 0, 0.279, 2.213],
    [10.238, -111.031, 0, 0.305, 2.156],
    [9.841, -102.018, 0, 0.272, 2.125],
    [9.76, -73.56, 0, 0.394, 2.07],
    [9.63, -62.94, 0, 0.375, 2.02],
    [8.692, 29.314, 0, 0.336, 1.587],
    [8.445, 53.486, 0, 0.327, 1.587],
    [8.231, 91.754, 0, 0.312, 1.587],
    [8.392, 116.412, 0, 0.301, 1.587],
    [8.108, 151.995, 0, 0.281, 1.587],
    [8.108, 181.669, 0, 0.35, 1.587],
    [19.336, 197.106, 0, 0.262, 1.483],
    [23.681, 193.138, 0, 0.262, 1.483],
    [91.1, -37.26, 0, 0.364],
    [91.39, -29.48, 0, 0.321],
    [-22.89, 195.97, 0, 0.452],
    [-26.765, 201.223, 0, 0.439],
    [-25.946, 218.042, 0, 0.47],
    [-18.919, 202.056, 0, 0.493],
    [-19.238, 211.842, 0, 0.456],
    [-16.516, 197.059, 0, 0.429],
    [-56.491, 218.38, 0, 0.387],
    [-59.764, 213.155, 1, 0.523],
    [-68.395, 214.382, 0, 0.409],
    [-52.761, 201.876, 0, 0.317],
    [-43.648, 243.594, 0, 0.417],
    [-56.833, 256.032, 0, 0.398],
    [-67.739, 267.623, 0, 0.284],
    [-99.447, 230.619, 0, 0.362],
    [-98.411, 240.282, 0, 0.332],
    [109.856, 19.34, 0, 0.305],
    [109.893, 34.421, 0, 0.346],
    [109.771, 45.761, 0, 0.301],
    [109.914, 55.711, 1, 0.357],
    [109.746, 67.478, 0, 0.374],
    [143.112, 18.138, 0, 0.589],
    [142.944, 28.255, 0, 0.671],
    [158.182, 28.387, 0, 0.682],
    [154.419, 36.744, 0, 0.578],
    [164.872, 26.704, 1, 0.568],
    [171.189, 32.277, 0, 0.626],
    [163.806, 38.106, 0, 0.815],
    [176.476, 37.181, 0, 0.563],
    [120.604, -1.22, 0, 0.698],
    [132.542, 0.139, 0, 0.531],
    [145.252, -0.397, 0, 0.658],
    [175.675, 48.532, 1, 0.441],
    [178.554, 57.88, 0, 0.468],
  ]) {
    data.trees.push([
      ...king.point(u, v),
      species,
      scale,
      (u + v) % 6.28,
      base,
    ]);
  }
}

// Low hazels around the fountain rockery and beside the Button Factory.
export function kingShrubs() {
  // prettier-ignore
  return [
    [-34.97,238.34,1.23],[-42.71,239.96,1.55],[-53.611,252.061,.79],
    [-20.04,223.08,1.42],[-55.29,209.48,1.47],[-30.67,222.98,1.21],
    [-26.28,194.44,.964],[-29.506,195.114,1.418],[-55.862,217.938,1.551],
    [15.7, -38.3], [16.29, -37.32], [14.68, -36.25], [16.03, -35.31],
    [13.88, -34.69], [15.5, -33.84], [16.65, -31.1], [15.98, -29.70],
    [14.34, -29.3], [15.12, -28.71], [16.04, -27.75], [16.36, -26.64],
    [88.52,-61.7,1.62],[88.73,-59.8,1.98],[89.42,-36.85],[89.17,-34.82],
    [88.71,-66.67,1.61],[89.92,-59.16,1.65],[90.04,-60.55,1.44],
    [139.155,39.02,.61], [139.368,37.147,.66], [139.819,35.994,.738],
    [140.299,34.673,.74], [141.171,32.522,.743], [141.301,26.526,.68],
    [148.943,46.976,.636], [149.809,45.993,.62], [150.735,44.876,.709],
    [149.469,44.194,.678], [151.762,43.665,.701], [153.442,42.768,.689],
    [134.289,94.924,.574], [135.276,94.042,.689], [136.412,93.179,.694],
    [137.468,92.277,.554], [138.591,91.449,.713], [139.535,90.553,.646],
    [140.426,89.88,.682], [141.397,89.033,.641],
  ].map(([u,v,k=1],i)=>[
    ...king.point(u,v), i * 2.513, k*(1.07+Math.sin(i*1.47)*0.147), null, u >= 0 && u < 18 ? 0.324 : 0.16,
  ]);
}

export function kingBikes() {
  // prettier-ignore
  return [
    [18.71,-48.01,0x2c3342], [18.83,-47.23,0x464341],
    [18.77,-45.69,0x882514], [18.91,-44.24,0x617070],
    [91.97,-62.68,0x182726], [92.01,-61.27,0x376992],
    [8.75,-17.29,0x586454],
    [9.412,-156.071,0x306890,0],[10.13,-113.61,0x526353,Math.PI],
    [9.754,-133.651,0x492124,0],
    [-9.345,-89.833,0xba4731,Math.PI/2],[-9.363,-88.797,0x295466,-Math.PI/2],
    [-6.644,-127.51,0x817e76,Math.PI], [-14.181,-168.686,0x372c2b,-Math.PI/2],
    [8.592,45.133,0x333a43,0],
    [8.053,82.341,0x5fa691,Math.PI],
    [8.645,85.416,0x766745,0],
    [8.162,177.983,0x857c4b,0], [7.702,146.384,0x81493b,Math.PI],
    [27.246,189.503,0x787774,0],
  ].map(([u,v,paint,yaw],i)=>[
    ...king.point(u,v), king.angle + (yaw??(i%3===1?-1:1) * Math.PI/2), .98, paint, .18,
  ]);
}

export function kingBays() {
  const parking = [[], []];
  const rows = [
    [23.23, -49.94],
    [24.12, -21.17],
    [54.75, -8.55],
  ];
  // Use the stripes in the deck meshes. Keep the internal turning
  // heads, west lobby, bicycle parking and both Regina lanes clear.
  // prettier-ignore
  const bays=[
    [0,0,4,0,0x45494e],[0,0,9,1,0x293545],[0,0,15,0,0x942f27],
    [0,1,6,0,0xcecdc8],[0,1,9,1,0x435867],[0,1,11,0,0x32343b],
    [0,2,4,0,0x8b9391],[0,2,5,1,0xf1ede8],
    [1,0,5,1,0x283445],[1,0,12,0,0xd5d4ce],[1,1,10,0,0x232424],
    [1,2,3,0,0x274460],[1,2,7,0,0xc1c7c6],
    [2,0,10,0,0xd8d1c6],[2,1,14,1,0x2b2f31],[2,2,1,0,0x89282d],
    [3,0,14,1,0xe9ebe6],[3,1,13,0,0x263741],[3,2,6,0,0x343532],
    [4,0,6,0,0xe6e7e7],[4,1,6,0,0x672b23],[4,2,4,1,0x45494a],
    [5,0,8,0,0x423e3c],[5,1,15,1,0xe3e4dc],[5,2,1,0,0x2b3642],
  ];
  for (const [level, row, i, body, paint] of bays) {
    const [u, v] = rows[row];
    parking[body].push([
      ...king.point(u + 2.654 * (i + 0.5), v),
      king.angle + (i % 3 === 1 ? Math.PI : 0),
      0.982,
      paint,
      kingDecks[level] + 0.032,
    ]);
  }
  return parking;
}

export function bankBays() {
  const parking = [[], []];
  // Four painted rows behind the banks. Keep the transfer aisle and
  // accessible stall beside TD clear.
  // prettier-ignore
  const lotRows = [
    [-57.62,-167.32, 2.76,0.145,0],
    [-57.62,-154.11, 2.76,0,Math.PI],
    [-24.35,-160.71, 0,2.978,Math.PI/2],
    [-48.26,-142.802, 0,2.659,-Math.PI/2],
  ];
  // prettier-ignore
  const lotCars = [
    [0,0,1,0x24272c],[0,2,0,0xb4b3b2],[0,3,0,0x363638],[0,5,0,0x367f9c],
    [0,6,1,0xe4e4dc],[0,8,1,0x894935],[0,9,0,0xd2d6d1],
    [1,1,0,0x242225],[1,2,0,0x847f79],[1,4,1,0xa6a5a1],
    [1,6,0,0x384051],[1,9,1,0xedeae4],
    [2,0,1,0x393939],[2,1,0,0xe8e7de],[2,2,1,0x33495f],[2,4,1,0x38383d],
    [3,1,0,0x363838],[3,2,1,0xe5e0db],[3,4,0,0x975036],[3,5,0,0x4b4f58],
  ];
  for (const [row, i, body, paint] of lotCars) {
    const [u, v, du, dv, angle] = lotRows[row];
    parking[body].push([
      ...king.point(u + du * i, v + dv * i),
      king.angle + angle + (i % 4 === 1 ? Math.PI : 0),
      0.986,
      paint,
      0.08,
    ]);
  }
  return parking;
}

// The office driveway opens onto William. Three shorter bays of stalls
// face the service lane. Preserve the turn at the Coach House entrance.
export function williamBays() {
  const parking = [[], []];
  // prettier-ignore
  const bays = [
    [28.104,169.314, 1,0,0x424446],
    [28.104,175.046, 1,1,0xbac0c6],
    [28.104,183.644,-1,0,0x343e52],
    [37.398,145.396, 1,0,0x3a4249],
    [37.398,150.992,-1,1,0xd6d5ce],
    [43.387,128.257,-1,1,0x303131],
    [43.387,136.195, 1,0,0x304158],
    [42.646,105.572, 1,0,0x9f4841],
  ];
  for (const [u, v, side, body, paint] of bays) {
    parking[body].push([
      ...king.point(u, v),
      king.angle + (side * Math.PI) / 2,
      0.98,
      paint,
      0.192,
    ]);
  }
  return parking;
}

// The aisles beside Caroline and the parish hall meet the northern lot
// at different angles. The first coordinate is a stripe centre in each row.
export function churchBays() {
  const parking = [[], []];
  const a = (40.353 * Math.PI) / 180;
  const rows = [
    [-95.161, 212.468, 0.3491, 2.752],
    [-83.023, 224.397, a, 2.767],
    [-96.077, 229.552, 0.341 - Math.PI / 2, 2.766],
  ];
  // prettier-ignore
  const bays=[
    [0,0,0,0x413e3d],[0,2,0,0x24282d],[0,4,1,0x2d2d33],[0,5,0,0xc1c6cd],
    [0,7,0,0x393a3c],[0,9,1,0xb94243],[0,10,0,0xf3f2f0],
    [1,0,0,0x252d46],[1,1,0,0xf3efee],[1,2,1,0xc7ced2],[1,4,0,0x8d2a26],
    [2,0,0,0xc4c7c3],[2,4,0,0x363843],[2,5,1,0xe4e4df],
  ];
  for (const [row, i, body, paint] of bays) {
    const [x, z, yaw, d] = rows[row];
    parking[body].push([
      ...king.point(x + d * i * Math.cos(yaw), z - d * i * Math.sin(yaw)),
      king.angle + yaw + (i % 3 === 1 ? Math.PI : 0),
      0.982,
      paint,
      0.057,
    ]);
  }
  return parking;
}
