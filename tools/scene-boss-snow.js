// Close-up viewer for one boss, with free cameras. tools/shoot.sh tools/scene-boss-snow.js '{"boss":"snow","w":800,"h":600,"shots":[["name","idle|walk|dead|atk|slam|special|roar",seconds,[camx,camy,camz],[lookx,looky,lookz],fov]]}'
// -> shots/bossx_<name>.jpg. For an act, seconds is the time into it (durations: atk .9, slam 1.4, special 2, roar 1.6). "low":1 for the phone version.
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = o.boss; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30);
    const t0 = performance.now(), D = BOSSES[o.boss], b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); let tri = 0, n = 0;
    b.root.traverse(q => { if ((q.isMesh || q.isPoints) && q.geometry) { n++; const g = q.geometry; if (q.isMesh) tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    window.__boss = { D, b }; const P = sim.player; P.x = 60; P.z = 0; for (let i = 0; i < 6; i++) { P.x = 60; step(1 / 60); }
    document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; });
    return `${D.name}: ${Math.round(tri)} triangles, ${n} draws, built in ${ms.toFixed(0)} ms`;
  }, o));
  for (const [name, what, secs, cp, look, fov] of o.shots) {
    await p.evaluate(([what, secs, cp, look, fov]) => {
      const { b } = __boss, T = { atk: .9, slam: 1.4, special: 2, roar: 1.6 }, u = { kind: 'boss', boss: 'x', team: 2, x: 0, z: 0, dir: 0, hp: 1000, max: 1000, dead: what === 'dead', st: {}, mv: what === 'walk' ? 4 : 0, act: null };
      const idle = { kind: 'boss', dead: false, mv: 0, act: null }; for (let i = 0; i < 40; i++) b.update(1 / 60, idle);
      if (T[what]) u.act = { n: what, t: 0, d: T[what] }; for (let t = 0; t < secs; t += 1 / 60) { if (u.act) u.act.t = t; b.update(1 / 60, u); }
      b.root.position.set(0, 0, 0); b.root.rotation.y = 0; b.update(0, u); cam.fov = fov || 38; cam.updateProjectionMatrix(); cam.position.set(...cp); cam.lookAt(...look); cam.updateMatrixWorld(); PR0(scene, cam);
    }, [what, secs, cp, look, fov]);
    await p.screenshot({ path: `shots/bossx_${name}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
