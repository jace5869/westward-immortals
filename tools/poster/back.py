# painted air behind each hero, made from flowing noise in the poster's own colours: fire, sun, surf, dusk, ice, wind, lightning, souls
import numpy as np,cv2,sys;from PIL import Image
W,H=1600,1000;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u=xx/H;v=yy/H;A=W/H
def noise(x,y,seed):
    r=np.random.RandomState(seed).rand(256,256).astype(np.float32);return cv2.remap(r,np.mod(x,255).astype(np.float32),np.mod(y,255).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def fbm(x,y,s,n=5):
    o=0;a=.5
    for i in range(n):o=o+a*noise(x,y,s+i);x=x*2.03+11;y=y*2.03+5;a*=.5
    return o/.97
def ridge(x,y,s,n=5):
    o=0;a=.5
    for i in range(n):o=o+a*(1-abs(noise(x,y,s+i)*2-1))**2;x=x*2.03+11;y=y*2.03+5;a*=.5
    return o/.97
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
hx=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
def ramp(t,cs):
    t=np.clip(t,0,1)*(len(cs)-1);i=np.minimum(t.astype(int),len(cs)-2);f=(t-i)[...,None];C=np.array([hx(c) for c in cs]);return C[i]*(1-f)+C[i+1]*f
def flow(k,sx,sy,s,amp):# noise dragged along itself: long painted licks
    a=fbm(u*k*sx,v*k*sy,s);b=fbm(u*k*sx+9,v*k*sy+3,s+20);return u+(a-.5)*amp,v+(b-.5)*amp
def cel(t,n):q=t*n;f=np.floor(q);return (f+sm(.35,.65,q-f))/n # flat steps of paint with soft joints
def peaks(im,base,h,c,s,f=3):
    x=np.arange(W)/H;l=base-h*(ridge(x[None]*f,np.zeros((1,W),np.float32)+s,s,5)[0]-.35);m=sm(-.004,.004,v-l[None]);lit=ridge(u*f*3,v*4,s+7,4);col=hx(c)[None,None]*(.75+.7*lit[...,None]);fog=sm(0,.35,v-l[None])[...,None];return im*(1-m[...,None])+(col*(1-fog*.6)+im*fog*.6)*m[...,None]
def bolt(im,x,y,x2,y2,seed,c,w=1.,d=0):
    r=np.random.RandomState(seed);n=26;P=np.stack([np.linspace(x,x2,n),np.linspace(y,y2,n)],1);P[1:-1]+=np.cumsum(r.randn(n-2,2),0)*[9,3]*(1 if d==0 else .6);L=np.zeros((H,W),np.float32);cv2.polylines(L,[P.astype(np.int32)],False,1.,max(1,int(5*w)),cv2.LINE_AA)
    im=im+cv2.GaussianBlur(L,(0,0),30)[...,None]*hx(c)*5*w+cv2.GaussianBlur(L,(0,0),6)[...,None]*hx(c)*1.4;im=im+L[...,None]*np.array([1,.95,1.])
    if d<2:
        for i in r.choice(np.arange(5,n-4),3,False):a=r.uniform(-1,1);im=bolt(im,*P[i],P[i][0]+a*200,P[i][1]+r.uniform(60,200),seed+int(i)*7+1,c,w*.5,d+1)
    return im
def make(h):
    if h=='wukong':
        x,y=flow(3,1.4,1,1,.55);t=fbm(x*3.2,y*1.6+2,3)*.62+ridge(x*5,y*2.2,9)*.5;t=t*(.72+.45*v)-.12;im=ramp(cel(t,9),['120303','3a0806','7d120a','c22a0c','f0601a','ffb347','ffe9a8']);im=peaks(im,.72,.42,'2a0a0a',5,2.2)
    elif h=='tang':
        x,y=flow(2.6,1,1.2,4,.4);t=fbm(x*3,y*2.6,6)*.75+ridge(x*4,y*3,12)*.3;im=ramp(cel(t*.95,9),['4a2606','8a4e0e','c98618','eeb038','ffd873','fff3c4']);d=np.hypot(u-A/2,v-.36);D=sm(.335,.33,d);sun=ramp(.62+.38*fbm(u*7,v*7,30)+.1*(1-d/.33),['c87a1a','eeaa38','ffd070','ffe8a8']);im=im*(1-D[...,None])+sun*D[...,None]+(np.exp(-np.maximum(0,d-.33)*11)*.28)[...,None]*hx('ffb84a')*(1-D[...,None]);im=peaks(im,.8,.4,'8a5410',8,2.4)
    elif h=='sha':
        x,y=flow(2.4,1,1.3,7,.75);t=ridge(x*3,y*3.4,15)*.75+fbm(x*6,y*6,18)*.25;im=ramp(cel(t*1.05,9),['03122e','07305c','0b5a92','1c8cc0','5cc0de','f2fbff']);f=sm(.6,.72,ridge(x*3,y*3.4,15)*.7+.42*noise(u*70,v*70,44)*ridge(x*3,y*3.4,15));im=im*(1-f[...,None])+hx('f6fdff')*f[...,None]
    elif h=='bajie':
        x,y=flow(2.6,1.1,1,10,.5);t=fbm(x*3,y*3,21)*.65+ridge(x*4,y*2.4,24)*.4;im=ramp(cel(t*(.7+.4*(1-abs(v-.45)*1.4)),9),['3a0a2c','7a1448','c4306c','ee6a86','ffab7a','ffe0a0']);d=np.hypot(u-A*.62,v-.36);D=sm(.2,.196,d);im=im*(1-D[...,None]*.85)+hx('ffd890')*D[...,None]*.85+(np.exp(-np.maximum(0,d-.2)*7)*.35)[...,None]*hx('ff9a5a');im=peaks(im,.74,.4,'6a1240',11,2.2)
    elif h=='dragon':
        x,y=flow(2.2,1,1.2,13,.7);t=ridge(x*2.6,y*3,27)*.7+fbm(x*5,y*5,30)*.35;im=ramp(cel(t,9),['06234e','0f4a86','2f7fc0','7bb6e2','c8e2f4','ffffff']);im=peaks(im,.62,.62,'5c8fc0',15,2.6);im=peaks(im,.8,.5,'1f4f86',19,2)
    elif h=='fan':
        x,y=flow(1.6,.7,1.5,16,.9);t=ridge(x*1.5,y*5.5,33)*.6+fbm(x*2,y*7,36)*.4;im=ramp(cel(t*1.02,9),['04261e','0b4a3a','1f7a5c','56a982','a5d8b8','eefaf0'])
    elif h=='bull':
        x,y=flow(2.4,1,1,19,.6);t=fbm(x*3,y*3,39)*.8+ridge(x*3,y*2.4,42)*.25;im=ramp(cel(t*.92,9),['0a0414','24103e','4a1f78','7a3ab4','b478e6','e8ccff']);im=peaks(im,.66,.6,'1a0a2c',23,2.4)
        for a in((380,-10,560,520,3),(1180,-10,1010,470,8),(850,-10,980,300,15)):im=bolt(im,*a,'a060ff',1.)
    else:
        x,y=flow(2.6,1.2,.8,22,.95);t=ridge(x*3.4,y*2,45)**1.25*.95+fbm(x*4,y*3,48)*.18;im=ramp(cel(t,9),['0a0618','1f1048','46268e','7f4fd0','bb92f4','f4eaff'])
    im=np.clip(im,0,1);im=im*(1-.6*sm(.55,1,v))[...,None]*(1-.28*np.clip(abs(u-A/2)/(A/2),0,1)**2)[...,None]
    return np.clip(im,0,1)
S=Image.new('RGB',(1600,510))
for i,h in enumerate(sys.argv[1:] or 'wukong tang sha bajie dragon fan bull bone'.split()):
    p=Image.fromarray((make(h)*255).astype(np.uint8));p.save(f'/tmp/mk/back_{h}.jpg',quality=90);S.paste(p.resize((400,250)),(i%4*400,i//4*255))
S.save('/tmp/mk/backs.jpg')
