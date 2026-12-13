// Serve .pages-build/out under /<repo>/ and verify it in a real browser.
// Usage: node scripts/check-pages.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const ROOT = process.cwd();
const OUT = path.join(ROOT, ".pages-build", "out");
const REPO = process.env.PAGES_REPO ?? "lapakkilat-agent";
const BASE = `/${REPO}`;
const PORT = 3300;
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const EXTERNAL = process.env.PAGES_URL ? process.env.PAGES_URL.replace(/\/$/, "") : null;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
};

const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!pathname.startsWith(BASE)) {
    res.writeHead(404).end("outside base path");
    return;
  }
  let rel = pathname.slice(BASE.length);
  if (rel === "" || rel === "/") rel = "/index.html";
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.join(OUT, rel);
  if (!file.startsWith(OUT)) {
    res.writeHead(403).end("forbidden");
    return;
  }
  let target = file;
  if (!fs.existsSync(target) && !path.extname(rel)) {
    const alt = path.join(OUT, rel, "index.html");
    if (fs.existsSync(alt)) target = alt;
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    res.writeHead(404, { "content-type": "text/plain" }).end("404 " + rel);
    return;
  }
  res.writeHead(200, {
    "content-type": MIME[path.extname(target)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  fs.createReadStream(target).pipe(res);
});

if (!EXTERNAL) await new Promise((resolve) => server.listen(PORT, resolve));

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});

const routes = ["/", "/demo/split/"];
const viewports = [
  { name: "320", width: 320, height: 900 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 },
];

const results = [];
for (const route of routes) {
  for (const vp of viewports) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });
    const failed = [];
    const errors = [];
    page.on("requestfailed", (r) => failed.push(r.url().replace(`http://localhost:${PORT}`, "")));
    page.on("response", (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url().replace(`http://localhost:${PORT}`, "")}`);
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160));
    });
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));

    const url = `${EXTERNAL ?? `http://localhost:${PORT}${BASE}`}${route}`;
    const response = await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 });
    const metrics = await page.evaluate(() => {
      const de = document.documentElement;
      return {
        overflow: de.scrollWidth - de.clientWidth,
        h1: document.querySelectorAll("h1").length,
        sections: [...document.querySelectorAll("section[id]")].map((s) => s.id),
        ctas: [...document.querySelectorAll('a[href*="demo/split"]')].length,
        anchors: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")),
        text: (document.body.innerText ?? "").slice(0, 160).replace(/\s+/g, " "),
      };
    });
    results.push({
      route,
      vp: vp.name,
      status: response?.status() ?? 0,
      ...metrics,
      failed: [...new Set(failed)].slice(0, 5),
      errors: [...new Set(errors)].slice(0, 3),
    });
    await page.close();
  }
}

await browser.close();
if (!EXTERNAL) server.close();

fs.writeFileSync("scripts/pages-report.json", JSON.stringify(results, null, 2));

let failures = 0;
for (const r of results) {
  const bad = r.status !== 200 || r.overflow > 1 || r.h1 !== 1 || r.failed.length > 0 || r.errors.length > 0;
  if (bad) failures += 1;
  console.log(
    `${r.route.padEnd(14)} ${r.vp.padEnd(5)} code=${r.status} ovf=${r.overflow} h1=${r.h1} ctas=${r.ctas} ${bad ? "FAIL" : "ok"}`,
  );
  if (r.failed.length) console.log("   failed:", r.failed.join(" | "));
  if (r.errors.length) console.log("   console:", r.errors.join(" | "));
}
console.log(`\npages=${results.length} failures=${failures}`);
console.log(`sections: ${results[0].sections.join(", ")}`);
process.exit(failures ? 1 : 0);
