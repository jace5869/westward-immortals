/* Heaven Drops a Pig, in order, with what each picture costs.
   tools/shoot.sh tools/scene-ult-bajie.js '{"log":1,"runs":[{"map":"court","T":[0.45,0.8,0.98,1.03,1.15,1.4,1.8,2.6]},{"map":"terrace","foe":1,"T":[0.8,1.04,1.3]}]}'
   run: map, T = seconds after the cast (he lands at 1.0), foe = the enemy casts it at you, over = the overhead camera, both = two at once, fwd = metres ahead, turn = degrees to turn the view after landing, tag */
module.exports = async (p, o) => {
  for (const q of o.runs) {
    const tag = q.tag || q.map + (q.foe ? '_foe' : '') + (q.over ? '_over' : '') + (q.both ? '_both' : ''); const t0 = Date.now();
    const info = await p.evaluate(async (q) => {
      quiet(); setOpt('cam', q.over ? 'over' : 'shoulder'); sel.map = q.map; sel.hero = q.foe ? 'wukong' : 'bajie'; sel.mode = 3; sel.diff = 1; state = 'menu'; const R = Math.random;
      if (q.foe || q.both) { let k = 0; for (; k < 400; k++) if (new Sim({ hero: sel.hero, mode: 3, diff: 1, map: q.map, seed: k }).units.some(u => u.kind === 'hero' && u.team === 1 && u.hid === 'bajie')) break; Math.random = () => k / 1e6 + 1e-9; }
      const w = startMatch(); Math.random = R; await w; Snd.on = false; intro = null; $('game').classList.remove('intro'); coach = 9; for (const k of ['cut', 'load']) $(k).style.display = 'none'; if (!q.hud) { $('game').style.opacity = 0; window.__ov ||= overlay; overlay = () => { }; } sim.think = () => { }; inp.mouse = false; for (let i = 0; i < 10; i++) step(1 / 30);
      const a = performance.now(); if (q.warm !== 0) while (!PIG.ready) PIG.warm(); const warm = performance.now() - a, s = sim, P = s.player; fx.L.forEach(e => e.o && scene.remove(e.o)); fx.L = []; fx.later = []; s.zones = []; s.projs = []; s.timers = []; for (const u of s.units) if (u.kind === 'hero') { u.lvl = 9; s.restat(u); u.hp = u.max = 9000; u.res = 100; u.cds = [0, 0, 0, 0]; }
      const L = MAP.lanes[0], i = Math.round(L.length * (q.f || .44)), A = L[i], B = L[i + 6], D = Math.atan2(B[0] - A[0], B[1] - A[1]), S = Math.sin(D), C = Math.cos(D); window.__d = D; P.x = A[0]; P.z = A[1]; P.dir = D; let k = 0; const Z = window.__c = q.foe || q.both ? s.units.find(u => u.kind === 'hero' && u.team === 1 && u.hid === 'bajie') : P;
      for (const u of s.units) if (u !== P && (u.kind === 'hero' || u.kind === 'minion')) { if (u === Z) { u.x = P.x + S * 9.5 + C * 2.5; u.z = P.z + C * 9.5 - S * 2.5; u.dir = D + Math.PI; } else if (u.team === 1) { const a = [-1.6, 1.7, .2, 2.8, -2.8, -7, 6][k % 7], f = 5.2 + (k % 4) * 1.4; u.x = P.x + S * f + C * a; u.z = P.z + C * f - S * a; u.dir = D + Math.PI; k++; } else { u.x = -9; u.z = 30; } }
      zoom = 1; $('boon').hidden = true; P.offers = []; eyeHome(); eye.yaw = D; for (let i = 0; i < 12; i++) step(1 / 60); const go = (u, x, z) => { u.cmd.ax = x - u.x; u.cmd.az = z - u.z; u.cmd.ad = Math.hypot(x - u.x, z - u.z); s.cast(u, 3); }; const f = q.fwd ?? 6.5; if (q.foe || q.both) go(Z, P.x + S * (q.both ? 9 : 1.5), P.z + C * (q.both ? 9 : 1.5)); if (!q.foe) go(P, P.x + S * f, P.z + C * f); slowT = 0; window.__t = 0; return { warm: Math.round(warm), caster: Z.hid };
    }, q); console.log(tag, JSON.stringify(info), ((Date.now() - t0) / 1000).toFixed(0) + 's to load');
    for (const [k, t] of q.T.entries()) {
      const r = await p.evaluate(([t, q]) => { while (window.__t < t) { slowT = 0; step(1 / 60); window.__t += 1 / 60; if (q.turn && window.__t > 1.4) eye.yaw = window.__d + q.turn * Math.PI / 180; if (window.__t > 1.6) { if (q.pitch) eye.pitch = q.pitch; if (q.zoom) zoom = q.zoom; } } $('say').textContent = ''; draw(); slowT = 0; const I = gl.info; I.autoReset = false; I.reset(); step(1 / 240); const n = [I.render.calls, Math.round(I.render.triangles / 1000)]; I.autoReset = true; quiet(); return { n, L: fx.L.length, cam: cam.position.toArray().map(v => +v.toFixed(1)) }; }, [t, q]);
      const f = `shots/bj_${tag}_${k}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 90, timeout: 200000 }); console.log(f, 't=' + t, 'draws', r.n[0], 'ktris', r.n[1], 'fx', r.L, 'cam', r.cam.join(' '));
    }
  }
};
