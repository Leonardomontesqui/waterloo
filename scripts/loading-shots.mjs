// Renders the loading screen photos. The dev server does not load textures,
// so serve a build that keeps debugGame:
// NODE_ENV=development npx vite build --mode development && npx vite preview
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { startGame } from "./start-game.mjs";

const shots = [
  ["dc", "DC", 6],
  ["library", "LIB", 1],
  ["e7", "PSE", 3],
  ["sch", "SCH", 0],
  ["e5", "E5", 6],
  ["cph", "CPH", 5],
  ["qnc", "QNC", 7],
  ["station", "ION", 0],
  ["laurier", "WQD", 0],
];
const url = process.env.URL || "http://127.0.0.1:5173/";
mkdirSync("public/loading", { recursive: true });
const only = process.env.ONLY?.split(",");
for (const [name, id, turn] of shots) {
  if (only && !only.includes(name)) continue;
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-webgl", "--ignore-gpu-blocklist", "--mute-audio"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1600, height: 900 },
    });
    for (let tries = 2; tries--;) {
      await page.goto(url);
      try {
        await startGame(page);
        break;
      } catch (e) {
        if (!tries) throw e;
      }
    }
    await page.waitForFunction(() => !!window.debugGame);
    const spot = await page.evaluate(
      ([id, turn]) => {
        const g = debugGame,
          { x, z } = g.byId[id];
        g.travel(g.byId[id]);
        const a = (turn / 8) * Math.PI * 2;
        const cx = x + Math.sin(a) * 65,
          cz = z + Math.cos(a) * 65;
        g.p.place(cx + Math.sin(a) * 4, cz + Math.cos(a) * 4, 0);
        return { x, z, cx, cz };
      },
      [id, turn],
    );
    await page.waitForTimeout(4000);
    const files = await page.evaluate((spot) => {
      const g = debugGame;
      g.student.visible = false;
      g.renderer.setDrawingBufferSize(3840, 2160, 1);
      const y = g.p.y;
      g.camera.position.set(spot.cx, y + 1.7, spot.cz);
      g.camera.aspect = 16 / 9;
      g.camera.fov = 58;
      g.camera.updateProjectionMatrix();
      g.camera.lookAt(spot.x, y + 7, spot.z);
      g.camera.updateMatrixWorld();
      g.renderFrame(g.scene);
      g.renderFrame(g.scene);
      const source = document.querySelector("#game");
      return [2560, 1280].map((width) => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = (width * 9) / 16;
        const context = canvas.getContext("2d");
        context.imageSmoothingQuality = "high";
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/webp", 0.8);
      });
    }, spot);
    for (const [i, data] of files.entries())
      writeFileSync(
        `public/loading/${name}${i ? "-small" : ""}.webp`,
        Buffer.from(data.split(",")[1], "base64"),
      );
    console.log(name);
  } finally {
    await browser.close();
  }
}
