from PIL import Image
import os
src=r'C:\Dev\play-out\website-pictures'
dst=r'SCRATCH\gp\games\ball-drop\img'
im=Image.open(os.path.join(src,'preview-1200x630.png')).convert('RGB'); assert im.size==(1200,630)
im.save(os.path.join(dst,'share.jpg'),'JPEG',quality=88,progressive=True,optimize=True)
for s,d in [('home-card','card'),('close-dragon','shot-dragon'),('close-toad-king','shot-toad'),('close-win','shot-win'),('close-shop-item','shot-shop')]:
    Image.open(os.path.join(src,s+'.png')).convert('RGB').resize((720,1280),Image.LANCZOS).save(os.path.join(dst,d+'.webp'),'WEBP',quality=82,method=6)
for f in ['share.jpg','card.webp','shot-dragon.webp','shot-toad.webp','shot-win.webp','shot-shop.webp']:
    p=os.path.join(dst,f); i=Image.open(p); print(f,i.format,i.size,os.path.getsize(p),round(os.path.getsize(p)/1024,1),'KB','progressive' if i.info.get('progressive') else '')
