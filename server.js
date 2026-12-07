// NycheKit backend — Express server.
//   - Serves the index.html frontend
//   - Exposes the /api content, search, and admin endpoints
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { contentRouter } from './src/routes/content.js';
import { searchRouter } from './src/routes/search.js';
import { adminRouter } from './src/routes/admin.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// API
app.use('/api', contentRouter);
app.use('/api', searchRouter);
app.use('/api', adminRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Frontend (the single-page app). Only specific files + the public/ folder are
// served — NOT the whole project dir, so .env / source stay private.
app.get('/', (req, res) => res.sendFile(join(__dirname, 'index.html')));
app.get('/index.html', (req, res) => res.sendFile(join(__dirname, 'index.html')));
app.get('/app.js', (req, res) => res.sendFile(join(__dirname, 'app.js')));
app.get('/annotate.js', (req, res) => res.sendFile(join(__dirname, 'annotate.js')));
app.use(express.static(join(__dirname, 'public'))); // images, etc.

app.listen(PORT, () => {
  console.log(`NycheKit running at http://localhost:${PORT}`);
});
