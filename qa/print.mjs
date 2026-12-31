import { output } from "./output.mjs";
import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.goto(new URL("../resume.html", import.meta.url).href);
await page.pdf({
  path: output + "Rajvardhan-Dewasi-Draft.pdf",
  preferCSSPageSize: true,
  printBackground: true,
});
await browser.close();
