// tools/shoot.sh tools/scene-boss-webs.js '{"w":800,"h":600,"low":0,"views":[{"n":"face","cam":[0.6,4.2,3],"look":[0,4,0.5],"fov":30,"act":"roar","p":0.6,"mv":0,"dead":0,"run":1}]}'
// Close-up viewer for the Spider Queen: free camera, any moment of any move. Writes shots/webs_<n>.jpg and prints the cost of each part.
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = o.map || 'webs'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30);
    const mk = () => { const t0 = performance.now(), D = BOSSES.webs, b = D.build(!!o.low), ms = performance.now() - t0; let tri = 0; b.root.traverse(q => { if (q.isMesh) tri += q.geometry.index.count / 3; }); return { D, b, ms, tri }; };
    const A = mk(), C = mk(); scene.add(A.b.root); window.__boss = { b: A.b, u: null };
    return `tris ${A.tri} first build ${A.ms.toFixed(0)} ms, second ${C.ms.toFixed(0)} ms; parts: ${JSON.stringify(A.D.stats || {})}`;
  }, o));
  for (const v of o.views || []) {
    await p.evaluate(v => {
      const { b } = __boss, P = sim.player, u = { kind: 'boss', boss: 'webs', team: 2, x: 0, z: 0, dir: 0, hp: v.dead ? 0 : 1000, max: 1000, dead: !!v.dead, st: {}, mv: v.mv || 0, act: null };
      const T = v.act ? ({ atk: .9, slam: 1.4, special: 2, roar: 1.6 })[v.act] : 0, stop = v.act ? T * v.p : v.run ?? 1; if (v.act) u.act = { n: v.act, t: 0, d: T };
      for (let t = 0; t < stop; t += 1 / 60) { if (u.act) u.act.t = t; b.update(1 / 60, u); }
      for (let i = 0; i < 4; i++) { P.x = 60; P.z = 0; step(1 / 60); } document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; }); b.root.position.set(0, 0, 0); b.root.rotation.y = 0; b.update(0, u);
      cam.fov = v.fov || 38; cam.updateProjectionMatrix(); cam.position.set(...v.cam); cam.lookAt(...v.look); cam.updateMatrixWorld(); PR0(scene, cam);
    }, v);
    await p.screenshot({ path: `shots/webs_${v.n}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
