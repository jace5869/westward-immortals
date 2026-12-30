/* The ultimate's charge: what each hero earns towards it per second, and how often ultimates come.
   node tools/ult.js [rounds=1] [diff=1] [mode=3]     80 simulated matches a round (every hero on every arena), a casual stand-in at the controls
   "earns/s" is damage dealt and healing given as fill() counts them (set against the heroes' average level), once the ultimate is unlocked. TUNE.ult.per for a hero = earns/s divided by (1 - TUNE.ult.idle):
   then an average match fills the ultimate as fast as the clock alone used to. OV='{"TUNE.ult.idle":0.4}' in front tries numbers without editing. */
const { Sim, HERO_IDS, HEROES, TUNE } = require(process.env.SRC ? process.env.SRC + '/sim.js' : '../src/sim.js'), ALTS = Sim.ALTS;
for (const [k, v] of Object.entries(JSON.parse(process.env.OV || '{}'))) { const P = k.split('.'), last = P.pop(); let o = { TUNE, HEROES, ALTS }; for (const q of P) o = o[q]; o[last] = v; }
const M = ['terrace', 'flame', 'palace', 'bamboo', 'court', 'desert', 'snow', 'webs', 'market', 'hell'], casual = { think: .5, err: .35, dmg: 1, dodge: .05, cast: .35, flee: .14 };
TUNE.ult ||= { idle: 1, ab: 1, rest: 0, per: {} }; // an older copy of the rules (SRC=...): the clock alone
const P = Sim.prototype, fill0 = P.fill; let cur = null;
if (fill0) P.fill = function (u, n, k) { if (cur && u && u.kind === 'hero' && u.lvl >= 4 && k !== 2 && n > 0) cur[u.id] = (cur[u.id] || 0) + n * (k ? TUNE.ult.ab : 1) / (1 + .085 * ((this.lvA || 1) - 1)); return fill0.call(this, u, n, k); };
const R = +(process.argv[2] || 1), diff = +(process.argv[3] ?? 1), mode = +(process.argv[4] || 3), T = {}, add = (h, who, k, v) => { const t = (T[h] ||= {}), q = (t[who] ||= {}); q[k] = (q[k] || 0) + v; }; let win = 0, games = 0, len = 0;
for (let r = 0; r < R; r++) M.forEach((map, mi) => HERO_IDS.forEach((hero, i) => {
  cur = {}; const s = new Sim({ hero, mode, diff, map, seed: 1009 * r + 97 * mi + 17 * i + 3, auto: true, bot: casual, alts: .35 }), at4 = {}, ults = {}, gaps = {}, last = {}; let q = 0;
  while (!s.over && q++ < 24000) { s.step(1 / 60); for (const e of s.ev) if (e.type === 'cast' && e.i === 3) { const id = e.u.id ?? e.u; ults[id] = (ults[id] || 0) + 1; if (last[id] !== undefined) (gaps[id] ||= []).push(s.t - last[id]); last[id] = s.t; } s.ev.length = 0; for (const u of s.units) if (u.kind === 'hero' && !u.owner && u.lvl >= 4 && at4[u.id] === undefined) at4[u.id] = s.t; }
  win += s.over && s.over.team === 0 ? 1 : 0; games++; len += s.t;
  for (const u of s.units) if (u.kind === 'hero' && !u.owner) { const who = u === s.player ? 'you' : u.team === 0 ? 'friend' : 'foe', t = at4[u.id] === undefined ? 0 : s.t - at4[u.id]; for (const w of [who, 'all']) { add(u.hid, w, 'n', 1); add(u.hid, w, 't', t); add(u.hid, w, 'ults', ults[u.id] || 0); add(u.hid, w, 'pts', cur[u.id] || 0); for (const g of gaps[u.id] || []) { add(u.hid, w, 'gap', g); add(u.hid, w, 'gaps', 1); } } }
}));
const f = (x, n = 1) => x.toFixed(n).padStart(6), per = {}; console.log(`${games} matches, ${['Easy', 'Normal', 'Hard'][diff]}, ${mode === 3 ? '3 v 3' : 'duel'}: you win ${(100 * win / games).toFixed(0)}%, ${(len / games).toFixed(0)} s a match. idle ${TUNE.ult.idle}`);
for (const h of HERO_IDS) { const row = [h.padEnd(7)]; for (const who of ['all', 'you', 'friend', 'foe']) { const q = T[h][who]; if (!q) { row.push(who, '-'); continue; } const t = q.t || 1; if (who === 'all') per[h] = Math.round(q.pts / t / Math.max(.01, 1 - TUNE.ult.idle)); row.push(who, 'earns/s', f(q.pts / t), 'ults', f(q.ults / q.n, 2), 'apart', f(q.gaps ? q.gap / q.gaps : 0, 0), '|'); } console.log(row.join(' ')); }
console.log('per: ' + JSON.stringify(per).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': '));
