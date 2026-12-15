import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');

const ALLOWED_STATIC = new Set([
  '/index.html',
  '/styles.css',
  '/decks-data.js',
  '/decks-en.js',
  '/app.js',
  '/sw.js',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png'
]);

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/:file', (req, res, next) => {
  const rel = '/' + req.params.file;
  if (ALLOWED_STATIC.has(rel)) {
    if (rel === '/sw.js') {
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Service-Worker-Allowed', '/');
    }
    if (rel === '/manifest.webmanifest') {
      res.type('application/manifest+json');
    }
    res.sendFile(path.join(__dirname, req.params.file));
    return;
  }
  next();
});

app.use((req, res) => {
  if (req.method === 'GET') {
    res.sendFile(path.join(__dirname, 'index.html'));
    return;
  }
  res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
