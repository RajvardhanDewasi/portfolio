import { preview } from "astro";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4383";
const s = await preview({ server: { host: "127.0.0.1", port: 4383 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 850 } });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    addEventListener("pagereveal", (event) => {
      if (event.viewTransition) document.documentElement.dataset.shared = "yes";
    });
  });
  const wait = (ms) => p.waitForTimeout(ms);
  const highlight = async (selector, icon) => {
    const target = p.locator(selector).first();
    await target.hover();
    await wait(350);
    const matrix = await target
      .locator(icon)
      .first()
      .evaluate((el) => getComputedStyle(el).transform);
    assert.notEqual(matrix, "none", selector);
  };
  await p.goto(base);
  await wait(1100);
  await highlight(".controls a", ".direction");
  await highlight('.hello a[href="/#projects"]', ".direction");
  await p.hover(".networks a[download]");
  await wait(80);
  assert(
    await p
      .locator(".networks a[download] .direction")
      .first()
      .evaluate((el) => el.getAnimations().length > 0)
  );
  await p.goto(base + "/projects/");
  assert.equal(await p.locator(".cover:visible").count(), 4);
  await wait(600);
  for (const el of await p.locator(".showpiece .project-links a").all()) {
    await el.hover();
    await wait(310);
    const [url, transform] = await el.evaluate((el) => [
      el.href,
      getComputedStyle(el.querySelector("span,svg")).transform,
    ]);
    assert.notEqual(transform, "none", url);
    assert(!url.includes("undefined"));
    if (url.startsWith(base)) assert.equal((await p.request.get(url)).status(), 200);
  }
  await p.locator(".showpiece .primary").first().click();
  await p.waitForSelector(".expand-image");
  await wait(550);
  console.log("Cross-document transition", await p.locator("html").getAttribute("data-shared"));
  await highlight(".back", "svg");
  await p.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await wait(450);
  await highlight("#top", "svg");
  await p.click("#top");
  await p.waitForFunction(() => scrollY === 0);
  await p.goto(base + "/404");
  assert(await p.locator(".progress").isHidden());
  await highlight(".scene .cta", ".direction");
  await p.goto(base + "/#contact");
  await wait(500);
  await highlight(".controls a", ".direction");
  await highlight('footer a[href*="github.com"]', ".direction");
  assert.deepEqual(errors, []);
  console.log("Passed action checks");
} finally {
  await b.close();
  await s.stop();
}
