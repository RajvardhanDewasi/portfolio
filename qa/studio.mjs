import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4382";
const server = await preview({ server: { host: "127.0.0.1", port: 4382 } });
const b = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  for (const width of [1440, 390]) {
    const p = await b.newPage({ viewport: { width, height: 850 }, reducedMotion: "reduce" });
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => errors.push(e.message));
    const go = async (path) => {
      await p.goto(base + path);
      await p.evaluate(() => document.fonts.ready);
    };
    const back = async (selector) => {
      const link = p.locator(selector).first();
      await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const position = await p.evaluate(() => scrollY);
      const url = p.url();
      await link.focus();
      await link.press("Enter");
      await p.waitForSelector(".expand-image");
      await p.locator(".expand-image").focus();
      await p.keyboard.press("Enter");
      await p.waitForSelector(".preview[open]");
      await p.keyboard.press("Escape");
      assert(await p.locator(".expand-image:focus").count());
      await p.locator(".back").first().click();
      await p.waitForURL(url);
      await p.waitForTimeout(450);
      const result = await p.evaluate(() => [scrollY, document.activeElement.className]);
      console.log(width, selector, position, result);
      assert(Math.abs(position - result[0]) <= 2);
      assert(await link.evaluate((el) => el === document.activeElement));
    };
    await go("/#projects");
    await back("#projects .paper .primary");
    await p.goForward();
    await p.waitForSelector(".case-nav");
    await p.goBack();
    await p.waitForSelector("#projects");
    await go("/projects/");
    assert.equal(await p.locator(".cover:visible").count(), 4);
    if (width >= 1060) {
      await p.click(".switch-view");
      await p.click(".paper .spine");
      await back(".paper .primary");
      await p.click(".switch-view");
    }
    await back(".agri .primary");
    assert.equal(await p.locator(".cover:visible").count(), 4);
    await go("/achievements/");
    assert.equal(await p.locator(".choices button").count(), 0);
    await back(".moment:visible");
    assert.equal(await p.locator(".moment:visible").count(), 3);
    await go("/skills/");
    await p.locator("summary").nth(1).click();
    await back('details:nth-of-type(2) a[href^="/projects"]');
    await go("/projects/triagedesk/");
    await p.click(".case-nav a:last-child");
    await p.waitForURL("**/projects/paper-trading/");
    assert.equal(await p.locator(".back").first().getAttribute("href"), "/projects/");
    await p.locator(".back").last().click();
    await p.waitForURL("**/projects/");
    await go("/");
    if (width === 390) {
      await p.click("#menu");
      assert(
        await p.evaluate(() => getComputedStyle(document.documentElement).overflow === "hidden")
      );
      await p.keyboard.press("Escape");
      assert(await p.locator("#menu:focus").count());
    }
    await p.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
    await p.click("[data-copy]");
    await p.waitForSelector("[data-state=error]");
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(base + "/#projects");
  await p.locator(".showpiece .primary").first().hover();
  await p.waitForTimeout(600);
  const card = p.locator(".showpiece").first();
  const state = await card.evaluate((el) => [
    getComputedStyle(el).translate,
    getComputedStyle(el.querySelector("img")).transform,
  ]);
  console.log("Hover", state);
  assert(state[0].includes("-5px") && state[1] !== "none");
  await p.screenshot({ path: output + "hover.png" });
  await p.mouse.down();
  await p.waitForTimeout(160);
  assert.equal(await card.locator(".primary").evaluate((el) => getComputedStyle(el).scale), "0.98");
  await p.mouse.move(0, 0);
  await p.mouse.up();
  await p.emulateMedia({ reducedMotion: "reduce" });
  await card.hover();
  assert.equal(
    await card.evaluate((el) => getComputedStyle(el.querySelector("img")).transform),
    "none"
  );
  assert.deepEqual(errors, []);
  console.log("Interaction tests passed");
} finally {
  await b.close();
  await server.stop();
}
