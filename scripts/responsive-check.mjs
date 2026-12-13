// Automated responsive + a11y smoke check for the six routes.
// Usage: node scripts/responsive-check.mjs [baseUrl]
// Requires a running server (npm run dev / next start).
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3211";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const VIEWPORTS = [
  { name: "320", width: 320, height: 900 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 },
];
const ROUTES = [
  "/",
  "/seller/new",
  "/seller/dashboard/bazar-kemang",
  "/s/bazar-kemang",
  "/s/bazar-kemang/item/itm_01",
  "/demo/split",
];

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});

const results = [];
for (const route of ROUTES) {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    const errors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(String(err)));
    let status = 0;
    try {
      const response = await page.goto(BASE + route, { waitUntil: "networkidle2", timeout: 45000 });
      status = response?.status() ?? 0;
    } catch (error) {
      errors.push("navigation: " + error.message);
    }
    const metrics = await page.evaluate(() => {
      const de = document.documentElement;
      const overflow = de.scrollWidth - de.clientWidth;
      const smallTargets = [...document.querySelectorAll("button, a[href]")].filter((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || style.display === "none") return false;
        // Skip-links are intentionally 1x1 until focused.
        if (typeof el.className === "string" && el.className.includes("sr-only")) return false;
        return rect.width < 24 || rect.height < 24;
      }).map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName.toLowerCase(),
          text: (el.textContent ?? "").trim().slice(0, 40),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        };
      });
      const unlabeled = [...document.querySelectorAll("button")].filter((el) => {
        const text = (el.textContent ?? "").trim();
        return !text && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby");
      }).length;
      return {
        title: document.title,
        overflow,
        h1: document.querySelectorAll("h1").length,
        headers: document.querySelectorAll("header").length,
        smallTargets,
        unlabeledButtons: unlabeled,
        bodyText: (document.body.innerText ?? "").slice(0, 120).replace(/\s+/g, " "),
      };
    });
    results.push({ route, viewport: vp.name, status, ...metrics, errors: errors.slice(0, 3) });
    await page.close();
  }
}

await browser.close();
fs.writeFileSync("scripts/responsive-report.json", JSON.stringify(results, null, 2));

let failures = 0;
console.log("route".padEnd(34), "vp".padEnd(6), "code", "ovf", "h1", "hdr", "small", "unlbl");
for (const r of results) {
  const statusOk = r.status === 200 || r.status === 304;
  const bad = !statusOk || r.overflow > 1 || r.h1 > 1 || r.errors.length > 0;
  if (bad) failures += 1;
  console.log(
    r.route.padEnd(34),
    r.viewport.padEnd(6),
    String(r.status).padEnd(4),
    String(r.overflow).padEnd(3),
    String(r.h1).padEnd(2),
    String(r.headers).padEnd(3),
    String(r.smallTargets.length).padEnd(5),
    String(r.unlabeledButtons).padEnd(5),
    bad ? "FAIL" : "",
  );
  if (r.smallTargets.length) {
    console.log("   small:", r.smallTargets.map((t) => `${t.tag}(${t.w}x${t.h}) "${t.text}"`).join(" | "));
  }
  if (r.errors.length) console.log("   console:", r.errors.join(" | "));
}
console.log(`\nroutes=${results.length} failures=${failures}`);
console.log(`report -> scripts/responsive-report.json`);
process.exit(failures > 0 ? 1 : 0);
