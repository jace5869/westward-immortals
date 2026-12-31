import json,struct,numpy as np
A='/root/wi/assets/models/'
CT={5120:np.int8,5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};SZ={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);bin=b[28+n:]
    def acc(i):
        a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];s=v.get('byteStride',0)//np.dtype(CT[a['componentType']]).itemsize or SZ[a['type']];return np.frombuffer(bin,CT[a['componentType']],a['count']*s,v.get('byteOffset',0)).reshape(-1,s).copy()
    P=J['meshes'][0]['primitives'][0];d={k:acc(v) for k,v in P['attributes'].items()};d['I']=acc(P['indices']).reshape(-1,3);X=J['extras']['westward']
    return J,d,X
if __name__=='__main__':
    for h in 'wukong tang sha bajie dragon fan bull bone'.split():
        for s in ['','-close','-light']:
            J,d,X=load(A+h+s+'.glb');N=[b[0] for b in X['spec']['bones']];hd=N.index('head');w=(d['WEIGHTS_0']*(d['JOINTS_0']==hd)).sum(1)/255.
            print(h+s,{k:v.shape for k,v in d.items()} if h=='wukong' else (len(d['POSITION']),len(d['I'])),'head verts',(w>.5).sum(),'box',d['POSITION'].min(0).round(2),d['POSITION'].max(0).round(2))
        print('  R',X['spec']['R']);print('  bones',len(N),N[18:]);print('  keys',list(X))
