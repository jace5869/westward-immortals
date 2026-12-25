// tools/shoot.sh tools/scene-boss-court.js '{"shots":[{"name":"roarface","act":"roar","p":0.6,"cam":[2,5.4,5],"look":[0,5,0]}],"w":800,"h":800}'
// Free camera on the court boss at any moment of a move. Optional per shot: "mv" (walk speed), "dead" (seconds dead), "t" (idle seconds), "fov"; top level "low":1.
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = 'court'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30); window.__mk = () => { if (window.__b) scene.remove(__b.root); const t0 = performance.now(), b = BOSSES.court.build(!!o.low); scene.add(b.root); window.__b = b; return performance.now() - t0; };
    const ms = __mk(); let tri = 0, n = 0; __b.root.traverse(q => { if (q.isMesh) { n++; tri += q.geometry.index.count / 3; } }); return `court: ${tri} triangles, ${n} meshes, first build ${ms.toFixed(0)} ms, second ${__mk().toFixed(0)} ms`;
  }, o));
  for (const s of o.shots) {
    await p.evaluate(s => {
      __mk(); const b = __b, D = { atk: .9, slam: 1.4, special: 2, roar: 1.6 }, u = { kind: 'boss', boss: 'court', team: 2, x: 0, z: 0, dir: 0, hp: 1000, max: 1000, dead: false, st: {}, mv: s.mv || 0, act: null };
      for (let t = 0; t < (s.t ?? 1); t += 1 / 60) b.update(1 / 60, u);
      if (s.act) { const d = D[s.act]; u.act = { n: s.act, t: 0, d }; for (let t = 0; t <= d * s.p; t += 1 / 60) { u.act.t = t; b.update(1 / 60, u); } }
      if (s.dead) { u.dead = true; u.hp = 0; for (let t = 0; t < s.dead; t += 1 / 60) b.update(1 / 60, u); }
      const P = sim.player; for (let i = 0; i < 4; i++) { P.x = 60; step(1 / 60); } document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; });
      b.root.position.set(...(s.at || [0, 0, 0])); b.root.rotation.y = s.ry || 0; b.update(0, u); const a = s.at || [0, 0, 0]; cam.fov = s.fov || 38; cam.updateProjectionMatrix(); cam.position.set(s.cam[0] + a[0], s.cam[1] + a[1], s.cam[2] + a[2]); cam.lookAt(s.look[0] + a[0], s.look[1] + a[1], s.look[2] + a[2]); cam.updateMatrixWorld(); PR0(scene, cam);
    }, s);
    await p.screenshot({ path: `shots/court_${s.name}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
