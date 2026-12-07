// Rewrites Nura.original.html -> index.html for the API-driven frontend:
//   - removes the static sidebar sections (replaced by #sidebar-sections)
//   - removes the static disease panels (replaced by #disease-panels)
//   - neutralises the inline searchData[] and TRADRUGS_DATA[] arrays
//   - injects <script src="/app.js">
// app.js then fetches /api/content and renders everything.
//
//   node scripts/refactor-frontend.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
let html = readFileSync(join(ROOT, 'Nura.original.html'), 'utf8');

function replaceBetween(label, startMarker, endMarker, replacement, { keepEnd = true } = {}) {
  const start = html.indexOf(startMarker);
  if (start < 0) throw new Error(`[${label}] start marker not found: ${startMarker}`);
  const endFrom = html.indexOf(endMarker, start + startMarker.length);
  if (endFrom < 0) throw new Error(`[${label}] end marker not found: ${endMarker}`);
  const end = keepEnd ? endFrom : endFrom + endMarker.length;
  html = html.slice(0, start) + replacement + html.slice(end);
}

// 1) Sidebar sections -> single injection point (keep mgmt-main div).
replaceBetween(
  'sidebar',
  '<!-- ADULT -->',
  '<div class="mgmt-main" id="mgmt-main">',
  '<div id="sidebar-sections"></div>\n    </div>\n\n    '
);

// 2) Disease panels -> single injection point (keep panel-default + end marker).
replaceBetween(
  'panels',
  '<!-- HEART FAILURE -->',
  '</div><!-- end mgmt-main -->',
  '<div id="disease-panels"></div>\n    ',
  { keepEnd: true }
);

// 3) Neutralise inline data arrays (app.js repopulates them from the API).
replaceBetween('searchData', 'const searchData=[', 'function openSearch', 'var searchData=[];\n\n', { keepEnd: true });
replaceBetween('tradrugs', 'const TRADRUGS_DATA = [', '\n];', 'var TRADRUGS_DATA = [];', { keepEnd: false });

// 4) Inject app.js before </body>.
if (!html.includes('src="/app.js"')) {
  html = html.replace('</body>', '  <script src="/app.js"></script>\n</body>');
}

writeFileSync(join(ROOT, 'index.html'), html, 'utf8');

const sizeKB = (html.length / 1024).toFixed(0);
console.log(`Wrote index.html (${sizeKB} KB)`);
console.log('Checks:');
console.log('  #sidebar-sections :', html.includes('id="sidebar-sections"'));
console.log('  #disease-panels   :', html.includes('id="disease-panels"'));
console.log('  panel-default kept:', html.includes('id="panel-default"'));
console.log('  searchData stub   :', html.includes('var searchData=[];'));
console.log('  TRADRUGS stub     :', html.includes('var TRADRUGS_DATA = [];'));
console.log('  app.js injected   :', html.includes('src="/app.js"'));
console.log('  old panel removed :', !html.includes('id="panel-hf"'));
console.log('  old btn removed   :', !html.includes("selectDisease('hf',this)"));
