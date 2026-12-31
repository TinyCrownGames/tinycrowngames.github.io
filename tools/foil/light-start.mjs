// Start-up: how soon the cards shine and how much work the page does in its first 14 seconds, picture light against the
// calculated one (?light=old). The visitor scrolls straight down to the hand, as fast as the page allows.
// node light-start.mjs <siteRoot> [runs]
// "long work" = the sum of all stretches where the page's thread was busy for more than 50 ms without a break (the browser's
// own "long task" count): this is what a visitor feels as a hitch.
import { chromium } from 'playwright';
import { serve } from './homecard-lib.mjs';
import fs from 'fs'; import path from 'path';
const srv = await serve(process.argv[2]), RUNS = +process.argv[3] || 3;
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const spy = () => {
  window.shineAt = 0; window.longSum = 0; window.longMax = 0; window.liveAt = 0;
  try { new PerformanceObserver(l => l.getEntries().forEach(e => { window.longSum += e.duration; window.longMax = Math.max(window.longMax, e.duration); })).observe({ type: 'longtask', buffered: true }); } catch (e) { }
  const t = setInterval(() => { const s = document.getElementById('stage'), h = document.documentElement; // the page is not there yet when this starts: look every 30 ms
    if (!window.shineAt && h && /\b(lit|foiled)\b/.test(h.className)) window.shineAt = performance.now();
    if (!window.liveAt && s && s.classList.contains('live')) window.liveAt = performance.now();
    if (window.shineAt && window.liveAt) clearInterval(t); }, 30);
};
for (const [machine, args, slow] of [['as it is', [], 1], ['processor 4x slower', [], 4], ['no graphics card', ['--disable-gpu'], 1]]) {
  const b = await chromium.launch({ channel: 'chrome', args });
  for (const [light, q] of [['picture', ''], ['calculated', '?light=old']]) {
    const got = { shine: [], afterHand: [], busy: [], long: [], longest: [], bytes: [] }; let state = '';
    for (let run = 0; run < RUNS; run++) {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg);
      await pg.addInitScript(spy); await cdp.send('Performance.enable'); if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
      let bytes = 0; pg.on('request', r => { const f = r.url().match(/assets\/(light\.js|foil\.webp|glare\.webp|brush\.webp)/); if (f) bytes += fs.statSync(path.join(process.argv[2], 'assets', f[1])).size; });
      const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
      const t0 = Date.now(); await pg.goto(srv.base + '/' + q, { waitUntil: 'load' }); const m0 = await m();
      await pg.waitForTimeout(600);
      for (let i = 0; i < 60 && !(await pg.evaluate(() => window.liveAt)); i++) { await pg.mouse.move(5, 300); await pg.mouse.wheel(0, 240); await pg.waitForTimeout(60); }
      await pg.waitForTimeout(Math.max(0, 14000 - (Date.now() - t0)));
      const m1 = await m(), r = await pg.evaluate(() => ({ shine: Math.round(window.shineAt), live: Math.round(window.liveAt), long: Math.round(window.longSum), longest: Math.round(window.longMax), cls: document.documentElement.className, tier: document.documentElement.dataset.tier }));
      got.shine.push(r.shine || -1); got.afterHand.push(r.shine ? Math.max(0, r.shine - r.live) : -1); got.busy.push(Math.round((m1.TaskDuration - m0.TaskDuration) * 1000)); got.long.push(r.long); got.longest.push(r.longest); got.bytes.push(bytes); state = `tier ${r.tier}, ${r.cls}`;
      await ctx.close();
    }
    console.log(JSON.stringify({ machine, light, 'shine, ms after load began': med(got.shine), 'ms after the hand is up': med(got.afterHand), 'busy in 14 s, ms': med(got.busy), 'long work, ms': med(got.long), 'longest stretch, ms': med(got.longest), 'bytes for the light': med(got.bytes), state }));
    console.log('   runs:', JSON.stringify(got));
  }
  await b.close();
}
srv.close();
