/* The Dragon King's Palace from the shoulder (the numbers of the shoulder camera: 6.5 m back, 1.2 aside, 54 degrees) and from free cameras.
   tools/shoot.sh tools/scene-palace.js '{"at":[[x,z,turn,pitch],...],"cam":[[x,y,z,tx,ty,tz,fov]],"over":[[x,z]],"t":40,"tag":"a","bare":1,"fight":60}'
   turn in degrees, 0 = towards the enemy, + = to the right. bare = no fighters, guardians or pagodas (for the budget). touch:1 = the phone version. "map" for another arena. */
module.exports = async (p, o) => {
  const T = o.tag || 'p', m = o.map || 'palace';
  const r = await p.evaluate(async ([m, o]) => {
    quiet(); sel.map = m; sel.hero = o.hero || 'wukong'; sel.mode = o.fight ? 3 : 0; sel.diff = 1; state = 'menu'; clearMatch(); if (o.js) (0, eval)(o.js); const t = performance.now(); loadMap(m); const ms = performance.now() - t; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro');
    if (o.fight) { sim.o.auto = true; for (let k = 0; k < o.fight * 30 && !sim.over; k++) step(1 / 30); } else for (let k = 0; k < 12; k++) step(1 / 30);
    for (let i = 0; i < 120 && (world.jobs?.length || KIT.tex.q.length || world.cloudK < 12 || world.stale); i++) world.tick(); for (const q of ['game', 'cut', 'load']) $(q).style.display = 'none'; hud.style.display = 'none'; { const c = Object.values(world.towers).find(T => T.u.kind === 'core' && T.u.team === 0); if (c && !o.core) c.G.visible = false; } overlay = () => { }; you.visible = false;
    if (o.t) { world.t = o.t; } if (o.bare) { for (const v of views.values()) { v.update = () => { }; if (v.root) v.root.visible = false; if (v.rig) v.rig.root.visible = false; } for (const T of Object.values(world.towers)) T.G.visible = false; } return ms;
  }, [m, o]); console.log(m, 'build', r.toFixed(0), 'ms');
  const go = async (n, kind, a) => {
    const i = await p.evaluate(([kind, a, o]) => {
      const P = sim.player, v = views.get(P.id); let c = a; quiet();
      if (kind !== 'cam') { if (!o.fight || a.length) { P.x = P.px = a[0]; P.z = P.pz = a[1]; } const y = Math.PI - (a[2] || 0) * Math.PI / 180; P.dir = v.dir = y; v.x = P.x; v.z = P.z; camP.set(P.x, 0, P.z); for (const d of v.rig.dyn) d.init = false; for (let i = 0; i < 5; i++) { P.dir = v.dir = y; step(1 / 30); } P.dir = v.dir = y; }
      draw(); if (kind === 'over') { step(1 / 60); } else {
        let fov = 54; if (kind === 'at') { const y = Math.PI - (a[2] || 0) * Math.PI / 180, q = a[3] ?? .19, S = Math.sin(y), C = Math.cos(y), k = Math.cos(q), d = o.touch ? 7.6 : 6.5, s = o.touch ? .85 : 1.2, f = [S * k, -Math.sin(q), C * k], X = P.x - C * s, Z = P.z + S * s; c = [X - f[0] * d, 1.9 - f[1] * d, Z - f[2] * d]; c.push(c[0] + f[0] * 9, c[1] + f[1] * 9, c[2] + f[2] * 9); } else fov = a[6] || 54;
        cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); cam.updateMatrixWorld(); world.focus(kind === 'cam' ? c[3] : P.x, kind === 'cam' ? c[5] : P.z); world.eyeAt?.(cam.position); gl.info.autoReset = false; gl.info.reset(); Post.render(scene, cam); }
      const r = gl.info.render; quiet(); return (r.triangles / 1e6).toFixed(2) + 'M ' + r.calls + ' calls';
    }, [kind, a, o]); await p.screenshot({ path: `shots/${T}_${n}.jpg`, type: 'jpeg', quality: 92, timeout: 120000 }); console.log(`shots/${T}_${n}.jpg`, a.join(), i);
  };
  let i = 0; for (const a of o.at || []) await go('at' + i++, 'at', a); i = 0; for (const a of o.over || []) await go('over' + i++, 'over', a); i = 0; for (const a of o.cam || []) await go('cam' + i++, 'cam', a);
};
