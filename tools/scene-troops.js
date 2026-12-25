// soldiers beside a hero, at eye level. usage: tools/shoot.sh tools/scene-troops.js '{"map":"terrace","hero":"wukong","ids":["monkey","monkeyB","imp","impB"],"yaw":[0,0.9,3.14],"st":"idle","dist":4.6,"name":"troops"}'
// st: idle | run | atk (with "p": 0..1 through the swing, "n": which swing) | hit | die.  "far":1 shows the far meshes.  "low" is set by the page (?low).
module.exports=async(p,o)=>{
 const info=await p.evaluate(async o=>{quiet();sel.map=o.map||'terrace';sel.hero=o.hero||'wukong';sel.mode=3;sel.diff=1;state='menu';await startMatch();Snd.on=false;intro=null;$('game').classList.remove('intro');for(let i=0;i<20;i++)step(1/30);
  for(const v of views.values())if(v.rig)v.rig.root.visible=false;for(const id of ['hud','say','cut','boon','load'])if($(id))$(id).style.display='none';document.querySelectorAll('body > *:not(canvas)').forEach(e=>{if(!e.querySelector('canvas'))e.style.visibility='hidden'});
  const P=sim.player,ax=P.x,az=P.z+(o.dz||0);await Pack.need([o.hero||'wukong']);const L=[],ids=o.ids||['monkey','monkeyB','imp','impB'],n=ids.length+1,out=[];
  ids.forEach((id,i)=>{const team=/imp/.test(id)?1:0,r=new Rig(id,heroMaterial({rim:team?'#ff6a4a':'#6ff0e0',rimS:.5}));const k=i<ids.length/2?i:i+1;r.root.position.set(ax+(k-(n-1)/2)*(o.gap||1.25),0,az);r.root.scale.setScalar(o.scale||1.02);scene.add(r.root);L.push(r);const g=r.S.geo,f=r.S.far;out.push(id+' '+g.index.count/3+' / far '+(f?f.index.count/3:0));});
  if(!o.nohero){const h=new Rig(o.hero||'wukong',heroMaterial({rim:'#6ff0e0',rimS:.75}));h.root.position.set(ax+(Math.floor(ids.length/2)-(n-1)/2)*(o.gap||1.25),0,az);h.root.scale.setScalar(1.2);scene.add(h.root);L.push(h);}
  window.__L=L;window.__A=[ax,az];const st=o.st||'idle';
  for(let i=0;i<50;i++)for(const r of L){const s={moving:0,scale:1};if(st==='run')s.moving=4.4;if(st==='atk')s.act={n:'atk'+(o.n||0),t:(o.p??.42)*.45*Math.min(1,i/30),d:.45};if(st==='hit'&&i===44&&r.U)r.U.uFlash.value=.6;if(st==='hit'&&i>46&&r.U)r.U.uFlash.value=0;if(st==='die'&&i>30){r.update(1/60,{stun:1});r.root.rotation.x=-Math.min(1.45,(i-30)/60*3.4);r.root.position.y=.1;continue;}r.update(1/60,s);}
  world.focus(ax,az);return out;},o);
 console.log(info.join(' | '));
 const yaws=o.yaw||[0,.9,3.14];for(let k=0;k<yaws.length;k++){await p.evaluate(([o,y])=>{const [ax,az]=window.__A,d=o.dist||4.6;for(const r of window.__L){r.root.rotation.y=sim.player.team?Math.PI:0;r.root.rotation.y=(o.face??Math.PI)+0;r.root.updateMatrixWorld(true);if(o.far!=null){r.mesh.onBeforeRender=()=>{};if(r.S.far)r.mesh.geometry=o.far?r.S.far:r.S.geo;}}
   cam.fov=o.fov||34;cam.updateProjectionMatrix();const s=-1;cam.position.set(ax+(o.cx||0)+Math.sin(y)*d,o.cy||1.35,az+s*Math.cos(y)*d);cam.lookAt(ax+(o.cx||0),o.ly||.95,az);cam.updateMatrixWorld(true);world.update(0,0);for(const r of window.__L)r.root.updateMatrixWorld(true);PR0(scene,cam);},[o,yaws[k]]);
  await p.screenshot({path:`shots/${o.name||'troops'}_${k}.jpg`,type:'jpeg',quality:92,timeout:120000});}
};
