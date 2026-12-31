import re, os
p = 'games/ball-drop/join.html'
d = open(p, 'rb').read(); t = d.decode('utf-8')
nc = re.sub(r'<!--.*?-->', '', t, flags=re.S)
for tag in 'p li ol ul h1 h2 a main header footer nav span b strong div'.split():
    o = len(re.findall(r'<%s(?=[\s>])' % tag, nc)); c = nc.count('</%s>' % tag)
    print(tag, o, c, '' if o == c else 'MISMATCH')
print('crlf', d.count(b'\r\n'), 'bare lf', d.count(b'\n') - d.count(b'\r\n'), 'bom', d[:3] == b'\xef\xbb\xbf', 'em', t.count('\u2014'), 'en', t.count('\u2013'), 'at-signs', t.count('@'))
print('inline script', len(re.findall(r'<script(?![^>]*src=)', t)), 'style tag', t.count('<style'), 'style attr', len(re.findall(r'\sstyle=', t)))
seen = []
for u in re.findall(r'(?:href|src)="([^"]*)"', nc):
    if re.match(r'https?:|#|mailto:', u) or u in seen: continue
    seen.append(u)
    path, _, frag = u.partition('#')
    f = os.path.normpath(os.path.join(os.path.dirname(p), path))
    if os.path.isdir(f): f = os.path.join(f, 'index.html')
    ok = os.path.isfile(f)
    if ok and frag: ok = 'id="%s"' % frag in open(f, encoding='utf-8').read()
    print(u, '->', f.replace('\\', '/'), ok)
print('external', sorted(set(u for u in re.findall(r'(?:href|src)="(https?:[^"]*)"', nc))))
