import { origin } from "./origin.mjs";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";

const files = new Set(
  readdirSync("dist", { recursive: true, withFileTypes: false }).map((f) => f.replaceAll("\\", "/"))
);
const read = (file) => readFileSync("dist/" + file, "utf8");
const routes = [...files]
  .filter((f) => f.endsWith("/index.html") && f !== "contact/index.html")
  .map((f) => "/" + f.slice(0, -10));
routes.unshift("/");
for (const required of [
  "/about/",
  "/projects/",
  "/skills/",
  "/coding-stats/",
  "/achievements/",
  "/projects/techgiteasy/",
  "/projects/triagedesk/",
  "/projects/paper-trading/",
  "/projects/agrisense/",
])
  assert(routes.includes(required), required);
for (const id of ["home", "projects", "about", "skills", "experience", "achievements", "contact"])
  assert(read("index.html").includes('id="' + id + '"'), id);
const assets = new Set();
for (const path of routes) {
  const html = read(path.slice(1) + "index.html");
  assert.match(html, /<h1[ >]/);
  assert(html.includes('rel="canonical" href="' + origin + path + '"'), path);
  assert(html.includes('property="og:url" content="' + origin + path + '"'), path);
  assert(html.includes('property="og:image:alt"'), path);
  const social = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
  assert(social.origin === origin && files.has(social.pathname.slice(1)), path);
  assert(read("sitemap-0.xml").includes("<loc>" + origin + path + "</loc>"), path);
}
assert(read("robots.txt").includes(origin + "/sitemap-index.xml"));
assert(read("sitemap-index.xml").includes(origin + "/sitemap-0.xml"));
assert(read("contact/index.html").includes("/#contact"));
for (const name of ["404.html", "resume.pdf", "share.jpg"]) assert(files.has(name), name);
for (const file of files) {
  if (!/\.(html|css|xml|js|txt)$/.test(file)) continue;
  const body = read(file);
  assert(!/https?:\/\/(localhost|127\.0\.0\.1)\b/.test(body), file);
  if (!/\.(html|css)$/.test(file)) continue;
  for (const m of body.matchAll(/(?:\b(?:src|href|poster)=["']|url\(["']?)([^"'\s)]+)/g)) {
    const url = new URL(m[1], origin + "/" + file);
    if (url.origin !== origin) continue;
    const path = decodeURIComponent(url.pathname.slice(1));
    const target = path && !path.endsWith("/") ? path : path + "index.html";
    if (!path && url.hash)
      assert(read("index.html").includes('id="' + url.hash.slice(1) + '"'), url.hash);
    assert(
      files.has(target) || files.has(target + "/index.html"),
      file + " references missing " + path
    );
    assets.add(path);
  }
}
console.log("Verified", routes.length, "routes, custom 404 and", assets.size, "local targets.");
