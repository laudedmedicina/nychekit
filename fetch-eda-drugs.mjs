// Fetch + compact the full Egyptian drug registry for the Drugs overlay.
//
//   node scripts/fetch-eda-drugs.mjs [path-to-local-egyptian-drugs.json]
//
// Source: https://github.com/karem505/egyptian-drug-database (CC0-1.0) — a
// snapshot of the Egyptian Drug Authority's EDDB (~25,000 registered drugs:
// trade name EN/AR, scientific composition, manufacturer, class, route, EGP price).
//
// Output: public/eda-drugs.json
//   { v: 1, source, fetched, fields: [...], drugs: [[en, ar, sci, mfr, class, route, price], ...] }
// Array-of-arrays keeps the bundle small enough to ship inside the offline APK.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const RAW_URL =
  'https://raw.githubusercontent.com/karem505/egyptian-drug-database/main/data/egyptian-drugs.json';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT = join(ROOT, 'public', 'eda-drugs.json');

async function loadSource() {
  const localPath = process.argv[2];
  if (localPath) {
    console.log(`reading local file: ${localPath}`);
    return JSON.parse(readFileSync(localPath, 'utf8'));
  }
  console.log(`downloading ${RAW_URL} …`);
  const res = await fetch(RAW_URL);
  if (!res.ok) throw new Error(`download failed: HTTP ${res.status}`);
  return res.json();
}

const clean = (s) => (s == null ? '' : String(s).replace(/\s+/g, ' ').trim());

// ── Readable casing ──────────────────────────────────────────────────────────
// The EDA registry is ALL CAPS. Title-case it for display, while keeping
// dose units lowercase (mg, ml…) and codes/abbreviations uppercase (F.C., IU, B1).
const UNIT_MAP = { mg: 'mg', ml: 'ml', gm: 'gm', g: 'g', mcg: 'mcg', kg: 'kg', iu: 'IU', l: 'L', cm: 'cm', mm: 'mm' };
const SMALL_WORDS = new Set(['of', 'for', 'with', 'and', 'or', 'in', 'the', 'a', 'an', 'to', 'by', 'per']);
const KEEP_UPPER = new Set(['mup', 'gsk', 'cid', 'nsaid', 'ors', 'acei', 'arb', 'ppi', 'ssri', 'dna', 'hiv', 'ent', 'cns', 'iv', 'im', 'sc', 'sr', 'xr', 'er', 'cr', 'es', 'hcl']);

function titleCase(s) {
  if (!s) return '';
  return s
    .split(' ')
    .map((tok, ti) => {
      const t = tok.toLowerCase();
      const bare = t.replace(/[.,]+$/, '');
      // number fused with a unit: 600mg → 600mg (unit normalised)
      const fused = bare.match(/^(\d+(?:[.,]\d+)?)([a-z]+)$/);
      if (fused && UNIT_MAP[fused[2]]) return t.replace(fused[2], UNIT_MAP[fused[2]]);
      if (UNIT_MAP[bare]) return t.replace(bare, UNIT_MAP[bare]);
      if (KEEP_UPPER.has(bare)) return t.toUpperCase();
      if (ti > 0 && SMALL_WORDS.has(bare)) return t;
      // 1–2 letter codes (optionally + digits): B1, ES, XR — read as codes, keep upper
      if (/^[a-z]{1,2}\d*$/.test(bare)) return t.toUpperCase();
      // capitalize every alpha run: amoxicillin+clavulanic → Amoxicillin+Clavulanic,
      // f.c.tabs. → F.C.Tabs. (single-letter runs get capitalized too)
      let cased = t.replace(/[a-z]+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1));
      // units embedded next to digits/slashes stay lowercase: 156Mg/5Ml → 156mg/5ml
      cased = cased.replace(
        /(^|[\d./(])(Mg|Ml|Gm|Mcg|Kg|Iu)(?=$|[\d./)])/g,
        (m, a, u) => a + (u === 'Iu' ? 'IU' : u.toLowerCase())
      );
      return cased;
    })
    .join(' ');
}

// Class/route use "." as a hierarchy separator (ORAL.SOLID) → "Oral · Solid".
const caseTaxonomy = (s) =>
  titleCase(clean(s).replace(/\./g, ' · ').replace(/\s+·\s*$/, ''));

// Scientific compositions chain with "+" — space it out for readability.
const caseScientific = (s) => titleCase(clean(s).replace(/\s*\+\s*/g, ' + '));

async function main() {
  const raw = await loadSource();
  if (!Array.isArray(raw) || !raw.length) throw new Error('unexpected source shape');

  const seen = new Set();
  const drugs = [];
  for (const d of raw) {
    const en = clean(d.commercial_name_en);
    if (!en) continue;
    const row = [
      titleCase(en),
      clean(d.commercial_name_ar),
      caseScientific(d.scientific_name),
      titleCase(clean(d.manufacturer)),
      caseTaxonomy(d.drug_class),
      caseTaxonomy(d.route),
      typeof d.price_egp === 'number' ? d.price_egp : clean(d.price_egp) || null,
    ];
    const key = row.join('');
    if (seen.has(key)) continue; // drop exact duplicates only — pack variants differ in name/price
    seen.add(key);
    drugs.push(row);
  }
  drugs.sort((a, b) => a[0].localeCompare(b[0]));

  const out = {
    v: 1,
    source: 'Egyptian Drug Authority (EDDB) via github.com/karem505/egyptian-drug-database (CC0-1.0)',
    fetched: new Date().toISOString().slice(0, 10),
    fields: ['trade_en', 'trade_ar', 'scientific', 'manufacturer', 'class', 'route', 'price_egp'],
    drugs,
  };

  mkdirSync(join(ROOT, 'public'), { recursive: true });
  writeFileSync(OUT, JSON.stringify(out));
  const mb = (Buffer.byteLength(JSON.stringify(out)) / 1024 / 1024).toFixed(1);
  console.log(`public/eda-drugs.json : ${drugs.length} drugs, ${mb} MB`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
