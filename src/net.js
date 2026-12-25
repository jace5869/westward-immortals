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
    if (s.key || !this.A) { this.apply(s, 1); if (this.rt < 0 || Math.abs(this.rt - s.k) > 40) this.rt = s.k; } else this.q.push(s); this.last = s; if (this.q.length > 120) { while (this.q.length > 20) this.apply(this.q.shift()); this.later.length = this.soon.length = 0; this.out = this.out.filter(e => e.type === 'offer' || e.type === 'zone' && this.zoneM.has(e.z.id)); } /* nobody is looking: keep up without piling up */ if (s.me) { this.fresh = s; if (!this.live) this.reconcile(); }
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

/* ============================================================
   the connection, and the screens: name, room, seats
   ============================================================ */
const NETSAY = { // what to say when something goes wrong
  nocode: ['No such room', 'There is no room with that code. Check it, or ask your friend for a new link.'],
  full: ['The room is full', 'Six players are already in it.'],
  busy: ['The server is full', 'Every place is taken right now. Try again in a few minutes.'],
  often: ['Too many tries', 'Wait a minute, then try again.'],
  old: ['There is a new version', 'The game was updated. Load it again to play together.', 'reload'],
  idle: ['The room closed', 'Nobody did anything in it for fifteen minutes.'],
  empty: ['The room closed', 'Nobody was connected any more.'],
  removed: ['You were removed', 'The host took you out of the room.'],
  moved: ['Playing in another window', 'This match was opened in another window or tab.'],
  restart: ['The server is restarting', 'Wait a minute, then make a new room.'],
  error: ['The match broke off', 'Something went wrong on the server. Make a new room to play again.'],
  lost: ['The connection is gone', 'The server did not answer for a minute. Check your internet connection, then try again.'],
  gone: ['The room is gone', 'It closed while you were away. Make a new one, or ask your friend for a new link.'],
  slow: ['The connection is gone', 'The server closed the line because nothing happened. Try again.'],
  bad: ['The connection is gone', 'The server closed the line. Load the page again.'],
};
const NETNOTE = { joined: n => `${n} came in`, left: n => `${n} left`, kicked: n => `${n} was removed`, dropped: (n, h) => `${n} lost the connection. The computer plays ${h}`, back: n => `${n} is back`, took: (n, h) => `${n} takes over ${h}`, host: n => `${n} is the host now` };
const Net = {
  open: false, ws: null, code: '', key: '', you: 0, room: null, sim: null, view: '', err: null, start: null, goAt: 0, tries: 0, ms: 0, pings: new Map(), pingN: 0, heard: 0, done: false,

  /* only a page that came from a match server carries its mark; anywhere else nothing below is ever reached */
  async boot() {
    const m = document.querySelector('meta[name="wi-build"]'); if (!m || !/^http/.test(location.protocol)) return; this.build = m.content; let ok = false; for (let i = 0; i < 3 && !ok; i++) { try { const r = await fetch(location.origin + '/api/online', { cache: 'no-store' }), j = await r.json(); ok = j.game === 'westward' && j.open; if (ok && j.build && j.build !== this.build) this.old = true; } catch { } if (!ok) await new Promise(r => setTimeout(r, 4000)); } if (!ok) return;
    this.open = true; this.screens(); this.beat = setInterval(() => this.pulse(), 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden && this.away) this.retry(0); }); const code = this.linkCode(); if (!code && !this.saved()) return; const t = setInterval(() => { if (state !== 'menu' || $('load').classList.contains('ready')) return; clearInterval(t); if (this.view) return; const s = this.saved(); if (s && (!code || s.code === code)) { this.code = s.code; this.key = s.key; this.show('wait'); this.line({ t: 'join', code: s.code, key: s.key }); } else if (code) { this.code = code; this.show('ask'); } }, 200);
  },
  linkCode() { const c = (Q.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length >= 4 && c.length <= 8 ? c : ''; },
  link() { return location.origin + '/?room=' + this.code; },
  /* where I sit is kept in this window, and lent to a new window only when no other one is using it */
  saved() { try { const s = JSON.parse(sessionStorage.getItem('wi.seat')); if (s) return s; } catch { } const s = store.get('seat', null), q = s && s.key ? Date.now() - s.at : 0; return q > 5000 && q < 6e5 ? s : null; },
  save(on) { const s = on ? { code: this.code, key: this.key, at: Date.now() } : null; try { sessionStorage.setItem('wi.seat', JSON.stringify(s)); } catch { } store.set('seat', s); },

  /* ---------- the line ---------- */
  line(first) {
    this.shut(); this.done = false; this.first = first; this.away = false; const ws = this.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); ws.binaryType = 'arraybuffer'; this.heard = performance.now(); this.pings.clear(); ws.onopen = () => { if (this.ws === ws) ws.send(JSON.stringify(Object.assign({ v: WIRE_V, build: this.build, name: store.get('name', ''), hero: sel.hero }, first))); };
    ws.onmessage = (e) => { if (this.ws !== ws) return; this.heard = performance.now(); try { typeof e.data === 'string' ? this.hear(JSON.parse(e.data)) : this.bin(new Uint8Array(e.data)); } catch (x) { console.error(x); ws.close(); } }; ws.onclose = () => { if (this.ws === ws) { this.ws = null; this.lost(); } };
  },
  shut() { const ws = this.ws; this.ws = null; if (ws) { ws.onclose = ws.onmessage = ws.onopen = null; ws.close(); } },
  say(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); },
  post(b) { const w = this.ws; if (w && w.readyState === 1 && w.bufferedAmount < 16384) w.send(b); },
  bin(b) { if (b[0] === 2) { const t = this.pings.get(b[1]); if (t) { const v = performance.now() - t; this.ms = this.ms ? this.ms + (v - this.ms) * .3 : v; this.pings.clear(); this.sign(); } } else if (b[0] === 1 && this.sim) this.sim.take(b); },
  /* once a second: is the line alive, and how quick is it? */
  pulse() {
    if (this.key && !this.done && (this.room || this.sim)) this.save(true); const w = this.ws; if (w && w.readyState === 1) { const t = performance.now(), froze = t - (this.beatAt ?? t) > 2500; this.beatAt = t; if (froze) { this.heard = t; this.pings.clear(); } /* the page itself stood still, loading perhaps: that says nothing about the line */ if (t - this.heard > 7000 && !document.hidden) { this.shut(); return this.lost(); } if (this.pings.size && t - Math.min(...this.pings.values()) > 1500) this.sign(1); this.pingN = this.pingN + 1 & 255; this.pings.set(this.pingN, t); w.send(new Uint8Array([2, this.pingN])); }
  },
  /* the line broke without a word: try again for a minute, sooner at first */
  lost() {
    if (this.done) return; if (!this.key) { return this.fail('lost'); } if (!this.away) { this.away = true; this.tries = 0; this.since = performance.now(); } if (performance.now() - this.since > 60000 && !document.hidden) return this.fail('lost'); this.bar('Connection lost. Trying again\u2026'); this.sign(2); if (state === 'menu') this.draw(); this.retry([300, 1000, 2000, 3000][Math.min(3, this.tries++)]);
  },
  retry(ms) { clearTimeout(this.again); this.again = setTimeout(() => { if (this.done || this.ws || !this.key) return; const { tries, since } = this; this.line({ t: 'join', code: this.code, key: this.key }); this.away = true; this.tries = tries; this.since = since; }, ms); },
  fail(c) { this.done = true; this.shut(); clearTimeout(this.again); this.away = false; this.save(false); this.key = ''; this.room = null; this.bar(''); const was = this.sim; this.sim = null; this.err = NETSAY[c] ? c : 'lost'; this.menu(was); this.show('err'); },

  /* ---------- what the server says ---------- */
  hear(m) {
    switch (m.t) {
      case 'in': { const back = this.away; this.code = m.code; this.key = m.key; this.you = m.you; this.away = false; this.save(true); this.bar(''); this.sign(); history.replaceState(null, '', location.pathname + '?room=' + m.code); if (back && state === 'play' && this.sim) feed('Connected again', 1); if (state === 'menu') this.show('room'); break; }
      case 'room': { const mine = m.seats.find(s => s.p === this.you); this.room = m; if (mine && state === 'menu' && this.view === 'room' && mine.h !== sel.hero && m.phase === 'lobby') pick(mine.h); if (this.sim) this.sim.setTags(this.tags()); if (m.phase === 'lobby' && this.sim && !this.sim.over && state === 'play') { this.menu(this.sim); this.sim = null; this.show('room'); } if (state === 'menu') this.draw(); break; }
      case 'start': this.begin(m); break;
      case 'go': this.goAt = performance.now() + m.in * 1000; this.bar(''); if (m.in > 4) startIntro(); else { grab(); coachStart(); say(m.in ? 'Get ready' : 'Battle!'); } clearTimeout(this.goT); this.goT = setTimeout(() => { if (this.sim && !this.sim.live) this.sim.go(); }, m.in * 1000); break;
      case 'score': if (this.sim) for (const r of m.rows) { const u = this.sim.by.get(r.u); if (u) { u.dmgDone = r.dmg; u.stats = { heal: r.help, shield: 0, guard: 0, hold: 0 }; u.k = r.k; u.d = r.d; u.as = r.a; } } break;
      case 'note': { const h = m.h ? HEROES[m.h].name : ''; if (m.p === this.you || !NETNOTE[m.k]) break; const s = NETNOTE[m.k](m.n, h); if (state === 'play') feed(s, m.k === 'joined' || m.k === 'back' || m.k === 'took' ? 1 : 0); else { this.last = s; if (m.k === 'joined') Snd.play('level', .5); this.draw(); } break; }
      case 'no': this.last = m.c === 'taken' ? 'A friend on your side already has that hero' : NETSAY[m.c] ? NETSAY[m.c][1] : ''; this.draw(); break;
      case 'left': this.done = true; this.shut(); break;
      case 'bye': this.fail(this.away && m.c === 'nocode' ? 'gone' : m.c); break;
    }
  },
  tags() { const T = {}; if (this.start && this.room) this.room.seats.forEach((s, i) => { if (s.p) T[this.start.units[i]] = s.n; }); return T; },
  /* a match begins, or I come back into one. The whole state follows this message, then the page loads what it needs */
  begin(m) {
    const same = this.sim && this.start && this.start.n === m.n && this.start.me === m.me && this.start.code === this.code && !this.sim.over; m.code = this.code; this.start = m; if (same && state === 'play') { this.sim.reopen(); this.say({ t: 'loaded' }); return; }
    const S = this.sim = new NetSim({ map: m.map, diff: m.diff, me: m.me, hero: m.hero, side: m.side, tags: this.tags(), send: b => this.post(b) }); this.goAt = 0; const run = async () => { for (let i = 0; i < 200 && (state === 'busy' || !S.player); i++) await new Promise(r => setTimeout(r, 50)); if (this.sim !== S || !S.player) return; this.close(); await startMatch(S); }; run();
  },
  /* called by startMatch when everything is loaded */
  ready() { if (this.sim !== sim) return; intro = null; this.bar('Waiting for the others\u2026'); this.sign(); this.say({ t: 'loaded' }); },

  /* ---------- leaving and staying ---------- */
  menu(was) { if (was && sim === was || state === 'end' && sim && sim.net) { toMenu(); loadMap(sel.map); } },
  /* from the score table to the room */
  back() { const s = this.sim; this.sim = null; if (this.done && !this.room) return this.quit(); this.menu(s || sim); this.show('room'); },
  quit() { const s = this.sim; this.done = true; this.say({ t: 'leave' }); this.save(false); clearTimeout(this.again); clearTimeout(this.goT); const ws = this.ws; this.ws = null; if (ws) { ws.onclose = ws.onmessage = null; setTimeout(() => ws.close(), 300); } this.sim = this.room = null; this.key = this.code = ''; this.away = false; this.bar(''); history.replaceState(null, '', location.pathname); if (s || sim && sim.net) this.menu(s || sim); this.close(); },

  /* ---------- pictures ---------- */
  screens() {
    const css = document.createElement('style'); css.textContent = `
#friends{min-height:48px;border-radius:14px;font-weight:800;font-size:17px;color:#ffe9c4}
#net{position:fixed;z-index:15;right:max(16px,2vw);top:16px;bottom:16px;width:min(460px,calc(100% - 32px));border-radius:18px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;padding:14px 16px;gap:10px;animation:sh .18s ease-out}
#net h2{font:400 28px/1.1 var(--disp);margin:0;display:flex;justify-content:space-between;align-items:center;gap:10px}#net h2 small{font:800 22px/1 var(--ui);letter-spacing:.14em;color:var(--gold);-webkit-user-select:text;user-select:text}
#net .in{overflow:auto;touch-action:pan-y;display:grid;gap:12px;align-content:start}#net h3{font:800 15px/1 var(--ui);color:var(--gold);margin:2px 0 7px}#net p{margin:0;color:#ffe0b0;font-size:16px;line-height:1.3}
#net input,#net select{width:100%;min-height:48px;border-radius:12px;border:1.5px solid var(--gold2);background:#1c0506;color:var(--ink);font:700 18px var(--ui);padding:0 14px;-webkit-user-select:text;user-select:text;touch-action:auto}#net input:focus-visible,#net select:focus-visible{outline:3px solid #fff;outline-offset:1px}#net select{font-size:16px;touch-action:auto}
.nbt{min-height:48px;border-radius:12px;font-weight:800;font-size:17px;border:1.5px solid var(--gold2);background:#0004;padding:0 14px}.nbt.main{color:#3a0d0c;background:linear-gradient(#ffe49a,#ff9f2e)}.nbt:disabled{opacity:.5}.nrow{display:flex;gap:8px}.nrow>*{flex:1 1 0}.nrow>.main{flex-grow:1.5}
.nsides{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}#net .nsides h3{margin:0;text-align:center}
.nseat{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr);gap:9px;align-items:center;width:100%;min-height:58px;padding:4px 7px 4px 4px;border-radius:12px;text-align:left;border:1.5px solid #ffcf6b40;background:#0004;font-size:14px;line-height:1.15;color:#ffe0b0}.nseat b{display:block;font-size:16px;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nseat.me{border-color:var(--gold);background:#ffcf6b1f}.nseat.cpu b{color:#d9b98e;font-weight:700}.nseat.cpu{border-style:dashed}.nseat i{font-style:normal;font-weight:800;color:#8dff9a}.nseat i.off{color:#ff9d90}
.nface{width:40px;height:50px;border-radius:8px;overflow:hidden;display:grid;place-items:center;font:400 22px/1 var(--disp);color:#3a0d0c;background:linear-gradient(#7fb0b8,#e2a66d)}.nface img{width:100%;height:100%;object-fit:cover}
.nx{position:absolute;right:0;top:0;width:44px;height:44px;margin:-5px;display:grid;place-items:start end;padding:8px;font:800 17px/1 var(--ui);color:#ff9d90;border-radius:12px}
.nhero{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px}.nhero button{padding:0;border-radius:8px;border:2px solid #2b0709;overflow:hidden;min-height:44px}.nhero .nface{width:100%;height:auto;aspect-ratio:4/5;border-radius:5px}.nhero button[aria-pressed=true]{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold)}.nhero button:disabled{opacity:.28}
#nlast{min-height:1.3em;font-weight:700}
#nbar{position:absolute;top:31%;left:50%;transform:translateX(-50%);white-space:nowrap;border-radius:99px;padding:9px 18px;font:700 16px/1.1 var(--ui);color:#ffe9c4}
#nsig{display:flex;align-items:center;gap:7px;height:44px;border-radius:99px;padding:0 13px;font:700 13.5px/1 var(--ui);font-variant-numeric:tabular-nums;color:#ffe9c4}#nsig span{display:flex;align-items:end;gap:2px;height:14px}#nsig span i{width:4px;border-radius:1px;background:#fff3}#nsig span i:nth-child(1){height:5px}#nsig span i:nth-child(2){height:9px}#nsig span i:nth-child(3){height:14px}#nsig[data-q="3"] i{background:#35d6c4}#nsig[data-q="2"] i:nth-child(-n+2){background:#ffcf6b}#nsig[data-q="1"] i:nth-child(1){background:#ff4a3d}#nsig[data-q="1"],#nsig[data-q="0"]{color:#ff9d90}
@media(max-width:860px) and (orientation:portrait){#friends{grid-column:1/-1}#net{left:0;right:0;top:auto;bottom:0;width:auto;max-height:min(80%,740px);border-radius:20px 20px 0 0;padding-bottom:max(14px,env(safe-area-inset-bottom))}.touch #nsig{height:34px;padding:0 8px}.touch #nsig em{display:none}.touch #tr{align-items:center;gap:5px}}
@media(max-height:520px) and (orientation:landscape){#friends{grid-column:1/-1;min-height:44px}#net{top:8px;bottom:8px;padding:10px 14px;gap:8px;width:min(560px,calc(100% - 32px))}#net h2{font-size:22px}.nseat{min-height:50px}.nbt{min-height:44px}}`; document.head.append(css);
    const b = document.createElement('button'); b.id = 'friends'; b.className = 'plate'; b.textContent = 'Play with friends'; b.onclick = () => { Snd.start(); Snd.play('ui'); this.show(this.room ? 'room' : 'ask'); }; $('go').append(b);
    const n = document.createElement('section'); n.id = 'net'; n.className = 'plate'; n.hidden = true; n.setAttribute('role', 'dialog'); n.setAttribute('aria-labelledby', 'nth'); n.innerHTML = '<h2 id="nth"></h2><div class="in" id="nin"></div><div class="nrow" id="nbtn"></div>'; $('menu').append(n); n.addEventListener('click', e => { const t = e.target.closest('[data-n]'); if (t && !t.disabled && t.tagName !== 'SELECT') this.press(t.dataset.n, t.dataset.v); }); n.addEventListener('change', e => { if (e.target.dataset.n === 'map') this.press('map', e.target.value); }); n.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); this.press(e.target.id === 'ncode' || this.linkCode() && !this.room && this.code ? 'join' : 'make'); } });
    const w = document.createElement('div'); w.id = 'nbar'; w.className = 'plate'; w.hidden = true; w.setAttribute('role', 'status'); $('game').append(w); const s = document.createElement('div'); s.id = 'nsig'; s.className = 'plate'; s.hidden = true; s.innerHTML = '<span><i></i><i></i><i></i></span><em style="font-style:normal"></em>'; $('tr').prepend(s); C0.addEventListener('pointerdown', () => { if (this.view) $('menu').classList.add('open'); });
  },
  show(v) { this.view = v; if (v !== 'room') this.last = ''; $('sheet').hidden = true; $('net').hidden = false; $('menu').classList.add('open'); this.draw(true); },
  close() { this.view = ''; if ($('net')) $('net').hidden = true; $('menu').classList.remove('open'); },
  bar(t) { const b = $('nbar'); if (b) { b.textContent = t; b.hidden = !t; } },
  /* three little bars. worse: 1 = no answer for a while, 2 = no line at all */
  sign(worse) { const s = $('nsig'); if (!s) return; s.hidden = !(sim && sim.net || this.sim); const q = worse === 2 ? 0 : worse || this.ms > 250 ? 1 : this.ms > 120 ? 2 : 3, t = worse === 2 ? 'offline' : Math.round(this.ms) + ' ms'; s.dataset.q = q; s.lastChild.textContent = t; s.setAttribute('aria-label', `Connection: ${['none', 'poor', 'fair', 'good'][q]}, ${t}`); },
  face(h) { const c = document.querySelector(`#picks [data-h=${h}] canvas`); this.faces ||= {}; if (c && !this.faces[h]) try { this.faces[h] = c.toDataURL('image/jpeg', .85); } catch { } return `<span class="nface">${this.faces[h] ? `<img alt="" src="${this.faces[h]}">` : HEROES[h].name[0]}</span>`; },
  draw(fresh) {
    if (this.last !== this.lastWas) { this.lastWas = this.last; clearTimeout(this.lastT); if (this.last && !/^Copy/.test(this.last)) this.lastT = setTimeout(() => { this.last = ''; this.draw(); }, 6000); } const N = $('net'); if (!N || N.hidden || !this.view) return; const R = this.room, f = !fresh && document.activeElement && N.contains(document.activeElement) ? document.activeElement : null, at = f && [f.dataset.n, f.dataset.v], put = (t, body, btn) => { $('nth').innerHTML = t; const y = $('nin').scrollTop; $('nin').innerHTML = body; $('nin').scrollTop = fresh ? 0 : y; $('nbtn').innerHTML = btn; }, bt = (n, t, c = '', o = '') => `<button class="nbt ${c}" data-n="${n}" ${o}>${t}</button>`, last = `<p id="nlast" role="status">${escHtml(this.last || '')}</p>`;
    if (this.view === 'ask') { if (!fresh) return; const c = this.linkCode() && this.code; put('Play with friends', `<div><h3><label for="nname">Your name</label></h3><input id="nname" maxlength="16" autocomplete="nickname" spellcheck="false" value="${escHtml(store.get('name', ''))}" placeholder="What your friends call you"></div>${c ? `<p>You are invited to room <b>${escHtml(c)}</b>.</p>` : `<p>Make a room and send the link to up to five friends. The computer plays any hero that nobody takes.</p><div><h3><label for="ncode">Or enter a friend\u2019s code</label></h3><div class="nrow"><input id="ncode" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Room code" value="">${bt('join', 'Join')}</div></div>`}${last}`, bt('close', 'Back') + (c ? bt('join', 'Join the room', 'main') : bt('make', 'Make a room', 'main'))); if (!inp.touch) $('nname').focus(); return; }
    if (this.view === 'err') { const [t, d, a] = NETSAY[this.err]; return put(t, `<p>${d}</p>`, a === 'reload' ? bt('close', 'Back') + bt('reload', 'Load it again', 'main') : bt('close', 'Back') + bt('ask', 'Try again', 'main')); }
    if (this.view === 'wait' || !R) return put('Play with friends', `<p>${this.away ? 'Connection lost. Trying again\u2026' : 'Connecting\u2026'}</p>`, bt('quit', 'Cancel'));
    const me = R.seats.findIndex(s => s.p === this.you), host = R.host === this.you, lobby = R.phase === 'lobby', side = i => i < 3 ? 0 : 1, M = MAPS.find(m => m.id === R.map), D = ['Easy', 'Normal', 'Hard'], humans = R.seats.filter(s => s.p), wait = humans.filter(s => s.p !== this.you && !s.r && s.on), taken = h => R.seats.some((s, i) => s.p && s.p !== this.you && me >= 0 && side(i) === side(me) && s.h === h);
    const seat = (s, i) => { const n = HEROES[s.h].name; if (!s.p) return `<button class="nseat cpu" data-n="seat" data-v="${i}" ${lobby || me < 0 ? '' : 'disabled'} aria-label="${lobby ? `Sit here. Now the computer, ${n}` : `Take over ${n}`}">${this.face(s.h)}<span><b>Computer</b>${n}</span></button>`; const mine = s.p === this.you; return `<div class="nseat ${mine ? 'me' : ''}">${this.face(s.h)}<span><b>${escHtml(s.n)}</b>${n}<br><i ${s.on ? '' : 'class="off"'}>${!s.on ? 'Away' : s.p === R.host ? 'Host' : s.r ? '\u2713 Ready' : lobby ? '&nbsp;' : 'Playing'}</i></span>${host && !mine ? `<button class="nx" data-n="kick" data-v="${s.p}" aria-label="Remove ${escHtml(s.n)}">\u2715</button>` : ''}</div>`; };
    const cols = [0, 1].map(t => R.seats.slice(t * 3, t * 3 + 3).map((s, k) => seat(s, t * 3 + k))); let list = ''; for (let k = 0; k < 3; k++) list += cols[0][k] + cols[1][k];
    const set = host && lobby ? `<div><h3>Arena</h3><select data-n="map" aria-label="Arena">${MAPS.map(m => `<option value="${m.id}" ${m.id === R.map ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}<option value="random" ${R.map === 'random' ? 'selected' : ''}>Surprise us</option></select></div><div><h3>Computer players</h3><div class="seg">${D.map((d, i) => `<button data-n="diff" data-v="${i}" aria-pressed="${i === R.diff}">${d}</button>`).join('')}</div></div>` : `<p><b>${M ? escHtml(M.name) : 'A surprise arena'}</b>, computer players: ${D[R.diff]}. ${lobby ? 'The host chooses.' : ''}</p>`;
    put(`<span>Your room</span><small aria-label="Room code">${escHtml(R.code)}</small>`, `<div class="nrow">${bt('share', navigator.share && inp.touch ? 'Send the link' : this.copied ? 'Copied' : 'Copy the link', humans.length < 2 ? 'main' : '')}</div>${this.away ? '<p>Connection lost. Trying again\u2026</p>' : ''}${lobby ? '' : `<p>${me < 0 ? 'A match is being played. Tap one of the computer\u2019s heroes to take over, or wait for the next match.' : R.phase === 'over' ? 'The match has just ended. One moment\u2026' : 'The match is starting\u2026'}</p>`}<div class="nsides"><h3>East side</h3><h3>West side</h3>${list}</div>${last}${lobby ? `<div><h3>Your hero</h3><div class="nhero">${HERO_IDS.map(h => `<button data-n="hero" data-v="${h}" aria-label="${HEROES[h].name}" title="${HEROES[h].name}" aria-pressed="${me >= 0 && R.seats[me].h === h}" ${taken(h) ? 'disabled' : ''}>${this.face(h)}</button>`).join('')}</div></div>` : ''}${set}`,
      bt('quit', 'Leave') + (!lobby ? '' : host ? bt('start', wait.length ? 'Start anyway' : 'Start', 'main') : bt('ready', me >= 0 && R.seats[me].r ? 'Not ready' : 'Ready', me >= 0 && R.seats[me].r ? '' : 'main')));
    if (at && at[0]) { const q = [...N.querySelectorAll('[data-n]')].find(e => e.dataset.n === at[0] && e.dataset.v === at[1]); q && q.focus({ preventScroll: true }); }
  },
  press(n, v) {
    Snd.start(); Snd.play('ui'); const R = this.room, me = R && R.seats.find(s => s.p === this.you); switch (n) {
      case 'make': case 'join': { if (this.old) return this.fail('old'); const name = $('nname').value.trim().slice(0, 16), typed = $('ncode') && $('ncode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''), code = n === 'join' ? typed || this.linkCode() : ''; store.set('name', name); if (n === 'join' && !code) { $('ncode') && $('ncode').focus(); return; } this.key = ''; this.code = code; this.show('wait'); this.line(n === 'make' ? { t: 'make' } : { t: 'join', code }); break; }
      case 'close': if (this.err === 'gone' || this.err) history.replaceState(null, '', location.pathname); this.err = null; this.code = ''; this.close(); break; case 'ask': this.err = null; this.show('ask'); break; case 'reload': location.reload(); break; case 'quit': this.quit(); break;
      case 'share': { const url = this.link(); if (navigator.share && inp.touch) { navigator.share({ title: 'Westward Immortals', text: 'Play a match with me. Room ' + this.code, url }).catch(() => { }); break; } const ok = () => { this.copied = true; this.draw(); setTimeout(() => { this.copied = false; this.draw(); }, 2500); }, no = () => { this.last = 'Copy this link: ' + url; this.draw(); $('nlast').style.cssText = 'user-select:text;-webkit-user-select:text;overflow-wrap:anywhere'; }; navigator.clipboard ? navigator.clipboard.writeText(url).then(ok, no) : no(); break; }
      case 'seat': this.say({ t: 'seat', i: +v }); break; case 'hero': if (sel.hero !== v) pick(v); this.last = ''; this.say({ t: 'hero', h: v }); break; case 'ready': this.say({ t: 'ready', on: !(me && me.r) }); break; case 'map': this.say({ t: 'map', id: v }); break; case 'diff': this.say({ t: 'diff', v: +v }); break; case 'start': this.say({ t: 'start' }); break; case 'kick': this.say({ t: 'kick', p: +v }); break;
    }
  },
};
if (typeof document !== 'undefined') Net.boot();
if (typeof module !== "undefined") module.exports = { NetSim };
