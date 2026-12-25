// Geometry in local bone space, in metres. Convert once to the game's bind pose.
// Pack.read expects an indexed primitive with aligned attributes and KHR_mesh_quantization.
const T = require('../../lib/three.min.js'), fs = require('node:fs')
const {rect} = require('./atlas')
const V=T.Vector3, tau=2*Math.PI
const defs=['sculpt','heroes'].map(q=>fs.readFileSync(__dirname+'/../../src/'+q+'.js','utf8')).join('\n')
const {TROOPS,rigSpec,makeBones,bindPose}=new Function('THREE','TAU','clamp','lerp','smooth',
  defs+'\nreturn {TROOPS,rigSpec,makeBones,bindPose}')(T,tau,T.MathUtils.clamp,T.MathUtils.lerp,t=>T.MathUtils.smoothstep(t,0,1))
function mesh(id){
  const army=id.startsWith('imp')?'imp':'monkey'
  const def=TROOPS[id.replace(/C$/,'')](2),spec=rigSpec(def.rig)
  const {list,B}=makeBones(spec)
  bindPose(B); B.hips.updateMatrixWorld(true)
  const points=[],indices=[],normals=[],attrs=[],groups={}
  let part='body',first=0
  function section(next){groups[part]=(indices.length-first)/3;part=next;first=indices.length}
  // Material is [albedo multiplier, metallic, roughness, tile, emissive].
  function vert(b,pos,m,u=.5,v=.5,ao=1,blend){
    const P=new V(...pos).applyMatrix4(B[b].matrixWorld),C=new T.Color(m[0]).multiplyScalar(ao)
    const [x,y,w,h]=rect[m[3]||'white'], clip=q=>Math.max(0,Math.min(1,q))
    const joint=list.indexOf(B[b]),second=blend?list.indexOf(B[blend[0]]):0,weight=blend?Math.round(255*blend[1]):0
    if(!isFinite(P.x+P.y+P.z+u+v+ao)||joint<0||second<0)throw Error('invalid vertex in '+part)
    const byte=n=>Math.round(255*clip(n))
    attrs.push([[x+w*clip(u),y+h*clip(v)].map(a=>Math.round(65535*a/1024)),
      [byte(C.r),byte(C.g),byte(C.b),255],[joint,second,0,0],[255-weight,weight,0,0],
      [byte(m[1]),byte(m[2]),byte((m[4]||0)/4),0]])
    normals.push(new V());return points.push(P)-1
  }
  function tri(a,b,c){
    const n=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]))
    if(n.lengthSq()<1e-19)return
    n.normalize();for(const i of [a,b,c])normals[i].add(n)
    indices.push(a,b,c)
  }
  function grid(n,h,fn,wrap=false,flip=false){
    const rows=[]
    for(let j=0;j<=h;j++){
      const row=[]
      for(let i=0;i<=n;i++)row.push(fn(i/n,j/h,i,j))
      if(wrap)normals[row[n]]=normals[row[0]]
      rows.push(row)
    }
    const add=flip?(a,b,c)=>tri(a,c,b):tri
    for(let j=0;j<h;j++)for(let i=0;i<n;i++){
      const r=rows[j],t=rows[j+1]
      add(r[i],r[i+1],t[i]); add(r[i+1],t[i+1],t[i])
    }
    return rows
  }
  // Each cross section is [height, x radius, z radius, z offset, x offset, shade, optional joint mix].
  function shell(b,m,n,rows,fn){
    return grid(n,rows.length-1,(u,v,i,j)=>{
      const [y,w,d=w,z=0,x=0,k=1,blend]=rows[j],a=(u-.5)*tau
      const q={x:x+w*Math.sin(a),z:z+d*Math.cos(a),y,u,v:1-v,m,k,blend}
      if(fn)fn(q,a,j,i)
      return vert(b,[q.x,q.y,q.z],q.m,q.u,q.v,q.k,q.blend)
    },true)
  }
  // A parallel-transport frame keeps the painted stripe continuous round curved horns.
  function sweep(b,m,n,rows,axis=[1,0,0]){
    const centres=rows.map(r=>new V(...r)),A=new V(...axis)
    const frames=centres.map((p,j)=>{
      const D=(centres[j+1]||p).clone().sub(centres[j-1]||p).normalize()
      if(Math.abs(D.dot(A))>.995)A.set(0,0,1)
      A.addScaledVector(D,-D.dot(A)).normalize()
      return [A.clone(),A.clone().cross(D)]
    })
    grid(n,rows.length-1,(u,v,i,j)=>{
      const [X,Z]=frames[j],r=rows[j],a=(u-.5)*tau
      const P=centres[j].clone().addScaledVector(X,Math.sin(a)*r[3]).addScaledVector(Z,Math.cos(a)*(r[4]??r[3]))
      return vert(b,P.toArray(),r[5]||m,u,1-v,r[6]??1,r[7])
    },true)
  }
  const ball=(b,m,[x,y,z],[w,h,d],n=7,l=4)=>shell(b,m,n,Array.from({length:l+1},(_,i)=>{
    const a=Math.PI*(i/l-.5);return [y+h*Math.sin(a),w*Math.cos(a),d*Math.cos(a),z,x,.82+.18*Math.sin(a)]
  }))
  function save(file){
    section('done')
    if(indices.length>9000)console.warn(id,groups)
    const J={asset:{version:'2.0',generator:'Westward • troop forge'},extensionsUsed:['KHR_mesh_quantization'],extensionsRequired:['KHR_mesh_quantization'],
      scene:0,scenes:[{nodes:[0,1]}],nodes:[{name:'Armature',children:[2]},{name:id,skin:0,mesh:0}],
      meshes:[],skins:[],accessors:[],bufferViews:[],buffers:[],
      textures:[{source:0}],images:[{uri:'troop-'+army+'.png'}],
      materials:[{name:army==='imp'?'Cinnabar iron':'Peacock lacquer',doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:.18,roughnessFactor:.48}}],
      extras:{westward:{id,spec,style:def.style}}}
    const buffers=[];let offset=0
    function add(data,Type,componentType,type,count,opts={},target){
      const size=data[0].length,buffer=Buffer.from(new Type(data.flat()).buffer)
      const view={buffer:0,byteOffset:offset,byteLength:buffer.length,target}
      if(size===4&&type==='VEC3')view.byteStride=4
      offset+=buffer.length;buffers.push(buffer)
      if(offset%4){buffers.push(Buffer.alloc(4-offset%4));offset+=4-offset%4}
      return J.accessors.push({bufferView:J.bufferViews.push(view)-1,componentType,type,count,...opts})-1
    }
    const box=new T.Box3().setFromPoints(points),at={},n=points.length,norm={normalized:true}
    at.POSITION=add(points.map(p=>p.toArray()),Float32Array,5126,'VEC3',n,{min:box.min.toArray().map(Math.fround),max:box.max.toArray().map(Math.fround)},34962)
    at.NORMAL=add(normals.map(p=>{if(p.lengthSq()<1e-10)p.set(0,1,0);return [...p.normalize().toArray().map(x=>Math.round(x*127)),0]}),Int8Array,5120,'VEC3',n,norm,34962)
    at.TEXCOORD_0=add(attrs.map(a=>a[0]),Uint16Array,5123,'VEC2',n,norm,34962)
    for(const [i,name] of ['COLOR_0','JOINTS_0','WEIGHTS_0','_MRE'].entries())
      at[name]=add(attrs.map(a=>a[i+1]),Uint8Array,5121,'VEC4',n,i===1?{}:norm,34962)
    J.meshes.push({name:id,primitives:[{attributes:at,indices:add([indices],Uint16Array,5123,'SCALAR',indices.length,{},34963),material:0}]})
    const joints=list.map((b,i)=>i+2)
    for(const b of list)J.nodes.push({name:b.name,translation:b.position.toArray(),rotation:b.quaternion.toArray(),scale:b.scale.toArray(),children:b.children.length?b.children.map(c=>list.indexOf(c)+2):undefined})
    J.skins.push({joints,skeleton:2,inverseBindMatrices:add(list.map(b=>b.matrixWorld.clone().invert().toArray()),Float32Array,5126,'MAT4',list.length)})
    J.buffers.push({byteLength:offset})
    const json=Buffer.from(JSON.stringify(J)),L=(json.length+3)&~3
    const header=Buffer.alloc(20+L+8,32),len=header.length+offset
    header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(len,8);header.writeUInt32LE(L,12);header.write('JSON',16)
    json.copy(header,20);header.writeUInt32LE(offset,20+L);header.writeUInt32LE(0x004e4942,24+L)
    console.log(id,indices.length/3,'tris',n,'vertices',len,'bytes')
    if(len>=1000000||indices.length>9000)throw Error('model budget exceeded')
    fs.writeFileSync(file,Buffer.concat([header,...buffers]))
  }
  return {R:spec.R,vert,grid,shell,sweep,ball,save,section}
}
module.exports=mesh
