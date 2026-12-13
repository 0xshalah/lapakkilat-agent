// Copy density audit: how much text does a judge actually see per page?
// Usage: node scripts/copy-audit.mjs [baseUrl]
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = (process.argv[2] ?? "http://localhost:3230").replace(/\/$/, "");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const ROUTES = [
  { path: "/", auth: false, limit: 900 },
  { path: "/judge", auth: false, limit: 450 },
  { path: "/seller/new", auth: true, limit: 350 },
  { path: "/seller/dashboard/bazar-kemang", auth: true, limit: 450 },
  { path: "/s/bazar-kemang", auth: false, limit: 260 },
  { path: "/s/bazar-kemang/item/itm_01", auth: false, limit: 320 },
  { path: "/demo/split", auth: false, limit: 500 },
];

async function sellerCookie() {
  const response = await fetch(`${BASE}/api/seller/session`, {
    method: "POST",
    body: new URLSearchParams({ token: "lapakkilat-demo", next: "/seller/new" }),
    redirect: "manual",
  });
  const line = (response.headers.getSetCookie?.() ?? []).find((v) => v.startsWith("lk_seller="));
  return line?.split(";")[0].split("=")[1] ?? null;
}

const cookie = await sellerCookie();
const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});

const rows = [];
for (const route of ROUTES) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  if (cookie) {
    await browser.setCookie({
      name: "lk_seller",
      value: cookie,
      domain: new URL(BASE).hostname,
      path: "/",
    });
  }
  await page.goto(BASE + route.path, { waitUntil: "networkidle2", timeout: 45000 });
  await new Promise((resolve) => setTimeout(resolve, 250));

  const data = await page.evaluate(() => {
    const visible = (el) => {
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    };
    const inClosedDetails = (el) => {
      const details = el.closest("details");
      if (!details || details.open) return false;
      return !el.closest("summary");
    };
    const isClamped = (el) => {
      const style = getComputedStyle(el);
      const clamp = style.webkitLineClamp;
      return clamp && clamp !== "none" && el.scrollHeight > el.clientHeight + 2;
    };
    const hiddenByClamp = (el) => {
      let node = el;
      while (node && node !== document.body) {
        if (isClamped(node)) return true;
        node = node.parentElement;
      }
      return false;
    };

    // Count only text a judge can actually see: skip sr-only, closed details and clamped text.
    let words = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const el = node.parentElement;
      if (!el) continue;
      if (!visible(el)) continue;
      if (typeof el.className === "string" && el.className.includes("sr-only")) continue;
      if (inClosedDetails(el) || hiddenByClamp(el)) continue;
      const value = (node.textContent ?? "").trim();
      if (value) words += value.split(/\s+/).length;
    }

    const paragraphs = [...document.querySelectorAll("p,summary")]
      .filter((el) => visible(el) && !inClosedDetails(el) && !hiddenByClamp(el))
      .map((el) => (el.innerText ?? "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 140)
      .slice(0, 8);
    const visibleNodes = [...document.querySelectorAll("h1,h2,h3,h4,p,li,td,th,button,a,label,span,summary")].filter(
      (el) => visible(el) && !(typeof el.className === "string" && el.className.includes("sr-only")),
    ).length;
    return { words, paragraphs, visibleNodes, h1: document.querySelectorAll("h1").length };
  });

  rows.push({
    route: route.path,
    limit: route.limit,
    words: data.words,
    visibleNodes: data.visibleNodes,
    longParagraphs: data.paragraphs,
    h1: data.h1,
    readSeconds: Math.round((data.words / 200) * 60),
  });
  await page.close();
  console.log(`[copy] ${route.path}`);
}

await browser.close();
fs.writeFileSync("scripts/copy-audit.json", JSON.stringify(rows, null, 2));

console.log("\nroute                          words  limit  read  long  nodes");
for (const r of rows) {
  const flag = r.words > r.limit || r.longParagraphs.length > 0 ? "TIGHT" : "ok";
  console.log(
    r.route.padEnd(30),
    String(r.words).padEnd(6),
    String(r.limit).padEnd(6),
    `${r.readSeconds}s`.padEnd(5),
    String(r.longParagraphs.length).padEnd(5),
    String(r.visibleNodes).padEnd(5),
    flag,
  );
}

const over = rows.filter((r) => r.words > r.limit || r.longParagraphs.length > 0);
if (over.length) {
  console.log("\n--- yang masih perlu dipangkas ---");
  for (const r of over) {
    if (r.words > r.limit) console.log(`${r.route}: ${r.words} kata > batas ${r.limit}`);
    for (const p of r.longParagraphs) console.log(`  >140ch: "${p.slice(0, 120)}..."`);
  }
}
process.exit(over.length ? 1 : 0);
