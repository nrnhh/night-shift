import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'public', 'og.png');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const rel = urlPath.replace(/^\/night-shift\//, '') || 'index.html';
  const filePath = path.join(DIST, rel === '' ? 'index.html' : rel);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise<void>((resolve) => server.listen(4183, '127.0.0.1', resolve));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto('http://127.0.0.1:4183/night-shift/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
// Hide floating nav and scroll cue for a clean 1200x630 poster crop
await page.evaluate(() => {
  document.querySelector('.nav')?.setAttribute('hidden', '');
  document.querySelector('.cue')?.setAttribute('hidden', '');
  const nav = document.querySelector<HTMLElement>('.nav');
  if (nav) nav.style.display = 'none';
  const cue = document.querySelector<HTMLElement>('.cue');
  if (cue) cue.style.display = 'none';
});
await page.waitForTimeout(200);
await page.screenshot({ path: OUT, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
server.close();
console.log(`Generated ${OUT}`);
