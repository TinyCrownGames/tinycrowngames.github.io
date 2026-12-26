// usage: node shoot.mjs <siteRootDir> <outDir>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { PAGES, WIDTHS } from './lib.mjs';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }

const [, , rootArg, outArg] = process.argv;
if (!rootArg || !outArg) { console.error('usage: node shoot.mjs <siteRootDir> <outDir>'); process.exit(2); }
const root = path.resolve(rootArg), out = path.resolve(outArg);
if (!fs.existsSync(root)) { console.error('no such site root: ' + root); process.exit(2); }
fs.mkdirSync(out, { recursive: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = http.createServer((rq, rs) => {
  let p; try { p = decodeURIComponent(new URL(rq.url, 'http://x').pathname); } catch { p = '/__bad'; }
  let f = path.join(root, p);
  if (f !== root && !f.startsWith(root + path.sep)) f = path.join(root, '__bad');
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!p.endsWith('/')) { rs.writeHead(301, { Location: p + '/' }); return rs.end(); }
    f = path.join(f, 'index.html');
  }
  if (!fs.existsSync(f)) {
    const nf = path.join(root, '404.html');
    rs.writeHead(404, { 'Content-Type': TYPES['.html'] });
    return rs.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'not found');
  }
  rs.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  rs.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await pw.chromium.launch();
const results = [];
for (const [name, url] of PAGES) for (const width of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: 2 });
  const r = { page: name, url, width, status: null, overflow: 0, clipped: [], smallTargets: [], badImages: [], console: [], external: [], failed: [], fontsLoaded: [] };
  await ctx.route('**/*', route => {
    const u = route.request().url();
    if (u.startsWith(base + '/') || u.startsWith('data:')) return route.continue();
    r.external.push(u); return route.abort();
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) r.console.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => r.console.push('pageerror: ' + e.message));
  page.on('response', s => { if (s.status() >= 400) r.failed.push(`${s.status()} ${s.url().replace(base, '')}`); });
  const resp = await page.goto(base + url, { waitUntil: 'load' });
  r.status = resp.status();
  await page.evaluate(async () => {
    for (const i of document.images) i.loading = 'eager';
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(res => { i.onload = i.onerror = res; })));
    await document.fonts.ready;
  });
  Object.assign(r, await page.evaluate(() => {
    const de = document.documentElement, cw = de.clientWidth;
    const desc = el => {
      const cls = typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '';
      const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      return `${el.tagName.toLowerCase()}${cls}${el.getAttribute('href') ? ` [${el.getAttribute('href')}]` : ''}${t ? ` "${t}"` : ''}`;
    };
    // overflow, measured with any overflow-x clip/hidden on html/body lifted so it cannot mask a fault
    const saved = [de.style.cssText, document.body.style.cssText];
    de.style.setProperty('overflow-x', 'visible', 'important');
    document.body.style.setProperty('overflow-x', 'visible', 'important');
    const overflow = Math.max(0, de.scrollWidth - de.clientWidth);
    [de.style.cssText, document.body.style.cssText] = saved;
    // elements past the viewport edges (ignoring ones inside their own scroll/clip container)
    const contained = el => {
      for (let p = el.parentElement; p && p !== document.body && p !== de; p = p.parentElement)
        if (getComputedStyle(p).overflowX !== 'visible') return true;
      return false;
    };
    const past = [...document.body.querySelectorAll('*')].filter(el => {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height || el.closest('.skip') || getComputedStyle(el).visibility === 'hidden') return false;
      return (b.right > cw + 0.5 || b.left < -0.5) && !contained(el);
    });
    const clipped = past.filter(el => !past.includes(el.parentElement)).map(el => { const b = el.getBoundingClientRect(); return `${desc(el)} x=${Math.round(b.left)}..${Math.round(b.right)} (vw ${cw})`; });
    // tap targets
    const smallTargets = [];
    for (const el of document.querySelectorAll('a[href],button,[role=button],summary,input:not([type=hidden]),select,textarea')) {
      if (el.matches('.skip')) continue;
      const cs = getComputedStyle(el), b = el.getBoundingClientRect();
      if (!b.width || !b.height || cs.visibility === 'hidden') continue;
      if (el.tagName === 'A' && cs.display === 'inline') {
        const block = el.closest('p,li,td,th,dd,figcaption');
        if (block) {
          const c = block.cloneNode(true);
          c.querySelectorAll('a').forEach(a => a.remove());
          if (/[\p{L}\p{N}]/u.test(c.textContent)) continue; // link within running text
        }
      }
      if (b.height < 43.5) smallTargets.push(`${desc(el)} ${Math.round(b.width)}x${Math.round(b.height * 10) / 10}`);
    }
    const badImages = [];
    for (const i of document.images) {
      const why = [];
      if (!i.hasAttribute('alt')) why.push('no alt');
      if (!i.hasAttribute('width') || !i.hasAttribute('height')) why.push('no width/height');
      if (!i.naturalWidth) why.push('did not load');
      if (why.length) badImages.push(`${i.getAttribute('src')}: ${why.join(', ')}`);
    }
    const fontsLoaded = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight}`);
    return { overflow, clipped, smallTargets, badImages, fontsLoaded };
  }));
  await page.screenshot({ path: path.join(out, `${name}_${width}.png`), fullPage: true });
  results.push(r);
  await ctx.close();
}
await browser.close(); server.close();
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(results, null, 2));

const keys = ['overflow', 'clipped', 'smallTargets', 'badImages', 'console', 'external', 'failed'];
const count = (r, k) => k === 'overflow' ? r.overflow : r[k].length;
console.log(['page', 'width', 'status', 'overflowPx', 'clipped', 'small<44', 'badImg', 'console', 'external', 'http4xx', 'fonts'].map((h, i) => h.padEnd(i ? 11 : 18)).join(''));
for (const r of results) console.log([r.page.padEnd(18), ...[r.width, r.status, ...keys.map(k => count(r, k)), r.fontsLoaded.length].map(v => String(v).padEnd(11))].join(''));
const faults = {};
for (const r of results) for (const k of keys) {
  const items = k === 'overflow' ? (r.overflow ? [`page overflows by ${r.overflow}px`] : []) : r[k];
  for (const it of items) (faults[`${r.page} | ${k} | ${it}`] ||= new Set()).add(r.width);
}
const list = Object.entries(faults);
if (list.length) { console.log('\nFaults:'); for (const [k, w] of list) console.log(`  ${k}  @ ${[...w].join(',')}`); }
console.log(`\n${list.length} distinct fault(s); screenshots and report.json in ${out}`);
process.exit(list.length ? 1 : 0);
