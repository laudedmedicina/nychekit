// Generate the source app-icon / splash PNGs for @capacitor/assets in the
// NycheKit "Signal" style (from the Nyche logo directions): the highlighter
// square with an ink "y" as the mark; the full wordmark on cobalt for the splash.
// Glyphs are pre-outlined in public/brand/signal-logo.json, so no font is needed.
// Outputs into mobile/assets/ with the exact names @capacitor/assets expects:
//   icon-only.png, icon-foreground.png, icon-background.png, splash.png, splash-dark.png
//
//   node scripts/gen-icons.mjs
// then:  cd mobile && npx capacitor-assets generate --android

import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ASSETS = join(ROOT, 'mobile', 'assets');
// sharp is installed in mobile/, not at the repo root — resolve it from there.
const require = createRequire(join(ROOT, 'mobile', 'package.json'));
const sharp = require('sharp');
mkdirSync(ASSETS, { recursive: true });

const LOGO = JSON.parse(readFileSync(join(ROOT, 'public', 'brand', 'signal-logo.json'), 'utf8'));
const { highlight: HL, cobalt: COBALT } = LOGO.colors;

const svg = (inner, w = 1024, h = 1024) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`);

// The ink "y" laid out on a 1024 square; scaled about the centre.
const glyph = (scale) =>
  `<g transform="translate(512,512) scale(${scale}) translate(-512,-512)">${LOGO.markGlyph1024}</g>`;

async function png(buf, file, w = 1024, h = w) {
  await sharp(buf, { density: 384 }).resize(w, h).png().toFile(join(ASSETS, file));
  console.log('  ✓', file);
}

async function main() {
  console.log('Generating Signal icons → mobile/assets/');
  // Legacy square/round icon: highlighter ground + ink y
  await png(svg(`<rect width="1024" height="1024" fill="${HL}"/>` + glyph(0.86)), 'icon-only.png');
  // Adaptive icon: highlighter background, y kept inside the ~66% safe zone
  await png(svg(`<rect width="1024" height="1024" fill="${HL}"/>`), 'icon-background.png');
  await png(svg(glyph(0.62)), 'icon-foreground.png');
  // Splash: the white wordmark centred on cobalt, 2732²
  const S = 2732;
  const wm = LOGO.wordmark;
  const k = (S * 0.56) / wm.w; // wordmark spans ~56% of the width
  const tx = (S - wm.w * k) / 2;
  const ty = (S - wm.h * k) / 2 - wm.top * k;
  const splash = svg(
    `<rect width="${S}" height="${S}" fill="${COBALT}"/><g transform="translate(${tx},${ty}) scale(${k})">${wm.white}</g>`,
    S,
    S
  );
  await png(splash, 'splash.png', S);
  await png(splash, 'splash-dark.png', S);
  console.log('\nNext: cd mobile && npx capacitor-assets generate --android');
}

main().catch((e) => { console.error(e); process.exit(1); });
