// Parses the original Nura.html and loads all medical content into the database.
// Re-runnable: it wipes the content tables and re-seeds from the HTML each time.
//
//   node scripts/migrate-content.mjs
//
// Source of truth for parsing is Nura.original.html (the pre-refactor file).

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { JSDOM } from 'jsdom';
import { PrismaClient } from '@prisma/client';
import { NEW_DISEASES } from './extra-diseases.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const prisma = new PrismaClient();

// Prefer the preserved original; fall back to index.html.
const SOURCE = existsSync(join(ROOT, 'Nura.original.html'))
  ? join(ROOT, 'Nura.original.html')
  : join(ROOT, 'index.html');

// Disease images survive a reseed: map slug -> image URL/path here.
// (Images set later in the DB via Prisma Studio / the API are otherwise wiped
//  when this script re-runs, since it clears the tables first.)
const IMAGES = {
  aphthous: '/images/diseases/aphthous.jpg',
  cellulitis: '/images/diseases/cellulitis.jpg',
  eczema: '/images/diseases/dermatitis.jpg',
  furuncle: '/images/diseases/furunculosis.jpg',
  impetigo: '/images/diseases/impitigo_adult.jpg',
  'candida-inter': '/images/diseases/intertrigo.jpg',
  onychomycosis: '/images/diseases/onychomycosis.jpg',
  thrush: '/images/diseases/oral_thrush.jpg',
  pityriasis: '/images/diseases/ptyriasis_alba.jpg',
  shingles: '/images/diseases/shingles.jpg',
  'tinea-capitis': '/images/diseases/tinea_capitis.jpg',
  'tinea-body': '/images/diseases/tinea_corporis.jpg',
  'tinea-vers': '/images/diseases/tinea_versicolor.jpg',
  urticaria: '/images/diseases/urtecaria.jpg',
  'abscess-drainage': '/images/diseases/abscess_drainage.jpg',
  'varicose-veins': '/images/diseases/varicose_vein.jpg',
  stye: '/images/diseases/stye.jpg',
  chalazion: '/images/diseases/chalazion.jpg',
  osteoarthritis: '/images/diseases/osteoarthritis.jpg',
  'otitis-externa': '/images/diseases/Otitis_externa.jpg',
  'sore-throat': '/images/diseases/sore_throat.jpg',
  // Paediatrics
  'peds-tonsillitis': '/images/pediatrics/bacterial_tonsillitis.jpg',
  'peds-parotitis': '/images/pediatrics/parotitis.jpg',
  'peds-croup': '/images/pediatrics/croup.jpg',
  'peds-aom': '/images/pediatrics/acute_otitis_media.jpg',
  'peds-herpangina': '/images/pediatrics/herpangina.jpg',
  'peds-hfmd': '/images/pediatrics/hand_foot_mouth.png',
  'peds-roseola': '/images/pediatrics/roseola.png',
  'peds-eczema': '/images/pediatrics/atopic_dermatitis.jpg',
  'peds-impetigo': '/images/pediatrics/Impetigo.jpg',
};

// Slugs parsed from the original HTML that should NOT be seeded
// (superseded by hand-authored entries in extra-diseases.mjs).
const EXCLUDE = new Set([
  'default',          // the empty-state placeholder panel, not a real disease
  'peds-pharyngitis', // replaced by Tonsillitis (peds-tonsillitis)
  'peds-asthma',      // replaced by Wheezy Chest (peds-wheeze)
]);

// Force a disease's sidebar group (clinical system), overriding what was parsed.
const SYSTEM_OVERRIDES = {
  'cap-mild': 'Respiratory',
};

const CATEGORY_META = {
  adult:     { name: 'Adult Medicine', displayOrder: 0 },
  peds:      { name: 'Paediatrics',    displayOrder: 1 },
  emergency: { name: 'Emergency',      displayOrder: 2 },
};

// ── helpers ──────────────────────────────────────────────────────────────
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

// Split a node into a bold lead-in label + the remaining text.
// e.g. "<strong>Framingham:</strong> 2 major or ..." -> { label: "Framingham", text: "2 major or ..." }
function splitLabel(el) {
  if (!el) return { label: null, text: '' };
  const strong = el.querySelector(':scope > strong');
  if (strong && el.firstElementChild === strong) {
    const label = clean(strong.textContent).replace(/[:：]\s*$/, '');
    const clone = el.cloneNode(true);
    clone.querySelector(':scope > strong')?.remove();
    return { label: label || null, text: clean(clone.textContent) };
  }
  return { label: null, text: clean(el.textContent) };
}

function colorFromStyle(style) {
  const m = (style || '').match(/(?:^|[;\s])color:\s*([^;]+)/i);
  return m ? m[1].trim() : null;
}

function alertKind(classList) {
  if (classList.contains('emergency-alert')) return 'emergency';
  if (classList.contains('peds-alert')) return 'peds';
  return 'default';
}

// Pull a single-quoted string value for `key` out of an object-literal fragment.
function field(fragment, key) {
  const m = fragment.match(new RegExp(`${key}\\s*:\\s*'((?:[^'\\\\]|\\\\.)*)'`));
  return m ? m[1].replace(/\\'/g, "'") : null;
}

// ── parse the searchData[] block for disease summaries ─────────────────────
function parseSearchSummaries(html) {
  const block = html.match(/const\s+searchData\s*=\s*\[([\s\S]*?)\];/);
  const map = {};
  if (!block) return map;
  // Each entry: name:'...',desc:'...',...selectDisease('slug')
  const re = /name:\s*'((?:[^'\\]|\\.)*)'\s*,\s*desc:\s*'((?:[^'\\]|\\.)*)'[\s\S]*?selectDisease\('([^']+)'/g;
  for (const m of block[1].matchAll(re)) {
    const desc = m[2];
    const slug = m[3];
    if (!map[slug]) map[slug] = desc.replace(/\\'/g, "'");
  }
  return map;
}

// ── parse the TRADRUGS_DATA[] block (regex over object literals) ───────────
function parseTradeDrugs(html) {
  const block = html.match(/const\s+TRADRUGS_DATA\s*=\s*\[([\s\S]*?)\n\];/);
  if (!block) return [];
  const out = [];
  // Each object sits on its own line: { cat:'..', trade:'..', sci:'..', dose:'..', ind:'..' }
  for (const m of block[1].matchAll(/\{[^{}]*\}/g)) {
    const frag = m[0];
    const trade = field(frag, 'trade');
    if (!trade) continue;
    out.push({
      cat: field(frag, 'cat'),
      trade,
      sci: field(frag, 'sci'),
      dose: field(frag, 'dose'),
      ind: field(frag, 'ind'),
    });
  }
  return out;
}

// ── main ───────────────────────────────────────────────────────────────────
async function main() {
  console.log(`Reading ${SOURCE}`);
  const html = readFileSync(SOURCE, 'utf8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const summaries = parseSearchSummaries(html);
  const tradeDrugs = parseTradeDrugs(html);

  // Build slug -> {category, label, order} from sidebar buttons.
  const btnMap = {};
  let btnSeq = 0;
  doc.querySelectorAll('.disease-btn').forEach((btn) => {
    const onclick = btn.getAttribute('onclick') || '';
    const m = onclick.match(/selectDisease\('([^']+)'/);
    if (!m) return;
    const slug = m[1];
    if (btnMap[slug]) return; // first wins
    const sectionLabel = btn.closest('.sidebar-section')?.querySelector('.sidebar-section-label');
    btnMap[slug] = {
      category: btn.getAttribute('data-category') || null,
      label: clean(btn.textContent),
      system: sectionLabel ? clean(sectionLabel.textContent) : null,
      order: btnSeq++,
    };
  });

  // ── wipe existing content (children first) ──
  console.log('Clearing existing content...');
  await prisma.drug.deleteMany();
  await prisma.diagItem.deleteMany();
  await prisma.section.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.disease.deleteMany();
  await prisma.tradeDrug.deleteMany();
  await prisma.category.deleteMany();

  // ── categories ──
  const catIdBySlug = {};
  for (const [slug, meta] of Object.entries(CATEGORY_META)) {
    const cat = await prisma.category.create({
      data: { slug, name: meta.name, displayOrder: meta.displayOrder },
    });
    catIdBySlug[slug] = cat.id;
  }

  // ── diseases ──
  const panels = [...doc.querySelectorAll('.disease-panel')];
  let diseaseCount = 0, alertCount = 0, sectionCount = 0, diagCount = 0, drugCount = 0;

  for (const panel of panels) {
    const id = panel.getAttribute('id') || '';
    const slug = id.replace(/^panel-/, '');
    if (!slug) continue;
    if (EXCLUDE.has(slug)) continue; // skip superseded HTML diseases

    const nameEl = panel.querySelector('.disease-name');
    const emEl = nameEl?.querySelector('em');
    const name = clean(nameEl?.textContent) || slug;
    const nameEmphasis = emEl ? clean(emEl.textContent) : null;

    // category: button map, else infer from markup
    let categorySlug = btnMap[slug]?.category;
    if (!categorySlug) {
      if (nameEl?.classList.contains('emergency-title') || panel.querySelector('.emergency-alert')) categorySlug = 'emergency';
      else if (panel.querySelector('.peds-alert')) categorySlug = 'peds';
      else categorySlug = 'adult';
    }
    if (!catIdBySlug[categorySlug]) categorySlug = 'adult';

    const disease = await prisma.disease.create({
      data: {
        slug,
        name,
        nameEmphasis,
        summary: summaries[slug] || null,
        system: SYSTEM_OVERRIDES[slug] || btnMap[slug]?.system || null,
        image: IMAGES[slug] || null,
        categoryId: catIdBySlug[categorySlug],
        displayOrder: btnMap[slug]?.order ?? 9000 + diseaseCount,
      },
    });
    diseaseCount++;

    // tags
    const tagEls = [...panel.querySelectorAll('.disease-tags .disease-tag')];
    for (let i = 0; i < tagEls.length; i++) {
      const t = tagEls[i];
      await prisma.tag.create({
        data: {
          diseaseId: disease.id,
          text: clean(t.textContent),
          color: colorFromStyle(t.getAttribute('style')),
          order: i,
        },
      });
    }

    // alerts — .alert-box descendants not nested inside an mgmt-box
    const alertEls = [...panel.querySelectorAll('.alert-box')].filter(
      (a) => !a.closest('.mgmt-box')
    );
    for (let i = 0; i < alertEls.length; i++) {
      const a = alertEls[i];
      const { label, text } = splitLabel(a);
      await prisma.alert.create({
        data: {
          diseaseId: disease.id,
          kind: alertKind(a.classList),
          title: label,
          body: text || clean(a.textContent),
          order: i,
        },
      });
      alertCount++;
    }

    // sections — each .mgmt-box
    const boxes = [...panel.querySelectorAll('.mgmt-sections .mgmt-box')];
    for (let bi = 0; bi < boxes.length; bi++) {
      const box = boxes[bi];
      const title = clean(box.querySelector('.mgmt-box-title')?.textContent) || `Section ${bi + 1}`;
      const drugCards = [...box.querySelectorAll('.drug-card')];
      const diagItems = [...box.querySelectorAll('.diag-item .diag-text')];
      const kind = drugCards.length > 0 ? 'drugs' : 'diagnostic';

      const section = await prisma.section.create({
        data: { diseaseId: disease.id, title, kind, order: bi },
      });
      sectionCount++;

      for (let di = 0; di < diagItems.length; di++) {
        const { label, text } = splitLabel(diagItems[di]);
        await prisma.diagItem.create({
          data: { sectionId: section.id, label, text, order: di },
        });
        diagCount++;
      }

      for (let ci = 0; ci < drugCards.length; ci++) {
        const card = drugCards[ci];
        await prisma.drug.create({
          data: {
            sectionId: section.id,
            name: clean(card.querySelector('.drug-name')?.textContent) || 'Unnamed',
            drugClass: clean(card.querySelector('.drug-class')?.textContent) || null,
            dose: clean(card.querySelector('.drug-dose')?.textContent) || null,
            note: clean(card.querySelector('.drug-note')?.textContent) || null,
            order: ci,
          },
        });
        drugCount++;
      }
    }
  }

  // ── trade drugs ──
  let tradeCount = 0;
  for (let i = 0; i < tradeDrugs.length; i++) {
    const d = tradeDrugs[i];
    await prisma.tradeDrug.create({
      data: {
        category: clean(d.cat) || 'Uncategorised',
        trade: clean(d.trade) || 'Unnamed',
        sci: clean(d.sci) || null,
        dose: clean(d.dose) || null,
        ind: clean(d.ind) || null,
        order: i,
      },
    });
    tradeCount++;
  }

  // ── extra (hand-authored) diseases ──
  for (let i = 0; i < NEW_DISEASES.length; i++) {
    const nd = NEW_DISEASES[i];
    const categoryId = catIdBySlug[nd.category] || catIdBySlug.adult;
    // Authoritative: a NEW_DISEASES entry overrides any same-slug disease parsed from HTML.
    await prisma.disease.deleteMany({ where: { slug: nd.slug } });
    await prisma.disease.create({
      data: {
        slug: nd.slug,
        name: nd.name,
        nameEmphasis: nd.nameEmphasis || null,
        summary: nd.summary || null,
        system: nd.system || null,
        image: nd.image || IMAGES[nd.slug] || null,
        categoryId,
        displayOrder: 500 + i,
        tags: { create: (nd.tags || []).map((t, j) => ({ text: t.text, color: t.color || null, order: j })) },
        alerts: { create: (nd.alerts || []).map((a, j) => ({ kind: a.kind || 'default', title: a.title || null, body: a.body || '', order: j })) },
        sections: {
          create: (nd.sections || []).map((s, j) => ({
            title: s.title,
            kind: s.kind || (s.drugs?.length ? 'drugs' : 'diagnostic'),
            order: j,
            diagItems: { create: (s.diagItems || []).map((d, k) => ({ label: d.label || null, text: d.text || '', order: k })) },
            drugs: { create: (s.drugs || []).map((g, k) => ({ name: g.name, drugClass: g.drugClass || null, dose: g.dose || null, note: g.note || null, order: k })) },
          })),
        },
      },
    });
    diseaseCount++;
  }

  console.log('\n-- Migration complete --');
  console.log(`Categories : ${Object.keys(catIdBySlug).length}`);
  console.log(`Diseases   : ${diseaseCount}`);
  console.log(`Alerts     : ${alertCount}`);
  console.log(`Sections   : ${sectionCount}`);
  console.log(`Diag items : ${diagCount}`);
  console.log(`Drug cards : ${drugCount}`);
  console.log(`Trade drugs: ${tradeCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
