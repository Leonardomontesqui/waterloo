import { Build, PI, textures as t } from "./build";
import {
  hingedLeaves,
  hinges,
  pane,
  exitBar,
  pull,
  vinyl,
} from "./door-joinery";
import {
  insetFrame,
  fullLight,
  flushPanel,
  panelSection,
  panicPair,
} from "./door-panels";

const ivory = 0xd3d1c7,
  alloy = 0xaba99f,
  stairBlue = 0x152f4f;
const slot = panelSection(0.691, 0.811, 0.35, 0.889);
const study = panelSection(0.244, 0.786, 0.449, 0.879);
let sticker;
function glassNotice() {
  return (sticker ??= vinyl(64, 112, (g, w, h) => {
    g.fillStyle = "#f8f5e4";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b52121";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(32, 32, 25, 0, 2 * PI);
    g.stroke();
    g.fillStyle = "#202326";
    g.fillRect(14, 34, 36, 5);
    g.fillRect(46, 23, 2, 9);
    g.beginPath();
    g.moveTo(14, 14);
    g.lineTo(50, 50);
    g.stroke();
    g.textAlign = "center";
    g.font = "bold 13px Arial";
    g.fillText("NO", 32, 78);
    g.fillText("SMOKING", 32, 95, 59);
  }));
}

// A straight grip on small standoffs. It follows the height of the
// horizontal framing in the adjacent windows of 2840A.
function railPull(b, x, w, face) {
  const y = 1.011;
  for (const s of [-1, 1])
    b.box(
      x + s * (w / 2 - 0.052),
      y,
      0.053 * face,
      0.033,
      0.043,
      0.072,
      0x757775,
      0,
      0,
      0,
      t.zinc,
    );
  b.box(x, y, 0.091 * face, w - 0.087, 0.033, 0.035, alloy, 0, 0, 0, t.zinc);
}

function stairPair(pivot, d) {
  const outside = !d.internal;
  const high = 2.137;
  const b = new Build(Infinity);
  const crown = outside
    ? 2.536
    : d.y < 1
      ? 2.513
      : d.name === "2836A"
        ? 3.827
        : 2.482;
  insetFrame(b, d, {
    high,
    crown,
    colour: outside ? 0x887f72 : 0x3f4b56,
    backing: outside ? 0xb7ae96 : ivory,
    returnDepth: 0.092,
  });
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (side, w) => {
    const leaf = new Build(Infinity);
    const x = (-side * w) / 2;
    if (outside) {
      leaf.box(x, 1.071, 0, w, 2.116, 0.046, 0x999380, 0, 0, 0, t.painted);
      leaf.box(
        x,
        0.126,
        -0.026,
        w - 0.026,
        0.204,
        0.008,
        0x868178,
        0,
        0,
        0,
        t.zinc,
      );
    } else {
      flushPanel(
        leaf,
        side,
        w,
        0.015,
        high - 0.006,
        slot,
        stairBlue,
        t.painted,
        0x1e2428,
      );
      leaf.box(
        x,
        0.117,
        -d.swing * 0.027,
        w - 0.03,
        0.184,
        0.009,
        alloy,
        0,
        0,
        0,
        t.zinc,
      );
    }
    panicPair(leaf, w, side, d.swing);
    leaf.box(
      -side * 0.18,
      high - 0.067,
      -d.swing * 0.061,
      0.226,
      0.066,
      0.08,
      0x565752,
      0,
      0,
      0,
      t.zinc,
    );
    return leaf.finish();
  });
}

function annexLobby(pivot, d) {
  const b = new Build(Infinity);
  b.box(
    (d.width + d.returnWidth) / 2,
    1.918,
    0,
    d.returnWidth,
    3.836,
    0.129,
    ivory,
  );
  insetFrame(b, d, {
    high: 2.128,
    crown: 3.836,
    colour: 0x3d4753,
    backing: ivory,
    returnDepth: 0.129,
  });
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (side, w) => {
    const leaf = new Build(Infinity);
    flushPanel(
      leaf,
      side,
      w,
      0.015,
      2.122,
      study,
      stairBlue,
      t.painted,
      0x22303f,
    );
    leaf.box(
      (-side * w) / 2,
      0.116,
      -0.025,
      w - 0.029,
      0.186,
      0.006,
      alloy,
      0,
      0,
      0,
      t.zinc,
    );
    panicPair(leaf, w, side);
    return leaf.finish();
  });
}

function clubDoor(pivot, d) {
  const b = new Build(Infinity);
  const navy = 0x111d2a;
  // The slab and its narrow casing sit flush with the hall wall.
  for (const side of [-1, 1])
    b.box(side * 0.4795, 1.065, -0.052, 0.019, 2.13, 0.164, navy);
  b.box(0, 2.114, -0.052, 0.94, 0.03, 0.164, navy);
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (side, w) => {
    const leaf = new Build(Infinity);
    const from = (u) => -side * u;
    leaf.box(
      from(w / 2),
      1.056,
      0,
      w,
      2.088,
      0.057,
      0x142437,
      0,
      0,
      0,
      t.painted,
    );
    for (const sign of [-1, 1]) {
      leaf.box(
        from(w - 0.093),
        1.039,
        sign * 0.037,
        0.058,
        0.177,
        0.021,
        alloy,
      );
      leaf.box(from(w - 0.14), 0.963, sign * 0.071, 0.154, 0.024, 0.034, alloy);
      leaf.box(
        from(w - 0.093),
        1.196,
        sign * 0.041,
        0.047,
        0.047,
        0.027,
        alloy,
      );
    }
    leaf.box(from(w - 0.093), 1.069, 0.05, 0.04, 0.08, 0.006, 0x202322);
    return leaf.finish();
  });
}

export function galleryDoors(pivot, d) {
  if (d.kind === "club") return clubDoor(pivot, d);
  if (d.kind === "stair") return stairPair(pivot, d);
  if (d.name === "1830") return annexLobby(pivot, d);
  const north = d.kind === "north",
    court = d.kind === "court",
    bridge = d.name === "2835" || d.name === "3835",
    hall = d.name === "2840A" || d.name === "3840A";
  const colour = north
    ? 0x384344
    : court
      ? 0x515151
      : bridge
        ? 0x47575d
        : hall
          ? ivory
          : 0x58686b;
  const glass = t.insideGlass;
  const high = north ? 2.132 : hall ? 2.175 : 2.144;
  const crown = north
    ? 2.722
    : court
      ? 2.452
      : bridge
        ? 2.892
        : hall
          ? 2.528
          : 2.472;
  const frame = new Build(Infinity);
  insetFrame(frame, d, { high, crown, colour, glass, sidelights: true });
  if (bridge) {
    // A small transom hangs below the linear conduit lamps, separate
    // from the perimeter glass wall at the ends of the service lane.
    frame.box(
      0,
      crown + 0.041,
      0,
      d.width,
      0.082,
      0.14,
      colour,
      0,
      0,
      0,
      t.zinc,
    );
  }
  if (hall) {
    const jamb = 0.069,
      end = 0.033;
    const opening = (d.width - d.clear) / 2 - jamb - end;
    for (const s of [-1, 1])
      frame.box(
        s * ((d.width - opening) / 2 - end),
        1.011,
        0,
        opening,
        0.055,
        0.087,
        ivory,
      );
  }
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side, w) => {
    const leaf = fullLight(side, w, high, {
      glass,
      colour,
      stile: court ? 0.074 : hall ? 0.093 : 0.089,
      foot: north ? 0.585 : court ? 0.13 : 0.173,
      top: north ? 0.131 : court ? 0.081 : 0.111,
    });
    const x = -side * w * 0.5;
    if (hall) {
      railPull(leaf, x, w, 1);
      railPull(leaf, x, w, -1);
    } else {
      pull(leaf, -side * (w - 0.061), 1.046, 1, alloy, court ? 0.295 : 0.339);
      exitBar(leaf, x, 1.021, w, side);
    }
    if (court && side === 1)
      pane(leaf, -side * (w - 0.17), 1.504, 0.011, 0.121, 0.212, glassNotice());
    hinges(leaf, side, 1, 0.016, high - 0.006, alloy);
    return leaf.finish();
  });
}
