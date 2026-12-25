// tools/shoot.sh tools/scene-boss-market.js '{"w":800,"h":600,"shots":[["face",null,0,[1.6,3.6,6.6],[0,3.1,2.2]]]}'  -> shots/lion_<name>.jpg
// each shot: [name, act or "dead" or "walk" or null, seconds to run, camera position, look-at, optional idle seconds first]. Optional "low":1.
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = 'market'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30);
    window.__mk = () => { if (window.__boss) scene.remove(__boss.b.root); const t0 = performance.now(), D = BOSSES.market, b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); window.__boss = { D, b, ms }; return b; };
    const b = __mk(); let tri = 0; b.root.traverse(q => { if (q.isMesh && q.geometry) tri += q.geometry.index.count / 3; });
    return `Lantern Lion: ${Math.round(tri)} triangles, built in ${__boss.ms.toFixed(0)} ms`;
  }, o));
  for (const s of o.shots) {
    await p.evaluate(([name, act, secs, cp, look, pre]) => {
      const b = __mk(), u = { kind: 'boss', boss: 'market', team: 2, x: 0, z: 0, dir: 0, hp: 1000, max: 1000, dead: false, st: {}, mv: 0, act: null }, P = sim.player, D = { atk: .9, slam: 1.4, special: 2, roar: 1.6 };
      for (let t = 0; t < (pre ?? 1); t += 1 / 60) b.update(1 / 60, u);
      if (act === 'dead') u.dead = true; else if (act === 'walk') u.mv = 4; else if (act) u.act = { n: act, t: 0, d: D[act] };
      for (let t = 0; t < secs; t += 1 / 60) { if (u.act) u.act.t = Math.min(t, u.act.d); b.update(1 / 60, u); }
      for (let i = 0; i < 4; i++) { P.x = 60; P.z = 0; step(1 / 60); } document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; }); b.update(0, u);
      cam.fov = 38; cam.updateProjectionMatrix(); cam.position.set(...cp); cam.lookAt(...look); cam.updateMatrixWorld(); PR0(scene, cam);
    }, s);
    await p.screenshot({ path: `shots/lion_${s[0]}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
