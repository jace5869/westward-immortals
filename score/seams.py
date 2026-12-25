# Is every loop smooth? Compares the second before the loop's end and the second after its start with ordinary bars of the piece, and looks for holes.
import sys,json,glob,os,numpy as np,soundfile as sf
from band import HERE,SR
db=lambda v:20*np.log10(np.sqrt((v**2).mean())+1e-9)
for f in sorted(glob.glob(HERE+'out/a_*.json')):
    I=json.load(open(f)); y,_=sf.read(f[:-5]+'.mp3',always_2d=True); a,b=int(I['a']*SR),int(min(I['b'],len(y)/SR-.01)*SR); w=int(.05*SR); m=y.mean(1)
    seam=np.concatenate([y[b-SR:b],y[a:a+SR]]); jump=np.abs(y[b-1]-y[a]).max(); step=np.abs(np.diff(y[a:b],axis=0)).max(); L=[db(seam[i:i+w]) for i in range(0,len(seam)-w,w)]
    whole=[db(m[i:i+w]) for i in range(a,b-w,w)]; holes=[(round((a+i*w)/SR,1)) for i in range(len(whole)) if whole[i]<-42]; loud=db(m[a:b])
    print(f"{I['id']:10s} {len(y)/SR:5.1f}s loop {I['a']:.2f}-{I['b']:.2f} jump {jump:.3f} (biggest inside {step:.3f}) quietest at seam {min(L):.0f} dB, holes {holes[:6]}, level {loud:.1f}, peak {np.abs(y).max():.2f}")
