import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
const folder = output + (process.argv[2] || "after");
mkdirSync(folder, { recursive: true });
const server = await preview({ server: { host: "127.0.0.1", port: 4380 } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1363, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 936 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => console.log("ERROR", e.message));
    const tiles = [];
    const snap = async (name, opt = {}) =>
      page.screenshot({ path: folder + "/" + width + "-" + name + ".png", ...opt });
    const urls = [
      "/",
      "/projects/",
      "/about/",
      "/skills/",
      "/achievements/",
      "/coding-stats/",
      "/projects/triagedesk/",
      "/projects/paper-trading/",
      "/projects/agrisense/",
      "/projects/techgiteasy/",
      "/missing",
      "/contact/",
    ];
    for (const [i, path] of urls.entries()) {
      await page.goto("http://127.0.0.1:4380" + path);
      if (path === "/contact/") await page.waitForURL("**/#contact");
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((x) => {
            x.loading = "eager";
            return x.decode();
          })
        );
      });
      if (i === 5)
        await page.waitForFunction(() => !document.querySelector("#refresh").disabled, null, {
          timeout: 13000,
        });
      const name = path.split("/").filter(Boolean).pop() || "home";
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      );
      if (!i) {
        await page.evaluate(async () => {
          for (const el of document.querySelectorAll(".showpiece")) {
            el.scrollIntoView();
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve))
            );
          }
          scrollTo(0, 0);
        });
        await page.waitForTimeout(160);
      }
      await snap(name + "-full", { fullPage: true });
      const visible = await snap(name);
      const w = width === 390 ? 192 : 350,
        h = width === 390 ? 420 : 228;
      tiles.push({
        input: await sharp(visible).resize(w, h, { fit: "contain" }).png().toBuffer(),
        left: (i % 3) * (w + 5),
        top: Math.floor(i / 3) * (h + 5),
      });
      if (!i) {
        if (width === 390) {
          await page.click("#menu");
          await snap("menu");
          await page.keyboard.press("Escape");
          await page.locator("#menu").blur();
        }
        for (const id of ["about", "skills", "projects", "experience", "achievements", "contact"]) {
          await page.locator("#" + id).evaluate((el) => el.scrollIntoView());
          if (id === "projects") await page.locator(".showpiece").first().hover();
          await snap(id + "-section");
        }
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await snap("footer");
      }
      if (i === 1 && width >= 1060) {
        await page.click(".switch-view");
        await page.click(".paper .spine");
        await snap("shelf", { fullPage: true });
      }
      if (i === 6 && (await page.locator(".expand-image").count())) {
        await page.click(".expand-image");
        await snap("lightbox");
        await page.keyboard.press("Escape");
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        console.log("overflow", path, width);
    }
    await sharp({
      create: {
        width: width === 390 ? 591 : 1065,
        height: width === 390 ? 1700 : 932,
        channels: 3,
        background: "#345",
      },
    })
      .composite(tiles)
      .png()
      .toFile(folder + "/" + width + ".png");
    await page.close();
    console.log("Captured", width);
  }
} finally {
  await browser.close();
  await server.stop();
}
