// Diagnose which font family actually renders in the browser.
import puppeteer from "puppeteer-core";
const BASE = process.argv[2] ?? "http://localhost:3250";
const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  headless: "new",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE + "/", { waitUntil: "networkidle2" });

const report = await page.evaluate(async () => {
  await document.fonts.ready;
  const pick = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const s = getComputedStyle(el);
    return {
      selector,
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      letterSpacing: s.letterSpacing,
      lineHeight: s.lineHeight,
    };
  };
  const loaded = [...document.fonts].map((f) => ({
    family: f.family,
    weight: f.weight,
    style: f.style,
    status: f.status,
  }));
  return {
    body: pick("body"),
    h1: pick("h1"),
    heroLead: pick("h1 + p"),
    mono: pick(".font-mono"),
    brand: pick("header a span span"),
    loadedFamilies: [...new Set(loaded.map((f) => f.family))],
    loadedCount: loaded.length,
    plusJakartaLoaded: document.fonts.check('16px "__PlusJakartaSans_placeholder"'),
    variables: {
      display: getComputedStyle(document.documentElement).getPropertyValue("--lk-font-display"),
      mono: getComputedStyle(document.documentElement).getPropertyValue("--lk-font-mono"),
      nextSans: getComputedStyle(document.documentElement).getPropertyValue("--font-plus-jakarta"),
      nextMono: getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono"),
    },
  };
});
console.log(JSON.stringify(report, null, 2));
await browser.close();
