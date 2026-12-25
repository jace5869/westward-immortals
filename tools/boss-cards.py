# packs shots/card_<arena>.png into src/cards.js. Run from the repo folder after tools/boss-cards.js
import base64, io
from PIL import Image
M='terrace flame palace bamboo court desert snow webs market hell'.split(); out=[]
for m in M:
    b=io.BytesIO(); Image.open(f'shots/card_{m}.png').convert('RGB').resize((400,206),Image.LANCZOS).save(b,'JPEG',quality=76,optimize=True,progressive=True); out.append(f"  {m}: '{base64.b64encode(b.getvalue()).decode()}',")
open('src/cards.js','w').write("/* The arena picker's pictures: each arena with its boss. Made by tools/boss-cards.js and tools/boss-cards.py */\nconst CARDS = {\n"+'\n'.join(out)+'\n};\n')
