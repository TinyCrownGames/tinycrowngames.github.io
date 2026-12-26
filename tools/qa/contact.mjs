// usage: node contact.mjs <beforeDir> <afterDir> <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { PAGES, WIDTHS } from './lib.mjs';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const [, , b, a, o] = process.argv;
if (!b || !a || !o) { console.error('usage: node contact.mjs <beforeDir> <afterDir> <outDir>'); process.exit(2); }
const out = path.resolve(o); fs.mkdirSync(out, { recursive: true });
const SCALE = 0.5, CAP = 2400; // shot css px -> sheet px; crop height in css px
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 });
for (const [name] of PAGES) {
  const row = (dir, label) => '<div class="row">' + WIDTHS.map(w => {
    const f = path.resolve(dir, `${name}_${w}.png`);
    const body = fs.existsSync(f)
      ? `<div class="crop" style="width:${w * SCALE}px;max-height:${CAP * SCALE}px"><img src="${pathToFileURL(f)}" style="width:${w * SCALE}px"></div>`
      : `<div class="none" style="width:${w * SCALE}px">no ${label}</div>`;
    return `<figure><figcaption>${label} ${w}</figcaption>${body}</figure>`;
  }).join('') + '</div>';
  const tmp = path.join(out, `.${name}.html`);
  fs.writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:20px;background:#777;font:bold 15px sans-serif;width:max-content}h1{font-size:20px;margin:0 0 12px;color:#fff}.row{display:flex;gap:20px;align-items:flex-start;margin-bottom:24px}figure{margin:0}figcaption{color:#fff;margin-bottom:6px;white-space:nowrap}.crop{overflow:hidden;outline:1px solid #222}img{display:block}.none{height:200px;background:#ddd;display:flex;align-items:center;justify-content:center}</style><h1>${name} (top ${CAP}px of each page)</h1>${row(b, 'before')}${row(a, 'after')}`);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(out, `contact_${name}.png`), fullPage: true });
  fs.unlinkSync(tmp);
  console.log(path.join(out, `contact_${name}.png`));
}
await browser.close();
