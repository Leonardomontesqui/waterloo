import { Build, textures } from "./build";
import { hingedLeaves, rail } from "./door-joinery";
import {
  fullLight,
  flushPanel,
  insetFrame,
  panelSection,
  panicPair,
} from "./door-panels";

// The steel leaves between the PAC corridors and sports rooms carry a
// narrow glazed opening on the latch side. The glass sits inside the cut.
const vision = panelSection(0.636, 0.807, 0.532, 0.887);
export function poolEntrance(pivot, d) {
  const frame = new Build(Infinity);
  const colour = d.poolColour ?? 0x303337;
  const high = 2.105;
  const profile = { ...d, clear: d.clear ?? d.width - 0.116 };
  insetFrame(frame, profile, {
    colour,
    high,
    crown: 2.19,
    headDepth: 0.141,
    sillRecess: 0.004,
    glass: textures.insideGlass,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, profile, (side, width) => {
    // The film follows 1804 through a wider, glazed leaf with a
    // horizontal meeting rail. Its aluminium finish continues to the head.
    const b = d.poolGlass
      ? fullLight(side, width, high, {
          colour,
          glass: textures.insideGlass,
          stile: 0.082,
          foot: 0.188,
          top: 0.106,
        })
      : new Build(Infinity);
    if (d.poolGlass)
      rail(
        b,
        (-side * width) / 2,
        1.034,
        0,
        width - 0.164,
        0.095,
        0.048,
        colour,
      );
    else if(d.blind)
      b.box(-side*width/2,high/2,0,width-.006,high-.012,.032,colour,0,0,0,textures.painted);
    else
      flushPanel(
        b,
        side,
        width,
        0.016,
        high - 0.006,
        vision,
        colour,
        textures.painted,
        0x666560,
      );
    panicPair(b, width, side, d.swing ?? 1);
    if (d.kickPlate) {
      b.box(
        -side * width * 0.5,
        0.127,
        -0.025 * (d.swing ?? 1),
        width - 0.034,
        0.198,
        0.004,
        0xaaa9a5,
        0,
        0,
        0,
        textures.zinc,
      );
    }
    return b.finish();
  });
}
