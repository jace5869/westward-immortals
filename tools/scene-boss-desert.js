// tools/shoot.sh tools/scene-boss-desert.js '{"w":900,"h":700,"shots":[{"n":"a","act":"slam","p":0.5,"cam":[0.6,8,3,2.2]}]}'
// each shot: n name, act + p (fraction of the move), mv, dead (seconds), t idle seconds, cam [angle, distance, height, look-at height, look-at z], low, fov
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = 'desert'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30); const out = [];
    for (const low of [0, 1]) { const t0 = performance.now(), b = BOSSES.desert.build(!!low), ms = performance.now() - t0; let tri = 0, n = 0; b.root.traverse(q => { if (q.isMesh) { n++; tri += q.geometry.index.count / 3; } }); out.push(`${low ? 'low' : 'full'}: ${tri} triangles, ${n} meshes, ${ms.toFixed(0)} ms`); (window.__bd = window.__bd || [])[low] = b; }
    const t1 = performance.now(); BOSSES.desert.build(false); out.push('second build ' + (performance.now() - t1).toFixed(0) + ' ms'); return out.join('\n');
  }, o));
  for (const s of o.shots) {
    const info = await p.evaluate(s => {
      const D = BOSSES.desert, b = __bd[s.low ? 1 : 0], P = sim.player, u = { kind: 'boss', boss: 'desert', team: 2, x: 0, z: 0, dir: 0, hp: 1000, max: 1000, dead: false, st: {}, mv: 0, act: null };
      for (const q of __bd) q.root.removeFromParent(); scene.add(b.root); const T = { atk: .9, slam: 1.4, special: 2, roar: 1.6 }[s.act] || 0;
      for (let t = 0; t < (s.t ?? 1); t += 1 / 60) { u.mv = s.mv || 0; b.update(1 / 60, u); }
      if (s.act) { for (let t = 0; t <= T * s.p + 1e-6; t += 1 / 60) { u.act = { n: s.act, t, d: T }; b.update(1 / 60, u); } }
      if (s.dead) { u.dead = true; u.hp = 0; u.act = null; for (let t = 0; t < s.dead; t += 1 / 60) b.update(1 / 60, u); }
      P.x = 60; P.z = 0; for (let i = 0; i < 4; i++) { P.x = 60; step(1 / 60); } document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; });
      b.root.position.set(0, 0, 0); b.root.rotation.y = 0; b.update(0, u); b.root.updateMatrixWorld(true);
      const c = s.cam || [.6, 8, 3, 2.2], tip = new THREE.Vector3(0, .56, .98).applyMatrix4(b.bones.tel.matrixWorld), hd = new THREE.Vector3(0, .17, 0).applyMatrix4(b.bones.head.matrixWorld), cw = new THREE.Vector3(0, 0, 1.7).applyMatrix4(b.bones.clawL.matrixWorld);
      cam.fov = s.fov || 38; cam.updateProjectionMatrix(); cam.position.set(Math.sin(c[0]) * c[1], c[2], Math.cos(c[0]) * c[1] + (c[4] || 0)); cam.lookAt(0, c[3], c[4] || 0); cam.updateMatrixWorld(); PR0(scene, cam);
      const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return `${s.n}: sting ${f(tip)} head ${f(hd)} clawL ${f(cw)}`;
    }, s);
    console.log(info); await p.screenshot({ path: `shots/sd_${s.n}.jpg`, type: 'jpeg', quality: 88, timeout: 120000 });
  }
};
