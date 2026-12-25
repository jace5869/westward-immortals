// tools/shoot.sh tools/scene-boss-bamboo.js '{"w":800,"h":600,"views":[{"n":"face","a":0.3,"R":3,"y":4,"ty":3.8},{"n":"roar","act":"roar","p":0.6}]}'  -> shots/tv_<n>.jpg
// each view: n name, a angle, R distance, y camera height, ty look-at height, act + p (0..1 through it) or dead (seconds) or mv (walk speed), t seconds of idle first, low:1 at top level for the phone model
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = 'bamboo'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30);
    const t0 = performance.now(), D = BOSSES.bamboo, b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); let tri = 0;
    b.root.traverse(q => { if (q.isMesh && q.geometry) { const g = q.geometry; tri += g.index.count / 3; } });
    window.__boss = { D, b, mk: () => ({ kind: 'boss', boss: 'bamboo', team: 2, x: 0, z: 0, y: 0, dir: 0, hp: 1000, max: 1000, dead: false, st: {}, mv: 0, act: null }) };
    return `${D.name}: ${Math.round(tri)} triangles, built in ${ms.toFixed(0)} ms, calls ${gl.info.render.calls} ` + JSON.stringify(D.stats || {});
  }, o));
  for (const v of o.views) {
    await p.evaluate(v => {
      const { D, b, mk } = __boss, h = D.h, P = sim.player, u = mk(), T = { atk: .9, slam: 1.4, special: 2, roar: 1.6 };
      scene.remove(b.root); const nb = __boss.b = D.build(!!v.low); scene.add(nb.root);
      for (let t = 0; t < (v.t ?? 1); t += 1 / 60) nb.update(1 / 60, u);
      if (v.mv) { u.mv = v.mv; for (let t = 0; t < (v.wt ?? 1.3); t += 1 / 60) nb.update(1 / 60, u); }
      if (v.act) { const d = T[v.act]; u.act = { n: v.act, t: 0, d }; for (let t = 0; t <= d * v.p; t += 1 / 60) { u.act.t = t; nb.update(1 / 60, u); } }
      if (v.dead) { u.dead = true; u.hp = 0; for (let t = 0; t < v.dead; t += 1 / 60) nb.update(1 / 60, u); }
      P.x = v.fight ? 0 : 60; P.z = v.fight ? h * .95 + 2 : 0; P.dir = Math.PI; if (v.fight) camP.set(0, 0, P.z); for (let i = 0; i < 6; i++) { P.x = v.fight ? 0 : 60; P.dir = Math.PI; step(1 / 60); }
      document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; }); nb.root.position.set(0, 0, 0); nb.root.rotation.y = 0; nb.update(0, u);
      const a = v.a ?? .6, R = v.R ?? h * 1.75, y = v.y ?? h * .62; cam.fov = v.fov ?? 38; cam.updateProjectionMatrix(); cam.position.set(Math.sin(a) * R + (v.tx || 0), y, Math.cos(a) * R); cam.lookAt(v.tx || 0, v.ty ?? h * .48, v.tz || 0); cam.updateMatrixWorld(); PR0(scene, cam);
    }, v);
    await p.screenshot({ path: `shots/tv_${v.n}.jpg`, type: 'jpeg', quality: 88, timeout: 120000 });
  }
};
