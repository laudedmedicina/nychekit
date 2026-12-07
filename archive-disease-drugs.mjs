// Snapshot the disease "treatment drug" rows that used to surface in the Drugs
// overlay search, before they were removed in favour of an EDA-registry-only
// drug reference. They are NOT deleted from the app — they still live inside
// each disease's sections in the DB / content.json and on the disease pages.
// This is just a standalone list for future reuse.
//
//   node scripts/archive-disease-drugs.mjs

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const data = JSON.parse(readFileSync(join(ROOT, 'content.json'), 'utf8'));
const rows = [];
data.diseases.forEach((d) => {
  (d.sections || []).forEach((s) => {
    (s.drugs || []).forEach((g) => {
      rows.push({
        disease: d.name,
        category: d.categorySlug,
        section: s.title,
        name: g.name || '',
        drugClass: g.drugClass || '',
        dose: g.dose || '',
        note: g.note || '',
      });
    });
  });
});

mkdirSync(join(ROOT, 'archive'), { recursive: true });
const out = {
  archivedAt: '2026-07-24',
  note: 'Disease treatment-drug rows, removed from the Drugs overlay search (now EDA-registry-only). Still present in content.json / DB under each disease.sections[].drugs and on the disease pages. To resurface in the overlay, re-add window.__diseaseDrugs to filterTradrugs in app.js.',
  count: rows.length,
  drugs: rows,
};
writeFileSync(join(ROOT, 'archive', 'disease-treatment-drugs.json'), JSON.stringify(out, null, 2));
console.log(`archived ${rows.length} disease treatment-drug rows → archive/disease-treatment-drugs.json`);
