import re,hashlib,base64,subprocess,os
from html.parser import HTMLParser
os.chdir(r'SCRATCH\gp')
for p in ['assets/home.js','index.html','games/ball-drop/index.html','games/ball-drop/join.html','games/ball-drop/privacy.html']:
    b=open(p,'rb').read(); print(p,len(b),'bytes CRLF',b.count(b'\r\n'),'bareLF',b.count(b'\n')-b.count(b'\r\n'),'BOM',b.startswith(b'\xef\xbb\xbf'),'dashes',sum(b.count(c.encode()) for c in '\u2013\u2014'))
VOID=set('area base br col embed hr img input link meta source track wbr'.split())
class P(HTMLParser):
    def __init__(s): super().__init__(); s.st=[]; s.err=[]; s.n=0
    def handle_starttag(s,t,a):
        if t not in VOID: s.st.append(t); s.n+=1
    def handle_startendtag(s,t,a): pass
    def handle_endtag(s,t):
        if s.st and s.st[-1]==t: s.st.pop()
        else: s.err.append((t,s.getpos()))
h=P(); h.feed(open('games/ball-drop/index.html',encoding='utf-8').read()); print('tag balance game page: opened',h.n,'unclosed',h.st,'mismatched',h.err)
b=open('index.html','rb').read(); old=subprocess.check_output(['git','show','HEAD:index.html'])
def inline(b): return [m.group(2) for m in re.finditer(rb'<script([^>]*)>(.*?)</script>',b,re.S) if b'src=' not in m.group(1) and b'ld+json' not in m.group(1)]
print('inline scripts',len(inline(b)),'byte-identical to HEAD (eol-normalised)',[x.replace(b'\r\n',b'\n') for x in inline(b)]==[x.replace(b'\r\n',b'\n') for x in inline(old)])
for x in inline(b):
    h='sha256-'+base64.b64encode(hashlib.sha256(x.replace(b'\r\n',b'\n')).digest()).decode()
    print(h,'contains newline',b'\n' in x,'in CSP meta',h.encode() in re.search(rb'Content-Security-Policy[^>]*>',b).group(0))
