import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const server = await preview({ server: { host: "127.0.0.1", port: 4396 } });
const b = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:4396";
const ids = ["home", "projects", "about", "skills", "experience", "achievements", "contact"];
const errors = [];
try {
  for (const width of [1440, 320, 375, 390, 430, 768, 1024, 1280, 1920]) {
    const p = await b.newPage({
      viewport: { width, height: width < 500 ? 800 : 900 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(3000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await p.goto(base + "/");
    await p.evaluate(() => document.fonts.ready);
    const check = async (id) => {
      await p
        .waitForFunction(
          (id) => document.querySelector("#nav [aria-current]")?.dataset.section === id,
          id
        )
        .catch(async (e) => {
          console.log(
            "issue",
            e.message,
            await p.evaluate(
              (id) => [
                document.querySelector("#nav [aria-current]")?.hash,
                scrollY,
                document.getElementById(id)?.getBoundingClientRect().top,
                performance.getEntriesByType("navigation")[0].type,
                location.hash,
              ],
              id
            )
          );
          errors.push("active " + id + " " + width);
        });
      const [pos, head, extra] = await p.evaluate(
        (id) => [
          document.getElementById(id).getBoundingClientRect().top,
          document.querySelector("header").getBoundingClientRect().bottom,
          document.documentElement.scrollWidth - innerWidth,
        ],
        id
      );
      if (extra > 0 || (id !== "home" && pos < head - 1) || pos > innerHeightLimit())
        errors.push([width, id, pos, head, extra]);
    };
    function innerHeightLimit() {
      return 540;
    }
    const navigate = async (id) => {
      if (width <= 900) await p.click("#menu");
      await p.click('[data-section="' + id + '"]');
      assert.equal(await p.getAttribute("#menu", "aria-expanded"), "false");
      await check(id);
    };
    for (const id of ids) await navigate(id);
    await p.goBack();
    await check("achievements");
    await p.goForward();
    await check("contact");
    const length = await p.evaluate(() => history.length);
    await p.evaluate(() => window.scrollTo(0, 0));
    await check("home");
    assert.equal(await p.evaluate(() => history.length), length);
    await p.click('.hello a[href="/#projects"]');
    await check("projects");
    await p.click("#top");
    await check("home");
    await navigate("contact");
    await check("contact");
    if (width === 1440 || width === 390) {
      for (const id of ids) {
        await p.goto(base + "/#" + id);
        await p.reload();
        await check(id);
      }
      await p.goto(base + "/contact/");
      await p.waitForURL("**/#contact");
      await check("contact");
      for (const slug of ["triagedesk", "agrisense", "paper-trading", "techgiteasy"]) {
        await p.goto(base + "/projects/" + slug + "/");
        assert.equal(await p.locator("h1").count(), 1);
        assert.equal(await p.locator(".case-nav a").count(), 2);
        await navigate("about");
      }
      await p.goto(base + "/");
      for (const img of await p.locator("img").all())
        await img.evaluate((i) => {
          i.loading = "eager";
          return i.decode();
        });
      await sharp(await p.screenshot({ fullPage: true }))
        .resize({ width: width === 1440 ? 650 : 320 })
        .png()
        .toFile(output + "hybrid" + width + ".png");
    }
    await p.close();
    console.log("checked", width, errors.slice(-3));
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  await server.stop();
}
