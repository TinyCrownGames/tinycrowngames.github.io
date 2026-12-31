import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = process.argv[2];
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json', '.jpg':'image/jpeg', '.ico':'image/x-icon', '.txt':'text/plain', '.xml':'application/xml' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port; const base = `http://127.0.0.1:${port}`;
const b = await chromium.launch({ channel: 'chrome' });
for (const w of [390, 1280]) {
  const pg = await b.newPage({ viewport: { width: w, height: 860 } }); const errs = [];
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); }); pg.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 160)));
  await pg.goto(base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  const links = await pg.evaluate(() => [...document.querySelectorAll('a')].filter(a => /Join the playtest/.test(a.textContent)).map(a => ({ href: a.getAttribute('href'), abs: a.href, panel: a.hasAttribute('data-panel-open'), cls: a.className, id: a.id, vis: !!(a.offsetWidth || a.getClientRects().length) })));
  console.log(w, 'join links:', JSON.stringify(links));
  const nav = await pg.evaluate(() => [...document.querySelectorAll('a')].filter(a => a.textContent.trim() === 'Playtest').map(a => ({ href: a.getAttribute('href'), panel: a.hasAttribute('data-panel-open') })));
  console.log(w, 'nav Playtest:', JSON.stringify(nav));
  // click the big finale link
  const mega = await pg.$('a.mega');
  await mega.scrollIntoViewIfNeeded(); await pg.waitForTimeout(2500);
  let res = 'no navigation';
  try { await Promise.all([pg.waitForURL('**/games/ball-drop/join.html', { timeout: 8000 }), mega.click({ timeout: 6000 })]); res = 'navigated to ' + pg.url().replace(base, '') + ' title=' + await pg.title(); } catch (e) { res = 'FAILED ' + String(e).slice(0, 160) + ' url=' + pg.url().replace(base, ''); }
  console.log(w, 'mega click:', res);
  console.log(w, 'errors', errs.length, JSON.stringify(errs.slice(0, 5)));
  await pg.close();
}
await b.close(); srv.close();
