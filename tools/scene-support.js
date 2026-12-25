// support effects: tools/shoot.sh tools/scene-support.js '{"shots":[["tang",2,[0.5,0.8]]],"w":960,"h":540}'
// each shot is [hero, ability 0-3, seconds after the cast]. Two hurt friends and three foes stand by. "cam":"over" = the overhead camera, "w":390,"h":844,"touch":1 = a phone
module.exports = async (p, o) => {
  for (const [h, i, T] of o.shots) {
    await p.evaluate(async ([h, o]) => { quiet(); setOpt('cam', o.cam || 'shoulder'); sel.hero = h; sel.mode = 3; sel.diff = 1; sel.map = 'terrace'; state = 'menu'; await startMatch(); Snd.on = false; intro = null; $('game').classList.remove('intro'); coach = 9; for (const q of ['cut', 'load']) $(q).style.display = 'none'; for (let k = 0; k < 30; k++) step(1 / 30); }, [h, o]);
    await p.evaluate(([i, act]) => {
      const s = sim, P = s.player, clean = u => { u.dash = null; u.casting = null; u.act = null; u.kx = u.kz = 0; u.y = 0; u.dead = false; u.sh = 0; u.ride = 0; u.lvl = 9; s.restat(u); u.cmd = { mx: 0, mz: 0, ax: 0, az: u.team ? 1 : -1, ad: 6, atk: false, cast: -1 }; };
      s.think = s.lookAfter = s.walk = () => {}; s.zones = []; s.projs = []; s.timers = []; texts = []; $('say').textContent = ''; $('boon').hidden = true; s.units = s.units.filter(u => u.kind !== 'pet' && u.kind !== 'minion'); s.waveT = 99; let f = 0, e = 0;
      for (const u of s.units) if (u.kind === 'hero') { clean(u); if (u === P) { u.x = 0; u.z = 6; u.dir = Math.PI; u.hp = u.max; u.res = 100; u.cds = [0, 0, 0, 0]; u.offers = []; } else if (u.team === 0) { [u.x, u.z] = [[-1.5, 1.9], [2.2, 2.8]][f++]; u.dir = Math.PI; u.hp = u.max * .4; if (act === 2) { u.st.slow = 2; u.slowA = .4; } } else { [u.x, u.z] = [[-.6, -.6], [1.9, -.2], [-2.8, .2]][e++]; u.dir = 0; u.max = u.hp = 6000; } }
      camP.set(0, 0, 4); eyeHome(); eye.yaw = Math.PI; inp.mouse = false; slowT = 0; for (let q = 0; q < 6; q++) step(1 / 60); window.__t = 0; const a = P.D.ab[i]; P.cmd.ax = -.15; P.cmd.az = -1; P.cmd.ad = 5; s.cast(P, i); slowT = 0;
    }, [i, i]);
    for (let k = 0; k < T.length; k++) { await p.evaluate(t => { while (window.__t < t) { slowT = 0; step(1 / 60); window.__t += 1 / 60; } draw(); slowT = 0; step(1 / 240); quiet(); }, T[k]); await p.screenshot({ path: `shots/support_${h}${i}_${k}.jpg`, type: 'jpeg', quality: 92, timeout: 120000 }); }
    console.log(h, i, await p.evaluate(() => sim.units.filter(u => u.kind === 'hero' && u.team === 0).map(u => u.hid + ' ' + (u.hp / u.max * 100 | 0) + '% shield ' + (u.sh | 0)).join(', ')));
  }
};
