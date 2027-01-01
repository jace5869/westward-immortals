# One battle score per arena. Each has its own scale, tempo, tunes and players, and ends on the owner's own tune (vibes.py), in its own key and colours: the main theme since 31 December 2026.
import sys
from arrange import *
from battle import TB,enc
GM.update({'perc':(128,0,0,0,.2,[]),'sitar':(0,104,-1,-.3,.25,[('hp',160,0)]),'bells':(0,14,0,.2,.45,[]),'glock':(0,9,-3,-.3,.4,[]),'mbox':(0,10,-2,.25,.4,[]),'vibes':(0,11,-2,-.35,.4,[]),'marimba':(0,12,0,.35,.25,[]),'kalimba':(0,108,-1,.3,.25,[]),'cello1':(0,42,1,.1,.35,[]),'oboe':(0,68,-1,.2,.35,[]),'eng':(0,69,0,-.15,.4,[]),'bassoon':(0,70,0,.25,.25,[]),'pan':(0,75,0,-.2,.45,[]),'crystal':(0,98,-4,.3,.5,[]),'atmos':(0,99,-4,0,.4,[]),'goblin':(0,101,-4,0,.5,[]),'sweep':(0,95,-4,0,.5,[]),'tinkle':(0,112,-4,.3,.4,[]),'low':(0,43,0,0,.2,[]),'mute':(0,59,-1,.3,.25,[])})
TG=dict(TB,**{'perc':-24,'sitar':-24.5,'bells':-25,'glock':-30,'mbox':-26,'vibes':-26,'marimba':-25,'kalimba':-26,'cello1':-23,'oboe':-24,'eng':-23,'bassoon':-26,'pan':-22,'crystal':-30,'atmos':-29,'goblin':-30,'sweep':-31,'tinkle':-30,'low':-24,'mute':-26,'shak':-22,'harp':-25.5,'koto':-24.5})
Q={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'5':[0,7],'sus':[0,5,7]}
def chord(n):
    m=re.match(r'([A-G]#?)(m|7|5|sus)?$',n); r=midi(m[1]+'2'); r=r-12 if r>45 else r; I=Q[m[2] or '']; return [r,r+7]+[r+12+i for i in I]+[r+24]
def tune(name,ch,bars):
    ch=ch.split(); L=[]; B=[b.strip() for b in bars.split('|')]; assert len(ch)==len(B),(name,len(ch),len(B))
    for i,b in enumerate(B):
        s=0
        for w in b.split(): n,l=w.split(':'); L.append([0 if n=='0' else n,float(l)]); s+=float(l)
        assert abs(s-4)<1e-6,(name,i,s)
    for c in ch: CH[c]=[('CDEFGAB'[0]) for _ in ()] or None; CHM[c]=chord(c)
    SCORE[name]={'ch':ch,'mel':L}
CHM={}
class A2(Arr):
    def open(a,sec,who,up,t,beat):
        a.sec=sec; a.who=who; a.up=up; a.t=t; a.b=beat; a.bars=[[n+up for n in CHM[c]] if c in CHM and sec!='vow5' else [midi(n)+up for n in VCH[c]] for c in SCORE[sec]['ch']]; a.N=len(a.bars); a.M=mel(sec,up); return a.N*4*beat
VCH=dict(CH)
tune('terraceA','Am C G Am F G Em Am','A5:1 C6:.5 D6:.5 E6:2|G6:1 E6:.5 D6:.5 C6:2|D6:1.5 C6:.5 B5:1 G5:1|A5:3 E5:.5 G5:.5|A5:1 C6:1 F6:1.5 E6:.5|D6:2 B5:1 D6:1|E6:1.5 D6:.5 B5:1 G5:1|A5:3 0:1')
tune('terraceB','F C G Am Dm Am E E','C6:2 F6:1 E6:.5 D6:.5|E6:3 C6:1|D6:2 B5:1 D6:1|C6:2 A5:2|F6:1.5 E6:.5 D6:1 A5:1|C6:1 E6:1 A6:2|G#5:1 B5:1 E6:1 D6:1|E6:4')
tune('flameA','A A A# A Gm A# A A','A4:.5 A4:.5 C#5:.5 D5:.5 E5:1.5 F5:.5|E5:.5 D5:.5 C#5:.5 D5:.5 E5:2|F5:1 F5:.5 E5:.5 D5:1 A#4:1|C#5:1.5 D5:.5 E5:2|G5:1 F5:.5 E5:.5 D5:1 A#4:1|D5:.5 E5:.5 F5:1 G5:.5 F5:.5 D5:1|E5:1.5 F5:.5 E5:.5 D5:.5 C#5:1|A4:3 0:1')
tune('flameB','Dm C A# A Dm Gm A A','D6:2 C6:.5 A#5:.5 A5:1|C6:2 A#5:.5 A5:.5 G5:1|A#5:1.5 A5:.5 G5:1 F5:1|E5:3 C#5:.5 E5:.5|F5:1 A5:1 D6:1.5 E6:.5|D6:1 A#5:1 G5:2|A5:.5 G5:.5 F5:.5 E5:.5 F5:.5 E5:.5 C#5:1|A5:3 0:1')
tune('palaceA','D Bm G A D F#m G A','F#5:3 E5:.5 D5:.5|B4:2 D5:1 E5:1|G5:2 F#5:1 E5:1|E5:3 A4:1|F#5:2 A5:1 B5:1|A5:2 F#5:1 E5:1|D5:1 E5:1 G5:1 B5:1|A5:4')
tune('palaceB','G A F#m Bm G E A A','B5:2 A5:1 G5:1|C#6:2 B5:1 A5:1|A5:2 F#5:1 C#5:1|D5:3 F#5:1|B5:1.5 D6:.5 B5:1 G5:1|G#5:2 B5:1 E6:1|D6:1 C#6:1 B5:1 A5:1|E6:4')
tune('bambooA','Em Em Am Em C D Em Em','E5:.5 G5:.5 A5:1 0:1 B5:.5 A5:.5|G5:1 E5:1 0:2|A5:.5 B5:.5 D6:1 B5:.5 A5:.5 G5:1|E5:3 0:1|G5:.5 A5:.5 G5:.5 E5:.5 D5:1 E5:1|F#5:1 A5:1 D5:2|E5:.5 D5:.5 B4:1 D5:.5 E5:.5 G5:1|E5:3 0:1')
tune('bambooB','C D Bm Em Am Bm Em Em','G5:2 E5:1 G5:1|A5:2 F#5:1 A5:1|B5:1.5 A5:.5 F#5:1 D5:1|E5:2 B5:2|C6:1 B5:1 A5:1 E5:1|D6:1 B5:1 F#5:2|B5:.5 A5:.5 G5:.5 E5:.5 D5:.5 E5:.5 G5:1|E5:4')
tune('courtA','C F G C Am F G C','C5:1 G5:1.5 A5:.5 G5:1|F5:1 A5:1.5 C6:.5 A5:1|G5:1 D6:1 B5:1 G5:1|E6:1 D6:.5 C6:.5 G5:2|C6:1 A5:1 E5:1 A5:1|C6:1 D6:1 F6:1 E6:.5 D6:.5|D6:1.5 C6:.5 B5:1 D6:1|C6:3 0:1')
tune('courtB','F G Em Am Dm G C G','A5:2 C6:1 F6:1|D6:2 B5:1 G5:1|B5:2 G5:1 E5:1|C6:3 B5:.5 A5:.5|F5:1 A5:1 D6:2|B5:1 D6:1 G6:2|E6:1.5 D6:.5 C6:1 G5:1|D6:3 0:1')
tune('desertA','E E F E Am F E E','E5:1 F5:.5 G#5:.5 A5:1 G#5:.5 F5:.5|E5:1 G#5:.5 F5:.5 E5:2|A5:.5 B5:.5 C6:1 B5:.5 A5:.5 G#5:.5 A5:.5|B5:3 0:1|C6:1 B5:.5 A5:.5 B5:.5 A5:.5 G#5:1|A5:.5 G#5:.5 F5:.5 G#5:.5 A5:1 F5:1|G#5:.5 F5:.5 E5:.5 D5:.5 F5:.5 E5:.5 D5:1|E5:3 0:1')
tune('desertB','Am G F E Am Dm E E','E6:2 D6:.5 C6:.5 B5:1|D6:2 C6:.5 B5:.5 A5:1|C6:1.5 B5:.5 A5:.5 G#5:.5 A5:1|B5:3 G#5:1|A5:.5 C6:.5 E6:1 D6:.5 C6:.5 A5:1|F6:1.5 E6:.5 D6:1 A5:1|G#5:.5 A5:.5 B5:.5 C6:.5 B5:.5 A5:.5 G#5:1|E5:3 0:1')
tune('snowA','Dm C A# Dm F C Gm A','D5:2 F5:1 A5:1|G5:2 E5:1 C5:1|D5:1.5 F5:.5 A#5:1 A5:1|A5:4|C6:2 A5:1 F5:1|G5:2 C6:1 E5:1|A#5:1 A5:1 G5:1 D5:1|E5:3 0:1')
tune('snowB','A# C Dm F Gm A# A Dm','D6:3 C6:1|E6:2 C6:1 G5:1|F6:2 D6:1 A5:1|C6:3 A5:1|A#5:1 D6:1 G6:2|F6:1 D6:1 A#5:1 F5:1|E6:2 C#6:1 A5:1|D6:4')
tune('websA','Bm F# Bm C Em Bm C F#','B5:.5 F#5:.5 B5:.5 A#5:.5 B5:1 D6:1|C#6:.5 A#5:.5 F#5:1 0:2|B5:.5 F#5:.5 B5:.5 C#6:.5 D6:.5 E6:.5 F#6:1|E6:1 C6:1 G5:2|G5:.5 B5:.5 E6:1 D6:.5 B5:.5 G5:1|F#5:.5 B5:.5 D6:1 C#6:.5 B5:.5 F#5:1|G5:1 C6:1 E6:1 C6:1|A#5:3 0:1')
tune('websB','G Em F# Bm G C F# F#','D6:3 B5:1|G5:3 B5:1|C#6:1.5 D6:.5 C#6:1 A#5:1|B5:4|D6:1 G6:1 F#6:1 D6:1|E6:1 C6:1 G5:1 C6:1|A#5:1 C#6:1 E6:1 C#6:1|F#6:3 0:1')
tune('marketA','G G C D G Em C G','D5:.5 E5:.5 G5:1 A5:.5 B5:.5 A5:1|G5:.5 A5:.5 B5:.5 D6:.5 B5:2|E6:1 D6:.5 B5:.5 C6:.5 B5:.5 A5:1|A5:.5 B5:.5 A5:.5 G5:.5 D5:2|G5:.5 A5:.5 B5:1 D6:.5 E6:.5 D6:1|B5:.5 D6:.5 E6:.5 G6:.5 E6:2|C6:.5 E6:.5 D6:.5 C6:.5 B5:.5 A5:.5 B5:.5 A5:.5|G5:3 0:1')
tune('marketB','C D Bm Em C G Am D','E6:1.5 D6:.5 C6:1 G5:1|F#6:1.5 E6:.5 D6:1 A5:1|D6:1 B5:1 F#5:1 B5:1|G5:1 B5:1 E6:2|G6:1 E6:1 C6:1 E6:1|D6:1 B5:1 G5:1 B5:1|C6:.5 B5:.5 A5:.5 C6:.5 E6:1 C6:1|D6:.5 E6:.5 F#6:.5 E6:.5 D6:1 A5:1')
tune('hellA','Dm D# Dm Cm Dm Gm D# Dm','D5:2 D#5:1 D5:1|G5:2 F5:1 D#5:1|D5:1 F5:1 A5:1.5 G5:.5|G5:2 D#5:1 C5:1|D5:1.5 A5:.5 A5:2|A#5:2 A5:1 G5:1|G5:1 F5:1 D#5:1 A#4:1|D5:4')
tune('hellB','Gm Dm D# A# Gm Cm A A','D6:3 C6:.5 A#5:.5|A5:3 F5:1|G5:1 A#5:1 D#6:1.5 D6:.5|D6:2 A#5:2|A#5:1 D6:1 G6:1 F6:1|D#6:2 C6:1 G5:1|C#6:2 E6:1 C#6:1|A5:3 0:1')
tune('bossA','Dm Dm A# A Dm F Gm A','D5:.5 D5:.5 F5:.5 D5:.5 A5:2|G#5:.5 A5:.5 F5:1 D5:2|A#5:1.5 A5:.5 F5:1 D5:1|E5:1 C#5:1 A4:2|D5:.5 D5:.5 F5:.5 A5:.5 D6:2|C6:1 A5:1 F5:2|A#5:1 D6:1 G5:1 A#5:1|A5:3 0:1')
tune('bossB','A# C Dm Dm Gm D# A A','D6:2 F6:1 D6:1|E6:2 C6:1 G5:1|F6:1.5 E6:.5 D6:1 A5:1|D6:3 0:1|G6:2 D6:1 A#5:1|D#6:2 A#5:1 G5:1|E6:1 C#6:1 A5:1 C#6:1|E6:3 0:1')
# the main theme as a chorus, in A minor (each place moves it to its own key): note for note where the pace allows it, at half speed in the fast scores
_c='A5:.5 A5:.5 A5:.5 G5:.25 E5:.25 G5:.25 E5:.25 D5:.25 E5:.25 '; _a='C5:.5 C5:.5 C5:.5 A4:.5 D5:.25 E5:.25 D5:.25 C5:.25 A4:1'
tune('vibesF','Am F C Am Am G F Am','|'.join([_c+'C5:.5 D5:.25 E5:.25',_c+'C5:1',_c+'C5:.5 G5:.25 A5:.25',_a,_c+'C5:.5 G5:.25 A5:.25',_c+'G5:.5 D5:.25 E5:.25',_c+'C5:.5 D5:.25 A5:.25','C5:.5 C5:.5 C5:.5 D5:.5 D5:.25 E5:.25 D5:.25 C5:.25 A4:1']))
_s='A5:.5 A5:.5 A5:.5 G5:.5 G5:.5 D5:.5 ' # the same bars for players who need time to speak: the strong notes only
tune('vibesS','Am F C Am Am G F Am','|'.join([_s+'C5:1',_s+'C5:1',_s+'C5:.5 G5:.5','C5:1.5 A4:.5 D5:1 A4:1',_s+'C5:.5 G5:.5',_s+'G5:1',_s+'C5:1','C5:1.5 D5:.5 D5:1 A4:1']))
SLOW=('choir','ooh','horn','tpt','tbn','brass','vln2','vcl','cello1','eng','mute')
bass=lambda C:C[0]%12+36+(12 if C[0]%12<4 else 0)
def lead(a,L,M):
    for ins,v,o,*r in L:
        if ins=='eh': a.eh(M,v,o)
        elif ins in('dizi','shak','suona','pan','eng','oboe','cello1'): a.bend(ins,M,v,o,.95,.28 if ins=='suona' else .2,1.3)
        else: a.play(ins,M,v,o,1.02 if ins in('choir','ooh') else .95)
def trill(S,ins,M,t,b,v): # long notes on plucked strings keep ringing
    for p,l,m in M:
        if m and l>=1.5: [S.note(ins,m,t+(p+z/6)*b,.08,v*(.55+.45*np.sin(np.pi*z/(l*6)))) for z in range(1,int(l*6)-1)]
# ---- how each place moves: g(S, a, bar, eighth, time, chord, beat, x) with x = how full the band is, 0..1
def g_terrace(S,a,i,k,q,C,b,x):
    A=near(C,57+a.up,86+a.up); L=near(C,40+a.up,57+a.up); r=bass(C)
    for z in(0,1): j=k*2+z; S.pluck(A[[0,2,3,5,4,6,5,3][j%8]%len(A)],q+z*b/4,.4 if j%4==0 else .24,0,-.45+.1*k); S.note('pipa',A[[1,3,2,4][j%4]],q+z*b/4,.1,(.5 if j%4==0 else .34)*x)
    if k%2==0: S.note('harp',A[[1,3,4,3][k//2]%len(A)],q,b,.42)
    if k in(0,3,6): S.note('taiko',43,q,.5,(.95 if k==0 else .7)*x+.05); S.spic('c',L[[0,2,1][(0,3,6).index(k)]%len(L)],q,.6*x,.35)
    if k in(1,2,4,5,7): S.spic('c',L[[1,2,0,2,1][(1,2,4,5,7).index(k)]%len(L)],q,.36*x,.35)
    if k==0: S.hit('bd',q,.55*x,1.05,1.4); S.note('timp',r,q,b,.7*x); S.note('perc',81,q,.3,.4)
    if k in(2,6) and x>.7: S.note('kit',38,q,.2,.6); S.note('taiko',50,q,.3,.45)
    if k==7 and x>.6: S.note('taiko',48,q,.2,.5); S.note('taiko',50,q+b/4,.2,.6)
    if k==0 and i%4==0: S.hit('sus' if x<.8 else 'crash2',q,.28*x+.1)
def g_flame(S,a,i,k,q,C,b,x):
    L=near(C,38+a.up,56+a.up); r=bass(C)
    if k in(0,3,6): S.note('taiko',41,q,.5,.6+.4*x); S.hit('bd',q,.75*x+.15,1.1,1); S.note('timp',r,q,b*.5,.85); S.chord('tbn',L[:2],q,b*.4,.9); S.chord('brass',near(C,45+a.up,60+a.up),q,b*.35,.75*x+.1)
    for z in(0,1):
        j=k*2+z; S.spic('c',L[[0,0,1,0,0,1,0,2,0,0,1,0,2,1,0,1][(j+8*(i%2))%16]%len(L)],q+z*b/4,.7 if j%4==0 else .42,.35); S.note('taiko',[45,52,48,55][j%4],q+z*b/4,.2,(.34 if z else .5)*x)
        if x>.6: S.note('perc',[62,63,64,62][j%4],q+z*b/4,.1,.55 if j%3==0 else .35)
    if k in(2,5,7) and x>.5: S.hit('luo',q,.12,.9)
    if k==4 and x>.7: S.note('kit',38,q,.2,.9)
    if k==0 and i%4==0: S.hit('crash2',q,.4*x); S.hit('luoB',q,.3)
def g_palace(S,a,i,k,q,C,b,x):
    A=near(C,57+a.up,91+a.up); L=near(C,45+a.up,64+a.up); r=bass(C)
    for z in(0,1): j=k*2+z; S.note('harp',A[[0,2,4,5,7,5,4,2,1,3,5,6,8,6,5,3][j+8*0 if j<16 else 0]%len(A)],q+z*b/4,.5,.5+.15*(j%4==0)); S.note('cel',A[[4,6,5,7][j%4]%len(A)],q+z*b/4,.3,.34*x)
    if k%2==0: S.note('vibes',A[[2,4,3,5][k//2]],q,b,.45); S.pluck(L[k//2%len(L)]+12,q,.34,1,-.3)
    if k==0: S.note('timp',r,q,b*2,.6*x+.2); S.note('taiko',41,q,.8,.7*x+.1); S.hit('sus',q,.1); S.note('sweep',C[0]%12+48,q,4*b,.5)
    if k==4: S.note('taiko',43,q,.6,.5*x); S.note('timp',r,q,b,.4*x)
    if k in(3,6,7) and x>.6: S.note('taiko',48,q,.4,.4*x); S.note('perc',81,q,.2,.4)
    if x>.75: S.spic('c',near(C,40+a.up,57+a.up)[k%2],q,.4,.3); S.note('kit',38,q,.1,.42) if k%4==2 else None
    if k==0 and i%4==0 and x>.5: S.hit('gong',q,.3,1.2,5)
def g_bamboo(S,a,i,k,q,C,b,x):
    A=near([64+a.up,67+a.up,69+a.up,71+a.up,74+a.up],52+a.up,84+a.up); r=bass(C)
    if k in(0,3,6): S.pluck(A[[2,4,5][(0,3,6).index(k)]],q,.55,0,.3); S.note('muyu',72,q,.2,.8)
    if k in(1,4,5,7): S.note('wood',[79,76][k%2],q,.1,.5*x+.15); S.note('marimba',A[[1,3,4,6][(1,4,5,7).index(k)]],q,.2,.5)
    if k in(0,): S.note('taiko',41,q,.8,.85*x+.1); S.note('low',r-12 if r>=40 else r,q,b*1.5,.8)
    if k==5: S.note('taiko',43,q,.5,.6*x); S.note('low',r-12 if r>=40 else r,q,b*.8,.55)
    if k==3 and x>.5: S.note('taiko',48,q,.3,.5*x)
    for z in(0,1):
        if x>.55: S.note('perc',[70,82][z],q+z*b/4,.05,.34 if (k*2+z)%4 else .5)
        if x>.75: S.spic('a',near(C,55+a.up,70+a.up)[(k+z)%3%len(near(C,55+a.up,70+a.up))],q+z*b/4,.3 if z else .42,.2)
    if x>.8 and k in(2,6): S.note('kit',38,q,.1,.5); S.note('perc',75,q,.1,.7)
    if i%4==3 and k==6: S.gliss(A[-9:],q,b*.8,.4)
def g_court(S,a,i,k,q,C,b,x):
    L=near(C,40+a.up,57+a.up); A=near(C,60+a.up,88+a.up); r=bass(C)
    if k in(0,4): S.note('timp',r if k==0 else r-5,q,b,.95*x); S.hit('bd',q,.6*x,1.05,1.4); S.note('taiko',41,q,.6,.8*x)
    if k in(2,6): S.note('kit',38,q,.2,.7*x); S.note('taiko',48,q,.4,.4*x)
    if k in(3,7): [S.note('kit',38,q+z*b/6,.1,.4*x) for z in(0,1,2)]
    for z in(0,1): j=k*2+z; S.note('yang',A[[0,2,4,2,1,3,5,3][j%8]%len(A)],q+z*b/4,.2,.6 if j%4==0 else .42); S.spic('v',A[[1,2,3,2][j%4]],q+z*b/4,(.36 if j%4==0 else .24)*x,-.35)
    if k==0: S.note('bells',C[2]%12+60,q,b*3,.7); S.chord('organ',near(C,48+a.up,64+a.up),q,b*4,.4*x)
    if k%2==0: S.spic('c',L[[0,2,1,2][k//2]%len(L)],q,.6*x,.35); S.pluck(A[k//2],q,.4,0,-.4)
    if k==0 and i%4==0: S.hit('crash',q,.42*x); S.hit('gong',q,.35,1.1,5)
def g_desert(S,a,i,k,q,C,b,x):
    r=bass(C); A=near([64+a.up,65+a.up,68+a.up,69+a.up,71+a.up] if not a.sec.startswith('vibes') else C,55+a.up,84+a.up); L=near(C,40+a.up,57+a.up)
    D={0:1,1:0,3:0,4:1,6:0}; # maqsum: doum tek . tek doum . tek .
    if k in D:
        if D[k]: S.note('taiko',43,q,.5,.85*x+.12); S.note('perc',64,q,.3,.95); S.hit('bd',q,.35*x,1.2,.8)
        else: S.note('perc',62,q,.1,.95); S.note('perc',60,q,.1,.7)
    for z in(0,1): S.note('perc',54 if (k*2+z)%4==2 else 70,q+z*b/4,.05,.5 if z==0 else .34)
    if x>.6 and k in(2,6): S.note('perc',39,q,.1,.75); S.note('perc',39,q+.012,.1,.5)
    S.note('pipa',A[[0,3,1,4,2,5,3,1][k]%len(A)],q,.2,.55); S.note('sitar',(r+12) if k in(0,4) else r+19,q,b*.9,.6 if k in(0,3,4,6) else .34)
    if k==0: S.note('low',r-12 if r>=40 else r,q,b*3.8,.7)
    if x>.7: [S.spic('c',L[[0,0,1,0][z+2*(k%2)]%len(L)],q+z*b/4,.55 if (k,z) in((0,0),(3,0),(6,0)) else .3,.35) for z in(0,1)]
    if x>.8 and i%2 and k>5: [S.note('perc',[61,60,62][z],q+z*b/6,.08,.6+.1*z) for z in(0,1,2)]
def g_snow(S,a,i,k,q,C,b,x):
    r=bass(C); A=near(C,64+a.up,94+a.up); L=near(C,38+a.up,55+a.up)
    # hooves: one, two-and, one, two-and
    if k%2==0: S.note('taiko',43 if k%4==0 else 45,q,.3,.75*x+.1); S.note('timp',r,q,b*.4,.5*x)
    else: S.note('taiko',48,q,.2,.5*x); S.note('taiko',48,q+b/4,.2,.62*x)
    if k in(0,2,3,4,6,7): S.spic('c',L[[0,0,1,2,0,0,1,2][k]%len(L)],q,.62*x+.08,.35); S.spic('c',L[0],q+b/4,.34*x,.35)
    S.note('cel',A[[5,3,6,4,7,5,6,4][k]%len(A)],q,b*.8,.55); S.note('crystal',A[[2,4][k%2]],q,b,.4) if k%4==0 else None
    if k==0: S.note('perc',83,q,.2,.6); S.note('cb',r-12 if r>=40 else r,q,b*3.9,.8); S.note('glock',A[4%len(A)],q,b,.45)
    if x>.7 and k in(2,6): S.note('kit',38,q,.2,.75); 
    if x>.7 and k==0: S.hit('bd',q,.6,1.05,1.5)
    if k==0 and i%4==0: S.hit('sus' if x<.7 else 'crash2',q,.25+.15*x)
def g_webs(S,a,i,k,q,C,b,x):
    r=bass(C); A=near(C,59+a.up,86+a.up); L=near(C,40+a.up,59+a.up)
    S.note('pizz',L[[0,2,1,3,0,2,3,1][k]%len(L)],q,.2,.75 if k%4==0 else .5); S.note('pizz',L[1%len(L)]+12,q+b/4,.15,.36*x)
    S.note('mbox',A[[0,3,1,4,2,5,1,3][k]%len(A)],q,b*.7,.62); 
    if k in(3,7): S.note('marimba',A[2],q,.1,.5); S.note('marimba',A[1],q+b/4,.1,.4)
    for z in(0,1): S.spic('v',near(C,66+a.up,84+a.up)[(k*2+z)%3%len(near(C,66+a.up,84+a.up))],q+z*b/4,(.34 if z==0 else .22)*x,-.35)
    if k in(0,3,6): S.note('taiko',41 if k==0 else 48,q,.4,.75*x+.05); S.note('bassoon',r,q,b*.35,.7)
    if x>.6: [S.note('perc',[42,70][z],q+z*b/4,.04,.34) for z in(0,1)]
    if x>.7 and k in(2,6): S.note('perc',85,q,.1,.8); S.note('kit',38,q,.1,.6)
    if k==0: S.note('goblin',r+24,q,4*b,.45); S.note('low',r-12 if r>=40 else r,q,b*2,.7)
    if i%4==3 and k==4: S.note('perc',84,q,1,.5)
def g_market(S,a,i,k,q,C,b,x):
    r=bass(C); A=near([62+a.up,64+a.up,67+a.up,69+a.up,71+a.up],62+a.up,88+a.up); L=near(C,43+a.up,60+a.up)
    # the lion drum: long, long, short-short-long
    P=[(0,1),(2,.8),(4,.7),(5,.6),(6,1)]
    for p,v in P:
        if k==p: S.note('taiko',43,q,.4,v*x+.05); S.note('timp',r,q,b*.5,.5*v*x)
    if k in(1,3,7): S.note('taiko',52,q,.2,.45*x); S.note('taiko',52,q+b/4,.2,.55*x)
    if k%2==0: S.hit('luo',q,(.26 if k in(0,6) else .13)*x+.03,1.06); S.note('kit',52,q,.3,.45*x)
    else: S.hit('luo',q,.05*x,1.3)
    S.note('perc',76 if k%2==0 else 77,q,.1,.7); S.note('perc',85,q+b/4,.05,.4*x) if k%2 else None
    for z in(0,1): j=k*2+z; S.note('pipa',A[[0,2,1,3,2,4,3,5][j%8]],q+z*b/4,.1,.6 if j%4==0 else .4); 
    if k%2==0: S.note('yang',A[[1,3,2,4][k//2]],q,.3,.6); S.note('low',(r if k%4==0 else r+7)-12,q,b*.8,.75)
    if x>.7: S.spic('a',near(C,57+a.up,74+a.up)[k%3],q,.5 if k%2 else .3,.2)
    if k==0 and i%4==0: S.hit('crash2',q,.4*x); S.hit('luoB',q,.35)
    if i%8==7 and k>3: [S.note('taiko',[52,50][z],q+z*b/4,.2,.5+.12*(k-4)) for z in(0,1)]
def g_hell(S,a,i,k,q,C,b,x):
    r=bass(C); L=near(C,33+a.up,53+a.up)
    if k==0: S.note('taiko',38,q,1,1*x+.1 if x<.9 else 1); S.hit('bd',q,.9*x+.1,.9,2.5); S.note('bells',(C[0]%12)+48,q,b*4,.8); S.chord('organ',near(C,38+a.up,58+a.up),q,b*4,.6*x+.15)
    if k==3: S.note('taiko',41,q,.8,.75*x); S.hit('bd',q,.5*x,.95,1.6)
    if k==4: S.note('timp',r,q,b*2,.9*x); S.note('taiko',38,q,.8,.7*x)
    if k in(6,7): S.note('taiko',43,q,.5,(.5+.15*(k-6))*x)
    if k%2==0: S.note('muyu',60,q,.2,.8); S.note('perc',[56,67][k%4//2],q,.1,.16)
    if x>.5: S.chord('choir',near(C,45+a.up,58+a.up),q,b*.42,.85 if k in(0,3,6) else .4)
    for z in(0,1): S.spic('c',L[[0,0,1,0][(k*2+z)%4]%len(L)],q+z*b/4,(.65 if (k*2+z)%4==0 else .36)*x,.35)
    if k in(0,4): S.chord('tbn',L[:3],q,b*1.8,.8*x+.1); S.note('tuba',L[0],q,b*1.8,.8*x+.1)
    if k==0 and i%2==0: S.hit('gong2',q,.4,.8,6)
    if x>.8 and k==2: S.note('perc',58,q,.4,.25)
def g_boss(S,a,i,k,q,C,b,x):
    r=bass(C); L=near(C,38+a.up,56+a.up); A=near(C,57+a.up,81+a.up)
    for z in(0,1): j=k*2+z; S.spic('c',L[[0,0,2,0,0,1,0,2,0,0,2,0,1,0,2,1][j]%len(L)],q+z*b/4,.85 if j in(0,3,6,8,11,14) else .5,.35); S.spic('a',L[[1,2][z]%len(L)]+12,q+z*b/4,.4,-.2); S.note('taiko',[45,52,48,52][j%4],q+z*b/4,.2,.42 if z else .62)
    if k in(0,3,6): S.note('taiko',41,q,.5,1); S.hit('bd',q,.8,1.1,1); S.chord('brass',near(C,45+a.up,62+a.up),q,b*.4,.95); S.chord('tbn',L[:2],q,b*.45,1); S.note('tuba',L[0]-12 if L[0]>=40 else L[0],q,b*.5,1)
    if k in(2,6): S.note('kit',38,q,.2,1); S.note('timp',r,q,b*.5,.8)
    if k==0: S.chord('choir',near(C,50+a.up,67+a.up),q,b*1.4,1); S.note('timp',r,q,b,1)
    if k==4: S.chord('choir',near(C,50+a.up,67+a.up),q,b*.5,.9)
    if k==0 and i%4==0: S.hit('crash' if i==0 else 'crash2',q,.5); S.hit('gong2',q,.3,.9,4)
    if k==7: S.hit('luo',q,.2,.8)
# ---- who plays what. A = the place's own tune, B = its answer, A2 = the tune again with everybody, V = the title melody in this place's colours
P={
 'terrace':dict(bpm=126,g=g_terrace,up=0,A=[('dizi',.95,0),('pipa',.75,-12),('horn',.6,-24)],B=[('eh',1.2,0),('vln1',.75,0),('ooh',.8,-12)],A2=[('dizi',.7,0),('vln1',.95,0),('vln2',.85,-12),('horn',1,-12),('tpt',.75,-12),('choir',.8,-12)],V=[('eh',1.15,0),('dizi',.5,0),('vln1',.9,0),('horn',.95,-24),('choir',.9,-12),('pipa',.8,-12)],pads=[('slow',52,69,.5)],rt=2.5),
 'flame':dict(bpm=134,g=g_flame,up=0,A=[('suona',.95,0),('mute',.8,0),('horn',.8,-12)],B=[('eh',1.25,0),('vln1',.8,0),('horn',.9,-12),('choir',.8,-12)],A2=[('suona',.95,0),('tpt',.95,0),('tbn',.9,-12),('vln1',.8,12),('choir',.9,0)],V=[('suona',.8,-12),('eh',1.1,0),('tpt',.95,-12),('horn',.9,-24),('vln1',.9,0),('choir',.9,-12)],pads=[('trem',55,70,.45),('choir',50,62,.5)]),
 'palace':dict(bpm=100,g=g_palace,up=2,A=[('ooh',1,0),('horn',.75,-12),('cel',.6,12)],B=[('eh',1.2,0),('vln1',.75,0),('ooh',.8,-12)],A2=[('dizi',.8,12),('horn',.95,-12),('vln1',.9,0),('vln2',.8,-12),('choir',.9,0),('cel',.7,12)],V=[('eh',1.1,0),('vln1',.85,0),('ooh',.95,-12),('horn',.8,-24),('choir',.85,-12),('cel',.7,0)],pads=[('slow',52,69,.55),('ooh',54,66,.4)],rt=2.9),
 'bamboo':dict(bpm=118,g=g_bamboo,up=-5,A=[('shak',.95,0)],B=[('dizi',.9,0),('eng',.55,-12)],A2=[('dizi',.95,0),('koto',.9,0),('vln2',.6,-12),('eh',.7,-12)],V=[('dizi',.9,0),('eh',1.0,-12),('koto',.8,0),('vln1',.65,0)],pads=[('trem',50,64,.32)],rt=2.4),
 'court':dict(bpm=112,g=g_court,up=0,A=[('tpt',.95,0),('horn',.9,-12),('yang',.7,0)],B=[('vln1',.95,0),('vln2',.85,-12),('choir',.95,-12),('horn',.8,-12)],A2=[('tpt',1,0),('suona',.7,0),('horn',1,-12),('choir',1,0),('vln1',.95,12),('brass',.8,-12)],V=[('tpt',.9,-12),('vln1',.95,0),('vln2',.85,-12),('choir',1,-12),('horn',.95,-24),('eh',1,0),('brass',.7,-12)],pads=[('choir',55,69,.6),('slow',52,67,.4),('tbn',43,56,.55)],rt=2.8),
 'desert':dict(bpm=126,g=g_desert,up=0,A=[('eng',.95,0),('pipa',.85,0)],B=[('eh',1.25,0),('sitar',.7,-12)],A2=[('suona',.9,0),('pipa',.95,0),('vln1',.85,0),('vln2',.8,-12),('eh',.9,-12)],V=[('eh',1.15,0),('eng',.7,-12),('vln1',.8,0),('horn',.75,-24),('pipa',.8,0)],pads=[('trem',52,66,.32)],rt=1.8),
 'snow':dict(bpm=104,g=g_snow,up=-7,A=[('horn',.95,-12),('cello1',.9,-12)],B=[('eh',1.2,0),('vln1',.8,0),('ooh',.8,-12)],A2=[('vln1',.95,0),('vln2',.85,-12),('horn',1,-12),('choir',.95,0),('tpt',.8,0)],V=[('eh',1.2,0),('vln1',.9,12),('horn',.95,-12),('choir',.95,0),('cello1',.8,-12)],pads=[('slow',50,67,.55),('choir',45,57,.45)],rt=3.0),
 'webs':dict(bpm=122,g=g_webs,up=2,A=[('oboe',.9,0),('mbox',.6,0)],B=[('ooh',1,0),('vln1',.6,0)],A2=[('vln1',.9,0),('oboe',.85,-12),('choir',.8,-12),('eh',.9,0)],V=[('eh',1.1,0),('ooh',1,-12),('vln1',.8,0),('oboe',.7,-12),('mbox',.7,0)],pads=[('trem',54,69,.42),('ooh',54,66,.35)],rt=2.7),
 'market':dict(bpm=140,g=g_market,up=-5,A=[('dizi',.95,12),('pipa',.9,0),('eh',.8,0)],B=[('suona',.85,0),('yang',.8,0),('vln2',.7,-12)],A2=[('suona',.95,0),('dizi',.8,12),('pipa',1,0),('vln1',.85,0),('tpt',.7,-12)],V=[('suona',.7,0),('eh',1.1,0),('dizi',.7,12),('vln1',.85,0),('pipa',.9,0),('horn',.8,-12)],pads=[('vla',55,69,.45)],rt=1.6),
 'hell':dict(bpm=92,g=g_hell,up=-7,A=[('choir',1,-12),('tbn',.9,-24),('eng',.8,-12)],B=[('eh',1.25,0),('choir',.9,-12),('vln1',.6,0)],A2=[('suona',.85,0),('choir',1,0),('horn',1,-12),('tbn',1,-24),('vln1',.8,0)],V=[('eh',1.2,0),('choir',1,0),('horn',1,-12),('tpt',.85,0),('tbn',.9,-12)],pads=[('trem',45,60,.5),('choir',41,53,.6)],rt=3.2),
 'boss':dict(bpm=148,g=g_boss,up=5,A=[('horn',1,-12),('tbn',1,-12),('suona',.8,0)],B=[('choir',1,-12),('vln1',.95,0),('tpt',.9,-12),('horn',.9,-12)],A2=[('tpt',1,0),('horn',1,-12),('tbn',1,-12),('choir',1,0),('vln1',.9,12),('suona',.8,0)],V=[('choir',1,-12),('horn',1,-12),('tpt',.95,-12),('tbn',1,-24),('vln1',.95,0),('eh',1.1,0),('suona',.8,-12)],pads=[('trem',57,74,.5),('tbn',43,55,.6)],rt=1.9),
}
def section(S,id,kind,t,b): # I = the main theme on one player, V1 = the theme, lighter, V = the theme with everybody, A and B = the place's own tunes, K = a breath
    c=P[id]; g=c['g']; x={'I':.45,'V1':.78,'A':.78,'B':.85,'K':.4,'V':1}[kind]; his=kind in('I','V','V1'); src='vibesF' if his else id+('A' if kind=='A' else 'B'); up=c['up'] if his else 0
    a=A2(S); T=a.open(src,kind,up,t,b); n={'I':4,'K':4}.get(kind,a.N); a.bars=a.bars[:n]; a.N=n; T=n*4*b
    if his:
        W=[q for q in c['V'] if kind=='V' or q[0] not in('choir','tbn','brass','tpt')]; L=[m for m in a.M if m[0]<n*4]; sl=[m for m in mel('vibesS',up) if m[0]<n*4]; o=12 if c['up']<-4 else 0
        if kind=='I': W=[(c['B'][0][0] if c['B'][0][0] not in SLOW else 'eh',.85,0)]
        lead(a,[q for q in W if q[0] not in SLOW and q[0]!='pipa'],L); lead(a,[q for q in W if q[0] in SLOW],sl)
        a.play('pipa',L,.95 if kind!='I' else .8,0,.9); [S.pluck(m+o,t+p*b,(.55 if kind!='I' else .62)*(1.1 if p%1==0 else .9),0,-.2) for p,l,m in L] # always there, as in the title music, so that it is the same tune on every map
    elif kind in('A','B'):
        lead(a,c[kind],a.M)
        for ins,*_ in c[kind]:
            if ins in('pipa','yang','koto','sitar'): trill(S,ins,a.M,t,b,.6)
    elif kind=='K':
        L=[m for m in a.M if m[0]<16]; ins=c['B'][0][0] if id!='boss' else 'choir'; lead(a,[(ins,.85,0)],L)
    for ins,lo,hi,v in c['pads']: a.pads(ins,lo,hi,v*(1 if kind!='I' else .7))
    if kind in('V','B') and id not in('bamboo','desert','market'): a.roots('cb',.8,0,2); a.play('vcl',[(p,l,under(m,a.bars[int(p//4)])) for p,l,m in (mel('vibesS',up) if his else a.M) if m],.55,-12)
    if kind=='V' and id not in('bamboo','desert','palace','webs','snow'): a.roots('tuba',.75,0,2)
    if kind=='I' : S.hit('gong' if id not in('hell','boss') else 'gong2',t,.5,1.05,6)
    def f(i,k,q,C):
        y=x if kind!='I' else .3+.12*i; g(S,a,i,k,q,C,b,y)
        if i==a.N-1 and k==4 and kind in('I','V1','A','B','K'): S.cresc('1.5',q+2*b,.35 if kind!='K' else .5)
    a.each8(f)
    if kind=='K': a.drumroll(t+T-4*b,4*b-.05,.15,.95,ins='taiko',m=48); a.drumroll(t+T-2*b,2*b-.05,.2,.9,ins='timp',m=bass(a.bars[-1]))
    if id in('desert','snow','terrace'): S.wind(t,T*.97,.05 if kind in('I','K') else .03)
    return T
def song(id):
    c=P[id]; b=60/c['bpm']; F=['I','V1','A','V','B','K','V'] if id!='boss' else ['I','V','A','B','V']; t=.05; marks=[]
    for k in F: marks.append((t,k)); t+=(4 if k in('I','K') else 8)*4*b
    S=Song(t+9,seed=sum(map(ord,id))); loop=1 # after the end it goes back to the tune, not to the opening
    for q,k in marks+[(t,F[loop])]:
        if k==F[loop]: # the players start the tune exactly alike each time, so that the end can melt into the beginning
            S.rng=np.random.default_rng(5)
            for z in(ZI,ZS,VN,SV,SA,SC): z.rr=0
        section(S,id,k,q,b)
    x=S.mix(TG,rt=c.get('rt',2.),wet=.85); d=1.; g=lambda k:next((q for q,n in marks if n==k),marks[0][0]); info=dict(id='a_'+id,a=round(marks[loop][0]+d,4),b=round(t+d,4),surge=round(g('V') if id!='boss' else g('B'),4),verse=.05,marks=[(round(q,2),k) for q,k in marks]); x=x[:int((t+d+.6)*SR)]; x[-2000:]*=np.linspace(1,0,2000)[:,None]; return S,x,info
if __name__=='__main__':
    for w in sys.argv[1:]:
        q=time.time(); S,x,info=song(w); i,j,n=int(info['a']*SR),int(info['b']*SR),int(.9*SR); u=np.linspace(0,1,n)[:,None]; u=u*u*(3-2*u); print('alike at the join %.2f'%np.corrcoef(x[j-n//2:j].mean(1),x[i-n//2:i].mean(1))[0,1]); x[j-n:j]=x[j-n:j]*(1-u)+x[i-n:i]*u; m=min(len(x)-j,SR//2); x[j:j+m]=x[i:i+m] # the end melts into the loop's start, so the jump back cannot click
        master(x,HERE+'out/a_'+w,-13.5 if w!='palace' else -14,112); json.dump(info,open(HERE+f'out/a_{w}.json','w')); y,_=sf.read(HERE+f'out/a_{w}.mp3',always_2d=True); print('==',w,'%.0fs'%(time.time()-q),'len %.1f'%(len(y)/SR),info,flush=True); report(y,8); print(' '.join(f'{k}:{v[0]}{v[1]:+}/{v[2]}' for k,v in S.lv.items()),flush=True)
