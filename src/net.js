/* ============================================================
   NET — online play with friends, the page's side.
   NetSim stands in for Sim: the same fields and questions that the picture, the interface and the sound use,
   but filled from the match server. Net, below it, is the connection and the screens.
   Without a server none of this runs, and a match against the computer is exactly as before.

   Three clocks, all counted in rule steps of 1/60 s:
     rt   where everybody else is drawn: a little in the past, so that there is always a next position to glide to
     seq  my own steps. My hero moves at once, by the real rules (Sim.tick), and is put right when the server answers
     tm   which server step my present step will be. Warnings on the ground count down on it: out in time is really out
   Hits, damage, health and deaths are never guessed: they are shown when the server says so.
   Both sides see themselves as team 0, marching towards -z: for team 1 the page turns the (symmetrical) arena round.
   ============================================================ */
if (typeof module !== "undefined") Object.assign(globalThis, require('./sim.js'), require('./wire.js'));
const NSTEP = 1 / 60;

class NetSim extends Sim {
  /* o: { map, diff, me: my unit's number, hero, side: 0 or 1, tags: { unit number: name }, send(bytes) , clock() in seconds } */
  constructor(o) {
    super({ hero: o.hero, mode: 3, diff: o.diff, map: o.map, seed: 1, picks: [[o.hero], [o.hero]] }); this.net = true; this.M = setMap(o.map); this.side = o.side; this.meId = o.me; this.tags = o.tags || {}; this.post = o.send || (() => { }); this.clock = o.clock || (() => performance.now() / 1000);
    this.units = []; this.structs = []; this.boss = this.player = null; this.by = new Map(); this.gone = new Map(); this.projM = new Map(); this.zoneM = new Map(); this.warnM = new Map(); this.soulM = new Map(); this.warn = []; this.souls = []; this.projs = []; this.zones = [];
    this.dec = new WireUnpack(); this.q = []; this.A = null; this.rt = -1; this.lag = []; this.base = 0; this.wait = 6; this.starved = 0; this.later = []; this.soon = []; this.out = []; this.said = [];
    this.t0 = this.clock(); this.seq = 0; this.shift = 0; this.pend = []; this.unsent = []; this.fresh = null; this.was = { x: 0, z: 0 }; this.pos = { x: 0, z: 0 }; this.off = { x: 0, z: 0 }; this.mine = []; this.mineN = 0; this.mute = 0; this.live = false; this.saidDir = 0; this.stat = { fix: 0, fixN: 0, fixMax: 0, late: 0 };
    const flip = p => this.side ? MapKit.flip(this.M, p) : p; this.idx = {}; for (const n of W_LISTS) this.idx[n] = this[n].map(a => { const [x, z] = flip([a.x, a.z]); let b = 0; this[n].forEach((q, j) => { if (hyp(q.x - x, q.z - z) < hyp(this[n][b].x - x, this[n][b].z - z)) b = j; }); return b; }); // the server's list order, as places on my side of the map
  }

  /* ---------- turning the arena round for the other side ---------- */
  fx(x) { return this.side && this.M.sym !== 'mirror' ? -x : x; }
  fz(z) { return this.side ? -z : z; }
  fd(d) { return !this.side ? d : this.M.sym === 'mirror' ? Math.PI - d : d + Math.PI; }
  ft(t) { return this.side && (t === 0 || t === 1) ? 1 - t : t; }
  turnCmd(c) { return !this.side ? c : Object.assign({}, c, { mx: this.M.sym === 'mirror' ? c.mx : -c.mx, mz: -c.mz, a: (this.M.sym === 'mirror' ? 32768 - c.a : c.a + 32768) & 65535 }); }

  /* ---------- messages from the server ---------- */
  take(bytes) {
    const s = this.dec.feed(bytes), now = this.clock() * 60; if (s.key) { this.q.length = 0; this.lag.length = 0; this.later.length = 0; } this.lag.push(now - s.k); if (this.lag.length > 60) this.lag.shift(); this.base = Math.min(...this.lag); const L = this.lag.map(v => v - this.base).sort((a, b) => a - b); this.wait = 4 + clamp(L[Math.min(L.length - 1, L.length * .92 | 0)], 0, 13); this.heard = now / 60;
    if (s.key || !this.A) { this.apply(s, 1); if (this.rt < 0 || Math.abs(this.rt - s.k) > 40) this.rt = s.k; } else this.q.push(s); this.last = s; if (s.me) { this.fresh = s; if (!this.live) this.reconcile(); }
    if (this.live) this.arrive(s); for (const [k, e] of s.ev) (this.isSoon(e, s) ? this.soon : this.later).push([k, e]); for (const h of s.hits) (h.mine ? this.soon : this.later).push([s.k, Object.assign({ type: 'dmg', from: h.mine ? this.meId : 0 }, h)]);
  }
  isMe(v) { return v === this.meId || v instanceof WRef && v.k === 'units' && v.id === this.meId; }
  isSoon(e, s) { return this.isMe(e.u) || e.type === 'kill' && this.isMe(e.e) || e.type === 'hit' && s.hits.some(h => h.mine && h.to === e.to) || e.type === 'fx' && e.n === 'mark' || e.type === 'tele' || e.type === 'bosshit' || e.type === 'bossact'; }
  /* things that must not wait for the glide: warnings on the ground, and my own shots and areas */
  arrive(s) {
    for (const [id, r] of s.warn) if (!this.warnM.has(id)) this.warnM.set(id, { id, shape: this.dec.word(r.shape), look: this.dec.word(r.look), n: this.dec.word(r.n), x: this.fx(r.x / 100), z: this.fz(r.z / 100), d: this.fd(r.d / 1000), r: r.r / 100, r0: r.r0 / 100, half: r.half / 1000, len: r.len / 100, w: r.w / 100, dur: r.dur / 100, end: r.end, t: 0, team: this.ft(r.team) }); for (const id of this.warnM.keys()) if (!s.warn.has(id)) this.warnM.delete(id);
    for (const [k, set] of [['projs', s.projs], ['zones', s.zones]]) { for (const [id, r] of set) if (r.src === this.meId && !(this.known ||= new Set()).has(id)) { this.known.add(id); const m = this.mine.find(m => m.set === k && !m.srv && m.look === this.dec.word(r.look)); if (m) m.srv = id; } for (const m of this.mine) if (m.set === k && m.srv && !set.has(m.srv)) m.dead = true; }
  }
  linked(id) { return this.mine.some(m => m.srv === id) || this.past && this.past.has(id); }

  /* ---------- the state at the moment being drawn ---------- */
  apply(s, whole) {
    const old = this.A; this.A = s; for (const [id, r] of s.units) { const u = this.by.get(id), q = old && old.units.get(id); if (!u) this.make(id, r, s.k); else if (q !== r) this.dress(u, r, q, s.k); } for (const [id, u] of this.by) if (!s.units.has(id)) { if (!u.dead) { u.dead = true; u.deadT = s.k / 60; } this.by.delete(id); this.gone.set(id, u); if (this.gone.size > 80) this.gone.delete(this.gone.keys().next().value); }
    if (this.units.length !== this.by.size || this.dirty) { this.units = [...this.by.values()]; this.structs = this.units.filter(u => u.kind === 'tower' || u.kind === 'core').sort((a, b) => a.team - b.team || a.tier - b.tier); this.boss = this.units.find(u => u.kind === 'boss') || this.boss; this.dirty = false; }
    const G = s.G, up = (L, m, n) => L.forEach((_, i) => { L[this.idx[n][i]].up = !!(m >> i & 1); }); this.kills = [G[this.side] || 0, G[1 - this.side] || 0]; this.storm = G[2] || 0; this.surged = !!G[3]; up(this.peaches, G[4], 'peaches'); up(this.webs, G[5], 'webs'); up(this.kegs, G[6], 'kegs'); let i = 7; this.held = [0, 0];
    this.shrines.forEach((_, j) => { const p = this.shrines[this.idx.shrines[j]], v = G[i++] || 0; p.own = this.ft(v & 3); p.cap = this.ft(v >> 2 & 3); p.contest = !!(v & 16); p.p = (G[i++] || 0) / 50 * (this.side ? -1 : 1); if (p.own < 2) this.held[p.own]++; }); this.kegs.forEach((_, j) => { this.kegs[this.idx.kegs[j]].end = G[i++] || 0; });
    for (const [id, r] of s.projs) if (!this.projM.has(id) && !this.linked(id)) this.projM.set(id, { id, look: this.dec.word(r.look), team: this.ft(r.team), r: r.r / 100, src: this.by.get(r.src), hidden: r.hidden, x: this.fx(r.x / 100), z: this.fz(r.z / 100), y: r.y / 50, dir: 0 }); for (const id of this.projM.keys()) if (!s.projs.has(id)) this.projM.delete(id);
    for (const [id, r] of s.zones) if (!this.zoneM.has(id) && !this.linked(id)) { const z = { id, look: this.dec.word(r.look), team: this.ft(r.team), r: r.r / 100, dur: r.dur / 60, t0: r.t0, t: 0, x: this.fx(r.x / 100), z: this.fz(r.z / 100), src: this.by.get(r.src), follow: r.follow ? this.by.get(r.follow) : null }; if (z.follow) { z.x = z.follow.x; z.z = z.follow.z; } this.zoneM.set(id, z); this.out.push({ type: 'zone', z }); } for (const id of this.zoneM.keys()) if (!s.zones.has(id)) this.zoneM.delete(id);
    for (const [id, r] of s.souls) if (!this.soulM.has(id)) this.soulM.set(id, { id, x: this.fx(r.x / 100), z: this.fz(r.z / 100), u: this.by.get(r.u), end: r.end, t: 9 }); for (const id of this.soulM.keys()) if (!s.souls.has(id)) this.soulM.delete(id); this.souls = [...this.soulM.values()].filter(q => q.u);
    if (whole) this.arrive(s);
  }
  make(id, r, k) {
    const kind = W_KIND[r.kind], hid = this.dec.word(r.hid), hero = kind === 'hero', team = this.ft(r.team), D = hid ? HEROES[hid] : undefined, u = this.keep(() => super.unit({ kind, hid, D, team, slot: r.slot, owner: r.owner ? this.by.get(r.owner) : undefined, mt: this.dec.word(r.mt), big: !!r.big, tier: r.tier, decoy: r.decoy || undefined, r: r.r / 100, x: this.fx(r.x / 100), z: this.fz(r.z / 100), id, boons: [], offers: [], hx: 0, hz: 0, res: 100, cds: [0, 0, 0, 0], dodgeCd: 0, cdB: 0, asB: 0, siege: 1, ls: 0, burn: 0, spdB: 1, ...(hero ? { cmd: { mx: 0, mz: 0, ax: 0, az: -1, ad: 6, atk: false, cast: -1, dodge: false }, ai: { t: 0, mode: 'push' }, xp: 0, fed: 0, stoneT: 1e9, actT: -9, dmgDone: 0, dmgMul: 1, stats: { heal: 0, shield: 0, guard: 0, hold: 0 }, aided: {} } : {}) }));
    if (kind === 'boss') { const B = this.M.boss; Object.assign(u, { boss: this.M.id, name: B.name, hx: B.at[0], hz: B.at[1], agT: -9 }); } if (kind === 'tower' || kind === 'core') { u.heat = 0; u.at = this.lanePos(u); } u.vx = u.vz = u.ex = u.ez = 0; this.by.set(id, u); this.dirty = true; if (id === this.meId) { this.player = u; u.isPlayer = u.you = true; } this.dress(u, r, null, k); u.tag = this.tags[id] && id !== this.meId ? this.tags[id] : undefined; if (u.act && u.act.t > .4 && kind !== 'boss') u.act = null; return u;
  }
  keep(f) { const L = this.units; this.units = []; const u = f(); this.units = L; return u; }
  /* one unit from its record. My own hero takes only what the full record (restore) does not hold */
  dress(u, r, q, k) {
    u.veil = !!r.veil; u.k = r.kn; u.d = r.dn; u.as = r.an; if (u === this.player && q) return; const t = k / 60; if (q && r.hp < q.hp) { u.dmgT = t; if (u.kind === 'boss') u.agT = t; }
    u.dir = this.fd(r.dir / 256 * TAU); u.moving = r.mv / 10; if (u.kind === 'boss') u.mv = u.moving; u.hp = r.hp; u.max = r.max; u.sh = r.sh; u.ride = r.ride / 20; u.scale = r.scale / 40; u.lvl = r.lvl; u.team = this.ft(r.team); u.life = r.life; u.sleep = !!r.sleep; u.respawn = r.resp / 2; if (u.kind === 'hero') u.r = .6 * Math.min(1.75, u.scale);
    if (r.dead && !u.dead) u.deadT = t; u.dead = !!r.dead; if (!r.actN) u.act = null; else if (!u.act || !q || q.actT !== r.actT || q.actN !== r.actN) u.act = { n: this.dec.word(r.actN), t: 0, d: r.actD / 100, k0: r.actT }; if (!r.dash) u.dash = null; else if (!u.dash || !q || q.dashT !== r.dashT) u.dash = wDashOff(r.dash, { k0: r.dashT, dur: r.dashD / 100, h: r.dashH / 10, t: 0 });
    if (!q || q.st !== r.st) W_ST.forEach((n, i) => { u.st[n] = Math.floor(r.st / 2 ** i) % 2; });
  }
  glide(dt) {
    const A = this.A, B = this.q[0], rt = this.rt, span = B ? B.k - A.k : 1, f = B ? clamp((rt - A.k) / span, 0, 1) : 0, past = B ? 0 : clamp(rt - A.k, 0, 7), ease = Math.exp(-10 * dt);
    const at = (u, a, b) => { let x = a.x, z = a.z, y = a.y; if (b) { const dx = b.x - x, dz = b.z - z, far = dx * dx + dz * dz > 360 * 360; if (far) { if (f > .5) { x = b.x; z = b.z; } u.vx = u.vz = 0; } else { x += dx * f; z += dz * f; u.vx = dx / span; u.vz = dz / span; } y += (b.y - y) * f; } else if (past) { x += (u.vx || 0) * past; z += (u.vz || 0) * past; } return [this.fx(x / 100), this.fz(z / 100), y / 50]; };
    for (const u of this.units) {
      const a = A.units.get(u.id), b = B && B.units.get(u.id); if (!a) continue; if (u.act && u.act.k0 != null) { u.act.t = Math.max(0, (rt - u.act.k0) / 60); if (u.act.t > u.act.d + .1) u.act = null; } if (u.dash && u.dash.k0 != null) u.dash.t = clamp((rt - u.dash.k0) / 60, 0, u.dash.dur); if (u === this.player) continue;
      const [x, z, y] = at(u, a, b); if (this.starved && !past) { u.ex = u.x - x; u.ez = u.z - z; if (hyp(u.ex, u.ez) > 3) u.ex = u.ez = 0; } else { u.ex *= ease; u.ez *= ease; } u.x = x + u.ex; u.z = z + u.ez; u.y = y; if (u.cmd) { const l = hyp(u.vx, u.vz), go = l > 1 && !u.dash; u.cmd.mx = go ? this.fx(u.vx / l) : 0; u.cmd.mz = go ? this.fz(u.vz / l) : 0; }
    }
    this.starved = past; for (const p of this.projM.values()) { const a = A.projs.get(p.id); if (!a) continue; const b = B && B.projs.get(p.id); [p.x, p.z, p.y] = at(p, a, b); p.dir = this.fd((b && f > .5 ? b : a).dir / 256 * TAU); } for (const z of this.zoneM.values()) { z.t = Math.max(0, (rt - z.t0) / 60); if (z.follow) { z.x = z.follow.x; z.z = z.follow.z; } } for (const s of this.souls) s.t = wLeft(s.end, rt); for (const g of this.kegs) g.fuse = g.up ? wLeft(g.end, rt) : 0;
  }

  /* ---------- events, looked up and turned round ---------- */
  find(r) { if (r.k === 'units') return this.by.get(r.id) || this.gone.get(r.id); if (r.k === 'warn') return this.warnM.get(r.id); if (r.k === 'souls') return Object.assign(this.soulM.get(r.id) || { id: r.id, x: this.fx(r.x), z: this.fz(r.z) }, { u: this.by.get(r.u) }); return this[r.k][this.idx[r.k][r.id]]; }
  open(e) {
    const o = {}; for (const k in e) { let v = e[k]; if (v instanceof WRef) { v = this.find(v); if (!v) return null; } else if (v && typeof v === 'object') v = this.open(v); else if (typeof v === 'number') { if (k === 'd' || k === 'dir') v = this.fd(v); else if (k === 'team' || (k === 'from' || k === 'by') && /^shrine/.test(e.type)) v = this.ft(v); else if (/^[skt]?x\d?$/.test(k)) v = this.fx(v); else if (/^[skt]?z\d?$/.test(k)) v = this.fz(v); } o[k] = v; } return o;
  }
  tell(k, raw) {
    const e = this.open(raw); if (!e) return; const own = this.isMe(raw.u); if (own || e.u == null && e.type === 'fx') { const key = this.keyOf(e), i = this.said.findIndex(s => s.k === key && (own || hyp(e.x - s.x, e.z - s.z) < 5)); if (i >= 0) { this.said.splice(i, 1); return; } } // already seen and heard when the key was pressed
    if (e.type === 'over') { this.over = { team: e.team, why: e.why, t: this.t }; for (const u of this.units) if (u.kind === 'core' && e.why === 'core' && u.team !== e.team) u.dead = true; } if (e.type === 'dmg') { const u = this.by.get(e.to); if (!u) return; e.x = u.x; e.z = u.z; e.k = u.kind; if (e.me && this.player) this.player.dmgT = Math.max(this.player.dmgT, k / 60); } if (e.type === 'hit' && e.to !== this.meId) { const u = this.by.get(e.to); if (u) { e.x = u.x; e.z = u.z; } }
    if (e.type === 'fx' && e.n === 'mark') e.t = Math.max(.08, e.t - (this.tm - k) / 60); if (e.type === 'respawn' && own) this.off.x = this.off.z = 0; this.out.push(e);
  }
  keyOf(e) { return [e.type, e.n ?? e.i ?? e.step ?? (e.on == null ? '' : +e.on), e.type === 'fx' ? e.k : ''].join(); }

  /* ---------- my own hero ---------- */
  get tm() { return this.seq + this.shift; }
  /* the server's word on my hero at step k, then my steps that it had not seen yet */
  reconcile() {
    const s = this.fresh, P = this.player, m = s.me; this.fresh = null; if (!P) return; this.shift = s.k - m.ack; while (this.pend.length && this.pend[0].seq <= m.ack) { const c = this.pend.shift(); if (c.seq > m.done && (c.cast >= 0 || c.dodge) && this.pend.length) { const n = this.pend[0]; if (n.cast < 0 && c.cast >= 0) { n.cast = c.cast; n.a = c.a; n.ad = c.ad; } n.dodge ||= c.dodge; n.moved = 1; } }
    const bx = this.pos.x, bz = this.pos.z, dead = P.dead; this.restore(P, m, s.k); this.mute = 1; if (!P.dead) for (const c of this.pend) this.run(P, c); this.mute = 0; const dx = bx - P.x, dz = bz - P.z, l = hyp(dx, dz); this.pos.x = P.x; this.pos.z = P.z; this.was.x -= dx; this.was.z -= dz; if (l > 6 || dead !== P.dead || !this.live) { this.off.x = this.off.z = 0; this.was.x = P.x; this.was.z = P.z; } else { this.off.x += dx; this.off.z += dz; }
    if (this.live && !P.dead && !dead && !(P.st.hide > 0) && l < 20) { this.stat.fix += l; this.stat.fixN++; this.stat.fixMax = Math.max(this.stat.fixMax, l); if (l > .5) this.stat.late++; }
    const off = [0, 1, 2].map(i => BOONS[m['off' + i] - 1]).filter(Boolean), key = m.picked + ':' + off.map(b => b.id); if (key !== this.offKey) { this.offKey = key; P.offers = off.length && !(this.chose > m.picked) ? [off] : []; this.out.push({ type: 'offer' }); }
  }
  restore(P, m, k) {
    P.x = this.fx(m.x / 1000); P.z = this.fz(m.z / 1000); P.dir = this.fd(m.dir / 1000); P.kx = this.fx(m.kx / 100); P.kz = this.fz(m.kz / 100); P.ix = this.fx(m.ix / 100); P.iz = this.fz(m.iz / 100); P.res = m.res / 2; P.hp = m.hp; P.max = m.max; P.sh = m.sh; P.shT = wLeft(m.shT, k); P.lvl = m.lvl; P.xp = m.xp; P.spd = m.spd / 1000; P.cdB = m.cdB / 100; P.asB = m.asB / 100;
    { const a = P.act; P.act = m.actN ? { n: this.dec.word(m.actN), t: (k - m.actT) / 60, d: m.actD / 100 } : null; if (a && P.act && a.n === P.act.n) P.act = Object.assign(a, P.act); } P.atkCd = wLeft(m.atkCd, k); P.combo = m.combo; P.comboT = wLeft(m.comboT, k); P.atkSlow = wLeft(m.atkSlow, k); P.dodgeCd = wLeft(m.dodgeCd, k); for (let i = 0; i < 4; i++) P.cds[i] = wLeft(m['cd' + i], k);
    P.casting = m.cast ? { i: m.cast - 1, t: wLeft(m.castT, k), d: this.fd(m.castD / 1000), ad: m.castA / 100, x: this.fx(m.castX / 100), z: this.fz(m.castZ / 100) } : null; { const h = P.dash, sx = this.fx(m.dashX / 1e4), sz = this.fz(m.dashZ / 1e4), dur = m.dashD / 1000; P.dash = m.dash ? wDashOff(m.dash, Object.assign({ hit: new Set() }, h && Math.abs(h.dur - dur) < .02 && Math.abs(h.sx - sx) + Math.abs(h.sz - sz) < .05 ? h : null, { sx, sz, dur, spd: m.dashS / 100, h: m.dashH / 100, t: (k - m.dashT) / 60 })) : null; }
    for (const n of W_ST) P.st[n] = wLeft(m['st_' + n], k); P.slowA = m.slowA / 100; P.hasteA = m.hasteA / 100; P.airD = m.airD / 100; P.y = m.y / 100; P.scale = m.scale / 100; P.r = .6 * Math.min(1.75, P.scale); P.ride = m.ride / 100; P.still = m.still / 100; P.dmgT = m.dmgT / 60; P.actT = m.actAt / 60; P.padT = wLeft(m.padT, k); P.respawn = wLeft(m.resp, k); if (m.dead && !P.dead) P.deadT = k / 60; P.dead = !!m.dead; P.dots.length = 0; if (P.dead) { P.casting = P.dash = null; P.moving = 0; }
  }
  /* one step of my hero by the real rules. Everything that touches others is switched off below */
  run(P, c) {
    const t = this.t; this.t = (c.seq + this.shift) / 60; this.n++; wireDo(P, this.turnCmd(c), NSTEP); if (!this.mute) for (let i = this.timers.length - 1; i >= 0; i--) if ((this.timers[i].t -= NSTEP) <= 0) { const f = this.timers[i].fn; this.timers.splice(i, 1); f(); } if (this.M.gim === 'pads' || this.M.gim === 'current') { const L = this.units; this.units = [P]; this.gimmick(NSTEP); this.units = L; }
    this.tick(P, NSTEP); this.bump(P); this.wall(P); P.cmd.cast = -1; P.cmd.dodge = false; this.t = t;
  }
  /* bodies push each other apart, as at the end of Sim.step, but only mine moves here */
  bump(a) { if (a.dash || a.st.hide > 0) return; for (const b of this.units) { if (b === a || b.dead || b.dash || b.st.hide > 0) continue; const solid = b.kind === 'tower' || b.kind === 'core', dx = b.x - a.x, dz = b.z - a.z, m = (a.r + b.r) * (solid ? 1 : .9), q = dx * dx + dz * dz; if (q >= m * m) continue; const l = Math.sqrt(q) || .01, w = solid ? 1 : (b.kind === 'boss' ? .96 : b.kind === 'hero' ? .5 : .15) * Math.min(1, NSTEP * 12); a.x -= dx / l * (m - l) * w; a.z -= dz / l * (m - l) * w; } }
  after(t, fn) { if (!this.mute) this.timers.push({ t, fn }); }
  emit(type, o) { if (this.mute || !this.said) return; const e = Object.assign({ type }, o); this.out.push(e); this.said.push({ k: this.keyOf(e), at: this.clock(), x: e.x, z: e.z }); }
  hurt() { return 0; } heal() { } shield() { } status() { } hinder() { } aid() { } xp() { } kill() { } finish() { } hit() { return 0; }
  haste(u, a, t) { if (u === this.player) super.haste(u, a, t); }
  unit(o) { return this.net ? { id: 0, cmd: {} } : super.unit(o); }
  /* my own shots and areas appear at once. They only look: what they hit is for the server to say */
  show(set, o) { if (this.mute) return o; const m = Object.assign(o, { id: 'm' + ++this.mineN, set, at: this.clock() }); this.mine.push(m); return m; }
  proj(o) { if (o.src === this.player) this.show('projs', Object.assign({ trav: 0, spd: 20, range: 12, r: .4, y: 1.2 }, o)); }
  zone(o) { const z = Object.assign({ t: 0, dur: 3, r: 3 }, o); if (!this.mute && o.src === this.player) { this.show('zones', z); this.out.push({ type: 'zone', z }); } return z; }
  fly(dt) {
    const now = this.clock(), patience = .5 + (this.tm - this.rt) / 60; for (const m of this.mine) {
      if (!m.srv && now - m.at > patience) m.dead = m.lost = true; // the server never fired it
      if (m.dead) continue; if (m.set === 'zones') { m.t += dt; if (m.follow) { m.x = m.follow.x; m.z = m.follow.z; } if (m.t >= m.dur) m.dead = true; continue; }
      if (m.home && !m.home.dead) { const w = Math.atan2(m.home.x - m.x, m.home.z - m.z); if (m.basic) m.dir = w; else m.dir += clamp(angDiff(w, m.dir), -(m.turn || 5) * dt, (m.turn || 5) * dt); const D = dist(m, m.home); m.y = lerp(m.y, 1.1, Math.min(1, m.spd * dt / Math.max(.5, D))); if (D < m.r + m.home.r) m.dead = true; } m.x += Math.sin(m.dir) * m.spd * dt; m.z += Math.cos(m.dir) * m.spd * dt; if ((m.trav += m.spd * dt) > m.range || m.cover && tallAt(m.x, m.z)) m.dead = true;
    } for (const m of this.mine) if (m.dead && m.srv) (this.past ||= new Set()).add(m.srv); this.mine = this.mine.filter(m => !m.dead || !m.srv && !m.lost); // one that is over stays on the list until the server's own copy has been matched to it
  }
  /* what the keys say now, as whole numbers */
  sample(act) {
    const P = this.player, c = P.cmd, z = (v) => clamp(Math.round((v || 0) * 100), -100, 100), m = act && !P.dead ? 1 : 0, r = this.turnCmd({ seq: this.seq, mx: m * z(c.mx), mz: m * z(c.mz), a: Math.round(Math.atan2(c.ax, c.az) / TAU * 65536) & 65535, ad: clamp(Math.round((c.ad ?? 6) * 8), 0, 255), atk: !!(m && c.atk), dodge: !!(m && c.dodge), free: !!c.free, face: !!(m && this.face), cast: m && c.cast >= 0 ? c.cast : -1, tid: m && c.tid || 0 }); c.cast = -1; c.dodge = false; return r;
  }
  /* once a frame, instead of step(). act: may the player act? Returns the events to show */
  frame(raw, act) {
    const now = this.clock(), dt = clamp(now - (this.frameAt ?? now), 0, .25), P = this.player; this.frameAt = now; if (!P || !this.A) return this.flush();
    if (this.live) {
      P.x = this.pos.x; P.z = this.pos.z; this.face = P.dir !== this.saidDir; P.dir = this.saidDir; if (this.fresh) this.reconcile(); let n = Math.floor((now - this.t0) * 60) - this.seq; if (n > 12) { this.seq += n - 12; n = 12; } this.stuck = this.pend.length > 55;
      while (n-- > 0) { this.seq++; const c = this.sample(act); if (this.stuck) continue; this.pend.push(c); this.unsent.push(c); this.was.x = P.x; this.was.z = P.z; if (!P.dead && !this.over) this.run(P, c); this.pos.x = P.x; this.pos.z = P.z; if (c.cast >= 0 || c.dodge || this.unsent.length > 1) this.ship(); }
      const f = clamp((now - this.t0) * 60 - this.seq, 0, 1), k = Math.exp(-11 * dt); this.off.x *= k; this.off.z *= k; if (P.dead) P.respawn = Math.max(0, P.respawn - dt); P.x = lerp(this.was.x, this.pos.x, f) + this.off.x; P.z = lerp(this.was.z, this.pos.z, f) + this.off.z; this.saidDir = P.dir;
      if (this.lag.length) { const goal = now * 60 - this.base - this.wait, d = goal - this.rt; if (Math.abs(d) > 45) this.rt = goal; else this.rt += dt * 60 * (1 + clamp(d * .06, -.15, .3)); } while (this.q.length && this.q[0].k <= this.rt) this.apply(this.q.shift()); if (!this.over) this.t = Math.max(0, this.rt / 60); this.said = this.said.filter(s => now - s.at < 2.5);
    } this.glide(dt); this.fly(dt); this.warn = [...this.warnM.values()].filter(w => (w.t = (w.end - this.tm) / 60) > -.25); this.projs = [...this.projM.values(), ...this.mine.filter(m => m.set === 'projs' && !m.dead)]; this.zones = [...this.zoneM.values(), ...this.mine.filter(m => m.set === 'zones' && !m.dead)];
    for (const [k, e] of this.soon.splice(0)) this.tell(k, e); this.later = this.later.filter(([k, e]) => k > this.rt + .5 || (this.tell(k, e), false)); return this.flush();
  }
  flush() { return this.out.splice(0); }
  ship() { if (this.unsent.length) this.post(wirePackCmds(this.unsent)); this.unsent = []; }
  /* the match clock starts running (or I am back in the match) */
  go() { this.live = true; const P = this.player; if (P) { this.pos.x = this.was.x = P.x; this.pos.z = this.was.z = P.z; this.saidDir = P.dir; } this.t0 = this.clock() - this.seq / 60; this.lag = []; }
  /* the line was cut and is open again: a whole new state follows */
  reopen() { this.dec = new WireUnpack(); this.pend = []; this.unsent = []; this.lag = []; this.soon = []; this.later = []; }
  setTags(t) { this.tags = t; for (const u of this.by.values()) if (u.kind === 'hero' && u !== this.player) u.tag = t[u.id]; }
  choose(i) { const P = this.player, O = P.offers[0]; if (!O || !O[i]) return; P.offers = []; this.chose = +this.offKey.split(':')[0] + 1; const o = new WireOut(8); o.u8(3); o.u8(i); o.vu(this.chose - 1); this.post(o.done()); }
  step() { }
}
if (typeof module !== "undefined") module.exports = { NetSim };
