import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
for (const u of ['https://groups.google.com/g/pocket-flippers-testers', 'https://groups.google.com/g/pocket-flippers-testers/about']) {
  const p = await ctx.newPage();
  try {
    await p.goto(u, { waitUntil: 'networkidle', timeout: 45000 });
    await p.waitForTimeout(2500);
    const t = (await p.evaluate(() => document.body.innerText)).replace(/\n{2,}/g, '\n').slice(0, 1500);
    const btns = await p.evaluate(() => [...document.querySelectorAll('button,[role=button],a')].map(e => (e.innerText || e.getAttribute('aria-label') || '').trim()).filter(x => x && x.length < 60).slice(0, 60));
    console.log('=== ' + u + '\nfinal url: ' + p.url() + '\n' + t + '\nBUTTONS: ' + JSON.stringify(btns));
    await p.screenshot({ path: '../shots/group-' + (u.endsWith('about') ? 'about' : 'main') + '.png' });
  } catch (e) { console.log('ERR', u, String(e).slice(0, 200)); }
  await p.close();
}
await b.close();
