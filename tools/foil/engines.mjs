// The picture light in the other browser engines: Firefox, and WebKit (the engine Safari uses; on Windows it is close to
// Safari, not the same). node engines.mjs <siteRoot>
// Needs the browsers once: npx playwright install firefox webkit
import { firefox, webkit } from 'playwright';
import { serve, watch } from './homecard-lib.mjs';
import path from 'path';
const srv = await serve(process.argv[2]), out = path.resolve(process.env.SHOTS || '../shots'); let bad = 0;
// known and harmless: the first five are in docs/test-map.md; Firefox notes every tilt listener and the page's one look at the
// graphics card (probe() in home.js, there before this change) in its console
const known = /Skipped ViewTransition|Transition was aborted|Refused to apply a stylesheet|cloudflare|%c%d|orientation sensor is deprecated|WEBGL_debug_renderer_info is deprecated|WebGL context was lost/i;
for (const [name, kind] of [['firefox', firefox], ['webkit', webkit]]) {
  let b; try { b = await kind.launch(); } catch (e) { console.log('note', name, 'is not installed here:', String(e).split('\n')[0].slice(0, 120)); continue; }
  for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const errs = [], ctx = await b.newContext({ viewport: vp, hasTouch: vp.width < 600 }), pg = await ctx.newPage(); watch(pg, errs);
    await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2500);
    for (let i = 0; i < 80; i++) { if (await pg.evaluate(() => document.getElementById('stage').classList.contains('live'))) break; await pg.evaluate(() => scrollBy(0, 120)); await pg.waitForTimeout(120); }
    await pg.waitForTimeout(3500); await pg.screenshot({ path: `${out}/${name}-${vp.width}-rest.png` });
    const st = await pg.evaluate(() => { const im = document.querySelector('.card.bd .face > .foil img'), nm = document.querySelector('.card.bd .name'), cs = getComputedStyle(nm), art = document.querySelector('.card.bd .art');
      return { foiled: document.documentElement.classList.contains('foiled'), sheetLoaded: im.naturalWidth, sheetMoved: /translate3d/.test(im.style.transform), nameClip: cs.backgroundClip || cs.webkitBackgroundClip, nameFill: cs.color, namePos: nm.style.backgroundPosition, hole: getComputedStyle(art).clipPath.slice(0, 24), gl: !!window.CardLight }; });
    const t0 = await pg.evaluate(() => document.querySelector('.card.bd .face > .foil img').style.transform);
    await pg.evaluate(async () => { for (let i = 0; i < 12; i++) { dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 45, gamma: 0 })); await new Promise(r => setTimeout(r, 50)); } for (let i = 0; i < 12; i++) { dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 45, gamma: 14 })); await new Promise(r => setTimeout(r, 50)); } }).catch(() => { }); // Playwright's WebKit on Windows cannot make such an event: the tilt is then simply not tried there
    const tilt = await pg.evaluate(() => document.documentElement.dataset.tilt || 'not tried or off');
    if (vp.width > 600) { await pg.mouse.move(640, 420); await pg.mouse.click(640, 420); } else await pg.touchscreen.tap(195, 420);
    await pg.waitForTimeout(1800); await pg.screenshot({ path: `${out}/${name}-${vp.width}-open.png` });
    const real = errs.filter(e => !known.test(e)), fine = st.foiled && st.sheetLoaded > 0 && st.sheetMoved && /text/.test(st.nameClip) && !st.gl && !real.length; if (!fine) bad++;
    console.log(fine ? 'ok  ' : 'FAIL', name, vp.width, JSON.stringify(st), 'tilt', tilt, real.length ? real : 'console clean');
    await ctx.close();
  }
  await b.close();
}
srv.close(); console.log(bad ? bad + ' FAILED' : 'done'); process.exit(bad ? 1 : 0);
