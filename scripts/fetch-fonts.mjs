// One-time: download the latin woff2 files so builds never depend on Google Fonts.
import fs from "node:fs";
import path from "node:path";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const OUT = path.join(process.cwd(), "src", "fonts");
fs.mkdirSync(OUT, { recursive: true });

async function grab(family, query, filename) {
  const url = `https://fonts.googleapis.com/css2?family=${family}:${query}&display=swap`;
  const response = await fetch(url, { headers: { "user-agent": UA } });
  if (!response.ok) throw new Error(`${family}: css ${response.status}`);
  const css = await response.text();
  const blocks = css.split("/*");
  const latin = blocks.find((block) => block.startsWith(" latin */")) ?? css;
  const match = latin.match(/url\((https:\/\/[^)]+\.woff2)\)/);
  if (!match) throw new Error(`${family}: no latin woff2 in css`);
  const font = await fetch(match[1], { headers: { "user-agent": UA } });
  if (!font.ok) throw new Error(`${family}: woff2 ${font.status}`);
  const buffer = Buffer.from(await font.arrayBuffer());
  fs.writeFileSync(path.join(OUT, filename), buffer);
  console.log(`${family} -> src/fonts/${filename} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

await grab("Plus+Jakarta+Sans", "wght@200..800", "PlusJakartaSans-latin.woff2");
await grab("JetBrains+Mono", "wght@100..800", "JetBrainsMono-latin.woff2");
