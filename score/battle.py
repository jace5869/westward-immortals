from arrange import *
BPM=124
def fight(S,sec,who,up,t,b):
    a=Arr(S); T=a.open(sec,who,up,t,b); M=a.M
    if sec=='call': # dun ... dun ... dun ... DUNNNN, then the swirl with room around it
        H=SCORE['call']['beats']; q=t; g=4*b/3
        for j in range(4):
            e=j==3; d=b*2.3 if e else b*.5; z=q+j*g; ms=[midi(n) for n in CH[H[3]]] if e else [midi(H[j])+k for k in (0,7,12,19)]; v0=1 if e else .86
            for ins,o,v in (('tbn',0,1),('horn',0,1),('horn',12,.9),('tuba',-12,1),('tpt',12,.8),('brass',0,.9)): S.chord(ins,[m+o for m in ms[:4 if ins!='tuba' else 1]],z,d,v*v0)
            S.chord('vln1',[m+24 for m in ms[:3]],z,d,v0); S.chord('vcl',ms[:3],z,d,v0); S.chord('vla',[m+12 for m in ms[:3]],z,d,v0); S.note('cb',ms[0]-12 if ms[0]>=40 else ms[0],z,d,v0); S.hit('bd',z,1.25 if e else .95,1); S.note('taiko',41,z,.8,v0); S.note('timp',ms[0] if ms[0]>38 else ms[0]+12,z,b,v0); S.hit('luoB' if e else 'luo',z,.4 if e else .14)
            if e: S.hit('crash',z,.6); S.hit('gong',z,.65,1,5); S.chord('choir',near(ms,57,76),z,b*2.6,.95)
            else: S.gaps.append((z+b*.62,z+g-.012,-8))
        sw=[x for x in M if x[2]]; pr=None # woo do woo do wooo: reed horn and trumpet, plain and loud
        for p,l,m in sw:
            z=q+p*b; d=min(l,3.7)*b*.95; S.solo('suona',m,z,d,1,pr,.3,6,1.5); pr=m; S.note('tpt',m,z,d,.95); S.note('tpt',m-12,z,d,1); S.note('horn',m-12,z,d,.9); S.note('vln1',m,z,d,.8)
        S.erhu([(q+p*b,min(l,3.7)*b,m) for p,l,m in sw],1.3)
        # the crescendo: one long rise into the chorus
        c=q+8*b; L=3.9*b
        for i in range(8): x=i/8; S.chord('trem',near([52,56,59,64],52,64+int(x*20)),c+x*L,L/8*1.05,.18+.7*x); S.note('cb',40,c+x*L,L/8,.3+.6*x); S.chord('tbn',[52,56,59],c+x*L,L/8*1.04,.25+.6*x) if i>2 else None
        S.chord('choir',[64,68,71,76],c+L*.35,L*.65,.75); n=34
        for i in range(n): x=i/n; S.note('timp',40,c+x*L,.12,.1+.85*x**1.5,.004); S.note('taiko',[48,52][i%2],c+x*L,.2,.05+.8*x**1.8); S.note('kit',38,c+x*L,.1,.05+.65*x**1.6)
        S.cresc('2',c+4*b,.6)
        return T
    if sec=='lull':
        a.eh(M,1.15); a.bend('dizi',M,.35,0,.95); a.pads('trem',57,74,.4); a.pads('ooh',57,69,.6); a.roots('cb',.6)
        def f(i,k,q,C):
            L=near(C,40+up,58+up); A=near(C,50+up,79+up); [S.spic('c',L[[0,2,1,2][(k*2+z)%4]],q+z*b/4,.3+.04*i,.35) for z in (0,1)]; S.pluck(A[[0,2,4,5,6,5,4,2][k]],q,.34,1,-.3)
            if k in (0,3): S.note('taiko',43,q,.5,.6 if k==0 else .4)
            if i>1: [S.note('kit',38,q+z*b/4,.1,.12+.05*(i-2)*8+.05*k) for z in (0,1)] if i==3 else S.note('kit',38,q,.1,.25)
            if i==3 and k==4: S.cresc('1.5',q+2*b,.5)
        a.each8(f); a.drumroll(t+T-2*b,2*b-.04,.3,1,ins='taiko',m=48); return T
    H=ctr(sec,up)
    if who=='horns': a.play('horn',M,1); a.play('tbn',M,.95,-12); a.play('choir',M,.95,0,1.03); a.play('vln1',M,.8,12); a.play('vln2',M,.75); a.play('tpt',[(p,l,under(m,a.bars[int(p//4)])) for p,l,m in M if m],.7); a.play('vcl',H,.7,-12)
    else: a.eh(M,1); a.bend('suona',M,.8,-12 if sec=='vow5' else 0,.92); a.play('tpt',M,.95,-12,.92); a.play('horn',M,.85,-24,.95); a.play('vln1',M,.9); a.play('vln2',M,.8,-12); a.play('choir',M,.9,-12,1.02); a.play('vcl',H,.75,-12); a.play('brass',M,.7,-12)
    a.pads('tbn',43,57,.7); a.roots('tuba',.85,0,2); a.roots('cb',.85,0,2); a.pads('vla',55,69,.6); a.pads('choir',52,64,.6)
    def f(i,k,q,C):
        L=near(C,38+up,56+up); A=near(C,55+up,81+up)
        for z in (0,1):
            j=k*2+z; S.spic('c',L[[0,0,2,0,1,0,2,0][j%8]%len(L)],q+z*b/4,.75 if j%4==0 else .5,.35); S.spic('v',A[[2,3,4,3][j%4]],q+z*b/4,.42 if j%4==0 else .28,-.35); S.spic('a',A[[0,1,2,1][j%4]],q+z*b/4,.4 if j%4==0 else .28,.1)
        if k in (0,4): S.hit('bd',q,.9 if k==0 else .7,1.08,1.1); S.note('taiko',41,q,.5,1); S.note('timp',C[0]%12+36+(12 if C[0]%12<4 else 0),q,b,.9)
        if k in (1,2,5,6) : S.note('taiko',48,q,.3,.55 if k%2 else .72)
        if k in (3,7): S.note('taiko',50,q,.3,.75); S.note('taiko',52,q+b/4,.3,.65)
        if k in (2,6): S.note('kit',38,q,.2,.95); S.hit('luo',q,.12,1.02); S.note('kit',52,q,.3,.5)
        if k%2: S.note('kit',38,q,.1,.4); S.note('kit',38,q+b/4,.1,.45)
        if k==0 and i%4==0: S.hit('crash' if i==0 else 'crash2',q,.5); S.hit('luoB',q,.25)
        if i==a.N-1 and k>3: [S.note('taiko',[52,48][z],q+z*b/4,.2,.6+.1*(k-4)) for z in (0,1)]
        if i==a.N-1 and k==4: S.cresc('1.5',q+2*b,.4)
    a.each8(f); return T
def layer(kind):
    def fn(S,sec,who,up,t,b):
        a=Arr(S); T=a.open(sec,who,up,t,b); M=a.M; Q=sec=='lull'; C0=sec=='call'
        def f(i,k,q,C):
            A=near(C,57+up,88+up); L=near(C,38+up,57+up)
            if kind=='pluck':
                for z in (0,1): j=k*2+z; S.note('pipa',A[[3,5,4,6,5,4][j%6]],q+z*b/4,.1,(.7 if j%4==0 else .45)*(.6 if Q else 1)); S.note('yang',A[[5,3,4,2,4,6][j%6]],q+z*b/4,.2,.4)
                if k%2==0: S.pluck(A[[0,2,3,4][k//2]],q,.4,0,-.4)
                if k==6 and i%4==3: S.gliss(near([57+up,60+up,62+up,64+up,67+up],57+up,86+up),q,b*.9,.6)
            elif kind=='water':
                for z in (0,1): j=k*2+z; S.note('cel',A[[2,4,6,4,5,3,6,7][j%8]%len(A)],q+z*b/4,.3,.5); S.note('harp',A[[0,1,2,3,4,5,4,3][j%8]],q+z*b/4,.4,.55)
                if k==0 and i%2==0: S.hit('sus',q,.1)
            elif kind=='reed':
                if k in (0,3,6): S.note('muyu',72,q,.2,.8); S.note('wood',79,q+b/4,.1,.5)
                if k%2==0: S.pluck(A[[0,3,2,4][k//2]],q,.45,0,.3)
            elif kind=='dark':
                if k in (0,1,3,4,6): S.chord('choir',near(C,45+up,57+up),q,b*.38,1 if k in (0,4) else .75); S.note('timp',C[0]%12+36,q,.3,.6)
                if k==0: S.chord('organ',L[:3],q,b*4,.6); S.note('taiko',38,q,.8,1)
                if k==0 and i%4==0: S.hit('gong2',q,.4,.8,5)
                if k%2==0: S.note('muyu',67,q,.2,.7)
            elif kind=='fire':
                if k in (0,3,6): S.chord('brass',near(C,43+up,57+up),q,b*.4,1); S.chord('tbn',L[:2],q,b*.4,1)
                for z in (0,1): S.note('taiko',[45,52,48,55][(k*2+z)%4],q+z*b/4,.2,.55 if z else .8)
                if k==4: S.hit('luo',q,.3,.8)
        if not C0:
            if kind=='pluck': a.play('pipa',M,.95); a.play('yang',M,.85); a.play('yang',M,.6,-12)
            elif kind=='water': a.play('ooh',M,1,-12 if not Q else -12,1.05); a.play('cel',M,.8)
            elif kind=='reed': a.bend('dizi',M,.95,0,.94,.2,1.8); a.eh(M,1,-12); a.bend('shak',M,.6,-12,.95)
            elif kind=='dark': a.play('choir',M,.8,-12); a.play('choir',M,.9,-24)
            else: a.bend('suona',M,.95,-12 if sec=='vow5' else 0,.92,.3,1.5); a.play('horn',M,1,-12)
        a.each8(f) if not C0 else None; return T
    return fn
TB={'choir':-22,'horn':-22.5,'tbn':-24,'tpt':-24,'suona':-25,'erhu':-23,'spic':-22.5,'vln1':-24,'perc':-19.5,'taiko':-17.5,'kit':-25,'timp':-23,'dizi':-20,'zither':-21.5,'cel':-27,'yang':-25,'pipa':-26}
def fightsong(fn,target,wet=.8):
    b=60/BPM; F=FORM['fight']; t=.05; marks=[]
    for k,(s,*_) in enumerate(F['seq']): marks.append((t,k)); t+=len(SCORE[s]['ch'])*4*b
    S=Song(t+9,seed=5); 
    for q,k in marks+[(t,F['loop'])]: s,who,*up=F['seq'][k]; fn(S,s,who,up[0] if up else 0,q,b)
    x=S.mix(target,rt=1.9,wet=wet); d=1.; info=dict(id='battle',loopStart=marks[F['loop']][0]+d,loopEnd=t+d,surge=marks[F['surge']][0],marks=[(round(q,2),F['seq'][k][0]) for q,k in marks]); x=x[:int((t+d+.6)*SR)]; x[-2000:]*=np.linspace(1,0,2000)[:,None]; return S,x,info
def sting(): # the battle call on its own: hits at 0, .43, .86, 1.29
    S=Song(7.4,seed=2); B=.6; t0=.06
    for i,ms in enumerate([[45,52,57,64],[45,52,57,64],[48,55,60,67],[45,52,57,60,64,69]]):
        e=i==3; z=t0+i*B; d=1.9 if e else .3
        for ins,o,v in (('tbn',0,1),('horn',0,1),('tpt',12,1),('brass',0,1),('tuba',-12,1)): S.chord(ins,[m+o for m in (ms if ins!='tuba' else ms[:1])],z,d,v)
        S.chord('vln1',[m+24 for m in ms[:3]],z,d,1); S.chord('vcl',ms[:3],z,d,1); S.note('cb',ms[0],z,d,1); S.hit('bd',z,1); S.note('taiko',41,z,.8,1); S.note('timp',ms[0],z,.5,1); S.hit('luoB' if e else 'luo',z,.5 if e else .2); [S.pluck(m+12,z,.5,0,-.2) for m in ms[:4]]
        if not e: S.gaps.append((z+B*.55,z+B-.012,-9))
        if e: S.hit('crash',z,.7); S.hit('gong',z,.8); S.hit('gong2',z,.4); S.chord('choir',[57,60,64,69,72],z,2,1)
    e=t0+3*B; pr=None; L=[]; z=e+.42
    for n,d in (('A5',.2),('C6',.2),('A5',.2),('G5',.2),('E5',.8)): m=midi(n); L.append((z,d,m)); S.solo('suona',m,z,d*.95,1,pr,.3,6,1.5); pr=m; [S.note(ins,m+o,z,d,1) for ins,o in (('tpt',0),('tpt',-12),('horn',-12),('vln1',0))]; z+=d
    S.erhu(L,1.3); S.cresc('1.5',e+2.05,.6)
    for i in range(12): x=i/12; S.note('taiko',[48,52][i%2],e+1.2+i*.07,.2,.15+.8*x); S.note('kit',38,e+1.2+i*.07,.1,.1+.6*x); S.note('timp',40,e+1.2+i*.07,.1,.15+.75*x)
    S.chord('trem',[64,68,71,76],e+1.2,.85,.75)
    return S,S.mix({**TB,'perc':-15},rt=2.2)
def coda(win):
    S=Song(9 if win else 9.5,seed=3); up=-3; B=.5 if win else .72; M=[('A5',1),('G5',.5),('A5',.5),('E6',1.5),('D6',.5),('E6',5)] if win else [('E5',1),('D5',.5),('C5',.5),('A4',1.5),('G4',.5),('A4',4)]; t=.08; L=[]
    for n,l in M: L.append((t,l*B,midi(n)+up)); t+=l*B
    e=.08+4*B; S.erhu(L,1.2 if win else 1.3,tone=6500 if win else 4500)
    for q,d,m in L:
        if win: S.note('vln1',m,q,d,.9); S.note('tpt',m-12,q,d*.95,1); S.note('choir',m-12,q,d,1); S.note('horn',m-24,q,d,.9); S.note('taiko',43,q,.5,1); S.hit('bd',q,.8)
        else: S.note('slow',m-12,q,d,.5); S.note('piano',m,q,d,.35)
    ch=[midi(n)+up for n in (['A2','E3','A3','C#4','E4','A4','C#5'] if win else ['F2','C3','A3','C4','E4'])]; D=5*B
    if win: S.chord('tbn',ch[:4],e,D,1); S.chord('horn',ch[2:6],e,D,1); S.note('tuba',ch[0]-12,e,D,1); S.chord('choir',ch[3:],e,D,1); S.chord('vln1',[c+12 for c in ch[4:]],e,D,.95); S.chord('vla',ch[3:6],e,D,.9); S.note('cb',ch[0],e,D,1); S.hit('gong2',e,.6); S.hit('crash',e,.7); S.gliss(near([57+up,59+up,61+up,64+up,66+up],57+up,86+up),e,.7,.7); a=Arr(S); a.drumroll(e,D-.2,.9,.5,ins='timp',m=45+up); S.hit('bd',e+D-.15,.9); S.note('taiko',41,e+D-.15,.6,1)
    else: S.chord('slow',ch,.08,4*B,.4); S.chord('slow',[midi(n)+up for n in ('A2','E3','A3','C4','E4')],e,D,.45); S.chord('ooh',[midi(n)+up for n in ('A3','C4','E4')],e,D,.4); S.hit('gong',e,.35,1,6); [S.pluck(midi(n)+up,e+.1+i*.16,.4,1,-.3+i*.1) for i,n in enumerate(['A3','E4','A4','C5','E5'])]; S.note('taiko',38,e,.8,.7)
    return S,S.mix({'gong':-20},rt=2.8)
def enc(x,name,g,br=112): sf.write(HERE+f'out/{name}.wav',np.clip(x*10**(g/20),-4,4),SR,subtype='FLOAT'); subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',HERE+f'out/{name}.wav','-af','highpass=f=80,alimiter=limit=0.7:level=false','-c:a','libmp3lame','-b:a',f'{br}k',HERE+f'out/{name}.mp3'],check=True)
if __name__=='__main__':
    for w in sys.argv[1:]:
        q=time.time()
        if w=='battle': S,x,info=fightsong(fight,TB); master(x,HERE+'out/battle',-13.5); json.dump(info,open(HERE+'out/battle.json','w')); print(info)
        elif w in('sting','win','lose'): S,x=sting() if w=='sting' else coda(w=='win'); master(x,HERE+'out/'+w,{'sting':-12,'win':-13.5,'lose':-18}[w],128)
        else:
            S,x,info=fightsong(layer(w),{'choir':-22,'horn':-24}); r=np.sqrt((x**2).mean()); enc(x,'lay_'+w,-19.5-20*np.log10(r)); w='lay_'+w
        y,_=sf.read(HERE+'out/'+w+'.mp3',always_2d=True); print('==',w,'%.0fs'%(time.time()-q),'len %.1f'%(len(y)/SR)); report(y,2 if len(y)<20*SR else 7)
