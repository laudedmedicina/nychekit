// Fetch openly-licensed clinical images for visually-diagnosable conditions.
//
//   node scripts/fetch-disease-images.mjs
//
// For each target it asks the Wikipedia API for the article's lead image
// (pageimages), confirms the file carries a FREE licence via the Commons
// imageinfo API, downloads it to public/images/<folder>/<file>, and records
// source + licence + author in public/images/IMAGE_CREDITS.json.
//
// Only free licences (public domain / CC / no-restriction) are kept — anything
// flagged non-free/fair-use is skipped so the app stays clean to distribute.

import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const IMG = join(ROOT, 'public', 'images');

// slug = disease slug in content.json; wiki = Wikipedia article; file/folder = destination.
const TARGETS = [
  { slug: 'atopic', wiki: 'Atopic dermatitis', file: 'atopic_dermatitis_adult.jpg', folder: 'diseases' },
  { slug: 'contact-derm', wiki: 'Contact dermatitis', file: 'contact_dermatitis.jpg', folder: 'diseases' },
  { slug: 'herpes-labialis', wiki: 'Herpes labialis', commonsFile: 'File:Herpes(PHIL 1573 lores).jpg', file: 'herpes_labialis.jpg', folder: 'diseases' },
  { slug: 'tinea-pedis', wiki: "Athlete's foot", file: 'tinea_pedis.jpg', folder: 'diseases' },
  { slug: 'scabies', wiki: 'Scabies', file: 'scabies.jpg', folder: 'diseases' },
  { slug: 'warts', wiki: 'Wart', file: 'warts.jpg', folder: 'diseases' },
  { slug: 'acne', wiki: 'Acne', file: 'acne_vulgaris.jpg', folder: 'diseases' },
  { slug: 'stretch-marks', wiki: 'Stretch marks', file: 'striae.jpg', folder: 'diseases' },
  { slug: 'sunburn', wiki: 'Sunburn', file: 'sunburn.jpg', folder: 'diseases' },
  { slug: 'erythrasma', wiki: 'Erythrasma', file: 'erythrasma.jpg', folder: 'diseases' },
  { slug: 'diabetic-foot', wiki: 'Diabetic foot ulcer', file: 'diabetic_foot.jpg', folder: 'diseases' },
  { slug: 'napkin-rash', wiki: 'Irritant diaper dermatitis', file: 'napkin_dermatitis.jpg', folder: 'diseases' },
  { slug: 'gingivitis', wiki: 'Gingivitis', file: 'gingivitis.jpg', folder: 'diseases' },
  { slug: 'em-glaucoma', wiki: 'Glaucoma', file: 'angle_closure_glaucoma.jpg', folder: 'diseases' },
  { slug: 'peds-jaundice', wiki: 'Neonatal jaundice', file: 'neonatal_jaundice.jpg', folder: 'pediatrics' },
  { slug: 'peds-chickenpox', wiki: 'Chickenpox', file: 'chickenpox.jpg', folder: 'pediatrics' },
  { slug: 'peds-cradle-cap', wiki: 'Cradle cap', file: 'cradle_cap.jpg', folder: 'pediatrics' },
  { slug: 'peds-miliaria', wiki: 'Miliaria', file: 'miliaria.jpg', folder: 'pediatrics' },
  { slug: 'peds-rickets', wiki: 'Rickets', commonsFile: 'File:Child suffering from rickets.jpg', file: 'rickets.jpg', folder: 'pediatrics' },
];

const UA = 'NycheKitClinicalApp/1.0 (educational primary-care reference; contact via app)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Throttled + retrying fetch — Wikipedia returns 429 on rapid bursts.
async function politeFetch(url, asJson) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return asJson ? res.json() : res;
  }
  throw new Error(`429 after retries for ${url}`);
}
const api = (url) => politeFetch(url, true);

// A licence string is free unless it is explicitly a non-free / fair-use tag.
function isFree(meta) {
  const lic = (meta?.LicenseShortName?.value || meta?.License?.value || '').toLowerCase();
  const usable = (meta?.UsageTerms?.value || '').toLowerCase();
  if (!lic && !usable) return false; // unknown → be safe, skip
  if (/non-free|fair use|copyright|all rights reserved/.test(lic + ' ' + usable)) return false;
  return /public domain|cc0|cc[ -]|creative commons|gfdl|attribution|no restrictions/.test(
    lic + ' ' + usable
  );
}

async function leadImageTitle(wiki) {
  // pageimages gives the original file URL; we still need the File: title for licence lookup.
  const j = await api(
    `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=original|name&format=json&titles=${encodeURIComponent(
      wiki
    )}`
  );
  const pages = j.query?.pages || {};
  const p = pages[Object.keys(pages)[0]];
  if (!p?.original?.source) return null;
  return { url: p.original.source, fileTitle: p.pageimage ? 'File:' + p.pageimage : null };
}

async function licenceFor(fileTitle) {
  // Query Commons directly so direct-file overrides resolve even if the file
  // is not used on any en.wikipedia page.
  const j = await api(
    `https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata|url&format=json&titles=${encodeURIComponent(
      fileTitle
    )}`
  );
  const pages = j.query?.pages || {};
  const p = pages[Object.keys(pages)[0]];
  const info = p?.imageinfo?.[0];
  return { meta: info?.extmetadata || {}, descUrl: info?.descriptionurl || '', url: info?.url || '' };
}

const strip = (html) => (html ? String(html).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '');

async function main() {
  const credits = [];
  const results = [];
  for (const t of TARGETS) {
    try {
      // Skip if already fetched in a previous run (keeps re-runs cheap + polite).
      if (existsSync(join(IMG, t.folder, t.file))) {
        results.push([t.slug, 'exists — skipped']);
        continue;
      }
      await sleep(700); // throttle between conditions
      const lead = t.commonsFile
        ? { url: null, fileTitle: t.commonsFile }
        : await leadImageTitle(t.wiki);
      if (!lead) { results.push([t.slug, 'no lead image']); continue; }
      let free = true;
      let meta = {};
      let descUrl = '';
      let dlUrl = lead.url;
      if (lead.fileTitle) {
        const lic = await licenceFor(lead.fileTitle);
        meta = lic.meta;
        descUrl = lic.descUrl;
        free = isFree(meta);
        if (!dlUrl) dlUrl = lic.url; // direct-Commons-file path
      }
      if (!free) { results.push([t.slug, 'skipped — not clearly free']); continue; }
      if (!dlUrl) { results.push([t.slug, 'no download URL']); continue; }

      const res = await politeFetch(dlUrl, false);
      if (!res.ok) { results.push([t.slug, `download HTTP ${res.status}`]); continue; }
      const buf = Buffer.from(await res.arrayBuffer());
      mkdirSync(join(IMG, t.folder), { recursive: true });
      writeFileSync(join(IMG, t.folder, t.file), buf);

      credits.push({
        slug: t.slug,
        path: `/images/${t.folder}/${t.file}`,
        source: descUrl || lead.url,
        license: strip(meta.LicenseShortName?.value) || 'see source',
        author: strip(meta.Artist?.value) || 'see source',
      });
      results.push([t.slug, `OK (${(buf.length / 1024).toFixed(0)} KB, ${strip(meta.LicenseShortName?.value) || 'free'})`]);
    } catch (e) {
      results.push([t.slug, 'ERROR ' + e.message]);
    }
  }

  // Merge into an existing credits file if present.
  const creditsPath = join(IMG, 'IMAGE_CREDITS.json');
  let existing = [];
  if (existsSync(creditsPath)) {
    try { existing = JSON.parse(readFileSync(creditsPath, 'utf8')).credits || []; } catch {}
  }
  const bySlug = new Map(existing.map((c) => [c.slug, c]));
  credits.forEach((c) => bySlug.set(c.slug, c));
  writeFileSync(
    creditsPath,
    JSON.stringify(
      { note: 'Openly-licensed clinical images (Wikimedia Commons). Attribution per file.', credits: [...bySlug.values()] },
      null,
      2
    )
  );

  console.log('\nResults:');
  results.forEach(([s, r]) => console.log('  ' + s.padEnd(18), r));
  console.log(`\n${credits.length} images downloaded → public/images/, credits in IMAGE_CREDITS.json`);
}

main().catch((e) => { console.error(e); process.exit(1); });
