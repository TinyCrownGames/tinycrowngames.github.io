import re,hashlib,base64,sys,subprocess
for p in ['assets/home.js','index.html']:
    b=open(p,'rb').read(); print(p,'CRLF',b.count(b'\r\n'),'bareLF',b.count(b'\n')-b.count(b'\r\n'),'dashes',sum(b.count(c.encode()) for c in '\u2013\u2014'))
def inline(b): return [m.group(2) for m in re.finditer(rb'<script([^>]*)>(.*?)</script>',b,re.S) if b'src=' not in m.group(1) and b'ld+json' not in m.group(1)]
b=open('index.html','rb').read(); old=subprocess.check_output(['git','show','HEAD:index.html'])
s=inline(b); print('inline scripts',len(s),'unchanged vs HEAD (ignoring eol)',[x.replace(b'\r\n',b'\n') for x in s]==[x.replace(b'\r\n',b'\n') for x in inline(old)])
for x in s:
    for label,v in (('as on disk',x),('LF as parsed/served',x.replace(b'\r\n',b'\n'))):
        h='sha256-'+base64.b64encode(hashlib.sha256(v).digest()).decode(); print(label,h,'in CSP',h.encode() in re.search(rb'Content-Security-Policy[^>]*>',b).group(0))
