// tools/shoot.sh tools/scene-boss.js '{"boss":"snow","w":960,"h":720}'  -> shots/boss_<id>_*.jpg, printed cost. Optional: "views":["front","fight"], "low":1
module.exports = async (p, o) => {
  const V = o.views || ['front', 'three', 'side', 'back', 'face', 'walk', 'atk1', 'atk2', 'slam1', 'slam2', 'special1', 'special2', 'roar', 'dead', 'fight'];
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = o.boss; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {}; if (sim.boss) { const v = views.get(sim.boss.id); if (v) { v.kill(); views.delete(sim.boss.id); } sim.units = sim.units.filter(u => u !== sim.boss); } // the match's own boss would stand in the picture
    for (let i = 0; i < 10; i++) step(1 / 30);
    const t0 = performance.now(), D = BOSSES[o.boss], b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); let tri = 0, n = 0;
    b.root.traverse(q => { if (q.isMesh && q.geometry) { n++; const g = q.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3 * (q.isInstancedMesh ? q.count : 1); } });
    window.__boss = { D, b, u: { kind: 'boss', boss: o.boss, team: 2, x: 0, z: 0, y: 0, dir: 0, hp: 1000, max: 1000, dead: false, st: {}, mv: 0, act: null } };
    return `${D.name}: ${Math.round(tri)} triangles, ${n} meshes, built in ${ms.toFixed(0)} ms, height ${D.h}`;
  }, o));
  for (const v of V) {
    await p.evaluate(v => {
      const { D, b, u } = __boss, [ox, oz] = MAP.boss.at, h = D.h, P = sim.player, A = { front: 0, three: .7, side: 1.57, back: 3.14, face: .35, walk: .9, fight: 0 }, a = A[v] ?? .6, act = v.match(/^(atk|slam|special|roar)(\d?)$/);
      Object.assign(u, { act: null, mv: v === 'walk' ? 4 : 0, dead: v === 'dead', hp: v === 'dead' ? 0 : 1000 }); const T = act ? { atk: .9, slam: 1.4, special: 2, roar: 1.6 }[act[1]] : 0, stop = act ? T * (act[2] === '1' ? .35 : act[2] === '2' ? .65 : .5) : v === 'dead' ? 1.2 : 1;
      if (act) u.act = { n: act[1], t: 0, d: T }; for (let t = 0; t < stop; t += 1 / 60) { if (u.act) u.act.t = t; b.update(1 / 60, u); }
      const put = () => { P.x = v === 'fight' ? ox : 0; P.z = v === 'fight' ? oz + h * .95 + 2 : MAP.spawn[1]; P.dir = Math.PI; }; put(); camP.set(ox, 0, v === 'fight' ? P.z : oz); for (let i = 0; i < 6; i++) { put(); step(1 / 60); } document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; }); b.root.position.set(ox, 0, oz); b.root.rotation.y = 0; b.update(0, u);
      const R = v === 'face' ? h * .75 : v === 'fight' ? h * .95 + 7 : h * 1.75, y = v === 'face' ? h * .85 : v === 'fight' ? 2.7 : h * .62; cam.fov = 38; cam.updateProjectionMatrix(); cam.position.set(ox + Math.sin(a) * R + (v === 'fight' ? 1.1 : 0), y, oz + Math.cos(a) * R); cam.lookAt(ox, h * (v === 'face' ? .8 : .48), oz); cam.updateMatrixWorld(); PR0(scene, cam);
    }, v);
    await p.screenshot({ path: `shots/boss_${o.boss}_${v}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
