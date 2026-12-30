import { preview } from "astro";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const s = await preview({ server: { host: "127.0.0.1", port: 4386 } });
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:4386";
mkdirSync("qa/motion", { recursive: true });
const errors = [];
const check = async (mode) => {
  const touch = mode === "touch",
    reduced = mode === "reduced";
  const p = await browser.newPage({
    viewport: { width: touch ? 390 : 1366, height: touch ? 844 : 850 },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: reduced ? "reduce" : "no-preference",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  const wait = (ms = 460) => p.waitForTimeout(ms);
  const snap = async (name) => p.screenshot({ path: "qa/motion/" + mode + "-" + name + ".png" });
  const css = (sel, prop, pseudo = null) =>
    p
      .locator(sel)
      .first()
      .evaluate(
        (el, [prop, pseudo]) => getComputedStyle(el, pseudo).getPropertyValue(prop),
        [prop, pseudo]
      );
  const jump = async (id) => {
    await p
      .locator(id)
      .first()
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await wait(690);
  };
  const align = async (id) => {
    await p.waitForSelector("[data-section=" + id + "][aria-current]");
    const link = await p.locator("#nav [aria-current]").boundingBox();
    const line = await p.locator(".indicator").boundingBox();
    assert(
      Math.abs(line.x - link.x) < 1.5 && Math.abs(line.width - link.width) < 1.5,
      "active underline " + id
    );
  };
  await p.goto(base + "/");
  await p.evaluate(() => document.fonts.ready);
  await wait(1150);
  if (touch) {
    await p.tap("#menu");
    await wait();
    await snap("menu");
    await p.tap("[data-section=projects]");
    await wait(1050);
    assert.equal(await p.getAttribute("#menu", "aria-expanded"), "false");
  } else {
    await align("home");
    const btn = p.locator(".hello .cta").first(),
      rect = await btn.boundingBox();
    await p.mouse.move(rect.x + 8, rect.y + 8);
    await wait();
    assert.deepEqual(await btn.boundingBox(), rect);
    assert.equal(await btn.evaluate((el) => el.hasAttribute("data-tracking")), !reduced);
    if (!reduced) assert(Math.abs(parseFloat(await css(".pull", "translate"))) < 4);
    await p.hover(".social a:first-child");
    await wait();
    assert.equal(await css(".social a", "opacity", "::after"), "1");
    await snap("social");
    await p.keyboard.press("Escape");
    await wait();
    assert.equal(await css(".social a", "opacity", "::after"), "0");
    await jump("#skills");
    await align("skills");
    await p.mouse.move(550, 300);
    await p.locator(".stack a[data-tip=JavaScript]").first().hover();
    await wait();
    assert.equal(await css(".stack a[data-tip=JavaScript]", "opacity", "::after"), "1");
    await snap("skills");
    await p.keyboard.press("Tab");
    await p.locator('.stack a[data-tip="C++"]').first().focus();
    await p.keyboard.press("Enter");
    await p.waitForURL("**/skills/#skill-C%2B%2B");
    await wait();
    assert.equal(await p.evaluate(() => document.activeElement.id), "skill-C++");
    await p.goBack();
    await jump("#projects");
    await align("projects");
  }
  await jump("#projects");
  const card = p.locator(".showpiece").first();
  if (!touch) {
    const bounds = await card.boundingBox();
    await p.mouse.move(bounds.x + 65, bounds.y + 100);
    await wait();
    const first = await css(".showpiece", "--px");
    await p.mouse.move(bounds.x + bounds.width - 100, bounds.y + 145, { steps: 8 });
    await wait();
    if (!reduced) {
      assert(parseFloat(await css(".showpiece", "--px")) > parseFloat(first) + 200);
      assert.equal(await css(".spot", "opacity"), "1");
      assert.match(await css(".shot img", "transform"), /1.05/);
    } else assert.equal(await css(".shot img", "transform"), "none");
  }
  await snap("projects");
  await p.mouse.move(0, 0);
  await wait();
  assert.equal(await css(".spot", "opacity"), "0");
  assert.equal(await p.locator(".showpiece .primary").count(), 3);
  assert.equal(await p.locator('.showpiece a[href^="https://github.com/"]').count(), 3);
  assert.equal(await p.locator('.showpiece [aria-label^="Live demo"]').count(), 2);
  await jump(".timeline");
  if (!reduced) {
    await p.evaluate(() =>
      window.scrollBy({
        top:
          document.querySelector(".timeline").getBoundingClientRect().top - innerHeight * 0.83 + 60,
        behavior: "instant",
      })
    );
    await wait();
    const draw = Number(await css(".timeline li", "--draw"));
    assert(draw > 0 && draw < 1, draw);
    await jump(".timeline");
    assert((await p.locator(".timeline li.lit").count()) >= 2);
    await snap("timeline");
    const [value, expected] = await p.evaluate(() => [
      new DOMMatrix(getComputedStyle(document.querySelector(".progress")).transform).a,
      scrollY / (document.documentElement.scrollHeight - innerHeight),
    ]);
    assert(Math.abs(value - expected) < 0.001);
  } else assert(await p.locator(".progress").isHidden());
  await jump("#contact");
  await p.click("[data-copy]");
  await p.waitForSelector("[data-state=success]");
  assert.equal(await p.innerText(".controls [role=status]"), "Email copied!");
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    await p.getAttribute("[data-copy]", "data-copy")
  );
  await wait(280);
  await snap("copy");
  await wait(1850);
  assert.equal(await p.innerText("[data-copy]"), "Copy");
  await p.click("#top");
  await p.waitForFunction(() => scrollY === 0);
  await wait();
  assert(await p.locator("#top").isHidden());
  await jump("#projects");
  if (touch) await p.tap(".shot");
  else await p.click(".shot");
  await p.waitForSelector(".expand-image");
  await wait();
  if (!touch) await align("projects");
  assert.equal(await p.evaluate(() => scrollY), 0);
  await p.click(".expand-image");
  await wait();
  await snap("lightbox");
  assert.equal(
    await p.evaluate(() => getComputedStyle(document.documentElement).overflow),
    "hidden"
  );
  assert.equal(await p.locator(".gallery-controls:visible").count(), 0);
  if (touch) await p.tap(".viewer-tools button");
  else {
    await p.keyboard.press("Shift+Tab");
    assert(await p.locator(".preview a:focus").count());
    await p.keyboard.press("Escape");
  }
  await wait();
  assert(await p.locator(".preview").isHidden());
  if (!touch) assert(await p.locator(".expand-image:focus").count());
  await p.locator(".back").first().click();
  await p.waitForSelector("#projects");
  await wait();
  assert.equal(await p.locator("[data-tracking]").count(), 0);
  console.log(mode, "passed");
  await p.close();
};
try {
  for (const mode of ["desktop", "touch", "reduced"]) await check(mode);
  assert.deepEqual(errors, []);
} finally {
  console.log(errors);
  await browser.close();
  await s.stop();
}
