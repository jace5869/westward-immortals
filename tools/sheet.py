# python3 tools/sheet.py out.jpg cols width file...   : several pictures on one page
import sys
from PIL import Image
o, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = [Image.open(f).convert('RGB') for f in sys.argv[4:]]; L = [i.resize((w, round(w * i.height / i.width))) for i in L]; h = max(i.height for i in L); r = -(-len(L) // c); S = Image.new('RGB', (c * w, r * h))
for k, i in enumerate(L): S.paste(i, (k % c * w, k // c * h))
S.save(o, quality=90)
