import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const S = 'SCRATCH';
const root = S + '/pt', out = S + '/shots';
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json', '.ico':'image/x-icon' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(root, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port, H = `http://127.0.0.1:${port}`;
const b = await chromium.launch({ channel: 'chrome' });
const sent = [];
for (const [w, h] of [[390, 844], [1280, 800]]) {
  async function step(name, url, fn) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const errs = [];
    ctx.on('page', pg => { pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text().slice(0, 200)} @ ${m.location().url}`); }); pg.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200))); });
    ctx.on('request', q => { if (/formspree|workers\.dev/.test(q.url()) || q.method() !== 'GET') sent.push(q.method() + ' ' + q.url()); });
    ctx.on('requestfailed', q => errs.push('requestfailed: ' + q.url()));
    ctx.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    const pg = await ctx.newPage();
    const res = await pg.goto(H + url, { waitUntil: 'load' }); await pg.waitForTimeout(900);
    let out_; try { out_ = await fn(pg, ctx); out_.status = res.status(); } catch (e) { out_ = { FAILED: String(e).slice(0, 300) }; }
    await pg.waitForTimeout(300);
    console.log(w, name, JSON.stringify(out_), 'console', errs.length, JSON.stringify(errs));
    await ctx.close();
  }
  const size = pg => pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  const openPanel = async (pg, which) => {
    await pg.locator(`a[data-panel-open][href$="${which}.html"]:visible`).first().click();
    await pg.waitForSelector('dialog[open] [data-panel]:not([hidden])'); await pg.waitForTimeout(1200);
  };
  const panel = pg => pg.evaluate(() => { const el = document.querySelector('dialog[open] [data-panel]:not([hidden])'), sh = document.querySelector('.pn-sheet');
    const a = el.querySelector('a[href$="join.html"]'), s = a && a.querySelector('span'), r = a && (s || a).getBoundingClientRect(), er = el.getBoundingClientRect();
    return { items: [...el.querySelectorAll('ul > li')].map(li => li.textContent.trim()), label: a && a.getAttribute('aria-label'), marker: el.querySelector('li') && getComputedStyle(el.querySelector('li')).display, forms: el.querySelectorAll('form').length, howTo: el.textContent.includes('How to join'), href: a && a.href, target: a && a.getAttribute('target'),
      btn: r && [Math.round(r.x - er.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], panelSW: sh.scrollWidth, panelCW: sh.clientWidth, panelSH: sh.scrollHeight, panelCH: sh.clientHeight }; });
  const ok = (o, extra) => ({ ...o, ...extra });

  await step('a direct playtest', '/playtest.html', async pg => {
    const m = await size(pg);
    const d = await pg.evaluate(() => ({ forms: document.querySelectorAll('form').length, href: document.querySelector('main a[href$="join.html"]').href }));
    await pg.screenshot({ path: `${out}/pt-direct-${w}.png` });
    await pg.locator('main a[href$="join.html"]').click(); await pg.waitForURL('**/join.html');
    return ok(m, { ...d, clickGoesTo: pg.url() });
  });
  for (const [name, url, shot] of [['b panel home', '/', 'home'], ['c panel game', '/games/ball-drop/', 'game']]) {
    await step(name, url, async pg => {
      if (url === '/') await pg.waitForTimeout(3500);
      await openPanel(pg, 'playtest');
      const p = await panel(pg);
      await pg.screenshot({ path: `${out}/pt-panel-${shot}-${w}.png` });
      return p;
    });
  }
  await step('d help panel home', '/', async pg => {
    await pg.waitForTimeout(3500); await openPanel(pg, 'help');
    const d = pg.locator('dialog[open] details').filter({ hasText: 'How do I join' });
    if (!(await d.evaluate(e => e.open))) await d.locator('summary').click();
    await pg.waitForTimeout(600);
    const r = await d.evaluate(e => ({ text: e.querySelector('p').textContent, href: e.querySelector('a').href, target: e.querySelector('a').target }));
    const [np] = await Promise.all([pg.context().waitForEvent('page'), d.locator('a').click()]); await np.waitForLoadState();
    return ok(r, { opened: np.url() });
  });
  for (const [name, url] of [['e click from home', '/'], ['e click from game', '/games/ball-drop/']]) {
    await step(name, url, async (pg, ctx) => {
      if (url === '/') await pg.waitForTimeout(3500);
      await openPanel(pg, 'playtest');
      let st = 0; ctx.on('response', r => { if (r.url().endsWith('join.html') && r.request().resourceType() === 'document') st = r.status(); });
      const [np] = await Promise.all([ctx.waitForEvent('page'), pg.locator('dialog[open] a[href$="join.html"] span').click()]); await np.waitForLoadState();
      return { newTab: np.url(), targetStatus: st, originalStays: pg.url(), h1: await np.locator('h1').textContent() };
    });
  }
  await step('e2 click on the join page itself', '/games/ball-drop/join.html', async (pg, ctx) => {
    await openPanel(pg, 'playtest');
    await pg.locator('dialog[open] a[href$="join.html"] span').click(); await pg.waitForTimeout(900);
    return { pages: ctx.pages().length, url: pg.url(), panelOpen: await pg.evaluate(() => !!document.querySelector('dialog[open]')) };
  });
  await step('f privacy', '/privacy.html', async pg => ok(await size(pg), await pg.evaluate(() => ({ newText: document.body.textContent.includes("through the game's testers group on Google Groups"), oldText: document.body.textContent.includes('sign up for a playtest'), date: document.querySelector('.meta').textContent }))));
  for (const [name, url] of [['g contact', '/contact.html'], ['g help', '/help.html']]) {
    await step(name, url, async pg => {
      const f = pg.locator('main form[data-contact]');
      await f.locator('textarea').focus(); await pg.waitForTimeout(1500);
      return ok(await size(pg), await f.evaluate(e => ({ initialised: e.tinyCrownSet === true, humanBox: !!e.querySelector('.human') })));
    });
  }
  for (const i of [0, 1]) {
    await step(`h game page button ${i + 1}`, '/games/ball-drop/', async (pg, ctx) => {
      const btn = pg.locator('main a.btn', { hasText: 'Join the playtest' }); const n = await btn.count();
      const attr = await btn.nth(i).evaluate(a => ({ href: a.getAttribute('href'), panel: a.hasAttribute('data-panel-open') }));
      let st = 0; pg.on('response', r => { if (r.url().endsWith('join.html') && r.request().resourceType() === 'document') st = r.status(); });
      await btn.nth(i).scrollIntoViewIfNeeded(); await pg.waitForTimeout(1500); await btn.nth(i).click(); await pg.waitForURL('**/games/ball-drop/join.html'); await pg.waitForLoadState();
      return { buttons: n, ...attr, url: pg.url(), targetStatus: st, pages: ctx.pages().length };
    });
  }
}
console.log('requests to formspree or the Discord worker:', JSON.stringify(sent.filter(u => /formspree|workers\.dev/.test(u))), 'other non-GET hosts:', JSON.stringify([...new Set(sent.map(u => new URL(u.split(' ')[1]).host))]));
await b.close(); srv.close();
