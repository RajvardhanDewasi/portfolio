import assert from "node:assert/strict";
import { preview } from "astro";
import { chromium } from "playwright";

const server = await preview({ server: { host: "127.0.0.1", port: 4385 } });
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:4385";
const errors = [];
async function page(options = {}) {
  const p = await browser.newPage({ baseURL: base, reducedMotion: "reduce", ...options });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (error) => errors.push(error.message));
  p.on("response", (r) => {
    if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.url());
  });
  return p;
}

async function navigation(motion) {
  const p = await page({ reducedMotion: motion, viewport: { width: 1363, height: 936 } });
  await p.goto("/#projects");
  const lead = p.locator("#projects .triage .primary");
  for (let i = 0; i < 4; i++) {
    await lead.click();
    await p.waitForSelector(".expand-image");
    if (i < 2) await p.waitForTimeout(500);
    if (i % 2) await p.goBack();
    else await p.getByText("Back to Home · Projects").first().click();
    await p.waitForURL(base + "/#projects");
    await p.waitForFunction(() => document.activeElement?.matches(".triage .primary"));
  }
  await p.goto("/projects/");
  assert.equal(await p.locator(".shelf.list .primary:visible").count(), 4);
  await p.click(".switch-view");
  await p.click(".paper .spine");
  await p.reload();
  await p.waitForSelector(".paper .primary");
  assert.equal(await p.getAttribute(".sound", "aria-pressed"), "false");
  const tracks = await p.locator(".volume").evaluateAll((xs) =>
    xs.map((x) => {
      const r = x.getBoundingClientRect();
      return { left: r.left, right: r.right, width: r.width };
    })
  );
  assert(tracks.every((x, i) => x.width >= 52 && (!i || tracks[i - 1].right < x.left)));
  await p.focus(".paper .primary");
  await p.keyboard.press("ArrowRight");
  await p.waitForSelector(".agri .primary:focus");
  await p.keyboard.press("ArrowLeft");
  await p.waitForSelector(".paper .primary:focus");
  await p.keyboard.press("Enter");
  await p.waitForURL("**/projects/paper-trading/");
  await p.locator("[data-back]").first().click();
  await p.waitForSelector(".paper .primary:focus");
  await p.setViewportSize({ width: 768, height: 936 });
  await p.waitForSelector(".shelf.list");
  assert.equal(await p.locator(".spine:visible").count(), 0);
  for (const id of ["Node.js", "C++", "PostgreSQL"]) {
    await p.goto("/skills/#skill-" + encodeURIComponent(id));
    await p.waitForFunction((id) => document.activeElement.id === "skill-" + id, id);
    const top = await p.evaluate(() => document.activeElement.getBoundingClientRect().top);
    assert(top > 65, "skill hidden by header: " + id);
  }
  await p.locator("#skill-PostgreSQL a").first().click();
  await p.waitForURL("**/projects/paper-trading/");
  await p.locator("[data-back]").first().click();
  await p.waitForURL("**/skills/#skill-PostgreSQL");
  await p.close();
  console.log(motion, "history, rapid navigation, keyboard shelf, skills passed");
}

async function stats() {
  const p = await page();
  let response = "fail";
  // Isolated browser fixtures only, never included in the website.
  const push = {
    type: "PushEvent",
    repo: { name: "owner/one" },
    created_at: "2026-01-01T23:58:00Z",
  };
  const events = [
    { ...push, id: "1" },
    { ...push, id: "1" },
    { ...push, id: "2" },
    { ...push, id: "3", repo: { name: "owner/two" } },
    { ...push, id: "4", created_at: "2026-01-02T00:01:00Z" },
    { ...push, id: "5", type: "CreateEvent" },
  ];
  await p.route("https://**/*", (route) => {
    if (response === "fail") return route.fulfill({ status: 503, json: {} });
    const url = route.request().url();
    const json = url.includes("/solved")
      ? { solvedProblem: 0 }
      : url.includes("jogruber")
        ? { contributions: [] }
        : url.includes("/events/") && response === "group"
          ? events
          : [];
    return route.fulfill({ json });
  });
  await p.goto("/coding-stats/");
  const ready = () => p.waitForSelector("#refresh:enabled");
  await ready();
  assert.equal(await p.locator("#stats [role=status] a").count(), 4);
  response = "empty";
  await p.click("#refresh");
  await ready();
  assert.match(await p.innerText("#events"), /No recent/);
  assert.match(await p.innerText("#repos"), /No public/);
  assert.match(await p.innerText("#calendar"), /No contribution/);
  response = "group";
  await p.click("#refresh");
  await ready();
  const rows = await p.locator("#events p:has(a)").allTextContents();
  assert.equal(rows.length, 4);
  assert.match(rows[0], /2026-01-02 · 1 push/);
  assert(rows.some((row) => row.includes("2 pushes")));
  await p.reload();
  await ready();
  assert.match(await p.innerText("#freshness"), /Cached/);
  await p.evaluate(() => {
    const key = Object.keys(localStorage).find((key) => key.includes("/events/"));
    const data = JSON.parse(localStorage.getItem(key));
    data.at -= 7200000;
    localStorage.setItem(key, JSON.stringify(data));
  });
  response = "fail";
  await p.click("#refresh");
  await ready();
  assert.match(await p.innerText("#events"), /Cached · 2 h ago/);
  assert.match(await p.innerText("#events"), /2 pushes/);
  await p.close();
  console.log("Stats failure, retry, empty results, grouping, cache and stale data passed");
}

try {
  for (const motion of ["no-preference", "reduce"]) await navigation(motion);
  await stats();
  for (const width of [320, 390, 768, 1024, 1363, 1440]) {
    const p = await page({
      javaScriptEnabled: false,
      viewport: { width, height: width === 1024 ? 580 : 844 },
    });
    await p.goto("/");
    assert.equal(await p.locator("nav a:visible").count(), 8);
    assert.equal(await p.locator(".showpiece .primary:visible").count(), 3);
    assert.equal(await p.locator(".nova-preview").getAttribute("href"), "/resume.pdf");
    assert.equal(await p.locator("a[download]:visible").count(), 1);
    await p.click(".hello a[href='/#projects']");
    await p.waitForURL("**/#projects");
    await p.goto("/projects/");
    assert.equal(await p.locator(".cover:visible").count(), 4);
    await p.click(".paper .primary");
    assert.equal(await p.locator(".back").first().getAttribute("href"), "/projects/");
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("Core navigation without JavaScript passed at six widths");
} finally {
  await browser.close();
  await server.stop();
}
