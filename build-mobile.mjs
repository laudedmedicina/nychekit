// Build the static offline web bundle for the Capacitor (APK) app.
//
//   node scripts/build-mobile.mjs
//
// Produces mobile/www/ containing:
//   index.html      (copy of root index.html)
//   app.js, annotate.js
//   content.json    (the full /api/content payload, exported straight from the DB)
//   images/...      (copy of public/images)
//
// The frontend (app.js → loadContent) tries /api/content first and falls back to
// ./content.json, so this same bundle runs fully offline inside the APK.

import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PrismaClient } from '@prisma/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const WWW = join(ROOT, 'mobile', 'www');
const prisma = new PrismaClient();

// Mirror src/routes/content.js so content.json is byte-for-byte what the web app expects.
function shapeDisease(d) {
  return {
    id: d.id,
    slug: d.slug,
    name: d.name,
    nameEmphasis: d.nameEmphasis,
    summary: d.summary,
    system: d.system,
    image: d.image,
    category: d.category ? { slug: d.category.slug, name: d.category.name } : null,
    categorySlug: d.category?.slug,
    tags: d.tags.map((t) => ({ text: t.text, color: t.color })),
    alerts: d.alerts.map((a) => ({ kind: a.kind, title: a.title, body: a.body })),
    sections: d.sections.map((s) => ({
      title: s.title,
      kind: s.kind,
      diagItems: s.diagItems.map((i) => ({ label: i.label, text: i.text })),
      drugs: s.drugs.map((g) => ({ name: g.name, drugClass: g.drugClass, dose: g.dose, note: g.note })),
    })),
  };
}

const fullInclude = {
  category: true,
  tags: { orderBy: { order: 'asc' } },
  alerts: { orderBy: { order: 'asc' } },
  sections: {
    orderBy: { order: 'asc' },
    include: {
      diagItems: { orderBy: { order: 'asc' } },
      drugs: { orderBy: { order: 'asc' } },
    },
  },
};

async function exportContent() {
  const [categories, diseases, tradeDrugs] = await Promise.all([
    prisma.category.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.disease.findMany({
      orderBy: [{ categoryId: 'asc' }, { displayOrder: 'asc' }, { name: 'asc' }],
      include: fullInclude,
    }),
    prisma.tradeDrug.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] }),
  ]);
  return {
    categories: categories.map((c) => ({ slug: c.slug, name: c.name, displayOrder: c.displayOrder })),
    diseases: diseases.map(shapeDisease),
    tradeDrugs: tradeDrugs.map((t) => ({ category: t.category, trade: t.trade, sci: t.sci, dose: t.dose, ind: t.ind })),
  };
}

async function main() {
  // Fresh www directory
  if (existsSync(WWW)) rmSync(WWW, { recursive: true, force: true });
  mkdirSync(WWW, { recursive: true });

  // 1. content.json (offline data source)
  const data = await exportContent();
  writeFileSync(join(WWW, 'content.json'), JSON.stringify(data));
  console.log(`content.json   : ${data.diseases.length} diseases, ${data.tradeDrugs.length} trade drugs`);

  // 2. HTML/JS — index.html (it already loads /app.js + /annotate.js,
  //    which resolve against the bundle root inside Capacitor).
  let indexHtml = readFileSync(join(ROOT, 'index.html'), 'utf8');

  // 2a. Offline fonts — if fetched (scripts/fetch-fonts.mjs), bundle them and swap the
  //     Google Fonts <link> for the local stylesheet so the app looks identical offline.
  const fontsCss = join(ROOT, 'mobile', 'assets', 'fonts.css');
  const fontsDir = join(ROOT, 'mobile', 'assets', 'fonts');
  if (existsSync(fontsCss) && existsSync(fontsDir)) {
    cpSync(fontsCss, join(WWW, 'fonts.css'));
    cpSync(fontsDir, join(WWW, 'fonts'), { recursive: true });
    indexHtml = indexHtml.replace(
      /<link[^>]*fonts\.googleapis\.com[^>]*>/i,
      '<link rel="stylesheet" href="fonts.css">'
    );
    console.log('fonts          : bundled local woff2 + fonts.css (offline-ready)');
  } else {
    console.log('fonts          : (not fetched — run node scripts/fetch-fonts.mjs for offline fonts)');
  }

  writeFileSync(join(WWW, 'index.html'), indexHtml);
  cpSync(join(ROOT, 'app.js'), join(WWW, 'app.js'));
  cpSync(join(ROOT, 'annotate.js'), join(WWW, 'annotate.js'));
  console.log('html/js        : index.html, app.js, annotate.js');

  // 2b. Full EDA drug registry — lazy-loaded by app.js (loadEdaDrugs) from
  //     eda-drugs.json, so the Drugs search works fully offline in the APK.
  const edaJson = join(ROOT, 'public', 'eda-drugs.json');
  if (existsSync(edaJson)) {
    cpSync(edaJson, join(WWW, 'eda-drugs.json'));
    console.log('eda-drugs.json : bundled full EDA registry (offline drug search)');
  } else {
    console.log('eda-drugs.json : (missing — run node scripts/fetch-eda-drugs.mjs first)');
  }

  // 3. images — disease images use absolute /images/... paths → copy public/images.
  const imgSrc = join(ROOT, 'public', 'images');
  if (existsSync(imgSrc)) {
    cpSync(imgSrc, join(WWW, 'images'), { recursive: true });
    console.log('images         : copied public/images → www/images');
  } else {
    console.log('images         : (public/images not found — skipped)');
  }

  console.log(`\nBundle ready at mobile/www`);
  console.log('Next: cd mobile && npx cap sync android && (in Android Studio or) ./gradlew assembleDebug');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
