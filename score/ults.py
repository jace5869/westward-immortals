# A musical signature for every hero's ultimate (two to three seconds, played over the score when it is cast),
# and the two endings. Long notes in a signature are only A, D and E, with no thirds, so it sits over any arena's key.
#   python3 ults.py wukong tang ...   -> out/u_<hero>.mp3        python3 ults.py win lose   -> out/win.mp3, out/lose.mp3
import sys
from arenas import *
N=midi
def fin(S,T,tg,rt=2.0,wet=.8):
    x=S.mix(dict(TG,**tg),rt=rt,wet=wet); x=x[:int(T*SR)]; f=int(.35*SR); x[-f:]*=(np.linspace(1,0,f)**1.5)[:,None]; return x
def u_wukong(): # the reed horn runs up and crows; small opera gong, then the big one
    S=Song(4.6,seed=11); t=.06; q=t+.04; pr=None; e=0
    S.hit('luo',t,.55); S.note('taiko',52,t,.2,.8); S.note('taiko',55,t+.09,.2,.7)
    for n,d in (('A4',.08),('D5',.08),('E5',.08),('G5',.08),('A5',.42),('G5',.09),('A5',.09),('E6',1.2)):
        m=N(n); S.solo('suona',m,q,d*.97,1,pr,.35,6.2,1.5); pr=m
        if d>.3: S.note('tpt',m-12,q,d,.95); S.note('tpt',m,q,d,.6); e=q
        q+=d
    S.chord('brass',[N('A3'),N('E4')],e,1.2,1); S.chord('tbn',[N('A2'),N('E3')],e,1.2,.9); S.note('cb',N('A2'),e,1.2,.9)
    S.hit('gong',e,.55,1.05,2.6); S.hit('crash',e,.5); S.hit('bd',e,.9); S.note('taiko',41,e,.6,1); S.note('timp',N('A2'),e,.8,.9)
    for i in range(6): S.note('taiko',[48,52][i%2],e-.42+i*.07,.15,.3+.1*i)
    S.gliss([N(n) for n in ('A4','B4','D5','E5','A5','B5','D6','E6')],e-.3,.28,.5)
    return fin(S,3.2,{'suona':-20,'tpt':-24,'brass':-26,'tbn':-26,'perc':-20,'taiko':-20,'zither':-25,'timp':-25,'cb':-25})
def u_tang(): # a temple bell, monks on one low fifth, the wooden fish
    S=Song(5.2,seed=12); t=.06
    S.hit('gong2',t,.6,.75,3.6); S.note('bells',N('A2'),t,3,.9); S.note('bells',N('A3'),t,3,.7)
    S.chord('choir',[N('A2'),N('E3'),N('A3')],t,2.9,.9); S.swell('choir',t,1.4,.55,1); S.note('cb',N('A2'),t,2.8,.7)
    for n,q,d in (('E4',0,1.05),('D4',1.05,.6),('E4',1.65,1.3)): S.note('ooh',N(n),t+q,d,.8)
    for q in (0,.62,1.3): S.note('muyu',72,t+q,.2,.8)
    S.note('bells',N('E5'),t+1.65,1.5,.5); S.note('glock',N('A5'),t+1.65,1,.4)
    return fin(S,3.6,{'choir':-21,'ooh':-24,'bells':-23,'perc':-22,'muyu':-27,'cb':-25,'glock':-31},rt=3.0)
def u_sha(): # a low flute over a water drum; the harp runs down like water
    S=Song(4.8,seed=13); t=.06; pr=None
    for n,q,d in (('D4',0,.32),('E4',.32,.26),('A4',.58,.95),('E4',1.53,1.0)): m=N(n); S.solo('shak',m,t+q,d*.97,.95,pr,.3,5,1.2); pr=m
    for q,m,v in ((0,41,1),(.32,41,.6),(.45,43,.7),(.58,38,1),(1.53,41,.8)): S.note('taiko',m,t+q,.6,v)
    S.hit('bd',t+.58,.8,.9,1.8); S.note('low',N('A1'),t,2.7,.8); S.chord('slow',[N('A2'),N('E3'),N('A3')],t+.3,2.4,.6)
    for i,n in enumerate(('E6','D6','B5','A5','E5','D5','A4','E4')): S.note('harp',N(n),t+.62+i*.055,.5,.55-.03*i)
    S.hit('sus',t+.58,.15); S.wind(t,2.6,.04)
    return fin(S,3.3,{'shak':-20,'taiko':-20,'harp':-26,'slow':-26,'low':-24,'perc':-23,'wind':-36},rt=2.6)
def u_bajie(): # the bassoon waddles, the little gong laughs, a muted trumpet says ta-da
    S=Song(4.2,seed=14); t=.06
    for q,n,d in ((0,'A2',.15),(.2,'E3',.15),(.4,'A2',.15),(.6,'D3',.1),(.73,'E3',.1),(.9,'A2',.7)):
        m=N(n); S.note('bassoon',m,t+q,d,1); S.note('bassoon',m+12,t+q,d,.6); S.note('tuba',m-12 if q>=.9 else m,t+q,d,.8 if q>=.9 else .5)
    for q in (.1,.3,.5,.82): S.note('wood',76,t+q,.1,.8)
    S.hit('luo',t+.9,.6); S.hit('bd',t+.9,.9); S.note('taiko',41,t+.9,.5,.9)
    S.note('mute',N('E4'),t+1.22,.12,.9); S.note('mute',N('A4'),t+1.36,.55,1); S.note('pizz',N('A2'),t+1.36,.3,.8); S.chord('pizz',[N('A3'),N('E4')],t+1.36,.3,.7)
    return fin(S,2.8,{'bassoon':-20,'tuba':-25,'mute':-23,'perc':-21,'wood':-27,'pizz':-26,'taiko':-21},rt=1.6)
def u_dragon(): # the zither sweeps up, a horn calls, glass rings on top
    S=Song(4.8,seed=15); t=.06; e=t+.6
    S.gliss([N(n) for n in ('A3','B3','D4','E4','G4','A4','B4','D5','E5','G5','A5','B5','D6','E6')],t,.56,.6,1.25,-.6,.6)
    S.note('horn',N('A3'),e,.26,1); S.note('horn',N('E4'),e+.26,1.35,1); S.note('tbn',N('A2'),e,1.6,.9); S.note('tbn',N('E3'),e+.26,1.35,.8)
    S.chord('trem',[N('A4'),N('E5'),N('A5')],e,1.6,.7); S.swell('trem',e,1.0,.5,1)
    for i,n in enumerate(('E6','A6','E7','A6','E7')): S.note('cel',N(n),e+i*.11,.4,.7-.06*i); S.note('glock',N(n),e+i*.11,.4,.4)
    S.chord('crystal',[N('A5'),N('E6')],e,1.6,.5); S.cresc('1.5',e,.5); S.hit('crash2',e,.35); S.note('timp',N('A2'),e,1,.9); S.note('taiko',41,e,.6,.8); S.note('cb',N('A2'),e,1.5,.8)
    return fin(S,3.3,{'zither':-21,'horn':-21,'tbn':-26,'trem':-26,'cel':-25,'glock':-29,'crystal':-30,'perc':-23,'timp':-25,'taiko':-22,'cb':-25},rt=2.6)
def u_fan(): # the lute trembles faster and faster, spills over; wind and chimes
    S=Song(4.5,seed=16); t=.06; n=13; pr=None
    for i in range(n): x=i/(n-1); z=t+.7*x**.65; S.note('pipa',N('E5'),z,.06,.35+.6*x); S.note('yang',N('A5') if i%2 else N('E5'),z,.1,.25+.4*x)
    q=t+.74
    for nn in ('E5','D5','B4'): S.note('pipa',N(nn),q,.07,.95); q+=.07
    S.note('pipa',N('A4'),q,.6,1); S.pluck(N('A4'),q,.6,0,.2); S.pluck(N('A3'),q,.5,0,-.2)
    for z in range(1,7): S.note('pipa',N('A4'),q+z*.07,.06,.6*(1-z/8))
    S.note('pipa',N('A5'),q+.5,.3,.7); S.note('pipa',N('E5'),q+.66,.5,.6)
    for i,(nn,dq) in enumerate((('E7',.02),('A6',.13),('D7',.26),('B6',.42),('E7',.6))): S.note('tinkle',N(nn),q+dq,.5,.6-.08*i)
    for nn,dq,d in (('A5',-.04,.07),('E6',.03,.6)): m=N(nn); S.solo('dizi',m,q+dq,d,.7,pr,.4,7,1); pr=m
    S.wind(t,2.3,.06); S.hit('sus',q,.12); S.chord('trem',[N('A3'),N('E4')],q,1.2,.5)
    return fin(S,3.0,{'pipa':-20,'yang':-26,'zither':-24,'tinkle':-28,'dizi':-24,'wind':-33,'perc':-26,'trem':-28},rt=2.2)
def u_bull(): # two hammer blows and a third that stays: big drums, low brass, a horn ripping up
    S=Song(4.6,seed=17); t=.06
    for q,lg in ((0,0),(.3,0),(.6,1)):
        z=t+q; d=1.5 if lg else .2; v=1 if lg else .9
        S.hit('bd',z,1 if lg else .85,.92,2.4 if lg else 1.2); S.note('taiko',38,z,.8,1); S.note('timp',N('A2'),z,.6,1)
        S.chord('tbn',[N('A2'),N('E3')],z,d,v); S.note('tuba',N('A1'),z,d,v); S.chord('brass',[N('A2'),N('E3'),N('A3')],z,d,v)
        if lg: S.solo('horn',N('A3'),z,d,1,N('E3'),0); S.hit('gong2',z,.5,.8,3); S.hit('crash',z,.45); S.chord('choir',[N('A2'),N('E3')],z,d,.9); S.roll('timpC',z+.1,1.2,.3,.9,N('A2')); S.note('cb',N('A2'),z,d,1)
        else: S.gaps.append((z+.17,z+.3-.012,-8))
    return fin(S,3.1,{'tbn':-21,'tuba':-22,'brass':-23,'horn':-22,'choir':-25,'perc':-19,'taiko':-19,'timp':-23,'rolls':-25,'cb':-24})
def u_bone(): # the fiddle sighs downward; bones rattle faster; thin voices
    S=Song(4.9,seed=18); t=.06; n=10
    S.erhu([(t+.05,.55,N('E5')),(t+.6,.28,N('D5')),(t+.88,1.55,N('A4'))],1.2,tone=4200,dark=1)
    S.note('perc',58,t,.6,.9)
    for i in range(n): x=i/(n-1); z=t+.3+1.1*x**.65; S.note('wood',[77,76][i%2],z,.05,.3+.5*x); S.note('perc',75,z,.05,.25+.4*x)
    S.chord('ooh',[N('A4'),N('E5')],t+.5,2.2,.5); S.note('goblin',N('A3'),t,2.6,.5); S.hit('gong2',t+.88,.3,.62,3); S.note('low',N('A1'),t+.88,1.8,.7); S.note('glock',N('E6'),t+.88,.6,.3)
    return fin(S,3.4,{'erhu':-19,'perc':-23,'wood':-27,'ooh':-26,'goblin':-30,'low':-25,'glock':-32},rt=3.0)
CHD={'Am':('A2','E3','A3','C4','E4','A4'),'F':('F2','C3','A3','C4','F4','A4'),'C':('C3','G3','C4','E4','G4','C5'),'G':('G2','D3','B3','D4','G4','B4'),'E':('E2','B2','G#3','B3','E4','G#4'),'A':('A2','E3','A3','C#4','E4','A4','C#5','E5')}
def victory(): # a drum roll, the first line of the main theme with everybody, and the last chord in the major
    up=-3; b=60/84; S=Song(27,seed=21); t0=.08; t=t0+1.3
    S.roll('timpC',t0,1.25,.2,1,N('E3')+up); S.cresc('1.5',t,.6); S.gliss(near([57+up,59+up,61+up,64+up,66+up],57+up,88+up),t-.5,.45,.6)
    for i in range(8): S.note('taiko',[48,52][i%2],t-.56+i*.07,.15,.3+.09*i)
    M=[('A5',1),('A5',1),('A5',1),('G5',.5),('E5',.5),('G5',.5),('E5',.5),('D5',.5),('E5',.5),('C5',1),('D5',.5),('E5',.5),('A5',1),('A5',1),('A5',1),('G5',.5),('E5',.5),('G5',.5),('E5',.5),('D5',.5),('E5',.5),('E6',2),('A6',7)] # the owner's tune (vibes.py)
    bars=[('Am',4),('C',4),('F',4),('G',2),('E',2),('A',7)]; q=t; L=[]
    for n,l in M: L.append((q,l*b,N(n)+up)); q+=l*b
    S.erhu([(a,d,m-12 if m>88+up else m) for a,d,m in L],1.15)
    for a,d,m in L:
        end=d>6*b; d2=d*.97; S.note('vln1',m,a,d2,.95); S.note('vln2',m-12,a,d2,.85); S.note('tpt',m-12,a,d2,1); S.note('choir',m-12,a,d2,.95); S.note('horn',m-24,a,d2,.9)
        if end: S.note('tpt',m-12-5,a,d2,.9); S.note('vln1',m-5,a,d2,.8)
    q=t
    for k,(c,l) in enumerate(bars):
        C=[N(x)+up for x in CHD[c]]; d=l*b; end=c=='A'; v=1 if end else .85
        S.chord('tbn',C[:3],q,d,v); S.chord('horn',C[2:5],q,d,v*.9); S.chord('choir',C[3:6],q,d,v*.8); S.chord('vla',C[2:5],q,d,.7); S.note('tuba',C[0]-12 if C[0]-12>=28 else C[0],q,d,v); S.note('cb',C[0],q,d,v)
        S.note('timp',C[0] if C[0]>=40 else C[0]+12,q,b,1); S.note('taiko',41,q,.6,1); S.hit('bd',q,.9 if k in(0,5) else .6,1,1.6)
        if l>=4 and not end: S.note('taiko',43,q+2*b,.5,.7); S.note('taiko',48,q+3*b,.3,.5); S.note('taiko',50,q+3.5*b,.3,.6)
        for j in range(int(l*2) if not end else 0): S.pluck(near(C,57+up,81+up)[[0,2,1,3,2,4,3,1][j%8]%5],q+j*b/2,.3 if j%2 else .42,0,-.35)
        if k==0: S.hit('crash',q,.6); S.hit('luoB',q,.3)
        if end: S.hit('gong',q,.6); S.hit('gong2',q,.4); S.hit('crash',q,.7); S.chord('choir',C[3:]+[C[5]+7],q,d,1); S.chord('vln2',C[4:7],q,d,.9); S.gliss(near([57+up,59+up,61+up,64+up,66+up],57+up,93+up),q+.05,.8,.6); S.roll('timpC',q+.2,3.2,.7,.25,N('A2')+up+12); S.note('taiko',38,q,1,1)
        q+=d
    S.cresc('2',q-7*b,.5)
    return fin(S,q+2.4,{'erhu':-22,'vln1':-23,'tpt':-23.5,'choir':-22,'horn':-23,'tbn':-25,'perc':-19,'taiko':-18.5,'zither':-24,'rolls':-24},rt=2.6,wet=.9)
def defeat(): # the main theme's first line on one fiddle, slowly; the piano starts it again and does not go on
    up=-3; b=1.0; S=Song(21,seed=22); S.soft=True; t=.1; q=t+.4; L=[]
    S.hit('gong',t,.35,1,7); S.note('taiko',38,t,.8,.6)
    for n,l in (('A4',1),('A4',1),('A4',1),('G4',.5),('E4',.5),('G4',.5),('E4',.5),('D4',.5),('E4',.5),('C4',2)): L.append((q,l*b,N(n)+up)); q+=l*b
    S.erhu(L,1.25,tone=4200,dark=1)
    S.chord('slow',[N(x)+up for x in ('A2','E3','A3','C4','E4')],t+.4,4*b,.45); S.chord('slow',[N(x)+up for x in ('F2','C3','A3','C4','F4')],t+.4+4*b,4*b+3.6,.45); S.chord('ooh',[N(x)+up for x in ('A3','C4','F4')],t+.4+4*b,4*b+3.4,.35); S.note('cb',N('A2')+up,t+.4,4*b,.5); S.note('cb',N('F2')+up,t+.4+4*b,4*b+3.6,.5)
    z=q+.3
    for n,l in (('A4',1.1),('A4',1.15),('G4',.6),('E4',3.)): S.note('piano',N(n)+up,z,l*1.3,.4); S.note('piano',N(n)+up-12,z,l*1.3,.25); z+=l
    S.pluck(N('F3')+up,q+.3,.4,1,-.3); S.pluck(N('C4')+up,q+2.05,.35,1,.2); S.hit('gong',q+2.05,.18,.8,6)
    return fin(S,q+7.4,{'erhu':-21,'slow':-27,'ooh':-27,'piano':-25,'cb':-27,'perc':-24,'zither':-27},rt=3.0,wet=.95)
if __name__=='__main__':
    for w in sys.argv[1:]:
        q=time.time()
        if w in('win','lose'): x=victory() if w=='win' else defeat(); name=w; master(x,HERE+'out/'+name,-13.5 if w=='win' else -18,128,w=='lose')
        else: x=globals()['u_'+w](); name='u_'+w; master(x,HERE+'out/'+name,-14.5,112)
        y,_=sf.read(HERE+'out/'+name+'.mp3',always_2d=True); print('==',name,'%.0fs'%(time.time()-q),'len %.2f'%(len(y)/SR),'peak %.2f'%np.abs(y).max(),flush=True); report(y,1 if len(y)<6*SR else 3)
