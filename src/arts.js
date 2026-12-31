/* ============================================================
   ARTS — the second version of every ability, charms and sets.
   Rules only, like sim.js: no graphics. fx2.js draws what these emit.
   A hero uses second versions through its kit, four flags such as [0, 1, 0, 0]: o.kit for the player,
   and o.alts = the chance of each one for computer heroes.
   s = the word on the button, snd = the sound of the cast.
   ============================================================ */
const ALTS = {
  wukong: [
    { n: 'The Stable Boy Resigns', s: 'Resigns', snd: 'boom', d: 'Swing the staff in two wide circles and throw back everyone around you.', cd: 6.5, cost: 22, wind: .1, dur: .7, aim: 'self', range: 4.6, radius: 4.8, ai: 'near' },
    { n: 'One Good Hair', s: 'One Hair', snd: 'puff', d: 'Blow on a single hair: one Monkey King, much bigger than you, fights at your side for 9 seconds.', cd: 14, cost: 30, wind: .2, dur: .45, aim: 'self', range: 9, ai: 'summon' },
    { n: 'Thief of a Thousand Peaches', s: 'Thief', snd: 'dash', d: 'Slip through your foes and rob each one. The more you pass, the bigger your shield.', cd: 9, cost: 22, wind: 0, dur: .35, aim: 'dash', range: 8.5, width: 2.2, ai: 'gap', hit: 1 },
    { n: 'Equal of Heaven', s: 'Equal', snd: 'gong', d: 'Grow into a giant for 7 seconds and stamp three times. Each stamp throws everyone around you into the air.', cd: 46, cost: 0, wind: .3, dur: 1.5, aim: 'self', range: 6, radius: 6, ai: 'ultnear' }],
  tang: [
    { n: 'Eighteen Thousand Li on Foot', s: 'On Foot', snd: 'dash', d: 'A short dash that heals you for every foe you touch.', cd: 2.8, cost: 20, wind: 0, dur: .3, aim: 'dash', range: 5.5, width: 2.4, ai: 'gap' },
    { n: 'The Palm From Afar', s: 'Far Palm', snd: 'holy', d: 'Buddha\u2019s golden hand comes down where you point and holds whoever is under it.', cd: 5.5, cost: 35, wind: .12, dur: .6, aim: 'spot', range: 9.5, radius: 3.8, ai: 'zone' },
    { n: 'The Bell Stays', s: 'Bell Stays', snd: 'bell', d: 'Set the bell down in front of you. It tolls four times: foes are hurt and slowed, and you and your friends are healed.', cd: 8.5, cost: 40, wind: .2, dur: .5, aim: 'self', range: 5, radius: 5.2, ai: 'zone', aid: { k: 'heal', r: .6 } },
    { n: 'A Roof Against Heaven', s: 'The Roof', snd: 'gong', d: 'The great bell comes down over you and your friends. For 2 seconds nothing can harm anyone under it. Then it rises, heals them and hurls your foes away.', cd: 46, cost: 0, wind: .2, dur: .9, aim: 'self', range: 6, radius: 6, ai: 'ultnear', aid: { k: 'heal', r: 0 } }],
  sha: [
    { n: 'Nine Hungry Mouths', s: 'Mouths', snd: 'bone', d: 'Throw all nine skulls at once. They spread out, bite, and slow whoever they catch.', cd: 6.5, cost: 30, wind: .12, dur: .45, aim: 'cone', range: 9.5, angle: .62, ai: 'dmg' },
    { n: 'The River Remembers', s: 'Whirlpool', snd: 'water', d: 'A whirlpool opens where you point, drags foes to its heart, bursts, and leaves the river behind.', cd: 9, cost: 34, wind: .2, dur: .5, aim: 'spot', range: 9, radius: 4.4, ai: 'zone' },
    { n: 'Both Banks at Once', s: 'Both Banks', snd: 'water', d: 'Water bursts out all around you. It throws foes back and leaves a shield on you and every friend it reaches. The river stays.', cd: 7.5, cost: 26, wind: .08, dur: .5, aim: 'self', range: 5.4, radius: 5.4, ai: 'near', aid: { k: 'shield', r: 0 } },
    { n: 'Where the Crystal Cup Broke', s: 'The Cup', snd: 'water', d: 'The sea stands up in a column. It lifts everyone inside, holds them there, and drops them.', cd: 46, cost: 0, wind: .35, dur: .9, aim: 'spot', range: 11, radius: 5.2, ai: 'ultspot' }],
  bajie: [
    { n: 'Nine Teeth, One Swing', s: 'Nine Teeth', snd: 'boom', d: 'Rake everything around you in one great swing. The cuts go on hurting.', cd: 7, cost: 22, wind: .24, dur: .6, aim: 'self', range: 4.4, radius: 4.6, ai: 'near' },
    { n: 'Second Supper', s: 'Supper', snd: 'heal', d: 'Eat until nothing hurts: one huge shield for you, and a smaller one for each friend beside you.', cd: 12.5, cost: 28, wind: .1, dur: .7, aim: 'self', range: 0, ai: 'heal', aid: { k: 'shield', r: 7 } },
    { n: 'Carry Me, Little Wife', s: 'Carry Me', snd: 'dash', d: 'A heavy hop, over walls too. Whoever you land on is knocked flat.', cd: 10, cost: 25, wind: .08, dur: .6, aim: 'spot', range: 9, radius: 3.6, ai: 'gap', hit: 1 },
    { n: 'Downhill All the Way', s: 'Downhill', snd: 'dash', d: 'Swell to the size of a hill and roll down the lane, over everyone.', cd: 45, cost: 0, wind: .25, dur: 1.5, aim: 'dash', range: 18, width: 5, ai: 'ultline' }],
  dragon: [
    { n: 'A Handful of Hail', s: 'Hail', snd: 'ice', d: 'Five splinters of ice spread out in front of you. Up close, several hit at once.', cd: 5, cost: 20, wind: .14, dur: .4, aim: 'cone', range: 10.5, angle: .42, ai: 'dmg' },
    { n: 'A Small Cloud of My Own', s: 'My Cloud', snd: 'water', d: 'A rain cloud follows you for 4 seconds and carries you along faster. It hurts foes near you and heals you and your friends.', cd: 8, cost: 28, wind: .1, dur: .4, aim: 'self', range: 5, radius: 4.8, ai: 'near', reach: 7.5, aid: { k: 'heal', r: 1.4 } },
    { n: 'Eagle\u2019s Grief Stream', s: 'Stream', snd: 'water', d: 'Sink into the water and rise further on. Nobody sees you on the way, and the pool you leave behind slows them.', cd: 10, cost: 20, wind: 0, dur: .35, aim: 'dash', range: 8.5, width: 0, ai: 'flee' },
    { n: 'Four Seas, One Family', s: 'Four Seas', snd: 'roar', d: 'Your uncles, the four Dragon Kings, answer. For 3 seconds spears of ice as tall as trees fall where you point.', cd: 46, cost: 0, wind: .35, dur: .9, aim: 'spot', range: 13, radius: 6.2, ai: 'ultspot' }],
  fan: [
    { n: 'Come Here, Then', s: 'Come Here', snd: 'wind', d: 'Beat the fan towards yourself. Everyone in front is dragged closer and slowed, and your friends get the wind at their backs.', cd: 7, cost: 22, wind: .16, dur: .45, aim: 'cone', range: 9, angle: .6, ai: 'dmg', aid: { k: 'haste', r: 9 } },
    { n: 'A Wife\u2019s Last Word', s: 'Last Word', snd: 'wind', d: 'The whirlwind stays with you and circles for 5 seconds, throwing back whoever comes near. It quickens your steps too.', cd: 8, cost: 26, wind: .1, dur: .45, aim: 'self', range: 5, radius: 4.8, ai: 'near', reach: 7 },
    { n: 'Leaf on a High Wind', s: 'High Wind', snd: 'wind', d: 'Rise on the leaf, over walls and heads, and come down with a gust that throws foes back.', cd: 8.5, cost: 20, wind: 0, dur: .5, aim: 'spot', range: 9.5, radius: 3.2, ai: 'flee' },
    { n: 'Eighty-Four Thousand Li', s: 'The Storm', snd: 'wind', d: 'One storm, as tall as a mountain. It drags everyone in, spins them round, and throws them as far as the wind goes.', cd: 46, cost: 0, wind: .4, dur: .9, aim: 'spot', range: 12, radius: 6, ai: 'ultspot' }],
  bull: [
    { n: 'Hell Has Three Doors', s: 'Three Doors', snd: 'fire', d: 'Three shorter cracks open side by side in front of you.', cd: 7.5, cost: 24, wind: .26, dur: .6, aim: 'cone', range: 8, angle: .62, ai: 'dmg' },
    { n: 'Old Blood, New Anger', s: 'Anger', snd: 'roar', d: 'Let it out. For 5 seconds you and the friends around you attack much faster and move quicker.', cd: 12, cost: 28, wind: .1, dur: .5, aim: 'self', range: 6, radius: 6, ai: 'near', aid: { k: 'haste', r: 7 } },
    { n: 'Come Along, Little Brother', s: 'Come Along', snd: 'dash', d: 'Catch the first hero you reach on your horns, carry them with you, and throw them down.', cd: 10.5, cost: 24, wind: .12, dur: .6, aim: 'dash', range: 9.5, width: 2.2, ai: 'gap', hit: 1 },
    { n: 'The Great White Bull', s: 'White Bull', snd: 'fire', d: 'Show your true size for 7 seconds. The ground burns wherever you walk.', cd: 46, cost: 0, wind: .35, dur: .8, aim: 'self', range: 5, radius: 4.8, ai: 'ultnear' }],
  bone: [
    { n: 'A Fence of Ribs', s: 'Ribs', snd: 'bone', d: 'Ribs shoot up in a ring around you, hold whoever they catch and leave two marks of rot.', cd: 7, cost: 20, wind: .16, dur: .5, aim: 'self', range: 4.6, radius: 4.8, ai: 'near' },
    { n: 'Three Small Souls', s: 'Three Souls', snd: 'ghost', d: 'Three skulls hunt three victims. Each brings back a little life and leaves its foe weaker, with a mark of rot.', cd: 6.5, cost: 20, wind: .14, dur: .4, aim: 'line', range: 12.5, width: 1.4, ai: 'dmg' },
    { n: 'Three Funerals', s: 'Funerals', snd: 'ghost', d: 'Slip away and leave a false body. When it is struck down or falls apart, it bursts and leaves two marks of rot.', cd: 11, cost: 20, wind: 0, dur: .3, aim: 'dash', range: 7.5, width: 0, ai: 'flee' },
    { n: 'Every Grave on the Ridge', s: 'Graves', snd: 'bone', d: 'Bones fly out of every grave and circle you for 5 seconds, cutting, draining and rotting everyone near. You move faster while they do.', cd: 46, cost: 0, wind: .3, dur: .7, aim: 'self', range: 5, radius: 5.8, ai: 'ultnear', reach: 7 }],
};
for (const h in ALTS) for (const a of ALTS[h]) a.alt = 1;

/* a hero's own ability list: D is the shared hero, or a copy with some abilities swapped */
const kitOf = (D, id, kit) => kit && kit.some(k => k) ? Object.assign({}, D, { ab: D.ab.map((a, i) => kit[i] ? ALTS[id][i] : a) }) : D;

/* ---------------- charms and sets ----------------
   A charm is won by beating one of its set's two bosses on Hard. Two pieces of a set give the first bonus, three the second. */
const CHARMS = {
  furnace: { n: 'Ember of Laozi\u2019s Furnace', d: 'Abilities hit 4% harder', f: u => { u.powB += .04; } },
  mountain: { n: 'Pebble of Five Finger Mountain', d: '4% more health', f: u => { u.maxB += .04; } },
  beast: { n: 'Claw of the Tiger Vanguard', d: 'Attacks hit 4% harder', f: u => { u.atkB += .04; } },
  heaven: { n: 'Pass to the South Gate', d: 'Abilities recharge 4% faster', f: u => { u.cdB += .04; } },
  under: { n: 'Page from the Book of the Dead', d: 'Heal for 3% of the damage you deal', f: u => { u.ls += .03; } },
};
const SETS = {
  furnace: { n: 'The Furnace', c: '#ff8a3a', head: 'flame', back: 'desert', two: 'Your burns hurt half as much again', three: 'Burning foes explode when they die', f: u => { } },
  mountain: { n: 'The Mountain', c: '#8fd0c8', head: 'snow', back: 'palace', two: '5% more health', three: 'Survive one killing blow each life', f: u => { u.maxB += .05; } },
  beast: { n: 'The Beast', c: '#e8b04a', head: 'bamboo', back: 'webs', two: 'Attack 5% faster', three: 'Your third blow strikes twice', f: u => { u.asB += .05; } },
  heaven: { n: 'The Court of Heaven', c: '#ffd76a', head: 'market', back: 'court', two: 'Abilities recharge 5% faster', three: 'A dodge makes your slowest ability ready again', f: u => { u.cdB += .05; } },
  under: { n: 'The Underworld', c: '#8ad0ff', head: 'hell', back: 'terrace', two: 'Heal for 3% more of the damage you deal', three: 'Fight on for 3 seconds after you die', f: u => { u.ls += .03; } },
};
/* which set do these pieces make? gear = [arena ids], charm = set id. Returns { id, n } with n = 2 or 3 pieces, or null */
const setOf = (gear = [], charm = null) => { for (const id in SETS) { const S = SETS[id], n = gear.includes(S.head) + gear.includes(S.back) + (charm === id); if (n > 1) return { id, n }; } return null; };
const STREAKS = { 3: 'Trouble in heaven', 5: 'Unbound', 8: 'Older than the stones' }, MULTI = { 2: 'Two at one blow', 3: 'Three at one blow' };

Object.assign(Sim.prototype, {
  /* the player's trophies, charm and set. Called once, when the match is set up */
  equip(u, gear, charm) {
    for (const g of gear) if (TROPHIES[g]) TROPHIES[g].f(u); if (CHARMS[charm]) CHARMS[charm].f(u); const S = setOf(gear, charm); if (S) { SETS[S.id].f(u); u.set2 = S.id; if (S.n > 2) u.set3 = S.id; } this.restat(u); u.hp = u.max;
  },
  /* a killing blow on somebody whose set has an answer to it. True when they live on */
  cheat(e, S) {
    if (e.set3 === 'mountain' && !e.saved) { e.saved = 1; e.hp = e.max * .25; e.st = newSt({ inv: 1.1 }); e.dots = []; this.emit('fx', { n: 'saved', u: e.id, x: e.x, z: e.z, d: e.dir, team: e.team }); return true; }
    if (e.set3 === 'under' && !e.saved) { e.saved = 1; e.hp = 1; e.st = newSt({ inv: 3.2 }); e.dots = []; e.ghostT = 3; e.killer = S; this.emit('fx', { n: 'lastwalk', u: e.id, x: e.x, z: e.z, d: e.dir, team: e.team }); return true; }
    return false;
  },
  /* kills in a row and close together. K = who did it, e = who fell */
  streaks(K, e) {
    const end = e.streak || 0; e.streak = 0; e.multi = 0; if (!K) return { end }; K.multi = this.t - (K.multiT ?? -99) < 9 ? (K.multi || 0) + 1 : 1; K.multiT = this.t; K.streak = (K.streak || 0) + 1; if (end >= 3) this.xp(K, 12 + 6 * Math.min(end, 8)); return { end, multi: K.multi, streak: K.streak };
  },
  /* who did most: blows, help and holding on */
  worth(u) { const s = u.stats; return u.k * 3 + u.as * 1.5 - u.d * 1.2 + u.dmgDone / 1300 + (s.heal + s.shield + s.guard) / 550 + s.hold / 9; },
  best(team) { return this.units.filter(u => u.kind === 'hero' && (team == null || u.team === team)).sort((a, b) => this.worth(b) - this.worth(a))[0]; },
  /* a false body that bursts */
  burst(u) { const B = u.boom; if (!B) return; u.boom = null; this.emit('fx', { n: 'funeral', u: u.owner.id, x: u.x, z: u.z, r: B.r, d: 0, team: u.team }); this.circle(u.owner, u.x, u.z, B.r, B.o); },

  /* ---------- the second version of ability i goes off ---------- */
  fireAlt(u, i, c) {
    const { d, x, z } = c, a = u.D.ab[i], p = this.pow(u), F = (n, o = {}) => this.emit('fx', Object.assign({ n, u: u.id, x: u.x, z: u.z, d, team: u.team }, o)), ab = i === 3 ? 2 : 1, ok = () => !u.dead && !this.over, S = Math.sin(d), C = Math.cos(d);
    const leap = (h, t, end) => { const D = Math.max(1.5, hyp(x - u.x, z - u.z)); this.dash(u, Math.atan2(x - u.x, z - u.z), D, D / t, { h, cloud: 0, end }); };
    const spread = (n, half, o) => { const cap = new Map(); for (let k = 0; k < n; k++) this.proj(Object.assign({ src: u, team: u.team, x: u.x + S * .6, z: u.z + C * .6, dir: d + (n > 1 ? lerp(-half, half, k / (n - 1)) : 0), cap, most: 3 }, o)); };
    const ALT = {
      wukong: [
        () => { F('whirlstaff', { r: a.radius }); for (const k of [0, 1]) this.after(.1 + k * .3, () => ok() && this.circle(u, u.x, u.z, a.radius, { dmg: 48 * p, kb: k ? 2.2 : .5, ab, big: k })); },
        () => { F('onehair', { x: u.x + S * 1.8, z: u.z + C * 1.8 }); this.unit({ kind: 'pet', hid: 'wukong', D: u.D, owner: u, team: u.team, lvl: u.lvl, life: 9, x: u.x + S * 1.8, z: u.z + C * 1.8, dir: d, hp: u.max * .5, max: u.max * .5, spd: 7.2, r: .85, scale: 1.6, atk: this.atkd(u) * .66, res: 0, boons: [] }); },
        () => { F('thief'); const top = u.max * .12; this.dash(u, d, a.range, 28, { w: a.width, ghost: 1, o: { dmg: 72 * p, ab, look: 'wukong' }, onHit: e => { F('stolen', { x: e.x, z: e.z }); this.shield(u, Math.min(top, Math.max(0, u.sh) + u.max * (e.kind === 'hero' ? .06 : .015)), 3); } }); },
        () => { F('giant'); u.st.giant = 7; this.shield(u, u.max * .22, 7); for (let k = 0; k < 3; k++) this.after(.3 + k * .6, () => { if (!ok()) return; F('stamp', { x: u.x, z: u.z, r: a.radius, k }); this.circle(u, u.x, u.z, a.radius, { dmg: (k > 1 ? 98 : 74) * p, air: .5, ab, big: 1, look: 'wukong' }); }); }],
      tang: [
        () => { F('footsteps', { len: a.range }); this.dash(u, d, a.range, 28, { w: a.width, o: { dmg: 50 * p, ab, look: 'tang' }, ghost: 1, onHit: e => this.heal(u, u.max * (e.kind === 'hero' ? .045 : .013)) }); },
        () => { F('mark', { x, z, r: a.radius, t: .42, foe: 1 }); F('palm', { x, z, r: 4.3 }); this.after(.4, () => { this.circle(u, x, z, a.radius, { dmg: 104 * p, stun: .5, ab, big: 1, look: 'tang' }); }); },
        () => { const q = { x: u.x + S * 1.5, z: u.z + C * 1.5 }; pushIn(q, .3); this.zone({ src: u, team: u.team, x: q.x, z: q.z, look: 'belltower', r: a.radius, dur: 3.4, tick: 1, beat: 'belltoll', o: { dmg: 32 * p, slow: .25, slowT: .7, ab, look: 'tang' }, aidR: a.aid.r, aid: e => { this.aid(u, e, 'heal', (e === u ? 13 : 32) * p, 2); if (e !== u) this.aid(u, e, 'cleanse', 0, 2); } }); },
        () => { const X = u.x, Z = u.z, T = 2; F('bellroof', { x: X, z: Z, r: a.radius, t: T }); const under = () => [u, ...this.units.filter(e => e.kind === 'hero' && e.team === u.team && e !== u && !e.dead)].filter(e => hyp(e.x - X, e.z - Z) < a.radius + .5);
          this.after(.3, () => { this.circle(u, X, Z, a.radius, { dmg: 70 * p, kb: 3, kx: X, kz: Z, ab, big: 1, look: 'tang' }); for (const e of under()) e.st.inv = Math.max(e.st.inv || 0, T); }); this.after(.3 + T, () => { if (this.over) return; F('roofend', { x: X, z: Z, r: a.radius + 2 }); this.circle(u, X, Z, a.radius + 2, { dmg: 165 * p, kb: 4, kx: X, kz: Z, stun: .6, ab, big: 1, look: 'tang' }); for (const e of under()) this.aid(u, e, 'heal', (e === u ? 110 : 190) * p, 3); }); }],
      sha: [
        () => { F('mouths'); spread(9, .6, { spd: 17, range: a.range, r: .5, look: 'mouth', cover: 1, most: 4, o: { dmg: 46 * p, slow: .25, slowT: 1.2, ab } }); },
        () => { this.zone({ src: u, team: u.team, x, z, look: 'whirlpool', r: a.radius, dur: 2.1, tick: .3, o: { dmg: 12 * p, tug: .34, kx: x, kz: z, slow: .25, slowT: .4, ab }, end: Z => { F('poolburst', { x: Z.x, z: Z.z, r: a.radius }); this.circle(u, Z.x, Z.z, a.radius, { dmg: 58 * p, air: .55, ab, big: 1 }); this.pour(u, Z.x, Z.z, 3.8, 5, ab); } }); },
        () => { F('banks', { r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 72 * p, kb: 2.3, slow: .2, slowT: 1, ab, big: 1 }); this.shield(u, 80 * p, 3.5); for (const e of this.friends(u, a.radius + .6)) this.aid(u, e, 'shield', 110 * p, 2, 3.5); this.pour(u, u.x, u.z, 4.6, 5, ab); },
        () => { F('mark', { x, z, r: a.radius, t: .4, foe: 1 }); this.after(.4, () => { F('spout', { x, z, r: a.radius, t: 1.5 }); const L = this.foes(u, e => hyp(e.x - x, e.z - z) < a.radius + e.r); for (const e of L) this.hit(u, e, { dmg: 48 * p, air: 1.4, tug: .5, kx: x, kz: z, ab, big: 1 }); for (let k = 1; k < 5; k++) this.after(k * .3, () => this.circle(u, x, z, a.radius, { dmg: 22 * p, ab })); this.after(1.5, () => { F('spoutfall', { x, z, r: a.radius + 1 }); this.circle(u, x, z, a.radius + 1, { dmg: 92 * p, slow: .4, slowT: 2, ab, big: 1 }); this.pour(u, x, z, a.radius, 5, ab); }); }); }],
      bajie: [
        () => { F('rakespin', { r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 82 * p, burn: 16 * p, burnT: 3, slow: .25, slowT: 1.4, ab, big: 1 }); },
        () => { F('feast', { big: 1 }); this.shield(u, u.max * .4, 5); this.heal(u, u.max * .09); for (const e of this.friends(u, a.aid.r)) this.aid(u, e, 'shield', 92 * p, 1, 4); },
        () => { F('charge'); leap(3.8, .55, () => { F('pigdrop', { x: u.x, z: u.z, r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 100 * p, stun: .8, ab, big: 1 }); }); },
        () => { F('downhill', { len: a.range, w: a.width }); u.st.huge = 1.45; u.st.inv = 1.2; this.dash(u, d, a.range, 16, { w: a.width, roll: 1, dust: 1, o: { dmg: 220 * p, stun: 1.1, kb: 2.4, ab, big: 1 }, end: () => F('pigdrop', { x: u.x, z: u.z, r: 4 }) }); }],
      dragon: [
        () => { F('hail'); spread(5, a.angle, { spd: 26, range: a.range, r: .5, look: 'hail', cover: 1, o: { dmg: 50 * p, slow: .22, slowT: 1.1, ab } }); },
        () => { F('owncloud'); this.haste(u, .22, 4); this.zone({ src: u, team: u.team, follow: u, look: 'rain', r: a.radius, dur: 4, tick: .4, o: { dmg: 27 * p, slow: .2, slowT: .5, ab }, aidR: a.aid.r, aid: e => this.aid(u, e, 'heal', (e === u ? 15 : 27) * p, 1) }); },
        () => { F('sink'); this.zone({ src: u, team: u.team, x: u.x, z: u.z, look: 'puddle', r: 3.3, dur: 2.6, tick: .4, o: { dmg: 17 * p, slow: .42, slowT: .7, ab } }); u.st.hide = .8; this.haste(u, .3, 1.8); this.dash(u, d, a.range, 22, { under: 1, end: () => F('surface', { x: u.x, z: u.z }) }); },
        () => { F('fourseas', { x, z, r: a.radius, t: 3.2 }); for (let k = 0; k < 12; k++) this.after(.2 + k * .24, () => { if (this.over) return; const E = this.foes(u, e => e.kind !== 'tower' && e.kind !== 'core' && hyp(e.x - x, e.z - z) < a.radius), H = E.filter(e => e.kind === 'hero'), T = k % 2 && (H.length ? H : E)[this.rnd() * (H.length || E.length) | 0], w = this.rnd() * TAU, q = a.radius * .85 * Math.sqrt(this.rnd()), s = T ? { x: T.x, z: T.z } : { x: x + Math.sin(w) * q, z: z + Math.cos(w) * q };
          F('icespear', { x: s.x, z: s.z, r: 2.5, t: .34 }); this.after(.34, () => { this.circle(u, s.x, s.z, 2.5, { dmg: 62 * p, slow: .4, slowT: 1.3, ab, big: 1 }); }); }); }],
      fan: [
        () => { F('comehere', { r: a.range, half: a.angle }); this.cone(u, d, a.range, a.angle, { dmg: 98 * p, tug: .55, slow: .35, slowT: 1.5, ab, big: 1 }); for (const e of this.friends(u, a.aid.r)) this.aid(u, e, 'haste', .3, 0, 2.5); },
        () => { F('lastword'); this.haste(u, .2, 5); this.shield(u, u.max * .08, 4); this.zone({ src: u, team: u.team, follow: u, orbit: 3, spin: 4.6, look: 'twist', r: 2.4, dur: 5, tick: .22, o: { dmg: 35 * p, kb: 1.2, slow: .3, slowT: 1, ab } }); },
        () => { F('leaf'); leap(3.8, .5, () => { F('gustdown', { x: u.x, z: u.z, r: a.radius + 1 }); this.circle(u, u.x, u.z, a.radius, { dmg: 80 * p, kb: 2.8, ab, big: 1 }); this.haste(u, .2, 1.2); }); },
        () => { F('bigstorm', { x, z, r: a.radius, t: 2.5 }); this.zone({ src: u, team: u.team, x, z, look: 'none', r: a.radius, dur: 2.5, tick: .3, o: { dmg: 19 * p, tug: .4, kx: x, kz: z, slow: .3, slowT: .5, ab }, end: Z => { F('stormend', { x: Z.x, z: Z.z, r: a.radius }); this.circle(u, Z.x, Z.z, a.radius, { dmg: 128 * p, kb: 4.4, kx: Z.x, kz: Z.z, air: .8, ab, big: 1 }); } }); }],
      bull: [
        () => { F('threedoors', { len: a.range }); const at = [-.46, 0, .46]; for (let k = 0; k < 3; k++) this.after(k * .1, () => { const D = 1.9 + k * 2.4; for (const e of this.foes(u)) if (at.some(q => hyp(e.x - u.x - Math.sin(d + q) * D, e.z - u.z - Math.cos(d + q) * D) < 1.45 + e.r)) this.hit(u, e, { dmg: 86 * p, slow: .25, slowT: 1, ab, big: 1, look: 'fire' }); }); },
        () => { F('anger', { r: a.radius }); u.st.rage = 5; this.haste(u, .22, 5); this.shield(u, u.max * .1, 4); this.circle(u, u.x, u.z, 4, { dmg: 34 * p, ab }); for (const e of this.friends(u, a.aid.r)) { e.st.rage = 5; this.aid(u, e, 'haste', .2, 1, 5); } },
        () => { F('charge'); this.dash(u, d, a.range, 18, { w: a.width, fire: 1, o: { dmg: 58 * p, stun: .35, ab, big: 1 }, onHit: e => { if (e.kind === 'hero' && u.dash && !u.dash.grab) { u.dash.grab = e; e.casting = null; e.dash = null; } }, end: () => { F('throwdown', { x: u.x + S * 1.4, z: u.z + C * 1.4, r: 3 }); this.circle(u, u.x + S * 1.4, u.z + C * 1.4, 3, { dmg: 52 * p, air: .6, ab, big: 1, look: 'fire' }); } }); },
        () => { F('whitebull', { r: a.radius }); u.st.giant = 7; this.shield(u, u.max * .12, 6); this.circle(u, u.x, u.z, a.radius + .6, { dmg: 66 * p, air: .6, ab, big: 1, look: 'fire' }); this.zone({ src: u, team: u.team, follow: u, look: 'embers', r: a.radius, dur: 7, tick: .5, o: { dmg: 11 * p, slow: .12, slowT: .6, ab, look: 'fire' } }); }],
      bone: [
        () => { F('ribs', { r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 66 * p, rot: 2, root: 1, ab, big: 1 }); },
        () => { const L = this.foes(u, e => dist(u, e) < a.range && e.kind !== 'tower' && e.kind !== 'core' && this.attackable(e) && !this.unseen(e) && Math.abs(angDiff(Math.atan2(e.x - u.x, e.z - u.z), d)) < 1.3).sort((q, w) => dist(u, q) - (q.kind === 'hero' ? 6 : 0) - dist(u, w) + (w.kind === 'hero' ? 6 : 0)), cap = new Map(); for (let k = 0; k < 3; k++) this.proj({ src: u, team: u.team, x: u.x + S * .6, z: u.z + C * .6, dir: d + (k - 1) * .55, spd: 14, cover: 1, range: a.range + 5, r: .6, look: 'soul', home: L[k % Math.max(1, L.length)] || null, turn: 7, cap, most: 2, o: { dmg: 46 * p, rot: 1, heal: .65, weak: 1.8, ab } }); },
        () => { F('disguise'); this.unit({ kind: 'pet', hid: 'bone', D: u.D, owner: u, team: u.team, lvl: u.lvl, life: 2.6, decoy: 1, boom: { r: 3.8, o: { dmg: 62 * p, rot: 2, slow: .4, slowT: 1.5, ab, big: 1, look: 'bone' } }, x: u.x, z: u.z, dir: u.dir, hp: u.max * .14, max: u.max * .14, spd: 0, r: .5, atk: 0, res: 0, boons: [] }); u.st.hide = .9; u.st.inv = .4; this.haste(u, .3, 1.4); this.dash(u, d, a.range, 26, { ghost: 1 }); },
        () => { F('graves', { r: a.radius }); this.shield(u, u.max * .22, 5); this.haste(u, .2, 5); this.zone({ src: u, team: u.team, follow: u, look: 'bonestorm', r: a.radius, dur: 5, tick: .4, o: { dmg: 26 * p, rot: 1, heal: .4, slow: .22, slowT: .6, ab, look: 'bone' } }); }],
    };
    ALT[u.hid][i]();
  },
});
Object.assign(Sim, { ALTS, CHARMS, SETS, setOf, STREAKS, MULTI });
