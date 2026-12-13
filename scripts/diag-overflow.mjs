// Temporary diagnostic: list elements that push the document wider than the viewport.
import puppeteer from "puppeteer-core";

const BASE = process.argv[2] ?? "http://localhost:3214";
const ROUTE = process.argv[3] ?? "/seller/dashboard/bazar-kemang";
const WIDTH = Number(process.argv[4] ?? 320);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const PUBLIC = ROUTE.startsWith("http");
const login = PUBLIC ? null : await fetch(`${BASE}/api/seller/session`, {
  method: "POST",
  body: new URLSearchParams({ token: "lapakkilat-demo", next: "/seller/new" }),
  redirect: "manual",
});
const cookieLine = login ? (login.headers.getSetCookie?.() ?? []).find((v) => v.startsWith("lk_seller=")) : null;
const cookie = cookieLine?.split(";")[0].split("=")[1];

const browser = await puppeteer.launch({ executablePath: EDGE, headless: "new", args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: WIDTH, height: 800 });
if (cookie) await browser.setCookie({ name: "lk_seller", value: cookie, domain: new URL(BASE).hostname, path: "/" });
await page.goto(PUBLIC ? ROUTE : BASE + ROUTE, { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 400));

const report = await page.evaluate(() => {
  const doc = document.documentElement;
  const vw = doc.clientWidth;
  const describe = (el) => {
    const tag = el.tagName.toLowerCase();
    const cls = typeof el.className === "string" ? el.className.slice(0, 90) : "";
    return `${tag}${el.id ? "#" + el.id : ""} [${cls}]`;
  };
  const rows = [];
  for (const el of document.body.querySelectorAll("*")) {
    const rect = el.getBoundingClientRect();
    if (rect.width < 1) continue;
    if (rect.right > vw + 0.5) {
      const style = getComputedStyle(el);
      rows.push({
        el: describe(el),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        w: Math.round(rect.width),
        pos: style.position,
        ox: style.overflowX,
        scrollW: el.scrollWidth,
        clientW: el.clientWidth,
      });
    }
  }
  rows.sort((a, b) => b.right - a.right);
  return {
    vw,
    scrollWidth: doc.scrollWidth,
    bodyScroll: document.body.scrollWidth,
    rows: rows.slice(0, 15),
    near: rows.filter((r) => r.right <= vw + 60).slice(0, 12),
    wide: [...document.body.querySelectorAll("*")]
      .filter((el) => {
        const s = getComputedStyle(el);
        return !/(auto|scroll|hidden|clip)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
      })
      .map((el) => ({ el: describe(el), scrollW: el.scrollWidth, clientW: el.clientWidth }))
      .sort((a, b) => b.scrollW - a.scrollW)
      .slice(0, 10),
    scrollers: [...document.querySelectorAll("*")]
      .filter((el) => {
        const s = getComputedStyle(el);
        return /(auto|scroll)/.test(s.overflowX) && el.scrollWidth > el.clientWidth;
      })
      .map((el) => ({ el: describe(el), scrollW: el.scrollWidth, clientW: el.clientWidth })),
  };
});

console.log(JSON.stringify(report, null, 2));
await browser.close();
