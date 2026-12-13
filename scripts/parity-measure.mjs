// Measure the parity targets that the mockup audit called out.
import puppeteer from "puppeteer-core";
const BASE = process.argv[2] ?? "http://localhost:3260";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const login = await fetch(`${BASE}/api/seller/session`, {
  method: "POST",
  body: new URLSearchParams({ token: "lapakkilat-demo", next: "/seller/new" }),
  redirect: "manual",
});
const cookie = (login.headers.getSetCookie?.() ?? [])
  .find((v) => v.startsWith("lk_seller="))
  ?.split(";")[0]
  .split("=")[1];

const browser = await puppeteer.launch({ executablePath: EDGE, headless: "new", args: ["--no-sandbox"] });

async function measure(path, viewport, selector) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  if (cookie) {
    await browser.setCookie({ name: "lk_seller", value: cookie, domain: new URL(BASE).hostname, path: "/" });
  }
  await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 900));
  const out = await page.evaluate((sel) => {
    const box = (el) => (el ? el.getBoundingClientRect() : null);
    const style = (el) => (el ? getComputedStyle(el) : null);
    const root = document.querySelector("main") ?? document.body;
    const result = { fontFamilyBody: style(document.body).fontFamily };
    const h1 = document.querySelector("h1");
    if (h1) {
      const s = style(h1);
      result.h1 = {
        width: Math.round(box(h1).width),
        height: Math.round(box(h1).height),
        lineHeight: s.lineHeight,
        lines: Math.round(box(h1).height / parseFloat(s.lineHeight)),
        fontSize: s.fontSize,
        family: s.fontFamily,
      };
    }
    const heroGrid = document.querySelector("#cara-kerja")?.previousElementSibling?.querySelector(".lg\\:grid-cols-12");
    if (heroGrid) {
      const cols = [...heroGrid.children].map((el) => Math.round(box(el).width));
      result.heroColumns = cols;
    }
    if (sel) {
      const el = document.querySelector(sel);
      if (el) result.selected = { height: Math.round(box(el).height), width: Math.round(box(el).width), bg: style(el).backgroundColor };
    }
    const sidebar = document.querySelector("aside");
    if (sidebar) result.sidebar = { width: Math.round(box(sidebar).width), bg: style(sidebar).backgroundColor };
    const topbar = document.querySelector("header");
    if (topbar) result.topbar = { height: Math.round(box(topbar).height) };
    const hitl = [...document.querySelectorAll("section")].find((s) => (s.getAttribute("aria-label") ?? "").includes("HITL"));
    if (hitl) result.hitlCard = { height: Math.round(box(hitl).height) };
    result.scrollWidth = document.documentElement.scrollWidth;
    result.clientWidth = document.documentElement.clientWidth;
    return result;
  }, selector);
  await page.close();
  return out;
}

const rows = [];
for (const vp of [
  { width: 1024, height: 900 },
  { width: 1440, height: 900 },
]) {
  const label = `${vp.width}`;
  rows.push({ route: "/", vp: label, ...(await measure("/", vp)) });
  rows.push({
    route: "/seller/dashboard",
    vp: label,
    ...(await measure("/seller/dashboard/bazar-kemang", vp)),
  });
}

console.log(JSON.stringify(rows, null, 2));
await browser.close();
