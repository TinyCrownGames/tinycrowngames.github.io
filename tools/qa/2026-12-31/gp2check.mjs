import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = process.argv[2], out = process.argv[3];
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json', '.ico':'image/x-icon' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port;
const url = `http://127.0.0.1:${port}/games/ball-drop/`;
const b = await chromium.launch({ channel: 'chrome' });
try {
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
    pg.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)));
    pg.on('requestfailed', q => errs.push('requestfailed: ' + q.url().slice(0, 120)));
    pg.on('response', s => { if (s.status() >= 400) errs.push(`http ${s.status()}: ${s.url()}`); });
    await pg.goto(url, { waitUntil: 'load' }); await pg.waitForTimeout(2500);
    await pg.screenshot({ path: `${out}/gp2-top-${w}.png` });
    const H = await pg.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= H; y += 200) { await pg.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y); await pg.waitForTimeout(120); }
    await pg.waitForTimeout(800);
    await pg.evaluate(() => document.querySelector('.shots').scrollIntoView({ block: 'center', behavior: 'instant' })); await pg.waitForTimeout(1500);
    await pg.screenshot({ path: `${out}/gp2-shots-${w}.png` });
    const m = await pg.evaluate(() => { const d = document.documentElement, s = document.querySelector('.shots');
      const box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; };
      return { page: [d.scrollWidth, d.clientWidth], shots: [s.scrollWidth, s.clientWidth],
        shotBoxes: [...s.children].map(box), shotTops: [...new Set([...s.children].map(e => e.offsetTop))],
        icon: box(document.querySelector('.icon')), hero: box(document.querySelector('.hero-art img')), heroSrc: document.querySelector('.hero-art img').currentSrc.split('/').pop(),
        imgs: [...document.images].map(i => `${i.getAttribute('src')}:${i.naturalWidth}`),
        overflowing: [...document.querySelectorAll('main *')].filter(e => !e.closest('.shots') && (e.getBoundingClientRect().right > d.clientWidth + 1 || (e.clientWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'visible'))).map(e => e.tagName + '.' + e.className) }; });
    // swipe: scroll the row to its end and confirm the last picture comes fully into view
    m.swipe = await pg.evaluate(async () => { const s = document.querySelector('.shots'); s.scrollTo({ left: s.scrollWidth, behavior: 'instant' }); await new Promise(r => setTimeout(r, 900));
      const l = s.lastElementChild, r = l.getBoundingClientRect(); await Promise.all([...s.children].map(i => i.decode().catch(() => {}))); const res = { naturalWidths: [...s.children].map(i => i.naturalWidth), scrollLeft: Math.round(s.scrollLeft), lastRight: Math.round(r.right), lastOpacity: getComputedStyle(l).opacity }; s.scrollTo({ left: 0, behavior: 'instant' }); return res; });
    // full page: make the viewport as tall as the page so every block counts as in view (pop.js hides what has left it)
    await pg.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await pg.setViewportSize({ width: w, height: await pg.evaluate(() => document.documentElement.scrollHeight) }); await pg.waitForTimeout(2000);
    await pg.screenshot({ path: `${out}/gp2-${w}.png`, fullPage: true });
    await pg.setViewportSize({ width: w, height: h }); await pg.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await pg.waitForTimeout(1200);
    console.log(w, JSON.stringify(m), '\n  errors before click', errs.length, errs);
    await Promise.all([pg.waitForURL('**/join.html'), pg.click('.game-head a.btn')]); await pg.waitForLoadState('load'); await pg.waitForTimeout(800);
    console.log('  join click ->', new URL(pg.url()).pathname, '|', await pg.title(), '| errors total', errs.length, errs);
    await pg.close();
  }
} finally { await b.close(); srv.close(); }
