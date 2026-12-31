// Makes the two pictures the cheap card light is built from, out of the real card light (assets/light.js):
//   foil.webp   a large flat sheet of the cards' gold as it looks in the studio (what a card reflects, laid out flat)
//   glare.webp  the lights alone, see-through, for the varnish over the game picture
// node mkplate.mjs <siteRoot> <outDir>
// Needs a graphics card only for speed. The pictures do not depend on the size of the cards: all lengths are in
// "u", the height of a card in the hand, and assets/home.js places them with the same numbers (FOIL there).
import { chromium } from 'playwright';
import fs from 'fs'; import path from 'path';
const [root, outDir] = process.argv.slice(2);
export const PLATE = { w: 5.6, h: 3.6 }; // size of the sheet in u. Keep in step with FOIL in assets/home.js
const U = 320, K = 2; // drawn at 320 px per u, twice as fine, then shrunk
let src = fs.readFileSync(path.join(root, 'assets/light.js'), 'utf8').replace(/\r\n/g, '\n');
const swap = (a, b) => { if (!src.includes(a)) throw new Error('light.js changed, patch not found: ' + a.slice(0, 60)); src = src.replace(a, b); };
// two more surfaces: all gold, all varnished picture
swap(`await add('soon', () => soonMask(o), 0);`, `await add('soon', () => soonMask(o), 0);
    await add('gold', () => { const [c, g] = sheet(o.cw, o.ch, o.k); g.fillStyle = GOLD; g.fillRect(0, 0, o.cw, o.ch); return c; }, 0);
    await add('coat', () => { const [c, g] = sheet(o.cw, o.ch, o.k); g.fillStyle = ART; g.fillRect(0, 0, o.cw, o.ch); return c; }, 0);`);
// a sheet, not a card: no grain that belongs to one card, no bend, no rounded edge
swap(`vec4 fine=texture(grain,p/vec2(256.)+seed), slow=texture(grain,w);`, `vec4 fine=vec4(.5), slow=texture(grain,w);`);
swap(`float px=1./256.; float hx=texture(grain,p/256.+seed+vec2(px,0)).g-fine.g, hy=texture(grain,p/256.+seed+vec2(0,px)).g-fine.g;`, `float hx=0., hy=0.;`);
swap(`vec2 s=vec2(0., c.y/size.y*-.05);`, `vec2 s=vec2(0.);`);
swap(`float rim=smoothstep(-6.,-.4,sd); s+=gd*sign(c)*rim*rim*1.1;`, ``);

const b = await chromium.launch({ channel: 'chrome' }), pg = await b.newPage();
pg.on('console', m => console.log('page:', m.text())); pg.on('pageerror', e => console.log('PAGEERROR', String(e)));
await pg.setContent('<!doctype html><title>plate</title>');
await pg.addScriptTag({ content: src });
const made = await pg.evaluate(async ({ PLATE, U, K }) => {
  const cw = Math.round(PLATE.w * U), ch = Math.round(PLATE.h * U), black = document.createElement('canvas'); black.width = black.height = 8;
  black.getContext('2d').fillRect(0, 0, 8, 8);
  const g = await CardLight.create({ cw, ch, k: K, small: false, img: black, crop: 0, title: '', name: 40, words: 100, soon: { y: 100, h: 50 }, big: true, tags: false, slim: false, moving: () => false });
  if (!g) throw new Error('no card light');
  const shot = kind => { const c = document.createElement('canvas'); if (!g.draw(c, kind, { r: 0, rx: 0, ry: 0, x: 0, y: 0, s: 1, unit: U, plate: 0, face: 1, seed: 0 })) throw new Error('draw failed'); return c; };
  const shrink = (c, w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; const p = o.getContext('2d'); p.imageSmoothingQuality = 'high'; p.drawImage(c, 0, 0, w, h); return o; };
  const url = (c, type, q) => new Promise(ok => c.toBlob(bl => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(bl); }, type, q));
  const out = {}, gold = shot('gold');
  for (const [name, w, q] of [['foil', 1792, .86], ['foil-s', 1120, .86]]) out[name + '.webp'] = await url(shrink(gold, w, Math.round(w * PLATE.h / PLATE.w)), 'image/webp', q);
  out['foil.png'] = await url(shrink(gold, 1792, Math.round(1792 * PLATE.h / PLATE.w)), 'image/png');
  // the lights on black become a see-through picture: as much cover as the brightest channel, the colour brought back up to full
  const gw = 512, gh = Math.round(gw * PLATE.h / PLATE.w), gl = shrink(shot('coat'), gw, gh), pen = gl.getContext('2d'), im = pen.getImageData(0, 0, gw, gh), d = im.data;
  // the dim room would lie over the whole picture as a grey veil: only what is brighter than the room counts as a light
  const hist = new Array(256).fill(0); for (let i = 0; i < d.length; i += 4) hist[Math.max(d[i], d[i + 1], d[i + 2])]++;
  let half = d.length / 8, floor = 0; while ((half -= hist[floor]) > 0) floor++; floor += 10;
  let top = 0;
  for (let i = 0; i < d.length; i += 4) { const m = Math.max(d[i], d[i + 1], d[i + 2]), a = Math.round(Math.max(0, m - floor) * 255 / (255 - floor)); top = Math.max(top, m); if (a > 0) { d[i] = d[i] * 255 / m; d[i + 1] = d[i + 1] * 255 / m; d[i + 2] = d[i + 2] * 255 / m; d[i + 3] = a; } else d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; }
  console.log('room level', floor - 10, 'cut at', floor);
  const clear = document.createElement('canvas'); clear.width = gw; clear.height = gh; clear.getContext('2d').putImageData(im, 0, 0);
  out['glare.webp'] = await url(clear, 'image/webp', .7); out['glare-black.png'] = await url(gl, 'image/png');
  // brush.webp: the fine brushing of the foil, which belongs to the card and so stays put on it. A tile of faint light and
  // dark hairlines, see-through, that repeats without a seam
  const T = 160, br = document.createElement('canvas'); br.width = br.height = T; const bp = br.getContext('2d'); let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let n = 0; n < 520; n++) { const y = Math.floor(rnd() * T), x = rnd() * T, len = 16 + rnd() * 90, lite = rnd() < .5; bp.fillStyle = `rgba(${lite ? '255,246,214' : '96,44,0'},${(.012 + rnd() * .028).toFixed(3)})`; for (const dx of [0, -T]) bp.fillRect(x + dx, y, len, 1); }
  out['brush.webp'] = await url(br, 'image/webp', .7); out['brush.png'] = await url(br, 'image/png');
  g.free(); return { out, top, cw, ch };
}, { PLATE, U, K });
fs.mkdirSync(outDir, { recursive: true });
for (const [name, data] of Object.entries(made.out)) { const buf = Buffer.from(data.split(',')[1], 'base64'); fs.writeFileSync(path.join(outDir, name), buf); console.log(name, buf.length, 'bytes'); }
console.log('sheet', made.cw, 'x', made.ch, 'brightest glare', made.top);
await b.close();
