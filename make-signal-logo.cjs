// Build NycheKit "Signal" logo SVGs (outlined glyphs) from Bricolage Grotesque.
// Signal direction: lowercase "nyche", Bricolage 800, tight tracking, the y set
// in a solid highlighter block with an ink y. Division name ("kit") follows in
// the light weight, per the brand's family rule.
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const outDir = process.argv[2];
fs.mkdirSync(outDir, { recursive: true });

const bold = opentype.loadSync(path.join(__dirname, 'brico-1.ttf'));
const light = opentype.loadSync(path.join(__dirname, 'brico-0.ttf'));
const HL = '#FFDD3C', INK = '#0B0B0B', COBALT = '#1F3BFF';
const r = (n) => Math.round(n * 100) / 100;

// Lay out the wordmark at font size F; returns {w, h, svgInner(textColor, kitColor)}
function wordmark(F) {
  const track = -0.0375 * F; // -6px @ 160px
  const padX = 0.0625 * F, padB = 0.0875 * F, marg = 0.0375 * F;
  const asc = bold.ascender / bold.unitsPerEm * F, desc = -bold.descender / bold.unitsPerEm * F;
  const base = asc + 0.02 * F; // baseline y with a little headroom
  const parts = [];
  let x = 0;
  const glyphs = (font, text, color) => {
    for (const ch of text) {
      const p = font.getPath(ch, x, base, F);
      parts.push({ d: p.toPathData(2), color });
      x += font.getAdvanceWidth(ch, F) + track;
    }
  };
  glyphs(bold, 'n', 'TEXT');
  // highlighter block around the y (line-height .9 box, bottom padding)
  x += marg;
  const yAdv = bold.getAdvanceWidth('y', F);
  const lineTop = base - asc + (asc + desc - 0.9 * F) / 2;
  const block = { x: x, y: lineTop, w: yAdv + 2 * padX, h: 0.9 * F + padB };
  x += padX;
  parts.push({ rect: block });
  const yp = bold.getPath('y', x, base, F);
  parts.push({ d: yp.toPathData(2), color: 'INK' });
  x += yAdv + padX + marg + track;
  glyphs(bold, 'che', 'TEXT');
  x += 0.16 * F; // word space before the division name
  glyphs(light, 'kit', 'KIT');
  const w = x - track;
  const h = Math.max(block.y + block.h, base + desc);
  const top = Math.min(0, block.y);
  return {
    w: r(w), h: r(h - top), top: r(top),
    inner: (text, kit) =>
      parts.map((p) => p.rect
        ? `<rect x="${r(p.rect.x)}" y="${r(p.rect.y)}" width="${r(p.rect.w)}" height="${r(p.rect.h)}" fill="${HL}"/>`
        : `<path d="${p.d}" fill="${p.color === 'INK' ? INK : p.color === 'KIT' ? kit : text}"/>`).join(''),
  };
}

// Mark: highlighter square with an ink y.
function markSVG(S, rounded) {
  const F = S * 0.69;
  const p = bold.getPath('y', 0, 0, F);
  const bb = p.getBoundingBox();
  const dx = (S - (bb.x2 - bb.x1)) / 2 - bb.x1;
  const dy = (S - (bb.y2 - bb.y1)) / 2 - bb.y1 - S * 0.02;
  const g = bold.getPath('y', dx, dy, F).toPathData(2);
  return { bg: `<rect width="${S}" height="${S}"${rounded ? ` rx="${S * 0.22}"` : ''} fill="${HL}"/>`, glyph: `<path d="${g}" fill="${INK}"/>` };
}

const wm = wordmark(100);
const svg = (w, h, vbY, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${vbY} ${w} ${h}" width="${w}" height="${h}">${inner}</svg>\n`;
fs.writeFileSync(path.join(outDir, 'nychekit-wordmark-ink.svg'), svg(wm.w, wm.h, wm.top, wm.inner(INK, '#55565C')));
fs.writeFileSync(path.join(outDir, 'nychekit-wordmark-white.svg'), svg(wm.w, wm.h, wm.top, wm.inner('#FFFFFF', '#C3CEFF')));
const m = markSVG(64, true);
fs.writeFileSync(path.join(outDir, 'nychekit-mark.svg'), svg(64, 64, 0, m.bg + m.glyph));
// Raw pieces for the icon generator (1024 canvas).
const big = markSVG(1024, false);
const wmBig = wordmark(100);
fs.writeFileSync(
  path.join(outDir, 'signal-logo.json'),
  JSON.stringify({
    colors: { highlight: HL, ink: INK, cobalt: COBALT },
    markGlyph1024: big.glyph,
    wordmark: { w: wmBig.w, h: wmBig.h, top: wmBig.top, white: wmBig.inner('#FFFFFF', '#C3CEFF') },
  })
);
console.log('wordmark', wm.w, 'x', wm.h, '→', outDir);
