# puts the drawn head (tools/app-icon.js) on a gold sun over temple red and writes the Android icon layers: python3 tools/app-icon.py /tmp/icon.png
import sys, math, os; from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../android/app/src/main/res/mipmap-xxxhdpi'); os.makedirs(R, exist_ok=True); S = 1296 # three times 432, scaled down at the end
bg = Image.new('RGB', (S, S), '#8f1c14'); d = ImageDraw.Draw(bg); c = S / 2
for i in range(24): a = i / 24 * math.tau; d.polygon([(c, c), (c + math.cos(a - .065) * S, c + math.sin(a - .065) * S), (c + math.cos(a + .065) * S, c + math.sin(a + .065) * S)], fill='#b03018')
glow = Image.new('L', (S, S), 0); ImageDraw.Draw(glow).ellipse([c - 400, c - 400, c + 400, c + 400], fill=170); bg.paste(Image.new('RGB', (S, S), '#ff9a2a'), (0, 0), glow.filter(ImageFilter.GaussianBlur(70)))
r = 345; d = ImageDraw.Draw(bg); d.ellipse([c - r, c - r, c + r, c + r], fill='#ffc64a'); d.ellipse([c - r + 26, c - r + 26, c + r - 26, c + r - 26], fill='#ffdc80')
h = Image.open(sys.argv[1]).convert('RGBA'); k = int(S * .80); h = h.resize((k, k), Image.LANCZOS); fg = Image.new('RGBA', (S, S), (0, 0, 0, 0)); at = ((S - k) // 2, int(S * .115))
sh = Image.new('RGBA', (S, S), (0, 0, 0, 0)); sh.paste((60, 8, 4, 170), (at[0] + 8, at[1] + 18), h.split()[3]); fg = Image.alpha_composite(fg, sh.filter(ImageFilter.GaussianBlur(14))); top = Image.new('RGBA', (S, S), (0, 0, 0, 0)); top.paste(h, at); fg = Image.alpha_composite(fg, top)
bg.resize((432, 432), Image.LANCZOS).save(R + '/ic_back.png'); fg.resize((432, 432), Image.LANCZOS).save(R + '/ic_fore.png')
full = Image.alpha_composite(bg.convert('RGBA'), fg); m = Image.new('L', (S, S), 0); q = S / 6; ImageDraw.Draw(m).ellipse([q, q, S - q, S - q], fill=255); out = Image.new('RGBA', (S, S), (0, 0, 0, 0)); out.paste(full, (0, 0), m); out.crop((int(q), int(q), int(S - q), int(S - q))).resize((512, 512), Image.LANCZOS).save('/tmp/icon-round.png')
