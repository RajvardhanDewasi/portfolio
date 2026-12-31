import { output } from "./output.mjs";
import { chromium } from "playwright";
import { preview } from "astro";
import sharp from "sharp";
import fs from "node:fs";
import assert from "node:assert/strict";
const checked = new Set();
async function checkLocalLinks(page) {
  const links = await page
    .locator('a[href^="/"]')
    .evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")));
  for (const href of links) {
    if (checked.has(href)) continue;
    const { origin, pathname, hash } = new URL(href, base);
    if (origin !== base) continue;
    let target = "dist" + decodeURIComponent(pathname);
    if (fs.statSync(target, { throwIfNoEntry: false })?.isDirectory()) {
      target = target.replace(/\/$/, "") + "/index.html";
    }
    assert(fs.existsSync(target), "Missing local target " + href);
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const html = fs.readFileSync(target, "utf8");
      assert(html.includes('id="' + id + '"'), "Missing fragment " + href);
    }
    checked.add(href);
  }
  const ids = await page.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  assert.equal(new Set(ids).size, ids.length, "Duplicate HTML id on " + page.url());
}
const server = await preview({ server: { host: "127.0.0.1", port: 4391 } });
const base = "http://127.0.0.1:4391";
const b = await chromium.launch({ channel: "chrome" });
try {
  const routes = [
    "/",
    "/about",
    "/projects",
    "/projects/triagedesk",
    "/projects/paper-trading",
    "/projects/agrisense",
    "/skills",
    "/achievements",
    "/coding-stats",
    "/contact",
    "/404",
    "/projects/techgiteasy",
  ];
  for (const width of [1440, 768, 390]) {
    const height = width === 1440 ? 900 : width === 768 ? 1024 : 844;
    const p = await b.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
      permissions: ["clipboard-read", "clipboard-write"],
    });
    p.setDefaultTimeout(3500);
    p.on("pageerror", (e) => console.log("ERROR", e.message));
    p.on("console", (e) => {
      if (e.type() === "error") console.log(e.text().slice(0, 130));
    });
    const imgs = [];
    for (const [i, path] of routes.entries()) {
      const r = await p.goto(base + path);
      if (!r.ok() && i !== 10) console.log("route", path, r.status());
      if (i === 10 && r.status() === 404 && !(await p.locator("h1").count()))
        await p.goto(base + "/404.html");
      if (width === 1440) await p.reload();
      await p.evaluate(() => document.fonts.ready);
      if (i === 8) {
        await p.waitForTimeout(1800);
        console.log((await p.innerText("#stats")).slice(0, 320));
        await p.click("#refresh", { timeout: 11000 });
      }
      if (i === 6) {
        for (const s of await p.locator("summary").all()) await s.click();
      }
      if (i === 9) {
        await p.click("[data-copy]");
        console.log(await p.innerText("[data-copy]"));
      }
      await p.evaluate(() => window.scrollTo(0, 0));
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        console.log("overflow", width, path);
      await checkLocalLinks(p);
      if (i === 0) {
        if (width === 1440) {
          for (const a of await p.locator(".shot").all()) {
            await a.hover();
            await a.focus();
          }
        } else {
          await p.click("#menu");
          await p.keyboard.press("Escape");
          await p.evaluate(() => scrollTo(0, 0));
        }
      }
      const buffer = await p.screenshot({ fullPage: true });
      await sharp(buffer)
        .resize({ width: i === 0 ? 820 : 420, withoutEnlargement: true })
        .png()
        .toFile(output + "" + width + "-" + i + ".png");
      imgs.push({
        input: await sharp(buffer)
          .resize(275, 390, { fit: "contain", position: "top", background: "#06131a" })
          .png()
          .toBuffer(),
        top: Math.floor(i / 4) * 400,
        left: (i % 4) * 280,
      });
    }
    await sharp({ create: { width: 1120, height: 1200, channels: 3, background: "#555" } })
      .composite(imgs)
      .png()
      .toFile(output + "" + width + ".png");
    await p.close();
  }
  console.log("Verified", checked.size, "local links, fragments and page IDs");
} finally {
  await b.close();
  await server.stop();
}
