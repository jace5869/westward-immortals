/* ============================================================
   WAYS — what makes Iron Fan, the Bone Spirit and Sha Wujing fight like nobody else.
   Rules only. sim.js calls these; fx3.js draws them.
   Meters: gale (moving fills it), bones (deaths fill it, 20 each), tide (blows on you and your friends fill it).
   ============================================================ */
const METER = { qi: 'Qi', spirit: 'Spirit', gale: 'Gale', bones: 'Bones', tide: 'Tide' }, METERD = { spirit: 'builds Spirit by striking', gale: 'builds Gale by moving', bones: 'collects Bones from the dead', tide: 'his Tide rises when he or a friend is hit' };
const meterAt = r => ({ qi: 100, spirit: 30, gale: 60, bones: 40, tide: 45 })[r]; // what a hero starts with
Object.assign(Sim.prototype, {
  /* the slow filling of each meter */
  meter(u, dt) {
    const r = u.D.res; if (r !== 'spirit') u.res = Math.min(100, u.res + (r === 'qi' ? 6.5 : r === 'gale' ? u.moving > 1 ? 12.5 : 2.5 : r === 'bones' ? 3.6 : 2.4) * dt);
    if (u.hopN > 0 && (u.hopT -= dt) <= 0) { u.hopN = 0; u.cds[u.hopI] = Math.max(u.cds[u.hopI], u.D.ab[u.hopI].cd / (1 + u.cdB) - 2.6); } if (u.ward > 0 && (u.wardT -= dt) <= 0) u.ward = 0;
  },
  /* a hero was hurt: the river rises for every Sha on their side who is near */
  swell(e, amt) { for (const s of this.rivers[e.team]) if (!s.dead && (s === e || dist(s, e) < 9)) s.res = Math.min(100, s.res + amt / e.max * (s === e ? 80 : 40)); },
  /* a skull takes part of the blow and bites. Returns what it took */
  skull(e, S, amt) {
    const by = e.wardBy, n = Math.min(amt, 15 * this.pow(by)); e.ward--; by.stats.shield += n; this.fill(by, n, 1); if (by !== e) e.aided[by.id] = this.t; this.emit('fx', { n: 'skullblock', u: e.id, x: e.x, z: e.z, d: Math.atan2(S.x - e.x, S.z - e.z), team: e.team, left: e.ward });
    if (!S.dead && S.kind !== 'tower' && S.kind !== 'core' && dist(S, e) < 13) this.proj({ src: by, team: e.team, x: e.x, z: e.z, dir: Math.atan2(S.x - e.x, S.z - e.z), spd: 20, range: 16, r: .5, look: 'mouth', home: S, turn: 12, o: { dmg: 32 * this.pow(by), slow: .2, slowT: 1, ab: 1 } }); return n;
  },
  guardWith(u, e, n, t) { e.ward = n; e.wardT = t; e.wardBy = u; if (e !== u) { e.aided[u.id] = this.t; this.emit('aid', { k: 'shield', u: u.id, to: e.id, n: 0, t, i: 0, x: e.x, z: e.z }); } },
  /* river water on the ground: slows and wears down foes, hurries friends, heals Sha. Two pools of one side on one spot count once: wetT for harm, wetA for help */
  pour(u, x, z, r, dur, ab = 1) { const p = this.pow(u); this.zone({ src: u, team: u.team, x, z, look: 'stream', r, dur, tick: .4, wet: 1, o: { dmg: 5 * p, slow: .2, slowT: .6, ab, look: 'stream' }, /* ab: the ability that poured it; the ultimate's pools are still the ultimate */ aidR: 0, aid: e => { if (this.t < e.wetA) return; e.wetA = this.t + .35; if (e === u) this.heal(u, 2 * p, true); if (!(e.st.haste > .3 && e.hasteA > .22)) this.haste(e, .22, .7); } }); },
  /* a wall of wind across direction d */
  windWall(u, x, z, d) { const w = { x, z, d, nx: Math.sin(d), nz: Math.cos(d), half: 3.8, t: 4.5, team: u.team, src: u, seen: new Map() }; this.walls.push(w); this.emit('fx', { n: 'windwall', u: u.id, x, z, d, half: w.half, t: w.t, team: u.team }); },
  tickWalls(dt) {
    for (const w of this.walls) {
      w.t -= dt; for (const e of this.units) {
        if (e.dead || e.kind === 'tower' || e.kind === 'core' || e.kind === 'boss' || e.dash && e.dash.h) continue; const dx = e.x - w.x, dz = e.z - w.z, s = dx * w.nx + dz * w.nz, b = dx * w.nz - dz * w.nx; if (Math.abs(s) > .8 + e.r * .5 || Math.abs(b) > w.half + .3 || this.t < (w.seen.get(e.id) || 0)) continue;
        if (e.team === w.team) { if (e.kind === 'hero') { w.seen.set(e.id, this.t + 1.2); this.aid(w.src, e, 'haste', .32, 1, 1.8); } continue; }
        w.seen.set(e.id, this.t + .4); this.hit(w.src, e, { dmg: 42 * this.pow(w.src), kb: 1.5, kd: s >= 0 ? w.d : w.d + Math.PI, slow: .25, slowT: 1, ab: 1 });
      }
    } if (this.walls.length) this.walls = this.walls.filter(w => w.t > 0);
  },
  /* a shot meets a wall: thrown back at whoever sent it. x0, z0 = where it was before this step */
  sendBack(p, x0, z0) {
    for (const w of this.walls) {
      if (w.team === p.team || p.look === 'flood' || p.look === 'dragonhit') continue; const a = (x0 - w.x) * w.nx + (z0 - w.z) * w.nz, b = (p.x - w.x) * w.nx + (p.z - w.z) * w.nz; if (a * b > 0 && Math.abs(b) > .2 || Math.abs((p.x - w.x) * w.nz - (p.z - w.z) * w.nx) > w.half + p.r * .5) continue;
      this.emit('fx', { n: 'sentback', x: p.x, z: p.z, d: p.dir + Math.PI, team: w.team }); if (p.sure) { p.dead = true; return true; } const back = p.src && (p.src.owner || p.src); w.src.stats.guard += (p.o.dmg || 0) * .5; p.dir = back && !back.dead ? Math.atan2(back.x - p.x, back.z - p.z) : p.dir + Math.PI; p.team = w.team; p.src = w.src; p.home = back && !back.dead && this.attackable(back) ? back : null; p.turn = 9; p.basic = false; p.aid = p.cap = null; p.hit = new Set(); p.trav = 0; p.range = Math.max(p.range, 13); p.o = Object.assign({}, p.o, { ab: 1, heal: 0, crit: false }); return true;
    } return false;
  },
  /* thrown against a wall or the edge */
  crash(u) { const by = u.slamBy; u.slamT = 0; u.kx = u.kz = 0; this.emit('fx', { n: 'wallslam', x: u.x, z: u.z, u: u.id, d: 0, team: by.team }); this.hurt(by, u, u.slamN, { ab: u.slamAb || 1 }); if (!u.dead) this.status(by, u, { stun: .9 }); },
  /* nothing solid between u and the near side of e */
  inSight(u, e) { const d = dist(u, e) || 1, k = Math.max(0, d - e.r - .4) / d; return sees(u.x, u.z, u.x + (e.x - u.x) * k, u.z + (e.z - u.z) * k); },
  /* the Bone Spirit's touch: one pulse of the thread between her and T. It grows while it holds the same one */
  drain(u, T, per, range, fin) {
    this.after(per * .18, () => {
      if (u.dead || u.st.stun > 0) return; if (T.dead || dist(u, T) - T.r > range + 1.6 || this.unseen(T) || !this.inSight(u, T)) { u.hold = 0; u.held = 0; return; } u.hold = u.held === T.id && this.t - u.heldT < per * 1.7 ? Math.min(5, u.hold + 1) : 0; u.held = T.id; u.heldT = this.t; const amb = u.ambush > this.t; u.ambush = 0;
      const o = { dmg: this.atkd(u) * (.46 + .08 * u.hold) * (amb ? 2.8 : 1), rot: amb ? 2 : fin ? 1 : 0, look: 'bone', big: amb }; if (u.burn) { o.burn = 6 * u.burn * this.pow(u); o.burnT = 2.5; } if (amb) o.fear = 1.1; const n = this.hit(u, T, o); if (T.kind !== 'tower' && T.kind !== 'core') this.heal(u, n * (T.kind === 'hero' ? .19 : .09), true); this.emit('drain', { u: u.id, to: T.id, k: u.hold, amb }); if (fin && u.set3 === 'beast' && !T.dead) this.after(.1, () => { if (!T.dead) { this.hit(u, T, { dmg: this.atkd(u) * .8, look: 'bone', big: 1 }); this.emit('fx', { n: 'claws', u: u.id, x: u.x, z: u.z, d: u.dir, r: 3, team: u.team }); } });
    });
  },
  /* something died near her: bones for her, and a mouthful */
  gather(b, e) { this.heal(b, b.max * (e.kind === 'hero' ? .15 : .025), true); if (e.kind === 'pet') return; const n = e.kind === 'hero' ? 3 : 1; if (b.res < 100) this.emit('fx', { n: 'bonepick', u: b.id, x: e.x, z: e.z, k: n, d: 0, team: b.team }); b.res = Math.min(100, b.res + 20 * n); },
  /* grave rot: marks on a foe, up to five. They eat at him together and all last as long as the newest. n marks more, from the ability ab (0 her touch, 2 the ultimate). What the ultimate has marked stays the ultimate's until it runs out, whoever refreshes it */
  rot(u, e, n, ab) { const K = TUNE.rot, S = u.owner || u, b = e.rotN; if (!(b > 0)) e.rotK = 0; e.rotN = Math.min(K.max, b + n); e.rotT = K.t; e.rotBy = S; e.rotAb = b > 0 && e.rotAb === 2 ? 2 : ab; if (e.rotN !== b) this.emit('rot', { u: S.id, to: e.id, n: e.rotN, was: b, x: e.x, z: e.z }); },
  decay(e, dt) { e.rotT -= dt; e.rotK += dt; if (e.rotK > .5) { e.rotK -= .5; this.hurt(e.rotBy, e, e.rotN * TUNE.rot.dps * .5 * this.pow(e.rotBy), { dot: 2, da: e.rotAb }); if (e.dead) return; } if (e.rotT <= 0) e.rotN = 0; },
  /* a rotting foe died: half his marks, rounded up, jump to the nearest others. What the ultimate started stays the ultimate's */
  rotLeap(e) {
    const K = TUNE.rot, S = e.rotBy, n = Math.ceil(e.rotN / 2); e.rotN = 0; if (!S || S.team === e.team) return;
    const L = this.foes(S, q => q !== e && q.kind !== 'tower' && q.kind !== 'core' && !(q.st.inv > 0) && dist(q, e) < K.leap + q.r).sort((a, b) => (a.kind === 'hero' ? 0 : 9) + dist(a, e) - (b.kind === 'hero' ? 0 : 9) - dist(b, e)).slice(0, K.to);
    for (const q of L) { this.emit('fx', { n: 'rotleap', u: q.id, x: e.x, z: e.z, d: Math.atan2(q.x - e.x, q.z - e.z), team: S.team }); this.rot(S, q, n, e.rotAb === 2 ? 2 : 1); }
  },
  /* the ridge eats: every mark inside turns into harm at once */
  reap(u, x, z, r, k) { for (const e of this.foes(u, q => q.rotN > 0 && hyp(q.x - x, q.z - z) < r + q.r)) { const n = e.rotN; e.rotN = 0; this.emit('fx', { n: 'reap', u: e.id, x: e.x, z: e.z, k: n, d: 0, team: u.team }); this.hit(u, e, { dmg: k * n, ab: 2, big: 1, look: 'bone' }); } },
  /* skeletons climb out of the ground */
  raise(u, x, z, n) { for (let k = 0; k < n; k++) { const a = u.dir + k * 2.4, r = n > 1 ? .7 + .28 * k : 0, q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; pushIn(q, .4); this.unit({ kind: 'pet', hid: 'skel', D: u.D, owner: u, team: u.team, lvl: u.lvl, life: 9, x: q.x, z: q.z, dir: u.dir, hp: u.max * .13, max: u.max * .13, spd: 6.4, r: .42, atk: this.atkd(u) * .36, res: 0, boons: [], sinkD: .9, st: newSt({ sink: .45, stun: .45 }) }); } },
});
