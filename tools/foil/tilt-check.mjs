// Home page: do the cards lean when the phone is tilted, and does the picture light follow?
// node tilt-check.mjs <siteRoot>
// A computer has no tilt sensor, so the page is fed the same events a phone sends, twice over: made-up events handed to the
// page (works everywhere), and Chrome's own sensor stand-in (the real path, events made by the browser).
// NOT covered: a real phone, an iPhone's permission question, a phone lying on its side.
import { serve, launch, toHand, watch } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), b = await launch(); let bad = 0;
const ok = (name, pass, detail = '') => { if (!pass) bad++; console.log(pass ? 'ok  ' : 'FAIL', name, detail); };
const lean = pg => pg.evaluate(() => { const t = document.querySelector('.card.bd .tilt').style.transform.match(/rotateX\(([-\d.]+)deg\) rotateY\(([-\d.]+)deg\)/); return { rx: +t[1], ry: +t[2] }; });
const sheet = pg => pg.evaluate(() => { const i = document.querySelector('.card.bd .face > .foil img'); return i ? i.style.transform : null; });
const send = (pg, o) => pg.evaluate(o => dispatchEvent(new DeviceOrientationEvent('deviceorientation', o)), o);
const hold = async (pg, o, ms) => { for (let t = 0; t < ms; t += 50) { await send(pg, o); await pg.waitForTimeout(50); } };

// 1. made-up events, phone upright in the hand (tipped back 45 degrees), the game card open so that nothing else moves it
{
  const errs = [], ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), pg = await ctx.newPage(); watch(pg, errs);
  await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2500); await toHand(pg);
  ok('no tilt before any event', await pg.evaluate(() => !document.documentElement.dataset.tilt));
  await send(pg, { alpha: null, beta: null, gamma: null }); await pg.waitForTimeout(100);
  ok('an event without angles (computer without a sensor) is ignored', await pg.evaluate(() => !document.documentElement.dataset.tilt));
  const rest = { alpha: 20, beta: 45, gamma: 0 };
  await hold(pg, rest, 300); ok('tilt is on before any tap (where the browser needs no yes)', await pg.evaluate(() => document.documentElement.dataset.tilt === '1'));
  await pg.touchscreen.tap(195, 420); await pg.waitForTimeout(1500);
  await hold(pg, rest, 600); const a = await lean(pg), s0 = await sheet(pg);
  ok('tilt switched on by the first real event', await pg.evaluate(() => document.documentElement.dataset.tilt === '1'));
  ok('held still: the open card is level', Math.abs(a.rx) < .6 && Math.abs(a.ry) < .6, JSON.stringify(a));
  await hold(pg, { ...rest, gamma: 12 }, 700); const r = await lean(pg), s1 = await sheet(pg);
  ok('right edge tipped away 12 degrees: card turns the same way', r.ry > 2.5 && Math.abs(r.rx) < 1.2, JSON.stringify(r));
  ok('and the gold sheet slides', s0 && s1 && s0 !== s1, s0 + ' -> ' + s1);
  await hold(pg, { ...rest, gamma: 12 }, 9000); const back = await lean(pg);
  ok('held there for 9 s: the card settles back', Math.abs(back.ry) < 1, JSON.stringify(back));
  await hold(pg, { ...rest, gamma: 12, beta: 33 }, 700); const up = await lean(pg);
  ok('top edge tipped away 12 degrees: card tips away', up.rx > 1.5, JSON.stringify(up));
  await hold(pg, { ...rest, gamma: 12, beta: 57 }, 1200); const dn = await lean(pg);
  ok('top edge tipped toward the face: card tips the other way', dn.rx < up.rx - 1.5, JSON.stringify(dn));
  // a phone held upright, where the three angles on their own jump about
  await hold(pg, { alpha: 0, beta: 88, gamma: 0 }, 9000); await hold(pg, { alpha: 0, beta: 92, gamma: 0 }, 500); const over = await lean(pg);
  ok('upright and past upright: no jump', Math.abs(over.rx) < 4.5 && Math.abs(over.ry) < 1.5, JSON.stringify(over));
  // closed again: the hand of cards leans too, on top of its breathing
  await pg.evaluate(() => document.querySelector('.card.bd .putback').click()); await hold(pg, { alpha: 0, beta: 45, gamma: 0 }, 9000);
  const h0 = await lean(pg); await hold(pg, { alpha: 0, beta: 45, gamma: 14 }, 600); const h1 = await lean(pg);
  ok('hand of cards: leans with the phone', h1.ry - h0.ry > 5, JSON.stringify([h0, h1]));
  ok('console clean', !errs.length, errs.join(' | '));
  await ctx.close();
}
// 2. Chrome's sensor stand-in: the browser itself sends the events
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg);
  let how = '';
  for (const m of ['DeviceOrientation.setDeviceOrientationOverride', 'Emulation.setDeviceOrientationOverride', 'Page.setDeviceOrientationOverride']) { try { await cdp.send(m, { alpha: 10, beta: 45, gamma: 0 }); how = m; break; } catch (e) { } }
  await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2500); await toHand(pg);
  if (how) for (let g = 0; g < 6; g++) { await cdp.send(how, { alpha: 10, beta: 45, gamma: g }); await pg.waitForTimeout(120); }
  const on = await pg.evaluate(() => document.documentElement.dataset.tilt === '1');
  console.log(on ? 'ok   the browser\'s own events reach the page (' + how + ', secure: ' + await pg.evaluate(() => isSecureContext) + ')' : 'note the browser\'s sensor stand-in sent nothing here (' + (how || 'no such command') + '): only the made-up events were tested');
  await ctx.close();
}
// 3. reduced motion: nothing listens
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }), pg = await ctx.newPage();
  await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2000);
  await hold(pg, { alpha: 0, beta: 45, gamma: 10 }, 300);
  ok('reduced motion: tilt stays off', await pg.evaluate(() => !document.documentElement.dataset.tilt && document.documentElement.classList.contains('still')));
  ok('reduced motion: the still cards have the gold sheet in place', await pg.evaluate(() => { const i = document.querySelector('.card.bd .face > .foil img'); return document.documentElement.classList.contains('foiled') && /translate3d/.test(i.style.transform); }));
  await ctx.close();
}
console.log(bad ? bad + ' FAILED' : 'all passed');
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
