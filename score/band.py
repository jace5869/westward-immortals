# A small orchestra: sampled players (MuseScore_General, MIT; VSCO-2-CE and VCSL, CC0) plus a few synths, mixed offline.
import numpy as np, soundfile as sf, glob, re, os, pickle, subprocess
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from tinysoundfont import Synth
SR=44100; TAU=2*np.pi; HERE=os.path.dirname(os.path.abspath(__file__))+'/'; os.makedirs(HERE+'out',exist_ok=True)
SEM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n): m=re.match(r'([A-G])(#?)(-?\d)$',n); return SEM[m[1]]+(1 if m[2] else 0)+12*(int(m[3])+1)
hz=lambda m:440*2**((m-69)/12)
def f0(x,exp):
    a=int(.12*SR); x=x[a:a+int(.5*SR)]; x=x-x.mean(); n=len(x); X=np.fft.rfft(x*np.hanning(n),4*n); ac=np.fft.irfft(np.abs(X)**2)[:n//2]; L=SR/exp; lo,hi=max(2,int(L*.955)),int(L*1.047)+2; k=lo+int(np.argmax(ac[lo:hi])); y0,y1,y2=ac[k-1],ac[k],ac[k+1]; d=(y0-y2)/(2*(y0-2*y1+y2)+1e-12); return SR/(k+np.clip(d,-1,1))
class Samples:
    def __init__(s,pat,rx,octv=0,drop=.05):
        s.m={}
        for f in sorted(glob.glob(HERE+pat)):
            q=re.search(rx,os.path.basename(f)); 
            if not q: continue
            d,sr=sf.read(f,always_2d=True,dtype='float32'); assert sr==SR; x=d.mean(1) if d.shape[1]>1 else d[:,0]; e=np.abs(x); on=int(np.argmax(e>drop*e.max())); x=x[max(0,on-60):]; k=midi(q[1])+12*octv; r=f0(x,hz(k)); s.m.setdefault(k,[]).append((x/np.sqrt((x[:SR//2]**2).mean()+1e-9)*.1,r))
        s.keys=np.array(sorted(s.m)); s.rr=0
    def pick(s,k,bias=0): q=s.keys[np.argmin(np.abs(s.keys-k-bias))]; s.rr+=1; L=s.m[q]; return L[s.rr%len(L)]
def cache(name,fn):
    p=HERE+'out/'+name+'.pkl'
    if os.path.exists(p): return pickle.load(open(p,'rb'))
    v=fn(); pickle.dump(v,open(p,'wb')); return v
ZI=cache('zither',lambda:Samples('VCSL/Chordophones/Zithers/Dan Tranh/Normal/*_ff_1.wav',r'^([A-G]#?\d)_',1))
ZS=cache('zsoft',lambda:Samples('VCSL/Chordophones/Zithers/Dan Tranh/Normal/*_f_1.wav',r'^([A-G]#?\d)_',1))
VN=cache('violin',lambda:Samples('VSCO-2-CE/Strings/Solo Violin/Arco Vib/*_f.wav',r'_([A-G]#?\d)_f'))
SV=cache('svln',lambda:Samples('VSCO-2-CE/Strings/Violin Section/Spic/*_v2_*.wav',r'_([A-G]#?\d)_',1))
SA=cache('svla',lambda:Samples('VSCO-2-CE/Strings/Viola Section/spic/*_v2_*.wav',r'_([A-G]#?\d)_',1))
SC=cache('scel1',lambda:Samples('VSCO-2-CE/Strings/Cello Section/spic/*_v2_*.wav',r'_([A-G]#?\d)_',1))
def one(p):
    g=glob.glob(HERE+glob.escape(p) if '*' not in p else HERE+p); d,sr=sf.read(g[0],always_2d=True,dtype='float32'); d=np.repeat(d,2,1) if d.shape[1]==1 else d; e=np.abs(d).max(1); return d/e.max()
P1='VCSL/Idiophones/Struck Idiophones/'; P2='VCSL/Membranophones/Struck Membranophones/'
def trim(d,th=.05): e=np.abs(d).max(1); return d[max(0,int(np.argmax(e>th*e.max()))-40):]
HIT={'gong':trim(one(P1+'Gong 1/gong_fff.wav')),'gong2':trim(one(P1+'Gong 2/hit_full2_loudest_ST.mp3')),'crash':trim(one(P1+'Clash Cymbals 1/cymbal_crash1_ff3.wav')),'crash2':trim(one(P1+'Clash Cymbals 1/cymbal_crash1_ff2.wav')),'sus':trim(one(P1+'Suspended Cymbal 1/susCymb1_hit_fff1.wav')),'bd':trim(one(P2+'Bass Drum 2/bassdrum_hit_ff.wav')),'bd2':trim(one(P2+'Bass Drum 2/bassdrum_hit_f.wav'))}
CRESC={k:one(P1+f'Suspended Cymbal 1/susCymb1_cresc_{k}s.wav') for k in ('1.5','2','4','7.5')}
_ty=(np.arange(int(1.2*SR))/SR)
def luo(big): # opera gongs: the small one bends up, the big one sinks
    f,T=(196,1.6) if big else (540,.55); x=np.arange(int(T*SR))/SR; b=1+(-.1 if big else .15)*x/T/2; y=sum(a*np.sin(TAU*f*r*x*b+r) for r,a in ((1,1),(1.51,.6),(2.32,.45),(3.1,.3),(4.27,.2),(5.6,.12))); rng=np.random.default_rng(3); y=y*np.exp(-x*(3.2 if big else 10))+rng.normal(0,.35,len(x))*np.exp(-x*(9 if big else 40)); y*=np.minimum(1,(T-x)*60); return np.repeat((y/np.abs(y).max())[:,None],2,1).astype('f4')
HIT['luo']=luo(0); HIT['luoB']=luo(1)
def eq(x,kind,f,g=0,q=1): # RBJ filters
    A=10**(g/40); w=TAU*f/SR; al=np.sin(w)/(2*q); c=np.cos(w)
    if kind=='peak': b,a=[1+al*A,-2*c,1-al*A],[1+al/A,-2*c,1-al/A]
    elif kind=='hp': b,a=[(1+c)/2,-(1+c),(1+c)/2],[1+al,-2*c,1-al]
    elif kind=='lp': b,a=[(1-c)/2,1-c,(1-c)/2],[1+al,-2*c,1-al]
    else:
        s=2*np.sqrt(A)*al
        if kind=='hs': b,a=[A*((A+1)+(A-1)*c+s),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-s)],[(A+1)-(A-1)*c+s,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-s]
        else: b,a=[A*((A+1)-(A-1)*c+s),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-s)],[(A+1)+(A-1)*c+s,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-s]
    return lfilter(np.array(b)/a[0],np.array(a)/a[0],x,axis=0).astype('f4')
def hall(rt=2.3,seed=5,pre=.022):
    rng=np.random.default_rng(seed); n=int((rt*1.15+pre)*SR); t=np.arange(n)/SR; out=np.zeros((n,2),'f4')
    for k in range(2):
        w=rng.normal(0,1,n); y=np.zeros(n)
        for lo,hi,r in ((60,250,1.15),(250,1000,1.0),(1000,3500,.8),(3500,9000,.5)): y+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),w)*np.exp(-6.9*t/(rt*r))
        y*=np.minimum(1,t/.03+.25); y=np.concatenate([np.zeros(int(pre*SR)),y])[:n]
        for d,a in ((.013,.8),(.019,-.6),(.027,.55),(.036,-.45),(.047,.4)): y[int((d+k*.0023)*SR)]+=a*8
        out[:,k]=y
    return out/np.sqrt((out**2).sum(0).mean())
# name: (bank, preset, gain dB, pan, send, eq list)
GM={ 'vln1':(20,48,0,-.45,.30,[('hs',7000,2)]),'vln2':(25,48,-1,-.2,.30,[]),'vla':(30,48,-1,.25,.3,[]),'vcl':(40,48,0,.4,.28,[]),'cb':(50,48,0,.3,.22,[]),'trem':(0,44,0,0,.35,[]),'pizz':(0,45,0,.1,.3,[]),'slow':(0,49,-1,0,.35,[]),
 'horn':(0,60,2,-.3,.4,[('peak',400,-1.5)]),'tpt':(0,56,-1,.25,.3,[]),'tbn':(0,57,0,.35,.3,[]),'tuba':(0,58,0,.2,.25,[]),'brass':(0,61,-1,.1,.3,[]),
 'choir':(0,52,2,0,.45,[('hp',160,0)]),'ooh':(0,53,1,0,.45,[]),'timp':(0,47,1,-.1,.3,[]),'taiko':(0,116,2,0,.3,[]),'tom':(0,117,0,0,.2,[]),
 'dizi':(0,73,0,.15,.38,[('hs',5000,3)]),'shak':(0,77,-3,.15,.4,[]),'suona':(0,111,-1,.1,.25,[('peak',1200,2),('hp',300,0)]),'pipa':(0,106,0,.4,.22,[('hs',5000,3)]),'yang':(0,15,-1,-.4,.28,[]),'koto':(0,107,-1,-.35,.28,[]),'harp':(0,46,1,-.5,.38,[]),'piano':(0,0,-2,.1,.3,[]),'cel':(0,8,0,.4,.4,[]),
 'muyu':(1,115,0,-.35,.2,[]),'wood':(0,115,-2,.4,.2,[]),'kit':(128,48,0,0,.25,[]),
 'disco':(128,16,1,0,.07,[]),'bass':(0,33,2,0,.02,[('peak',90,2)]),'slap':(0,36,-3,0,.02,[]),'funk':(8,28,-3,.55,.08,[('hp',300,0)]),'clav':(0,7,-6,-.55,.08,[]),'lead':(20,81,-2,0,.18,[]),'saw5':(0,86,-6,0,.2,[]),'ssyn':(0,50,-2,0,.28,[]),'sdrum':(0,118,1,0,.15,[]),'organ':(0,19,-2,0,.4,[]),'warm':(0,89,-3,0,.4,[]) }
_sy=None
def synth():
    global _sy
    if _sy is None: _sy=Synth(gain=-6,samplerate=SR); _sy.fid=_sy.sfload(HERE+'msbasic.sf3')
    return _sy
class Song:
    def __init__(s,secs,seed=1): s.n=int(secs*SR); s.ev={}; s.buf={}; s.rng=np.random.default_rng(seed); s.meta={}; s.gaps=[]; s.ramps=[]; s.soft=False
    def stem(s,k,pan=0,send=.3,eqs=()):
        if k not in s.buf: s.buf[k]=np.zeros((s.n,2),'f4'); s.meta[k]=(pan,send,list(eqs))
        return s.buf[k]
    def j(s,a): return float(s.rng.normal(0,a))
    # ---- soundbank players
    def note(s,ins,m,t,d,v=.7,hum=.006):
        if t<0: return
        t=max(0,t+s.j(hum)); v=int(np.clip(v*127*(1+s.j(.05)),1,127)); L=s.ev.setdefault(ins,[]); L.append((t,1,m,v)); L.append((t+max(.03,d),0,m,0))
    def chord(s,ins,ms,t,d,v=.7): [s.note(ins,m,t,d,v) for m in ms]
    def cc(s,ins,t,val): s.ev.setdefault(ins,[]).append((max(0,t),2,11,int(np.clip(val*127,0,127))))
    def swell(s,ins,t,d,a,b): [s.cc(ins,t+d*i/12,a+(b-a)*i/12) for i in range(13)]
    def solo(s,ins,m,t,d,v=.8,prev=None,vib=.25,rate=5.6,scoop=1.0): # one bending voice
        L=s.ev.setdefault(ins,[]); n=int(np.clip(v*127*(1+s.j(.04)),1,127)); L.append((t,1,m,n)); L.append((t+d,0,m,0)); st=(prev-m) if prev and abs(prev-m)<8 else -scoop; g=.07 if prev else .06
        for i in range(int(d/.008)+1):
            x=i*.008; b=st*max(0,1-x/g)**1.6 if x<g else 0; b+=vib*np.sin(TAU*rate*x)*np.clip((x-.18)/.3,0,1) if d>.35 else 0; L.append((t+x,3,0,b))
    def render_gm(s):
        S=synth()
        for ins,L in s.ev.items():
            b,p,g,pan,send,eqs=GM[ins]; S.program_select(0,S.fid,b,p,is_drums=b==128) if b!=128 else S.program_select(0,S.fid,b,p,True); S.pitchbend_range(0,12); S.pitchbend(0,8192); S.control_change(0,11,127); S.control_change(0,7,110); S.control_change(0,10,64)
            L.sort(key=lambda e:(int(e[0]*SR),{0:0,2:1,3:2,1:3}[e[1]])); out=s.stem(ins,pan,send,eqs); pos=0
            def run(to):
                nonlocal pos
                while pos<to: k=min(to-pos,65536); out[pos:pos+k]+=np.frombuffer(S.generate(k),dtype='f4').reshape(-1,2)[:k]*10**(g/20); pos+=k
            for t,k,a,v in L:
                i=min(s.n,int(t*SR)); run(i)
                if i>=s.n: break
                if k==1: S.noteon(0,int(a),v)
                elif k==0: S.noteoff(0,int(a))
                elif k==2: S.control_change(0,a,v)
                else: S.pitchbend(0,int(np.clip(8192+v/12*8192,0,16383)))
            run(s.n); S.sounds_off(0)
        s.ev={}
    # ---- sampled players
    def add(s,k,x,t,g=1,pan=0,send=.3,eqs=(),bus=0):
        i=int(t*SR); 
        if i<0: x=x[-i:]; i=0
        n=min(len(x),s.n-i)
        if n<=0: return
        if x.ndim==1: a=(pan+1)*np.pi/4; x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
        elif pan: x=x*np.array([min(1,1-pan),min(1,1+pan)])
        s.stem(k,bus,send,eqs)[i:i+n]+=(x[:n]*g).astype('f4')
    def pluck(s,m,t,v=.6,soft=0,pan=0,ring=2.6): # zither
        x,r=(ZS if soft else ZI).pick(m); q=hz(m)/r; n=int(ring*SR); idx=np.arange(n)*q; k=idx<len(x)-2; y=np.interp(idx[k],np.arange(len(x)),x); L=len(y); y*=np.minimum(1,(L-np.arange(L))/(.35*SR)); s.add('zither',y,t+s.j(.004),v*(1+s.j(.06)),pan,.3,[('hp',120,0),('peak',2600,1.5)])
    def spic(s,which,m,t,v=.6,pan=0): B={'v':SV,'a':SA,'c':SC}[which]; x,r=B.pick(m); q=hz(m)/r; idx=np.arange(0,min(len(x)-2,int(.7*SR*q)),q); y=np.interp(idx,np.arange(len(x)),x); y*=np.minimum(1,(len(y)-np.arange(len(y)))/3000); s.add('spic',y,t+s.j(.005),v*.9*(1+s.j(.1)),pan,.28,[('hp',90,0)])
    def gliss(s,ms,t,d,v=.5,ease=1.25,a=-.5,b=.5): n=len(ms); [s.pluck(m,t+d*(1-(1-i/n)**ease),v*(.5+.5*i/n),0,a+(b-a)*i/n,2.2) for i,m in enumerate(ms)]
    def hit(s,k,t,g=1,rate=1,cut=0,pan=0,send=.22):
        x=HIT[k]; 
        if rate!=1: i=np.arange(0,len(x)-2,rate); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
        if cut: n=min(len(x),int(cut*SR)); x=x[:n]*np.minimum(1,(n-np.arange(n))/(.4*cut*SR))[:,None]
        s.add('perc',x,t,g,pan,send)
    def cresc(s,k,t,g=.6): # cymbal roll whose peak lands on t
        x=CRESC[k]; e=np.convolve(np.abs(x).max(1),np.ones(2000)/2000,'same'); p=int(np.argmax(e)); x=x[:p+int(.9*SR)]; x=x*np.minimum(1,(len(x)-np.arange(len(x)))/(.8*SR))[:,None]; s.add('perc',x,t-p/SR,g,0,.25)
    def roll(s,kind,t,d,v0,v1,m=None,curve=1.4): # a real recorded drum roll, played once and simply turned up
        P={'timpF':('VSCO-2-CE/Percussion/Timpani/Rolls/Timpani1_Roll_v5_rr1_Sum.wav',42.2),'timpC':('VSCO-2-CE/Percussion/Timpani/Rolls/Timpani3_Roll_v5_rr1_Sum.wav',49.3),'bass':('VCSL/Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_roll_ff.wav',0),'snare':('VSCO-2-CE/Percussion/Snare2-rollNS_v5_rr1_Sum.wav',0)}[kind]; x=one(P[0])[int(.55*SR):]; q=2**((m-P[1])/12) if m else 1
        if q!=1: i=np.arange(0,len(x)-2,q); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
        n=min(len(x),int((d+.12)*SR)); x=x[:n]/np.sqrt((x[:n]**2).mean())*.1; e=np.sqrt(np.convolve(x.mean(1)**2,np.ones(8820)/8820,'same')+1e-8); x=x/(.3*e.mean()+.7*e)[:,None]*e.mean(); u=np.clip(np.arange(n)/SR/d,0,1); g=10**((20*np.log10(v0)+(20*np.log10(v1)-20*np.log10(v0))*u**(1/curve))/20); g*=np.minimum(1,np.arange(n)/(.25*SR))*np.minimum(1,(n-np.arange(n))/(.12*SR)); s.add('rolls',(x*g[:,None]).astype('f4'),t,1,0,.3)
    def zap(s,t,f,v=.5,d=.24,pan=0): x=np.arange(int(d*SR))/SR; a=np.log(6)/d; p=f*(1-np.exp(-a*x))/a; s.add('zap',np.sin(TAU*p)*np.exp(-x*3/d)*v,t,1,pan,.2)
    def wind(s,t,d,g=.05): n=int(d*SR); w=s.rng.normal(0,1,n); x=np.arange(n)/n; y=sosfilt(butter(2,[300,900],'band',fs=SR,output='sos'),w)*np.sin(np.pi*x)*(1+.5*np.sin(TAU*x*2.3)); s.add('wind',y,t,g,-.2,.3)
    # ---- the two-string fiddle: one continuous line, sliding between notes
    def erhu(s,line,v=1,key='erhu',tone=6500,dark=0,pan=-.05): # line = [(t, dur, midi or 0)]
        prev=None
        for i,(t,d,m) in enumerate(line):
            if not m: prev=None; continue
            nx=line[i+1] if i+1<len(line) else None; leg=prev is not None; tail=(.07 if s.soft else .05) if nx and nx[2] else .22; T=d+tail; n=int(T*SR); x=np.arange(n)/SR; src,r=VN.pick(m,-dark); gl=min(.12,d*.4); st=np.clip(prev-m,-7,7) if leg else -.9
            u=np.clip(x/(gl if leg else .07),0,1); bend=st*(1-(3*u*u-2*u**3)); vb=.2*np.sin(TAU*(5.5+.4*np.sin(x*2))*x)*np.clip((x-.22)/.35,0,1)*(d>.45); q=2**((m+bend+vb+.08-69)/12)*440/r; idx=np.cumsum(q)-q[0]+(int(.09*SR) if leg else 0); idx=np.minimum(idx,len(src)-2); y=np.interp(idx,np.arange(len(src)),src)
            if s.soft: w=int(.035*SR); ev=np.sqrt(np.convolve(np.pad(y**2,w,'edge'),np.hanning(2*w+1)/np.hanning(2*w+1).sum(),'valid')[:n]+1e-9); y=y/(.25*ev.mean()+.75*ev)*ev.mean() # an even bow, no tremble in loudness
            a=np.minimum(1,x/(.045 if leg and s.soft else .03 if leg else .05)); rl=np.clip((T-x)/(.07 if tail<.1 else .24),0,1); sw=1 if d<.6 else .82+.3*np.sin(np.pi*np.clip(x/T,0,1)**.8); y*=a*rl*sw; s.add(key,y,t+s.j(.004)+.01,v*(1.06 if d>1 else 1),0,.33,[('hp',240,0),('peak',420,-3,1),('peak',900,4,1.4),('peak',1900,3.5,1.6),('lp',tone,0,.7)],pan); prev=m if nx and nx[2] else m
    def mix(s,target={},rt=2.3,wet=1.0,duck=None):
        s.render_gm(); W=int(.4*SR); dry=np.zeros((s.n,2),'f4'); snd=np.zeros((s.n,2),'f4'); s.lv={}
        for k,b in s.buf.items():
            pan,send,eqs=s.meta[k]
            for e in eqs: b=eq(b,e[0],e[1],e[2],e[3] if len(e)>3 else 1)
            if pan: b=b*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)],'f4')*1.41; 
            r=np.sqrt((b[:len(b)//W*W].reshape(-1,W*2)**2).mean(1)); act=r>r.max()*.1; loud=20*np.log10(np.percentile(r[act],80)+1e-9) if r.max()>0 else -99; tg=target.get(k,DEF.get(k,-26)); g=10**((tg-loud)/20) if loud>-90 else 0; b=b*g; c=3.2*10**(tg/20); b=(c*np.tanh(b/c)).astype('f4') if s.soft and k in ('perc','taiko','timp','kit','spic','zither') else b; s.lv[k]=(round(loud,1),round(tg-loud,1),round(float(act.mean()),2)); dry+=b; snd+=b*send
        ir=hall(rt); w=np.stack([fftconvolve(eq(snd[:,c:c+1],'hp',180)[:,0],ir[:,c])[:s.n] for c in (0,1)],1); s.wet=w; x=dry+w*wet*.9; g=np.ones(s.n,'f4')
        for a,b,db in s.gaps: # stop-time: the band is cut off between hammer blows
            i,j=int(a*SR),int(b*SR); k=int(.05*SR); q=10**(db/20); g[i:i+k]=np.linspace(1,q,k); g[i+k:j]=q; f=int(.004*SR); g[j-f:j]=np.linspace(q,1,f)
        for a,b,p,q in s.ramps: i,j=int(a*SR),int(b*SR); v=10**(np.linspace(p,q,j-i)/20); m=max(0,min(s.n,j)-i); g[i:i+m]*=v[:m] # slow swells of the whole band
        return x*g[:,None]
# how loud each player sits when playing out (dB, before mastering)
DEF={'rolls':-23,'disco':-19,'bass':-20.5,'slap':-27,'funk':-26,'clav':-30,'lead':-20.5,'ssyn':-25,'erhu':-20,'erhu2':-28,'vln1':-23.5,'vln2':-25.5,'vla':-28,'vcl':-26,'cb':-22.5,'trem':-26,'pizz':-28,'slow':-27,'spic':-26,'horn':-24,'tpt':-26,'tbn':-28,'tuba':-26,'brass':-28,'choir':-22.5,'ooh':-25,'suona':-26,'dizi':-21,'shak':-29,'pipa':-28,'yang':-27,'koto':-28,'zither':-24,'harp':-28,'piano':-29,'timp':-24.5,'taiko':-18.5,'perc':-20.5,'kit':-29,'muyu':-32,'wood':-34,'wind':-40,'zap':-25,'sdrum':-26}
def report(x,step=4):
    m=x.mean(1); B=[sosfilt(butter(4,f,t,fs=SR,output='sos'),m) for f,t in ((90,'low'),([90,300],'band'),([300,1000],'band'),([1000,4000],'band'),(4000,'high'))]; r=lambda z:20*np.log10(np.sqrt((z**2).mean())+1e-9); print('bands sub/low/mid/pres/air',' '.join('%.0f'%r(b) for b in B)); side=(x[:,0]-x[:,1])/2; print('width %.1f dB'%(r(side)-r(m)),'peak %.2f'%np.abs(x).max(),'per %ds:'%step,' '.join('%.0f'%r(m[int(t*SR):int((t+step)*SR)]) for t in np.arange(0,len(m)/SR-step+.1,step)),'| first 4 s by .5:',' '.join('%.0f'%r(m[int(t*SR):int((t+.5)*SR)]) for t in np.arange(0,4,.5)))
def master(x,path,lufs=-14,br=144,gentle=False):
    sf.write(path+'.wav',x/max(1e-6,np.abs(x).max())*.7,SR,subtype='FLOAT')
    pre='highpass=f=28,equalizer=f=250:t=q:w=1:g=-1.5,treble=g=3:f=7000,acompressor='+('threshold=-18dB:ratio=1.5:attack=40:release=600:makeup=1' if gentle else 'threshold=-20dB:ratio=2:attack=25:release=220:makeup=1')
    r=subprocess.run(['ffmpeg','-hide_banner','-i',path+'.wav','-af',pre+',ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]); g=lufs-I
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',path+'.wav','-af',f'{pre},volume={g}dB,alimiter=limit=0.89:attack=5:release={400 if gentle else 60}:level=false','-ar','44100','-c:a','libmp3lame','-b:a',f'{br}k',path+'.mp3'],check=True); return I,g
