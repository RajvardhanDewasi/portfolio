import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
const server = await preview({ server: { host: "127.0.0.1", port: 4381 } });
const b = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  for (const mode of ["desktop", "touch", "fallback", "reduced"]) {
    const touch = mode === "touch";
    const page = await b.newPage({
      viewport: { width: touch ? 390 : 1440, height: touch ? 844 : 900 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    if (mode === "fallback")
      await page.addInitScript(() => {
        const orig = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (...args) {
          return args[0] === "webgl2" ? null : orig.apply(this, args);
        };
      });
    const renderFiles = [];
    page.on("request", (r) => {
      if (r.url().includes("/render.")) renderFiles.push(r.url());
    });
    await page.goto("http://127.0.0.1:4381/");
    const bot = page.getByRole("button", { name: "Say hello to NOVA" });
    await bot.scrollIntoViewIfNeeded();
    assert.equal(renderFiles.length, 0);
    if (touch) await page.touchscreen.tap(8, 175);
    else await page.mouse.move(55, 210);
    if (touch || mode === "desktop") {
      await page.waitForSelector(".nova.live", { timeout: 12000 });
      if (touch) await bot.tap();
      else {
        await bot.focus();
        await page.keyboard.press("Enter");
      }
      await page.waitForSelector(".nova.reacting");
      await page.waitForTimeout(600);
      if (touch) await page.screenshot({ path: output + "touch.png" });
      await page.getByRole("button", { name: "Dismiss greeting" }).click();
      await bot.click();
      assert(await page.isVisible(".nova-greeting a"));
      await page.keyboard.press("Escape");
      assert.equal(await page.isVisible(".nova-greeting"), false);
      await bot.click();
      await page.mouse.click(3, 3);
      assert.equal(await page.isVisible(".nova-greeting"), false);
    } else {
      await page.locator(".nova-bot img").evaluate((img) => img.decode());
      assert.equal(renderFiles.length, 0);
      assert.equal(await page.locator(".nova.live").count(), 0);
    }
    const download = page.locator(".networks [download]");
    await download.focus();
    const [file] = await Promise.all([page.waitForEvent("download"), page.keyboard.press("Enter")]);
    assert(readFileSync(await file.path()).equals(readFileSync("public/resume.pdf")));
    await page.locator(".nova-preview").scrollIntoViewIfNeeded();
    await page.locator(".nova-preview").focus();
    const request = page.waitForResponse((r) => r.url().endsWith("/resume.pdf"), { timeout: 8000 });
    await page.keyboard.press("Enter");
    if (mode !== "reduced") await page.waitForSelector(".projecting", { timeout: 1800 });
    if (mode === "desktop") {
      await page.waitForTimeout(310);
      await sharp(await page.screenshot())
        .resize(900)
        .png()
        .toFile(output + "projecting.png");
    }
    assert.equal((await request).status(), 200);
    if (await page.locator("dialog[open]").count()) {
      if (mode === "desktop") {
        await page.waitForTimeout(800);
        await sharp(await page.screenshot())
          .resize(650)
          .png()
          .toFile(output + "preview.png");
      }
      const [dialogFile] = await Promise.all([
        page.waitForEvent("download"),
        page.click("dialog [download]"),
      ]);
      assert(readFileSync(await dialogFile.path()).equals(readFileSync("public/resume.pdf")));
      await page.keyboard.press("Escape");
      await page.waitForSelector("dialog", { state: "hidden" });
      assert(await page.locator(".nova-preview").evaluate((el) => document.activeElement === el));
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForSelector(".nova.sleeping");
    }
    assert.deepEqual(errors, []);
    console.log(mode, "passed");
    await page.close();
  }
} finally {
  await b.close();
  await server.stop();
}
