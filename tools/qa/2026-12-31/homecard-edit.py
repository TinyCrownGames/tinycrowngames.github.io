import sys
root=sys.argv[1]
caps=[('The Keep, level 13','Level 13 in play: an orange ball with its trail on a blue drum, round shield targets, a star, two flippers and the open exit at the top'),
('The Dragon, level 25','Boss fight on level 25: a crowned dragon in the middle of the drum, its health bar above, a locked exit, targets and the orange ball'),
('The Crossing, level 33','Level 33 in The Crossing: a turned cream drum on a green background with two spiral portals, stars, targets and the ball with a sparkle trail'),
('Level won','Level 13 won: three stars, the score, the coins earned, an optional button to watch an ad for more coins, and Next, Retry and Home buttons'),
('The level map','The level map of The Crossing, levels 26 to 50 with their stars, and the Dawnpeak banner below'),
('The market','The market on the Balls tab: ball looks with their coin prices')]
p=root+'/assets/home.js'; b=open(p,'rb').read()
a=b.index(b'  shots: ['); z=b.index(b'  ],\r\n  crop:',a)
lines=['  shots: [ // real screenshots; first one = the picture on the card. To swap, overwrite the file or reorder']
lines+=[f"    {{ src: 'games/ball-drop/img/shot-{i}.webp', world: '{w}', alt: '{al}' }}"+(',' if i<6 else '') for i,(w,al) in enumerate(caps,1)]
b=b[:a]+('\r\n'.join(lines)+'\r\n').encode()+b[z:]
old=b"    { shot: 0, at: '28% 36.5%' }, { shot: 0, at: '50% 25.1%' }, { shot: 0, at: '23.6% 23.8%' }"
assert b.count(old)==1
b=b.replace(old,b"    { shot: 0, at: '27.8% 35.1%' }, { shot: 1, at: '50% 37.3%' }, { shot: 2, at: '84.1% 30.5%' }")
open(p,'wb').write(b)
p=root+'/index.html'; b=open(p,'rb').read()
a=b.index(b'<img src="games/ball-drop/img/art.webp"'); z=b.index(b'>',a)+1
b=b[:a]+f'<img src="games/ball-drop/img/shot-1.webp" width="720" height="1280" alt="{caps[0][1]}">'.encode()+b[z:]
open(p,'wb').write(b)
