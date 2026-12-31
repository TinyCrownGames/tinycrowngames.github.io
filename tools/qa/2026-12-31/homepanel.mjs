import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = process.argv[2];
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json', '.jpg':'image/jpeg', '.ico':'image/x-icon' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port; const base = `http://127.0.0.1:${port}`;
const b = await chromium.launch({ channel: 'chrome' });
for (const w of [390, 1280]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 860 } }); const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); }); pg.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 160)));
  await pg.goto(base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  const links = await pg.evaluate(() => [...document.querySelectorAll('a')].filter(a => /Join the playtest/.test(a.textContent)).map(a => ({ href: a.getAttribute('href'), panel: a.hasAttribute('data-panel-open'), cls: a.className, id: a.id })));
  console.log(w, 'join links:', JSON.stringify(links));
  const mega = await pg.$('a.mega'); await mega.scrollIntoViewIfNeeded(); await pg.waitForTimeout(2500); await mega.click({ timeout: 6000 });
  await pg.waitForSelector('dialog[open] .pn, [role=dialog] .pn, .pn-title', { timeout: 8000 }); await pg.waitForTimeout(1200);
  const panel = await pg.evaluate(() => { const d = document.querySelector('dialog[open]') || document.querySelector('[role=dialog]'); if (!d) return null; return { stillHome: location.pathname, text: d.innerText.replace(/\s+/g, ' ').slice(0, 330), forms: d.querySelectorAll('form').length, how: [...d.querySelectorAll('a')].filter(a => /How to join/.test(a.textContent)).map(a => a.href) }; });
  console.log(w, 'panel:', JSON.stringify(panel));
  await pg.screenshot({ path: `../shots/home-panel-${w}.png` });
  const [tab] = await Promise.all([ctx.waitForEvent('page', { timeout: 8000 }).catch(() => null), pg.click('dialog[open] a:has-text("How to join"), [role=dialog] a:has-text("How to join")')]);
  if (tab) { await tab.waitForLoadState('load'); console.log(w, 'How to join opened new tab:', tab.url().replace(base, ''), '|', await tab.title()); } else console.log(w, 'How to join: no new tab, url now', pg.url().replace(base, ''));
  console.log(w, 'errors', errs.length, JSON.stringify(errs.slice(0, 5)));
  await ctx.close();
}
await b.close(); srv.close();
