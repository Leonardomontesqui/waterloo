import { baySide, galleryLevels, studyBays } from "./lazaridis-atrium.js";
import { caseRooms } from "./lazaridis-teaching.js";
import { outlets } from "./directory.js";
import { laz } from "./laurier.js";
import { coffeeAngle, coffeeBar } from "./lazaridis-cafe.js";

function coffeeMenu(g, w, h) {
  const store = outlets.LAZ[0];
  g.fillStyle = store.paint;
  g.fillRect(0, 0, w, h);
  g.fillStyle = store.ink;
  g.textBaseline = "middle";
  g.font = "600 " + Math.round(h * 0.28) + "px Jost";
  g.fillText("Byte 75", w * 0.044, h * 0.38);
  g.font = "400 " + Math.round(h * 0.109) + "px Jost";
  g.fillText("Coffee and Social", w * 0.048, h * 0.67);
  g.fillRect(w * 0.44, h * 0.18, 2, h * 0.64);
  g.fillStyle = "#fff6e9";
  g.font = "500 " + Math.round(h * 0.121) + "px Jost";
  store.menu.forEach(({ title, cost }, i) => {
    const y = h * (0.187 + 0.207 * i);
    g.textAlign = "left";
    g.fillText(title, w * 0.49, y);
    g.textAlign = "right";
    g.fillText("$" + cost.toFixed(2), w * 0.951, y);
  });
}

function study(b, u, v, name, y = 0.08) {
  const [x, z] = laz.point(u, v);
  b.actions.push({ building: "LAZ", x, z, y, name, reach: 1.35 });
}

export function lazaridis(b) {
  for (const [level, center, sign] of studyBays)
    study(
      b,
      center,
      baySide(sign) + sign * 0.21,
      "Study in the gallery",
      galleryLevels[level] - 0.023,
    );
  caseRooms.forEach((center, i) => {
    const [x, z] = laz.point(center, -13.641);
    b.panel(x, 2.434, z, 5.298, 2.47, laz.angle + Math.PI, lecture(i), 768);
    study(b, center + 1.34, -14.94, "Study in LH" + (1009 + i));
  });
  const [screenX, screenZ] = laz.point(-41.751, 4.48);
  b.panel(
    screenX,
    4.375,
    screenZ,
    11.56,
    3.85,
    laz.angle + Math.PI / 2,
    caseFinals,
    1024,
  );
  study(b, -39.446, 8.117, "Present a case in LH1001", 0.414);
  const [easelX, easelZ] = laz.point(1.76, 4.052);
  b.panel(easelX, 1.376, easelZ, 0.914, 1.039, laz.angle, lectureNotes, 384);
  study(b, 1.76, 4.579, "Study a case");
  study(b, 41.82, 6.63, "Study in the learning lab");
  study(b, 7.21, 23.82, "Study with a club");
  study(b, 27.74, 22.24, "Study at the café");
  const store = outlets.LAZ[0];
  const face = laz.angle + Math.PI / 2 - coffeeAngle;
  const [x, z] = laz.point(...coffeeBar(coffeeAngle));
  b.actions.push({
    building: "LAZ",
    store,
    x,
    y: 0.08,
    z,
    face,
    name: "Order at " + store.name,
  });
  const [u, v] = laz.point(...coffeeBar(coffeeAngle, -0.148));
  b.panel(u, 2.662, v, 3.32, 1.027, face, coffeeMenu, 768);
}

const classes = [
  [
    "Market equilibrium",
    "Price",
    "Quantity",
    [
      ["Demand", (t) => 0.92 - 0.84 * t],
      ["Supply", (t) => 0.12 + 0.73 * t],
    ],
  ],
  [
    "Break-even point",
    "Dollars",
    "Sales volume",
    [
      ["Revenue", (t) => 0.95 * t],
      ["Costs", (t) => 0.32 + 0.44 * t],
    ],
  ],
  [
    "Learning curves",
    "Minutes per unit",
    "Units produced",
    [
      ["Process A", (t) => 0.84 / Math.sqrt(1 + 7 * t)],
      ["Process B", (t) => 0.73 / Math.sqrt(1 + 12 * t)],
    ],
  ],
];

function lecture(i) {
  return (g, w, h) => {
    const [topic, vertical, horizontal, series] = classes[i];
    g.scale(w / 900, h / 420);
    g.fillStyle = "#f1f0e9";
    g.fillRect(0, 0, 900, 420);
    g.fillStyle = "#36245a";
    g.fillRect(0, 0, 900, 8);
    g.font = "500 24px Jost";
    g.fillText("Lazaridis Hall", 45, 67);
    g.font = "600 36px Jost";
    g.fillText(topic, 45, 137);
    g.fillStyle = "#534c60";
    g.font = "400 22px Jost";
    g.fillText("LH" + (1009 + i), 45, 378);
    g.fillText(vertical, 432, 62);
    g.fillText(horizontal, 432, 378);
    g.fillRect(433, 81, 2, 253);
    g.fillRect(433, 334, 404, 2);
    for (let j = 0; j < series.length; j++) {
      const [name, value] = series[j];
      g.fillStyle = "#282035";
      g.font = "500 26px Jost";
      g.fillText(name, 115, 226 + j * 51);
      g.strokeStyle = g.fillStyle = j ? "#b75521" : "#207586";
      g.fillRect(46, 214 + j * 51, 48, 6);
      g.lineWidth = 6;
      g.beginPath();
      for (let k = 0; k <= 48; k++) {
        const t = k / 48;
        g.lineTo(435 + 398 * t, 333 - 249 * value(t));
      }
      g.stroke();
    }
  };
}

function lectureNotes(g, w, h) {
  g.scale(w / 384, h / 437);
  g.fillStyle = "#f7f5ec";
  g.fillRect(0, 0, 384, 437);
  g.fillStyle = "#343850";
  g.font = "500 33px Jost";
  g.fillText("Break-even point", 36, 65);
  g.fillStyle = "#25658d";
  g.font = "400 25px Jost";
  g.fillText("Fixed costs     $250", 36, 115);
  g.fillText("Margin per unit     $2", 36, 153);
  g.fillStyle = "#4d5254";
  g.fillRect(39, 189, 3, 194);
  g.fillRect(39, 383, 303, 3);
  for (const [start, end, color] of [
    [382, 194, "#25658d"],
    [301, 241, "#944746"],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(42, start);
    g.lineTo(338, end);
    g.stroke();
  }
  g.fillStyle = "#343850";
  g.fillText("125 units", 181, 416);
}

function caseFinals(g, w, h) {
  g.fillStyle = "#e3e2db";
  g.fillRect(0, 0, w, h);
  g.scale(w / 1024, h / 341);
  g.fillStyle = "#322548";
  g.fillRect(0, 0, 23, 341);
  g.fillRect(93, 245, 836, 2);
  g.font = "500 27px Jost";
  g.fillText("Lazaridis School of Business and Economics", 94, 77);
  g.font = "600 75px Jost";
  g.fillText("Case competition", 91, 187);
  g.font = "500 27px Jost";
  g.fillText("Final presentations", 94, 294);
  g.textAlign = "right";
  g.fillText("LH1001", 930, 294);
}
