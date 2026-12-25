// tools/shoot.sh tools/scene-boss-hell.js '{"w":800,"h":640,"shots":[{"n":"chest","cam":[2,4,5],"at":[0,3.6,0],"act":"roar","p":0.6,"fov":30}]}'
// Ox-Head close-ups: each shot is a camera (metres), an optional move (act + p of its length, or "dead"/"walk" + seconds), and a name -> shots/hell_<n>.jpg
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = 'hell'; sel.hero = o.hero || 'bull'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30);
    const t0 = performance.now(), D = BOSSES.hell, b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); let tri = 0, n = 0;
    b.root.traverse(q => { if (q.isMesh && q.geometry) { n++; const g = q.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    window.__b = { D, b, low: !!o.low }; return `${D.name}: ${Math.round(tri)} triangles, ${n} meshes, built in ${ms.toFixed(0)} ms`;
  }, o));
  for (const s of o.shots) {
    await p.evaluate(s => {
      const W = window.__b, D = W.D; scene.remove(W.b.root); const b = W.b = D.build(W.low); scene.add(b.root);
      const u = { kind: 'boss', boss: 'hell', team: 2, x: 0, z: 0, dir: 0, hp: s.hp ?? 1000, max: 1000, dead: s.act === 'dead', st: {}, mv: s.act === 'walk' ? 4 : 0, act: null }, T = { atk: .9, slam: 1.4, special: 2, roar: 1.6 }[s.act];
      const stop = T ? T * s.p : (s.p ?? 1); if (T) u.act = { n: s.act, t: 0, d: T }; for (let t = 0; t < stop; t += 1 / 60) { if (u.act) u.act.t = t; b.update(1 / 60, u); }
      const P = sim.player; const hx = s.hero ? s.hero[0] : 60, hz = s.hero ? s.hero[1] : 0; for (let i = 0; i < 6; i++) { P.x = hx; P.z = hz; P.dir = Math.PI; step(1 / 60); }
      document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; }); b.root.position.set(0, 0, 0); b.root.rotation.y = s.ry || 0; b.update(0, u);
      if (s.dbg) b.root.traverse(q => { if (q.isMesh && !q.isSkinnedMesh) q.visible = false; else if (q.isSkinnedMesh && s.dbg > 1) { const g = q.geometry.attributes, A = g.mre, P = g.position, N = g.normal, W = g.skinWeight; let bad = 0, mx = 0; for (let i = 0; i < P.count; i++) { if (!isFinite(P.getX(i) + P.getY(i) + P.getZ(i) + N.getX(i) + N.getY(i) + N.getZ(i) + W.getX(i) + A.getX(i) + A.getY(i) + A.getZ(i))) bad++; mx = Math.max(mx, A.getZ(i)); if (s.dbg > 2) A.setX(i, 0); } A.needsUpdate = true; window.__dbg = 'bad ' + bad + ' maxEmi ' + mx; } });
      cam.fov = s.fov || 38; cam.updateProjectionMatrix(); cam.position.set(...s.cam); cam.lookAt(...s.at); cam.updateMatrixWorld(); PR0(scene, cam);
    }, s);
    if (s.dbg) console.log(await p.evaluate(() => window.__dbg));
    await p.screenshot({ path: `shots/hell_${s.n}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
