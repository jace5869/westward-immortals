import sys;sys.path.insert(0,'/tmp/mk')
import numpy as np
from glb import load
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def comps(d):
    p=d['POSITION'];key=np.round(p*4000).astype(np.int64);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();I=inv[d['I']];n=inv.max()+1
    g=coo_matrix((np.ones(len(I)*2),(np.r_[I[:,0],I[:,1]],np.r_[I[:,1],I[:,2]])),shape=(n,n));k,l=connected_components(g,False);return l[inv]
if __name__=='__main__':
    for h in sys.argv[1:]:
        J,d,X=load('/tmp/mk/orig/'+h+'-close.glb');N=[b[0] for b in X['spec']['bones']];hd=N.index('head');W=(d['WEIGHTS_0']*(d['JOINTS_0']==hd)).sum(1)/255.
        l=comps(d);p=d['POSITION'];hy=sum(X['spec']['R'][k] for k in('hip','sp','ch','nk','hd'));half=.26 if h!='bull' else .34;cy=hy+.16;print(h,'hy',round(hy,3),'comps',l.max()+1)
        for c in np.unique(l):
            m=l==c
            if W[m].mean()<.5 or m.sum()<6:continue
            q=p[m];sx=lambda x:int((x/half+1)*320);sy=lambda y:int((1-(y-cy)/half)*320);col=(d['COLOR_0'][m][:,:3].mean(0)/255)**(1/2.2)*255
            if sy(q[:,1].max())>560 or q[:,2].max()<.05: continue
            print('  c%d n%d x%d..%d y%d..%d z%.2f..%.2f col %s mre %s'%(c,m.sum(),sx(q[:,0].min()),sx(q[:,0].max()),sy(q[:,1].max()),sy(q[:,1].min()),q[:,2].min(),q[:,2].max(),col.astype(int),d['_MRE'][m].mean(0).astype(int)))
