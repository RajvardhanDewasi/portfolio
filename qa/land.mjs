import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import sharp from "sharp";
const server = await preview({ server: { host: "127.0.0.1", port: 4395 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [320, 720],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    p.on("pageerror", (e) => console.log(e.message));
    await p.goto("http://127.0.0.1:4395/");
    await p.evaluate(() => document.fonts.ready);
    await p.click(".down");
    await p.waitForSelector("#projects");
    console.log(
      width,
      await p.locator(".showpiece").count(),
      await p.evaluate(() => document.documentElement.scrollWidth)
    );
    await sharp(await p.screenshot({ fullPage: true }))
      .resize(Math.min(width, 740))
      .png()
      .toFile(output + "new" + width + ".png");
    await p.close();
  }
} finally {
  await b.close();
  await server.stop();
}
