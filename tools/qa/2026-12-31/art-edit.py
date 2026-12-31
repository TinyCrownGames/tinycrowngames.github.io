import os
os.chdir(r'SCRATCH\gp')
def sub(p,old,new,count=1):
    b=open(p,'rb').read(); o=old.encode(); assert b.count(o)==count,(p,old,b.count(o)); open(p,'wb').write(b.replace(o,new.encode()))
OLD='content="Pocket Flippers, a Tiny Crown game: pinball for Android, coming to Google Play"'
NEW='content="The Pocket Flippers lettering with its crown on a red patterned field, beside a round blue drum holding a dragon, an orange ball and two flippers"'
for p in ['index','join','privacy']: sub(f'games/ball-drop/{p}.html',OLD,NEW,2)
alt='A pinball drum in play: the orange ball with its trail bursting a target, one flipper raised, stars and heraldic targets, a bell above the open exit'
a1='Level 13 in play: an orange ball with its trail on a blue drum, round shield targets, a star, two flippers and the open exit at the top'
sub('assets/home.js',f"{{ src: 'games/ball-drop/img/shot-1.webp', world: 'The Keep, level 13', alt: '{a1}' }}",f"{{ src: 'games/ball-drop/img/card.webp', world: 'The Keep', alt: '{alt}' }}")
sub('assets/home.js','crop: .09,','crop: .125,')
sub('assets/home.js',"{ shot: 0, at: '27.8% 35.1%' }","{ shot: 0, at: '45.1% 71.6%' }")
sub('index.html',f'src="games/ball-drop/img/shot-1.webp" width="720" height="1280" alt="{a1}"',f'src="games/ball-drop/img/card.webp" width="720" height="1280" alt="{alt}"')
p='games/ball-drop/index.html'
b=open(p,'rb').read(); s=b.index(b'<div class="shots"'); e=b.index(b'</div>',s)
lines=b[s:e].split(b'\r\n'); imgs={l.split(b'src="img/')[1].split(b'.')[0].decode():l for l in lines if b'<img' in l}
def mk(n,alt): return f'  <img src="img/{n}.webp" width="720" height="1280" alt="{alt}" loading="lazy">'.encode()
row=[imgs['shot-1'],
 mk('shot-dragon','The level 25 boss close up: a yellow horned dragon head with red brows and white teeth, wearing a crown, on a blue field'),
 imgs['shot-3'],
 mk('shot-toad','The level 50 boss, the Toad King: a crowned green toad half ringed by a blue and gold shield, with the orange ball and its trail passing below'),
 mk('shot-win','Level 13 won: three gold stars, the score, the coins earned, an optional button to watch an ad for more coins, and Next, Retry and Home buttons'),
 mk('shot-shop','One ball from the market: Glazed, a pink iced donut, with Goal and Try buttons and its price in coins')]
open(p,'wb').write(b[:s]+b'\r\n'.join([lines[0]]+row)+b'\r\n'+b[e:])
