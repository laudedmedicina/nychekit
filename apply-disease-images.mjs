// Wire downloaded images into the database, keyed by slug from IMAGE_CREDITS.json.
//
//   node scripts/apply-disease-images.mjs
//
// The DB is the source of truth; run scripts/export-content.mjs afterwards to
// refresh content.json, then scripts/build-mobile.mjs for the offline bundle.
// Only sets Disease.image where the file actually exists on disk.

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PrismaClient } from '@prisma/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const prisma = new PrismaClient();

async function main() {
  const creditsPath = join(ROOT, 'public', 'images', 'IMAGE_CREDITS.json');
  if (!existsSync(creditsPath)) throw new Error('IMAGE_CREDITS.json not found — run fetch-disease-images.mjs first');
  const { credits } = JSON.parse(readFileSync(creditsPath, 'utf8'));

  let set = 0;
  const skipped = [];
  for (const c of credits) {
    const fileOnDisk = join(ROOT, 'public', c.path.replace(/^\//, ''));
    if (!existsSync(fileOnDisk)) { skipped.push([c.slug, 'file missing']); continue; }
    const res = await prisma.disease.updateMany({ where: { slug: c.slug }, data: { image: c.path } });
    if (res.count) { set += res.count; console.log(`  ${c.slug.padEnd(18)} → ${c.path}`); }
    else skipped.push([c.slug, 'no disease with this slug']);
  }
  console.log(`\n${set} disease image(s) set.`);
  if (skipped.length) {
    console.log('Skipped:');
    skipped.forEach(([s, r]) => console.log('  ' + s.padEnd(18), r));
  }
  console.log('\nNext: node scripts/export-content.mjs && node scripts/build-mobile.mjs');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
