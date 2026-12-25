// tools/shoot.sh tools/scene-maps.js '{"M":["palace","market"],"top":1,"play":1,"boss":1}'  -> shots/plan_<id>.jpg (from high above), play_<id>.jpg, bossfight_<id>.jpg
module.exports = async (p, o) => {
  for (const m of o.M) {
    const info = await p.evaluate(async ([m, h]) => {
      quiet(); sel.map = m; sel.hero = h; sel.mode = 3; sel.diff = 1; state = 'menu'; const t0 = performance.now(); await startMatch(); const ms = performance.now() - t0; Snd.on = false; intro = null; $('game').classList.remove('intro'); sim.o.auto = true; for (let i = 0; i < 900; i++) step(1 / 30); $('cut').style.display = 'none'; $('load').style.display = 'none'; $('boon').hidden = true; return `${m}: started in ${ms.toFixed(0)} ms, units ${sim.units.length}, t ${sim.t.toFixed(0)}`;
    }, [m, o.hero || 'wukong']); console.log(info);
    const shot = async (n, f) => { await p.evaluate(f); await p.screenshot({ path: `shots/${n}_${m}.jpg`, type: 'jpeg', quality: 88, timeout: 120000 }); };
    if (o.top) await shot('plan', () => { $('hud').style.display = 'none'; step(1 / 60); const f = scene.fog; scene.fog = null; for (const v of views.values()) if (v.rig) v.rig.root.visible = true; cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(0, 185, 52); cam.lookAt(0, 0, 6); cam.updateMatrixWorld(); PR0(scene, cam); scene.fog = f; });
    await p.evaluate(() => { $('hud').style.display = ''; });
    if (o.play) await shot('play', () => { step(1 / 60); draw(); step(1 / 60); quiet(); });
    if (o.boss) { await p.evaluate(() => { const s = sim, B = s.boss, P = s.player; B.wakeT = 0; for (const u of s.units) if (u.kind === 'hero' && u.team === 0) { u.x = B.x + (u.slot - 1) * 3; u.z = B.z + 5; u.hp = u.max; u.dead = false; u.ai.job = 'boss'; } camP.set(P.x, 0, P.z); s.bossAt = [0, 999]; let n = 0; while (n++ < 700 && !(s.warn.some(w => w.t < .25) && P.hp > P.max * .4 && n > 150)) step(1 / 60); $('say').textContent = ''; }); await shot('bossfight', () => { slowT = 0; draw(); step(1 / 240); quiet(); }); }
  }
};
