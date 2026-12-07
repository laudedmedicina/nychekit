// Download the Google Fonts used by NycheKit as local woff2 files, so the offline APK
// renders pixel-perfect without internet. Output goes to mobile/assets/ :
//   mobile/assets/fonts/*.woff2
//   mobile/assets/fonts.css   (local @font-face rules)
// build-mobile.mjs copies these into the bundle and rewrites index.html to use them.
//
//   node scripts/fetch-fonts.mjs

import { writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ASSETS = join(ROOT, 'mobile', 'assets');
const FONTS = join(ASSETS, 'fonts');

// Same families/weights the page requests in index.html.
const CSS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap';

// A modern UA makes Google return woff2 (smallest, best supported).
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

async function main() {
  if (existsSync(FONTS)) rmSync(FONTS, { recursive: true, force: true });
  mkdirSync(FONTS, { recursive: true });

  console.log('Fetching font CSS…');
  const css = await (await fetch(CSS_URL, { headers: { 'User-Agent': UA } })).text();

  // Collect every gstatic woff2 URL and give each a stable local filename.
  const urls = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/g)].map((m) => m[1]);
  const unique = [...new Set(urls)];
  console.log(`Found ${unique.length} woff2 files`);

  let localCss = css;
  let i = 0;
  for (const url of unique) {
    const buf = Buffer.from(await (await fetch(url, { headers: { 'User-Agent': UA } })).arrayBuffer());
    const name = `nura-font-${String(i++).padStart(2, '0')}.woff2`;
    writeFileSync(join(FONTS, name), buf);
    localCss = localCss.split(url).join(`fonts/${name}`); // rewrite every occurrence
    process.stdout.write(`  ↓ ${name} (${(buf.length / 1024).toFixed(0)} KB)\n`);
  }

  writeFileSync(join(ASSETS, 'fonts.css'), localCss);
  console.log(`\nWrote mobile/assets/fonts.css + ${unique.length} woff2 files`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
