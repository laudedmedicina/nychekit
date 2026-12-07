// Export the database to ./content.json — the static snapshot the deployed
// (Vercel) site reads when there is no /api backend.
//
//   node scripts/export-content.mjs
//
// Run this locally whenever you change content in the DB, then commit the
// updated content.json. The shape mirrors src/routes/content.js exactly, so the
// frontend renders identically whether it loads /api/content or content.json.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PrismaClient } from '@prisma/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const prisma = new PrismaClient();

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

async function main() {
  const [categories, diseases, tradeDrugs] = await Promise.all([
    prisma.category.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.disease.findMany({
      orderBy: [{ categoryId: 'asc' }, { displayOrder: 'asc' }, { name: 'asc' }],
      include: fullInclude,
    }),
    prisma.tradeDrug.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] }),
  ]);

  const data = {
    categories: categories.map((c) => ({ slug: c.slug, name: c.name, displayOrder: c.displayOrder })),
    diseases: diseases.map(shapeDisease),
    tradeDrugs: tradeDrugs.map((t) => ({ category: t.category, trade: t.trade, sci: t.sci, dose: t.dose, ind: t.ind })),
  };

  writeFileSync(join(ROOT, 'content.json'), JSON.stringify(data));
  console.log(`content.json written: ${data.diseases.length} diseases, ${data.tradeDrugs.length} trade drugs, ${data.categories.length} categories`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
