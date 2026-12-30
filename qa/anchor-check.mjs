import { preview } from "astro";
import { chromium } from "playwright";
const s = await preview({ server: { host: "127.0.0.1", port: 4387 } });
const b = await chromium.launch({ channel: "chrome" });
let failures = 0;
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  for (let i = 0; i < 5; i++) {
    for (const id of [
      "home",
      "about",
      "skills",
      "projects",
      "experience",
      "achievements",
      "contact",
    ]) {
      await p.goto("http://127.0.0.1:4387/#" + id);
      await p.reload();
      await p.waitForTimeout(240);
      const [current, top] = await p.evaluate(
        (id) => [
          document.querySelector("#nav [aria-current]")?.hash,
          document.getElementById(id).getBoundingClientRect().top,
        ],
        id
      );
      if (current !== "#" + id) {
        failures++;
        console.log(i, id, current, top);
      }
    }
  }
  if (failures) throw Error(failures + " failed fragment reloads");
  console.log("Passed 35 fragment reloads");
} finally {
  await b.close();
  await s.stop();
}
