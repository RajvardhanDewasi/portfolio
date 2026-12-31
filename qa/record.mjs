import { output } from "./output.mjs";
import { preview } from "astro";
import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const server = await preview({ server: { host: "127.0.0.1", port: 4389 } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const cd = await p.context().newCDPSession(p);
  const frames = [];
  cd.on("Page.screencastFrame", (event) => {
    cd.send("Page.screencastFrameAck", { sessionId: event.sessionId }).catch(() => {});
    if (!frames.length || event.metadata.timestamp - frames.at(-1).t > 0.045)
      frames.push({ data: event.data, t: event.metadata.timestamp });
  });
  await p.goto("http://127.0.0.1:4389/#projects");
  await p.waitForTimeout(900);
  await cd.send("Page.startScreencast", {
    format: "jpeg",
    quality: 90,
    maxWidth: 1280,
    maxHeight: 800,
  });
  const move = async (x, y, steps = 12) => {
    const start = point;
    for (let n = 1; n <= steps; n++) {
      await p.mouse.move(
        start.x + ((x - start.x) * n) / steps,
        start.y + ((y - start.y) * n) / steps
      );
      await p.waitForTimeout(28);
    }
    point = { x, y };
  };
  let point = { x: 40, y: 465 };
  const follow = async (selector) => {
    const rect = await p.locator(selector).first().boundingBox();
    await move(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await p.waitForTimeout(330);
  };
  await follow(".shot");
  await move(1048, 294, 20);
  await follow(".showpiece .primary");
  await p.click(".showpiece .primary");
  await p.waitForSelector(".expand-image");
  await p.waitForTimeout(700);
  await p.click(".expand-image");
  await p.waitForTimeout(1100);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(620);
  await p.click(".back");
  await p.waitForSelector("#projects");
  await p.waitForTimeout(700);
  await p.click("[data-section=experience]");
  await p.waitForTimeout(1500);
  await p.click("[data-section=contact]");
  await p.waitForTimeout(1250);
  await p.click("[data-copy]");
  await p.waitForTimeout(1250);
  await cd.send("Page.stopScreencast");
  console.log("Captured", frames.length, "frames");
  const encoder = await browser.newPage();
  const encoded = await encoder.evaluate(async (frames) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 800;
    const context = canvas.getContext("2d");
    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm;codecs=vp8",
      videoBitsPerSecond: 4500000,
    });
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    const done = new Promise((resolve) => (recorder.onstop = resolve));
    recorder.start();
    const start = performance.now();
    for (const { data, t } of frames) {
      const img = new Image();
      img.src = "data:image/jpeg;base64," + data;
      await img.decode();
      const delay = (t - frames[0].t) * 1000 - (performance.now() - start);
      if (delay > 0) await new Promise((r) => setTimeout(r, delay));
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    await new Promise((r) => setTimeout(r, 450));
    recorder.stop();
    await done;
    const blob = new Blob(chunks, { type: "video/webm" });
    const video = document.createElement("video");
    video.src = URL.createObjectURL(blob);
    await video.play().catch(() => {});
    await new Promise((resolve, reject) => {
      video.onloadeddata = resolve;
      video.onerror = reject;
      if (video.readyState >= 2) resolve();
    });
    if (!video.videoWidth) throw Error("Unreadable capture");
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.readAsDataURL(blob);
    });
  }, frames);
  assert(encoded.length > 10000);
  mkdirSync(output + "motion", { recursive: true });
  writeFileSync(output + "motion/portfolio.webm", Buffer.from(encoded, "base64"));
  console.log("WebM decoded and written");
} finally {
  await browser.close();
  await server.stop();
}
