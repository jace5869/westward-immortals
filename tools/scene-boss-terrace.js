// tools/shoot.sh tools/scene-boss-terrace.js '{"w":800,"h":600,"low":0,"shots":[{"n":"a","act":"atk","p":0.5,"cam":[4,3,8],"at":[0,2.5,0],"fov":38,"mv":0,"dead":0,"time":1}]}'
// Free camera on the Cloud Crane Elder: any action at any point p (0..1), walking (mv), or dead after `dead` seconds. -> shots/crane_<n>.jpg
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = 'terrace'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30);
    const t0 = performance.now(), D = BOSSES.terrace, b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); let tri = 0, n = 0;
    b.root.traverse(q => { if (q.isMesh && q.geometry) { n++; const g = q.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    window.__b = b; const uu = { mv: 3, act: { n: 'special', t: 0, d: 2 } }, t1 = performance.now(); for (let i = 0; i < 600; i++) { uu.act.t = i / 300; b.update(1 / 60, uu); } const up = (performance.now() - t1) / 600; const b2 = D.build(!!o.low); b2.update(1 / 60, null);
    return `${Math.round(tri)} triangles, ${n} meshes, ${b.mesh.skeleton.bones.length} bones, built in ${ms.toFixed(0)} ms, update ${up.toFixed(3)} ms`;
  }, o));
  for (const s of o.shots) {
    await p.evaluate(s => {
      const b = __b, T = { atk: .9, slam: 1.4, special: 2, roar: 1.6 }, u = { kind: 'boss', boss: 'terrace', team: 2, x: 0, z: 0, dir: 0, hp: s.dead ? 0 : 1000, max: 1000, dead: false, st: {}, mv: s.mv || 0, act: null }, P = sim.player;
      for (let t = 0; t < (s.time ?? 1); t += 1 / 60) b.update(1 / 60, u);
      if (s.act) { const d = T[s.act]; u.act = { n: s.act, t: 0, d }; for (let t = 0; t < d * s.p; t += 1 / 60) { u.act.t = t; b.update(1 / 60, u); } u.act.t = d * s.p; b.update(0, u); }
      if (s.dead) { u.dead = true; for (let t = 0; t < s.dead; t += 1 / 60) b.update(1 / 60, u); }
      for (let i = 0; i < 4; i++) { P.x = s.hero ? s.hero[0] : 60; P.z = s.hero ? s.hero[1] : 0; P.dir = Math.PI; step(1 / 60); } document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; });
      b.root.position.set(0, 0, 0); b.root.rotation.y = 0; b.update(0, u); cam.fov = s.fov || 38; cam.updateProjectionMatrix(); cam.position.set(...s.cam); cam.lookAt(...s.at); cam.updateMatrixWorld(); PR0(scene, cam);
    }, s);
    await p.screenshot({ path: `shots/crane_${s.n}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
