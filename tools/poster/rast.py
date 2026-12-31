import numpy as np
from numba import njit
@njit(cache=True)
def rast(V,I,A,W,H):
    """V: screen x,y,depth (bigger = nearer); A: per-vertex attributes. Returns attributes image, z, triangle id"""
    nA=A.shape[1];out=np.zeros((H,W,nA),np.float32);Z=np.full((H,W),-1e9,np.float32);T=np.full((H,W),-1,np.int32)
    for t in range(I.shape[0]):
        a,b,c=I[t];x0,y0=V[a,0],V[a,1];x1,y1=V[b,0],V[b,1];x2,y2=V[c,0],V[c,1];D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(D)<1e-12:continue
        for y in range(max(0,int(min(y0,y1,y2))),min(H-1,int(max(y0,y1,y2))+1)+1):
            for x in range(max(0,int(min(x0,x1,x2))),min(W-1,int(max(x0,x1,x2))+1)+1):
                w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/D;w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/D;w0=1-w1-w2
                if w0<-1e-6 or w1<-1e-6 or w2<-1e-6:continue
                z=w0*V[a,2]+w1*V[b,2]+w2*V[c,2]
                if z>Z[y,x]:
                    Z[y,x]=z;T[y,x]=t
                    for k in range(nA):out[y,x,k]=w0*A[a,k]+w1*A[b,k]+w2*A[c,k]
    return out,Z,T
