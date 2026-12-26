// usage: node linkcheck.mjs <siteRootDir>
import fs from 'node:fs';
import path from 'node:path';
const rootArg = process.argv[2];
if (!rootArg || !fs.existsSync(rootArg)) { console.error('usage: node linkcheck.mjs <siteRootDir>'); process.exit(2); }
const root = path.resolve(rootArg);
const HOST = 'tinycrowngames.github.io';
const all = fs.readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(d => d.isFile()).map(d => path.relative(root, path.join(d.parentPath, d.name)))
  .filter(f => !f.split(path.sep).includes('.git') && !f.split(path.sep).includes('node_modules')).sort();
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const broken = [], flags = [], external = new Map();
let checked = 0;
const blank = s => s.replace(/[^\n]/g, ' ');
const lineOf = (s, i) => s.slice(0, i).split('\n').length;
const isFile = p => fs.existsSync(p) && fs.statSync(p).isFile();
const ids = new Map();
function idsOf(file) {
  if (!ids.has(file)) ids.set(file, new Set([...read(file).replace(/<!--[\s\S]*?-->/g, '').matchAll(/\s(?:id|name)\s*=\s*["']([^"']+)["']/g)].map(m => m[1])));
  return ids.get(file);
}
function check(from, line, ref) {
  ref = ref.trim().replace(/&amp;/g, '&');
  const where = `${from}:${line}`;
  if (!ref) { broken.push(`${where} empty reference`); return; }
  let u;
  const fromUrl = `https://${HOST}/` + from.split(path.sep).join('/');
  try { u = new URL(ref, fromUrl); } catch { broken.push(`${where} unparsable "${ref}"`); return; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return; // mailto:, data:, tel:
  if (u.host !== HOST) { (external.get(u.href) ?? external.set(u.href, []).get(u.href)).push(where); return; }
  checked++;
  let rel = decodeURIComponent(u.pathname).replace(/^\//, '');
  let target = path.join(root, rel);
  if (rel === '' || rel.endsWith('/')) target = path.join(target, 'index.html');
  else if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  if (!isFile(target)) { broken.push(`${where} "${ref}" -> missing ${path.relative(root, target)}`); return; }
  if (u.hash.length > 1 && target.endsWith('.html')) {
    const id = decodeURIComponent(u.hash.slice(1));
    if (!idsOf(path.relative(root, target)).has(id)) broken.push(`${where} "${ref}" -> no id "${id}" in ${path.relative(root, target)}`);
  }
}
const cssRefs = (file, text, offsetLine = 0) => {
  for (const m of text.matchAll(/url\(\s*(["']?)([^"')]+)\1\s*\)|@import\s+(["'])([^"']+)\3/g)) {
    const ref = m[2] ?? m[4], line = lineOf(text, m.index) + offsetLine;
    if (/^(https?:)?\/\//i.test(ref) && !ref.includes(HOST)) flags.push(`${file}:${line} CSS resource from another host: ${ref}`);
    check(file, line, ref);
  }
};
for (const f of all) {
  const ext = path.extname(f).toLowerCase();
  if (path.basename(f).toLowerCase() === 'app-ads.txt') flags.push(`${f} app-ads.txt must not exist`);
  if (['.html', '.css', '.js', '.xml', '.txt', '.svg'].includes(ext) && !/OFL/.test(f)) {
    const t = read(f).replace(/<!--[\s\S]*?-->/g, blank).replace(/\sxmlns(:\w+)?\s*=\s*(["'])[^"']*\2/g, blank);
    for (const m of t.matchAll(/http:\/\/[^\s"'<>)]*/g)) flags.push(`${f}:${lineOf(t, m.index)} insecure reference ${m[0]}`);
  }
  if (ext === '.css') cssRefs(f, read(f).replace(/\/\*[\s\S]*?\*\//g, blank));
  if (ext === '.html') {
    const t = read(f).replace(/<!--[\s\S]*?-->/g, blank);
    for (const m of t.matchAll(/[\u2013\u2014]|&mdash;|&ndash;|&#821[12];|&#x201[34];/gi))
      flags.push(`${f}:${lineOf(t, m.index)} dash (${m[0].startsWith('&') ? m[0] : 'U+' + m[0].charCodeAt(0).toString(16)}) in "${t.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' ')}"`);
    for (const s of t.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) cssRefs(f, s[1], lineOf(t, s.index) - 1);
    const markup = t.replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (m, a, _n, body, z) => a + blank(body) + z);
    for (const tag of markup.matchAll(/<([a-zA-Z][\w-]*)((?:\s+[^\s"'=<>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/g)) {
      const name = tag[1].toLowerCase(), line = lineOf(markup, tag.index), a = {};
      for (const m of tag[2].matchAll(/([^\s"'=<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) a[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
      for (const k of ['href', 'src', 'poster', 'action']) if (k in a) check(f, line, a[k]);
      if (a.srcset) for (const e of a.srcset.split(',')) { const r = e.trim().split(/\s+/)[0]; if (r) check(f, line, r); }
      if (a.style) cssRefs(f, a.style, line - 1);
      if (name === 'meta' && /^(og:image|og:url|twitter:image)$/.test(a.property || a.name || '')) check(f, line, a.content || '');
      const res = name === 'script' ? a.src : (name === 'link' && !/^(canonical|alternate)$/i.test(a.rel || '')) ? a.href : undefined;
      if (res && /^(https?:)?\/\//i.test(res) && new URL(res, `https://${HOST}/`).host !== HOST) flags.push(`${f}:${line} <${name}> loads from another host: ${res}`);
    }
  }
  if (f === 'sitemap.xml') { const t = read(f); for (const m of t.matchAll(/<loc>([^<]*)<\/loc>/g)) check(f, lineOf(t, m.index), m[1]); }
  if (f === 'robots.txt') { const t = read(f); for (const m of t.matchAll(/^Sitemap:\s*(\S+)/gim)) check(f, lineOf(t, m.index), m[1]); }
}
console.log(`Scanned ${all.length} files (${all.filter(f => f.endsWith('.html')).length} html)`);
console.log(`\nExternal links (not fetched): ${external.size}`); for (const [u, w] of external) console.log(`  ${u}  (${w.join(', ')})`);
console.log(`\nBroken references: ${broken.length}`); broken.forEach(x => console.log('  ' + x));
console.log(`\nFlags: ${flags.length}`); flags.forEach(x => console.log('  ' + x));
console.log(`\nTotals: ${checked} local references checked, ${broken.length} broken, ${flags.length} flags, ${external.size} external`);
process.exit(broken.length || flags.length ? 1 : 0);
