'use strict';
/* A whole player without a screen: the page's own NetSim, steered by the game's computer player thinking on what the page can see. */
const WebSocket = require('ws'); require('../../src/net.js'); const { NetSim } = require('../../src/net.js'); const { TUNE, setMap } = require('../../src/sim.js'); const { WIRE_V } = require('../../src/wire.js');
class Player {
  constructor(port, o = {}) { Object.assign(this, { port, name: 'Bot', hero: 'wukong', build: undefined, check: null, brain: true, log: () => { } }, o); this.room = null; this.sim = null; this.notes = []; this.byes = []; this.got = 0; this.msgs = 0; this.waits = []; this.shown = {}; this.pings = []; }
  open(first) { return new Promise((ok, no) => { const ws = this.ws = new WebSocket(`ws://127.0.0.1:${this.port}/ws`); ws.binaryType = 'nodebuffer'; ws.on('open', () => { ws.send(JSON.stringify(Object.assign({ v: WIRE_V, build: this.build, name: this.name, hero: this.hero }, first))); }); ws.on('message', (d, bin) => { try { this.hear(d, bin, ok); } catch (e) { this.err = e; no(e); } }); ws.on('error', no); ws.on('close', () => { if (this.ws === ws) { this.shut = true; this.wake(); if (this.onclose) this.onclose(); } }); }); }
  make() { return this.open({ t: 'make' }); } join(code) { return this.open({ t: 'join', code }); } again() { this.sim && this.sim.reopen(); return this.open({ t: 'join', code: this.code, key: this.key }); }
  say(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  hear(d, bin, ok) {
    if (bin) { if (!this.sim) return; if (d[0] === 2) return; this.got += d.length; this.msgs++; setMap(this.sim.M.id); this.sim.take(new Uint8Array(d)); if (this.check) this.check(this, this.sim.last); return; }
    const m = JSON.parse(d.toString()); if (m.t === 'in') { this.code = m.code; this.key = m.key; this.id = m.you; ok && ok(m); } if (m.t === 'room') { this.room = m; } if (m.t === 'note') this.notes.push(m.k + ':' + m.n); if (m.t === 'bye') { this.byes.push(m.c); ok && ok(m); } if (m.t === 'no') this.no = m.c; if (m.t === 'score') this.score = m.rows;
    if (m.t === 'start') { this.start = m; const old = this.sim; this.sim = new NetSim({ map: m.map, diff: m.diff, me: m.me, hero: m.hero, side: m.side, send: b => { if (this.ws.readyState === 1) this.ws.send(b); return true; } }); if (old && old.stat && m.late) this.sim.stat = old.stat; setTimeout(() => this.say({ t: 'loaded' }), this.loadTime ?? 30); }
    if (m.t === 'go') setTimeout(() => { this.sim.go(); this.run(); }, m.in * 1000); this.wake();
  }
  wake() { this.waits = this.waits.filter(([f, ok]) => { if (f()) { ok(); return false; } return true; }); }
  until(f, ms = 10000, what = '') { if (f()) return Promise.resolve(); return new Promise((ok, no) => { const t = setTimeout(() => no(new Error('waited too long: ' + (what || f))), ms); t.unref(); this.waits.push([f, () => { clearTimeout(t); ok(); }]); }); }
  run() { clearInterval(this.loop); let last = performance.now(); this.loop = setInterval(() => { try { const n = performance.now(); this.frame((n - last) / 1000); last = n; } catch (e) { this.err = e; clearInterval(this.loop); } this.wake(); }, 16); }
  frame(dt) {
    const S = this.sim, P = S.player; setMap(S.M.id); if (P && this.brain && !P.dead && !S.over) { P.skill = TUNE.allySkill; const c = P.cmd; if (P.ai.t <= dt) for (const m of S.units) if (m.kind === 'minion' && m.team === P.team) { const L = S.lanePos(m); m.lane = L.lane; m.pi = L.i; } S.think(P, dt); S.lookAfter(P); S.walk(P, dt); if (P.offers.length) S.choose(0); if (this.steer) this.steer(P, c); }
    for (const e of S.frame(dt, true)) { const k = e.type + (e.type === 'fx' ? ':' + e.n : ''); this.shown[k] = (this.shown[k] || 0) + 1; if (this.event) this.event(e); } if (S.over && !this.overAt) this.overAt = performance.now();
  }
  stop() { clearInterval(this.loop); this.ws && this.ws.terminate(); }
}
module.exports = { Player };
