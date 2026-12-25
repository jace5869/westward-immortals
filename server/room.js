'use strict';
/* One room: up to six friends, six seats, a lobby, and the match. The match is the ordinary src/sim.js and only this
   process runs it: a player sends what they want to do, never what happened.
   Seats 0-2 are one side (sim team 0), 3-5 the other. A seat without a person is played by the computer. */
const crypto = require('crypto');
const { Sim, HERO_IDS, HEROES, MAPS, TUNE, setMap } = require('../src/sim.js');
const { WIRE_HZ, WIRE_EVERY, WirePack, WireIn, wireReadCmds, wireDo } = require('../src/wire.js');

const T = { // seconds
  hold: 600,     // how long a seat in the lobby waits for somebody whose line dropped: on a phone, sending the link means leaving the page
  host: 8,       // a host away this long hands the room to the next person, until the one who made it is back
  empty: 45,     // a match with nobody connected ends
  alone: 600,    // a lobby with nobody connected closes
  idle: 900,     // a lobby in which nobody does anything closes
  load: 25,      // the longest a match waits for a slow phone to load
  intro: 5,      // the fly-in before the first step
  quiet: 3,      // a player heard nothing from for this long is played by the computer until they are back
  after: 6,      // the end of a match stays on for this long
};
const SEATS = 6, STEP = 1 / WIRE_HZ, sideOf = i => i < 3 ? 0 : 1;
const now = () => performance.now() / 1000;

/* Names are typed by strangers: letters, numbers and a little punctuation, 16 characters, no invisible or stacking ones */
function cleanName(s, n) {
  if (typeof s !== 'string') s = ''; s = s.slice(0, 200).normalize('NFC').replace(/[^\p{L}\p{N}\p{M} '._!-]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/^\p{M}+/u, '').replace(/\s+/g, ' ').trim();
  s = [...s].slice(0, 16).join('').trim(); return s || 'Traveller ' + n;
}

class Room {
  constructor(hub, code) {
    this.hub = hub; this.code = code; this.phase = 'lobby'; this.map = 'terrace'; this.diff = 1; this.people = new Map(); this.seats = Array.from({ length: SEATS }, () => ({ who: null, hero: null, unit: null })); this.host = null; this.nextId = 1; this.banned = new Set(); this.maker = null;
    this.act = this.seen = now(); this.dirty = false; this.sim = null; this.matches = 0; this.fill();
  }
  get humans() { return [...this.people.values()]; }
  get online() { let n = 0; for (const p of this.people.values()) if (p.sock) n++; return n; }

  /* ---------- coming and going ---------- */
  join(sock, m) {
    const old = typeof m.key === 'string' && m.key.length < 40 && this.humans.find(p => p.key === m.key); if (old) return this.back(old, sock); if (typeof m.key === 'string' && this.banned.has(m.key)) return 'removed'; if (this.people.size >= SEATS) return 'full';
    const id = this.nextId++, p = { id, key: crypto.randomBytes(12).toString('base64url'), name: cleanName(m.name, id), hero: HERO_IDS.includes(m.hero) ? m.hero : HERO_IDS[0], ready: false, seat: -1, sock, gone: 0 }; this.clearMatch(p); this.people.set(id, p); if (this.host == null) this.host = this.maker = id; if (this.phase === 'lobby') this.sit(p); this.hello(p); this.note('joined', p); return p;
  }
  hello(p) { this.tell(p, { t: 'in', code: this.code, you: p.id, key: p.key }); this.act = now(); this.dirty = true; }
  back(p, sock) {
    if (p.sock && p.sock !== sock) { const s = p.sock; p.sock = null; s.bye('moved'); } p.sock = sock; p.gone = 0; if (p.id === this.maker) this.host = p.id; this.hello(p); if (this.sim && p.seat >= 0) { this.clearMatch(p); this.begin(p, true); this.note('back', p); } return p;
  }
  /* the line dropped: the seat is kept and the computer plays on */
  drop(p) { if (!p.sock) return; p.sock = null; p.gone = now(); p.ready = false; this.drive(p, false); this.dirty = true; if (this.sim && p.seat >= 0) this.note('dropped', p); }
  leave(p, why = 'left') {
    this.drive(p, false); this.people.delete(p.id); if (p.seat >= 0) { this.seats[p.seat].who = null; if (this.phase === 'lobby') this.fill(); else { this.strength(); this.seats[p.seat].hero = p.hero; } } if (p.sock) { const s = p.sock; p.sock = null; s.left(); } if (this.people.size) this.note(why, p); if (this.host === p.id) this.newHost(); this.dirty = true; if (this.phase === 'load') this.ready();
  }
  newHost() { const L = this.humans, h = L.find(p => p.sock) || L[0]; this.host = h ? h.id : null; if (h) this.note('host', h); this.dirty = true; }

  /* ---------- the lobby ---------- */
  sit(p, i = this.seats.findIndex(s => s.who == null)) {
    const s = this.seats[i]; if (!s || s.who != null) return; if (p.seat >= 0) { this.seats[p.seat].who = null; this.seats[p.seat].hero = null; } p.seat = i; s.who = p.id; if (this.taken(p, p.hero)) { const free = HERO_IDS.filter(h => !this.taken(p, h)); p.hero = free[Math.random() * free.length | 0]; } s.hero = p.hero; this.fill();
  }
  taken(p, hero) { return this.humans.some(q => q !== p && q.seat >= 0 && p.seat >= 0 && sideOf(q.seat) === sideOf(p.seat) && q.hero === hero); }
  /* heroes for the computer's seats: one supporter a side, not two frail ones together, and nobody twice if it can be helped */
  fill() {
    const soft = h => HEROES[h].range > 5, sup = h => !!HEROES[h].sup, held = this.seats.filter(s => s.who != null).map(s => s.hero); for (const side of [0, 1]) {
      const mine = this.seats.slice(side * 3, side * 3 + 3), kept = mine.filter(s => s.who != null).map(s => s.hero); for (const s of mine) if (s.who == null) { if (s.hero && !kept.includes(s.hero) && !held.includes(s.hero)) { kept.push(s.hero); continue; } s.hero = null; }
      if (!kept.some(sup) && mine.every(s => s.hero) && HERO_IDS.some(h => sup(h) && !this.seats.some(q => q.hero === h))) { const s = mine.filter(s => s.who == null).pop(); if (s) { kept.splice(kept.indexOf(s.hero), 1); s.hero = null; } } // somebody took the supporter's seat
      for (const s of mine) if (!s.hero) { const all = this.seats.map(q => q.hero), has = kept.some(sup), far = kept.some(soft), L = HERO_IDS.slice().sort(() => Math.random() - .5), new_ = h => !all.includes(h); s.hero = L.find(h => new_(h) && sup(h) !== has && !(far && soft(h))) || L.find(h => new_(h) && sup(h) !== has) || L.find(new_) || L.find(h => !kept.includes(h)); kept.push(s.hero); }
    }
  }
  /* a message from a person, already known to be a small plain object */
  says(p, m) {
    this.act = now(); const host = p.id === this.host, lobby = this.phase === 'lobby'; switch (m.t) {
      case 'hero': if (lobby && HERO_IDS.includes(m.h) && p.seat >= 0) { if (this.taken(p, m.h)) return this.tell(p, { t: 'no', c: 'taken' }); p.hero = m.h; this.seats[p.seat].hero = m.h; this.fill(); } break;
      case 'seat': if (!Number.isInteger(m.i) || m.i < 0 || m.i >= SEATS || this.seats[m.i].who != null) break; if (lobby) this.sit(p, m.i); else if (this.sim && p.seat < 0 && this.phase !== 'over') { p.seat = m.i; p.hero = this.seats[m.i].hero; this.seats[m.i].who = p.id; this.clearMatch(p); this.strength(); this.begin(p, true); this.note('took', p); } break;
      case 'ready': if (lobby) p.ready = m.on === true; break;
      case 'name': p.name = cleanName(m.n, p.id); break;
      case 'map': if (host && lobby && (m.id === 'random' || MAPS.some(q => q.id === m.id))) this.map = m.id; break;
      case 'diff': if (host && lobby && [0, 1, 2].includes(m.v)) this.diff = m.v; break;
      case 'kick': { const q = host && this.people.get(m.p); if (q && q !== p) { this.banned.add(q.key); const s = q.sock; if (s) { q.sock = null; s.bye('removed'); } this.leave(q, 'kicked'); } break; }
      case 'start': if (host && lobby && !this.start()) this.tell(p, { t: 'no', c: 'busy' }); break;
      case 'loaded': if (p.seat >= 0 && this.sim && !p.loaded) { p.loaded = p.needKey = true; p.lastIn = now(); if (this.phase === 'load') this.ready(); else this.tell(p, { t: 'go', in: this.phase === 'intro' ? Math.max(0, this.until - now()) : 0 }); } break;
      case 'leave': this.leave(p); break;
      default: return false;
    } this.dirty = true; return true;
  }
  state() {
    return { t: 'room', code: this.code, phase: this.phase, host: this.host, map: this.map, diff: this.diff, seats: this.seats.map(s => { const p = s.who != null && this.people.get(s.who); return p ? { p: p.id, n: p.name, h: s.hero, r: p.ready, on: !!p.sock } : { h: s.hero }; }), wait: this.humans.filter(p => p.seat < 0).map(p => ({ p: p.id, n: p.name })) };
  }

  /* ---------- the match ---------- */
  clearMatch(p) { Object.assign(p, { loaded: false, needKey: true, was: null, hits: [], q: [], off: null, late: [], last: 0, ack: 0, done: 0, held: null, lastIn: 0, driving: false, turns: 0 }); }
  start() {
    if (this.hub.playing >= this.hub.max) return false;
    for (const p of this.humans) if (!p.sock) this.leave(p); if (this.seats.slice(0, 3).every(s => s.who == null)) { this.seats = [...this.seats.slice(3), ...this.seats.slice(0, 3)]; this.seats.forEach((s, i) => { const p = this.people.get(s.who); if (p) p.seat = i; }); } // friends who all sit on the far side play from the near one: the rules' easy and hard settings help that side
    this.mapId = this.map === 'random' ? MAPS[Math.random() * MAPS.length | 0].id : this.map; const picks = [0, 1].map(t => this.seats.slice(t * 3, t * 3 + 3).map(s => s.hero)); this.sim = new Sim({ hero: picks[0][0], mode: 3, diff: this.diff, map: this.mapId, seed: crypto.randomInt(1e6), picks, auto: false }); this.pack = new WirePack(); this.k = 0; this.ev = []; this.versus = false; this.bytes = 0;
    for (const u of this.sim.units) if (u.kind === 'hero') { u.isPlayer = u.you = false; this.seats[u.team * 3 + u.slot].unit = u; } this.strength(); this.sim.ev.length = 0; this.shot = this.pack.shot(this.sim, 0); this.phase = 'load'; this.until = now() + T.load; this.matches++; for (const p of this.humans) { this.clearMatch(p); if (p.seat >= 0) this.begin(p, false); } this.hub.log(`room ${this.code} match ${this.matches} on ${this.mapId}: ${this.people.size} people`); return true;
  }
  /* people against people is played level, with the computer's heroes equal on both sides. Friends against the computer get the difficulty they chose */
  strength() {
    const S = this.sim; if (!S) return; const D = TUNE.diff[this.diff], df = Object.assign({}, D, D.team), has = [0, 1].map(t => this.seats.some((s, i) => s.who != null && sideOf(i) === t)); if (has[0] && has[1]) this.versus = true; const vs = this.versus; S.df = vs ? Object.assign({}, df, { wall: [1, 1], toYou: 1 }) : df;
    this.seats.forEach((s, i) => { const u = s.unit, far = sideOf(i) === 1; if (!u) return; const man = s.who != null, hp = man ? 1 : vs || far ? df.hp : 1; u.you = man && !vs; u.dmgMul = man ? 1 : vs || far ? df.dmg : df.ally; u.skill = vs || far ? df : TUNE.allySkill; u.maxB += hp - (s.hp ?? (far ? df.hp : 1)); s.hp = hp; S.restat(u); });
    const first = this.seats.slice(0, 3).find(s => s.who != null) || this.seats[0]; S.player = first.unit;
  }
  /* tell one person which hero is theirs, with the whole state. The page loads its models and answers 'loaded' */
  begin(p, late) { const u = this.seats[p.seat].unit; this.tell(p, { t: 'start', n: this.matches, map: this.mapId, diff: this.diff, side: sideOf(p.seat), me: u.id, hero: p.hero, units: this.seats.map(s => s.unit.id), late }); this.shot = late ? this.pack.shot(this.sim, this.k) : this.shot; const [b] = this.pack.mine(u, { k: this.k, ack: 0, done: 0 }, null, []); this.send(p, Buffer.concat([this.whole(sideOf(p.seat)), b])); }
  /* a whole picture for one person, without disturbing what the others on that side have been sent */
  whole(t) { const Q = this.pack.T[t], keep = Object.assign({}, Q), b = this.pack.key(t, this.shot); Object.assign(Q, keep); return b; }
  ready() { const L = this.humans.filter(p => p.seat >= 0 && p.sock); if (this.phase === 'load' && L.every(p => p.loaded)) this.go(); }
  go() { this.phase = 'intro'; this.until = now() + T.intro; this.dirty = true; for (const p of this.humans) if (p.loaded) this.tell(p, { t: 'go', in: T.intro }); }

  /* hand a hero to its player, or to the computer */
  drive(p, on) {
    const u = p.seat >= 0 && this.seats[p.seat].unit; if (!this.sim || !u || p.driving === on) return; p.driving = on; u.isPlayer = on; Object.assign(u.cmd, { mx: 0, mz: 0, atk: false, cast: -1, dodge: false, tid: null }); u.ai.t = 0; u.ai.go = 0; u.ai.un = 0; if (!on) while (u.offers.length) this.boon(u, 0);
  }
  boon(u, i) { const S = this.sim, P = S.player; S.player = u; S.choose(i); S.player = P; }

  /* binary messages in a match */
  input(p, n) {
    if (p.seat < 0 || !p.loaded || !(this.phase === 'play' || this.phase === 'over')) return; const L = wireReadCmds(n), t = now(); if (L[L.length - 1].seq <= p.last) return; p.lastIn = t; p.last = L[L.length - 1].seq; const d = this.k + 1 - L[0].seq; p.late.push(d); if (p.late.length > 90) p.late.shift(); if (p.off == null || Math.abs(d - p.off) > 90) { p.off = d + 1; p.late = [d]; p.q.length = 0; p.ack = L[0].seq - 1; } for (const c of L) p.q.push(c); if (p.q.length > 120) p.q.splice(0, p.q.length - 120);
    if (++p.turns % 15 === 0) { const s = p.late.slice().sort((a, b) => a - b), want = Math.min(s[Math.min(s.length - 1, s.length * .95 | 0)], s[0] + 9); if (want > p.off) p.off = want; else if (want < p.off - 1) p.off--; } // wait just long enough that nineteen in twenty arrive in time, and never more than 150 ms extra
  }
  choose(p, n) { const i = n.u8(), nth = n.vu(), u = p.seat >= 0 && this.seats[p.seat].unit; if (n.left || i > 2) throw new RangeError('bad choice'); if (this.sim && u && p.driving && u.offers.length && u.boons.length === nth && u.offers[0][i]) this.boon(u, i); }
  /* one step's wishes. Late ones are taken as done, except that a key pressed once still counts */
  feed(p, u) {
    const want = this.k + 1 - p.off; let c = null, cast = null, dodge = null; while (p.q.length && p.q[0].seq <= want) { c = p.q.shift(); if (c.cast >= 0) cast = c; if (c.dodge) dodge = c; p.done = c.seq; }
    if (c) { p.held = c; if (cast && cast !== c) c = Object.assign({}, c, { cast: cast.cast, a: cast.a, ad: cast.ad }); if (dodge && dodge !== c) c = Object.assign({}, c, { dodge: true }); } else if (p.held) c = Object.assign({}, p.held, { cast: -1, dodge: false }, want - p.held.seq > 15 ? { mx: 0, mz: 0, atk: false } : null); else return; p.ack = Math.max(p.ack, Math.min(want, p.last));
    if (c.tid) { const e = this.sim.units.find(e => e.id === c.tid); if (!e || e.dead || e.team === u.team || this.sim.unseen(e) || !this.sim.attackable(e)) c = Object.assign({}, c, { tid: 0 }); } // only something that could be hit may be aimed at
    wireDo(u, c, STEP);
  }
  step() {
    const S = this.sim, t = now(), P = []; for (const s of this.seats) { const p = s.who != null && this.people.get(s.who); if (!p) continue; const on = !!p.sock && p.loaded && t - p.lastIn < T.quiet; if (on !== p.driving) { this.drive(p, on); if (on) this.dirty = true; } if (on) { P.push([p, s.unit]); if (p.off != null) this.feed(p, s.unit); } }
    setMap(this.mapId); S.step(STEP); this.k++; for (const [p, u] of P) { u.cmd.cast = -1; u.cmd.dodge = false; }
    for (const e of S.ev.splice(0)) { if (e.type === 'dmg') { for (const s of this.seats) if (s.who != null && (e.from === s.unit.id || e.to === s.unit.id)) { const p = this.people.get(s.who); if (p.hits.length < 60) p.hits.push(e); } } else this.ev.push([this.k, e]); } if (this.k % WIRE_EVERY === 0) this.update();
    if (S.over && this.phase === 'play') { this.phase = 'over'; this.until = t + T.after; this.say({ t: 'score', rows: this.seats.map(s => { const u = s.unit, H = u.stats || {}; return { u: u.id, dmg: Math.round(u.dmgDone), help: Math.round((H.heal || 0) + (H.shield || 0) + (H.guard || 0)), k: u.k, d: u.d, a: u.as }; }) }); this.hub.log(`room ${this.code} match ${this.matches} over: side ${S.over.team + 1} won at ${S.t.toFixed(0)} s (${S.over.why}), ${(this.bytes / 1e6).toFixed(2)} MB sent`); this.dirty = true; }
  }
  update() {
    const S = this.shot = this.pack.shot(this.sim, this.k), ev = this.ev.map(([k, e]) => [this.k - k, e]); this.ev = []; if (this.hub.tap) this.hub.tap(this); for (const t of [0, 1]) {
      const L = this.seats.slice(t * 3, t * 3 + 3).map(s => [s.who != null && this.people.get(s.who), s.unit]).filter(([p]) => p && p.sock && p.loaded); if (!L.length) continue; for (const [p] of L) if (p.sock.waiting() > 49152) p.needKey = true; // a slow line: skip ahead instead of queueing
      const flow = L.filter(([p]) => !p.needKey), out = (p, u, b) => { const [m, r] = this.pack.mine(u, { k: this.k, ack: p.ack, done: p.done }, p.was, p.hits); p.was = r; p.hits = []; this.send(p, Buffer.concat([b, m])); }; if (flow.length) { const b = this.pack.pack(t, S, ev, this.sim); for (const [p, u] of flow) out(p, u, b); } for (const [p, u] of L) if (p.needKey && p.sock.waiting() < 4096) { p.needKey = false; p.was = null; out(p, u, this.pack.key(t, S)); }
    }
  }

  /* ---------- time ---------- */
  tick(t) {
    if (this.phase === 'play' || this.phase === 'over') { let n = Math.floor((t - this.t0) * WIRE_HZ) - this.k; if (n > 30) { this.t0 += (n - 6) / WIRE_HZ; this.hub.slow += n - 6; n = 6; } while (n-- > 0 && this.sim) this.step(); if (this.phase === 'over' && t > this.until) this.lobby(); }
    else if (this.phase === 'load' && t > this.until) this.go(); else if (this.phase === 'intro' && t > this.until) { this.phase = 'play'; this.t0 = t; this.dirty = true; for (const p of this.humans) p.lastIn = t; }
    if (this.dirty && t - (this.told || 0) > .1) { this.dirty = false; this.told = t; this.say(this.state()); }
  }
  /* after a match everybody is back in the lobby, in the same seats */
  lobby() { this.phase = 'lobby'; this.sim = this.pack = this.shot = null; this.act = now(); for (const s of this.seats) { s.unit = null; s.hp = undefined; } for (const p of this.humans) { p.ready = false; if (!p.sock) this.leave(p); else if (p.seat < 0) this.sit(p); } this.fill(); this.dirty = true; }
  /* once a second. Returns why the room should close, if it should */
  sweep(t) {
    const H = this.people.get(this.host); if (H && !H.sock && t - H.gone > T.host && this.online) { this.newHost(); } if (this.phase === 'lobby') for (const p of this.humans) if (!p.sock && t - p.gone > T.hold) this.leave(p); if (this.online) this.seen = t; if (t - this.seen > (this.sim ? T.empty : T.alone)) return 'empty'; if (this.phase === 'lobby' && t - this.act > T.idle) return 'idle'; return '';
  }

  /* ---------- talking ---------- */
  tell(p, m) { if (p.sock) p.sock.json(m); }
  say(m) { const s = JSON.stringify(m); for (const p of this.people.values()) if (p.sock) p.sock.text(s); }
  send(p, b) { if (p.sock) { this.bytes = (this.bytes || 0) + b.length; p.sock.bin(b); } }
  note(k, p) { this.say({ t: 'note', k, p: p.id, n: p.name, h: p.seat >= 0 ? this.seats[p.seat].hero : null }); }
  close(why) { for (const p of this.humans) if (p.sock) { const s = p.sock; p.sock = null; s.bye(why); } this.people.clear(); this.sim = null; }
}
module.exports = { Room, cleanName, T, SEATS, now, WireIn };
