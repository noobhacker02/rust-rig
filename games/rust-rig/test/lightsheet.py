# old next to new with the numbers of test/lightview.cjs: python3 test/lightsheet.py [old] [new]   -> test/out/light-<old>-<new>.jpg
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', '')
a, b = (sys.argv[1:] + ['old', 'new'])[:2] if len(sys.argv) > 2 else ('old', 'new')
A, B = (json.load(open(f'{D}light-{t}-numbers.json')) for t in (a, b))
N = [n for n in ['forest-dark', 'forest-torch', 'infected-torch', 'forest-cab', 'city-4', 'city-cab', 'desert-cab', 'raider-25m', 'snow-cab', 'menu', 'house-out', 'house-in'] if n in A and n in B]
W, H, T = 480, 270, 24
P = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F = ImageFont.truetype(P, 13) if os.path.exists(P) else ImageFont.load_default()
rows = (len(N) + 1) // 2
im = Image.new('RGB', (4 * W + 24, rows * (H + T + 6)), (52, 52, 56))
d = ImageDraw.Draw(im)
for i, n in enumerate(N):
    x, y = (i % 2) * (2 * W + 16), (i // 2) * (H + T + 6)
    for k, (t, q) in enumerate(((a, A[n]), (b, B[n]))):
        im.paste(Image.open(f'{D}light-{t}-{n}.jpg').convert('RGB').resize((W, H), Image.LANCZOS), (x + k * (W + 4), y + T))
        f = q.get('figure')
        s = f"{t.upper()} {n}   lit {q['lit']:.0f} / unlit {q['dark']:.0f} = {q['times']:.1f}x"
        if isinstance(f, dict): s += f"   figure {f['him']:.0f} / {f['behind']:.0f}"
        d.text((x + k * (W + 4) + 4, y + 5), s, font=F, fill=(255, 205, 110) if k else (215, 215, 220))
im.save(f'{D}light-{a}-{b}.jpg', quality=91)
print(f'{D}light-{a}-{b}.jpg', im.size)
