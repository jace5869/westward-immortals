/* Sha Wujing's ultimate from several places at the same moments.  Pictures: shots/rv_<map>_<view>_<k>.jpg
   tools/shoot.sh tools/scene-river.js '{"map":"court","T":[-0.2,0.1,0.5,0.9,1.3,2.5],"views":["me","front","side","over"]}'
   T counts from the moment the wave starts. me = the player's own camera, front = a foe 16 m down the lane, side = from the grass, foe = another Sha casts it at the player. "cost":1 prints triangles and draw calls. */
module.exports = async (p, o) => {
  if (o.file) { const L = JSON.parse(require('fs').readFileSync(o.file, 'utf8')); for (const q of L) await run(p, q); } else await run(p, o);
};
const run = async (p, o) => {
  if (!p.__log) p.__log = p.on('console', m => { const t = m.text(); if (/THREE|ERROR|shader|Shader/.test(t)) console.log('[gl]', t.slice(0, 1500)); });
  const map = o.map || 'court', views = o.views || ['me', 'front'];
  await p.evaluate(async ([map, foe, over]) => { quiet(); setOpt('cam', over ? 'over' : 'shoulder'); sel.map = map; sel.hero = foe ? 'wukong' : 'sha'; sel.mode = 3; sel.diff = 1; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); coach = 9; for (const q of ['cut', 'load']) $(q).style.display = 'none'; $('game').style.opacity = 0; overlay = () => { }; sim.think = () => { }; inp.mouse = false; for (let i = 0; i < 8; i++) step(1 / 30);
    window.__pr = Post.render; }, [map, o.foe, o.over]);
  await p.evaluate(([foe]) => { const s = sim, P = s.player; s.zones = []; s.projs = []; s.timers = []; P.lvl = 9; s.restat(P); P.hp = P.max; P.res = 100; const L = MAP.lanes[0], i = Math.round(L.length * .44), A = L[i], B = L[i + 6], D = Math.atan2(B[0] - A[0], B[1] - A[1]), S = Math.sin(D), C = Math.cos(D); window.__a = { x: A[0], z: A[1], D, S, C }; P.x = A[0]; P.z = A[1]; P.dir = D; let k = 0; const put = (u, f, a) => { u.x = A[0] + S * f + C * a; u.z = A[1] + C * f - S * a; };
    for (const u of s.units) if (u !== P && (u.kind === 'hero' || u.kind === 'minion')) { if (u.team === 1) { put(u, 6.2 + (k % 4) * 1.7, [-1.6, 1.7, .2, 2.4, -2.4][k % 5]); u.hp = u.max = 5000; u.dir = D + Math.PI; k++; } else { u.x = -9; u.z = 30; } }
    if (foe) { const Q = s.units.find(u => u.kind === 'hero' && u.team === 1); Q.hid = 'sha'; Q.D = HEROES.sha; Q.cds = [0, 0, 0, 0]; views.get(Q.id).kill(); views.delete(Q.id); put(Q, 14, 0); Q.dir = D + Math.PI; window.__q = Q; for (const u of s.units) if (u.kind === 'minion' && u.team === 0) { put(u, 3 + Math.random() * 3, (Math.random() - .5) * 5); u.hp = u.max = 5000; } for (const u of s.units) if (u !== Q && u.team === 1 && u.kind !== 'tower' && u.kind !== 'core') { u.x = 9; u.z = -30; } } else window.__q = P;
    $('boon').hidden = true; P.offers = []; eyeHome(); eye.yaw = D; for (let i = 0; i < 12; i++) step(1 / 60);
    const Q = __q, a = foe ? D + Math.PI : D; Q.cmd = Q.cmd || {}; Object.assign(Q.cmd, { ax: Math.sin(a), az: Math.cos(a), ad: 6.5 }); Q.cds = [0, 0, 0, 0]; Q.res = 100; window.__ok = s.cast(Q, 3); slowT = 0; window.__t = -Q.D.ab[3].wind; }, [o.foe]);
  const t0 = Date.now(); console.log('triangles: wave, sheet, skull, stone, giant', await p.evaluate(() => fx.shaL && fx.shaL[0] && fx.shaL[0].tri ? fx.shaL[0].tri() : ''));
  for (const [k, t] of (o.T || [-.2, .1, .5, .9, 1.3, 2.5]).entries()) {
    await p.evaluate(t => { while (window.__t < t - 1e-4) { slowT = 0; step(1 / 60); window.__t += 1 / 60; } }, t);
    for (const v of views) {
      const r = await p.evaluate(([v, cost]) => { const { x, z, S, C } = __a, at = (f, a, y) => [x + S * f + C * a, y, z + C * f - S * a], V = { front: [at(20, 3.4, 1.8), at(4, 0, 2.8)], side: [at(9, -15, 3), at(9, 0, 2)], sideR: [at(11, 13, 2.2), at(9, 0, 2.4)], close: [at(13, -5.5, 1.7), at(6, 0, 2.6)], high: [at(-5, -9, 9), at(11, 0, .5)] }[v];
        $('say').textContent = ''; const R0 = __pr; draw(); const PR = Post.render; if (V) Post.render = (s, c) => { c.position.set(...V[0]); c.lookAt(...V[1]); c.rotation.z += 0; c.updateMatrixWorld(true); PR(s, c); }; let g = ''; if (cost) { gl.info.autoReset = false; gl.info.reset(); } slowT = 0; step(1 / 2000); if (cost) { g = gl.info.render.triangles + ' tris ' + gl.info.render.calls + ' calls'; } quiet(); return g; }, [v, o.cost]);
      await p.screenshot({ path: `shots/rv_${o.tag || map}_${v}_${k}.jpg`, type: 'jpeg', quality: 92, timeout: 120000 }); console.log(`rv_${o.tag || map}_${v}_${k}.jpg T=${t} ${r} ${(Date.now() - t0) / 1000 | 0}s`);
    }
  }
};
