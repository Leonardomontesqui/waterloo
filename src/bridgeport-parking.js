import { bridgeport, parkingRows, stallWidth, stallDepth } from "./bridgeport-lot.js";

export function bridgeportParking(colors) {
  const batches = [{ type: 0, poses: [] }, { type: 1, poses: [] }];
  // The aerial shows heavy use by Walmart and a much quieter rear court.
  // Keep the first stalls, cart returns and the original city cars free.
  const occupancy = [
    31, 38, 32, 34, 22, 12, 11, 15, 21, 17, 11, 8, 9, 6,
    11, 16, 11, 12, 10, 6, 26, 14, 21, 19, 11, 7, 3, 4,
  ];
  let seed = 1156;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  parkingRows.forEach(([u, v, a, count, bank], row) => {
    for (const side of bank ? [bank] : [-1, 1]) {
      for (let i = 0; i < count; i++) {
        if (next() * 100 >= occupancy[row]) continue;
        if (i < 2 && row < 9) continue;
        if ((row === 1 && i === 7) || (row === 3 && i === 11)) continue;
        if ([15, 16, 18].includes(row) && i === 7 && side < 0) continue;
        const across = (stallDepth / 2 + 0.24 * next() - 0.12) * side;
        const along = stallWidth * (i + 0.5) + 0.14 * next() - 0.07;
        const [x, z] = bridgeport.point(
          u + Math.cos(a) * across + Math.sin(a) * along,
          v - Math.sin(a) * across + Math.cos(a) * along,
        );
        const yaw = bridgeport.angle + a + (side * Math.PI) / 2;
        const paint = colors[Math.floor(next() * colors.length)];
        const type = next() < 0.39 ? 1 : 0;
        batches[type].poses.push([
          Math.fround(x), Math.fround(z), yaw + (next() < 0.5 ? Math.PI : 0), 1, paint,
        ]);
      }
    }
  });
  return batches;
}
