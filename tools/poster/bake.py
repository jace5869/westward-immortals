import sys,json,struct,os;sys.path.insert(0,'/tmp/mk')
import numpy as np,cv2
from glb import load,CT,SZ
from comp import comps
from fur import fur
import monk
from PIL import Image
from scipy.interpolate import RBFInterpolator
OUT='/root/wi/assets/models/';POSTER={h:np.asarray(Image.open(f'/tmp/mk/art/{h}.png').convert('RGB')).astype(np.float32)/255 for h in 'wukong tang sha bajie dragon fan bull bone'.split()}
B={'wukong':(120,130,200,300),'tang':(130,170,340,510),'sha':(60,280,380,420),'bajie':(20,230,420,410),'dragon':(80,160,380,480),'fan':(100,60,240,360),'bull':(30,60,340,380),'bone':(60,200,400,440)}
W0={h:(512 if h in('sha','bajie','dragon','bone') else 384) for h in B}
K='eyeL eyeR nose mouth mL mR chin jL jR cL cR brow top'.split()
P={ # on the posters
'wukong':[(147,368),(292,378),(222,455),(213,505),(160,497),(268,508),(210,560),(110,480),(318,490),(90,375),(340,385),(220,345),(215,290)],
'tang':[(45,130),(135,130),(87,190),(88,217),(57,217),(118,217),(88,262),(29,205),(147,205),(14,130),(166,130),(88,118),(90,5)],
'sha':[(298,165),(426,183),(350,235),(348,293),(310,290),(388,295),(345,345),(225,250),(445,260),(217,180),(462,200),(360,150),(360,95)],
'bajie':[(370,262),(498,297),(452,345),(425,430),(305,415),(525,455),(410,500),(180,430),(562,450),(200,300),(545,330),(450,235),(440,190)],
'dragon':[(212,330),(325,330),(268,413),(263,448),(222,448),(305,448),(262,505),(165,440),(352,440),(148,340),(372,335),(265,312),(275,245)],
'fan':[(188,305),(305,335),(253,370),(245,405),(205,410),(273,425),(240,495),(105,450),(300,450),(118,330),(326,345),(262,300),(255,210)],
'bull':[(265,315),(392,320),(332,370),(328,470),(245,470),(410,465),(325,540),(210,470),(450,470),(200,330),(460,330),(330,295),(330,240)],
'bone':[(232,325),(372,325),(297,412),(297,452),(258,448),(333,448),(300,505),(190,440),(385,440),(170,330),(415,330),(300,300),(315,225)]}
M={ # on the models, seen straight from the front
'wukong':[(258,306),(378,306),(320,365),(320,415),(262,408),(378,408),(320,488),(228,410),(412,410),(202,320),(438,320),(320,290),(320,245)],
'tang':[(260,332),(379,332),(320,397),(320,432),(282,432),(360,432),(320,528),(210,440),(430,440),(192,335),(448,335),(320,310),(320,150)],
'sha':[(258,318),(382,318),(320,395),(320,432),(275,435),(365,435),(320,510),(205,440),(435,440),(165,320),(475,320),(320,285),(320,250)],
'bajie':[(228,283),(412,283),(320,357),(320,440),(245,440),(395,440),(320,560),(95,440),(545,440),(115,290),(525,290),(320,250),(320,212)],
'dragon':[(258,318),(382,318),(320,395),(320,419),(276,419),(364,419),(320,508),(200,430),(440,430),(192,330),(448,330),(320,285),(320,215)],
'fan':[(264,336),(376,336),(320,400),(320,434),(280,433),(360,433),(320,528),(215,440),(425,440),(193,335),(447,335),(320,310),(320,205)],
'bull':[(246,294),(394,294),(320,410),(320,480),(260,480),(380,480),(320,560),(215,480),(425,480),(215,300),(425,300),(320,265),(320,235)],
'bone':[(264,336),(376,336),(320,400),(320,434),(280,433),(360,433),(320,528),(215,440),(425,440),(193,335),(447,335),(320,315),(320,245)]}
FLIP=[1,0,2,3,5,4,6,8,7,10,9,11,12]
WIN=(70,80,500) # the square of head pixels that the face picture covers
def tps(a,b,s=0):return RBFInterpolator(np.asarray(a,float),np.asarray(b,float),kernel='thin_plate_spline',smoothing=s)
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def marks(h):
    b=B[h];k=640/max(b[2],b[3]);f=POSTER[h].shape[1]/W0[h];p=(np.array(P[h],float)/k+np.array(b[:2]))*f;m=np.array(M[h],float)
    # turn and size the painted face so that its eyes are level and eye line to chin is as long as on the model
    e=p[1]-p[0];a=-np.arctan2(e[1],e[0]);R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);q=(p-p[:2].mean(0))@R.T;s=(m[6]-m[:2].mean(0))[1]/q[6,1];q=q*s
    mir=q[FLIP]*[-1,1];t=(q-[q[[0,1,6,2,3]][:,0].mean(),0])
    t=(t+t[FLIP]*[-1,1])/2;t=t+[320,m[:2,1].mean()];return p,m,t
CFG={}
CROWN={'P':[(85,-58),(10,-25),(168,-25),(-8,12),(188,12)],'M':[(320,114),(236,160),(404,160),(200,235),(440,235)]}
def crown(h,p,m,t):
    if h in EYES:
        c,dn=EYES[h];t=t.copy();t[:2,0]=320+(t[:2,0]-320)*c
        if h in('fan','bone'):t[7:9,0]=320+(t[7:9,0]-320)*.9
    if h!='tang':return p,m,t
    e=t[:2,1].mean();lo=t[:,1]>e;t[lo,1]=e+(t[lo,1]-e)*SHORT;t[7:9,0]=320+(t[7:9,0]-320)*1.05
    b=B[h];k=640/max(b[2],b[3]);f=POSTER[h].shape[1]/W0[h];q=(np.array(CROWN['P'],float)/k+np.array(b[:2]))*f;M2=np.array(CROWN['M'],float);e=t[:2,1].mean();T2=np.stack([320+(M2[:,0]-320)*np.array([1,.78,.78,.87,.87]),e+(M2[:,1]-e)*np.array([.76,.75,.75,.78,.78])],1);A=np.array([[250,e-42],[390,e-42],[320,e-48],[262,e-80],[378,e-80],[320,e-86]]);pa=tps(t,p)(A);ma=tps(t,m)(A)
    j=[i for i in range(len(p)) if i!=12];return np.r_[p[j],q,pa],np.r_[m[j],M2,ma],np.r_[t[j],T2,A] # the mark 'top' gives way to the five of the crown
SHORT=.83
SINK={'tang':.024} # the head sits this much lower on the neck, in metres
RELIEF={'tang':1.,'dragon':1.,'fan':.8,'bone':.8}
EYES={'tang':(.89,2.),'dragon':(.92,0),'bone':(.93,0),'fan':(.93,0)} # eyes closer together by, and their outer ends lower by (head pixels)
def relief(x,y,t):
    '''how far each point of a face comes forward, in metres: bridge, tip and wings of the nose, sockets and balls of the eyes, brow, cheekbones, lips, chin'''
    d=np.abs(x-320);ex=abs(t[1,0]-320);ey=t[:2,1].mean();ny=t[2,1];my=t[3,1];cy=t[6,1];G=lambda a,b,c,e:np.exp(-(((d-a)/b)**2+((y-c)/e)**2))
    u=np.clip((y-(ey-10))/(ny-12-(ey-10)),0,1);w=9+7*u;end=1-sm(ny-7,ny+5,y);top=sm(ey-26,ey-4,y);z=(.002+.002*u)*np.exp(-(d/w)**2)*end*top-(.004+.010*u)*np.exp(-((d-(24+6*u))/(11+2*u))**2)*end*top
    z=z-.003*np.exp(-((x-320)/12)**2-((y-(ny-12))/9)**2)+.006*G(17,7,ny-9,8)*end
    z=z-.009*G(ex*.62,19,ey-3,14)-.005*G(ex*1.25,20,ey+2,13)+.005*G(ex,14,ey+1,8)
    z=z+.007*G(ex*1.18,24,ey+42,18)-.006*G(ex*1.02,24,my-14,20)+.006*G(0,30,my+1,8)-.003*G(0,34,my+17,6)-.003*G(43,9,my,9)+.007*G(0,26,cy-15,14)-.002*np.exp(-((x-320)/5)**2-((y-(ny+16))/9)**2)
    return z
def normals(p,I,old,which):
    key=np.round(p*20000).astype(np.int64);_,v=np.unique(key,axis=0,return_inverse=True);v=v.ravel();T3=I.reshape(-1,3);T3=T3[which[T3].all(1)];g=np.cross(p[T3[:,1]]-p[T3[:,0]],p[T3[:,2]]-p[T3[:,0]]);N=np.zeros((v.max()+1,3))
    for c in range(3):np.add.at(N,v[T3[:,c]],g)
    N=N[v];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;f=np.sign((N*old).sum(1));f[f==0]=1;return N*f[:,None]
def tufts(sf,fine):
    '''(root, bend, tip, width, light, lift) in head pixels for one side; the other side is the mirror image. sf(x,y) gives the surface depth there'''
    T=[
     # two peaks swept up and back from the temples
     ((108,196),(150,120),(178,-62),50,.45,.004),((98,178),(134,80),(150,-96),46,.75,.012),((84,160),(104,64),(116,-70),40,.35,.016),((120,220),(166,168),(202,30),42,.65,-.002),((124,246),(170,214),(204,118),34,.4,-.004)]
    n,k=(9,8) if fine else (5,4);V=[];I=[];L=[]
    for side in(-1,1):
        for a,b,c,w,li,up in T:
            a,b,c=[np.array(q,float) for q in(a,b,c)];o=len(V);v=np.linspace(0,1,n)
            P=np.outer((1-v)**2,a)+np.outer(2*v*(1-v),b)+np.outer(v**2,c);D=np.gradient(P,axis=0);D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9;Q=np.stack([-D[:,1],D[:,0]],1)
            z=np.array([sf(320+q[0],q[1]) for q in P]);z=np.convolve(np.r_[z[0],z,z[-1]],[.25,.5,.25],'valid') if n>3 else z;wd=w*np.sin(np.pi*np.clip(v*.86+.14,0,1))**.75*.5;wd[-1]=.4
            for i in range(n):
                nx=np.clip(P[i,0]/150,0,.9);N=np.array([nx,0,np.sqrt(1-nx*nx)])
                for j in range(k):
                    t=2*np.pi*j/k;cs,sn=np.cos(t),np.sin(t);h=wd[i]*(.42 if sn>0 else .16)*sn;x=P[i,0]+Q[i,0]*cs*wd[i]+N[0]*h;y=P[i,1]+Q[i,1]*cs*wd[i];V.append((320+side*x,y,z[i]+up*np.sin(np.pi*min(1,v[i]*.9+.08))+N[2]*h*.0008));L.append(np.clip(li*.5+.75*v[i]*(.6+.4*sn)+.1*sn,0,1))
            for i in range(n-1):
                for j in range(k):
                    q=[o+i*k+j,o+i*k+(j+1)%k,o+(i+1)*k+(j+1)%k,o+(i+1)*k+j];q=q if side<0 else q[::-1];I+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    return np.array(V),np.array(I),np.array(L)
def fanface(size):
    im,k,s,t,m=face('bone',size);own,_,s2,_,_=face('fan0',size);x0,y0,w=WIN;yy,xx=np.mgrid[0:size,0:size].astype(np.float32);gx=xx/size*w+x0;gy=yy/size*w+y0;dx=np.abs(gx-320);e=t[:2,1].mean();ex=abs(t[1,0]-320)
    n=int(round((640-2*x0)/w*size));fl=im[:,np.clip(n-np.arange(size),0,size-1)];m2=np.clip((gx-316)/8,0,1)[...,None];im=(im*(1-m2)+fl*m2).astype(np.float32) # her left side is clean of scales: use it twice
    # calm brows: the inner ends rise, the outer ends come down; the eyes open a little
    b=np.exp(-((gy-(e-27))/15)**2)*np.clip(1-(dx-ex*2.2)/20,0,1);lift=b*np.interp(dx,[0,ex*.35,ex,ex*1.7],[12,14,1,-9]);op=np.exp(-(np.hypot((dx-ex)/26,(gy-e)/13))**2)*np.clip((gy-e)/9,-1,1)*-1.6
    im=cv2.remap(im,((gx-x0)/w*size).astype(np.float32),((gy+lift+op-y0)/w*size).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    L=lin(im);g=lin(s2)/lin(s);l0=L@[.2126,.7152,.0722];iris=np.clip((L[...,2]-L[...,1])/np.maximum(L.max(-1),.02)*2.6-.5,0,1)*np.exp(-(np.hypot((dx-ex)/22,(gy-e)/16))**6);N=L*g;N[...,2]=np.minimum(N[...,2],N[...,1]*.98+.004);N[...,0]=np.maximum(N[...,0],N[...,1]*1.04)
    jade=np.array([.10,.52,.34])*(l0[...,None]*3.2+.02);N=N*(1-iris[...,None])+jade*iris[...,None]
    # rose lids, a warm cheek, red lips
    lid=np.exp(-(np.hypot((dx-ex*1.12)/34,(gy-(e-9))/13))**2)*.34*(1-iris);N*=1+lid[...,None]*(np.array([1.05,.5,.52])-1);ch=np.exp(-(np.hypot((dx-ex*1.15)/30,(gy-(e+48))/26))**2)*.3;N*=1+ch[...,None]*(np.array([1.08,.72,.7])-1)
    lp=np.exp(-(np.hypot(dx/36,(gy-t[3,1]-1)/15))**4)*np.clip((L[...,0]-L[...,1])/np.maximum(L[...,0],.02)*2.2-.55,0,1);N=N*(1-lp[...,None])+np.array([.62,.045,.05])*(l0[...,None]*2.6+.16)*lp[...,None]
    im=srgb(np.clip(N,0,1)).astype(np.float32)
    # her lotus mark, taken from her own poster
    a=np.exp(-(np.hypot(dx/24,(gy-(t[11,1]-44))/24))**6);src=cv2.remap(own.astype(np.float32),((gx-x0)/w*size).astype(np.float32),((gy+MARKDY-y0)/w*size).astype(np.float32),cv2.INTER_CUBIC);red=np.clip((src[...,0]-src[...,1]*1.25-.12)*5,0,1)*a;im=im*(1-red[...,None])+np.array([.62,.08,.09])*red[...,None]
    return im.astype(np.float32),k,s2,t,m
MARKDY=0
def face(h,size=768):
    if h=='fan':return fanface(size)
    fan0=h=='fan0'
    if fan0:h='fan'
    p,m,t=marks(h);t0=t;p,m,t=crown(h,p,m,t);x0,y0,w=WIN;yy,xx=np.mgrid[0:size,0:size];g=np.stack([xx.ravel()/size*w+x0,yy.ravel()/size*w+y0],1);f=tps(t,p)
    if h=='fan':dx=np.abs(g[:,0]-320);g[:,1]+=np.clip((dx-30)/38,-.6,1.2)*9*np.exp(-((g[:,1]-(t[0,1]-12))/26)**2)
    c=f(g).reshape(size,size,2).astype(np.float32);im=cv2.remap(POSTER[h],c[...,0],c[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE);im=np.clip(im+.5*(im-cv2.GaussianBlur(im,(0,0),2)),0,1)
    if h=='fan':m2=np.clip((np.arange(size)/size*w+x0-314)/12,0,1)[None,:,None];n=int(round((640-2*x0)/w*size));fl=im[:,np.clip(n-np.arange(size),0,size-1)];im=im*(1-m2)+fl*m2
    # the oval of the face, feathered
    L=t;o=np.array([L[12]+[0,-0],L[12]*.5+L[9]*.5+[-14,-22],L[9],L[7],(L[7]+L[6])/2+[-4,8],L[6]+[0,4],(L[8]+L[6])/2+[4,8],L[8],L[10],L[12]*.5+L[10]*.5+[14,-22]]);o=(o-[x0,y0])/w*size
    k=np.zeros((size,size),np.float32);cv2.fillPoly(k,[o.astype(np.int32)],1.);r=CFG.get(h,{}).get('inset',26);k=cv2.erode(k,np.ones((r,r),np.uint8));k=cv2.GaussianBlur(k,(0,0),r*.42)
    if h=='tang':
        o=np.array([t[12],t[13],t[15],t0[9],t0[7],t0[6]+[0,4],t0[8],t0[10],t[16],t[14]]);o=(o-[x0,y0])/w*size;k=np.zeros((size,size),np.float32);cv2.fillPoly(k,[cv2.convexHull(o.astype(np.int32))],1.);lw=np.zeros_like(k);yj=int((t[4,1]-y0)/w*size);lw[:yj]=1;lw=cv2.GaussianBlur(lw,(0,0),14);k=cv2.GaussianBlur(cv2.erode(k,np.ones((22,22),np.uint8)),(0,0),9)*lw+cv2.GaussianBlur(cv2.erode(k,np.ones((58,58),np.uint8)),(0,0),15)*(1-lw) # further in along the jaw, where the poster has a line of light
    L=t0
    if h=='bull': # red eyes that burn: a hot core in a dark lid
        g2=np.mgrid[0:size,0:size].astype(np.float32);X=g2[1]/size*w+x0;Y=g2[0]/size*w+y0
        for sg,c in((1,t[0]),(-1,t[1])):
            u=(X-c[0])*sg;v=(Y-c[1]);uu=u*.94+v*.34;vv=-u*.34+v*.94;a=np.clip(1.25-np.hypot(uu/17,vv/6.5)**2.2,0,1);co=np.clip(1-np.hypot(uu/7,vv/5.5)**2,0,1);im=im*(1-a[...,None])+(np.array([.93,.03,.02])*(1-co[...,None])+np.array([1.,.42,.12])*co[...,None])*a[...,None];hal=np.exp(-(np.hypot(uu/30,vv/17))**2)*(1-a)*.5;im=im+hal[...,None]*np.array([.5,.02,.02])
        im=np.clip(im,0,1).astype(np.float32)
    if not fan0: # the poster's light comes from one side: even it out, cheek against cheek, and keep every line of the drawing
        lo=cv2.GaussianBlur(im,(0,0),size*.045);nx=int(round((640-2*x0)/w*size));lf=lo[:,np.clip(nx-np.arange(size),0,size-1)];im=np.clip(im*(((lo+lf)/2+.02)/(lo+.02))**.85,0,1).astype(np.float32)
    if h=='tang': # his shaved hair, darker and cooler than the skin, as skull() paints it on the rest of the head
        kk=640/510;Px=(c[...,0]/(POSTER[h].shape[1]/W0[h])-130)*kk;Py=(c[...,1]/(POSTER[h].shape[1]/W0[h])-170)*kk;a=1-sm(-7,9,Py-(40+.0062*(Px-88)**2));dot=np.clip((im[...,0]-im[...,1]*1.9)*6,0,1);im=srgb(lin(im)*(1-(a*(1-dot))[...,None]*(1-np.array([.62,.64,.74])))).astype(np.float32)
    # skin tone: the middle of the cheeks
    s=[];
    for q in ((L[0]*.45+L[4]*.55),(L[1]*.45+L[5]*.55),(L[11]*.5+L[12]*.5)):u=((q-[x0,y0])/w*size).astype(int);s.append(im[u[1]-14:u[1]+14,u[0]-14:u[0]+14].reshape(-1,3).mean(0))
    return im,k,np.median(np.array(s),0),t,m

lin=lambda c:np.where(np.asarray(c)<=.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4)
srgb=lambda c:np.where(np.asarray(c)<=.0031308,np.asarray(c)*12.92,1.055*np.maximum(np.asarray(c),1e-9)**(1/2.4)-.055)
BODY={'wukong':(1.13,.86),'tang':(1.14,.86),'sha':(1.12,.88),'bajie':(1.06,.93),'dragon':(1.14,.84),'fan':(1.15,.86),'bull':(1.08,.9),'bone':(1.15,.86)} # legs longer by, head smaller by
W=open('/root/wi/src/wear.js').read()
import re
DY={h:[(q.split(' ')[0],q.split(' ')[1],int(q.split(' ')[2]),(q.split(' ')+[''])[3]) for q in re.search(r"^  "+h+r": '([^']+)'",W,re.M)[1].split('|')] for h in B}
CLOTH={'wukong':'red dark scarf','tang':'silk silkD cream red redD orange ochre','sha':'cloth legs sash','bajie':'legs plum rose pink wrap','dragon':'robeD robe robeG blueD blue navy','fan':'green greenD cream mint red redD','bull':'red black legs','bone':'cloth clothD lilac lilacD lav purple violet'}
def lab(c):
    c=np.asarray(c,float);r,g,b=c[...,0],c[...,1],c[...,2];l=np.cbrt(.4122*r+.5363*g+.0514*b);m=np.cbrt(.2119*r+.6807*g+.1074*b);q=np.cbrt(.0883*r+.2817*g+.63*b)
    return np.stack([.2104*l+.7936*m-.0041*q,1.978*l-2.4286*m+.4506*q,.0259*l+.7828*m-.8087*q],-1)
HA=re.compile(r'^(head|neck|hair|hb|hc|mane|beard|pf|ear)')
def classes(h,C,met,bone):
    L=lab(C);D=[]
    for n,c,m,w in DY[h]:
        z=lab(lin(np.array([int(c[i:i+2],16) for i in(0,2,4)])/255.));d=np.sqrt(((L[:,0]-z[0])*.55)**2+((L[:,1]-z[1])*1.6)**2+((L[:,2]-z[2])*1.6)**2+(((met>.5)*1.-m)*.35)**2)
        if w:
            ok=np.array([(any(b.startswith(p) for p in w.split(',')) if len(w)>1 else (w=='h')==bool(HA.match(b))) for b in bone]);d=np.where(ok,d,9)
        D.append(d)
    return np.array([x[0] for x in DY[h]])[np.argmin(np.array(D),0)]
def save(J,acc,X,path):
    """acc: name -> array for every accessor, in the order the file lists them"""
    J=json.loads(json.dumps(J));P=J['meshes'][0]['primitives'][0];bufs=[];V=[];A=[];o=0
    IC={np.dtype(v):k for k,v in CT.items()}
    def add(a,norm,target):
        nonlocal o;b=a.tobytes();V.append({'buffer':0,'byteOffset':o,'byteLength':len(b),'target':target});b+=b'\0'*(-len(b)%4);bufs.append(b);o+=len(b)
        q={'bufferView':len(V)-1,'componentType':IC[a.dtype],'count':len(a),'type':{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}[a.shape[1]]}
        if norm:q['normalized']=True
        if a.dtype==np.int8:q['type']='VEC3';V[-1]['byteStride']=4
        if a.dtype==np.float32:q['min']=a.min(0).tolist();q['max']=a.max(0).tolist()
        A.append(q);return len(A)-1
    at={}
    for k,a in acc.items():
        if k not in('I','S'):at[k]=add(a,k not in('POSITION','JOINTS_0'),34962)
    P['attributes']=at;P['indices']=add(acc['I'],0,34963)
    X=dict(X)
    if acc.get('S') is not None:X['shadow']=add(acc['S'],0,34963)
    J['extras']['westward']=X;J['accessors']=A;J['bufferViews']=V;J['buffers']=[{'byteLength':o}]
    j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);b=b''.join(bufs);open(path,'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(b),0x4e4942)+b)
YB=[1.70,1.71,1.72,1.73,1.74,1.76,1.78,1.80,1.82,1.84,1.86,1.88,1.89,1.90,1.91,1.92,1.93];ZB=[.010,-.035,-.066,-.080,-.087,-.096,-.102,-.109,-.115,-.117,-.119,-.119,-.117,-.110,-.096,-.074,-.03] # how far back the old skull went, by height
def ear():
    '''one ear, seen from outside: x forward, y up, z out. A rim that curls round, a hollow, a lobe'''
    n,k=20,7;V=[];I=[];L=[]
    for i in range(k):
        r=i/(k-1)
        for j in range(n):
            a=2*np.pi*j/n;c,s=np.cos(a),np.sin(a);wx=.0165*(1+.16*s)*(1-.10*(c>0));wy=.031;x=c*wx*r-.0035*s*r;y=s*wy*r+.001;hel=np.exp(-((r-.86)/.13)**2)*(.0062 if (s>-.55) else .0040)*(1 if c<.55 else .45);an=np.exp(-((r-.52)/.12)**2)*.0036*(c<.35);bowl=-.0058*np.exp(-(r/.36)**2);z=hel+an+bowl+.0030*(r<1)-.004*(r>=1);V.append((x,y,z));L.append(.62+(hel+an)*62+bowl*70)
    for i in range(k-1):
        for j in range(n):q=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j];I+=[(q[0],q[2],q[1]),(q[0],q[3],q[2])]
    # the back of the ear, down to the head
    o=len(V)
    for j in range(n):b=V[(k-1)*n+j];V.append((b[0]*.72,b[1]*.8,-.020));L.append(.5)
    for j in range(n):q=[(k-1)*n+j,(k-1)*n+(j+1)%n,o+(j+1)%n,o+j];I+=[(q[0],q[2],q[1]),(q[0],q[3],q[2])]
    return np.array(V),np.array(I),np.clip(np.array(L),.3,1.08)
def skull(d,p,C,F,isk,l,px,skin,suf,wh):
    '''Tang's head behind the face: a round skull, a nape, a jaw that rises to the ear, new ears and the shadow of shaved hair. In metres, on the finished head'''
    q=p.copy();y=p[:,1];z=p[:,2];z0=.045;zc=np.interp(y,YB,ZB);ys=1.85;e=np.sqrt(np.clip(1-((y-ys)/.0815)**2,0,1));zb=np.where(y>ys,.010-.102*e,np.interp(y,[1.69,1.70,1.72,1.74,1.76,1.78,1.80,1.825,1.85],[.03,.022,-.012,-.034,-.052,-.067,-.079,-.088,-.092]))
    t=np.clip((z0-z)/np.maximum(z0-zc,.01),0,1.05);k=isk&(z<z0);q[:,2]=np.where(k,z0-(z0-zb)*t,z)
    # round from behind as well: narrower the further back, a little fuller over the ears
    q[:,0]=np.where(isk,p[:,0]*(1+.035*np.exp(-((y-1.86)/.03)**2)*np.exp(-((z+.01)/.06)**2)),p[:,0])
    # the jaw: in towards the chin, up towards the ear
    j=sm(1.79,1.705,y);q[:,0]=np.where(isk,q[:,0]*(1-.15*j*sm(-.02,.06,z)),q[:,0]);q[:,1]=np.where(isk,y+.030*sm(1.775,1.70,y)*sm(.085,-.01,z),y)
    # the nose: tip back a little, the step under it filled
    f=isk&(z>.05);w=np.exp(-(p[:,0]/.019)**2);q[:,2]=np.where(f,q[:,2]-.0055*w*np.exp(-((y-1.768)/.013)**2)+.0045*w*np.exp(-((y-1.750)/.007)**2),q[:,2])
    p=q
    # shaved hair: cooler and darker, from the hairline back, with a point in front of the ear
    dx=np.abs(p[:,0]);zz=p[:,2];hl=np.interp(zz,[-.10,-.06,-.03,.0,.022,.034,.05,.075,.10,.13],[1.765,1.768,1.785,1.815,1.795,1.806,1.834,1.858,1.872,1.880]);a=sm(-.006,.007,p[:,1]-hl)*isk;L0=C.max(1,keepdims=True);C=C*(1-a[:,None])+skin*np.array([.50,.50,.60])*a[:,None]*(.9+.1*np.clip(L0/L0[isk].mean(),.7,1.3))
    # ears: the old ones go, new ones grow
    old=np.zeros(len(p),bool)
    for c in np.unique(l):
        m=l==c
        if m.sum()>8 and wh[m].mean()>.5 and .066<np.abs(p[m,0]).max()<.097 and np.abs(p[m,0]).min()>.060 and p[m,1].min()>1.755 and p[m,1].max()<1.835 and np.abs(p[m,2]).max()<.03 and d['_MRE'][m][:,0].mean()<100:old|=m
    d['I']=d['I'][~old[d['I']].any(1)];V,I,G=ear()
    if suf!='-close':pass
    s2=np.flatnonzero(isk&(wh>.95))[0]
    for side in(-1,1):
        c,s=np.cos(.42),np.sin(.42);xf=V[:,0]*c-V[:,2]*s*0;P=np.stack([side*(.0815+V[:,2]*c+(-V[:,0])*s*.75),1.806+V[:,1]-V[:,0]*.10,-.002+V[:,0]*c+V[:,2]*s],1);J=I if side>0 else I[:,::-1];J=J[:,::-1]
        g=np.cross(P[J[:,1]]-P[J[:,0]],P[J[:,2]]-P[J[:,0]]);N=np.zeros((len(P),3));[np.add.at(N,J[:,q],g) for q in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        if (N[:20,0]*side).mean()<0:N=-N;J=J[:,::-1]
        n0=len(p)
        for k2 in list(d):
            if k2 in('I','POSITION'):continue
            d[k2]=np.r_[d[k2],np.repeat(d[k2][s2:s2+1],len(P),0)]
        d['NORMAL'][n0:,:3]=np.round(N*127).astype(np.int8);d['I']=np.r_[d['I'].reshape(-1,3),(J+n0).astype(d['I'].dtype)];p=np.r_[p,P];C=np.r_[C,skin*G[:,None]*np.where(G[:,None]<.6,np.array([1.02,.86,.84]),1)];F=np.r_[F,np.zeros((len(P),4))];isk=np.r_[isk,np.zeros(len(P),bool)]
    o=d['NORMAL'][:,:3]/127.;nn=normals(p,d['I'].astype(int),o,isk);d['NORMAL'][:,:3]=np.round(np.where(isk[:,None],nn,o)*127).astype(np.int8)
    return p,C,F
CHINAT=(0,1.703,.088) # where his chin is, in metres
def newhead(d,p,C,F,l,wh,isk,N,suf):
    '''Tang: the old head, ears, neck and collar go; monk.py makes new ones'''
    lv=['-close','','-light'].index(suf);used=np.zeros(len(p),bool);used[d['I'].ravel()]=1;j,w=d['JOINTS_0'],d['WEIGHTS_0']/255.;wn=(w*(j==N.index('neck'))).sum(1);old=isk.copy();met=d['_MRE'][:,0];P0=p.copy()
    for c in np.unique(l[used]):
        m=(l==c)&used;a,b=p[m].min(0),p[m].max(0);s=b-a
        if wh[m].mean()>.5 and np.abs(p[m,0]).max()<.105 and a[2]>-.10:old|=l==c # head, ears, eyes, rings (not the halo)
        elif wn[m].mean()>.4 and s[0]<.15:old|=l==c # neck
        elif met[m].mean()<20 and abs(s[0]-.215)<.012 and abs(s[1]-.245)<.02 and b[1]<1.69:old|=l==c # the two old lapels
    for c in np.unique(l[used]): # two gold rods that lay loose across his chest
        m=(l==c)&used;b=np.ptp(p[m],axis=0)
        if met[m].mean()>120 and abs(b[0]-.249)<.02 and abs(b[1]-.385)<.02:old|=l==c
    robe=[c for c in np.unique(l[used]) if met[l==c].mean()<20 and 1.69<p[l==c][:,1].max()<1.72 and p[l==c][:,0].min()>-.13 and p[l==c][:,0].max()<.13 and np.ptp(p[l==c][:,0])>.2];q=np.isin(l,robe)&~old;fr=p[q&(p[:,2]>.0)]
    def chest(x,y):
        e=np.hypot((fr[:,0]-x),(fr[:,1]-y));k=np.argsort(e)[:6];return float(fr[k,2].max()) if e[k[0]]<.05 else -1.
    # the inner robe is white
    F[q,3]=0.;g0=C[q].max(1,keepdims=True);C[q]=lin(np.array([0xdf,0xe4,0xf6])/255.)*np.clip(.55+.45*g0/max(g0.max(),.01),.5,1.)
    strap=[c for c in np.unique(l[used]) if met[l==c].mean()<60 and abs(np.ptp(p[l==c][:,0])-.40)<.03 and abs(np.ptp(p[l==c][:,1])-.473)<.03 and p[l==c][:,2].min()>.05]
    if strap:qs=np.isin(l,strap);F[qs,3]=0;C[qs]=lin(np.array([0x95,0x19,0x16])/255.)*.9
    P1=p[d['I'].reshape(-1,3)].mean(1);cut=q[d['I'].reshape(-1,3)].all(1)&(P1[:,2]>.0)&(P1[:,1]>1.575)&((np.abs(P1[:,0])<.012+.052*np.clip((P1[:,1]-1.575)/.10,0,1))|(P1[:,1]>1.605)) # the robe is open inside the collar
    d['I']=d['I'].reshape(-1,3)[~cut]
    d['I']=d['I'].reshape(-1,3);d['I']=d['I'][~old[d['I']].any(1)];parts,skin,hair,chin,O,im=monk.head(lv,POSTER['tang'],lin,srgb);sh=np.array(CHINAT)-chin;src=np.flatnonzero(isk&(wh>.95))[0];nk=np.flatnonzero((wn>.1)&(met<60));out=[]
    if '' or len(nk)==0:nk=np.flatnonzero(wh>.5)
    for V,I,c,f,n in parts:out.append((V+sh,I,c,f,n,0))
    pal=dict(skin=skin,white=lin(np.array([0xdf,0xe4,0xf6])/255.),gold=lin(np.array([0xfe,0xb6,0x35])/255.))
    for kind,V,I,L in monk.dress(CHINAT,chest):
        n=monk.norms(V,I)
        if kind=='skin':
            k=V-[0,0,V[:,2].mean()];n=np.where((n*[1,0,1]*k).sum(1,keepdims=True)<0,-n,n)
        else:n=np.where((n[:,2]*np.sign(V[:,2]-.03)+n[:,0]*np.sign(V[:,0])*.3)[:,None]<0,-n,n)
        g=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]);fl=(g*n[I].mean(1)).sum(1)<0;I=I.copy();I[fl]=I[fl][:,::-1];out.append((V,I,pal[kind]*L[:,None],np.zeros((len(V),4)),n,1 if kind=='skin' else 2))
    chestv=np.flatnonzero(q)[0]
    for V,I,c,f,n,how in out:
        n0=len(p);near=np.full(len(V),src) if how==0 else nk[[np.argmin(np.abs(P0[nk,1]-v[1])*3+np.abs(P0[nk,0]-v[0])) for v in V]] if how==1 else np.full(len(V),chestv)
        for k2 in list(d):
            if k2 in('I','POSITION'):continue
            d[k2]=np.r_[d[k2],d[k2][near]]
        d['NORMAL'][n0:,:3]=np.round(np.clip(n,-1,1)*127).astype(np.int8);d['_MRE'][n0:]=d['_MRE'][src] if how<2 else d['_MRE'][chestv];d['I']=np.r_[d['I'],(I+n0).astype(d['I'].dtype)];p=np.r_[p,V];C=np.r_[C,c];F=np.r_[F,f]
    if suf=='-close':
        mk=np.ones(im.shape[:2],np.float32);newhead.pic=(im,mk)
    return p,C,F
def bake(h,suf):
    J,d,X=load('/tmp/mk/orig/'+h+suf+'.glb');raw=open('/tmp/mk/orig/'+h+suf+'.glb','rb').read();n=struct.unpack('<I',raw[12:16])[0]
    S=None
    if X.get('shadow') is not None:a=J['accessors'][X['shadow']];v=J['bufferViews'][a['bufferView']];S=np.frombuffer(raw[28+n:],CT[a['componentType']],a['count'],v['byteOffset']).reshape(-1,3).copy()
    N=[b[0] for b in X['spec']['bones']];par={b[0]:b[1] for b in X['spec']['bones']};hd=N.index('head');up=set()
    for k in N:
        q=k
        while q and q!='head':q=par[q]
        if q:up.add(N.index(k))
    j,w=d['JOINTS_0'],d['WEIGHTS_0']/255.;wh=(w*np.isin(j,list(up))).sum(1);wl=(w*np.isin(j,[N.index(k) for k in('hips','legUR','legLR','footR','legUL','legLL','footL','spine')])).sum(1)
    p=d['POSITION'].astype(float);R=X['spec']['R'];hy=sum(R[k] for k in('hip','sp','ch','nk','hd'));half=.26 if h!='bull' else .34;cy=hy+.16;px=np.stack([(p[:,0]/half+1)*320,(1-(p[:,1]-cy)/half)*320],1)
    im,k,skin,T,m=face(h);C=lin(np.maximum(d['COLOR_0'][:,:3]/255.,0)) if 0 else d['COLOR_0'][:,:3]/255.
    # which piece is which
    l=comps(d);cs=np.unique(l);dead=[];skins=[];best=(0,None)
    for c in cs:
        q=l==c
        if wh[q].mean()<.5:continue
        a,b=px[q].min(0),px[q].max(0);z=p[q][:,2].max();met=d['_MRE'][q][:,0].mean()
        lim=dict(sha=(165,475,238,446),bajie=(130,510,205,495),bull=(200,440,270,610),dragon=(180,460,238,451),wukong=(195,445,264,432)).get(h,(190,450,238,451))
        if a[0]>=lim[0] and b[0]<=lim[1] and a[1]>=lim[2] and b[1]<=lim[3] and z>.07 and met<150 and q.sum()<(320 if suf=='-close' else 200):dead.append(c)
        if a[0]<300 and b[0]>340 and a[1]<330 and b[1]>400 and z>.12 and z>best[0]+ (0) and q.sum()>300*(1 if suf=='-close' else .1) and not(h=='wukong' and a[0]<150):
            best=(z,c)
    if h=='tang':
        for c in cs:
            q=l==c;a,b=px[q].min(0),px[q].max(0)
            if q.sum()<41 and a[0]>286 and b[0]<354 and a[1]>148 and b[1]<242 and p[q][:,2].min()>.05:dead.append(c)
    if h in('wukong','bull'):
        for c in cs: # tufts that hang over the eyes, and the big ring: the painted one is enough
            q=l==c;a,b=px[q].min(0),px[q].max(0)
            if wh[q].mean()<.5 or p[q][:,2].max()<.12:continue
            for t in({'wukong':[(149,306,216,310),(333,490,216,310)],'bull':[(147,297,223,315),(342,492,223,315),(272,367,401,495)]}[h]):
                if max(abs(a[0]-t[0]),abs(b[0]-t[1]),abs(a[1]-t[2]),abs(b[1]-t[3]))<9:dead.append(c)
    if h=='wukong':
        for c in cs: # the old side tufts and beard: fur.py grows new ones
            q=l==c;e=px[q].mean(0)
            if wh[q].mean()<=.5:continue
            if 214<e[1]<560 and 40<abs(e[0]-320)<240 and p[q][:,2].min()>.02 and d['_MRE'][q][:,0].mean()<20 and q.sum()<200:dead.append(c)
            elif 150<abs(e[0]-320)<240 and 250<e[1]<430 and p[q][:,2].min()>-.03:dead.append(c) # and the flat round ears with their rings: fur covers the place
    if h=='bajie':
        for c in list(dead):
            q=l==c;a,b=px[q].min(0),px[q].max(0)
            if a[1]>465:dead.remove(c) # his beard
        big=max((c for c in cs if wh[l==c].mean()>.5 and abs(px[l==c][:,0].mean()-320)<12 and d['COLOR_0'][l==c][:,0].mean()>1.3*d['COLOR_0'][l==c][:,2].mean() and px[l==c][:,1].max()>560),key=lambda c:(l==c).sum());sn=[c for c in cs if wh[l==c].mean()>.5 and 210<px[l==c][:,0].min()<225 and 285<px[l==c][:,1].min()<296];skins=[big]+sn
        dead=[c for c in dead if c not in skins]
    else:skins=[best[1]]
    print(h+suf,len(d["I"]),'removed',len(dead),'pieces, painted',[(int((l==c).sum())) for c in skins if c is not None])
    kill=np.isin(l,dead);d['I']=d['I'][~kill[d['I']].any(1)];S=S if S is None else S[~kill[S].any(1)]
    isk=np.isin(l,skins)&(wh>.3)
    bone=np.array(N)[j[np.arange(len(j)),w.argmax(1)]];cl=classes(h,C,d['_MRE'][:,0]/255.,bone);cloth=np.isin(cl,CLOTH[h].split())&(bone!='weapon')
    if h=='wukong':q=(bone=='weapon')&np.isin(cl,['red','scarf','gem']);C[q]=lin(np.array([0xea,0xbd,0x67])/255.)*np.clip(C[q][:,:1]/.3,.45,1.1);d['_MRE'][q,0]=255;d['_MRE'][q,1]=70
    # skin everywhere takes the poster's tone
    mean=C[isk].mean(0);near=np.linalg.norm(C/np.maximum(C.max(1,keepdims=True),.02)-mean/mean.max(),axis=1)<(.16 if h not in('bull','wukong') else .09);near&=~cloth;near&=(C.max(1)>mean.max()*.45)&(d['_MRE'][:,0]<60);sk=lin(skin)*{'sha':.62,'bajie':.9}.get(h,1)
    if h!='bull':C[near]=np.clip(sk*np.clip((C[near].max(1)/mean.max())[:,None],.6,1.25),0,1)
    if h=='tang': # a shaved scalp that fades out above the ears; inner ears in skin, not red
        a=np.maximum(1-sm(-18,18,px[:,1]-np.interp(np.abs(px[:,0]-320),[0,60,110,135],[215,222,262,320])),(1-sm(-.06,.0,p[:,2]))*(1-sm(330,400,px[:,1])))*isk;tone=np.clip(C.max(1)/C[isk].max(1).mean(),.8,1.1)[:,None];C=C*(1-a[:,None])+lin(skin)*[.80,.77,.80]*tone*a[:,None]
        e2=(wh>.5)&~isk&(np.abs(px[:,0]-320)>95)&(np.abs(px[:,0]-320)<160)&(px[:,1]>290)&(px[:,1]<420)&(d['_MRE'][:,0]<60);C[e2]=lin(skin)*.62
    # the head takes the poster's proportions
    ring=np.array([[320+330*np.cos(t),300+330*np.sin(t)] for t in np.linspace(0,2*np.pi,16,endpoint=False)]);f=tps(np.r_[m,ring],np.r_[T-m,ring*0],2.);dx=f(px);zf=(.25+.75*sm(-.12,0,p[:,2]))*np.clip(wh,0,1);zf=np.where(isk&(h=='tang'),np.clip(wh,0,1),zf);dx*=zf[:,None];qx=px+dx
    if h=='wukong':
        y=qx[:,1];a=np.abs(qx[:,0]-320);inn=np.interp(y,[200,320,400,460,520],[104,100,90,68,34]);kx=np.interp(y,[-60,40,150,215,290,360,430,520,620],[.66,.78,.92,.98,.88,.74,.6,.5,.42]);big=[c for c in cs if (l==c).sum()>(1000 if suf=='-close' else 100)];f2=~isk&(wh>.3)&~np.isin(l,big);n2=np.where(a>inn,inn+(a-inn)*kx,a)
        # two peaks and a dip: the hair (not the gold) sinks in the middle and sweeps up over the temples, and the sides lie closer
        hr=f2&(d['_MRE'][:,0]<100)|(np.isin(l,big)&~isk&(wh>.3));a2=np.abs(qx[:,0]-320);sg=np.sign(qx[:,0]-320);up=np.clip((185-qx[:,1])/170,0,1.35);pk=np.exp(-((a2-118)/46)**2);dy=up*(78*np.exp(-(a2/58)**2)-104*pk);ox=up*30*pk
        qx[:,1]=np.where(hr,qx[:,1]+dy,qx[:,1]);qx[:,0]=np.where(hr,320+sg*(np.where(a2>120,120+(a2-120)*np.interp(qx[:,1],[60,160,300,360],[1,.72,.66,.9]),a2)+ox),qx[:,0])
        cap=np.isin(l,big)&~isk&(wh>.3);p[:,2]-=np.where(cap,.035*sm(.02,.1,p[:,2]),0) # the layer under the fur stays under it
        qx[:,0]=np.where(f2,320+np.sign(qx[:,0]-320)*n2,qx[:,0]);qx[:,1]=np.where(f2&(y>430),y+(y-430)*.12*np.clip(1-a/90,0,1),qx[:,1]);p[:,2]=np.where(f2&(y>420)&(p[:,2]>0),p[:,2]+.03*sm(420,560,y),p[:,2])
    p[:,0]=(qx[:,0]/320-1)*half;p[:,1]=cy-(qx[:,1]/320-1)*half
    if h in RELIEF:
        rz=relief(qx[:,0],qx[:,1],T)*RELIEF[h]*isk*sm(.02,.07,p[:,2]);p[:,2]+=rz;o3=d['NORMAL'][:,:3]/127.;nn=normals(p,d['I'].astype(int),o3,isk);k2=(isk&(p[:,2]>.0))[:,None];o3=np.where(k2,nn,o3);d['NORMAL'][:,:3]=np.round(np.clip(o3,-1,1)*127).astype(np.int8)
    if h=='bull':p[:,2]=np.where(wh>.3,np.where(p[:,2]>.1,.1+(p[:,2]-.1)*.6,p[:,2]),p[:,2])
    nz=d['NORMAL'][:,2]/127.;F=np.zeros((len(p),4));F[:,0]=np.clip((qx[:,0]-WIN[0])/WIN[2],0,1);F[:,1]=np.clip((qx[:,1]-WIN[1])/WIN[2],0,1);F[:,2]=isk*sm(-.05,.3,nz);F[:,3]=cloth
    if h=='wukong':
        o4=(wh>.3)&(p[:,2]>-.12);X4=np.stack([320*(p[o4,0]/half+1),320*(1-(p[o4,1]-cy)/half)],1);Z4=p[o4,2];k4=isk[o4]
        def sf(x,y):
            if y>472:return sf(x,472)-.012+(y-472)*.00062
            a=np.hypot(X4[:,0]-x,X4[:,1]-y);j1=a<13
            if j1.sum()>2 and y>240:return float(np.percentile(Z4[j1],85))
            j1=np.argsort(a)[:12];return float(np.median(Z4[j1])) if y>240 else float(np.clip(np.median(Z4[j1]),-.03,.06))
        cp=np.r_[cap&(p[:,2]>.03)&(np.abs(qx[:,0]-320)<112)&(qx[:,1]>246)];d['I']=d['I'][~cp[d['I']].all(1)] # what lies hidden behind the face
        V4,I4,L4=tufts(sf,suf=='-close');P4=np.stack([(V4[:,0]/320-1)*half,cy-(V4[:,1]/320-1)*half,V4[:,2]],1);n5=8 if suf=='-close' else 4;n0=len(p);src=np.flatnonzero(~isk&(wh>.95)&(cl=='fur'))[0]
        g=np.cross(P4[I4[:,1]]-P4[I4[:,0]],P4[I4[:,2]]-P4[I4[:,0]]);n4=len(P4);N4=np.zeros((n4,3));[np.add.at(N4,I4[:,c],g) for c in range(3)];N4/=np.linalg.norm(N4,axis=1,keepdims=True)+1e-12
        cen=P4.reshape(-1,8 if suf=='-close' else 4,3).mean(1).repeat(8 if suf=='-close' else 4,0);fl=np.sign(((P4-cen)*N4).sum())or 1;N4*=fl
        if fl<0:I4=I4[:,::-1]
        tk=(isk|cap)[d['I']].all(1);tr=[p[d['I'][tk][:,k]] for k in range(3)];V5,I5,L5=fur(lambda dx,y:(dx/320*half,cy-(y/320-1)*half),tr,['-close','','-light'].index(suf));g=np.cross(V5[I5[:,1]]-V5[I5[:,0]],V5[I5[:,2]]-V5[I5[:,0]]);N5=np.zeros((len(V5),3));[np.add.at(N5,I5[:,c],g) for c in range(3)];N5/=np.linalg.norm(N5,axis=1,keepdims=True)+1e-12
        P4=np.r_[P4,V5];I4=np.r_[I4,I5+n4];L4=np.r_[L4,L5];N4=np.r_[N4,N5];n4=len(P4);print('fur',len(V5),'points',len(I5),'triangles')
        fc=[lin(np.array([int(c[i:i+2],16) for i in(0,2,4)])/255.) for c in('3d140c','7c3f1c','d48f45')];C4=np.where(L4[:,None]<.5,fc[0]+(fc[1]-fc[0])*(L4[:,None]*2),fc[1]+(fc[2]-fc[1])*(L4[:,None]*2-1))
        for q4 in list(d):
            if q4 in('I','POSITION'):continue
            d[q4]=np.r_[d[q4],np.repeat(d[q4][src:src+1],n4,0)]
        d['NORMAL'][n0:,:3]=np.round(N4*127).astype(np.int8);d['I']=np.r_[d['I'],(I4+n0).astype(d['I'].dtype)];p=np.r_[p,P4];C=np.r_[C,C4];F=np.r_[F,np.zeros((n4,4))];wh=np.r_[wh,np.ones(n4)];wl=np.r_[wl,np.zeros(n4)]
    # a smaller head on longer legs
    sL,sH=BODY[h];H=R['hip'];hz=.012;e=np.array([0,hy,hz]);p+=(np.clip(wh,0,1)*(sH-1))[:,None]*(p-e);dn=SINK.get(h,0);p[:,1]-=dn*np.clip(wh,0,1);D=H*(sL-1);p[:,1]+=np.where(p[:,1]<H,p[:,1]*(sL-1)*wl+D*(1-wl),D)
    R=dict(R);R['hip']*=sL;R['lu']*=sL;R['ll']*=sL;R['head']*=sH;R['hd']-=SINK.get(h,0);bn=[]
    for b in X['spec']['bones']:
        b=json.loads(json.dumps(b))
        if b[0]=='hips':b[2][1]*=sL
        if b[0][:4] in('legU','legL','foot'):b[2][1]*=sL
        if b[0]=='head':b[2][1]-=SINK.get(h,0)
        bn.append(b)
    X=dict(X);X['spec']={'R':R,'bones':bn}
    if h=='tang':p,C,F=newhead(d,p,C,F,l,wh,np.isin(l,skins),N,suf)
    d['POSITION']=p.astype(np.float32);c4=d['COLOR_0'].copy();c4[:,:3]=np.round(np.clip(C,0,1)*255);d['COLOR_0']=c4.astype(np.uint8);d['_FACE']=np.round(np.clip(F,0,1)*65535).astype(np.uint16)
    d['I']=d['I'].reshape(-1,1);save(J,{**d,'S':None if S is None else S.reshape(-1,1)},X,OUT+h+suf+'.glb')
    if suf=='-close':
        # colour bleeds out to the skin tone, alpha says where the paint is
        if h=='tang':im,k=newhead.pic
        eye=np.clip((im[...,0]-im[...,1:].max(-1)*1.5-.3)*4,0,1)[...,None]*(h=='bull');im=srgb(np.clip(lin(im)*({'bull':.62,'sha':.85,'wukong':.85}.get(h,1)*(1-eye)+1.*eye),0,1));v=im*np.clip(k*3,0,1)[...,None]+skin*(1-np.clip(k*3,0,1)[...,None]);Image.fromarray((np.dstack([v,k])*255).astype(np.uint8)).resize((640,640),Image.LANCZOS).save(OUT+'face-'+h+'.webp',quality=90,alpha_quality=95,method=6)
CUT={'wukong':(165,690,150,150),'tang':(80,640,150,150),'sha':(20,650,170,170),'bajie':(0,420,110,150),'dragon':(110,640,120,170),'fan':(0,640,110,180),'bull':(0,610,150,190),'bone':(90,640,140,190)}
def cloths():
    for h,(x,y,a,b) in CUT.items():
        P=POSTER[h];k=P.shape[1]/320.;c=P[int(y*k):int((y+b)*k),int(x*k):int((x+a)*k)];c=cv2.resize(c,(512,512),interpolation=cv2.INTER_CUBIC);c=np.clip(c+.4*(c-cv2.GaussianBlur(c,(0,0),2)),0,1)
        # even out the light so that no tile has a dark corner
        lo=cv2.GaussianBlur(c,(0,0),110,borderType=cv2.BORDER_REFLECT);c=np.clip(c*(lo.mean((0,1))/np.maximum(lo,.03))**.7,0,1);L=lin(c);l=L@[.2126,.7152,.0722];c=srgb(np.clip(L*(.13/l.mean()),0,1));l=lin(c)@[.2126,.7152,.0722]
        Image.fromarray((np.dstack([c,np.ones(l.shape)])*255).astype(np.uint8)).convert('RGB').save(OUT+'cloth-'+h+'.webp',quality=84,method=6);print(h,'cloth light',round(float(l.mean()),3))
if __name__=='__main__':
    cloths()
    for h in (sys.argv[1:] or B):
        for s in ['-close','','-light']:bake(h,s)
