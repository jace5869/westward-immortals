/* ============================================================
   WIRE — how an online match is packed into small binary messages.
   The match server packs with WirePack, the page unpacks with WireUnpack. No graphics, no sockets.

   The state is read by field name from the running Sim (MAPS.md, SUPPORT.md). A field that Sim gains
   and the page should see is added to one table below; both sides follow. Events need nothing: any event
   made of numbers, words and things that are in the match travels as it is.
   Everything is a whole number (centimetres, 1/60 s steps), and only what changed is sent.
   ============================================================ */
if (typeof module !== "undefined") Object.assign(globalThis, require('./sim.js'));
const WIRE_V = 1, WIRE_HZ = 60, WIRE_EVERY = 3; // version; rule steps a second; steps between two updates (20 a second)

class WireOut {
  constructor(n = 1024) { this.b = new Uint8Array(n); this.n = 0; }
  need(k) { if (this.n + k > this.b.length) { const b = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); b.set(this.b); this.b = b; } }
  u8(v) { this.need(1); this.b[this.n++] = v; }
  vu(v) { this.need(8); while (v > 127) { this.b[this.n++] = v % 128 | 128; v = Math.floor(v / 128); } this.b[this.n++] = v; } // 7 bits a byte, small numbers short
  vi(v) { this.vu(v < 0 ? -v * 2 - 1 : v * 2); }
  str(s) { const a = new TextEncoder().encode(s); this.vu(a.length); this.bytes(a); }
  bytes(a) { this.need(a.length); this.b.set(a, this.n); this.n += a.length; }
  done() { return this.b.slice(0, this.n); }
}
class WireIn {
  constructor(b) { this.b = b; this.n = 0; }
  get left() { return this.b.length - this.n; }
  u8() { if (this.n >= this.b.length) throw new RangeError('short message'); return this.b[this.n++]; }
  vu() { let v = 0, m = 1; for (let i = 0; i < 7; i++) { const c = this.u8(); v += (c & 127) * m; if (c < 128) return v; m *= 128; } throw new RangeError('long number'); }
  vi() { const v = this.vu(); return v % 2 ? -(v + 1) / 2 : v / 2; }
  str() { const n = this.vu(); if (n > this.left) throw new RangeError('short message'); const s = new TextDecoder().decode(this.b.subarray(this.n, this.n + n)); this.n += n; return s; }
}

/* ---------- small helpers ---------- */
const W_KIND = ['hero', 'minion', 'pet', 'tower', 'core', 'boss'], W_DASH = ['soft', 'dodge', 'ghost', 'water', 'leaf', 'cloud', 'dust', 'fire'], W_ST = Object.keys(newSt());
const wcm = v => Math.round((v || 0) * 100), wEnd = (t, k) => t > 0 ? k + Math.max(1, Math.round(t * 60)) : 0, wLeft = (e, k) => e > k ? (e - k) / 60 : 0; // a timer travels as the step at which it ends, so it is sent once
const wBits = u => W_ST.reduce((m, n, i) => u.st[n] > 0 ? m + 2 ** i : m, 0), wDash = h => h ? 1 + W_DASH.reduce((m, n, i) => h[n] ? m + 2 ** (i + 1) : m, 0) : 0;
const wDashOff = (f, h) => { W_DASH.forEach((n, i) => { h[n] = f >> (i + 1) & 1; }); return h; };

/* ---------- the tables: [name, how to read it]. c = { k: step number, str: word to number }, q = what was sent last, by name ---------- */
const W_UNIT = [
  ['x', u => wcm(u.x)], ['z', u => wcm(u.z)], ['dir', u => Math.round(u.dir / TAU * 256) & 255], ['mv', u => Math.round((u.moving || u.mv || 0) * 10)], ['hp', u => Math.ceil(u.hp)], ['actT', (u, c, q) => u.act ? c.k - Math.round(u.act.t * 60) : q.actT], ['actN', (u, c) => u.act ? c.str(u.act.n) : 0],
  ['actD', (u, c, q) => u.act ? wcm(u.act.d) : q.actD], ['y', u => Math.round(u.y * 50)], ['st', wBits], ['sh', u => Math.ceil(u.sh || 0)], ['ride', u => Math.round((u.ride || 0) * 20)], ['scale', u => Math.round((u.scale || 1) * 40)], ['dead', u => +!!u.dead],
  ['dash', u => wDash(u.dash)], ['dashT', (u, c, q) => u.dash ? c.k - Math.round(u.dash.t * 60) : q.dashT], ['dashD', (u, c, q) => u.dash ? wcm(u.dash.dur) : q.dashD], ['dashH', (u, c, q) => u.dash ? Math.round((u.dash.h || 0) * 10) : q.dashH], ['veil', u => +!!u.veil], ['resp', u => u.dead && u.kind === 'hero' ? Math.max(0, Math.ceil(u.respawn * 2)) : 0], ['lvl', u => u.lvl || 0],
  ['max', u => Math.round(u.max)], ['team', u => u.team], ['kn', u => u.k || 0], ['dn', u => u.d || 0], ['an', u => u.kind === 'hero' ? u.as : 0], ['life', u => u.kind === 'boss' && u.team < 2 ? Math.max(0, Math.ceil(u.life || 0)) : 0], ['sleep', u => +!!u.sleep],
  ['kind', u => W_KIND.indexOf(u.kind)], ['hid', (u, c) => u.hid ? c.str(u.hid) : 0], ['slot', u => u.slot || 0], ['mt', (u, c) => u.mt ? c.str(u.mt) : 0], ['big', u => +!!u.big], ['tier', u => u.tier || 0], ['owner', u => u.owner ? u.owner.id : 0], ['decoy', u => +!!u.decoy], ['r', u => u.kind === 'hero' ? 60 : wcm(u.r)],
];
const W_PROJ = [['x', p => wcm(p.x)], ['z', p => wcm(p.z)], ['y', p => Math.round(p.y * 50)], ['dir', p => Math.round(p.dir / TAU * 256) & 255], ['look', (p, c) => c.str(p.look || '')], ['team', p => p.team], ['r', p => wcm(p.r)], ['src', p => p.src ? p.src.id : 0], ['hidden', p => +!!p.hidden]];
const W_ZONE = [['x', z => z.follow ? 0 : wcm(z.x)], ['z', z => z.follow ? 0 : wcm(z.z)], ['look', (z, c) => c.str(z.look || '')], ['team', z => z.team], ['r', z => wcm(z.r)], ['dur', z => Math.round(z.dur * 60)], ['t0', (z, c, q) => q.t0 || c.k - Math.round(z.t * 60)], ['src', z => z.src ? z.src.id : 0], ['follow', z => z.follow ? z.follow.id : 0]];
const W_WARN = [['x', w => wcm(w.x)], ['z', w => wcm(w.z)], ['d', w => Math.round((w.d || 0) * 1000)], ['r', w => wcm(w.r)], ['r0', w => wcm(w.r0)], ['half', w => Math.round((w.half || 0) * 1000)], ['len', w => wcm(w.len)], ['w', w => wcm(w.w)], ['end', (w, c, q) => q.end || c.k + Math.round(w.t * 60)], ['dur', w => wcm(w.dur)], ['team', w => w.team ?? 2], ['look', (w, c) => c.str(w.look || '')], ['n', (w, c) => c.str(w.n || '')], ['shape', (w, c) => c.str(w.shape)]];
const W_SOUL = [['x', s => wcm(s.x)], ['z', s => wcm(s.z)], ['u', s => s.u.id], ['end', (s, c, q) => q.end || c.k + Math.round(s.t * 60)]];
const W_SETS = [['units', W_UNIT], ['projs', W_PROJ], ['zones', W_ZONE], ['warn', W_WARN], ['souls', W_SOUL]];
/* one player's own hero, in full, so that the page can carry on from it (see NetSim.restore). Seconds left are ends, as above */
const wT = (n, f) => [n, (u, c) => wEnd(f(u), c.k)];
const W_ME = [
  ['ack', (u, c) => c.ack], ['done', (u, c) => c.done], ['x', u => Math.round(u.x * 1000)], ['z', u => Math.round(u.z * 1000)], ['dir', u => Math.round(angDiff(u.dir, 0) * 1000)], ['res', u => Math.floor(u.res * 2)], ['hp', u => Math.ceil(u.hp)], ['kx', u => wcm(u.kx)], ['kz', u => wcm(u.kz)], ['ix', u => wcm(u.ix)], ['iz', u => wcm(u.iz)],
  ['actT', (u, c, q) => u.act ? c.k - Math.round(u.act.t * 60) : q.actT], ['actN', (u, c) => u.act ? c.str(u.act.n) : 0], ['actD', (u, c, q) => u.act ? wcm(u.act.d) : q.actD], wT('atkCd', u => u.atkCd), ['combo', u => u.combo], wT('comboT', u => u.comboT), wT('atkSlow', u => u.atkSlow), wT('dodgeCd', u => u.dodgeCd), ...[0, 1, 2, 3].map(i => wT('cd' + i, u => u.cds[i])),
  ['cast', u => u.casting ? u.casting.i + 1 : 0], wT('castT', u => u.casting ? Math.max(.001, u.casting.t) : 0), ['castD', (u, c, q) => u.casting ? Math.round(angDiff(u.casting.d, 0) * 1000) : q.castD], ['castA', (u, c, q) => u.casting ? wcm(u.casting.ad) : q.castA], ['castX', (u, c, q) => u.casting ? wcm(u.casting.x) : q.castX], ['castZ', (u, c, q) => u.casting ? wcm(u.casting.z) : q.castZ],
  ['dash', u => wDash(u.dash)], ['dashT', (u, c, q) => u.dash ? c.k - Math.round(u.dash.t * 60) : q.dashT], ['dashD', (u, c, q) => u.dash ? Math.round(u.dash.dur * 1000) : q.dashD], ['dashH', (u, c, q) => u.dash ? wcm(u.dash.h) : q.dashH], ['dashS', (u, c, q) => u.dash ? wcm(u.dash.spd) : q.dashS], ['dashX', (u, c, q) => u.dash ? Math.round(u.dash.sx * 1e4) : q.dashX], ['dashZ', (u, c, q) => u.dash ? Math.round(u.dash.sz * 1e4) : q.dashZ],
  ...W_ST.map(n => wT('st_' + n, u => u.st[n])), ['slowA', u => wcm(u.slowA)], ['hasteA', u => wcm(u.hasteA)], ['airD', u => wcm(u.airD)], ['y', u => wcm(u.y)], ['scale', u => wcm(u.scale)], ['ride', u => wcm(u.ride)], ['still', u => wcm(u.still)], ['dmgT', u => Math.round(u.dmgT * 60)], ['actAt', u => Math.round(u.actT * 60)], wT('padT', u => u.padT),
  ['sh', u => Math.ceil(u.sh || 0)], wT('shT', u => u.sh > 0 ? u.shT : 0), ['spd', u => Math.round(u.spd * 1000)], ['cdB', u => wcm(u.cdB)], ['asB', u => wcm(u.asB)], ['max', u => Math.round(u.max)], ['lvl', u => u.lvl], ['xp', u => Math.floor(u.xp)], ['dead', u => +!!u.dead], wT('resp', u => u.dead ? u.respawn : 0),
  ['picked', u => u.boons.length], ...[0, 1, 2].map(i => ['off' + i, u => u.offers.length && u.offers[0][i] ? BOONS.indexOf(u.offers[0][i]) + 1 : 0]),
];
for (const T of [W_UNIT, W_PROJ, W_ZONE, W_WARN, W_SOUL, W_ME]) T.zero = Object.fromEntries(T.map(([n]) => [n, 0]));

const wRead = (T, o, c, q) => { const r = {}; for (let i = 0; i < T.length; i++) r[T[i][0]] = T[i][1](o, c, q); return r; };
const wSame = (T, a, b) => { for (let i = 0; i < T.length; i++) if (a[T[i][0]] !== b[T[i][0]]) return false; return true; };
/* a record as its difference from the last one: which fields, then how much each moved */
function wPut(o, T, a, b) { let last = -1; const M = []; for (let i = 0; i < T.length; i++) if (a[T[i][0]] !== b[T[i][0]]) { M[i / 7 | 0] = (M[i / 7 | 0] || 0) | 1 << i % 7; last = i / 7 | 0; } for (let g = 0; g <= Math.max(0, last); g++) o.u8((M[g] || 0) | (g < last ? 128 : 0)); for (let i = 0; i < T.length; i++) if (a[T[i][0]] !== b[T[i][0]]) o.vi(b[T[i][0]] - a[T[i][0]]); }
function wGet(n, T, a) { const r = Object.assign({}, a), M = []; for (; ;) { const c = n.u8(); M.push(c & 127); if (c < 128) break; if (M.length > 14) throw new RangeError('long mask'); } for (let g = 0; g < M.length; g++) for (let i = 0; i < 7; i++) if (M[g] >> i & 1) { const f = T[g * 7 + i]; if (!f) throw new RangeError('unknown field'); r[f[0]] = a[f[0]] + n.vi(); } return r; }
/* a set of things by number: what is new or changed, then what is gone */
function wPutSet(o, T, was, now) { let n = 0, id0 = 0; const L = [], G = []; for (const [id, r] of now) { const a = was.get(id); if (a === r) continue; if (!a || !wSame(T, a, r)) L.push([id, a || T.zero, r]); } for (const id of was.keys()) if (!now.has(id)) G.push(id); o.vu(L.length); for (const [id, a, r] of L) { o.vi(id - id0); id0 = id; wPut(o, T, a, r); } o.vu(G.length); id0 = 0; for (const id of G) { o.vi(id - id0); id0 = id; } }
function wGetSet(n, T, was) { let c = n.vu(), id = 0; const g0 = c; if (c > 4000) throw new RangeError('too many'); if (!c && n.b[n.n] === 0) { n.n++; return was; } const now = new Map(was); while (c--) { id += n.vi(); now.set(id, wGet(n, T, now.get(id) || T.zero)); } c = n.vu(); id = 0; while (c--) { id += n.vi(); now.delete(id); } return now; }

/* ---------- events: any plain object. Things of the match travel as a number and are looked up again on the page ---------- */
const W_SKIP = new Set(['dmg', 'offer', 'boon', 'projend', 'zone']); // damage goes only to who dealt or took it; the rest is worked out from the state
class WRef { constructor(k, id) { this.k = k; this.id = id; } }
const W_LISTS = ['shrines', 'peaches', 'webs', 'kegs'];

class WirePack {
  constructor() { this.words = new Map(); this.list = []; this.ids = new WeakMap(); this.nid = 1; this.T = [0, 1].map(() => ({ k: -1, told: 0, was: Object.fromEntries(W_SETS.map(([n]) => [n, new Map()])), g: [] })); this.str = s => { let i = this.words.get(s); if (i == null) { this.words.set(s, i = this.list.length + 1); this.list.push(s); } return i; }; }
  idOf(o) { if (typeof o.id === 'number') return o.id; let i = this.ids.get(o); if (!i) this.ids.set(o, i = this.nid++); return i; }
  /* the whole match as whole numbers, k = steps played */
  shot(sim, k) {
    const c = { k, str: this.str }, S = { k, G: [] }, L = this.cur || {}; for (const [n, T] of W_SETS) { const M = new Map(), was = L[n]; for (const o of sim[n]) { const id = this.idOf(o), q = was && was.get(id); let r = wRead(T, o, c, q || T.zero); if (q && wSame(T, q, r)) r = q; M.set(id, r); } S[n] = M; }
    const bit = (A) => A.reduce((m, o, i) => o.up ? m | 1 << i : m, 0); S.G = [sim.kills[0], sim.kills[1], sim.storm ? 1 : 0, +!!sim.surged, bit(sim.peaches), bit(sim.webs), bit(sim.kegs)]; for (const s of sim.shrines) S.G.push(s.own | s.cap << 2 | (s.contest ? 16 : 0), Math.round(s.p * 50)); for (const q of sim.kegs) S.G.push(q.up && q.fuse > 0 ? k + Math.round(q.fuse * 60) : 0);
    S.hide = [0, 1].map(t => sim.units.filter(u => u.team === 1 - t && !u.dead && sim.unseen(u)).map(u => u.id)); return this.cur = S;
  }
  /* what side t gets: news since the last update, or (key) everything. ev = [[steps ago, event]] */
  pack(t, S, ev, sim) {
    const Q = this.T[t], o = new WireOut(), now = {}; for (const [n] of W_SETS) now[n] = S[n]; if (S.hide[t].length) { now.units = new Map(S.units); for (const id of S.hide[t]) { const a = Q.was.units.get(id), r = S.units.get(id); if (a) now.units.set(id, Object.assign({}, r, { x: a.x, z: a.z, dir: a.dir, mv: a.mv, y: a.y })); } } // nobody is told where a vanished enemy went
    this.body(o, Q.was, now, Q.g, S.G); const E = ev.filter(([, e]) => !W_SKIP.has(e.type)); o.vu(E.length); for (const [ago, e] of E) { o.u8(ago); this.event(o, e, sim); } Q.was = now; Q.g = S.G; Q.k = S.k; const h = new WireOut(o.n + 64); this.head(h, 0, S.k, Q.told); Q.told = this.list.length; h.bytes(o.b.subarray(0, o.n)); return h.done();
  }
  /* everything as side t knows it now, for somebody who has just come in. On a side with other players, call it after pack() */
  key(t, S) { const Q = this.T[t], o = new WireOut(4096), none = Object.fromEntries(W_SETS.map(([n]) => [n, new Map()])); if (Q.k !== S.k) { Q.k = S.k; Q.g = S.G; const old = Q.was.units; Q.was = {}; for (const [n] of W_SETS) Q.was[n] = S[n]; if (S.hide[t].length) { Q.was.units = new Map(S.units); for (const id of S.hide[t]) { const a = old && old.get(id); Q.was.units.set(id, Object.assign({}, S.units.get(id), { x: a ? a.x : 0, z: a ? a.z : 0 })); } } } Q.told = this.list.length; this.body(o, none, Q.was, [], Q.g); o.vu(0); const h = new WireOut(o.n + 256); this.head(h, 1, S.k, 0); h.bytes(o.b.subarray(0, o.n)); return h.done(); }
  head(h, key, k, from) { h.u8(1); h.u8(key); h.vu(k); h.vu(from); h.vu(this.list.length - from); for (let i = from; i < this.list.length; i++) h.str(this.list[i]); }
  body(o, was, now, g0, g1) { let n = 0; g1.forEach((v, i) => { if (v !== (g0[i] || 0)) n++; }); o.vu(n); g1.forEach((v, i) => { if (v !== (g0[i] || 0)) { o.vu(i); o.vi(v - (g0[i] || 0)); } }); for (const [s, T] of W_SETS) wPutSet(o, T, was[s], now[s]); }
  event(o, e, sim) { const K = Object.keys(e).filter(k => k !== 'type' && k !== 'fire' && k !== 'done' && typeof e[k] !== 'function' && e[k] !== undefined); o.vu(this.str([e.type, ...K].join('|'))); for (const k of K) this.value(o, e[k], sim, 0); }
  value(o, v, sim, deep) {
    if (v == null) o.u8(0); else if (v === true) o.u8(1); else if (v === false) o.u8(2); else if (typeof v === 'number') { if (!Number.isFinite(v)) o.u8(0); else if (Number.isInteger(v)) { o.u8(3); o.vi(v); } else { o.u8(4); o.vi(Math.round(v * 100)); } } else if (typeof v === 'string') { o.u8(5); o.vu(this.str(v)); }
    else if (v.kind && v.st) { o.u8(6); o.vu(v.id); } else { const l = W_LISTS.findIndex(n => sim[n].includes(v)); if (l >= 0) { o.u8(7 + l); o.vu(sim[W_LISTS[l]].indexOf(v)); } else if (sim.warn.includes(v)) { o.u8(11); o.vu(this.idOf(v)); } else if (sim.souls.includes(v) || v.u && v.u.kind && typeof v.id === 'number') { o.u8(12); o.vu(v.id); o.vi(wcm(v.x)); o.vi(wcm(v.z)); o.vu(v.u ? v.u.id : 0); } else if (deep > 1) o.u8(0); else { const K = Object.keys(v).filter(k => v[k] !== undefined && typeof v[k] !== 'function'); o.u8(13); o.vu(K.length); for (const k of K) { o.vu(this.str(k)); this.value(o, v[k], sim, deep + 1); } } }
  }
  /* the end of a message, for one player: their own hero and the blows they dealt or took. c = { k, ack, done }, was = the record sent before */
  mine(u, c, was, hits) { const o = new WireOut(160); c.str = this.str; const r = u ? wRead(W_ME, u, c, was || W_ME.zero) : null; o.u8(r ? 1 : 0); if (r) { o.vu(u.id); wPut(o, W_ME, was || W_ME.zero, r); o.vu(hits.length); for (const e of hits) { o.vu(e.to); o.u8((e.from === u.id ? 1 : 0) | (e.to === u.id ? 2 : 0) | (e.crit ? 4 : 0) | (e.dot ? 8 : 0)); o.vu(Math.max(0, Math.round(e.n * 2))); } } return [o.done(), r]; }
}

class WireUnpack {
  constructor() { this.list = []; this.was = null; this.g = []; this.me = W_ME.zero; }
  word(i) { return this.list[i - 1]; }
  feed(b) {
    const n = new WireIn(b); if (n.u8() !== 1) throw new RangeError('not an update'); const key = n.u8() === 1, k = n.vu(), from = n.vu(); if (key) { this.list = []; this.was = Object.fromEntries(W_SETS.map(([s]) => [s, new Map()])); this.g = []; this.me = W_ME.zero; } if (!this.was || from !== this.list.length && !(from < this.list.length)) throw new RangeError('out of step'); let c = n.vu(); this.list.length = from; while (c--) this.list.push(n.str());
    const S = { k, key, ev: [], hits: [] }, G = this.g.slice(); c = n.vu(); while (c--) { const i = n.vu(); if (i > 200) throw new RangeError('unknown field'); G[i] = (G[i] || 0) + n.vi(); } this.g = S.G = G; const now = {}; for (const [s, T] of W_SETS) now[s] = S[s] = wGetSet(n, T, this.was[s]); this.was = now;
    c = n.vu(); while (c--) { const ago = n.u8(), K = (this.word(n.vu()) || '?').split('|'), e = { type: K[0] }; for (let i = 1; i < K.length; i++) e[K[i]] = this.value(n); S.ev.push([k - ago, e]); }
    if (n.left && n.u8()) { S.id = n.vu(); this.me = S.me = wGet(n, W_ME, this.me); c = n.vu(); while (c--) { const to = n.vu(), f = n.u8(); S.hits.push({ to, mine: !!(f & 1), me: !!(f & 2), crit: !!(f & 4), dot: !!(f & 8), n: n.vu() / 2 }); } } return S;
  }
  value(n) { const t = n.u8(); switch (t) { case 0: return null; case 1: return true; case 2: return false; case 3: return n.vi(); case 4: return n.vi() / 100; case 5: return this.word(n.vu()); case 6: return new WRef('units', n.vu()); case 7: case 8: case 9: case 10: return new WRef(W_LISTS[t - 7], n.vu()); case 11: return new WRef('warn', n.vu()); case 12: { const r = new WRef('souls', n.vu()); r.x = n.vi() / 100; r.z = n.vi() / 100; r.u = n.vu(); return r; } case 13: { let c = n.vu(); const o = {}; while (c--) { const k = this.word(n.vu()); o[k] = this.value(n); } return o; } } throw new RangeError('unknown value'); }
}

/* ---------- what a player wants to do, one entry for each 1/60 s step. This is all that a page can send during a match ----------
   { seq, mx, mz: -100..100, a: aim, 0..65535 round the circle, ad: metres * 8, atk, dodge, free, face, cast: -1..3, tid: number of a unit or 0 } */
function wirePackCmds(L) {
  const o = new WireOut(16 + L.length * 7); o.u8(1); o.vu(L[L.length - 1].seq); o.vu(L[L.length - 1].seq - L[0].seq + 1); const same = (a, b) => a.mx === b.mx && a.mz === b.mz && a.a === b.a && a.ad === b.ad && a.atk === b.atk && a.free === b.free && a.face === b.face && a.tid === b.tid && b.cast < 0 && !b.dodge;
  for (let i = 0; i < L.length;) { const c = L[i]; let j = i + 1; while (j < L.length && same(c, L[j])) j++; o.vu((j < L.length ? L[j].seq : L[L.length - 1].seq + 1) - c.seq); o.u8((c.atk ? 1 : 0) | (c.dodge ? 2 : 0) | (c.free ? 4 : 0) | (c.face ? 8 : 0) | c.cast + 1 << 4 | (c.tid ? 128 : 0)); o.u8(c.mx + 100); o.u8(c.mz + 100); o.u8(c.a & 255); o.u8(c.a >> 8); o.u8(c.ad); if (c.tid) o.vu(c.tid); i = j; } return o.done();
}
/* throws on anything that is not exactly a list as above */
function wireReadCmds(n, max = 60) {
  const last = n.vu(), count = n.vu(), L = []; if (!count || count > max || last < count || last > 1e8) throw new RangeError('bad steps'); let seq = last - count + 1; while (seq <= last) { const run = n.vu(), f = n.u8(), c = { seq, atk: !!(f & 1), dodge: !!(f & 2), free: !!(f & 4), face: !!(f & 8), cast: (f >> 4 & 7) - 1, mx: n.u8() - 100, mz: n.u8() - 100, a: n.u8() + n.u8() * 256, ad: n.u8(), tid: f & 128 ? n.vu() : 0 }; if (!run || seq + run - 1 > last || c.cast > 3 || c.mx > 100 || c.mz > 100) throw new RangeError('bad step'); for (let i = 0; i < run; i++) L.push(i ? Object.assign({}, c, { seq: seq + i, cast: -1, dodge: false }) : c); seq += run; } if (n.left) throw new RangeError('extra bytes'); return L;
}
/* hand one entry to a hero: the server and the page both go through here, so they agree to the last digit */
function wireDo(u, c, dt) {
  const q = u.cmd, a = c.a / 65536 * TAU; q.mx = c.mx / 100; q.mz = c.mz / 100; q.ax = Math.sin(a); q.az = Math.cos(a); q.ad = c.ad / 8; q.atk = c.atk; q.free = c.free; q.dodge = c.dodge; q.cast = c.cast; q.tid = c.tid || null;
  if (c.face && !c.mx && !c.mz && !u.act && !u.dash && !u.casting && !u.dead && !(u.st.stun > 0)) u.dir += angDiff(a, u.dir) * Math.min(1, dt * 7); // standing still, a hero looks where its player looks
}
if (typeof module !== "undefined") module.exports = { WIRE_V, WIRE_HZ, WIRE_EVERY, WireOut, WireIn, WirePack, WireUnpack, WRef, W_ME, W_UNIT, W_ST, W_KIND, W_SETS, W_LISTS, wLeft, wDashOff, wirePackCmds, wireReadCmds, wireDo };
