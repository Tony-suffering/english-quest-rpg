# 場所の絵に 24x36 のマス目と番号を重ねた絵を作る(マスを書くときに見る)。rows を渡すと 歩けるマスを色で塗る。
#   python scripts/duel-map-grid.py public/duel/map/507-a.webp out.jpg [rows.txt]
import sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
rows = open(sys.argv[3], encoding='utf-8').read().split() if len(sys.argv) > 3 else None
W, H, T = 24, 36, 40
im = Image.open(src).convert('RGB').resize((W * T, H * T))
ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
d = ImageDraw.Draw(ov)
COL = {'.': (255, 230, 80, 90), 'g': (60, 220, 80, 110), 's': (80, 160, 255, 110), 'r': (200, 120, 255, 110)}
if rows:
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in COL:
                d.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill=COL[c])
for x in range(W + 1):
    d.line([x * T, 0, x * T, H * T], fill=(255, 255, 255, 110), width=1)
for y in range(H + 1):
    d.line([0, y * T, W * T, y * T], fill=(255, 255, 255, 110), width=1)
for y in range(H):
    for x in range(W):
        if x % 2 == 0 and y % 2 == 0:
            d.text((x * T + 2, y * T + 1), f'{x},{y}', fill=(255, 255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0, 255))
Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB').save(out, quality=80)
