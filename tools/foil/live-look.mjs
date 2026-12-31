// After a publish: the live home page in Chrome at 1280 and as a phone (390, touch). node live-look.mjs [address]
// Says which light is on, whether the sheet is loaded and moving, and lists console problems. Takes two pictures.
import { chromium } from 'playwright';
import path from 'path';
const url = process.argv[2] || 'https://tinycrowngames.github.io/', out = path.resolve(process.env.SHOTS || '../shots');
const known = /Skipped ViewTransition|Transition was aborted|Refused to apply a stylesheet|cloudflare|%c%d/i;
const b = await chromium.launch({ channel: 'chrome' }); let bad = 0;
for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  const phone = vp.width < 600, errs = [], ctx = await b.newContext({ viewport: vp, hasTouch: phone, isMobile: phone }), pg = await ctx.newPage();
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 160)); });
  pg.on('pageerror', e => errs.push('page: ' + String(e).slice(0, 160)));
  pg.on('requestfailed', r => errs.push('request: ' + r.url().slice(0, 120)));
  await pg.goto(url + '?t=' + Date.now(), { waitUntil: 'load' }); await pg.waitForTimeout(2500);
  for (let i = 0; i < 80; i++) { if (await pg.evaluate(() => document.getElementById('stage').classList.contains('live'))) break; await pg.evaluate(() => scrollBy(0, 120)); await pg.waitForTimeout(120); }
  await pg.waitForTimeout(3500);
  const st = await pg.evaluate(() => { const im = document.querySelector('.card.bd .face > .foil img'); return { cls: document.documentElement.className, sheet: im ? im.naturalWidth : 0, moved: !!im && /translate3d/.test(im.style.transform), oldLightLoaded: !!window.CardLight }; });
  await pg.screenshot({ path: `${out}/live-${vp.width}.png` });
  let tilt = 'not tried';
  if (phone) {
    const before = await pg.evaluate(() => document.querySelector('.card.bd .face > .foil img').style.transform);
    await pg.evaluate(async () => { const send = g => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 45, gamma: g })); for (let i = 0; i < 12; i++) { send(0); await new Promise(r => setTimeout(r, 50)); } for (let i = 0; i < 12; i++) { send(14); await new Promise(r => setTimeout(r, 50)); } });
    const after = await pg.evaluate(() => document.querySelector('.card.bd .face > .foil img').style.transform);
    tilt = (await pg.evaluate(() => document.documentElement.dataset.tilt)) ? (before !== after ? 'on, sheet moved' : 'on, sheet did not move') : 'off';
  }
  const real = errs.filter(e => !known.test(e)), fine = /foiled/.test(st.cls) && st.sheet > 0 && st.moved && !st.oldLightLoaded && !real.length; if (!fine) bad++; // the tilt line is told, not judged: 'off' here means the page waits for a tap first
  console.log(fine ? 'ok  ' : 'FAIL', vp.width, JSON.stringify(st), 'tilt before any tap (made-up events):', tilt, real.length ? real : 'console clean');
  await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
