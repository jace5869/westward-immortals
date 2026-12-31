'''Tang's head, neck and collar, built new. The face was measured in 3D from his poster (tang_face.npy: 468 points, picture x y and depth). On the poster he looks down by about 35 degrees:
here the measured face is set upright, a skull is grown round it, and every point of the head knows its place on the poster, so that the painting lies on it the way it was drawn.'''
import numpy as np,cv2,os
from scipy.interpolate import RBFInterpolator
from scipy.optimize import linear_sum_assignment
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.abspath(__file__))
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
CHIN,TOPF,CL,CR,NOSE=152,10,234,454,1
class Face:
    def __init__(s):
        P=np.load(os.path.join(HERE,'tang_face.npy'))[:468].astype(float);s.o=P[[CL,CR]].mean(0);Q=(P-s.o)*[1,-1,-1] # x right, y up, z to the viewer
        a=np.arctan2(*(Q[CR]-Q[CL])[[1,0]]);R1=np.array([[np.cos(a),np.sin(a),0],[-np.sin(a),np.cos(a),0],[0,0,1]]);Q=Q@R1.T
        b=np.arctan2(*(Q[CR]-Q[CL])[[2,0]]);R2=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Q=Q@R2.T
        v=Q[TOPF]-Q[CHIN];t=np.arctan2(v[2],v[1])-np.radians(2);R3=np.array([[1,0,0],[0,np.cos(t),np.sin(t)],[0,-np.sin(t),np.cos(t)]]);U=Q@R3.T;s.R=R3@R2@R1;s.pitch=np.degrees(t)
        c=U[[TOPF,CHIN,NOSE],0].mean();U[:,0]-=c;s.c=c
        # the same left and right
        D=np.linalg.norm((U*[-1,1,1])[:,None]-U[None],axis=2);i,j=linear_sum_assignment(D);U=(U+U[j]*[-1,1,1])/2
        s.k=.146/(U[CR,0]-U[CL,0]);s.sy=.90;s.U=U;s.V=U*s.k*[1,s.sy,1.0] # metres; a little shorter than painted
    def poster(s,V):
        '''metres in the head's frame -> place on the poster, and how squarely it faces the painter'''
        U=V/s.k/[1,s.sy,1.0]+[s.c,0,0];Q=U@s.R;return np.stack([Q[:,0]+s.o[0],s.o[1]-Q[:,1]],1),Q[:,2]
F=Face()
def shape():
    '''distance from the middle of the head to its skin, in every direction'''
    V=F.V;O=np.array([0,V[CL,1]+.004,V[CL,2]-.012]);A=V-O;dirs=[unit(A)];rad=[np.linalg.norm(A,axis=1)]
    lon=np.radians(np.arange(-180,180,12));lat=np.radians(np.arange(-84,90,10));g=np.array([[np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)] for b in lat for a in lon]);g=np.r_[g,[[0,-1,0]]];near=cKDTree(dirs[0]).query(g)[0];g=g[near>np.where((g[:,1]<-.45),.24,.38)]
    # the skull: an egg, fuller behind, that runs on from the forehead
    c=np.array([0,.020,-.006]);rx,rt,rb=.0815,.106,.093;fz=(V[TOPF,2]-O[2]-c[2])/(1-((V[TOPF,1]-O[1]-c[1])/rt)**2.25)**(1/2.25)
    def egg(d):
        r=np.full(len(d),.1)
        for _ in range(80):
            q=d*r[:,None]-c;z=np.where(q[:,2]>0,q[:,2]/fz,q[:,2]/rb);y=np.where(q[:,1]>0,q[:,1]/rt,q[:,1]/.080);f=((np.abs(q[:,0])/rx)**2.25+np.abs(y)**2.25+np.abs(z)**2.25)**(1/2.25);r=r/f**.7
        return r
    r=egg(g)
    # under the jaw it closes towards the neck
    chin=V[CHIN]-O;az=np.degrees(np.arctan2(np.abs(g[:,0]),g[:,2]));jaw=np.interp(az,[0,40,75,100,180],[chin[1]+.010,chin[1]+.018,chin[1]+.034,chin[1]+.040,chin[1]+.040]);jaw=np.where(np.hypot(g[:,0],g[:,2])<.12,chin[1]+.034,jaw);r2=jaw/np.minimum(g[:,1],-.05);h=np.exp(-r/.006)+np.exp(-r2/.006);r=np.where(g[:,1]<-.30,-.006*np.log(h),r)
    dirs.append(g);rad.append(r);D=np.concatenate(dirs);R=np.concatenate(rad);w=np.r_[np.full(468,2e-6),np.full(len(g),4e-4)]
    return O,RBFInterpolator(D,R,kernel='thin_plate_spline',smoothing=w,degree=1),chin
def ball(nx,ny):
    '''a grid of directions, finer over the face'''
    u=np.linspace(-1,1,nx,endpoint=False);lon=np.pi*(np.sign(u)*(.42*np.abs(u)+.58*np.abs(u)**2.2));v=np.linspace(0,1,ny);la=np.linspace(-90,90,361);dens=1+2.6*np.exp(-((la+14)/26)**2);cum=np.cumsum(dens);cum=(cum-cum[0])/(cum[-1]-cum[0]);lat=np.radians(np.interp(v,cum,la))
    g=np.array([[np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)] for b in lat for a in lon]);I=[]
    for i in range(ny-1):
        for j in range(nx):a,b,c,d=i*nx+j,i*nx+(j+1)%nx,(i+1)*nx+(j+1)%nx,(i+1)*nx+j;I+=[(a,b,c),(a,c,d)]
    return g,np.array(I)
def norms(P,I):
    k=np.round(P*50000).astype(np.int64);_,v=np.unique(k,axis=0,return_inverse=True);v=v.ravel();T=v[I];g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros((v.max()+1,3))
    for c in range(3):np.add.at(N,T[:,c],g)
    return unit(N[v])
def ear():
    '''one ear seen from outside: x forward, y up, z out: a rim that curls over, a second fold, a hollow, a lobe'''
    n,k=22,8;V=[];I=[];L=[]
    for i in range(k):
        r=i/(k-1)
        for j in range(n):
            a=2*np.pi*j/n;c,s=np.cos(a),np.sin(a);wx=.0185*(1+.20*s);x=c*wx*r-.004*s*r;y=s*.0335*r;rim=np.exp(-((r-.88)/.12)**2)*(.0065 if s>-.5 else .0035)*(1 if c<.6 else .35);fold=np.exp(-((r-.55)/.13)**2)*.0042*(c<.3)*(s>-.75);bowl=-.0075*np.exp(-(r/.38)**2);z=rim+fold+bowl;V.append((x,y,z));L.append(.70+(rim+fold)*55+bowl*58)
    for i in range(k-1):
        for j in range(n):q=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j];I+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    o=len(V)
    for j in range(n):b=V[(k-1)*n+j];V.append((b[0]*.7,b[1]*.8,-.024));L.append(.5)
    for j in range(n):q=[(k-1)*n+j,(k-1)*n+(j+1)%n,o+(j+1)%n,o+j];I+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    return np.array(V),np.array(I),np.clip(np.array(L),.58,1.05)
def ribbon(path,up,wd,th,n):
    '''a band of cloth along a path; up: which way its broad side leans. Returns points, triangles, light'''
    t=np.linspace(0,1,len(path));s=np.linspace(0,1,n);f=lambda a:np.stack([np.interp(s,t,np.array(a,float)[:,k]) for k in range(np.shape(a)[1])],1);P=f(path)
    for _ in range(3):P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    T=unit(np.gradient(P,axis=0));U=f(up);U=unit(U-T*(U*T).sum(1,keepdims=True));N=np.cross(U,T);w=np.interp(s,np.linspace(0,1,len(wd)),wd);prof=[(-.5,0,.62),(-.48,1,.86),(-.2,1.15,1.),(.1,1.05,.94),(.4,1.25,1.05),(.5,.9,.9),(.5,0,.6)];V=[];I=[];L=[];m=len(prof)
    for i in range(n):
        for a,b,l in prof:V.append(P[i]+U[i]*a*w[i]+N[i]*b*th);L.append(l)
    for i in range(n-1):
        for j in range(m-1):q=[i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j];I+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    return np.array(V),np.array(I),np.array(L)
DOT=dict(x=.0150,r=.0047,rows=4,step=.0205) # his ordination marks: two columns, how big, how far apart (metres)
def dots(O,rf,level,scar):
    '''raised marks from the hairline up over the crown'''
    n,m=[(12,4),(8,3),(6,2)][level];at=lambda x,a:(lambda g:O+g*rf(g[None])[0])(unit(np.array([x/.115,np.sin(a),np.cos(a)*1.0])));arc=np.radians(np.arange(20,125,.5));L=np.array([at(0,a) for a in arc]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];s0=np.interp(HAIR,L[:60,1]-O[1],s[:60]);V=[];I=[];N=[]
    for r in range(DOT['rows']):
        a=np.interp(s0+DOT['step']*r,s,arc)
        for sd in(-1,1):
            c=at(sd*DOT['x'],a);e=.004;gu=at(sd*DOT['x'],a+e)-at(sd*DOT['x'],a-e);gx=at(sd*DOT['x']+e,a)-at(sd*DOT['x']-e,a);nn=unit(np.cross(gx,gu));nn=nn if nn@(c-O)>0 else -nn;u=unit(gu);x=np.cross(u,nn);o=len(V)
            for i in range(m):
                t=np.pi/2*i/m;rr=DOT['r']*np.cos(t);h=DOT['r']*.42*np.sin(t)-.0006
                for j in range(n):b=2*np.pi*j/n;d=x*np.cos(b)+u*np.sin(b);V.append(c+d*rr+nn*h);N.append(unit(d*np.cos(t)*.8+nn*(np.sin(t)+.25)))
            V.append(c+nn*(DOT['r']*.42-.0006));N.append(nn);top=len(V)-1
            for i in range(m-1):
                for j in range(n):q=[o+i*n+j,o+i*n+(j+1)%n,o+(i+1)*n+(j+1)%n,o+(i+1)*n+j];I+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
            for j in range(n):I.append((o+(m-1)*n+j,o+(m-1)*n+(j+1)%n,top))
    V,I,N=np.array(V),np.array(I),np.array(N);g=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]);f=(g*N[I].mean(1)).sum(1)<0;I[f]=I[f][:,::-1];return V,I,np.repeat(scar[None],len(V),0),np.zeros((len(V),4)),N
HAIR=.092 # height of the lowest pair above the middle of the head
WINP=(98,180,206) # the square of the poster that his face picture holds
def picture(img,lin,srgb,size=768):
    x0,y0,w=WINP;xm=199.9;g=np.mgrid[0:size,0:size].astype(np.float32);X=g[1]/size*w+x0;Y=g[0]/size*w+y0;hb=np.abs(X-199.9);yb=274-(hb-10)*.43;db=Y-yb;Ys=(Y+db*.62*np.exp(-(db/7.5)**2)*sm(4,12,hb)*sm(68,58,hb)).astype(np.float32);im=cv2.remap(img,X-.5,Ys-.5,cv2.INTER_LANCZOS4);im=np.clip(im,0,1);im=np.clip(im+.35*(im-cv2.GaussianBlur(im,(0,0),3.2)),0,1)
    for dx in(-12.7,16.8): # the two painted marks that fall inside the picture: dots() makes them all, raised
        m=(np.hypot(X-(xm+dx),Y-200)<6.5).astype(np.uint8);im=cv2.inpaint((im*255).astype(np.uint8),m,9,cv2.INPAINT_TELEA).astype(np.float32)/255
    # light from both sides alike: each side takes half of the other's
    xc=199.9;fl=cv2.remap(im,((2*xc-X-x0)/w*size).astype(np.float32),g[0],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);lo=cv2.GaussianBlur(im,(0,0),size*.03);lf=cv2.GaussianBlur(fl,(0,0),size*.03);im=np.clip(im*(((lo+lf)/2+.02)/(lo+.02)),0,1)
    # the gold of the sky that rims his cheeks is not skin: bring it to the tone beside it
    tn=np.median(im[int((292-y0)/w*size):int((312-y0)/w*size),int((172-x0)/w*size):int((184-x0)/w*size)].reshape(-1,3),0);ed=(sm(20,34,np.abs(X-xc))*sm(268,282,Y))[...,None];lu=np.clip(im.max(-1,keepdims=True)/tn.max(),.55,1.04);im=im*(1-ed*.85)+tn*lu*ed*.85
    ex=np.exp(-((np.abs(X-xc)-54)/12)**2-((Y-268)/9)**2)[...,None];soft=cv2.GaussianBlur(im,(0,0),7);tone=cv2.GaussianBlur(im,(0,0),60)*1.0;im=np.clip(im+ex*np.clip(tone-soft,0,.3)*.75,0,1).astype(np.float32)
    # shaved hair, stronger than painted, since the game's sun washes it out
    py=Y+.0;hx=np.abs(X-xc);line=258-.0105*np.clip(hx-8,0,60)**2+0*hx;hz=sm(4,-5,py-(204+.0090*hx**2))*(1-np.clip((im[...,0]-im[...,1]*1.75)*7,0,1));im=im*(1-hz[...,None]*(1-np.array([.74,.70,.68])))
    dk=np.clip((.24-im.max(-1))/.12,0,1)[...,None]*(1-hz[...,None]);im=im*(1-.25*dk) # brows and lashes as dark as ink
    return np.clip(im*COOL,0,1).astype(np.float32)
COOL=np.array([1.0,1.0,1.03]) # against the orange of his sun
def head(level,img,lin,srgb):
    '''points, triangles, colour (linear), face values, normals of head and ears, standing at the origin (chin at y = 0)'''
    O,rf,chin=shape();nx,ny=[(112,92),(56,46),(28,25)][level];g,I=ball(nx,ny);R=rf(g);P=O+g*R[:,None];N=norms(P,I);N=np.where((N*g).sum(1,keepdims=True)<0,-N,N)
    pp,_=F.poster(P);dn=N/[1,1/F.sy,1.0];Q=unit(N)@F.R;face=Q[:,2] # how squarely the point looks at the painter
    x0,y0,w=WINP;uv=np.stack([(pp[:,0]-x0)/w,(pp[:,1]-y0)/w],1);im=picture(img,lin,srgb,768);lo=cv2.GaussianBlur(im,(0,0),9)
    smp=lambda a,u:cv2.remap(a.astype(np.float32),(np.clip(u[:,0],.01,.99)*768).astype(np.float32)[None],(np.clip(u[:,1],.01,.99)*768).astype(np.float32)[None],cv2.INTER_LINEAR)[0]
    up=sm(-.02,.03,P[:,1]-O[1]);mask=sm(.04,.34,face)*sm(.80+.14*up,.50+.22*up,np.abs(Q[:,0]))*sm(1.02,.93,np.abs(P[:,0])/.0815)
    q=lambda x,y:lin(lo[int((y-y0)/w*768),int((x-x0)/w*768)]);skin=(q(162,310)+q(238,310)+q(166,297)+q(234,297))/4;hair=(q(172,192)+q(228,192)+q(200,186))/3
    # behind the painting: skin, and shaved hair above a line that runs from the brow round the ear to the nape
    y=P[:,1]-O[1];z=P[:,2]-O[2];yb=F.V[TOPF,1]-O[1];hl=np.interp(z,[-.12,-.075,-.045,-.022,-.008,.012,.03,.055,.08,.12],[-.052,-.050,-.036,-.010,.012,.004,.030,.052,yb+.006,yb+.012]);a=sm(-.012,.012,y-hl)[:,None];C=skin*(1-a)+hair*a
    C=C*(1-.42*sm(chin[1]+.02,chin[1]-.004,y)*sm(.05,.0,z))[:,None] # the shade under the jaw
    C*=1-.10*np.exp(-((np.abs(P[:,0])-.074)/.012)**2-((z-.004)/.02)**2)[:,None]
    own=np.concatenate([uv,mask[:,None],np.zeros((len(P),1))],1);V,J,L=ear();out=[(P,I,C,own,N)]
    out.append(dots(O,rf,level,lin(np.array([0x8e,0x48,0x32])/255.)))
    ey=(F.V[TOPF,1]*.0+F.V[[33,263],1].mean()+F.V[NOSE,1])/2+.004
    for sd in(-1,1):
        t=.34;c,s=np.cos(t),np.sin(t);xf,yu,zo=V[:,0],V[:,1],V[:,2];lean=-.16;xr=xf*np.cos(lean)-yu*np.sin(lean);yr=xf*np.sin(lean)+yu*np.cos(lean);xr,yr,zo=xr*.92,yr*.92,zo*.92;E=np.stack([sd*(.0815+zo*c-xr*s),ey+yr,O[2]-.004+xr*c+zo*s],1);K=J if sd<0 else J[:,::-1];n=norms(E,K);cen=np.array([sd*.06,ey,O[2]])
        if (n[:22]*[sd,0,0]).sum()<0:n=-n;K=K[:,::-1]
        red=np.clip((.80-L)/.5,0,1)[:,None];out.append((E,K,skin*L[:,None]*(1-red*np.array([-.10,.34,.40])),np.zeros((len(E),4)),n))
    c,s=np.cos(LEAN),np.sin(LEAN);T=np.array([[1,0,0],[0,c,-s],[0,s,c]]);out=[((V-O)@T.T+O,I,q,f,n@T.T) for V,I,q,f,n in out];return out,skin,hair,(F.V[CHIN]-O)@T.T+O,O,im
LEAN=np.radians(7)
def dress(base,chest):
    '''neck and crossed collar. base: where the chin is (metres, on the body); chest(x,y): how far forward the robe lies there'''
    cx,cy,cz=base;out=[];n,m=28,15;V=[];I=[];L=[] # the neck: from inside the head down between the shoulders, wider at its foot, with the two cords that run to the collarbones
    for i in range(m):
        t=i/(m-1);y=cy+.085-.225*t;rx=.047+.004*(1-t)**2+.030*sm(.55,.88,t);rz=.049+.020*sm(.58,.92,t);z0=cz-.066-.010*t+.016*sm(.7,1.,t)
        for j in range(n):
            a=2*np.pi*j/n;c,s=np.cos(a),np.sin(a);cord=.0030*np.exp(-((abs(((a+np.pi)%(2*np.pi))-np.pi)-(1.05-.75*t))/.20)**2);V.append((s*(rx+cord),y,z0+c*(rz+cord)));L.append((.60+.36*sm(.30,.65,t))*(1-.12*(c<-.2))+cord*22-.10*np.exp(-(s/.18)**2)*(c>0)*sm(.6,.9,t))
    for i in range(m-1):
        for j in range(n):q=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j];I+=[(q[0],q[2],q[1]),(q[0],q[3],q[2])]
    out.append(('skin',np.array(V),np.array(I),np.array(L)))
    for lay,(kind,o,wd,dw) in enumerate((('white',.0,.036,0.),)): # white inside, a gold band outside; his left side lies over the right
        for sd in(-1,1):
            top=.009+.013*(sd>0)+o;e=.012*(sd>0)
            pt=[(0,cy-.000-dw*.5,cz-.066-.060-o-dw*.3),(sd*(.050+dw*.6),cy-.010-dw*.5,cz-.066-.036-dw*.2),(sd*(.066+dw*.9),cy-.024-dw*.6,cz-.066+.006)]
            for u in np.linspace(.12,1,9):x=sd*((.062+dw*1.0)*(1-u)+(-.050+dw*.62)*u);y=cy-.034-dw*.55-u*(.150);pt.append((x,y,max(chest(x,y),cz-.066+.052*np.sqrt(max(0,1-(x/.075)**2)))+top+.010))
            upv=[(0,1,-.45),(sd*.35,1,-.35),(sd*.10,1,-.1)]+[(-sd*(.45+.35*u),.8-.2*u,.05) for u in np.linspace(.12,1,9)];V,I,L=ribbon(pt,upv,[wd*.9,wd,wd*1.05,wd*1.1,wd*1.1],.0045,30);out.append((kind,V,I,L))
    return out
if __name__=='__main__':
    print('looks down by %.0f degrees'%F.pitch,'width',np.ptp(F.V[:,0]).round(3),'chin to brow line',(F.V[TOPF,1]-F.V[CHIN,1]).round(3),'nose out',(F.V[NOSE]-F.V[CL]).round(3))
    O,r,c=shape();g,I=ball(112,92);P=O+g*r(g)[:,None];print(P.min(0).round(3),P.max(0).round(3))
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;N=norms(P,I);fig,ax=plt.subplots(1,4,figsize=(20,6))
    for k,a in enumerate((0,.6,1.2,1.571)):
        c,s=np.cos(a),np.sin(a);x=P[:,0]*c-P[:,2]*s;z=P[:,0]*s+P[:,2]*c;T=I[np.argsort(z[I].mean(1))];n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);n=unit(n);nz=n[:,0]*s+n[:,2]*c;nx=n[:,0]*c-n[:,2]*s;v=nz>0;sh=np.clip(.25+.6*(nz*.6+n[:,1]*.35+nx*-.4),0,1)
        from matplotlib.collections import PolyCollection
        ax[k].add_collection(PolyCollection(np.stack([x[T[v]],P[:,1][T[v]]],2),facecolors=np.stack([sh[v]]*3,1)));ax[k].set_xlim(-.14,.14);ax[k].set_ylim(P[:,1].min()-.01,P[:,1].max()+.01);ax[k].set_aspect('equal')
    plt.tight_layout();plt.savefig('/tmp/mk/monk.png',dpi=70)
