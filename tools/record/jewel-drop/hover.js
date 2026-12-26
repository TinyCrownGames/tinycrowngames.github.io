const { chromium } = require('playwright'), { serve } = require('./lib');
(async () => {
  const { s, url } = await serve(), b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(url); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('.mega').scrollIntoView({ block: 'center' })); await p.waitForTimeout(2500);
  const m = await p.locator('.mega').boundingBox();
  await p.mouse.move(m.x + m.width * .62, m.y + m.height * .62); await p.waitForTimeout(700);
  console.log(await p.evaluate(() => [getComputedStyle(document.querySelector('.mega-arrow')).transform, getComputedStyle(document.querySelector('.mega-text')).transform, document.querySelector('.mega').matches(':hover')]));
  await b.close(); s.close();
})();
