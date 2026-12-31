import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const s = await preview({ server: { host: "127.0.0.1", port: 4397 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1920, 1440, 390, 768, 320]) {
    const p = await b.newPage({
      viewport: { width, height: width === 1440 ? 900 : 850 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => console.log(e.message));
    const shots = [];
    for (const [i, path] of [
      "/",
      "/projects",
      "/about",
      "/achievements",
      "/contact",
      "/skills",
      "/coding-stats",
      "/projects/triagedesk",
      "/projects/agrisense",
      "/projects/paper-trading",
      "/404",
    ].entries()) {
      const r = await p.goto("http://127.0.0.1:4397" + path);
      assert.ok(r.ok(), path);
      await p.evaluate(() => document.fonts.ready);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        console.log("overflow", path, width);
      if (i < 8 && width !== 320) {
        const shot = await p.screenshot();
        shots.push({
          input: await sharp(shot)
            .resize(360, 300, { fit: "contain", background: "#16181e", position: "top" })
            .png()
            .toBuffer(),
          left: (i % 3) * 365,
          top: Math.floor(i / 3) * 305,
        });
        if (i < 2)
          await sharp(shot)
            .resize(Math.min(width, 850))
            .png()
            .toFile(output + "demo" + width + i + ".png");
      }
      if (!i) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          p.click(".networks a[download]"),
        ]);
        assert.equal(file.suggestedFilename(), "Rajvardhan-Dewasi-Resume.pdf");
        assert.equal(await file.failure(), null);
        assert.equal(await p.locator(".nova-preview[target]").getAttribute("href"), "/resume.pdf");
        await p.context().grantPermissions(["clipboard-write", "clipboard-read"]);
        for (const btn of await p.locator("[data-copy]").all()) {
          await btn.click();
          await p.waitForFunction(() => document.querySelector(".controls button") !== null);
          assert.equal(
            await p.evaluate(() => navigator.clipboard.readText()),
            await btn.getAttribute("data-copy")
          );
        }
        await p.evaluate(() => {
          scrollTo(0, document.querySelector(".direct").offsetTop);
        });
        await sharp(await p.screenshot())
          .resize(Math.min(width, 780))
          .png()
          .toFile(output + "end" + width + ".png");
        await p.click(".down");
        assert.equal(await p.locator('a[href^="tel:"]').count(), 0);
        assert.equal(await p.locator(".method").count(), 1);
        await p.locator(".profile img").scrollIntoViewIfNeeded();
        await p.locator(".profile img").evaluate((img) => img.decode());
        assert.equal(await p.locator(".toolkit dt").count(), 4);
        assert.equal(await p.locator(".showpiece").count(), 3);
        assert.equal(await p.locator(".profile button").count(), 0);
        await p.click("#top");
        if (width < 900) {
          await p.click("#menu");
          await p.keyboard.press("Escape");
        }
      }
      if (i === 6) {
        assert.equal(
          await p.locator('a[href*="codeforces.com"]').getAttribute("href"),
          "https://codeforces.com/profile/rajvardhandewasi"
        );
        if (width === 1440) {
          await p.waitForFunction(
            () => !document.querySelector("#solved").textContent.includes("Loading"),
            null,
            { timeout: 12000 }
          );
          console.log(await p.innerText("#solved"));
        }
      }
      if (i === 1 && width >= 1060) {
        await p.click(".switch-view");
        await p.click(".sound");
        await p.click(".paper .spine");
        assert(await p.isVisible(".paper .cover"));
        await p.click(".agri .spine");
        await p.click(".switch-view");
        assert.equal(await p.locator(".cover:visible").count(), 4);
      }
      if (i === 2) {
        await p.click("[aria-controls=study]");
        assert(await p.isVisible("#study"));
      }
      if (i === 3) assert.equal(await p.locator(".moment:visible").count(), 3);
    }
    if (shots.length)
      await sharp({ create: { width: 1095, height: 915, channels: 3, background: "#555" } })
        .composite(shots)
        .png()
        .toFile(output + "review" + width + ".png");
    console.log("checked", width);
    await p.close();
  }
} finally {
  await b.close();
  await s.stop();
}
