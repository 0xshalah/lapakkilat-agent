// Exhaustive responsive audit across real device widths.
// Usage: node scripts/audit-responsive.mjs [baseUrl]
// Hard failures: page overflow, elements escaping the viewport, console errors.
// Soft warnings: tap targets under 24px, text under 9px.
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = (process.argv[2] ?? "http://localhost:3214").replace(/\/$/, "");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const VIEWPORTS = [
  { name: "280x653", width: 280, height: 653 },
  { name: "320x568", width: 320, height: 568 },
  { name: "360x640", width: 360, height: 640 },
  { name: "375x667", width: 375, height: 667 },
  { name: "390x844", width: 390, height: 844 },
  { name: "414x896", width: 414, height: 896 },
  { name: "480x800", width: 480, height: 800 },
  { name: "600x960", width: 600, height: 960 },
  { name: "640x960", width: 640, height: 960 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "820x1180", width: 820, height: 1180 },
  { name: "912x1368", width: 912, height: 1368 },
  { name: "568x320", width: 568, height: 320 },
  { name: "667x375", width: 667, height: 375 },
  { name: "812x375", width: 812, height: 375 },
  { name: "1024x600", width: 1024, height: 600 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1180x820", width: 1180, height: 820 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1680x1050", width: 1680, height: 1050 },
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "2560x1440", width: 2560, height: 1440 },
  { name: "3440x1440", width: 3440, height: 1440 },
];

const ROUTES = [
  { path: "/", auth: false },
  { path: "/seller/new", auth: true },
  { path: "/seller/dashboard/bazar-kemang", auth: true },
  { path: "/s/bazar-kemang", auth: false },
  { path: "/s/bazar-kemang/item/itm_01", auth: false },
  { path: "/demo/split", auth: false },
];

async function sellerCookie() {
  const body = new URLSearchParams({ token: "lapakkilat-demo", next: "/seller/new" });
  const response = await fetch(`${BASE}/api/seller/session`, {
    method: "POST",
    body,
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
  });
  const raw = response.headers.getSetCookie?.() ?? [];
  for (const line of raw) {
    const match = line.match(/lk_seller=([^;]+)/);
    if (match) return match[1];
  }
  return null;
}

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});

const cookie = await sellerCookie();
console.log(cookie ? "[audit] seller session ok" : "[audit] seller session FAILED");

const results = [];
for (const route of ROUTES) {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    if (route.auth && cookie) {
      await browser.setCookie({
        name: "lk_seller",
        value: cookie,
        domain: new URL(BASE).hostname,
        path: "/",
      });
    }
    const consoleErrors = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text().slice(0, 140));
    });
    page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 140)));

    let status = 0;
    try {
      const response = await page.goto(BASE + route.path, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      status = response?.status() ?? 0;
      await new Promise((resolve) => setTimeout(resolve, 250));
    } catch (error) {
      consoleErrors.push("nav: " + error.message.slice(0, 120));
    }

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const vw = doc.clientWidth;
      const overflow = doc.scrollWidth - vw;

      const describe = (el) => {
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : "";
        const cls = typeof el.className === "string" ? el.className.split(/\s+/).slice(0, 3).join(".") : "";
        const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
        return `${tag}${id}${cls ? "." + cls : ""} "${text}"`;
      };

      const inScroller = (el) => {
        let node = el.parentElement;
        while (node) {
          const style = getComputedStyle(node);
          if (/(auto|scroll)/.test(style.overflowX) && node !== document.body) return true;
          node = node.parentElement;
        }
        return false;
      };

      const escaped = [];
      for (const el of document.body.querySelectorAll("*")) {
        const rect = el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || style.display === "none") continue;
        if (style.position === "fixed") continue;
        if (rect.right > vw + 2 || rect.left < -2) {
          if (!inScroller(el)) escaped.push(describe(el));
        }
        if (escaped.length >= 6) break;
      }

      const clipped = [];
      for (const el of document.body.querySelectorAll("h1,h2,h3,p,span,td,th,button,a,li")) {
        const style = getComputedStyle(el);
        if (style.overflowX !== "hidden" && style.textOverflow !== "ellipsis") continue;
        if (typeof el.className === "string" && el.className.includes("sr-only")) continue;
        // Ellipsis truncation is intentional, not a layout failure.
        if (typeof el.className === "string" && el.className.includes("truncate")) continue;
        if (style.display === "none" || style.visibility === "hidden" || el.clientWidth === 0) continue;
        if (el.scrollWidth > el.clientWidth + 4 && el.clientWidth > 0) {
          clipped.push(describe(el));
        }
        if (clipped.length >= 5) break;
      }

      const smallTargets = [];
      for (const el of document.querySelectorAll("button,a[href],input,select")) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || style.display === "none") continue;
        if (typeof el.className === "string" && el.className.includes("sr-only")) continue;
        if (style.display === "none" || style.visibility === "hidden" || el.clientWidth === 0) continue;
        if (rect.height < 24 || rect.width < 24) {
          smallTargets.push({ el: describe(el), w: Math.round(rect.width), h: Math.round(rect.height) });
        }
        if (smallTargets.length >= 5) break;
      }

      let tinyFont = 0;
      for (const el of document.querySelectorAll("p,span,li,td,label,a,button")) {
        const size = parseFloat(getComputedStyle(el).fontSize);
        const text = (el.textContent ?? "").trim();
        if (text.length > 0 && size < 9) tinyFont += 1;
      }

      const imagesNoDims = [...document.querySelectorAll("img")].filter(
        (img) => !img.getAttribute("width") || !img.getAttribute("height"),
      ).length;

      return {
        overflow,
        escaped: [...new Set(escaped)],
        clipped: [...new Set(clipped)],
        smallTargets,
        tinyFont,
        imagesNoDims,
        h1: document.querySelectorAll("h1").length,
        title: document.title,
      };
    });

    results.push({
      route: route.path,
      vp: vp.name,
      status,
      ...metrics,
      consoleErrors: [...new Set(consoleErrors)].slice(0, 3),
    });
    await page.close();
  }
  console.log(`[audit] ${route.path} done`);
}

await browser.close();
fs.writeFileSync("scripts/responsive-audit.json", JSON.stringify(results, null, 2));

let hard = 0;
let warn = 0;
const byRoute = new Map();
for (const r of results) {
  const bad =
    (r.status !== 200 && r.status !== 304) ||
    r.overflow > 1 ||
    r.escaped.length > 0 ||
    r.consoleErrors.length > 0;
  if (bad) hard += 1;
  if (r.smallTargets.length || r.clipped.length || r.tinyFont > 5 || r.imagesNoDims > 0) warn += 1;
  const key = r.route;
  if (bad || r.smallTargets.length || r.clipped.length || r.tinyFont > 5) {
    const list = byRoute.get(key) ?? [];
    list.push(r);
    byRoute.set(key, list);
  }
}

console.log("\nroute                          vp         code ovf esc clip small tiny img");
for (const r of results) {
  const flag =
    (r.status !== 200 && r.status !== 304) || r.overflow > 1 || r.escaped.length || r.consoleErrors.length
      ? "FAIL"
      : r.smallTargets.length || r.clipped.length || r.tinyFont > 5
        ? "warn"
        : "ok";
  console.log(
    r.route.padEnd(30),
    r.vp.padEnd(10),
    String(r.status).padEnd(4),
    String(r.overflow).padEnd(3),
    String(r.escaped.length).padEnd(3),
    String(r.clipped.length).padEnd(4),
    String(r.smallTargets.length).padEnd(5),
    String(r.tinyFont).padEnd(4),
    String(r.imagesNoDims.length).padEnd(3),
    flag,
  );
}

console.log(`\ncombos=${results.length} hardFailures=${hard} warnings=${warn}`);
if (hard || warn) {
  console.log("\n--- details ---");
  for (const [route, rows] of byRoute) {
    console.log(`\n${route}`);
    for (const r of rows) {
      if (r.status !== 200 && r.status !== 304) console.log(`  ${r.vp} status=${r.status} ${r.consoleErrors.join(" | ")}`);
      if (r.overflow > 1) console.log(`  ${r.vp} overflow=${r.overflow}px`);
      for (const e of r.escaped) console.log(`  ${r.vp} escaped: ${e}`);
      for (const c of r.clipped) console.log(`  ${r.vp} clipped: ${c}`);
      for (const s of r.smallTargets) console.log(`  ${r.vp} small: ${s.w}x${s.h} ${s.el}`);
      if (r.tinyFont > 5) console.log(`  ${r.vp} tinyFont=${r.tinyFont}`);
      if (r.imagesNoDims) console.log(`  ${r.vp} imagesWithoutDimensions=${r.imagesNoDims}`);
      if (r.consoleErrors.length) console.log(`  ${r.vp} console: ${r.consoleErrors.join(" | ")}`);
    }
  }
}

console.log(`\nreport -> scripts/responsive-audit.json`);
process.exit(hard > 0 ? 1 : 0);
