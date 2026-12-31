import { serve, launch, toHand } from './homecard-lib.mjs';
const base = await serve(process.argv[2]), mine = await serve(process.argv[3]), b = await launch();
const meter = () => { window.fpsT = []; const f = t => { window.fpsT.push(t); requestAnimationFrame(f); }; requestAnimationFrame(f); };
const stats = t => { const n = t.length - 1, dur = (t[n] - t[0]) / 1000, secs = []; for (let s = 0; s + 1 <= dur + .05; s++) secs.push(t.filter(x => x - t[0] >= s * 1000 && x - t[0] < (s + 1) * 1000).length); return { avg: +(n / dur).toFixed(1), worstSecond: Math.min(...secs.slice(0, 6)), longestFrameMs: Math.round(Math.max(...t.slice(1).map((x, i) => x - t[i]))) }; };
const res = {};
for (let run = 0; run < 3; run++) for (const [name, srv] of run % 2 ? [['branch', mine], ['base', base]] : [['base', base], ['branch', mine]]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const pg = await ctx.newPage();
  await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2500);
  // scrolling through the games section, about 6 s down and back
  await pg.evaluate(meter); const t0 = Date.now(); let i = 0;
  while (Date.now() - t0 < 6200) { await pg.mouse.move(640, 400); await pg.mouse.wheel(0, i < 25 ? 120 : -120); i = (i + 1) % 50; await pg.waitForTimeout(100); }
  const scroll = stats(await pg.evaluate(() => window.fpsT.slice()));
  await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(1500); await toHand(pg);
  await pg.evaluate(() => window.fpsT = []); await pg.waitForTimeout(6200);
  const deck = stats(await pg.evaluate(() => window.fpsT.slice()));
  const env = await pg.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), x = g && g.getExtension('WEBGL_debug_renderer_info'); return { tier: document.documentElement.dataset.tier, gl: x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : null }; });
  console.log(run, name, 'deck', JSON.stringify(deck), 'scroll', JSON.stringify(scroll), JSON.stringify(env));
  await ctx.close();
}
await b.close(); base.close(); mine.close();
