// What the card light costs: the picture light against the calculated one (?light=old), same files, same machine.
// node light-cost.mjs <siteRoot> [runs]
// Three machines are stood in for: this one as it is, this one with the processor slowed four times (a rough stand-in
// for a phone's processor, NOT for its graphics chip), and this one without a graphics card (as Opera GX with
// acceleration off). Numbers only compare the two lights within one row; they are not a phone's numbers.
// busy = how many milliseconds of each second the page's own thread works (script, style, layout, paint).
import { chromium } from 'playwright';
import { serve, toHand } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), RUNS = +process.argv[3] || 3;
const meter = () => { window.fpsT = []; const f = t => { window.fpsT.push(t); requestAnimationFrame(f); }; requestAnimationFrame(f); };
const frames = t => { const n = t.length - 1, dur = (t[n] - t[0]) / 1000; return { fps: +(n / dur).toFixed(1), longest: Math.round(Math.max(...t.slice(1).map((x, i) => x - t[i]))) }; };
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const rows = [];
for (const [machine, args, slow] of [['as it is', [], 1], ['processor 4x slower', [], 4], ['no graphics card', ['--disable-gpu'], 1]]) {
  const b = await chromium.launch({ channel: 'chrome', args });
  for (const [light, q] of [['picture', ''], ['calculated', '?light=old']]) {
    const got = { lit: [], restFps: [], restBusy: [], restScript: [], moveFps: [], moveBusy: [], longest: [], load: [] }; let state = '';
    for (let run = 0; run < RUNS; run++) {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg);
      await cdp.send('Performance.enable'); if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
      const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
      await pg.goto(srv.base + '/' + q, { waitUntil: 'load' }); await pg.waitForTimeout(2500);
      const t0 = Date.now(), m0 = await m(); await toHand(pg);
      // how long until the cards shine, counted from the first scroll, and how hard the page worked getting there
      let lit = -1; for (let i = 0; i < 300; i++) { if (await pg.evaluate(() => /\b(lit|foiled)\b/.test(document.documentElement.className))) { lit = Date.now() - t0; break; } await pg.waitForTimeout(100); }
      await pg.waitForTimeout(light === 'calculated' && args.length ? 20000 : 1500); // the old light draws its pictures for a long while without a graphics card
      const m1 = await m(); got.lit.push(lit); got.load.push(Math.round((m1.TaskDuration - m0.TaskDuration) * 1000));
      // at rest: the hand breathes
      await pg.evaluate(meter); await pg.waitForTimeout(300); await pg.evaluate(() => window.fpsT = []); const a = await m(); await pg.waitForTimeout(6000); const z = await m();
      const f = frames(await pg.evaluate(() => window.fpsT.slice())), secs = z.Timestamp - a.Timestamp;
      got.restFps.push(f.fps); got.longest.push(f.longest); got.restBusy.push(Math.round((z.TaskDuration - a.TaskDuration) / secs * 1000)); got.restScript.push(Math.round((z.ScriptDuration - a.ScriptDuration) / secs * 1000));
      // the pointer sweeps over the cards
      await pg.evaluate(() => window.fpsT = []); const a2 = await m(), t1 = Date.now(); let k = 0;
      while (Date.now() - t1 < 5000) { await pg.mouse.move(640 + 420 * Math.sin(k / 9), 430 + 150 * Math.sin(k / 5)); k++; await pg.waitForTimeout(16); }
      const z2 = await m(), f2 = frames(await pg.evaluate(() => window.fpsT.slice()));
      got.moveFps.push(f2.fps); got.moveBusy.push(Math.round((z2.TaskDuration - a2.TaskDuration) / (z2.Timestamp - a2.Timestamp) * 1000));
      state = await pg.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), x = g && g.getExtension('WEBGL_debug_renderer_info'); return `tier ${document.documentElement.dataset.tier}, ${document.documentElement.className}, ${x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL).slice(0, 60) : 'no WebGL'}`; });
      await ctx.close();
    }
    const row = { machine, light, 'shines after ms': med(got.lit), 'work until lit ms': med(got.load), 'rest fps': med(got.restFps), 'rest busy ms/s': med(got.restBusy), 'rest script ms/s': med(got.restScript), 'pointer fps': med(got.moveFps), 'pointer busy ms/s': med(got.moveBusy), 'longest frame ms': med(got.longest), state };
    rows.push(row); console.log(JSON.stringify(row)); console.log('   runs:', JSON.stringify(got));
  }
  await b.close();
}
srv.close();
