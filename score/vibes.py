# "China vibes": the owner's own 22-second sample (D minor pentatonic, 100 beats a minute), written out and grown into a whole piece.
# CALL, ANSWER and RISE are his bars, note for note; SONG (the middle part) is new and made from his answer. Two arrangements: battle and beat.
#   python3 vibes.py battle beat   -> out/vibes_battle.mp3, out/vibes_beat.mp3 and their loop points
import sys
from arenas import *
BPM=100; b=60/BPM; BAR=4*b
def bars(s): # 'note:beats note:beats | ...' -> [(beat, beats, midi)]
    L=[]
    for i,q in enumerate(s.split('|')):
        p=0
        for w in q.split():
            n,l=w.split(':'); l=float(l)
            if n!='0': L.append((i*4+p,l,midi(n)))
            p+=l
        assert abs(p-4)<1e-6,(q,p)
    return L
CALL='D5:.5 D5:.5 D5:.5 C5:.25 A4:.25 C5:.25 A4:.25 G4:.25 A4:.25 F4:.5 C5:.25 D5:.25'
CALLE='D5:.5 D5:.5 D5:.5 C5:.25 A4:.25 C5:.25 A4:.25 G4:.25 A4:.25 F4:1'
ANS='F4:.5 F4:.5 F4:.5 D4:.5 G4:.25 A4:.25 G4:.25 F4:.25 D4:1'
CALL1=CALL.replace('C5:.25 D5:.25','G4:.25 A4:.25'); ANS2='F4:.5 F4:.5 F4:.5 G4:.5 G4:.25 A4:.25 G4:.25 F4:.25 D4:1' # as he plays them the first and the last time
RISE='D5:.5 D5:.5 D5:.5 C5:.25 A4:.25 C5:.25 A4:.25 G4:.25 A4:.25 C5:.5 G4:.25 A4:.25'
A=bars('|'.join([CALL1,CALLE,CALL,ANS,CALL,RISE,CALL,ANS2])); ACH='Dm Dm F Dm Dm C A# Dm'.split(); FCH='Dm A# F Dm Dm C A# Dm'.split()
SONG=bars('F5:1.5 G5:.5 A5:2|G5:1 F5:.5 D5:.5 C5:2|F5:.5 F5:.5 F5:.5 D5:.5 G5:.5 A5:.5 G5:.5 F5:.5|A5:3 C6:1|D6:1.5 C6:.5 A5:1 G5:1|F5:1 G5:.5 A5:.5 D5:2|C5:.5 D5:.5 F5:.5 G5:.5 A5:1 C6:1|D6:3 0:1'); SCH='A# C Dm F Gm A# C Dm'.split()
root=lambda c:midi(c.rstrip('m')+'2')%12
def put(S,ins,L,t,v,o=0,cut=.92,strong=1.15): [S.note(ins,m+o,t+p*b,l*b*cut,v*(strong if p%1==0 else .92)) for p,l,m in L]
def bow(S,L,t,v,o=0,key='erhu'): S.erhu([(t+p*b,l*b,m+o) for p,l,m in L],v,key)
def bend(S,ins,L,t,v,o=0):
    pr=None
    for p,l,m in L: S.solo(ins,m+o,t+p*b,l*b*.95,v,pr,.2,scoop=.6); pr=m+o
def zith(S,L,t,v,o=0): # plucked; long notes are held with a tremolo, as on the real thing
    for p,l,m in L:
        S.pluck(m+o,t+p*b,v*(1.1 if p%1==0 else .9),0,-.2)
        if l>=1: [S.pluck(m+o,t+(p+z/8)*b,v*(.35+.25*np.sin(np.pi*z/(l*8))),1,-.2,1.) for z in range(2,int(l*8)-1)]
# ---- the beat's own drums, made here
_x=lambda d:np.arange(int(d*SR))/SR
def k808(): x=_x(.42); return np.tanh(1.7*np.sin(TAU*(46*x+ (150-46)/38*(1-np.exp(-38*x))))*np.exp(-6.5*x))+.25*np.exp(-x*900)
def sub(f,d): x=_x(d); e=np.minimum(1,x/.006)*np.minimum(1,(d-x)/.06)*np.exp(-x*.9); return np.tanh(1.5*np.sin(TAU*(f*x+ .35*f/30*(1-np.exp(-30*x)))))*e
def clap(r): x=_x(.28); n=sosfilt(butter(2,[900,5200],'band',fs=SR,output='sos'),r.normal(0,1,len(x))); e=sum(np.exp(-np.maximum(0,x-d)*260)*(x>=d) for d in (0,.011,.022))+1.1*np.exp(-np.maximum(0,x-.03)*21)*(x>=.03); return n*e*.5
def hat(r,d): x=_x(d+.03); return sosfilt(butter(4,7200,'high',fs=SR,output='sos'),r.normal(0,1,len(x)))*np.exp(-x*(4.6/d))*.5
DR=None
def drums(S,t,x,roll=0): # one bar
    global DR
    if DR is None: r=np.random.default_rng(8); DR=dict(k=k808(),c=[clap(r) for _ in range(3)],h=[hat(r,.045) for _ in range(4)],o=hat(r,.22))
    for q in ((0,.75,2.5) if x<.8 else (0,.75,1.75,2.5,3.25)): S.add('kick',DR['k'],t+q*b,1 if q in(0,2.5) else .75,0,.02)
    for q in (1,3): S.add('clap',DR['c'][int(q)%3],t+q*b,1,0,.16)
    for j in range(16):
        if j%2==0 or x>.8: S.add('hats',DR['h'][j%4],t+j*b/4,(.9 if j%4==0 else .5 if j%2==0 else .34),.18,.05)
    if x>.6: S.add('hats',DR['o'],t+3.5*b,.6,.18,.06)
    if roll: [S.add('hats',DR['h'][z%4],t+(3+z/12)*b,.35+.05*z,.18,.05) for z in range(12)]
def bass8(S,c,t,x): r=root(c); r=r+36 if r>=9 else r+48; r=r-12 if r>45 else r; [S.add('sub',sub(hz(r+o),l*b),t+q*b,v,0,.02) for q,l,v,o in ((0,.7,1,0),(.75,.9,.8,0),(2.5,.7,.95,0),(3.25,.6,.7,12 if x>.8 else 0))]
def groove(S,c,i,t,x): # the war drums, as busy as x
    C=chord(c); L=near(C,38,57); r=bass(C)
    for k in range(8):
        q=t+k*b/2
        if k in(0,3,6): S.note('taiko',43,q,.5,.55+.45*x); S.hit('bd',q,.6*x+.1,1.05,1.2)
        for z in(0,1):
            j=k*2+z; S.spic('c',L[[0,0,1,0,0,1,0,2,0,0,1,0,2,1,0,1][j]%len(L)],q+z*b/4,(.62 if j%4==0 else .36)*(.5+.5*x),.3); S.note('taiko',[48,52,50,55][j%4],q+z*b/4,.2,(.28 if z else .42)*x)
        if k in(2,6) and x>.55: S.note('kit',38,q,.2,.5+.35*x)
        if k in(5,7) and x>.8: S.hit('luo',q,.1,.95)
    S.note('timp',r,t,b,.5+.4*x); S.note('timp',r,t+3*b/2,b*.5,.6*x)
    if i%4==0: S.hit('crash2' if x>.8 else 'sus',t,.2+.25*x)
def pads(S,ch,t,ins,lo,hi,v): [S.chord(ins,near(chord(c),lo,hi),t+i*BAR,BAR*.98,v) for i,c in enumerate(ch)]
def low(S,ch,t,v,inss=('cb',)): [S.note(ins,root(c)+(24 if root(c)>=9 else 36),t+i*BAR+z*2*b,2*b*.95,v) for i,c in enumerate(ch) for z in(0,1) for ins in inss]
def arps(S,c,t,v,ins='harp'): P=near(chord(c),57,82); [S.note(ins,P[[0,2,4,3,5,3,4,2][k]%len(P)],t+k*b/2,b*.6,v*(1.1 if k%4==0 else .85)) for k in range(8)]
def fill(S,t,n=2): S.roll('bass',t,n*b,.12,.5); [S.note('taiko',48+z%3*2,t+z*b/4,.2,.4+.5*z/(n*4)) for z in range(n*4)]; S.cresc('1.5',t+n*b,.4)
def part(S,kind,k,t):
    B=kind=='beat'; 
    if k=='I': # his opening, alone with the wind
        L=[n for n in A if n[0]<16]; zith(S,L,t,.62); S.hit('gong',t,.4,1.05,6); S.wind(t,4*BAR,.05); pads(S,ACH[:4],t,'slow',50,65,.4)
        if B: [S.add('hats',DRh(),t+(8+j/2)*b,.3,.18,.05) for j in range(16)]; [S.note('wood',76,t+q*b,.1,.5) for q in(9,11,13,15)]
        else: [S.note('taiko',43,t+q*b,.5,.5+.03*q) for q in(8,9.5,11,12,13.5,15)]
        fill(S,t+14*b); return 4
    if k in('A','A3','F'):
        ch=ACH if k=='A' else FCH; x={'A':.6,'A3':.85,'F':1}[k]
        zith(S,A,t,.62 if k=='A' else .5); put(S,'pipa',A,t,.8 if k=='A' else .7)
        if k!='A': bow(S,A,t,1.15); bend(S,'dizi',A,t,.75,12)
        if k=='F' and not B: put(S,'tpt',A,t,.9); put(S,'horn',A,t,.95,-12); put(S,'vln1',A,t,.8,12); bend(S,'suona',A,t,.6)
        if k=='F' and B: put(S,'vln1',A,t,.75,12); put(S,'horn',A,t,.7,-12)
        for i,c in enumerate(ch):
            u=t+i*BAR
            if B: drums(S,u,x,i%4==3); bass8(S,c,u,x); arps(S,c,u,.5,'koto')
            else: groove(S,c,i,u,x); arps(S,c,u,.4)
        pads(S,ch,t,'slow',52,69,.5 if B else .55); 
        if not B: low(S,ch,t,.8,('cb','tuba') if k=='F' else ('cb',))
        if k=='F': pads(S,ch,t,'choir',57,72,.75 if not B else .55); S.hit('crash',t,.45)
        fill(S,t+30*b) # also at the very end: it leads back in
        return 8
    if k=='S': # the long line on the fiddle
        bow(S,SONG,t,1.25); put(S,'vln1',SONG,t,.55); pads(S,SCH,t,'slow',52,69,.6); pads(S,SCH,t,'ooh',57,70,.5); put(S,'vcl',[(p,l,m) for p,l,m in SONG if l>=1],t,.5,-12)
        for i,c in enumerate(SCH):
            u=t+i*BAR; arps(S,c,u,.55)
            if B: bass8(S,c,u,.6); drums(S,u,.6 if i<6 else .85,i==7)
            else: groove(S,c,i,u,.45+.05*i); S.note('yang',near(chord(c),69,84)[0],u,b,.5)
        if not B: low(S,SCH,t,.75)
        fill(S,t+30*b); return 8
    if k=='K': # a breath: the plucked strings trade his call, then the drums climb
        L=[n for n in A if n[0]<16]; zith(S,[n for n in L if n[0]%8<4],t,.6); put(S,'pipa',[n for n in L if n[0]%8>=4],t,.85); pads(S,['Dm','Dm','A#','C'],t,'trem',50,65,.4)
        for q in range(16): S.note('wood',76 if q%4 else 70,t+q*b,.1,.5)
        S.roll('timpF',t+8*b,8*b-.05,.06,.5,m=38); fill(S,t+12*b,4); return 4
def DRh():
    global DR
    if DR is None: r=np.random.default_rng(8); DR=dict(k=k808(),c=[clap(r) for _ in range(3)],h=[hat(r,.045) for _ in range(4)],o=hat(r,.22))
    return DR['h'][0]
def same(S): # the players start his tune exactly alike each time, so that the end can melt into the beginning
    S.rng=np.random.default_rng(5)
    for q in(ZI,ZS,VN,SV,SA,SC): q.rr=0
def vibes(kind):
    F=['I','A','A3','S','K','F']; t=.05; M=[]
    for k in F: M.append((t,k)); t+=(4 if k in 'IK' else 8)*BAR
    S=Song(t+BAR*4+6,seed=99)
    for u,k in M:
        if k=='A': same(S)
        part(S,kind,k,u)
    same(S); part(S,kind,'A',t) # after the end it goes back to his tune
    T=dict(TG,**{'zither':-19,'pipa':-23,'erhu':-20,'dizi':-23.5,'kick':-15.5,'sub':-15.5,'clap':-23,'hats':-31,'spic':-24,'taiko':-18 if kind=='battle' else -24,'choir':-24,'slow':-27,'koto':-28,'harp':-27.5,'vln1':-24.5,'suona':-27,'tpt':-25,'horn':-24,'timp':-24,'kit':-26,'wood':-31,'ooh':-27,'vcl':-27,'trem':-27,'yang':-27})
    x=S.mix(T,rt=2.2 if kind=='battle' else 1.5,wet=.85 if kind=='battle' else .6); d=1.; info=dict(id='vibes_'+kind,a=round(M[1][0]+d,4),b=round(t+d,4),marks=[(round(u,2),k) for u,k in M]); x=x[:int((t+d+.6)*SR)]; x[-2000:]*=np.linspace(1,0,2000)[:,None]; return S,x,info
if __name__=='__main__':
    for w in sys.argv[1:]:
        S,x,info=vibes(w); i,j,n=int(info['a']*SR),int(info['b']*SR),int(.9*SR); u=np.linspace(0,1,n)[:,None]; u=u*u*(3-2*u); print('alike at the join: %.2f'%np.corrcoef(x[j-n//2:j].mean(1),x[i-n//2:i].mean(1))[0,1]); x[j-n:j]=x[j-n:j]*(1-u)+x[i-n:i]*u; m=min(len(x)-j,SR//2); x[j:j+m]=x[i:i+m]
        print(master(x,HERE+'out/vibes_'+w,-13.5,128)); json.dump(info,open(HERE+f'out/vibes_{w}.json','w')); y,_=sf.read(HERE+f'out/vibes_{w}.mp3',always_2d=True); print('==',w,'%.1f s'%(len(y)/SR),info); report(y,8); print(' '.join(f'{k}:{v[0]}{v[1]:+}/{v[2]}' for k,v in S.lv.items()))
