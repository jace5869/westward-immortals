// tools/shoot.sh tools/scene-flame.js '{"w":800,"h":800,"shots":[{"n":"head","cam":[1,4.4,3],"at":[0,4.2,0],"fov":30,"act":"special","p":0.6}]}'
// -> shots/flame_<n>.jpg. Per shot: cam, at, fov, act + p (phase 0..1) + d (seconds), mv, dead (seconds dead), idle (seconds of idle first). "low":1 for the phone model.
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = o.map || 'flame'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30);
    const t0 = performance.now(), D = BOSSES.flame, b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); let tri = 0, n = 0;
    b.root.traverse(q => { if (q.isMesh && q.geometry) { n++; const g = q.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    window.__boss = { D, b }; return `${Math.round(tri)} triangles, ${n} meshes, built in ${ms.toFixed(0)} ms; ` + JSON.stringify(D.stats || {});
  }, o));
  for (const s of o.shots) {
    await p.evaluate(s => {
      const { b } = __boss, P = sim.player, u = { kind: 'boss', boss: 'flame', team: 2, x: 0, z: 0, dir: 0, hp: 1000, max: 1000, dead: false, st: {}, mv: s.mv || 0, act: null };
      b.update(0, u); for (let t = 0; t < (s.idle ?? 1); t += 1 / 60) b.update(1 / 60, u);
      if (s.act) { const d = s.d || { atk: .9, slam: 1.4, special: 2, roar: 1.6 }[s.act]; u.act = { n: s.act, t: 0, d }; for (let t = 0; t <= d * s.p + 1e-6; t += 1 / 60) { u.act.t = t; b.update(1 / 60, u); } }
      if (s.dead) { u.dead = true; u.hp = 0; for (let t = 0; t < s.dead; t += 1 / 60) b.update(1 / 60, u); }
      P.x = s.hero ? s.hero[0] : 60; P.z = s.hero ? s.hero[1] : 0; P.dir = Math.PI; for (let i = 0; i < 4; i++) { P.x = s.hero ? s.hero[0] : 60; P.z = s.hero ? s.hero[1] : 0; step(1 / 60); }
      document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; }); b.root.position.set(0, 0, 0); b.root.rotation.y = 0; b.update(0, u);
      cam.fov = s.fov || 38; cam.updateProjectionMatrix(); cam.position.set(...s.cam); cam.lookAt(...s.at); cam.updateMatrixWorld(); PR0(scene, cam);
    }, s);
    await p.screenshot({ path: `shots/flame_${s.n}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
