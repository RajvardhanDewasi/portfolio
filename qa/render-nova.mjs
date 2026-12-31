import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import sharp from "sharp";
const server = await preview({ server: { host: "127.0.0.1", port: 4397 } });
const b = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.6 });
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (e) => {
    if (e.type() !== "debug") console.log(e.text().slice(0, 200));
  });
  await p.goto("http://127.0.0.1:4397");
  await p.keyboard.press("Tab");
  await p.waitForSelector(".nova.live", { timeout: 12000 });
  await p.evaluate(() => document.fonts.ready);
  const png = await p.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => resolve(document.querySelector("canvas").toDataURL()))
      )
  );
  await sharp(Buffer.from(png.split(",")[1], "base64"))
    .webp({ quality: 94 })
    .toFile("public/nova.webp");
  await sharp(await p.screenshot())
    .resize(1050)
    .png()
    .toFile(output + "nova.png");
  await p.mouse.move(70, 80);
  await p.waitForTimeout(650);
  await sharp(await p.locator(".nova").screenshot())
    .resize(420)
    .png()
    .toFile(output + "look.png");
  await p.locator(".nova-bot").hover();
  await p.waitForTimeout(650);
  await sharp(await p.locator(".nova").screenshot())
    .resize(440)
    .png()
    .toFile(output + "wave.png");
} finally {
  await b.close();
  await server.stop();
}
