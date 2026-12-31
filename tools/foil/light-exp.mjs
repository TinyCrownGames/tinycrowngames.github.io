// What the card light costs the graphics card, and where the page's own thread spends its time.
// node light-gpu.mjs <siteRoot> [runs] [width] [height]
// Needs an NVIDIA card (reads nvidia-smi once a half second while the hand of cards is at rest). Run it alone.
// The frame rate is whatever the screen gives (165 here) for every variant, so a lower load at the same rate is a real saving.
import { chromium } from 'playwright';
import { spawn } from 'child_process';
import { serve, toHand } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), RUNS = +process.argv[3] || 2, W = +process.argv[4] || 1280, H = +process.argv[5] || 800;
const meter = () => { window.fpsT = []; const f = t => { window.fpsT.push(t); requestAnimationFrame(f); }; requestAnimationFrame(f); };
const gpu = ms => new Promise(ok => { // average load and power over ms
  const p = spawn('nvidia-smi', ['--query-gpu=utilization.gpu,power.draw', '--format=csv,noheader,nounits', '-lms', '500']); let out = '';
  p.stdout.on('data', d => out += d); p.on('error', () => ok(null));
  setTimeout(() => { p.kill(); const r = out.trim().split('\n').map(l => l.split(',').map(Number)).filter(a => a.length === 2 && !isNaN(a[0])); ok(r.length ? { load: +(r.reduce((s, a) => s + a[0], 0) / r.length).toFixed(1), watts: +(r.reduce((s, a) => s + a[1], 0) / r.length).toFixed(1) } : null); }, ms);
});
const VARIANTS = [
  ['picture light', '', null],
  ['sizes in plain px, no var()', '', 'i.foil img{left:-1260px!important;top:-810px!important;width:2520px!important;height:1620px!important}'],
  ['no brush tile, no lit edge', '', '.foil::after,.side::after{content:none!important}'],
  ['sheet not see-through-able (opacity auto)', '', 'i.foil img{opacity:1!important;transition:none!important}'],
  ['sheets frozen', '', null, false, () => document.querySelectorAll('i.foil img').forEach(e => { Object.defineProperty(e.style, 'transform', { set() { }, get() { return ''; } }); })],
];
const b = await chromium.launch({ channel: 'chrome' });
const sum = {};
for (let run = 0; run < RUNS; run++) for (const [name, q, css, idle, js] of VARIANTS) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg);
  await cdp.send('Performance.enable');
  const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  await pg.goto(srv.base + '/' + q, { waitUntil: 'load' }); await pg.waitForTimeout(2500);
  if (css) await pg.addStyleTag({ content: css }); if (js) await pg.evaluate(js);
  if (!idle) { await toHand(pg); await pg.waitForTimeout(2500); } else await pg.waitForTimeout(6000);
  await pg.evaluate(meter); await pg.waitForTimeout(300); await pg.evaluate(() => window.fpsT = []);
  const a = await m(), g = await gpu(+process.env.SECS || 8000), z = await m(), t = await pg.evaluate(() => window.fpsT.slice()), secs = z.Timestamp - a.Timestamp, per = k => Math.round((z[k] - a[k]) / secs * 1000);
  const row = { fps: +((t.length - 1) / ((t.at(-1) - t[0]) / 1000)).toFixed(0), gpuLoad: g && g.load, gpuWatts: g && g.watts, busy: per('TaskDuration'), script: per('ScriptDuration'), style: per('RecalcStyleDuration'), layout: per('LayoutDuration') };
  console.log(run, name, JSON.stringify(row)); (sum[name] ||= []).push(row);
  await ctx.close();
}
console.log('\naverages at', W, 'x', H);
for (const [name, rows] of Object.entries(sum)) console.log(name.padEnd(38), JSON.stringify(Object.fromEntries(Object.keys(rows[0]).map(k => [k, +(rows.reduce((s, r) => s + (r[k] || 0), 0) / rows.length).toFixed(1)]))));
await b.close(); srv.close();
