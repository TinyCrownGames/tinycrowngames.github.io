import { chromium } from 'playwright';
import { serve } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 390, height: 900 } });
await pg.goto(srv.base + '/games/ball-drop/privacy.html', { waitUntil: 'load' });
const y = await pg.evaluate(() => { const h = [...document.querySelectorAll('h2')].find(e => /4e\./.test(e.textContent)); return h.getBoundingClientRect().top + scrollY; });
for (let s = 0; s < y; s += 400) { await pg.evaluate(v => scrollTo(0, v), s); await pg.waitForTimeout(60); }
await pg.evaluate(v => scrollTo(0, v - 20), y); await pg.waitForTimeout(1800);
await pg.setViewportSize({ width: 390, height: 1250 }); await pg.waitForTimeout(800);
await pg.screenshot({ path: '../shots/priv/4e-390.png' }); await b.close(); process.exit(0);
