// Pictures of the hand of cards, for comparing two ways of lighting them.
// node look.mjs <siteRoot> <tag> [query]   e.g. node look.mjs ../refl foil "?light=old"
import { serve, launch, toHand, watch } from './homecard-lib.mjs';
import path from 'path';
const [root, tag, query = ''] = process.argv.slice(2), out = path.resolve(process.env.SHOTS || '../shots');
const srv = await serve(root), b = await launch();
for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  const errs = [], ctx = await b.newContext({ viewport: vp, deviceScaleFactor: vp.width < 600 ? 2 : 1, hasTouch: vp.width < 600 }), pg = await ctx.newPage(); watch(pg, errs);
  await pg.goto(srv.base + '/' + query, { waitUntil: 'load' }); await pg.waitForTimeout(2500); await toHand(pg);
  const state = () => pg.evaluate(() => ({ cls: document.documentElement.className, tier: document.documentElement.dataset.tier, gl: !!window.CardLight }));
  await pg.screenshot({ path: `${out}/${tag}-${vp.width}-rest.png` });
  if (vp.width > 600) {
    for (const [n, x, y] of [['left', 330, 420], ['right', 980, 380], ['mid', 640, 600]]) { await pg.mouse.move(x, y, { steps: 12 }); await pg.waitForTimeout(900); await pg.screenshot({ path: `${out}/${tag}-${vp.width}-${n}.png` }); }
    await pg.mouse.move(640, 420, { steps: 8 }); await pg.mouse.click(640, 420); await pg.waitForTimeout(1600); await pg.screenshot({ path: `${out}/${tag}-${vp.width}-open.png` });
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(900);
    await pg.mouse.click(330, 430); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${out}/${tag}-${vp.width}-soon.png` });
  } else {
    await pg.touchscreen.tap(195, 420); await pg.waitForTimeout(1600); await pg.screenshot({ path: `${out}/${tag}-${vp.width}-open.png` });
  }
  console.log(tag, vp.width, JSON.stringify(await state()), errs.length ? errs : 'console clean');
  await ctx.close();
}
await b.close(); srv.close();
