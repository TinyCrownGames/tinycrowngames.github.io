import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = process.argv[2], out = process.argv[3];
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json', '.ico':'image/x-icon' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port;
const b = await chromium.launch({ channel: 'chrome' });
for (const w of [390, 1280]) {
  const pg = await b.newPage({ viewport: { width: w, height: 900 } }); const errs = [];
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 140)); }); pg.on('pageerror', e => errs.push(String(e).slice(0, 140)));
  await pg.goto(`http://127.0.0.1:${port}/games/ball-drop/join.html`, { waitUntil: 'load' }); await pg.waitForTimeout(500);
  const m = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight,
    wide: [...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !e.closest('.tbl')).length }));
  const el = await pg.$('text=4c. Purchases and your progress'); if (el) await el.scrollIntoViewIfNeeded();
  await pg.screenshot({ path: `${out}/join-${w}.png`, fullPage: true });
  console.log(w, JSON.stringify(m), 'errors', errs.length, errs.slice(0, 3));
  await pg.close();
}
await b.close(); srv.close();
