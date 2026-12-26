const { chromium } = require('playwright'), { serve, watch } = require('./lib');
const sizes = [[320,568],[768,1024],[844,390],[1280,720],[1440,900],[1920,1080]];
const sample = () => new Promise(done => {
  const t0 = performance.now(); let f = 0, l = t0, worst = 0, out = 0, moved = t0, prev = '';
  const go = () => {
    const t = performance.now(); f++; worst = Math.max(worst, t - l); l = t;
    const q = [...document.querySelectorAll(".jewel")].map(e => { const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, k = e.offsetWidth / 2; return { x, y, left: x - k, right: x + k, bottom: y + k }; });
    const key = q.map(r => r.x.toFixed(1) + ',' + r.y.toFixed(1)).join();
    if (key !== prev) { prev = key; moved = t; }
    const floor = document.querySelector('.hero').getBoundingClientRect().bottom;
    for (const r of q) if (r.left < -8 || r.right > innerWidth + 8 || r.bottom > floor + 8) out++;
    if (t - t0 < 7000) requestAnimationFrame(go);
    else done({ fps: Math.round(f / 7), worst: Math.round(worst), out, settled: +((moved - t0) / 1000).toFixed(1) });
  };
  go();
});
const seats = () => {
  const js = [...document.querySelectorAll('.jewel')].map(j => j.getBoundingClientRect());
  return [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('.notch')].map(n => {
    const a = n.getBoundingClientRect();
    return Math.min(...js.map(b => Math.round(Math.hypot(b.x + b.width / 2 - a.x, b.y + b.height / 2 - a.y))));
  })];
};
(async () => {
  const { s, url } = await serve(), b = await chromium.launch(), log = [];
  for (const [w, h] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    watch(p, log); await p.goto(url); await p.waitForTimeout(2600);
    const res = [];
    for (let k = 0; k < 3; k++) {
      const c = await p.locator('.crown').boundingBox(), x = c.x + c.width / 2, y = c.y + c.height * .6;
      await p.mouse.move(x, y); await p.mouse.down();
      if (k) await p.mouse.move(x + (k === 1 ? -90 : 90), y - 20, { steps: 3 });
      await p.mouse.up();
      res.push(await p.evaluate(sample));
    }
    await p.screenshot({ path: 'st-' + w + '.png' });
    await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(3500);
    console.log(w, h, JSON.stringify(res), JSON.stringify(await p.evaluate(seats)));
    await p.close();
  }
  console.log(log); await b.close(); s.close();
})();
