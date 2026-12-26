const { chromium } = require('playwright'), { serve } = require('./lib'), fs = require('fs');
const src = fs.readFileSync('/home/user/TinyCrownGames.github.io/prototypes/jewel-drop/main.js', 'utf8');
const opts = [[[-120, -560], [70, -830], [150, -640]], [[-120, -560], [45, -830], [240, -640]], [[-90, -600], [100, -800], [230, -520]], [[-150, -620], [-40, -840], [170, -600]], [[-70, -560], [30, -860], [120, -680]], [[-130, -520], [90, -760], [130, -700]]];
(async () => {
  const { s, url } = await serve(), b = await chromium.launch();
  await Promise.all(opts.map(async (o, i) => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.route('**/main.js', r => r.fulfill({ contentType: 'text/javascript', body: src.replace('[[-120, -560], [70, -830], [190, -640]]', JSON.stringify(o)) }));
    await p.goto(url); await p.waitForTimeout(2600); await p.click('.crown'); await p.waitForTimeout(3400);
    await p.screenshot({ path: 'k' + i + '.png' });
  }));
  await b.close(); s.close();
})();
