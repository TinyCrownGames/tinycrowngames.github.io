# side by side crops of two sets of pictures: python side.py <shots> <name> <x> <y> <w> <h> [zoom]
import sys
from PIL import Image
d, name, x, y, w, h = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7]); z = float(sys.argv[7]) if len(sys.argv) > 7 else 1
a = Image.open(f'{d}/old-{name}.png').crop((x, y, x + w, y + h)); b = Image.open(f'{d}/foil-{name}.png').crop((x, y, x + w, y + h))
o = Image.new('RGB', (w * 2 + 8, h), (255, 0, 255)); o.paste(a, (0, 0)); o.paste(b, (w + 8, 0))
if z != 1: o = o.resize((int(o.width * z), int(o.height * z)), Image.LANCZOS)
o.save(f'{d}/cmp-{name}.png'); print('saved', o.size)
