// tools/shoot.sh tools/scene-boss-palace.js '{"w":900,"h":600,"shots":["hero","face","shell"]}'  -> shots/palace_<shot>.jpg : close cameras for the Dragon Turtle (the shared boss viewer frames an upright figure)
// a shot is a name below, or { n, pose: "idle" | "walk" | "dead" | "atk:.5" (move : fraction done), t: seconds of idle first, eye: [x,y,z], at: [x,y,z], fov }. Optional "low":1, "map":"palace"
const SHOTS = { hero: { eye: [5.6, 2.7, 8.6], at: [0, 1.9, .4] }, face: { eye: [1.9, 3.05, 5.9], at: [0, 2.85, 3.3], fov: 30 }, facefront: { eye: [.25, 2.6, 6.6], at: [0, 2.8, 3.3], fov: 30 }, profile: { eye: [4.2, 2.9, 3.4], at: [0, 2.8, 3.2], fov: 30 }, shell: { eye: [-3.9, 4.7, 2.9], at: [0, 2.7, -.7] }, shrine: { eye: [2.6, 3.9, -4.2], at: [0, 3.0, -1.3], fov: 32 },
  rear: { eye: [-4.8, 2.5, -7.2], at: [0, 1.6, -.4] }, side: { eye: [10, 2.2, 0], at: [0, 1.9, 0] }, player: { eye: [1.1, 2.3, 9.2], at: [0, 2.3, 2] }, foot: { eye: [4.2, 1.0, 4.2], at: [1.9, .7, 1.6], fov: 32 }, top: { eye: [.01, 11, 0], at: [0, 1, 0] },
  walk: { pose: 'walk', eye: [6.5, 2.2, 7.5], at: [0, 1.7, .3] }, atk1: { pose: 'atk:.38', eye: [7.5, 2.6, 6.5], at: [0, 1.8, 1.6] }, atk2: { pose: 'atk:.56', eye: [7.5, 2.6, 6.5], at: [0, 1.8, 1.6] }, slam1: { pose: "slam:.42", eye: [4.5, 1.8, 9.5], at: [0, 2.5, .2] }, slam2: { pose: "slam:.58", eye: [4.5, 1.8, 9.5], at: [0, 2.0, .6] },
  special1: { pose: 'special:.4', eye: [5.6, 3.2, 8], at: [0, 1.4, 0] }, special2: { pose: 'special:.62', eye: [5.6, 3.2, 8], at: [0, 1.4, 0] }, roar: { pose: 'roar:.6', eye: [4.5, 2.2, 9.5], at: [0, 2.7, 1.4] }, roarface: { pose: 'roar:.6', eye: [2.2, 3.0, 6.4], at: [0, 3.9, 3.0], fov: 34 }, dead: { pose: 'dead', eye: [6, 3, 8], at: [0, 1.2, .8] } };
module.exports = async (p, o) => {
  console.log(await p.evaluate(async o => {
    quiet(); sel.map = o.map || 'palace'; sel.hero = 'wukong'; sel.mode = 1; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); $('game').style.display = 'none'; sim.think = () => {};
    for (let i = 0; i < 10; i++) step(1 / 30); const t0 = performance.now(), D = BOSSES.palace, b = D.build(!!o.low), ms = performance.now() - t0; scene.add(b.root); let tri = 0, n = 0;
    b.root.traverse(q => { if (q.isMesh && q.geometry) { n++; const g = q.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); window.__dt = { D, b, low: !!o.low }; return `${D.name}: ${Math.round(tri)} triangles, ${n} meshes, built in ${ms.toFixed(0)} ms`;
  }, o));
  for (let s of o.shots || ['hero', 'face', 'shell']) {
    if (typeof s === 'string') s = Object.assign({ n: s }, SHOTS[s]);
    await p.evaluate(s => {
      const T = { atk: .9, slam: 1.4, special: 2, roar: 1.6 }, X = __dt, P = sim.player; scene.remove(X.b.root); const b = X.b = X.D.build(X.low); scene.add(b.root);
      const u = { kind: 'boss', boss: 'palace', team: 2, x: 0, z: 0, dir: 0, hp: 1000, max: 1000, dead: false, st: {}, mv: 0, act: null }, [mode, frac] = (s.pose || 'idle').split(':');
      for (let t = 0; t < (s.t ?? .3); t += 1 / 60) b.update(1 / 60, u);
      if (mode === 'walk') { u.mv = 4; for (let t = 0; t < 1.37; t += 1 / 60) b.update(1 / 60, u); } else if (mode === 'dead') { u.dead = true; u.hp = 0; for (let t = 0; t < (+frac || 2.1); t += 1 / 60) b.update(1 / 60, u); } else if (T[mode]) { for (let t = 0; t <= T[mode] * +frac; t += 1 / 60) { u.act = { n: mode, t, d: T[mode] }; b.update(1 / 60, u); } }
      for (let i = 0; i < 4; i++) { P.x = 60; P.z = 0; step(1 / 60); } document.querySelectorAll('canvas').forEach(c => { if (c !== gl.domElement) c.style.visibility = 'hidden'; }); b.update(0, u);
      cam.fov = s.fov || 38; cam.updateProjectionMatrix(); cam.position.set(...s.eye); cam.lookAt(...s.at); cam.updateMatrixWorld(); PR0(scene, cam);
    }, s);
    await p.screenshot({ path: `shots/palace_${s.n}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 });
  }
};
