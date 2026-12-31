import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({ server: { host: "127.0.0.1", port: 4392 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  const root = "http://127.0.0.1:4392";
  await p.goto(root);
  for (const url of await p
    .locator("nav [data-section]")
    .evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
    await p.click('nav a[href="' + url + '"]');
    await p.waitForFunction(
      (hash) => document.querySelector("#nav [aria-current]")?.hash === hash,
      url.slice(1)
    );
    assert.equal(p.url(), root + url);
    assert.ok((await p.reload()).ok());
  }
  await p.goto(root + "/projects/");
  await p.click(".switch-view");
  await p.click(".paper .spine");
  await p.click(".paper .cover");
  await p.goBack();
  await p.waitForSelector(".paper .cover:visible");
  await p.goForward();
  assert.match(p.url(), /paper-trading/);
  for (const width of [320, 375, 768, 1024, 1280, 1536]) {
    await p.setViewportSize({ width, height: 800 });
    for (const path of [
      "/",
      "/projects/paper-trading",
      "/contact",
      "/skills",
      "/coding-stats",
      "/404",
      "/missing",
    ]) {
      const r = await p.goto(root + path);
      if (width === 320)
        console.log(path, r.status(), await p.locator("h1").first().textContent({ timeout: 2000 }));
      if (path === "/coding-stats" && width === 375) {
        await p.waitForTimeout(2400);
        await p.screenshot({ path: output + "live.png", fullPage: true });
      }
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        console.log("overflow", path, width);
    }
  }
  console.log("Navigation complete");
} finally {
  await b.close();
  await server.stop();
}
