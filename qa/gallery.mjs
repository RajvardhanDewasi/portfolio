import { preview } from "astro";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({ server: { host: "127.0.0.1", port: 4388 } });
const browser = await chromium.launch({ channel: "chrome" });
const root = "http://127.0.0.1:4388";
try {
  const p = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  p.setDefaultTimeout(4000);
  // Exercise a two-image viewer in this browser only. Neither the build nor content changes.
  await p.route("**/projects/triagedesk/", async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(
        /data-images="[^"]*"/,
        "data-images='" +
          JSON.stringify([
            { src: "/triage.webp", alt: "TriageDesk" },
            { src: "/paper.webp", alt: "Paper Trading Simulator" },
          ]) +
          "'"
      )
      .replace(/class="gallery-controls" hidden/, 'class="gallery-controls"');
    await route.fulfill({ response, body: body.replace("1 / 1 </span>", "1 / 2 </span>") });
  });
  await p.goto(root + "/projects/triagedesk/");
  await p.tap(".expand-image");
  const check = async (n) => {
    assert.equal((await p.innerText(".gallery-controls span")).trim(), n + " / 2");
    assert.equal(
      await p.getAttribute(".preview img", "src"),
      n === 1 ? "/triage.webp" : "/paper.webp"
    );
    await p.locator(".preview img").evaluate((el) => el.decode());
  };
  await check(1);
  await p.tap('[aria-label="Next screenshot"]');
  await check(2);
  await p.tap('[aria-label="Previous screenshot"]');
  await check(1);
  await p.keyboard.press("ArrowLeft");
  await check(2);
  await p.keyboard.press("ArrowRight");
  await check(1);
  const session = await p.context().newCDPSession(p);
  for (const dir of [-1, 1]) {
    const rect = await p.locator(".preview img").boundingBox();
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    for (const [type, touchPoints] of [
      ["touchStart", [{ x, y }]],
      ["touchMove", [{ x: x + dir * 100, y }]],
      ["touchEnd", []],
    ]) {
      await session.send("Input.dispatchTouchEvent", { type, touchPoints });
    }
    await p.waitForTimeout(120);
    await check(dir === -1 ? 2 : 1);
  }
  await p.locator('[aria-label="Next screenshot"]').focus();
  await p.keyboard.press("Tab");
  assert(await p.locator(".preview a:focus").count());
  await p.keyboard.press("Shift+Tab");
  assert(await p.locator('[aria-label="Next screenshot"]:focus').count());
  await p.keyboard.press("Escape");
  assert(await p.locator(".expand-image:focus").count());
  console.log(
    "Two-image browser-only gallery passed arrows, swipes, buttons, counter, focus loop and Escape"
  );
} finally {
  await browser.close();
  await server.stop();
}
