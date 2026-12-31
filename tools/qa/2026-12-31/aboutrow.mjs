// About view on the home page: every picture in the row must be reachable (inside the screen, or the row scrolls).
// The page itself never scrolls sideways (body clips), so measuring the page proves nothing: measure the row.
import { serve, launch, watch, toHand } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), tag = process.argv[3] || 'x', b = await launch();
for (const v of [{ width: 1920, height: 903 }, { width: 1280, height: 800 }, { width: 1000, height: 700 }, { width: 915, height: 412 }, { width: 390, height: 844 }]) {
  const ctx = await b.newContext({ viewport: v }); const pg = await ctx.newPage(), errs = []; watch(pg, errs);
  await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2500); await toHand(pg);
  await pg.locator('.card.bd .open').click({ force: true }); await pg.waitForTimeout(2500);
  await pg.locator('.card.bd [data-about]').click(); await pg.waitForTimeout(2500);
  const m = () => pg.evaluate(() => { const s = document.getElementById('ab-shots'), f = [...s.querySelectorAll('figure')].map(e => e.getBoundingClientRect());
    return { n: f.length, fig: [Math.round(f[0].width), Math.round(f[0].height)], firstLeft: Math.round(f[0].left), lastRight: Math.round(f.at(-1).right), screen: innerWidth,
      rowScroll: s.scrollWidth - s.clientWidth, left: s.scrollLeft, rowBottom: Math.round(s.getBoundingClientRect().bottom), pageDown: document.querySelector('.ab-scroll').scrollHeight - document.querySelector('.ab-scroll').clientHeight,
      opac: getComputedStyle(s.querySelector('img')).opacity, loaded: [...s.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth).length }; });
  const a = await m(); await pg.screenshot({ path: `../shots/aboutrow-${tag}-${v.width}.png` });
  await pg.evaluate(() => { document.getElementById('ab-shots').scrollLeft = 99999; }); await pg.waitForTimeout(900); const z = await m();
  if (z.left) await pg.screenshot({ path: `../shots/aboutrow-${tag}-${v.width}-end.png` });
  const reach = a.lastRight <= a.screen + 1 || z.lastRight <= z.screen + 1;
  console.log(`${v.width}x${v.height}`, reach ? 'ALL REACHABLE' : 'CUT OFF', JSON.stringify(a), 'after scroll to end:', JSON.stringify({ left: z.left, lastRight: z.lastRight }));
  await pg.locator('#ab-close').click(); await pg.waitForTimeout(1500);
  console.log('   problems', errs.length, JSON.stringify(errs)); await ctx.close();
}
await b.close(); srv.close();
