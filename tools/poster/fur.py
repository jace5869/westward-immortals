'''Fur grown from the skin: locks that lie on a head like shingles and sweep away from the face. Used for Wukong's side hair and beard.'''
import numpy as np
def unit(v):return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def cast(C,D,A,B,Cc):
    '''the outermost point where the ray from C along D leaves the triangles A B Cc'''
    e1=B-A;e2=Cc-A;h=np.cross(D,e2);a=(e1*h).sum(1);a=np.where(np.abs(a)<1e-12,1e-12,a);s=C-A;u=(s*h).sum(1)/a;q=np.cross(s,e1);v=(q@D)/a;t=(e2*q).sum(1)/a;ok=(u>=-.01)&(v>=-.01)&(u+v<=1.01)&(t>.01)
    return C+D*t[ok].max() if ok.any() else None
# round the face, one side: from the temple down the cheek and along the jaw to the middle of the chin. s, half width and height in head pixels, way of the hair (x y z), length in metres
LINE=np.array([
 # s    dx  y     flow x   y    z    len
 [0.00, 86,238,  .66, .74,-.40, .070],
 [0.10, 92,264,  .80, .55,-.45, .074],
 [0.22,100,294,  .92, .22,-.45, .078],
 [0.35,101,330,  .92,-.06,-.44, .080],
 [0.48, 97,366,  .84,-.34,-.38, .084],
 [0.61, 90,402,  .72,-.60,-.28, .088],
 [0.72, 78,434,  .54,-.82,-.12, .094],
 [0.84, 56,462,    .30,-.98, .12, .112],
 [0.93, 30,478,  .11,-1.0, .22, .110],
 [1.00,  6,484,  .01,-1.0, .26, .104]])
def fur(px2m,tri,level,seed=7):
    '''level 0 close-up, 1 battle, 2 phone. px2m(dx,y) -> x,y in metres; tri: the skin and the layer under the fur. Gives points, triangles, light 0..1, for both sides'''
    rows,cols,rings,sec,sub=[(7,15,7,5,2),(7,12,5,4,1),(4,10,4,3,1)][level];rng=np.random.default_rng(seed);A,B,Cc=tri;V=[];I=[];L=[];c0=np.array([0,px2m(0,372)[1],.015])
    fat=[1.12,1.45,2.0][level]
    def lock(P,n,f,ln,w,shade,curl):
        d0=unit(f+n*.32);d1=unit(f*1.0+n*.06+np.array([0,-.06,0])+curl);v=np.linspace(0,1,rings);S=P-n*.004-d0*ln*.10+np.outer(v,d0*ln)+np.outer(v*v,(d1-d0)*ln*.62);T=unit(np.gradient(S,axis=0));sd=unit(np.cross(T,n));nn=np.cross(sd,T)
        wd=w*np.interp(v,[0,.12,.32,.6,.85,1],[.35,.85,1,.70,.27,.012]);o=len(V)
        for i in range(rings):
            for j in range(sec):
                a=2*np.pi*j/sec+(np.pi/2 if sec==3 else 0);x,y=np.cos(a),np.sin(a);V.append(S[i]+sd[i]*x*wd[i]*.5+nn[i]*y*wd[i]*(.26 if y>0 else .10));L.append(np.clip(shade*.30+.78*v[i]**1.1+.10*(y>.5),0,1))
        for i in range(rings-1):
            for j in range(sec):q=[o+i*sec+j,o+i*sec+(j+1)%sec,o+(i+1)*sec+(j+1)%sec,o+(i+1)*sec+j];I.extend([(q[0],q[1],q[2]),(q[0],q[2],q[3])])
    for r in range(rows): # row 0 lies on the edge of the face, on top; the last is furthest back
        for c in range(cols):
            s=np.clip((c+(.5 if r%2 else 0)+rng.uniform(-.25,.25))/(cols-1),0,1);dx,y,fx,fy,fz,ln=[np.interp(s,LINE[:,0],LINE[:,k]) for k in range(1,7)];x,yy=px2m(dx-(4 if r==0 else 0),y);g=cast(np.array([x,yy,-.05]),np.array([0,0,1.]),A,B,Cc)
            if g is None:continue
            back=unit(np.array([.35,.0,-1.])*(1-s)+np.array([.10,-.55,-.8])*s);q=g+back*(r*[.0125,.0145,.024][level]+max(0,r-3)*.004);D=unit(q-c0);P=cast(c0,D,A,B,Cc)
            if P is None:P=q
            P=P if np.linalg.norm(P-q)<.03 else q
            if P[2]<-.010:continue
            n=unit(P-c0)
            for k in range(sub if r<4 else 1):
                f=unit(np.array([fx,fy,fz])+rng.normal(0,.19,3)*[1,1,.5]);f=unit(f-n*(f@n)*.75);l2=ln*(.60+.12*min(r,4))*(1.15 if r>4 else 1)*rng.uniform(.68,1.22);w=(.0108+.0024*min(r,5))*fat*rng.uniform(.85,1.2)
                P2=P+np.cross(n,f)*rng.uniform(-.006,.006)*(k>0);lock(P2,n,f,l2,w,rng.uniform(0,1)*(1-.13*r),rng.normal(0,.22,3))
    # the hairline under the band: short hair that parts in the middle and sweeps out over the brow
    for k in range([12,7,4][level]):
        u=(k+.5)/[12,7,4][level];dx=14+80*u;x,yy=px2m(dx,243+7*u+(k%2)*5);g=cast(np.array([x,yy,-.05]),np.array([0,0,1.]),A,B,Cc)
        if g is not None:n=unit(np.array([.15+.5*u,.25,1.]));f=unit(np.array([.85,-.62+.5*u,-.25*u])+rng.normal(0,.08,3));lock(g,n,unit(f-n*(f@n)*.95),.040+.022*u,.0125*fat,rng.uniform(0,.8),np.array([.1,.15,0]))
    # the beard itself: long locks from under the chin that lie over the scarf and run together in a point
    m=[15,9,5][level]
    for k in range(m):
        u=((k*.618)%1.)**.8;x,yy=px2m(3+40*u,488-30*u-(k%3)*7);g=cast(np.array([x,yy,-.05]),np.array([0,0,1.]),A,B,Cc)
        if g is not None:lock(g,unit(np.array([.35*u,-.15,1.])),unit(np.array([.10*u-.03,-1.,.30])),(.150-.052*u)*rng.uniform(.88,1.12),.0165*fat,rng.uniform(.1,.9),np.array([-.16*u,0,.04]))
    # the tuft under the lip
    for k in range([7,5,3][level]):
        dx=[0,9,18,4,14,24,10][k];x,yy=px2m(dx+1,452+(k%3)*7);g=cast(np.array([x,yy,-.05]),np.array([0,0,1.]),A,B,Cc)
        if g is not None:lock(g,np.array([0,.0,1.]),unit(np.array([.22*dx/20-.02,-1,.10])),.040+.010*(k%4),.0095*fat,.2+.2*(k%3),np.array([0,0,.12]))
    V=np.array(V);I=np.array(I);L=np.array(L);yd=px2m(0,505)[1]-V[:,1];V[:,2]+=np.clip(yd,0,.2)**1.0*.42*np.clip(1.15-np.abs(V[:,0])/.05,0,1);W=V*[-1,1,1];return np.r_[V,W],np.r_[I,I[:,::-1]+len(V)],np.r_[L,L]
