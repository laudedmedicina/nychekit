// Minimal static file server for the offline bundle (mobile/www) — NO /api backend.
// Used to verify that the app boots purely from the bundled content.json,
// exactly as it will inside the Capacitor APK.
//   node scripts/serve-www.mjs   →   http://localhost:5050
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize, extname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WWW = join(__dirname, '..', 'mobile', 'www');
const PORT = process.env.MOBILE_PORT || 5050;

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};

createServer(async (req, res) => {
  let path = decodeURIComponent(req.url.split('?')[0]);
  if (path === '/') path = '/index.html';
  const file = normalize(join(WWW, path));
  if (!file.startsWith(WWW)) { res.writeHead(403).end('Forbidden'); return; }
  try {
    const buf = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(buf);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); // /api/* 404s here, like offline
  }
}).listen(PORT, () => console.log(`Offline bundle on http://localhost:${PORT}`));
