import { preview } from "astro";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({ server: { host: "127.0.0.1", port: 4384 } });
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of [
    "/",
    "/about/",
    "/projects/",
    "/projects/triagedesk/",
    "/projects/paper-trading/",
    "/projects/agrisense/",
    "/projects/techgiteasy/",
    "/skills/",
    "/achievements/",
    "/coding-stats/",
    "/404",
  ]) {
    await page.goto("http://127.0.0.1:4384" + path);
    if (path === "/coding-stats/") await page.waitForSelector("#refresh:enabled");
    if (path === "/skills/")
      await page.evaluate(() =>
        document.querySelectorAll("details").forEach((el) => (el.open = true))
      );
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1363, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 1024 ? 635 : width < 500 ? 844 : 936 });
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth) issues.push("overflow");
        const signature = document.querySelector(".hello h1");
        if (signature && innerWidth >= 741 && signature.scrollWidth > signature.clientWidth + 2)
          issues.push("name reaches NOVA");
        for (const el of document.querySelectorAll(
          "h1,h2,h3,button,a,summary,small,.method,.showpiece"
        )) {
          const rect = el.getBoundingClientRect();
          if (!rect.width || el.closest(".skip")) continue;
          if (rect.left < -1 || rect.right > innerWidth + 1) issues.push(el.outerHTML.slice(0, 70));
        }
        return issues;
      });
      if (issues.length) errors.push([path, width, issues]);
    }
    console.log(path, "checked at ten widths");
  }
  console.log(errors);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.stop();
}
