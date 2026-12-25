// guardians and pagodas at eye level. usage: tools/shoot.sh tools/scene-structures.js '{"map":"terrace","hero":"wukong","shots":[{"kind":"tower","team":1,"hp":1,"cam":[2.5,1.7,7],"look":[0,2.4,0],"name":"g1"}]}'
// per shot: kind tower|core, team, tier (which guardian), hp 0..1, dead: seconds since it fell, tgt:[dx,dz] something for it to look at, hero:[dx,dz] where the player's hero stands, cam/look relative to the structure (z towards its front), fov.
module.exports=async(p,o)=>{
 await p.evaluate(async o=>{quiet();sel.map=o.map||'terrace';sel.hero=o.hero||'wukong';sel.mode=3;sel.diff=1;state='menu';const t0=performance.now();await startMatch();window.__start=performance.now()-t0;Snd.on=false;intro=null;$('game').classList.remove('intro');for(let i=0;i<10;i++)step(1/30);sim.step=()=>{};document.querySelectorAll('body > *:not(canvas)').forEach(e=>{if(!e.querySelector('canvas'))e.style.visibility='hidden'});},o);
 console.log('startMatch ms',await p.evaluate(()=>Math.round(window.__start)),(await p.evaluate(()=>LOW))?'phone setting':'desktop');
 for(const s of o.shots){const r=await p.evaluate(async s=>{const u=sim.units.find(u=>u.kind===s.kind&&u.team===s.team&&(s.tier==null||u.tier===s.tier)),T=world.towers[u.id],P=sim.player,f=u.dir,R=(dx,dz)=>[u.x+dx*Math.cos(f)+dz*Math.sin(f),u.z-dx*Math.sin(f)+dz*Math.cos(f)];
   for(const q of sim.units)if(q.kind==='minion'||q.kind==='hero'&&q!==P){q.x=60;q.z=0;}
   if(s.hero){const [x,z]=R(s.hero[0],s.hero[1]);P.x=P.px=x;P.z=P.pz=z;P.dir=f+Math.PI;P.dead=false;}else{P.x=P.px=60;P.z=0;}
   camP.set(u.x,0,u.z);camFocus={x:u.x,z:u.z};u.tgt=null;if(s.tgt){const [x,z]=R(s.tgt[0],s.tgt[1]);u.tgt={x,z,dead:false};}
   if(s.hp!=null){u.hp=u.max*s.hp;}const n=Math.round((s.wait??1.6)*30);for(let i=0;i<n;i++)step(1/30);
   if(s.dead!=null){u.hp=0;u.dead=true;const m=Math.round(s.dead*30);for(let i=0;i<m;i++)step(1/30);}
   const [cx,cz]=R(s.cam[0],s.cam[2]),[lx,lz]=R(s.look[0],s.look[2]);cam.fov=s.fov||42;cam.updateProjectionMatrix();cam.position.set(cx,s.cam[1],cz);cam.lookAt(lx,s.look[1],lz);cam.updateMatrixWorld(true);world.focus(u.x,u.z+3);gl.info.autoReset=false;gl.info.reset();PR0(scene,cam);const I=gl.info.render;
   let tri=0,dc=0;T.G.traverse(q=>{if(q.isMesh&&q.visible&&q.geometry.index){tri+=(q.geometry.drawRange.count<1e9?Math.min(q.geometry.drawRange.count,q.geometry.index.count):q.geometry.index.count)/3;dc++;}else if(q.isMesh&&q.visible){tri+=q.geometry.attributes.position.count/3;dc++;}});
   return s.name+': structure '+Math.round(tri)+' tris in '+dc+' meshes, stage '+T.stage+', loose '+T.bits.length+'; frame '+I.triangles+' tris '+I.calls+' calls';},s);
  console.log(r);await p.screenshot({path:`shots/${s.name}.jpg`,type:'jpeg',quality:92,timeout:120000});}
};
