import json,sys,time
from band import *
J=json.load(open(HERE+'score.json')); SCORE,CH,THEMES,FORM=J['SCORE'],J['CHORD'],J['THEMES'],J['FORM']
def mel(sec,up): # -> [(beat, beats, midi)]
    p=0; L=[]
    for n,b in SCORE[sec]['mel']: L.append((p,b,midi(n)+up if n else 0)); p+=b
    return L
def under(m,C,gap=2): # nearest chord tone at least `gap` semitones below
    c=[q+12*o for q in C for o in range(-2,4)]; c=[q for q in c if q<=m-gap]; return max(c)
def near(C,lo,hi): return sorted({q+12*o for q in C for o in range(-3,5) if lo<=q+12*o<=hi})
# answering lines for the horns and cellos: they move while the tune holds, and hold while it moves
CTR={ 'vow5':'A4:2 C5:.5 B4:.5 A4:1|A4:2 F4:.5 G4:.5 A4:1|G4:2 C5:1 G4:1|B4:1 G4:.5 A4:.5 B4:1 D5:1|A4:2 F4:1 D4:1|E4:1 A4:1 C5:.5 B4:.5 A4:1|F4:2 A4:1 C5:1|E4:.5 A4:.5 B4:.5 C5:.5 E5:2',
 'sage':'C4:1 E4:1 G4:2|F4:1 A4:1 C5:1 A4:1|G4:1 B4:1 D5:2|C5:1 B4:1 A4:2|A4:1.5 G4:.5 F4:1 A4:1|E4:1 G4:1 C5:2|D4:1 F4:1 A4:2|B4:.5 A4:.5 G4:1 B4:1 D5:1',
 'apart':'A3:2 C4:2|B3:2 D4:2|G3:2 B3:2|A3:1 C4:1 E4:2|F4:2 D4:2|E4:2 C4:2|B3:2 G#3:2|A3:4', 'dune':'C4:2 E4:2|B3:2 G3:2|A3:2 F3:1 A3:1|G3:2 C4:1 E4:1|D4:2 F4:2|E4:2 A3:2|F3:2 A3:1 D4:1|E4:2 G#3:2',
 'march':'C4:2 A3:2|E4:2 C4:2|A3:2 F3:2|B3:2 D4:2|C4:2 E4:2|E4:2 G4:2|D4:2 F4:2|B3:2 E4:2' }
def ctr(sec,up):
    p=0; L=[]
    for bar in CTR[sec].split('|'):
        for w in bar.split(): n,b=w.split(':'); L.append((p,float(b),midi(n)+up)); p+=float(b)
    return L
class Arr:
    def __init__(a,S): a.S=S
    def open(a,sec,who,up,t,beat): a.sec=sec; a.who=who; a.up=up; a.t=t; a.b=beat; a.bars=[[midi(n)+up for n in CH[c]] for c in SCORE[sec]['ch']]; a.N=len(a.bars); a.M=mel(sec,up); return a.N*4*beat
    def line(a,M,oct=0): return [(a.t+p*a.b,b*a.b,m+oct if m else 0) for p,b,m in M]
    def play(a,ins,M,v,oct=0,leg=.97,acc=.06): # a section playing a line
        for p,b,m in M:
            if m: a.S.note(ins,m+oct,a.t+p*a.b,b*a.b*leg,v+(acc if p%4==0 else 0)+(.04 if b>=2 else 0))
    def bend(a,ins,M,v,oct=0,leg=.95,vib=.25,scoop=1.):
        pr=None
        for p,b,m in M:
            if not m: pr=None; continue
            a.S.solo(ins,m+oct,a.t+p*a.b,b*a.b*leg,v+(.05 if b>=2 else 0),pr if b<1.5 else None,vib,5.8,scoop); pr=m+oct
    def eh(a,M,v,oct=0,**k): a.S.erhu(a.line(M,oct),v,**k)
    def pads(a,ins,lo,hi,v,over=1.03,each=4):
        for i,C in enumerate(a.bars):
            for q in range(0,4,each): a.S.chord(ins,near(C,lo+a.up,hi+a.up),a.t+(i*4+q)*a.b,each*a.b*over,v)
    def roots(a,ins,v,oct=0,each=4,lo=28):
        for i,C in enumerate(a.bars):
            r=C[0]%12; r+=12*((lo-r+11)//12)+oct
            for q in range(0,4,each): a.S.note(ins,r,a.t+(i*4+q)*a.b,each*a.b*.97,v)
    def each8(a,fn): # fn(bar, eighth, time, chord)
        for i,C in enumerate(a.bars):
            for k in range(8): fn(i,k,a.t+(i*4+k/2)*a.b,C)
    def drumroll(a,t,d,g0,g1,n=None,ins='timp',m=45):
        n=n or int(d*15)
        for i in range(n): a.S.note(ins,m,t+d*i/n,.12,g0+(g1-g0)*(i/n)**1.5,.004)
def rise(S,t,d,up,soft=0): # the breath before the chorus
    S.hit('gong',t,.42 if soft else .75,1.12,5.5); P=near([57+up,60+up,62+up,64+up,67+up],57+up,86+up); S.gliss(P[-13:],t+.03,d-.05,.34 if soft else .62)
    if soft: S.cresc('1.5',t+d,.16); return
    S.cresc('2',t+d,.5); S.hit('bd',t,.95); S.note('taiko',45,t,.8,1); S.note('timp',33+up+12,t,.6,.95); 
    for i in range(7): S.note('taiko',52 if i%2 else 48,t+d*(.34+.66*i/7),.3,.35+.09*i); S.note('timp',33+up+12,t+d*(.34+.66*i/7)+.02,.2,.3+.08*i)
    S.note('horn',57+up,t+d*.5,d*.5,.8); S.note('horn',64+up,t+d*.5,d*.5,.8)
def dun(S,t,h,up): # three hammer blows; the chorus itself is the fourth
    if S.soft: S.ramps.append((t,t+3*h,-1.8,-1.2))
    for i,ms in enumerate([[45,52,57,64],[45,52,57,64],[48,55,60,67]]):
        z=t+i*h; ms=[m+up for m in ms]
        for ins,o,v in (('tbn',0,1),('horn',0,1),('tpt',12,1),('brass',0,1)): S.chord(ins,[m+o for m in ms],z,h*.86,v)
        S.note('tuba',ms[0]-12,z,h*.86,1); S.chord('vln1',[m+24 for m in ms[:3]],z,h*.85,1); S.chord('vcl',ms[:3],z,h*.85,1); S.note('cb',ms[0],z,h*.9,1); S.hit('bd',z,1.1); S.note('taiko',41,z,.6,1); S.note('timp',ms[0],z,.4,1); S.hit('luo',z,.2)
    S.hit('gong',t,.45,1.1,5); S.cresc('1.5',t+3*h,.45); P=near([57+up,60+up,62+up,64+up,67+up],57+up,88+up); S.gliss(P[-14:],t+2.05*h,h*.9,.7)
def swirl(S,t,d,up,v=1,turns=1): # zither, celesta and flute spinning round the listener
    P=near([57+up,60+up,62+up,64+up,67+up],64+up,91+up); n=max(12,int(d*22)); 
    for i in range(n):
        x=i/n; k=int((.5-.5*np.cos(x*TAU*turns))*(len(P)-1)); S.pluck(P[k],t+d*x,.42*v*(.6+.4*x),0,np.sin(x*TAU)*.85,1.4); 
        if i%2==0: S.note('cel',P[min(len(P)-1,k+1)],t+d*x,.2,.55*v)
# =============== Five Hundred Years
def epic(S,sec,who,up,t,b):
    a=Arr(S); T=a.open(sec,who,up,t,b); mx=who=='max'; M=a.M
    if sec=='vow5':
        a.eh(M,1.25); a.eh(M,.55,-12,key='erhu2',dark=2,pan=.2); a.play('vln1',M,.86); a.play('vln2',M,.8,-12); a.play('choir',M,.92 if mx else .8,-12,1.04)
        a.play('horn',ctr(sec,up),.9 if mx else .8); a.play('vcl',ctr(sec,up),.8,-12); a.pads('vla',55,69,.62); a.pads('choir',52,65,.72 if mx else .55); a.roots('cb',.85,0,2); a.roots('tuba',.7); a.roots('tbn',.62,12)
        if mx: a.bend('suona',M,.62,-12,.93); a.play('tpt',M,.8,-12,.95); a.play('brass',M,.6,-12); a.pads('tbn',45,57,.7)
        a.pads('vcl',40,56,.6); a.pads('slow',60,74,.4) # long notes carry it; the drums only mark the beat
        def f(i,k,q,C):
            L=near(C,40+up,58+up); A=near(C,55+up,81+up); o=[0,2,4,6,7,5,3,1]
            S.spic('c',L[[0,2,1,2,0,2,1,2][k]%len(L)],q,.5 if k%4==0 else .36,.35)
            if mx: S.note('pipa',A[[2,4,3,5,4,6,5,3][k]%len(A)],q,b*.45,.5)
            S.pluck(A[min(len(A)-1,o[k])],q,.42 if k%4==0 else .3,0,-.4)
            if k==0: S.hit('bd',q,.75,1.05,2.4); S.note('taiko',43,q,.9,.95); S.note('timp',C[0]%12+36+(12 if C[0]%12<4 else 0),q,b*2,.8)
            if k==4: S.hit('bd',q,.45,1.05,2); S.note('taiko',43,q,.8,.78); S.note('kit',38,q,.3,.7); S.note('timp',C[0]%12+36+(12 if C[0]%12<4 else 0),q,b*1.5,.55)
            if k==3: S.note('taiko',48,q,.5,.5)
            if k==7 and i%2: S.note('taiko',48,q,.4,.6)
            if k==4 and i in (3,7): S.roll('snare',q,2*b,.12,.5 if i==3 else .7); S.roll('bass',q,2*b,.2,.8)
            if k==0 and i%4==0: S.hit('crash' if i==0 else 'crash2',q,.5 if i==0 else .36)
            if k==0 and i==0: S.hit('gong2',q,.4,1,6)
            if i==a.N-1 and k==4: S.cresc('1.5',q+2*b,.3)
        a.each8(f)
    elif sec=='dune' and who=='build': # one flute in the dark; then, two bars at a time, the others come in
        late=lambda L,b0: [(p,l,m if p>=b0*4 else 0) for p,l,m in L]; a.bend('dizi',M,.85,0,.96,.18,1.6); a.bend('shak',M,.4,0,.96,.2,1.5)
        a.play('vcl',[x for x in ctr('dune',up) if x[0]>=8],.42); a.eh(late(M,4),.62,-12,key='erhu2',dark=2); a.play('ooh',[(p,l,m-12) for p,l,m in M if p>=16],.42); a.play('horn',[x for x in ctr('dune',up) if x[0]>=24],.36)
        for i,C in enumerate(a.bars):
            q=t+i*4*b
            if i>1: S.chord('slow',near(C,52+up,67+up),q,4.1*b,.2+.05*i)
            if i>2: S.note('cb',C[0]%12+36,q,3.9*b,.25+.05*i)
        def f(i,k,q,C):
            A=near(C,45+up,76+up)
            if i>0 or k%2==0: S.pluck(A[[0,2,4,5,6,5,4,2][k]],q,(.4 if k==0 else .24)*(.75+.05*i),1,-.3+.08*k)
            if i>2 and k%2==0: S.note('harp',A[[1,3,5,3][k//2]],q,b*1.5,.26+.03*i)
            if i>3 and k<2: S.note('taiko',41,q,.6,(.2+.05*i) if k==0 else .1+.04*i)
            if i>5 and k in (4,7): S.note('taiko',45,q,.4,.1+.04*i)
        a.each8(f); S.wind(t,T*.95,.06); S.first_swell=True
    elif sec=='dune':
        e=who=='erhu'; a.pads('slow',52,67,.42 if e else .3); a.roots('cb',.5 if e else .35)
        if e: a.eh(M,1.15); a.bend('dizi',M,.4,0,.95); a.play('vcl',ctr('dune',up),.62); a.pads('ooh',60,72,.5); a.play('horn',ctr('dune',up),.35)
        else: a.bend('dizi',M,.85,0,.96,.18,1.6); a.bend('shak',M,.42,0,.96,.2,1.5)
        def f(i,k,q,C):
            A=near(C,45+up,76+up); S.pluck(A[[0,2,4,5,6,5,4,2][k]],q,.46 if k==0 else .3,not e,-.3+.08*k)
            if k%2==0: S.note('harp',A[[1,3,5,3][k//2]],q,b*1.5,.42)
            if k<2: S.note('taiko',41,q,.6,.5 if k==0 else .34)
            if e and k in (4,7): S.note('taiko',45,q,.4,.34); 
            if k==4 and i%2: S.note('muyu',72,q,.2,.4)
            if i==a.N-1 and k==4: S.cresc('1.5',q+2*b,.2)
        a.each8(f); S.wind(t,T*.95,.045)
    else: # swell: everyone holds, one long line of loudness
        first=S.first_swell; lo=.66 if first else .7; S.first_swell=False; ins=[('slow',57,79),('vla',55,69),('horn',50,62),('tbn',40,52),('choir',57,72)]
        for n,(w,x,y) in enumerate(ins):
            for i,C in enumerate(a.bars): S.chord(w,near(C,x+up,y+up),t+i*4*b,4*b*(1.06 if i<3 else .985),.78)
            for z in range(161): u=z/160; S.cc(w,t+T*u*.995,(lo+(1-lo)*u**1.3)*(1 if n<2 else min(1,.6+u*.6)))
            S.cc(w,t+T+.02,1)
        for w,o,v in (('vln1',0,.85),('ooh',-12,.85)):
            a.play(w,M,v,o,1.04); [S.cc(w,t+T*z/160*.995,min(1,lo+.1+(.9-lo)*(z/160)**1.2)) for z in range(161)]; S.cc(w,t+T+.02,1)
        a.bend('dizi',[(p,l,m) for p,l,m in M if p<8],.9,0,1.0,.1,.8); # flute first, then the fiddle takes over: together they beat against each other
        a.eh([(p,l,m if p>=8 else 0) for p,l,m in M],1.05); a.roots('cb',.7,0,2)
        S.roll('timpF',t,8*b,.05,.24,42+up+3 if up==-3 else 42+up+3); S.roll('timpC',t+8*b-.1,8*b,.22,.7,52+up); S.roll('bass',t+4*b,12*b,.08,.9); S.roll('snare',t+(14 if who=='dun' else 12)*b,(2 if who=='dun' else 4)*b-.02,.05,.55)
        if who=='dun': S.ramps.append((t,t+12*b,0,-1.6)); S.ramps.append((t+12*b,t+T-.004,-1.6,-1.6)) # leave the chorus room to be the biggest thing
        if who=='dun': # dun, dun, dun on the beat, inside the swell; the first beat of the chorus is the DUNNNN
            for z,(root,v) in enumerate(((40,.74),(40,.82),(44,.92))):
                q=t+(12+z)*b; m=root+up; S.note('tuba',m-12 if m>40 else m,q,b*.92,v); S.note('cb',m,q,b*.92,v); S.chord('tbn',[m,m+12],q,b*.9,v); S.chord('horn',near([40+up,44+up,47+up],52,66),q,b*.9,v); S.chord('brass',near([40+up,44+up,47+up],57,70),q,b*.8,v*.75); S.chord('vcl',[m,m+12],q,b*.92,v)
                S.hit('bd',q,.45+.12*z,1.05,1.6); S.note('taiko',41,q,.8,.72+.1*z); S.hit('luo',q,.05+.02*z); S.pluck(m+24,q,.4); S.pluck(m+36,q,.3)
        S.cresc('4',t+T,.36); S.gliss(near([57+up,60+up,62+up,64+up,67+up],57+up,86+up),t+T-b,b*.95,.5)
    return T
# =============== Great Sage Overture
def hero(S,sec,who,up,t,b):
    a=Arr(S); T=a.open(sec,who,up,t,b); mx=who=='max'; M=a.M
    if sec=='sage':
        a.bend('suona',M,.88,0,.9,.22,1.2); a.play('tpt',M,.92,-12,.9); a.play('brass',M,.75,-12,.9); a.play('vln1',M,.85); a.play('vln2',M,.8,-12); a.play('horn',ctr(sec,up),.85); a.play('tpt',[(p,l,under(m,a.bars[int(p//4)])) for p,l,m in M if m],.66,-12,.9)
        a.pads('choir',55,70,.8 if mx else .55); a.roots('tuba',.75,0,2); a.roots('tbn',.8,12,2); a.roots('cb',.8,0,1)
        if mx: a.play('choir',M,.85,-12); a.eh(M,.8); a.play('yang',M,.7)
    else:
        a.eh(M,1.2); a.play('vln1',M,.6,-12); a.bend('dizi',M,.5,0,.9); a.pads('vla',52,66,.5); a.roots('cb',.7,0,1); a.play('vcl',[(p,l,under(m,a.bars[int(p//4)])) for p,l,m in M if m],.6,-12); a.pads('horn',50,62,.45)
    def f(i,k,q,C):
        L=near(C,40+up,56+up); A=near(C,57+up,84+up); 
        for z in (0,1):
            j=k*2+z
            if j%4!=1: S.spic('c',L[0] if j%4==0 else L[min(2,j%4)],q+z*b/4,.7 if j%4==0 else .45,.35); S.spic('v' if sec=='sage' else 'a',A[1+(j%4)//2],q+z*b/4,.4 if j%4==0 else .26,-.3)
            S.note('pipa',A[[2,4,3,5][j%4]],q+z*b/4,.1,.6 if j%4==0 else .38) if sec!='sage' or mx else 0
        if k in (0,4): S.hit('bd',q,.75 if k==0 else .5,1.1,1.2); S.note('taiko',43,q,.5,1 if k==0 else .85); S.note('timp',C[0]%12+36+(12 if C[0]%12<4 else 0),q,b,.75)
        if k in (3,6): S.note('taiko',48,q,.3,.7)
        if k%2: S.note('kit',38,q,.1,.42); S.note('kit',38,q+b/4,.1,.5); S.hit('luo',q,.05 if sec=='sage' else .022,1.05)
        if k in (2,6): S.note('kit',38,q,.2,.78); S.note('wood',76,q,.1,.6)
        if sec=='sage' and k in (0,4): S.hit('luo',q,.09,.94); S.note('kit',52,q,.4,.55)
        if sec=='sage' and k==0 and i%4==0: S.hit('crash' if i==0 else 'crash2',q,.5); S.hit('luoB',q,.22)
        if i==a.N-1 and k>3: [S.note('taiko',50,q+z*b/4,.2,.5+.1*(k-4)) for z in (0,1)]
        if i==a.N-1 and k==4: S.cresc('1.5',q+2*b,.35)
        if sec!='sage' and i==a.N-1 and k==6: S.gliss(near([57+up,60+up,62+up,64+up,67+up],57+up,86+up),q,b*.95,.55)
    a.each8(f); return T
# =============== Cloud Palace Express
def disco(S,sec,who,up,t,b):
    a=Arr(S); T=a.open(sec,who,up,t,b); mx=who=='max'; M=a.M; big=sec=='disco'
    if big:
        a.bend('lead',M,.8,0,.92,.2,.8); a.play('pipa',M,.95); a.play('koto',M,.8,-12); a.play('ssyn',M,.62 if mx else .45,-12)
        for p,l,m in M: 
            if m and l>=1: [S.note('pipa',m,t+(p+z/6)*b,.08,.5+.25*np.sin(np.pi*z/(l*6))) for z in range(1,int(l*6)-1)]
        if mx: a.play('vln1',M,.85); a.bend('suona',M,.6,-12,.9); a.play('brass',M,.55,-12,.85)
    else:
        a.play('ooh',M,.95,-12,1.02); a.play('vln1',M,.8,0,1.0); a.play('vln2',M,.7,-12,1.0)
        if who=='erhu': a.eh(M,1.1)
        else: a.bend('dizi',M,.55,0,.95)
    a.pads('ssyn',57,72,.5 if big else .62); a.pads('choir',60,74,.42)
    def f(i,k,q,C):
        r=C[0]%12+24+(12 if C[0]%12<4 else 0); A=near(C,57+up,81+up); S.note('bass',r+(12 if k%2 else 0),q,b*.4,.9 if k%2==0 else .75); S.note('slap',r+(12 if k%2 else 0),q,b*.25,.6)
        if k%2==0: S.note('disco',36,q,.2,1)
        if k in (2,6): S.note('disco',38,q,.2,.95); S.note('disco',39,q,.2,.7)
        S.note('disco',46 if k%2 else 42,q,b*.3,.62 if k%2 else .5); S.note('disco',42,q+b/4,.05,.34)
        for z in (0,1): 
            j=k*2+z
            if j%8 in (0,3,4,6,7,2): S.chord('funk',near(C,60+up,72+up),q+z*b/4,.07 if j%4 else .14,.72 if j%4==0 else .5)
            S.note('clav',A[(j*3)%5],q+z*b/4,.1,.5); S.note('koto',A[[2,4,3,5,4,3][j%6]],q+z*b/4,.2,.34)
        if big and k in (3,6): S.chord('brass',near(C,60+up,76+up),q,b*.32,.75)
        if k==0 and i%4==0: S.hit('crash2',q,.35)
        if i%4==3 and k>3: [ (S.zap(q+z*b/4,[1000,760,560,400][k-4]*(1-.12*z),.42,.24,-.5+(k-4)*.33), S.note('sdrum',[67,62,57,52][k-4],q+z*b/4,.2,.75)) for z in (0,1)]
        if i==a.N-1 and k==4: S.cresc('1.5',q+2*b,.3)
    a.each8(f); return T
def riseD(S,t,d,up):
    S.hit('gong',t,.5,1.12,4); S.cresc('1.5',t+d,.45)
    for i,fr in enumerate([1500,1150,860,620,1300,900,560,380]): S.zap(t+i*d/8,fr,.5,.24,-.6+i*.17); S.note('sdrum',72-3*i,t+i*d/8,.2,.8)
# =============== Moonlit Vow
def vow(S,sec,who,up,t,b):
    a=Arr(S); T=a.open(sec,who,up,t,b); M=a.M; full=who=='full'
    if who=='flute': a.bend('dizi',M,.75,0,.97,.16,1.5); a.bend('shak',M,.35,0,.97,.2,1.4)
    else: a.eh(M,1.3 if full else 1.15,12 if sec=='apart' and full else 0,tone=5200)
    if who=='both': a.bend('dizi',M,.42,12,.96)
    if full: a.play('vln1',M,.72,12); a.play('vln2',M,.68); a.play('ooh',M,.75); a.pads('horn',50,64,.42); a.pads('choir',57,69,.42); a.roots('timp',.35,12)
    if sec=='apart': a.play('vcl',ctr('apart',up),.66 if full else .5)
    a.pads('slow',50,67,.5 if full else .34); a.roots('cb',.55 if full else .4)
    def f(i,k,q,C):
        A=near(C,45+up,79+up); o=[0,2,4,5,6,5,4,3][k]; S.pluck(A[o],q,.5 if k==0 else .34,1,-.35+.08*k); S.note('piano',A[o],q,b*.9,.42 if k==0 else .3)
        if full and k%2==0: S.note('harp',A[min(len(A)-1,o+2)],q,b,.45); 
        if full and k==0: S.note('taiko',41,q,.8,.45)
        if full and k==0 and i%4==0: S.hit('sus',q,.16)
        if i==a.N-1 and k==4: S.cresc('2',q+2*b,.13)
        if i%4==3 and k==6: S.gliss(near([57+up,60+up,64+up,67+up],64+up,86+up)[:6],q,b*.8,.24)
    a.each8(f); S.wind(t,T*.95,.03); return T
FN={'epic':epic,'hero':hero,'disco':disco,'vow':vow}
GAIN=json.load(open(HERE+'gain.json')) if os.path.exists(HERE+'gain.json') else {}
def theme(i,secs=None):
    Th=THEMES[i]; b=60/Th['bpm']; seq=Th['seq']; order=list(range(len(seq))); L=[]; t=.05; 
    ln=lambda s: {'epic':1,'hero':1.5,'disco':1.8,'vow':1}[Th['fn']]*b/2*2 if s=='rise' else 1.5*b if s=='dun' else len(SCORE[s]['ch'])*4*b
    marks=[]
    for k in order: marks.append((t,k)); t+=ln(seq[k][0])
    t1=t; S=Song((secs or t1)+9,seed=11+i); lead=.0; S.first_swell=False; S.soft=Th['fn']=='epic'
    play=marks+[(t1,Th['loop'])]
    for t,k in play:
        if secs and t>secs: break
        s,who,*up=seq[k]; up=up[0] if up else 0
        if s=='dun': dun(S,t,b/2,up)
        elif s=='rise': (riseD if Th['fn']=='disco' else lambda S,t,d,u: rise(S,t,d,u,Th['fn']=='vow'))(S,t,ln(s),up)
        else: FN[Th['fn']](S,s,who,up,t,b)
    x=S.mix(GAIN.get(Th['fn'],{}),rt=2.6 if Th['fn'] in('epic','vow') else 1.7,wet=1 if Th['fn']!='disco' else .75); a=dict((k,t) for t,k in marks)[Th['loop']]; d=1.0
    info=dict(id=Th['id'],name=Th['name'],cue=next(q for q,k in marks if seq[k][0] in('vow5','sage','disco','apart')),loopStart=a+d,loopEnd=t1+d,marks=[(round(t,2),seq[k][0],seq[k][1]) for t,k in marks]); x=x[:int((t1+d+.6)*SR)] if not secs else x[:int(secs*SR)]; x[-2000:]*=np.linspace(1,0,2000)[:,None]
    return S,x,info
if __name__=='__main__':
    i=int(sys.argv[1]); secs=float(sys.argv[2]) if len(sys.argv)>2 else None; q=time.time(); S,x,info=theme(i,secs); I=master(x,HERE+'out/'+info['id'],-15 if S.soft else -14,gentle=S.soft); y,_=sf.read(HERE+'out/'+info['id']+'.mp3',always_2d=True); report(y)
    json.dump(info,open(HERE+'out/'+info['id']+'.json','w')) if not secs else 0; print(info,'took %.0fs'%(time.time()-q),'pre %.1f LUFS'%I[0]); print(' '.join(f'{k}:{v[0]}{v[1]:+}/{v[2]}' for k,v in S.lv.items()))
