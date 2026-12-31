import { serve, launch, sizes, watch, toHand } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), b = await launch();
for (const v of sizes) {
  const w = v.width, ctx = await b.newContext({ viewport: v }); const pg = await ctx.newPage(), errs = []; watch(pg, errs);
  const shot = n => pg.screenshot({ path: `../shots/home-card-${n}-${w}.png` });
  await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2500);
  // jewels, at the top of the page
  await pg.locator('.jewel.j1').click(); await pg.waitForTimeout(1200); await shot('jewel1');
  await pg.locator('.jewel.j2').click(); await pg.waitForTimeout(1200); await shot('jewels2');
  await pg.locator('.jewel.j3').click(); await pg.waitForTimeout(500); await shot('jewels3');
  const box = await pg.evaluate(() => { const r = [...document.querySelectorAll('.jewel')].map(e => e.getBoundingClientRect()); const x = Math.min(...r.map(a => a.x)) - 20, y = Math.min(...r.map(a => a.y)) - 20; return { x, y, width: Math.max(...r.map(a => a.right)) + 20 - x, height: Math.max(...r.map(a => a.bottom)) + 20 - y }; });
  await pg.screenshot({ path: `../shots/home-card-jewels-zoom-${w}.png`, clip: box });
  await pg.waitForTimeout(4000); console.log(w, 'after 3 taps: scrollY', await pg.evaluate(() => Math.round(scrollY)));
  await toHand(pg); await shot('deck');
  await pg.locator('.card.bd .open').click({ force: true }); await pg.waitForTimeout(2500); await shot('open');
  await pg.locator('.card.bd [data-about]').click(); await pg.waitForTimeout(2000); await shot('about');
  const n = await pg.locator('#ab-shots figure').count();
  for (let i = 1; i < n; i++) { await pg.locator('#ab-shots figure').nth(i).scrollIntoViewIfNeeded(); await pg.waitForTimeout(500); await shot('about-fig' + (i + 1)); }
  const info = await pg.evaluate(() => ({ tier: document.documentElement.dataset.tier, cls: document.documentElement.className, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    figs: [...document.querySelectorAll('#ab-shots figure')].map(f => { const i = f.querySelector('img'); return [i.getAttribute('src').split('/').pop(), i.naturalWidth, f.querySelector('figcaption').textContent]; }),
    broken: [...document.images].filter(i => i.getAttribute('src') && !(i.complete && i.naturalWidth > 0)).map(i => i.src), imgs: document.images.length }));
  console.log(w, JSON.stringify(info));
  await pg.locator('#ab-close').click(); await pg.waitForTimeout(1500); await shot('closed-after');
  console.log(w, 'console/page/request problems', errs.length, JSON.stringify(errs));
  await ctx.close();
  const nj = await b.newContext({ viewport: v, javaScriptEnabled: false }); const p2 = await nj.newPage(), e2 = []; watch(p2, e2);
  await p2.goto(srv.base + '/', { waitUntil: 'load' }); await p2.locator('.flat img').scrollIntoViewIfNeeded(); await p2.waitForTimeout(800);
  await p2.screenshot({ path: `../shots/home-nojs-${w}.png` });
  console.log(w, 'nojs', JSON.stringify(await p2.evaluate(() => { const i = document.querySelector('.flat img'); return { src: i.getAttribute('src'), nat: i.naturalWidth, box: [i.clientWidth, i.clientHeight], overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth }; })), JSON.stringify(e2));
  await nj.close();
}
await b.close(); srv.close();
