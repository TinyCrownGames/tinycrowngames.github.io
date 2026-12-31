// Small bench: what does it cost the page's thread to move five large pictures every frame, by how they are built?
// node bench-move.mjs <siteRoot>
import { chromium } from 'playwright';
import { serve } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), b = await chromium.launch({ channel: 'chrome' });
const page = kind => `<!doctype html><style>
body{background:#000;margin:0;overflow:hidden}
.card{position:absolute;top:100px;width:330px;height:500px;border-radius:20px;overflow:hidden;background:#fb1}
.foil{position:absolute;left:50%;top:50%;width:0;height:0}
.m{position:absolute;left:-1260px;top:-810px;width:2520px;height:1620px;will-change:transform}
b.m{display:block;background:url(assets/foil.webp) 0 0/100% 100%}
b.m img{width:100%;height:100%;display:block}
</style><body></body><script>
const kind = ${JSON.stringify(kind)}, els = [];
for (let i = 0; i < 5; i++) { const c = document.createElement('div'); c.className = 'card'; c.style.left = 20 + i * 250 + 'px';
  c.innerHTML = '<i class="foil">' + (kind === 'img' ? '<img class="m" src="assets/foil.webp" alt="">' : kind === 'wrap' ? '<b class="m" style="background:none"><img src="assets/foil.webp" alt=""></b>' : '<b class="m"></b>') + '</i>';
  document.body.append(c); els.push(c.querySelector('.m')); }
let n = 0; const how = ${JSON.stringify(kind)} === 'img-attr' ? 0 : 1;
(function f(t) { n++; els.forEach((e, i) => { const v = 'translate3d(' + (Math.sin(t / 700 + i) * 200).toFixed(1) + 'px,' + (Math.cos(t / 900 + i) * 120).toFixed(1) + 'px,0) rotate(' + (Math.sin(t / 1000) * 8).toFixed(2) + 'deg) scale(1.1)';
  if (window.typed) e.attributeStyleMap.set('transform', new CSSTransformValue([new CSSTranslate(CSS.px(Math.sin(t / 700 + i) * 200), CSS.px(Math.cos(t / 900 + i) * 120), CSS.px(0)), new CSSRotate(CSS.deg(Math.sin(t / 1000) * 8)), new CSSScale(1.1, 1.1)])); else e.style.transform = v; }); requestAnimationFrame(f); })(0);
</script>`;
for (const [name, kind, typed] of [['<img> moved', 'img'], ['<b> around an <img> moved', 'wrap'], ['<b> with a background picture moved', 'bg'], ['<img> moved, typed values', 'img', true], ['<img> moved', 'img']]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg);
  await pg.route('**/bench.html', r => r.fulfill({ contentType: 'text/html', body: page(kind) }));
  await cdp.send('Performance.enable'); const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  await pg.goto(srv.base + '/bench.html'); if (typed) await pg.evaluate(() => window.typed = true); await pg.waitForTimeout(2000);
  const a = await m(), n0 = await pg.evaluate(() => n); await pg.waitForTimeout(5000); const z = await m(), n1 = await pg.evaluate(() => n), fr = n1 - n0;
  const us = k => Math.round((z[k] - a[k]) / fr * 1e6);
  console.log(name.padEnd(38), 'frames', fr, 'per frame, microseconds: busy', us('TaskDuration'), 'script', us('ScriptDuration'), 'style', us('RecalcStyleDuration'));
  await ctx.close();
}
await b.close(); srv.close();
