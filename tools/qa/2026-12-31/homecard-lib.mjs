import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json', '.jpg':'image/jpeg', '.ico':'image/x-icon' };
export async function serve(root) {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    fs.readFile(path.join(root, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${srv.address().port}`, close: () => { srv.closeAllConnections(); srv.close(); } };
}
export const launch = () => chromium.launch({ channel: 'chrome' });
export const sizes = [{ width: 390, height: 844 }, { width: 1280, height: 800 }];
export function watch(pg, errs) {
  pg.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text().slice(0, 200)); });
  pg.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 200)));
  pg.on('requestfailed', r => errs.push('REQFAIL ' + r.url()));
  pg.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
}
export async function toHand(pg) { // scroll as a visitor does until the hand is live
  for (let i = 0; i < 80; i++) {
    if (await pg.evaluate(() => document.getElementById('stage').classList.contains('live'))) break;
    await pg.mouse.move(5, 300); await pg.mouse.wheel(0, 120); await pg.waitForTimeout(120);
  }
  await pg.waitForTimeout(3500);
}
