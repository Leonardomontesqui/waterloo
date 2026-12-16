import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.js";
import { courtSheet } from "./lester-court-finish.js";

// The 192 × 128 cells span one storey. The same surface runs across
// the structural bays and around the sides. Ground-level reveals use
// the centre crop, with separate masonry cut to the outside of the frame.
// prettier-ignore
const finishes = [
  ["#ac543e", "#ce9c80", 2], // 295, fired clay
  ["#d1c3a8", "#968671", 2], // 321, limestone courses
  ["#747e8c", "#404956", 2], // steel between the red towers
  ["#504a4a", "#86817d", 2], // Sage, charcoal brick
  ["#b49072", "#755943", 3], // older walk-ups
  ["#bcaf9d", "#887c71", 2], // split face podium
  ["#879791", "#bcc6c7", 3], // sliding doors behind the balconies
  ["#80949d", "#d1d4cd", 2], // curtain wall
  ["#bb9278", "#896a59", 3], // cellar
  ["#e1e0db", "#8a8e98", 2], // silver panels at 295A
  ["#ba5e40", "#8b4835", 2], // orange brick
  ["#914f45", "#cd9b8d", 2], // dark red brick
  ["#c9bfb1", "#978e83", 2], // pale precast
  ["#e1ddcf", "#a7a196", 3], // clapboard
  ["#c4b79e", "#dfdbc9", 2], // glazed balcony doors
  ["#49484c", "#2f3032", 2], // dark spandrels
];

function paint(g) {
  const rect = (x, y, w, h, colour) => {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  };
  function pane(x, y, w, h, i, blinds = true) {
    const colour = g.createLinearGradient(x, y, x + w * 0.21, y + h);
    colour.addColorStop(0, ["#72869a", "#5f6f7b", "#8a9ba8", "#617777"][i % 4]);
    colour.addColorStop(0.57, ["#3d505e", "#43525c", "#526370"][i % 3]);
    colour.addColorStop(1, ["#272f36", "#343a3d", "#253038"][(i * 5) % 3]);
    rect(x, y, w, h, colour);
    const drop = [0, 0.4, 0.88, 0, 0.29, 0, 0, 0.95, 0, 0.64, 0][i % 11] * h;
    if (blinds && drop > 0) {
      rect(x, y, w, drop, i % 2 ? "#bfb8ac" : "#aba99e");
      for (let j = 3; j < drop; j += 3.4) rect(x, y + j, w, 1, "#493f3926");
    } else if (blinds && i % 5 === 2) {
      rect(x, y, w * 0.62, h, "#bfbbb0");
      for (let j = 3; j < w * 0.6; j += 6) rect(x + j, y, 2, h, "#39383a41");
    }
    rect(x, y + h * 0.3, w, h * 0.092, "#d1e3ee0c");
    rect(x, y, w, 4, "#16181940");
    rect(x, y, 2, h, "#14161742");
  }
  function courses(w, h, size, mortar, seed) {
    for (let j = 0; j < h / size; j++) {
      rect(0, j * size, w, 0.67, mortar);
      const stride = size * 3;
      for (let k = -1; k < w / stride; k++) {
        const x = stride * (k + (j % 2) / 2);
        rect(x, j * size, 0.7, size, mortar);
        const tint = (seed + k * 13 + j * 41 + ((j * k) % 13)) % 9;
        if (tint < 5)
          rect(
            x + 0.7,
            j * size + 0.63,
            stride - 0.7,
            size - 0.63,
            tint <= 1 ? "#28191015" : "#fff1d311",
          );
      }
    }
  }
  return { rect, pane, courses };
}

function walls() {
  const image = canvas(1536, 2048, (g) => {
    const { pane, rect, courses } = paint(g);
    for (const [r, [fill, mortar, count]] of finishes.entries()) {
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(192 * i, 128 * r);
        g.beginPath();
        g.rect(0, 0, 192, 128);
        g.clip();
        rect(0, 0, 192, 128, fill);
        if (r === 13) {
          for (let y = 0; y < 128; y += 8) {
            rect(0, y, 192, 1.1, mortar);
            rect(0, y + 1, 192, 1, "#ffffff66");
          }
        } else if ([0, 3, 4, 5, 8, 10, 11].includes(r)) {
          courses(192, 128, r === 5 ? 8 : 4, mortar, i);
        } else {
          rect(0, 0, 1.1, 128, mortar);
          rect(0, 0, 192, 1.3, mortar);
          if (r === 1) {
            rect(0, 120, 192, 2, "#887e70");
            rect(0, 122, 192, 3, "#e3d7c6");
            rect(0, 125, 192, 3, "#a49888");
          }
        }
        const sliding = r === 6 || r === 14;
        const ribbon = r === 7;
        const infill = r === 2 || r === 9;
        const pale = r === 13 || r === 4 || r === 8 || r === 6 || ribbon;
        const frame = pale ? "#dfded8" : "#37393c";
        const wide = r === 4 || r === 11 || r === 8;
        const w = ribbon ? 192 : sliding ? 155 : wide ? 126 : r === 0 ? 89 : 97;
        const h = ribbon
          ? 128
          : sliding
            ? 109
            : r === 8
              ? 46
              : infill
                ? 78
                : 70;
        const x = (192 - w) / 2;
        const y = ribbon ? 0 : sliding ? 13 : r === 8 ? 33 : 22;
        rect(x - 3, y - 3, w + 6, h + 6, "#45393048");
        rect(x, y, w, h, frame);
        for (let n = 0; n < count; n++)
          pane(
            x + 2 + (n * w) / count,
            y + 2,
            w / count - 3.5,
            h - 4,
            7 * i + r * 11 + n,
            !ribbon,
          );
        if (ribbon || infill || r === 5 || r === 14)
          rect(
            x,
            y + h * (ribbon ? 0.66 : 0.35),
            w,
            2.5,
            ribbon ? "#bfc7c7" : frame,
          );
        if (!ribbon) {
          rect(
            x - 3,
            y + h,
            w + 6,
            3.1,
            infill || r === 0 ? "#615b55" : "#cec5b4",
          );
          rect(x - 3, y + h + 3, w + 6, 2.5, "#231f1f34");
        }
        if (ribbon) {
          rect(0, 0, 192, 23, "#9bb3af62");
          rect(0, 21, 192, 2, mortar);
          rect(0, 0, 192, 2, mortar);
          rect(0, 0, 2.6, 128, mortar);
        }
        if (infill) {
          rect(161, 57, 21, 42, "#474e52");
          for (let j = 0; j < 9; j++)
            rect(162, 59 + j * 4.7, 19, 1.8, "#323940");
          rect(0, 99, 192, 1.8, mortar);
        }
        if (sliding) {
          rect(0, 0, 192, 19, "#14121337");
          rect(0, 18, 192, 14, "#1c1d201e");
          rect(0, 123, 192, 5, "#49433d");
        }
        g.restore();
      }
    }
  });
  image.wrapS = RepeatWrapping;
  image.flipY = false;
  return image;
}

// Addresses are part of the painted transom or the door itself.
// Spare cells share the delivery-door and roll-up grille artwork.
// prettier-ignore
const names = [
 "321", "308", "295A", "295B", "280", "", "", "277",
 "273", "267", "265", "", "259", "257", "", "251",
 "245", "", "341", "333", "325B", "325A", "342", "338",
 "334", "330", "326", "322", "318", "264", "262", "260",
 "350", "114", "", "", "", "", "", "",
 "", "", "", "", "", "", "", "",
];

// Names and colours follow the photographed storefronts.
// A sign is a UV region of the fascia, including on angled corner returns.
// prettier-ignore
const legends = [
 ["308","","#dedcd3","#272829"],
 ["280","","#adafae","#1d1e1f"],
 ["茶 言","ＴＥＡ ＴＡＬＫ","#201d20","#eee7db"],
 ["洗 脸 猫","FACE-WASH CAT","#f0d37a","#382d28"],
 ["QR VAPE","","#171a1c","#b8ef64"],
 ["领尚发艺","FASHION SALON","#ece6dc","#af3936"],
 ["NICE HAIRCUT","B A R B E R   S H O P","#141416","#d8c992"],
 ["HAPPY LEAF","CANNABIS","#d7d4c9","#212424"],
 ["LESTER MEDICAL","AND EDUCATIONAL CENTRE","#25272b","#a7cd57"],
 ["KABOB PLACE","P E R S I A N   C U I S I N E","#181719","#f5ede1"],
 ["TOP CHICKEN","KOREAN FRIED CHICKEN","#1c2025","#efce96"],
 ["LooBapBap","—  T A S T Y   K   F O O D  —","#211f24","#de8665"],
 ["Pearl","","#1b1b21","#66b7b5"],
 ["Naija Jollof","","#25242a","#f38644"],
 ["SKIN 101","A E S T H E T I C  C L I N I C","#e8e4db","#302e2c"],
 ["现 在 茶","NOW TEA","#171919","#f2efe7"],
 ["SAGE","P L A T I N U M   I I","#ded8c4","#25262a"],
 ["Manna’s Food Express Inc.","","#f1eee3","#983039"],
 ["MILK TEA","FRUIT TEA    •    TOPPINGS","#30615e","#f5efdd"],
 ["BAP","BIBIMBAP    •    ROLLS","#372a2a","#f8d4a4"],
 ["KABOB","RICE    •    SALADS","#442923","#f4d6ab"],
 ["CHICKEN","ORIGINAL   •   SPICY","#9f3b2b","#fff2d4"],
 ["CUTS","FADES    •    STYLING","#282329","#e4cd92"],
 ["RICE","BOWLS    •    SIDES","#dad2ad","#4c3e32"],
 ["WEVE","","#6a8886","#ece8da"],
 ["Manna’s","Super Market","#f1eee5","#963437"],
 ["321","","#2c3237","#e2dbcb"],
 ["295   B","","#282824","#e8e0cc"],
 ["295   A","","#282824","#e8e0cc"],
 ["洗 脸 猫    •    FACE-WASH CAT","","#d3aa52","#342521"],
 ["VAPE   •   ACCESSORIES","","#2a313b","#cfdd95"],
 ["THE RED BOX","","#271e21","#d45553"],
];

// Window prints occupy bounded regions of each pane. The back of each
// print is visible from the restaurant, as it is on the street.
function poster(g, rect, i) {
  const disc = (x, y, r, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fill();
  };
  const sheet =
    ["#e5d9c9", "#dbc7b0", "#252325", "#27282a", "#222126"][i - 43] ??
    (i === 34 ? "#773424" : i === 35 ? "#194449" : "#75313b");
  rect(0, 0, 192, 192, sheet);
  if (i === 43 || i === 44) {
    for (let j = 0; j < 2; j++) {
      const cx = 49 + j * 86,
        y = 39 + (j ? -4 : 15);
      const colour = ["#b46e4d", "#6c9862", "#cc6477", "#d68f32"][
        (i - 43) * 2 + j
      ];
      rect(cx + 6, y - 26, 7, 59, "#312226");
      g.fillStyle = colour;
      g.beginPath();
      g.moveTo(cx - 31, y);
      g.lineTo(cx + 31, y);
      g.lineTo(cx + 24, 138);
      g.lineTo(cx - 24, 138);
      g.fill();
      for (let k = 0; k < 8; k++)
        disc(
          cx - 14 + 9 * (k % 4),
          132 - Math.floor(k / 4) * 9,
          3.5,
          "#302325",
        );
      rect(cx - 34, y - 3, 68, 9, "#34272a");
      disc(cx, 89, 17, "#f6efd2");
      g.fillStyle = "#422c2b";
      g.font = "bold 24px serif";
      g.fillText("茶", cx, 99);
    }
    rect(0, 146, 192, 46, "#73bbb3");
  } else {
    const dish =
      i === 45
        ? "#ebd58d"
        : i === 46
          ? "#c37835"
          : i === 35
            ? "#f6e1cc"
            : "#9e4a42";
    disc(96, 75, 67, "#ae915f");
    disc(96, 75, 62, "#ede0ce");
    disc(96, 75, 55, "#a46a48");
    for (let k = 0; k < 26; k++) {
      const r = 12 + ((k * (i * 2 + 1)) % 34);
      disc(
        96 + Math.cos(k * 4.6) * r,
        74 + Math.sin(k * 4.6) * r,
        9,
        [dish, dish, "#87975d", "#f7cb70", "#e7cba5"][k % 5],
      );
    }
  }
  g.fillStyle = "#fff4e0";
  g.font = "bold 20px Arial";
  g.fillText(
    ["MILK TEA", "FRUIT TEA", "RICE", "CHICKEN", "LooBapBap"][i - 43] ??
      (i === 34 ? "BIRYANI" : i === 35 ? "DUMPLINGS" : "CURRY"),
    96,
    176,
    172,
  );
}

// Cells 0–4 are shared by the small transoms, residential sash and
// carriage doors. A sash is a single sealed sheet in a masonry reveal.
function residential(g, rect, pane, id) {
  if (id === 0) {
    const plates = [
      ["343 Lester", "#353032", "#eeeae0"],
      ["325", "#c2a58c", "#4c3d33"],
      ["333", "#dbd4c4", "#585351"],
      ["350", "#bfab88", "#534130"],
    ];
    for (const [j, [title, base, ink]] of plates.entries()) {
      rect(0, j * 48, 192, 48, base);
      g.fillStyle = ink;
      g.font = j ? "bold 36px Georgia" : "bold 35px Arial";
      g.fillText(title, 96, j * 48 + 36, 174);
    }
  } else if (id < 4) {
    for (let j = 0; j < 4; j++) {
      const x = (j % 2) * 96;
      const y = Math.floor(j / 2) * 96;
      const tint = id === 3 ? "#38393b" : "#e4e3dc";
      rect(x, y, 96, 96, "#343435");
      rect(x + 2, y + 2, 92, 92, tint);
      const count = id === 1 ? 1 : j === 3 ? 3 : 2;
      const width = 88 / count;
      for (let i = 0; i < count; i++) {
        const left = x + 6 + width * i;
        pane(left, y + 6, width - 4, 84, j * 3 + i + id);
        if (j !== 2) rect(left, y + (j === 1 ? 64 : 40), width - 4, 3, tint);
      }
    }
  } else {
    rect(0, 0, 192, 192, "#612d28");
    for (let j = 0; j < 5; j++) {
      rect(4, 4 + 37 * j, 184, 35, "#a24738");
      rect(4, 6 + 37 * j, 184, 2, "#d77b63");
      rect(4, 34 + 37 * j, 184, 4, "#823629");
    }
    rect(84, 109, 24, 5, "#4f3935");
  }
}

function entries() {
  const image = canvas(1536, 2048, (g) => {
    const { rect, pane } = paint(g);
    for (const [i, name] of names.entries()) {
      g.save();
      g.translate((i % 8) * 192, Math.floor(i / 8) * 192);
      const house = (i >= 22 && i < 32) || i === 9 || i === 33;
      const steel = i === 0 || i === 8 ? "#373535" : "#c4c4bd";
      rect(0, 0, 192, 192, steel);
      g.textAlign = "center";
      g.fillStyle = "#f1ede0";
      if (i < 5) {
        residential(g, rect, pane, i);
        g.restore();
        continue;
      }
      // Painted limestone squares cast into the three bays at 268.
      if (i === 6) {
        rect(0, 0, 192, 192, "#633f32");
        rect(4, 4, 184, 184, "#7a5040");
        rect(8, 8, 176, 176, "#5f4132");
        g.beginPath();
        g.rect(10, 10, 172, 172);
        g.clip();
        for (const [x, y, radius] of [
          [12, 12, 65],
          [143, 31, 56],
          [83, 97, 32],
          [153, 125, 32],
          [25, 181, 54],
          [102, 160, 23],
          [180, 190, 24],
          [61, 62, 8],
          [15, 100, 13],
          [172, 82, 8],
          [66, 134, 5],
        ]) {
          g.beginPath();
          g.arc(x, y, radius, 0, Math.PI * 2);
          g.fillStyle = "#d9c9b2";
          g.fill();
          g.strokeStyle = "#89604c";
          g.lineWidth = 3;
          g.stroke();
          g.beginPath();
          g.arc(x, y + 1, radius - 3, 3.6, 6);
          g.strokeStyle = "#ab9581";
          g.stroke();
        }
        g.restore();
        continue;
      }
      // Raised masonry letter panels, and the two sectional garage colours.
      if (i === 5 || i === 11) {
        const labels =
          i === 5 ? ["271", "268", "261", "251"] : ["277", "265", "253", "259"];
        for (const [j, address] of labels.entries()) {
          const brick = i === 11 && j < 2;
          const dark = brick || (i === 5 && j === 1);
          rect(
            0,
            j * 48,
            192,
            48,
            brick ? "#954f3d" : dark ? "#514038" : "#d1c5b6",
          );
          g.fillStyle = dark ? "#f3ecdd" : "#403531";
          g.font = "bold 39px Arial";
          g.fillText(address, 96, j * 48 + 39, 137);
        }
        g.restore();
        continue;
      }
      if (i === 41) {
        // Leasing notice in the pane immediately north of the 268 lobby.
        rect(0, 0, 192, 192, "#eae5d3");
        rect(0, 0, 192, 45, "#395443");
        g.fillStyle = "#f3ecdb";
        g.font = "bold 25px Arial";
        g.fillText("FOR LEASE", 96, 32);
        for (let j = 0; j < 3; j++) {
          const x = 7 + j * 60;
          rect(x, 56, 55, 48, ["#a89775", "#9e8c79", "#b5b791"][j]);
          rect(x + 8, 62, 24, 34, "#526274");
          rect(x + 11, 62, 9, 26, "#8fb4be");
          rect(x + 23, 64, 7, 23, "#98a99f");
          rect(x + 33, 88, 18, 14, "#574f47");
        }
        g.fillStyle = "#394236";
        g.font = "bold 18px Arial";
        g.fillText("268 LESTER ST", 96, 129);
        rect(8, 141, 176, 4, "#79715b");
        rect(8, 152, 167, 4, "#79715b");
        rect(8, 163, 129, 4, "#79715b");
        rect(0, 179, 192, 13, "#395443");
        g.restore();
        continue;
      }
      if (i === 12 || i === 13 || i === 16) {
        const green = i === 13;
        const fill = green ? "#214236" : "#ece8df";
        rect(0, 0, 192, 192, "#ebe7dd");
        rect(9, 4, 174, 188, "#4e4944");
        rect(13, 7, 166, 180, fill);
        if (i !== 16) {
          for (const x of [27, 104]) {
            rect(x, 102, 61, 73, "#22181756");
            rect(x + 4, 104, 57, 70, "#e6d9c652");
            rect(x + 8, 107, 46, 63, fill);
          }
          rect(47, 20, 98, 60, green ? "#b2b2a9" : "#c3c0b9");
          if (green) pane(52, 23, 88, 54, 1, false);
          else {
            rect(51, 22, 90, 55, "#dcdad4");
            for (let k = 0; k < 16; k++)
              rect(52, 23 + 3.3 * k, 88, 1, "#a59d9390");
          }
          g.font = "bold 15px Arial";
          g.fillStyle = green ? "#e8dbba" : "#393630";
          g.fillText(name, 96, 97);
        } else {
          rect(39, 15, 114, 152, "#a1937d46");
          rect(42, 17, 111, 150, fill);
        }
        rect(151, 96, 10, 14, "#473d30");
        rect(146, 99, 19, 6, "#bea680");
        rect(151, 87, 10, 5, "#716551");
        g.restore();
        continue;
      }
      // Bench back and four wall details in the southern entrances.
      if (i === 15) {
        rect(0, 0, 192, 48, "#e3e7e2");
        g.fillStyle = "#172c49";
        g.font = "bold 27px Georgia";
        g.fillText("RentCorp", 114, 32, 134);
        g.beginPath();
        g.moveTo(18, 26);
        g.lineTo(33, 8);
        g.lineTo(47, 26);
        g.lineTo(38, 24);
        g.lineTo(38, 40);
        g.lineTo(27, 40);
        g.lineTo(27, 24);
        g.fill();
        rect(0, 48, 96, 48, "#eee4d5");
        g.save();
        g.scale(1.81, 1);
        g.fillStyle = "#403a34";
        g.font = "bold 19px Arial";
        for (let k = 0; k < 3; k++)
          g.fillText("245"[k], 12 + 14 * k, 89 - 8 * k);
        g.restore();
        rect(96, 48, 96, 48, "#eee7de");
        rect(99, 51, 90, 42, "#b34139");
        g.font = "bold 19px Arial";
        g.fillStyle = "#fff5df";
        g.fillText("F.D.C.", 144, 71, 76);
        g.font = "bold 11px Arial";
        g.fillText("KEEP CLEAR", 144, 86, 76);
        rect(0, 96, 192, 48, "#ece2cc");
        rect(4, 98, 184, 44, "#fff5e6");
        g.save();
        g.scale(1.67, 1);
        g.fillStyle = "#cc493b";
        g.font = "bold 37px Arial";
        g.fillText("EXIT", 57.5, 133, 93);
        g.restore();
        rect(0, 144, 192, 48, "#eeece8");
        rect(17, 149, 158, 38, "#44433f");
        rect(22, 150, 148, 36, "#929a94");
        rect(28, 156, 9, 27, "#753526");
        rect(23, 157, 145, 2, "#ad3f32");
        for (let k = 0; k < 10; k++) {
          rect(43 + k * 12, 161, 10, 23 - (k % 3), "#d6dad2");
          rect(49 + k * 12, 163, 4, 18, "#adb3b0");
        }
        rect(65, 151, 64, 4, "#c6bbb4");
        rect(68, 151, 56, 1, "#f8f1df");
        rect(22, 169, 148, 6, "#cce2e525");
        g.restore();
        continue;
      }
      if (i === 14) {
        for (let j = 0; j < 2; j++) {
          rect(0, j * 96, 192, 96, j ? "#2e3d51" : "#93877c");
          for (let k = 0; k < 5; k++) {
            const y = j * 96 + 3 + k * 18;
            rect(2, y, 188, 17, j ? "#344e71" : "#e3dfd7");
            rect(3, y, 186, 2, "#ffffff2d");
            for (let n = 0; n < 4; n++) {
              rect(5 + n * 46, y + 3, 43, 10, "#100e1814");
              rect(8 + n * 46, y + 5, 37, 7, "#ffffff20");
            }
          }
        }
        g.restore();
        continue;
      }
      if (i === 17) {
        for (const [j, label] of ["HRS", "BK"].entries()) {
          const y = 96 * j;
          const tint = j ? "#397886" : "#248660";
          rect(0, y, 192, 96, "#efece1");
          rect(7, y + 7, 57, 51, tint);
          g.fillStyle = "#ffffff";
          g.font = "bold 27px Arial";
          g.fillText(label, 35, y + 42, 52);
          g.fillStyle = "#303d38";
          g.font = "bold 19px Arial";
          g.fillText("STUDENT", 127, y + 30, 111);
          g.fillText("HOUSING", 127, y + 51, 111);
          rect(0, y + 67, 192, 29, tint);
          g.fillStyle = "#ffffff";
          g.font = "bold 15px Arial";
          g.fillText(j ? "BK RENTS" : "HRS PROPERTY", 96, y + 87, 168);
        }
        g.restore();
        continue;
      }
      if (i >= 43 || i === 34 || i === 35 || i === 37) {
        poster(g, rect, i);
        g.restore();
        continue;
      }
      if (house || i === 36 || i === 37) {
        const finish =
          i === 33 || i === 29 || i === 31
            ? "#e5e2d8"
            : i === 30
              ? "#304869"
              : [
                  "#665343",
                  "#533e3a",
                  "#665555",
                  "#7a463d",
                  "#d0cbbf",
                  "#54646b",
                ][i % 6];
        rect(6, 4, 180, 183, "#242325");
        rect(11, 7, 170, 178, finish);
        for (const x of [24, 104]) {
          rect(x, 103, 64, 72, "#18151854");
          rect(x + 3, 105, 61, 70, "#fff1dd30");
          rect(x + 7, 110, 50, 59, finish);
        }
        if (house) {
          rect(24, 17, 144, 45, "#ede9e2");
          for (let j = 0; j < 3; j++)
            pane(28 + 47 * j, 20, 42, 39, i + j, false);
        }
        rect(58, 67, 76, 23, "#292b2e");
        g.font = "bold 19px Arial";
        g.fillStyle = "#ece7d1";
        g.fillText(name, 96, 85, 72);
        rect(154, 92, 18, 27, "#262627");
        rect(129, 97, 38, 5, "#aaa397");
      } else if (i === 38) {
        rect(0, 0, 192, 192, "#797a7b");
        for (let j = 0; j < 23; j++) {
          rect(0, 1 + j * 8, 192, 2, "#37393a");
          rect(0, 3 + j * 8, 192, 1, "#bfc0ba");
        }
      } else {
        const single = i >= 40;
        const n = single ? 3 : 4;
        for (let j = 0; j < n; j++) {
          const w = 188 / n,
            x = 2 + w * j;
          rect(x, 3, w - 1, 181, "#3c3f3e");
          pane(x + 1, 5, w - 3, 35, 3 + j, false);
          pane(x + 2, 45, w - 4, 128, 7 + i * 3 + j, single && j > 0);
          rect(x + 1, 109, w - 2, 3, steel);
          rect(x + 1, 176, w - 2, 8, steel);
        }
        if (name) {
          rect(47, 4, 98, 36, "#222626d1");
          g.font = "bold 25px Arial";
          g.fillStyle = "#f5f0e5";
          g.fillText(name, 96, 31, 90);
        }
        for (const x of single ? [55] : [88, 102]) {
          rect(x - 1, 91, 5, 31, "#252526");
          rect(x, 91, 2.4, 31, "#e3e1d9");
        }
        rect(141, 71, 19, 22, "#e1ddd0");
        rect(143, 74, 15, 3, "#933a35");
        for (let j = 0; j < 3; j++) rect(143, 81 + j * 3, 14, 1, "#57514a");
        if (i === 42) {
          rect(65, 45, 123, 128, "#9daa69");
          for (let j = 0; j < 6; j++) rect(72 + j * 20, 45, 1, 128, "#8e887c");
        }
      }
      rect(0, 186, 192, 6, "#8d8881");
      g.restore();
    }
    for (const [i, [name, subtitle, ground, ink]] of legends.entries()) {
      g.save();
      g.translate((i % 4) * 384, 1152 + Math.floor(i / 4) * 112);
      rect(0, 0, 384, 112, ground);
      g.textAlign = "center";
      g.textBaseline = "middle";
      const serif = i === 9 || i === 6 || i === 12;
      g.font =
        (i === 12 ? "italic " : "bold ") +
        (subtitle ? 59 : 78) +
        "px " +
        (serif ? "Georgia" : "Arial");
      g.fillStyle = ink;
      g.fillText(
        name,
        i === 3 ? 223 : 192,
        subtitle ? 40 : 59,
        i < 2 ? 113 : i === 3 ? 243 : 359,
      );
      if (i === 2) {
        rect(304, 18, 24, 51, "#9d2427");
        rect(310, 25, 13, 4, "#e4b19c");
        rect(310, 56, 13, 4, "#e4b19c");
      }
      if (i === 3) {
        g.fillStyle = "#29252c";
        g.beginPath();
        g.moveTo(28, 66);
        g.lineTo(22, 20);
        g.lineTo(44, 34);
        g.lineTo(66, 34);
        g.lineTo(84, 20);
        g.lineTo(82, 66);
        g.fill();
        rect(30, 60, 50, 9, "#f7eadb");
        rect(41, 45, 7, 5, "#f7eadb");
        rect(64, 45, 7, 5, "#f7eadb");
      }
      if (i === 4 || i === 5) {
        rect(5, 83, 374, 29, "#1d1e21");
        if (i === 4) {
          g.font = "bold 16px Arial";
          g.fillStyle = "#dbdcd8";
          g.fillText("VAPE    •    PODS    •    ACCESSORIES", 192, 98);
        }
      }
      if (subtitle) {
        g.font = "bold 22px Arial";
        g.fillStyle = i === 11 || i === 15 || i === 5 ? "#e4e1dd" : ink;
        g.fillText(subtitle, 192, i === 5 ? 96 : 87, 352);
      }
      if (i === 7) {
        rect(90, 67, 204, 36, "#333623");
        g.fillStyle = "#bfe490";
        g.font = "bold 28px Arial";
        g.fillText("CANNABIS", 192, 87);
      }
      if (i === 6 || i === 14) {
        rect(14, 8, 356, 2, ink);
        rect(14, 102, 356, 2, ink);
      }
      g.restore();
    }
  });
  image.flipY = false;
  return image;
}

function masonry(finish, mottled = false, ashlar = false) {
  const map = canvas(192, 192, (g) => {
    const { rect, courses } = paint(g);
    const [base, mortar] = finish ?? ["#fff", "#c8c7c5"];
    rect(0, 0, 192, 192, base);
    if (ashlar) {
      for (let j = 0; j < 16; j++) {
        const w = j % 3 === 1 ? 48 : 32;
        for (let x = (j % 2 ? -0.5 : 0) * w; x < 192; x += w) {
          const shade = ((x / w) * 2 + 12 + j * 11) % 7;
          rect(
            x,
            12 * j,
            w,
            12,
            shade < 2 ? "#493c3424" : shade < 5 ? "#fffdf6a3" : "#82776427",
          );
          rect(x, 12 * j, 0.86, 12, mortar);
          rect(x, 12 * j, w, 0.85, mortar);
        }
      }
    } else courses(192, 192, finish ? 8 : 16, mortar, 6);
    if (mottled) {
      // 262 has scattered dark stretchers mixed with the buff brick.
      for (let j = 0; j < 24; j++) {
        for (let i = -1; i < 8; i++) {
          const k = (i + 8) % 8;
          const shade = (k * 23 + j * 7 + ((k * j) % 13)) % 19;
          if (shade > 5) continue;
          rect(
            (i + (j % 2) / 2) * 24 + 1,
            j * 8 + 1,
            23,
            7,
            shade < 3 ? "#512b2078" : "#f9d59768",
          );
        }
      }
    }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  return map;
}

function sheets(siding, seam = false) {
  const tex = canvas(192, 192, (g) => {
    const { rect } = paint(g);
    rect(0, 0, 192, 192, "#edebe7");
    if (seam) {
      for (let x = 0; x < 192; x += 32) {
        rect(x, 0, 1.73, 192, "#acadab");
        rect(x + 1.7, 0, 1.07, 192, "#fffdfb");
      }
      return;
    }
    for (let j = 0; j < 12; j++) {
      const y = j * 16;
      rect(0, y, 192, 1.7, "#b7b3ae");
      rect(0, y + 2, 192, 1.2, "#ffffff");
      if (siding) continue;
      for (let i = -1; i < 7; i++) {
        const x = (i + (j % 2) / 2) * 32;
        rect(x, y, 32, 16, (i + j * 3) % 5 ? "#2218090a" : "#180d0524");
        rect(x, y, 1.3, 9, "#949394");
      }
    }
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

function tiles(granite, rough = false) {
  const tex = canvas(192, 192, (g) => {
    const { rect } = paint(g);
    rect(0, 0, 192, 192, "#fffcf8");
    if (granite) {
      let n = 252;
      const noise = () => (n = (n * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 13400; i++) {
        rect(
          noise() * 192,
          noise() * 192,
          1.13,
          1.27,
          i % 6 === 0 ? "#362c2b88" : i % 2 ? "#8d7f794f" : "#4940412a",
        );
      }
    }
    if (rough) return;
    for (let x = 0; x < 192; x += granite ? 96 : 64) {
      rect(x, 0, 1, 192, "#554e4987");
      rect(x + 1, 0, 1, 192, "#d8d2c9");
    }
    for (let y = 0; y < 192; y += 64) {
      rect(0, y, 192, 1, "#554e4987");
      rect(0, y + 1, 192, 1, "#d8d2c9");
    }
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

const brickRows = {
  "Lester brick • iron oxide": 0,
  "Lester brick • chestnut": 11,
  "Lester brick • manganese": 3,
  "Lester brick • oatmeal": 4,
  "Lester brick • sandstock": 8,
  "Lester brick • mottled": 12,
};
const masonryMaps = [];
function leafClusters() {
  const tex = canvas(128, 128, (g) => {
    const { rect } = paint(g);
    rect(0, 0, 128, 128, "#b3b6aa");
    let seed = 251;
    const sample = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1760; i++) {
      const x = sample() * 128,
        y = sample() * 128;
      const theta = sample() * Math.PI;
      const width = 1.6 + sample() * 3.2;
      const tint = ["#7d8478", "#afb69a", "#c8d3b5", "#fdf8dd"][i % 4];
      for (const u of [x, x + (x < 64 ? 128 : -128)]) {
        for (const v of [y, y + (y < 64 ? 128 : -128)]) {
          if (u < -6 || u > 134 || v < -6 || v > 134) continue;
          g.beginPath();
          g.ellipse(u, v, width, width * 0.53, theta, 0, Math.PI * 2);
          g.fillStyle = tint;
          g.fill();
        }
      }
    }
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

let wall, entry, stone, blind, siding, shingles, leaves;
let tile, granite, boulder, seam, court, ashlar;
export function lesterPanel(mesh, name) {
  const m = mesh.material;
  if (name.startsWith("Lester elevations")) {
    m.map = wall ??= walls();
    m.color.set(0xffffff);
  } else if (
    name === "Lester entries" ||
    name === "Lester lettering" ||
    name === "Lester window graphics"
  ) {
    if (name === "Lester window graphics") m.side = DoubleSide;
    m.map = entry ??= entries();
    m.color.set(0xffffff);
  } else if (
    name === "Lester • court lettering" ||
    name === "Lester • court glazing"
  ) {
    m.map = court ??= courtSheet();
    m.color.set(0xffffff);
    if (name === "Lester • court lettering") m.side = DoubleSide;
  } else if (name === "Lester • light ashlar") {
    m.map = ashlar ??= masonry(["#fcf9f1", "#b2a894"], false, true);
  } else if (name in brickRows) {
    const i = brickRows[name];
    m.map = masonryMaps[i] ??=
      i === 12 ? masonry(finishes[4], true) : masonry(finishes[i]);
    m.color.set(0xffffff);
  } else if (name === "Lester • splitface" || name === "Lester • buff masonry")
    m.map = stone ??= masonry();
  else if (name === "Lester • ceramic tile") m.map = tile ??= tiles(false);
  else if (name === "Lester • honed granite") m.map = granite ??= tiles(true);
  else if (name === "Lester • fieldstone")
    m.map = boulder ??= tiles(true, true);
  else if (name === "Lester • green standing seam")
    m.map = seam ??= sheets(false, true);
  else if (
    name === "Lester • lap siding" ||
    name === "Lester • graphite siding"
  )
    m.map = siding ??= sheets(true);
  else if (name === "Lester • slate shingles" || name === "Lester • roof tiles")
    m.map = shingles ??= sheets(false);
  else if (name === "Lester • blind") {
    blind ??= canvas(64, 128, (g) => {
      const { rect } = paint(g);
      rect(0, 0, 64, 128, "#f6f5ef");
      for (let y = 0; y < 128; y += 4) rect(0, y, 64, 1, "#8c897e");
    });
    blind.wrapS = blind.wrapT = RepeatWrapping;
    m.map = blind;
  } else if (
    mesh.geometry.attributes.uv &&
    (name === "Lester • hydrangea" ||
      name === "Lester • blue spruce" ||
      name === "Lester • serviceberry")
  ) {
    m.map = leaves ??= leafClusters();
  } else if (name === "Lester • balcony glass") {
    m.transparent = true;
    m.opacity = 0.49;
    m.side = DoubleSide;
    m.depthWrite = false;
  }
  // A map jump can evict one block while the next still uses this canvas.
  if (m.map) m.map.userData.sharedCampus = true;
}
