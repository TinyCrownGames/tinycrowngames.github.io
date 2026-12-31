import { serve, launch, sizes, watch, toHand } from './homecard-lib.mjs';
const srv = await serve(process.argv[2]), b = await launch();
for (const crop of ['.09', '.125', '.15']) for (const v of sizes) {
  const ctx = await b.newContext({ viewport: v }); const pg = await ctx.newPage();
  await pg.route('**/assets/home.js', async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('crop: .125', 'crop: ' + crop) }); });
  await pg.goto(srv.base + '/', { waitUntil: 'load' }); await pg.waitForTimeout(2500); await toHand(pg);
  await pg.screenshot({ path: `../shots/home-card-crop${crop}-${v.width}.png` });
  await ctx.close();
}
await b.close(); srv.close();
