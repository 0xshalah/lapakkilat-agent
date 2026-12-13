import puppeteer from "puppeteer-core";
const BASE = process.argv[2] ?? "http://localhost:3231";
const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  headless: "new",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE + "/", { waitUntil: "networkidle2" });
const stats = await page.evaluate(() => {
  const count = (root) => {
    let words = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement;
      if (!el) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const value = (walker.currentNode.textContent ?? "").trim();
      if (value) words += value.split(/\s+/).length;
    }
    return words;
  };
  const rows = [];
  for (const section of document.querySelectorAll("section, footer")) {
    rows.push({
      id: section.id || section.tagName.toLowerCase(),
      words: count(section),
      nodes: section.querySelectorAll("p,li,td,th,span,button,a,h2,h3").length,
    });
  }
  return rows;
});
console.log(JSON.stringify(stats, null, 2));
await browser.close();
