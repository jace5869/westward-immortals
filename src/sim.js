/* ============================================================
   SIM — match rules, heroes' abilities and CPU players.
   No graphics in here: the renderer reads units and drains events.
   Team 0 starts at +z and marches towards -z. Facing = (sin d, cos d).
   ============================================================ */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const other = (t) => 1 - t, fwd = (team) => team === 0 ? -1 : 1;

/* Arenas. Lane length is shared so every map plays to the same clock; width, shape and the
   local rule (gim) are what change. hw = lane half-width, mid = extra width at the centre,
   pk = side pockets by the outer guardians. */
const BASE = { core: 44, towers: [14, 29], end: 55, peach: 13.5, baseR: 13 };
const MAPS = [
  { id: 'terrace', name: 'Cloud Terrace', short: 'Terrace', d: 'A sunset road between two pagodas. No tricks, just the fight.', hw: 8.5, mid: 7.5, pk: 0 },
  { id: 'flame', name: 'Flaming Mountains', short: 'Flame', d: 'The ground cracks open. Step off the glowing rings before they erupt.', hw: 7.6, mid: 8.4, pk: -.7, gim: 'vents' },
  { id: 'palace', name: 'Dragon King\u2019s Palace', short: 'Palace', d: 'Under the East Sea. Side currents carry you 30% faster.', hw: 9.6, mid: 6.4, pk: 0, gim: 'current' },
  { id: 'bamboo', name: 'Bamboo Moon', short: 'Bamboo', d: 'A night forest. Stand in the thickets and enemies lose sight of you.', hw: 8.6, mid: 7.4, pk: 3.4, gim: 'brush' },
  { id: 'court', name: 'Court of the Jade Emperor', short: 'Heaven', d: 'White jade above the clouds. Cloud pads throw you up the lane.', hw: 8.2, mid: 7.8, pk: 3.8, gim: 'pads' },
  { id: 'desert', name: 'Five Finger Desert', short: 'Desert', d: 'Sandstorms roll in. While one blows, nobody can hit anything far away.', hw: 9.8, mid: 6.2, pk: 0, gim: 'storm' },
  { id: 'snow', name: 'Frozen Pass', short: 'Snow', d: 'The middle of the lane is a frozen lake. You slide on it, and so does everyone else.', hw: 8.4, mid: 8.4, pk: 1.6, gim: 'ice' },
  { id: 'webs', name: 'Cave of Silken Webs', short: 'Webs', d: 'Webs cling to your legs and slow you badly. Attack next to one to cut it down.', hw: 7.9, mid: 8.3, pk: 2.6, gim: 'webs' },
  { id: 'market', name: 'Lantern Night Market', short: 'Market', d: 'Strike a powder keg to light the fuse. It only hurts the other team.', hw: 9, mid: 7, pk: 2.8, gim: 'kegs' },
  { id: 'hell', name: 'Court of the Ten Kings', short: 'Hell', d: 'The fallen leave their souls behind. Take an enemy soul for health and speed. Touch a friend\u2019s to bring them back sooner.', hw: 8, mid: 8, pk: .8, gim: 'souls' },
].map(m => Object.assign({}, BASE, m));
const spot4 = (x, z, r, more = []) => [[-x, z], [x, z], [-x, -z], [x, -z], ...more].map(([x, z]) => ({ x, z, r }));
MAPS[7].webs = spot4(5.2, 21.5, 2.1, [[-6.4, 7.5], [6.4, -7.5], [0, 9.5], [0, -9.5], [-9.5, -3], [9.5, 3]]);
MAPS[8].kegs = spot4(6.6, 21.5, .6, [[-5.4, 7.2], [5.4, -7.2], [5.4, 7.2], [-5.4, -7.2]]);
MAPS[3].brush = [[-10.3, 21.5], [10.3, 21.5], [-10.3, -21.5], [10.3, -21.5], [-8.6, 5.6], [8.6, -5.6]].map(([x, z]) => ({ x, z, r: 2.5 }));
MAPS[4].pads = [[-10.4, 21.5], [10.4, 21.5], [-10.4, -21.5], [10.4, -21.5]].map(([x, z]) => ({ x, z, r: 1.35 }));
let MAP = MAPS[0]; const setMap = (id) => (MAP = MAPS.find(m => m.id === id) || MAPS[0]);
function halfWidth(z) {
  const a = Math.abs(z);
  let w = MAP.hw + MAP.mid * smooth(1.35 - a / 9) + MAP.pk * smooth(1.5 - Math.abs(a - 21.5) / 4);
  if (a > MAP.core - MAP.baseR) w = Math.max(w, Math.sqrt(Math.max(0, MAP.baseR ** 2 - (a - MAP.core) ** 2)));
  return w;
}

/* Tuning knobs: these set how long a match runs. */
const TUNE = {
  waveEvery: 15, towerHp: [1750, 2100], coreHp: 3300,
  surgeAt: 150, decreeAt: 300,
  structMul: (t) => { const K = [[0, .3], [50, .42], [110, .62], [165, 1.12], [200, 2.8], [235, 6.5], [270, 13]]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return 13; },
  levelXp: (l) => 55 + 24 * l, maxLevel: 15,
  /* CPU opponents. think = seconds between decisions, err = aim error, dmg / hp = their strength,
     toYou = damage the player takes, focus = how reluctant they are to gang up on the player,
     ally = your CPU team-mates' damage, wall = how fast enemy guardians fall early on (keeps easy
     wins from ending in two minutes). */
  diff: [ // easy, normal, hard
    { think: .65, err: .45, dmg: .68, hp: .86, dodge: .05, cast: .3, toYou: .68, focus: 6, ally: .88, wall: [.34, .15] },
    { think: .48, err: .3, dmg: .8, hp: .93, dodge: .14, cast: .45, toYou: .84, focus: 3, ally: .92, wall: [.62, .36],
      team: { think: .4, cast: .55, dmg: .86, hp: .98, toYou: .92, ally: .88, wall: [.62, .48] } }, // team games had no resistance at all
    { think: .3, err: .18, dmg: .89, hp: 1, dodge: .32, cast: .7, toYou: .9, focus: 1, ally: .92, wall: [.9, .8] }],
  duel: { dragon: 1.36, fan: 1.26, bone: 1.08 }, // the fragile casters get extra health when nobody can stand in front of them
  allySkill: { think: .28, err: .15, dodge: .4, cast: .8 },
};

const BOONS = [
  { id: 'hp', n: 'Peach of Longevity', d: '+20% health', f: u => { u.maxB += .2; } },
  { id: 'pow', n: 'Golden Fillet', d: '+18% ability power', f: u => { u.powB += .18; } },
  { id: 'atk', n: 'Black Iron of the East Sea', d: '+20% attack damage', f: u => { u.atkB += .2; } },
  { id: 'spd', n: 'Cloud-Treading Boots', d: '+12% movement', f: u => { u.spdB += .12; } },
  { id: 'cd', n: 'Heart Sutra', d: 'Abilities recharge 20% faster', f: u => { u.cdB += .2; } },
  { id: 'ls', n: 'Vermilion Talisman', d: 'Heal for 12% of damage dealt', f: u => { u.ls += .12; } },
  { id: 'burn', n: 'Sacred Ember', d: 'Attacks set foes alight', f: u => { u.burn += 1; } },
  { id: 'dr', n: 'Tortoise Shell', d: 'Take 12% less damage', f: u => { u.dr = 1 - (1 - u.dr) * .88; } },
  { id: 'as', n: 'Tiger-Skin Wraps', d: '+22% attack speed', f: u => { u.asB += .22; } },
  { id: 'siege', n: 'Heaven-Breaking Drum', d: '+35% damage to guardians', f: u => { u.siege += .35; } },
];

/* ---------------- Hero roster ----------------
   range <= 3.5 is melee. res: 'spirit' heroes (the monks) build resource
   by hitting things and spend it freely on short cooldowns. */
const HEROES = {
  wukong: {
    name: 'Sun Wukong', zh: '孫悟空', title: 'The Monkey King', role: 'Skirmisher', res: 'qi', hp: 880, hpL: 74, atk: 60, atkL: 6, spd: 6.7, as: .52, range: 3.1, arc: 1.15, lunge: 1.4, col: '#ffc53d', dr: .1,
    passive: ['Stone-Born', 'Dropping below 30% health hardens you, granting a shield. Once every 35s.'],
    ab: [
      { n: 'Sea-Splitter', d: 'Tell the staff to grow. It shoots out the length of the lane and shoves whatever it meets.', cd: 6, cost: 22, wind: .16, dur: .5, aim: 'line', range: 12, width: 1.5, ai: 'dmg' },
      { n: 'A Fistful of Kings', d: 'Pluck a tuft of hair and blow: three more Monkey Kings fight for 7 seconds.', cd: 14, cost: 30, wind: .2, dur: .45, aim: 'self', range: 9, ai: 'summon' },
      { n: 'Leap to World\u2019s Edge', d: 'Somersault to a spot on your cloud and slam down, slowing foes.', cd: 9, cost: 22, wind: .05, dur: .7, aim: 'spot', range: 10, radius: 3.2, ai: 'gap' },
      { n: 'The Pillar That Pinned the Sea', d: 'Grow into a giant for 7 seconds and bring down the staff that once held the ocean floor. It crushes the whole lane.', cd: 46, cost: 0, wind: .3, dur: 1.15, aim: 'line', range: 22, width: 4.6, ai: 'ultline' }],
  },
  tang: {
    name: 'Tang Sanzang', zh: '唐三藏', title: 'The Golden Cicada', role: 'Monk', res: 'spirit', hp: 780, hpL: 62, atk: 40, atkL: 4.4, spd: 6.5, as: .36, range: 2.9, arc: 1.2, lunge: 4.2, col: '#ffd873',
    passive: ['Cicada\u2019s Grace', 'You and nearby allies steadily regain health.'],
    ab: [
      { n: 'Sandals of Thunder', d: 'Dash straight through your enemies, striking each one. Very short recharge.', cd: 2.6, cost: 20, wind: 0, dur: .3, aim: 'dash', range: 7.5, width: 1.7, ai: 'gap' },
      { n: 'The Palm No One Leaves', d: 'Drag in everyone around you, then Buddha\u2019s golden hand comes down on them. It once held the Monkey King for five hundred years.', cd: 5, cost: 35, wind: .1, dur: .7, aim: 'self', range: 6.5, radius: 6.5, ai: 'pull' },
      { n: 'Cold Mountain Bell', d: 'Strike a bell of golden light; its peal rolls forward as a wave.', cd: 4, cost: 40, wind: .22, dur: .55, aim: 'line', range: 11, width: 3.2, ai: 'dmg' },
      { n: 'Nine Tolls for the Wicked', d: 'A temple bell the size of a hall drops from the sky. Your shadows strike it eight times, and Buddha\u2019s palm breaks it on the ninth. You cannot be harmed.', cd: 44, cost: 0, wind: .2, dur: 1.9, aim: 'spot', range: 9, radius: 6, ai: 'ultspot' }],
  },
  sha: {
    name: 'Sha Wujing', zh: '沙悟淨', title: 'Friar of the Flowing Sands', role: 'Monk', res: 'spirit', hp: 830, hpL: 68, atk: 42, atkL: 4.3, spd: 6.3, as: .46, range: 3.2, arc: 1.4, lunge: 2.6, col: '#3f9bff',
    passive: ['General of the Broken Cup', 'The more Spirit you hold, the less damage you take, up to 25%.'],
    ab: [
      { n: 'The Nine Who Came Before', d: 'The skulls of nine past pilgrims leave your necklace and circle you for 5 seconds.', cd: 6, cost: 35, wind: .05, dur: .4, aim: 'self', range: 4, radius: 3.6, ai: 'near' },
      { n: 'Where No Feather Floats', d: 'Open a sinking pit that slows, then holds, whoever stands in it.', cd: 6, cost: 35, wind: .2, dur: .5, aim: 'spot', range: 9, radius: 3.8, ai: 'zone' },
      { n: 'Drowned Man\u2019s Stride', d: 'Surge forward as a wave, knocking foes aside and healing you per foe hit.', cd: 4.5, cost: 25, wind: 0, dur: .4, aim: 'dash', range: 8, width: 2, ai: 'gap' },
      { n: 'The River With No Far Shore', d: 'Call the whole river. A towering wave, and the giant who lives in it, carry enemies away.', cd: 46, cost: 0, wind: .45, dur: .9, aim: 'line', range: 22, width: 6, ai: 'ultline' }],
  },
  bajie: {
    name: 'Zhu Bajie', zh: '豬八戒', title: 'Marshal of the Heavenly Canopy', role: 'Tank', res: 'qi', hp: 1040, hpL: 94, atk: 60, atkL: 5.6, spd: 6, as: .68, range: 3.2, arc: 1.3, lunge: 1, col: '#ff8fa3', dr: .1,
    passive: ['Lard Armour', 'Take 10% less damage and heal quickly when out of a fight.'],
    ab: [
      { n: 'Plough the Battlefield', d: 'Hook the ground with your rake, dragging foes in front towards you.', cd: 7, cost: 22, wind: .22, dur: .6, aim: 'cone', range: 6.5, angle: .75, ai: 'dmg' },
      { n: 'A Hundred Buns, No Regrets', d: 'Wolf down steamed buns: heal over 2 seconds and gain a shield.', cd: 12, cost: 28, wind: .1, dur: .7, aim: 'self', range: 0, ai: 'heal' },
      { n: 'Runaway Bridegroom', d: 'Barrel forward, bowling over everything in the way and stunning briefly.', cd: 10, cost: 25, wind: .12, dur: .6, aim: 'dash', range: 9.5, width: 2.1, ai: 'gap' },
      { n: 'Heaven Drops a Pig', d: 'Leap out of sight, swell to the size of a hill, and land belly-first. Long stun.', cd: 45, cost: 0, wind: .1, dur: 1.1, aim: 'spot', range: 12, radius: 5.6, ai: 'ultspot' }],
  },
  dragon: {
    name: 'Bai Longma', zh: '白龍馬', title: 'White Dragon Prince', role: 'Mage', res: 'qi', hp: 620, hpL: 48, atk: 39, atkL: 3.9, spd: 6.4, as: .62, range: 9.5, col: '#8fe6ff', shot: 'water',
    passive: ['Third Prince\u2019s Temper', 'Every third attack splashes nearby foes.'],
    ab: [
      { n: 'Winter\u2019s Antler', d: 'Hurl a piercing antler of ice that slows everything it passes through.', cd: 5, cost: 20, wind: .16, dur: .42, aim: 'line', range: 15, width: 1.3, ai: 'dmg' },
      { n: 'The Burned Pearl Weeps', d: 'The pearl you once set alight calls a cloudburst over an area.', cd: 8, cost: 30, wind: .2, dur: .5, aim: 'spot', range: 11, radius: 3.6, ai: 'zone' },
      { n: 'Nobody\u2019s Horse', d: 'Gallop as a rush of water, then keep running at high speed.', cd: 10, cost: 20, wind: 0, dur: .35, aim: 'dash', range: 7, width: 1.4, ai: 'flee' },
      { n: 'The Horse Was a Dragon', d: 'Drop the disguise. Your real body tears down the lane through everyone in it.', cd: 46, cost: 0, wind: .5, dur: .9, aim: 'line', range: 28, width: 4.4, ai: 'ultline' }],
  },
  fan: {
    name: 'Princess Iron Fan', zh: '鐵扇公主', title: 'Lady of Palm-Leaf Cave', role: 'Controller', res: 'qi', hp: 700, hpL: 56, atk: 50, atkL: 5, spd: 6.6, as: .58, range: 9.5, col: '#5fe0a8', shot: 'wind',
    passive: ['Wind at Her Heels', 'Landing an ability on a foe quickens your steps.'],
    ab: [
      { n: 'Begone, Monkey', d: 'One beat of the fan throws back everyone in front of you.', cd: 7, cost: 22, wind: .16, dur: .45, aim: 'cone', range: 8, angle: .6, ai: 'dmg' },
      { n: 'A Wife\u2019s Opinion', d: 'Send out a wandering whirlwind that lifts foes off their feet.', cd: 8.5, cost: 28, wind: .18, dur: .5, aim: 'line', range: 14, width: 2.6, ai: 'dmg' },
      { n: 'Leaf Under the Tongue', d: 'Ride a leaf in any direction and leave a cutting breeze behind.', cd: 9, cost: 20, wind: 0, dur: .45, aim: 'dash', range: 8, width: 1.6, ai: 'flee' },
      { n: 'Forty-Nine Beats of the Fan', d: 'The true fan opens, taller than a temple. Each beat blows foes further down the lane.', cd: 46, cost: 0, wind: .4, dur: .9, aim: 'cone', range: 16, angle: .62, ai: 'ultline' }],
  },
  bull: {
    name: 'Bull Demon King', zh: '牛魔王', title: 'Great Sage Who Pacifies Heaven', role: 'Tank', res: 'qi', hp: 960, hpL: 85, atk: 56, atkL: 5.2, spd: 6, as: .74, range: 3.4, arc: 1.25, lunge: 1.2, col: '#ff5a36', dr: .06,
    passive: ['Sees Only Red', 'Attack faster the more hurt you are.'],
    ab: [
      { n: 'Crack Hell\u2019s Roof', d: 'Your axe opens a molten crack that erupts down its length.', cd: 7, cost: 24, wind: .28, dur: .6, aim: 'line', range: 11, width: 2, ai: 'dmg' },
      { n: 'Roar of Seven Sages', d: 'A roar stuns those close by and wraps you in a shield.', cd: 12, cost: 28, wind: .15, dur: .6, aim: 'self', range: 5, radius: 5, ai: 'near' },
      { n: 'Meet the Horns', d: 'Lower your horns, charge and toss whoever you hit.', cd: 10, cost: 24, wind: .12, dur: .5, aim: 'dash', range: 9, width: 2, ai: 'gap' },
      { n: 'Eight Hundred Miles of Fire', d: 'Raise the burning mountain under your enemies. It erupts, then keeps burning.', cd: 46, cost: 0, wind: .4, dur: .8, aim: 'spot', range: 11, radius: 5.6, ai: 'ultspot' }],
  },
  bone: {
    name: 'White Bone Spirit', zh: '白骨精', title: 'Lady of White Tiger Ridge', role: 'Mage', res: 'qi', hp: 650, hpL: 50, atk: 44, atkL: 4.4, spd: 6.5, as: .58, range: 9.5, col: '#c79bff', shot: 'bone',
    passive: ['A Thousand Years Hungry', 'Recover health whenever something dies near you.'],
    ab: [
      { n: 'Graveyard Bouquet', d: 'Bones burst from the ground in a line and pin foes in place.', cd: 7, cost: 24, wind: .2, dur: .45, aim: 'line', range: 11, width: 1.8, ai: 'dmg' },
      { n: 'Fetch Me a Soul', d: 'A skull hunts the nearest foe and brings back their life force.', cd: 6, cost: 22, wind: .14, dur: .4, aim: 'line', range: 13, width: 1.4, ai: 'dmg' },
      { n: 'Daughter, Mother, Father', d: 'Slip away and leave a false body behind to be struck instead.', cd: 11, cost: 22, wind: 0, dur: .3, aim: 'dash', range: 7.5, width: 0, ai: 'flee' },
      { n: 'White Tiger Ridge Feeds', d: 'A skeletal hand the size of a house closes on an area while the ridge itself bites down.', cd: 46, cost: 0, wind: .3, dur: .7, aim: 'spot', range: 12, radius: 5, ai: 'ultspot' }],
  },
};
const HERO_IDS = Object.keys(HEROES);

class Sim {
  constructor(o) {
    this.o = Object.assign({ hero: 'wukong', mode: 3, diff: 1, seed: 1, auto: false, map: 'terrace' }, o); setMap(this.o.map); this.df = Object.assign({}, TUNE.diff[this.o.diff], this.o.mode === 3 ? TUNE.diff[this.o.diff].team : null); this.warn = []; this.ventT = 11; this.stormT = 18; this.storm = 0; this.souls = []; this.webs = (MAP.webs || []).map(w => Object.assign({ up: true, t: 0 }, w)); this.kegs = (MAP.kegs || []).map(k => Object.assign({ up: true, t: 0, fuse: 0 }, k));
    this.t = 0; this.units = []; this.projs = []; this.zones = []; this.timers = []; this.ev = []; this.id = 1; this.s = this.o.seed * 7919 + 13;
    this.over = null; this.kills = [0, 0]; this.wardT = [0, 0]; this.waveT = 2.5; this.waveN = 0; this.surged = false;
    this.peaches = [-1, 1].map(s => ({ x: s * MAP.peach, z: 0, up: false, t: 22 }));
    for (const team of [0, 1]) {
      const f = -fwd(team);
      MAP.towers.forEach((z, i) => this.struct('tower', team, f * z, i));
      this.struct('core', team, f * MAP.core, 2);
    }
    const n = this.o.mode, pool = HERO_IDS.filter(h => h !== this.o.hero).sort(() => this.rnd() - .5);
    let picks = this.o.picks || (() => { // even sides: avoid three soft mages together
      const soft = h => HEROES[h].range > 5, A = [this.o.hero], B = [];
      for (const T of [B, A, A, B, B]) { if (A.length + B.length >= n * 2) break; if (T.length >= n) continue; const want = T.filter(soft).length >= 1 ? h => !soft(h) : () => true; const i = Math.max(0, pool.findIndex(want)); T.push(pool.splice(i, 1)[0]); }
      while (A.length < n) A.push(pool.pop()); while (B.length < n) B.push(pool.pop()); return [A, B];
    })();
    if (this.o.practice && !this.o.picks) picks = [[this.o.hero], [picks[1][0], ...pool.slice(-2)]];
    picks.forEach((P, team) => P.forEach((h, i) => this.hero(h, team, i, team === 0 && i === 0 && !this.o.auto)));
    this.player = this.units.find(u => u.isPlayer) || this.units.find(u => u.kind === 'hero');
    if (this.o.practice) { const P = this.player; P.lvl = 9; this.restat(P); P.hp = P.max; P.x = 0; P.z = 8; this.waveT = 1e9; this.units.filter(u => u.kind === 'hero' && u !== P).forEach((u, i) => { u.dummy = { x: (i - 1) * 3.2, z: -1.5 - (i === 1 ? 1.8 : 0) }; u.lvl = 9; this.restat(u); u.hp = u.max; u.x = u.dummy.x; u.z = u.dummy.z; u.dir = 0; }); }
  }
  rnd() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
  emit(type, o) { this.ev.push(Object.assign({ type }, o)); }
  after(t, fn) { this.timers.push({ t, fn }); }
  unit(o) {
    const u = Object.assign({
      id: this.id++, x: 0, z: 0, y: 0, dir: 0, r: .55, hp: 100, max: 100, dr: 0, spd: 5, st: {}, slowA: 0, hasteA: 0, sh: 0, shT: 0, kx: 0, kz: 0, act: null, atkCd: 0, combo: 0, comboT: 0, dead: false, dots: [], moving: 0, scale: 1, dmgT: -9
    }, o); this.units.push(u); return u;
  }
  struct(kind, team, z, tier) {
    const hp = kind === 'core' ? TUNE.coreHp : TUNE.towerHp[1 - tier > 0 ? 0 : 1];
    this.unit({ kind, team, x: 0, z, tier, r: kind === 'core' ? 2.9 : 1.55, hp, max: hp, dir: team === 0 ? Math.PI : 0, heat: 0 });
  }
  hero(id, team, slot, isPlayer) {
    const D = HEROES[id], a = -fwd(team);
    const u = this.unit({
      kind: 'hero', hid: id, D, team, slot, isPlayer, lvl: 1, xp: 0, res: D.res === 'spirit' ? 30 : 100, cds: [0, 0, 0, 0], dodgeCd: 0, x: (slot - 1) * 3 * (this.o.mode > 1 ? 1 : 0), z: a * (MAP.core - 5), dir: team ? 0 : Math.PI, r: .6,
      maxB: 1, powB: 1, atkB: 1, spdB: 1, cdB: 0, ls: 0, burn: 0, asB: 0, siege: 1, dr: D.dr || 0, boons: [], offers: [], cmd: { mx: 0, mz: 0, ax: 0, az: a * -1, ad: 6, atk: false, cast: -1, dodge: false }, ai: { t: this.rnd() * .3, mode: 'push' }, k: 0, d: 0, as: 0, stoneT: 0, dmgDone: 0,
      you: team === 0 && slot === 0, dmgMul: team === 1 ? this.df.dmg : slot === 0 ? 1 : this.df.ally, skill: team === 1 ? this.df : slot === 0 && this.o.bot || TUNE.allySkill, maxB: (team === 1 ? this.df.hp : 1) * (this.o.mode === 1 && TUNE.duel[id] || 1)
    });
    this.restat(u); u.hp = u.max; return u;
  }
  restat(u) { const D = u.D, m = (D.hp + D.hpL * (u.lvl - 1)) * u.maxB, f = u.max ? u.hp / u.max : 1; u.max = m; u.hp = clamp(f, 0, 1) * m; u.spd = D.spd * u.spdB; }
  pow(u) { return u.owner ? this.pow(u.owner) * .5 : u.D ? (1 + .085 * (u.lvl - 1)) * u.powB * u.dmgMul * (u.st.peach ? 1.2 : 1) : 1; }
  atkd(u) { return (u.D.atk + u.D.atkL * (u.lvl - 1)) * u.atkB * u.dmgMul * (u.st.peach ? 1.2 : 1) * (u.st.giant ? 1.4 : 1); }

  /* ---------- queries and damage ---------- */
  foes(u, f) { return this.units.filter(e => !e.dead && e.team !== u.team && (!f || f(e))); }
  attackable(e) { if (e.kind !== 'tower' && e.kind !== 'core') return true; return !this.units.some(o => !o.dead && o.team === e.team && (o.kind === 'tower') && o.tier < e.tier); }
  hurt(src, e, amt, o = {}) {
    if (!e || e.dead || this.over) return 0;
    const S = src && (src.owner || src), str = e.kind === 'tower' || e.kind === 'core';
    if (e.st.inv > 0) { this.emit('txt', { x: e.x, z: e.z, y: 2.4, s: 'Immune', c: '#ffe9a8', to: e.id }); return 0; }
    if (str) {
      if (!this.attackable(e)) { if (S && S.isPlayer) this.emit('txt', { x: e.x, z: e.z, y: 4, s: 'Warded', c: '#cfd8e6', to: e.id }); return 0; }
      amt *= TUNE.structMul(this.t) * (e.team === 1 ? lerp(this.df.wall[this.o.mode === 1 ? 0 : 1], 1, clamp((this.t - 175) / 50, 0, 1)) : 1) * (this.o.mode === 1 ? 1.35 : 1) * (this.t < (this.wardT[e.team] || 0) ? .35 : 1) * (o.ab ? .5 : 1) * (S && S.siege || 1);
      if (!this.units.some(m => !m.dead && m.team !== e.team && m.kind === 'minion' && dist(m, e) < 11)) amt *= .45;
    }
    if (src && src.kind === 'minion' && e.kind === 'hero') amt *= .7;
    if (e.you) amt *= this.df.toYou;
    let dr = e.dr; if (e.hid === 'sha') dr = 1 - (1 - dr) * (1 - .25 * e.res / 100);
    amt *= 1 - dr;
    if (S && S.D && o.crit !== false && !o.ab && !o.dot && this.rnd() < .12) { amt *= 1.6; o.isCrit = true; }
    let left = amt; if (e.sh > 0) { const a = Math.min(e.sh, left); e.sh -= a; left -= a; }
    e.hp -= left; e.dmgT = this.t; e.lastBy = S || e.lastBy; if (S && S.kind === 'hero') { e.lastHero = S; e.lastHeroT = this.t; S.dmgDone += amt; if (e.kind === 'hero') { S.agg = this.t; (e.assist ||= {})[S.id] = this.t; } }
    if (S && S.ls && !str && S.kind === 'hero') this.heal(S, amt * S.ls * (e.kind === 'hero' ? 1 : .5), true);
    if (o.heal && S && !str) this.heal(S, amt * o.heal);
    this.emit('dmg', { x: e.x, z: e.z, to: e.id, from: S ? S.id : 0, n: amt, crit: o.isCrit, dot: o.dot, k: e.kind });
    if (S && S.D && S.hid === 'fan' && o.ab && e.kind === 'hero') this.haste(S, .2, 1.6);
    if (e.hid === 'wukong' && !e.owner && e.hp < e.max * .3 && e.hp > 0 && this.t > e.stoneT) { e.stoneT = this.t + 35; this.shield(e, e.max * .22, 4); this.emit('fx', { n: 'stone', u: e.id }); }
    if (e.hp <= 0) this.kill(e, S);
    return amt;
  }
  heal(u, n, quiet) { if (u.dead) return; const b = u.hp; u.hp = Math.min(u.max, u.hp + n); if (!quiet && u.hp - b > 8) this.emit('heal', { x: u.x, z: u.z, to: u.id, n: u.hp - b }); }
  shield(u, n, t) { u.sh = Math.max(u.sh, n); u.shT = t; }
  haste(u, a, t) { u.st.haste = Math.max(u.st.haste || 0, t); u.hasteA = a; }
  status(src, e, o) {
    if (e.dead || e.kind === 'tower' || e.kind === 'core' || e.st.inv > 0) return;
    const ten = e.st.giant ? .4 : 1;
    if (o.stun) { e.st.stun = Math.max(e.st.stun || 0, o.stun * ten); e.casting = null; }
    if (o.root) e.st.root = Math.max(e.st.root || 0, o.root * ten);
    if (o.slow) { e.st.slow = Math.max(e.st.slow || 0, o.slowT || 1.5); e.slowA = Math.max(e.st.slow > 0 ? e.slowA : 0, o.slow); }
    if (o.air) { e.st.stun = Math.max(e.st.stun || 0, o.air * ten); e.st.air = o.air * ten; e.airD = o.air * ten; }
    if (o.kb && src) { let dx = e.x - (o.kx ?? src.x), dz = e.z - (o.kz ?? src.z); if (o.kd != null) { dx = Math.sin(o.kd); dz = Math.cos(o.kd); } const l = Math.hypot(dx, dz) || 1; e.kx = dx / l * o.kb * 5 * ten; e.kz = dz / l * o.kb * 5 * ten; }
    if (o.pull && src) { const dx = src.x - e.x, dz = src.z - e.z, l = Math.hypot(dx, dz) || 1, k = Math.max(0, l - 1.6) * ten; e.kx = dx / l * k * 5; e.kz = dz / l * k * 5; }
    if (o.burn) e.dots.push({ src, dps: o.burn, t: o.burnT || 3, tick: 0 });
  }
  hit(src, e, o) { const a = o.dmg ? this.hurt(src, e, o.dmg, o) : 0; if (!e.dead) this.status(src, e, o); this.emit('hit', { x: e.x, z: e.z, to: e.id, look: o.look || (src && src.hid), big: o.big }); return a; }
  circle(u, x, z, r, o) { let n = 0; for (const e of this.foes(u)) if (Math.hypot(e.x - x, e.z - z) < r + e.r) { this.hit(u, e, o); n++; } return n; }
  cone(u, d, range, half, o) { let n = 0; for (const e of this.foes(u)) { const D = dist(u, e); if (D < range + e.r && (D < 1.2 + e.r || Math.abs(angDiff(Math.atan2(e.x - u.x, e.z - u.z), d)) < half + e.r / Math.max(1, D))) { this.hit(u, e, o); n++; } } return n; }
  line(u, d, len, w, o) { const sx = Math.sin(d), sz = Math.cos(d); let n = 0; for (const e of this.foes(u)) { const dx = e.x - u.x, dz = e.z - u.z, a = dx * sx + dz * sz, b = Math.abs(dx * sz - dz * sx); if (a > -.6 && a < len + e.r && b < w / 2 + e.r) { this.hit(u, e, typeof o === 'function' ? o(e, a) : o); n++; } } return n; }
  proj(o) { if (this.storm && !o.sure && o.look !== 'flood' && o.look !== 'dragonhit') o.range = Math.min(o.range ?? 12, 6.5); this.projs.push(Object.assign({ id: this.id++, hit: new Set(), trav: 0, spd: 20, range: 12, r: .4, y: 1.2 }, o)); }
  zone(o) { const z = Object.assign({ id: this.id++, t: 0, dur: 3, tick: .5, tk: 0, r: 3 }, o); this.zones.push(z); this.emit('zone', { z }); return z; }
  dash(u, d, dd, spd, o = {}) { u.dash = Object.assign({ sx: Math.sin(d), sz: Math.cos(d), spd, t: 0, dur: dd / spd, hit: new Set(), h: 0 }, o); }

  kill(e, S) {
    e.dead = true; e.hp = 0; e.deadT = this.t; e.casting = null; e.dash = null; this.emit('death', { u: e, by: S });
    const giveXp = (n, r = 17) => { const L = this.units.filter(h => h.kind === 'hero' && !h.dead && h.team !== e.team && dist(h, e) < r); L.forEach(h => this.xp(h, n / Math.pow(L.length, .6))); };
    for (const b of this.units) if (b.hid === 'bone' && b.kind === 'hero' && !b.dead && dist(b, e) < 10 && e !== b) this.heal(b, b.max * (e.kind === 'hero' ? .15 : .025), true);
    if (e.kind === 'minion') giveXp(e.big ? 46 : 20);
    if (e.kind === 'hero') {
      const K = S && S.kind === 'hero' ? S : (e.lastHero && this.t - e.lastHeroT < 8 ? e.lastHero : null);
      this.kills[other(e.team)]++; e.d++; if (K) { K.k++; this.xp(K, 60); for (const id in e.assist || {}) if (+id !== K.id && this.t - e.assist[id] < 8) { const a = this.units.find(h => h.id === +id); if (a) a.as++; } }
      e.assist = {}; e.lastHero = null; e.lastHeroT = -99; giveXp(80 + 8 * e.lvl); e.respawn = 3.5 + e.lvl * .65; if (MAP.gim === 'souls') this.souls.push({ id: this.id++, x: clamp(e.x, -halfWidth(e.z) + 1, halfWidth(e.z) - 1), z: e.z, u: e, t: 9 }); e.st = {}; e.dots = []; e.sh = 0; e.scale = 1; this.emit('kill', { e, by: K || S });
    }
    if (e.kind === 'tower') { this.units.forEach(h => h.kind === 'hero' && h.team !== e.team && this.xp(h, 90)); if (this.t < 210) this.wardT[e.team] = this.t + 25; this.emit('tower', { team: e.team, tier: e.tier }); } // the rest are warded briefly, so one won fight is not the whole match
    if (e.kind === 'core') this.finish(other(e.team), 'core');
  }
  finish(team, why) { if (this.over) return; this.over = { team, why, t: this.t }; this.emit('over', { team, why }); }
  xp(u, n) { if (this.o.practice) return;
    u.xp += n; while (u.lvl < TUNE.maxLevel && u.xp >= TUNE.levelXp(u.lvl)) {
      u.xp -= TUNE.levelXp(u.lvl); u.lvl++; const h = u.hp, m = u.max; this.restat(u); u.hp = u.dead ? 0 : Math.min(u.max, h + (u.max - m) + u.max * .1); this.emit('level', { u });
      if (u.lvl === 3 || u.lvl === 6 || u.lvl === 9) this.offer(u);
    }
  }
  offer(u) {
    const pool = BOONS.filter(b => !u.boons.includes(b.id) && !u.offers.some(O => O.includes(b))).sort(() => this.rnd() - .5).slice(0, 3);
    if (u.isPlayer) { u.offers.push(pool); this.emit('offer', {}); } else { const w = u.D.range > 5 ? ['pow', 'cd', 'spd', 'hp'] : u.D.role === 'Tank' ? ['hp', 'dr', 'atk', 'ls'] : ['atk', 'as', 'ls', 'pow', 'burn']; this.boon(u, pool.find(b => w.includes(b.id)) || pool[0]); }
  }
  boon(u, b) { u.boons.push(b.id); b.f(u); this.restat(u); }
  choose(i) { const p = this.player, O = p.offers[0]; if (O && O[i]) { p.offers.shift(); this.boon(p, O[i]); this.emit('boon', { b: O[i] }); } }

  /* ---------- basic attacks ---------- */
  bestTarget(u, range, dir, half) {
    if (this.storm) range = Math.min(range, 6);
    let best = null, bs = 1e9; for (const e of this.foes(u)) {
      const d = dist(u, e) - e.r; if (d > range || !this.attackable(e) || this.unseen(e)) continue; const a = dir == null ? 0 : Math.abs(angDiff(Math.atan2(e.x - u.x, e.z - u.z), dir)); if (dir != null && a > half) continue;
      const s = d + a * 2.5 + (e.kind === 'hero' ? -3 : e.kind === 'pet' ? 1 : e.kind === 'minion' ? 0 : -1); if (s < bs) { bs = s; best = e; }
    } return best;
  }
  attack(u) {
    const D = u.D, melee = D.range < 5, c = u.cmd, aim = Math.atan2(c.ax, c.az), g = u.st.giant > 0, range = Math.min(D.range, this.storm ? 6 : 99) * (g ? 1.5 : 1);
    let T = (c.tid && this.units.find(e => e.id === c.tid && !e.dead && dist(u, e) - e.r < range + (D.lunge || 0) + .5)) || this.bestTarget(u, range + (D.lunge || 0), c.free ? null : aim, 1.1);
    const dir = T ? Math.atan2(T.x - u.x, T.z - u.z) : aim; u.dir = dir;
    const step = u.combo % 3; u.combo++; u.comboT = 1.6; const fin = step === 2;
    let spd = 1 + u.asB; if (u.hid === 'bull') spd *= 1 + .45 * (1 - u.hp / u.max); const per = D.as / spd * (fin && melee ? 1.35 : 1); u.atkCd = per; u.act = { n: 'atk' + step, t: 0, d: Math.max(.26, per * 1.05) }; u.atkSlow = per * .7;
    if (melee) {
      let land = per * .32; if (T && D.lunge) { const gap = dist(u, T) - T.r - D.range * .62; if (gap > .3) { const go = Math.min(gap, D.lunge + .6); this.dash(u, dir, go, 20); land = Math.max(land, go / 20 + .02); } } // never punch before arriving
      this.after(land, () => {
        if (u.dead || u.st.stun > 0) return; const o = { dmg: this.atkd(u) * (fin ? 1.5 : 1), look: u.hid, big: fin || g };
        if (u.burn) { o.burn = 9 * u.burn * this.pow(u); o.burnT = 2.5; }
        if (fin) { if (u.hid === 'sha') { o.slow = .45; o.slowT = 1.6; } if (u.hid === 'tang') o.stun = .22; if (u.hid === 'wukong') o.kb = .5; if (u.hid === 'bajie') { o.slow = .3; } if (u.hid === 'bull') o.kb = .8; }
        const arc = fin && (u.hid === 'wukong' || u.hid === 'sha' || u.hid === 'tang') ? Math.PI : D.arc * (g ? 1.4 : 1), rr = range * (fin ? 1.15 : 1);
        // extra targets take less, so waves are not wiped by a single swing
        let n = 0, fed = 0; const L = this.foes(u, e => { const d = dist(u, e); return d < rr + e.r && (d < 1 + e.r || Math.abs(angDiff(Math.atan2(e.x - u.x, e.z - u.z), u.dir)) < arc); }).sort((a, b) => (b === T) - (a === T));
        for (const e of L) { this.hit(u, e, Object.assign({}, o, { dmg: o.dmg * (n ? .6 : 1) })); n++; if (!(e.st.inv > 0)) fed++; }
        if (D.res === 'spirit' && fed) u.res = Math.min(100, u.res + 8 + 2 * Math.min(4, fed) + (fin ? 5 : 0));
        this.emit('swing', { u: u.id, step, fin, dir: u.dir, r: rr, n });
      });
    } else this.after(per * .3, () => {
      if (u.dead || u.st.stun > 0) return; const o = { dmg: this.atkd(u), look: D.shot };
      if (u.burn) { o.burn = 9 * u.burn * this.pow(u); o.burnT = 2.5; }
      this.proj({ src: u, team: u.team, x: u.x + Math.sin(u.dir) * .7, z: u.z + Math.cos(u.dir) * .7, dir: u.dir, spd: 24, range: range + 2.5, look: D.shot, home: T, r: .35, o, splash: u.hid === 'dragon' && fin ? 2.4 : 0, basic: true });
      this.emit('shoot', { u: u.id, look: D.shot });
    });
  }

  /* ---------- abilities ---------- */
  canCast(u, i) { const a = u.D.ab[i]; if (i === 3 && u.lvl < 4) return 'Level 4'; if (u.cds[i] > 0) return 'cd'; if (a.aim === 'dash' && u.st.root > 0) return 'Rooted'; if (u.res < a.cost) return u.D.res === 'spirit' ? 'Not enough Spirit' : 'Not enough Qi'; if (u.st.stun > 0 || u.dead || u.casting || (u.dash && !u.dash.soft)) return 'busy'; return ''; }
  cast(u, i) {
    if (this.canCast(u, i)) return false; const a = u.D.ab[i], c = u.cmd; let d = Math.atan2(c.ax, c.az), ad = clamp(c.ad ?? a.range, 1.5, a.range || 1);
    if (a.aim === 'dash' && u.st.root > 0) return false;
    u.res -= a.cost; u.cds[i] = a.cd / (1 + u.cdB); if (a.aim !== 'self') u.dir = d;
    u.act = { n: 'ab' + i, t: 0, d: a.dur }; u.casting = { i, t: a.wind, d, ad, x: u.x + Math.sin(d) * ad, z: u.z + Math.cos(d) * ad }; this.emit('cast', { u: u.id, i }); if (a.wind <= 0) this.fire(u); return true;
  }
  fire(u) {
    const c = u.casting; u.casting = null; if (!c || u.dead) return; const { i, d } = c, a = u.D.ab[i], p = this.pow(u), F = (n, o = {}) => this.emit('fx', Object.assign({ n, u: u.id, x: u.x, z: u.z, d, team: u.team }, o)), ab = true;
    let { x, z } = c; const hw = halfWidth(z); x = clamp(x, -hw, hw);
    const AB = {
      wukong: [
        () => { F('pillar', { len: a.range }); this.line(u, d, a.range, a.width, { dmg: 105 * p, kb: 2.6, kd: d, ab, big: 1 }); },
        () => { F('hair'); for (let k = -1; k < 2; k++) { const s = d + k * 1.5; this.unit({ kind: 'pet', hid: 'wukong', D: u.D, owner: u, team: u.team, lvl: u.lvl, life: 7, x: u.x + Math.sin(s) * 1.8, z: u.z + Math.cos(s) * 1.8, dir: d, hp: u.max * .22, max: u.max * .22, spd: 7.4, r: .5, atk: this.atkd(u) * .34, res: 0, boons: [] }); } },
        () => { const D = Math.max(2, Math.hypot(x - u.x, z - u.z)); this.dash(u, Math.atan2(x - u.x, z - u.z), D, D / .55, { h: 4.2, inv: false, cloud: 1, end: () => { F('slam', { x: u.x, z: u.z, r: a.radius, c: '#ffd76a' }); this.circle(u, u.x, u.z, a.radius, { dmg: 95 * p, slow: .4, slowT: 1.6, ab, big: 1 }); } }); },
        () => { F('giant'); u.st.giant = 7; this.shield(u, u.max * .32, 7); this.circle(u, u.x, u.z, 4, { dmg: 40 * p, kb: 1.2, ab }); const o = { x: u.x, z: u.z, team: u.team, owner: u, D: u.D, r: 0 }; F('seapillar', { len: a.range, w: a.width }); this.after(.62, () => { const L = this.line(Object.assign(Object.create(u), { x: o.x, z: o.z, owner: u }), d, a.range, a.width, { dmg: 150 * p, air: .7, ab, big: 1, look: 'wukong' }); }); }],
      tang: [
        () => { F('vajra'); this.dash(u, d, a.range, 34, { w: a.width, o: { dmg: 62 * p, ab, look: 'tang' }, ghost: 1 }); },
        () => { F('wheel', { r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 40 * p, pull: 1, slow: .5, slowT: .8, ab }); const X = u.x + Math.sin(d) * 1.1, Z = u.z + Math.cos(d) * 1.1; F('palm', { x: X, z: Z, r: 4.3 }); this.after(.4, () => { this.circle(u, X, Z, 4.3, { dmg: 82 * p, stun: .3, ab, big: 1, look: 'tang' }); }); },
        () => { F('bell'); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 17, range: a.range, r: a.width / 2, look: 'peal', pierce: 1, o: { dmg: 120 * p, kb: .8, kd: d, ab, big: 1 } }); },
        () => { u.st.inv = 2.35; u.st.hide = 2.3; F('mark', { x, z, r: a.radius, t: .42, foe: 1 }); F('greatbell', { x, z, r: a.radius }); const live = () => !this.over; this.after(.42, () => { this.circle(u, x, z, a.radius, { dmg: 70 * p, stun: .7, ab, big: 1, look: 'tang' }); });
          this.after(1.62, () => live() && F('palm', { x, z, r: a.radius + 1.5, great: 1 })); for (let k = 0; k < 9; k++) this.after(.62 + k * .18 - (k === 8 ? .02 : 0), () => { if (!live()) return; const s = d + k * 2.4, last = k === 8; u.x = clamp(x + Math.sin(s) * 2.9, -halfWidth(z) + .5, halfWidth(z) - .5); u.z = z + Math.cos(s) * 2.9; u.dir = s + Math.PI; F('toll', { x, z, sx: u.x, sz: u.z, d: u.dir, k, r: a.radius }); this.circle(u, x, z, a.radius + (last ? 1.5 : 0), last ? { dmg: 120 * p, kb: 3, air: .5, ab, big: 1, look: 'tang' } : { dmg: 27 * p, slow: .45, slowT: .4, ab, look: 'tang' }); }); }],
      sha: [
        () => { this.zone({ src: u, team: u.team, follow: u, look: 'skulls', r: a.radius, dur: 5, tick: .5, o: { dmg: 26 * p, ab, slow: .15, slowT: .6 } }); },
        () => { this.zone({ src: u, team: u.team, x, z, look: 'sand', r: a.radius, dur: 3, tick: .5, o: { dmg: 20 * p, ab, slow: .5, slowT: .7 }, end: (Z) => { F('sandend', { x: Z.x, z: Z.z, r: a.radius }); this.circle(u, Z.x, Z.z, a.radius, { dmg: 40 * p, root: 1.1, ab }); } }); },
        () => { F('river'); this.dash(u, d, a.range, 21, { w: a.width, o: { dmg: 70 * p, kb: 1.5, ab, look: 'sha' }, water: 1, onHit: e => this.heal(u, u.max * (e.kind === 'hero' ? .05 : .02)) }); },
        () => { F('flood', { len: a.range, w: a.width }); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 19, range: a.range, r: a.width / 2, look: 'flood', pierce: 1, o: { dmg: 205 * p, kb: 5, kd: d, stun: .7, ab, big: 1 } }); }],
      bajie: [
        () => { F('rake', { r: a.range, half: a.angle }); this.cone(u, d, a.range, a.angle, { dmg: 95 * p, pull: 1, slow: .35, slowT: 1.4, ab, big: 1 }); },
        () => { F('feast'); this.shield(u, u.max * .16, 4); for (let k = 0; k < 5; k++) this.after(k * .4, () => this.heal(u, u.max * .055)); },
        () => { F('charge'); this.dash(u, d, a.range, 18, { w: a.width, o: { dmg: 90 * p, stun: .7, kb: 1.6, ab, big: 1 }, dust: 1 }); },
        () => { const D = Math.max(2, Math.hypot(x - u.x, z - u.z)); F('mark', { x, z, r: a.radius, t: .9, foe: 1 }); u.st.inv = .75; u.st.huge = 1.15; this.dash(u, Math.atan2(x - u.x, z - u.z), D, D / .9, { h: 10, end: () => { F('belly', { x: u.x, z: u.z, r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 215 * p, stun: 1.4, ab, big: 1 }); } }); }],
      dragon: [
        () => this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 28, range: a.range, r: a.width / 2, look: 'lance', pierce: 1, o: { dmg: 106 * p, slow: .4, slowT: 1.6, ab, big: 1 } }),
        () => this.zone({ src: u, team: u.team, x, z, look: 'rain', r: a.radius, dur: 2.4, tick: .4, o: { dmg: 34 * p, slow: .25, slowT: .6, ab } }),
        () => { F('steed'); this.haste(u, .4, 2.6); this.dash(u, d, a.range, 24, { w: a.width, o: { dmg: 45 * p, ab }, water: 1 }); },
        () => { F('truedragon', { len: a.range, w: a.width }); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 24, range: a.range, r: a.width / 2, look: 'dragonhit', pierce: 1, hidden: 1, o: { dmg: 235 * p, slow: .5, slowT: 2, air: .5, ab, big: 1 } }); }],
      fan: [
        () => { F('gust', { r: a.range, half: a.angle }); this.cone(u, d, a.range, a.angle, { dmg: 104 * p, kb: 3.8, slow: .2, slowT: 1, ab, big: 1 }); },
        () => this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 9, range: a.range, r: a.width / 2, look: 'twister', pierce: 1, o: { dmg: 98 * p, air: .85, ab, big: 1 } }),
        () => { F('leaf'); this.haste(u, .25, 1.5); this.dash(u, d, a.range, 19, { h: 1.4, w: a.width, o: { dmg: 50 * p, ab }, leaf: 1 }); },
        () => { F('tempest', { r: a.range, half: a.angle }); for (let k = 0; k < 4; k++) this.after(k * .22, () => { if (u.dead) return; F('fanbeat', { r: a.range, half: a.angle, k }); this.cone(u, d, a.range, a.angle, { dmg: 78 * p, kb: 2.6, kd: d, slow: .4, slowT: 1.2, ab, big: k === 3 }); }); }],
      bull: [
        () => { F('fissure', { len: a.range }); for (let k = 0; k < 4; k++) this.after(k * .1, () => { const D = 1.8 + k * 2.9; this.circle(u, u.x + Math.sin(d) * D, u.z + Math.cos(d) * D, 1.5, { dmg: 88 * p, slow: .3, slowT: 1, ab, big: 1, look: 'fire' }); }); },
        () => { F('roar', { r: a.radius }); this.shield(u, u.max * .18, 4); this.circle(u, u.x, u.z, a.radius, { dmg: 60 * p, stun: .8, ab, big: 1 }); },
        () => { F('charge'); this.dash(u, d, a.range, 19, { w: a.width, o: { dmg: 90 * p, air: .7, kb: 1, ab, big: 1 }, fire: 1 }); },
        () => { F('mark', { x, z, r: a.radius, t: .55, foe: 1 }); this.after(.55, () => { F('volcano', { x, z, r: a.radius }); this.circle(u, x, z, a.radius, { dmg: 165 * p, air: .7, ab, big: 1, look: 'fire' }); this.zone({ src: u, team: u.team, x, z, look: 'fire', r: a.radius, dur: 4, tick: .5, o: { dmg: 24 * p, slow: .2, slowT: .6, ab, look: 'fire' } }); }); }],
      bone: [
        () => { F('spikes', { len: a.range }); this.line(u, d, a.range, a.width, { dmg: 95 * p, root: .9, ab, big: 1 }); },
        () => { const T = this.bestTarget(u, a.range, d, 1.2); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 15, range: a.range + 5, r: .7, look: 'skull', home: T && T.kind !== 'tower' && T.kind !== 'core' ? T : null, turn: 9, o: { dmg: 120 * p, heal: .6, ab, big: 1 } }); },
        () => { F('disguise'); this.unit({ kind: 'pet', hid: 'bone', D: u.D, owner: u, team: u.team, lvl: u.lvl, life: 3.5, decoy: 1, x: u.x, z: u.z, dir: u.dir, hp: u.max * .3, max: u.max * .3, spd: 0, r: .5, atk: 0, res: 0, boons: [] }); u.st.hide = .9; u.st.inv = .4; this.haste(u, .3, 1.4); this.dash(u, d, a.range, 26, { ghost: 1 }); },
        () => { F('cage', { x, z, r: a.radius }); this.after(.35, () => { this.circle(u, x, z, a.radius, { dmg: 95 * p, root: 1.5, ab, big: 1 }); this.zone({ src: u, team: u.team, x, z, look: 'cage', r: a.radius, dur: 1.8, tick: .4, o: { dmg: 38 * p, ab, slow: .3, slowT: .6 } }); }); }],
    };
    AB[u.hid][i]();
  }

  /* ---------- waves ---------- */
  wave() {
    this.waveN++; const late = this.t > TUNE.surgeAt, g = 1 + .2 * (this.t / 30);
    for (const team of [0, 1]) {
      const a = -fwd(team), mk = (type, k) => { const big = type === 'big', rng = type === 'cast'; const hp = (big ? 520 : rng ? 150 : 215) * g; this.unit({ kind: 'minion', mt: type, big, team, x: (k - 1) * 1.5 + (rng ? .7 : 0), z: a * (MAP.core - 4 + (rng ? 2 : 0) - (big ? 1 : 0)), dir: team ? 0 : Math.PI, hp, max: hp, atk: (big ? 36 : rng ? 17 : 14) * g * (late ? 1.35 : 1), spd: late ? 5 : 4.4, range: rng ? 6.5 : 1.5, r: big ? .8 : .42, as: rng ? 1.5 : 1.2, late }); };
      const n = this.o.mode === 1 ? 2 : 3; for (let k = 0; k < n; k++) mk('melee', k); mk('cast', 1); if (this.waveN % 3 === 0 || late) mk('big', 1);
    }
    this.emit('wave', { n: this.waveN });
  }

  /* ---------- tick ---------- */
  step(dt) {
    if (this.over) { this.t += 0; this.moveDead(dt); return; } this.t += dt;
    if ((this.waveT -= dt) <= 0) { this.waveT = TUNE.waveEvery; this.wave(); }
    if (this.o.practice) { const P = this.player; for (let i = 0; i < 4; i++) P.cds[i] = Math.max(0, P.cds[i] - dt * 4); P.dodgeCd -= dt * 2; if (!P.dead) P.res = Math.min(100, P.res + 45 * dt); for (const u of this.units) if (u.dummy) { if (u.dead) { u.respawn = Math.min(u.respawn, 1.6); u.home = 1; } else { if (u.home) { u.home = 0; u.x = u.dummy.x; u.z = u.dummy.z; } if (this.t - u.dmgT > 2) u.hp = Math.min(u.max, u.hp + u.max * dt); } } }
    else if (!this.surged && this.t > TUNE.surgeAt) { this.surged = true; this.emit('surge', {}); }
    if (this.t >= TUNE.decreeAt && !this.o.practice) { const s = [0, 1].map(T => this.units.filter(u => u.team === T && (u.kind === 'tower' || u.kind === 'core') && !u.dead).reduce((a, u) => a + u.hp / u.max, 0) + this.kills[T] * .001); this.finish(s[0] >= s[1] ? 0 : 1, 'decree'); return; }
    for (const p of this.peaches) { if (!p.up) { if ((p.t -= dt) <= 0) { p.up = true; this.emit('peach', { p }); } } else for (const u of this.units) if (u.kind === 'hero' && !u.dead && Math.hypot(u.x - p.x, u.z - p.z) < 1.6) { p.up = false; p.t = 38; this.heal(u, u.max * .35); u.st.peach = 12; this.emit('gotpeach', { u, p }); break; } }
    for (let i = this.timers.length - 1; i >= 0; i--) if ((this.timers[i].t -= dt) <= 0) { const f = this.timers[i].fn; this.timers.splice(i, 1); f(); if (this.over) return; }
    this.gimmick(dt); for (const u of this.units.slice()) this.tick(u, dt);
    this.tickProj(dt); this.tickZones(dt);
    // keep bodies apart
    const L = this.units.filter(u => !u.dead && !(u.dash) && !(u.st.hide > 0)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], sA = a.kind === 'tower' || a.kind === 'core', sB = b.kind === 'tower' || b.kind === 'core'; if (sA && sB) continue; const dx = b.x - a.x, dz = b.z - a.z, m = (a.r + b.r) * (sA || sB ? 1 : .9), q = dx * dx + dz * dz; if (q >= m * m) continue;
      const l = Math.sqrt(q) || .01, over = m - l, nx = q ? dx / l : 1, nz = q ? dz / l : 0; const wa = sA ? 0 : sB ? 1 : (a.kind === 'hero') === (b.kind === 'hero') ? .5 : a.kind === 'hero' ? .15 : .85; const k = sA || sB ? 1 : Math.min(1, dt * 12); a.x -= nx * over * wa * k; a.z -= nz * over * wa * k; b.x += nx * over * (1 - wa) * k; b.z += nz * over * (1 - wa) * k;
      if (sA || sB) { const m = sA ? b : a; m.x += (m.x >= 0 ? 1 : -1) * dt * 2.5; }
    }
    this.units = this.units.filter(u => !(u.dead && u.kind !== 'hero' && u.kind !== 'tower' && u.kind !== 'core' && this.t - u.deadT > .1));
  }
  moveDead() { }
  /* true when a team has lost sight of a unit: vanished, or standing still-hidden in a thicket */
  onIce(u) { return MAP.gim === 'ice' && Math.abs(u.z) < 9.2; }
  unseen(e) { return e.st.hide > 0 || !!e.veil; }
  gimmick(dt) {
    const heroes = this.units.filter(u => u.kind === 'hero' && !u.dead);
    if (MAP.gim === 'vents') {
      for (const w of this.warn) if ((w.t -= dt) <= 0 && !w.done) { w.done = true; this.emit('fx', { n: 'vent', x: w.x, z: w.z, r: w.r, team: -1 }); for (const e of this.units) if (!e.dead && e.kind !== 'tower' && e.kind !== 'core' && !(e.dash && e.dash.h) && Math.hypot(e.x - w.x, e.z - w.z) < w.r + e.r * .5) { this.hurt(null, e, e.kind === 'minion' ? e.max * .3 : e.max * .1, { ab: 1 }); if (!e.dead) this.status(null, e, { air: .6 }); this.emit('hit', { x: e.x, z: e.z, to: e.id, look: 'fire', big: 1 }); } } this.warn = this.warn.filter(w => !w.done);
      if ((this.ventT -= dt) <= 0) { this.ventT = 7.5 - Math.min(2.5, this.t / 90); const n = 3, tg = heroes[this.rnd() * heroes.length | 0]; for (let i = 0; i < n; i++) { let z = (this.rnd() - .5) * 60, x; if (!i && tg && Math.abs(tg.z) < 36) { z = tg.z + (this.rnd() - .5) * 3; x = tg.x + (this.rnd() - .5) * 3; } else x = (this.rnd() * 2 - 1) * (halfWidth(z) - 2.4); const w = { x, z, r: 2.5, t: 1.25 }; this.warn.push(w); this.emit('fx', { n: 'mark', x, z, r: w.r, t: w.t, team: -1, vent: 1 }); } }
    } else if (MAP.gim === 'current') { for (const u of heroes) { const a = Math.abs(u.x), on = a > 5.4 && a < 9.4 && Math.abs(u.z) < 38; if (on && u.moving > .5 && !(u.st.haste > 0)) { this.haste(u, .3, .2); u.swim = true; } else if (!on) u.swim = false; } }
    else if (MAP.gim === 'brush') { for (const u of heroes) { const b = MAP.brush.findIndex(q => Math.hypot(u.x - q.x, u.z - q.z) < q.r); u.bush = b + 1; if (u.act && u.act.n !== 'dodge' || this.t - u.dmgT < .9) u.shown = this.t + 1.1; u.veil = u.bush > 0 && !(this.t < (u.shown || 0)) && !this.units.some(e => !e.dead && e.team !== u.team && e.kind !== 'tower' && e.kind !== 'core' && (Math.hypot(e.x - u.x, e.z - u.z) < 2.6 || e.bush && e.bush === u.bush)); } }
    else if (MAP.gim === 'storm') { this.stormT -= dt; if (this.storm > 0 ? this.stormT <= 0 : this.stormT <= 0) { this.storm = this.storm ? 0 : 1; this.stormT = this.storm ? 9 : 17; this.emit('storm', { on: this.storm }); } }
    else if (MAP.gim === 'webs') { for (const w of this.webs) { if (!w.up) { if ((w.t -= dt) <= 0) { w.up = true; this.emit('web', { w }); } continue; } for (const u of heroes) { const d = Math.hypot(u.x - w.x, u.z - w.z); if (d < w.r && !(u.dash && u.dash.h)) { u.st.slow = Math.max(u.st.slow || 0, .2); u.slowA = Math.max(u.slowA, .42); } if (d < w.r + 1.2 && u.act && u.act.n !== 'dodge' && u.act.t > .12) { w.up = false; w.t = 24; this.emit('fx', { n: 'webcut', x: w.x, z: w.z, r: w.r, team: u.team }); break; } } } }
    else if (MAP.gim === 'kegs') { for (const k of this.kegs) { if (!k.up) { if ((k.t -= dt) <= 0) { k.up = true; this.emit('keg', { k }); } continue; } if (k.fuse > 0) { if ((k.fuse -= dt) <= 0) { k.up = false; k.t = 26; this.emit('fx', { n: 'kegboom', x: k.x, z: k.z, r: 3.7, team: k.team }); for (const e of this.units) if (!e.dead && e.team !== k.team && e.kind !== 'tower' && e.kind !== 'core' && Math.hypot(e.x - k.x, e.z - k.z) < 3.7 + e.r) { this.hurt(k.by, e, e.kind === 'minion' ? e.max * .55 : e.max * .13, { ab: 1 }); if (!e.dead) this.status(k.by, e, { kb: 2.6, kx: k.x, kz: k.z, stun: .45 }); this.emit('hit', { x: e.x, z: e.z, to: e.id, look: 'fire', big: 1 }); } } continue; } for (const u of heroes) if (u.act && u.act.n !== 'dodge' && u.act.t > .1 && Math.hypot(u.x - k.x, u.z - k.z) < 2.5) { k.fuse = .85; k.team = u.team; k.by = u; this.emit('fx', { n: 'mark', x: k.x, z: k.z, r: 3.7, t: .85, team: u.team }); break; } } }
    else if (MAP.gim === 'souls') { for (const s of this.souls) { if ((s.t -= dt) <= 0 || !s.u.dead) { s.done = true; continue; } for (const u of heroes) if (Math.hypot(u.x - s.x, u.z - s.z) < 1.5) { s.done = true; if (u.team === s.u.team) { s.u.respawn = Math.min(s.u.respawn, Math.max(.6, s.u.respawn * .4)); } else { this.heal(u, u.max * .2); this.haste(u, .3, 4); } this.emit('soul', { u, s, own: u.team === s.u.team }); break; } } this.souls = this.souls.filter(s => !s.done); }
    else if (MAP.gim === 'pads') { for (const u of heroes) { if ((u.padT = (u.padT || 0) - dt) > 0 || u.dash || u.st.stun > 0 || u.st.root > 0) continue; const b = MAP.pads.find(q => Math.hypot(u.x - q.x, u.z - q.z) < q.r); if (!b) continue; const m = Math.abs(u.cmd.mz) > .3 ? Math.sign(u.cmd.mz) : fwd(u.team), D = 13.5, tz = b.z + m * D, tx = clamp(u.x * .45, -halfWidth(tz) + 1, halfWidth(tz) - 1); u.padT = 7; const L = Math.hypot(tx - u.x, tz - u.z); this.dash(u, Math.atan2(tx - u.x, tz - u.z), L, L / .8, { h: 5.4, cloud: 1, soft: 0 }); this.emit('fx', { n: 'launch', x: b.x, z: b.z, team: u.team }); } }
  }
  tick(u, dt) {
    if (u.kind === 'hero') { for (let i = 0; i < 4; i++) u.cds[i] = Math.max(0, u.cds[i] - dt); u.dodgeCd = Math.max(0, u.dodgeCd - dt); }
    if (u.act) { u.act.t += dt; if (u.act.t > u.act.d) u.act = null; }
    if (u.dead) { if (u.kind === 'hero' && (u.respawn -= dt) <= 0) { u.dead = false; u.hp = u.max; u.x = (u.slot - 1) * 3; u.z = -fwd(u.team) * (MAP.core + 4.5); u.dir = u.team ? 0 : Math.PI; u.kx = u.kz = 0; u.y = 0; u.res = u.D.res === 'spirit' ? 40 : 100; u.st = { inv: 1.2 }; u.ai.mode = 'push'; this.emit('respawn', { u }); } return; }
    for (const k in u.st) if (u.st[k] > 0) u.st[k] = Math.max(0, u.st[k] - dt); if (u.sh > 0 && (u.shT -= dt) <= 0) u.sh = 0; if (!(u.st.slow > 0)) u.slowA = 0;
    for (let i = u.dots.length - 1; i >= 0; i--) { const d = u.dots[i]; d.t -= dt; d.tick += dt; if (d.tick > .5) { d.tick -= .5; this.hurt(d.src, u, d.dps * .5, { dot: 1 }); if (u.dead) return; } if (d.t <= 0) u.dots.splice(i, 1); }
    u.atkCd -= dt; u.y = 0; if (u.st.air > 0) u.y = Math.sin(Math.PI * (1 - u.st.air / u.airD)) * 1.8;
    const K = Math.exp(-5 * dt); if (Math.abs(u.kx) + Math.abs(u.kz) > .05) { u.x += u.kx * dt; u.z += u.kz * dt; u.kx *= K; u.kz *= K; } else u.kx = u.kz = 0;
    if (u.kind === 'tower' || u.kind === 'core') return this.tickTower(u, dt); if (u.kind === 'minion' || u.kind === 'pet') this.tickMinion(u, dt); else this.tickHero(u, dt);
    const hw = halfWidth(u.z) - .3; u.x = clamp(u.x, -hw, hw); u.z = clamp(u.z, -MAP.end, MAP.end);
  }
  speed(u) { return u.spd * (1 - (u.slowA || 0)) * (1 + (u.st.haste > 0 ? u.hasteA : 0)); }
  tickHero(u, dt) {
    const D = u.D, c = u.cmd; if ((u.comboT -= dt) <= 0) u.combo = 0; u.atkSlow = Math.max(0, (u.atkSlow || 0) - dt);
    u.scale = lerp(u.scale, u.st.giant > 0 ? 1.85 : u.st.huge > 0 ? 3.1 : 1, 1 - Math.exp(-(u.st.huge > 0 ? 5 : 7) * dt)); u.r = .6 * Math.min(1.75, u.scale);
    if (D.res === 'qi') u.res = Math.min(100, u.res + 6.5 * dt); this.xp(u, dt * 1.6);
    if (Math.abs(u.z - -fwd(u.team) * MAP.core) < 10) this.heal(u, u.max * .16 * dt, true); const ooc = this.t - u.dmgT > 5; this.heal(u, u.max * (ooc ? (u.hid === 'bajie' ? .035 : .012) : .002) * dt, true);
    if (u.hid === 'tang') for (const a of this.units) if (a.kind === 'hero' && a.team === u.team && !a.dead && dist(a, u) < 9) this.heal(a, a.max * .009 * dt, true);
    if (!u.isPlayer || this.o.auto) this.think(u, dt);
    if (u.casting) { if (u.st.stun > 0) u.casting = null; else if ((u.casting.t -= dt) <= 0) this.fire(u); }
    if (u.dash) {
      const h = u.dash; h.t += dt; const nx = u.x + h.sx * h.spd * dt, nz = u.z + h.sz * h.spd * dt; u.x = nx; u.z = clamp(nz, -MAP.end, MAP.end); u.dir = Math.atan2(h.sx, h.sz); if (h.h) u.y = Math.sin(Math.PI * clamp(h.t / h.dur, 0, 1)) * h.h;
      if (h.o && !h.h || h.leaf) for (const e of this.foes(u)) if (!h.hit.has(e.id) && dist(u, e) < h.w / 2 + e.r + .5) { h.hit.add(e.id); const free = !(e.st.inv > 0); this.hit(u, e, h.o); if (free) { if (D.res === 'spirit') u.res = Math.min(100, u.res + 5); h.onHit && h.onHit(e); } }
      if (h.t >= h.dur) { u.dash = null; u.y = 0; h.end && h.end(); } return;
    }
    if (u.st.stun > 0) { u.moving = 0; return; }
    if (c.dodge && u.dodgeCd <= 0 && !(u.st.root > 0)) { u.dodgeCd = 6; u.casting = null; let d = Math.hypot(c.mx, c.mz) > .2 ? Math.atan2(c.mx, c.mz) : u.dir; u.st.inv = Math.max(u.st.inv || 0, .3); this.dash(u, d, 4.8, 19, { dodge: 1 }); u.act = { n: 'dodge', t: 0, d: .3 }; this.emit('dodge', { u: u.id }); c.dodge = false; return; } c.dodge = false;
    if (c.cast >= 0) { this.cast(u, c.cast); c.cast = -1; if (u.dash) return; }
    const m = Math.hypot(c.mx, c.mz); u.moving = 0; if (u.ix || u.iz) { if (this.onIce(u)) { u.x += u.ix * dt; u.z += u.iz * dt; if (m <= .12) { const q = Math.exp(-1.5 * dt); u.ix *= q; u.iz *= q; if (Math.abs(u.ix) + Math.abs(u.iz) < .15) u.ix = u.iz = 0; } } else u.ix = u.iz = 0; }
    if (m > .12 && !(u.st.root > 0) && !(u.casting && u.casting.i === 3)) { const s = this.speed(u) * Math.min(1, m) * (u.atkSlow > 0 ? .55 : 1) * (u.casting ? .4 : 1); if (this.onIce(u)) { const g = 1 - Math.exp(-2.6 * dt), top = 1.16; u.ix = lerp(u.ix || 0, c.mx / m * s * top, g); u.iz = lerp(u.iz || 0, c.mz / m * s * top, g); } else { u.x += c.mx / m * s * dt; u.z += c.mz / m * s * dt; } u.moving = s; if (u.atkSlow <= 0 && !u.casting && !(u.act && u.act.n[1] === 'b')) { const w = Math.atan2(c.mx, c.mz); u.dir += angDiff(w, u.dir) * (1 - Math.exp(-14 * dt)); } }
    if (c.atk && u.atkCd <= 0 && !u.casting && !(u.st.hide > 0)) this.attack(u);
  }
  tickMinion(u, dt) {
    const pet = u.kind === 'pet'; if (pet && (u.life -= dt) <= 0) { u.dead = true; u.deadT = this.t; this.emit('death', { u, fade: 1 }); return; } if (u.decoy) return;
    if (u.st.stun > 0) { u.moving = 0; return; } const R = pet ? 2.4 : u.range, ag = pet ? 10 : 7.5;
    if (!u.tgt || u.tgt.dead || dist(u, u.tgt) > ag + 2 || this.unseen(u.tgt) || (u.rt = (u.rt || 0) - dt) <= 0) {
      u.rt = .5; let b = null, bs = 1e9; for (const e of this.units) { if (e.dead || e.team === u.team || this.unseen(e)) continue; const d = dist(u, e) - e.r; if (d > ag || !this.attackable(e)) continue; let s = d + (e.kind === 'hero' ? (pet ? -4 : 3) : 0) + (e.decoy ? -5 : 0); if (s < bs) { bs = s; b = e; } } u.tgt = b;
    }
    const T = u.tgt; let mx = 0, mz = 0; u.moving = 0;
    if (T) { const d = dist(u, T) - T.r - u.r; u.dir += angDiff(Math.atan2(T.x - u.x, T.z - u.z), u.dir) * Math.min(1, dt * 10); if (d > R - .3) { mx = T.x - u.x; mz = T.z - u.z; } else if (u.atkCd <= 0) { u.atkCd = pet ? .6 : u.as; u.act = { n: 'atk' + (u.combo++ % 3), t: 0, d: .45 }; const o = { dmg: u.atk, look: pet ? 'wukong' : 'minion' }; if (R > 4) this.after(.2, () => u.dead || this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: u.dir, spd: 14, range: 11, look: 'orb', home: T, o, r: .3 })); else this.after(.2, () => { if (!u.dead && !T.dead) this.hit(u, T, o); }); } }
    else if (pet) { const O = u.owner; if (dist(u, O) > 3) { mx = O.x - u.x; mz = O.z - u.z; } } else { mz = fwd(u.team); const px = ((u.id % 5) - 2) * .9; mx = clamp((px - u.x) * .25, -.6, .6); }
    const l = Math.hypot(mx, mz); if (l > 0 && !(u.st.root > 0)) { const s = this.speed(u); u.x += mx / l * s * dt; u.z += mz / l * s * dt; u.moving = s; u.dir += angDiff(Math.atan2(mx, mz), u.dir) * Math.min(1, dt * 9); }
  }
  tickTower(u, dt) {
    const R = this.storm ? 6.8 : 9.5; if (u.atkCd > 0) return; if (!this.attackable(u)) return; const near = this.foes(u, e => !this.unseen(e) && dist(u, e) < R + e.r && e.kind !== 'tower'); if (!near.length) { u.tgt = null; u.heat = 0; return; }
    let T = near.find(e => e.kind === 'hero' && e.agg && this.t - e.agg < 1.2) || (u.tgt && near.includes(u.tgt) ? u.tgt : null) || near.filter(e => e.kind !== 'hero').sort((a, b) => dist(a, u) - dist(b, u))[0] || near[0];
    if (T !== u.tgt) u.heat = 0; u.tgt = T; u.atkCd = 1.05; const dmg = (T.kind === 'hero' ? 72 + this.t * .3 : 105 + this.t * .6) * (1 + (T.kind === 'hero' ? u.heat * .3 : 0)); u.heat = Math.min(4, u.heat + 1);
    this.proj({ src: u, team: u.team, x: u.x, z: u.z, y: u.kind === 'core' ? 6 : 4.4, dir: Math.atan2(T.x - u.x, T.z - u.z), spd: 17, range: 30, look: 'tower', home: T, sure: 1, r: .4, o: { dmg, look: 'tower' } }); this.emit('towershot', { u: u.id, to: T.id });
  }
  tickProj(dt) {
    for (const p of this.projs) {
      if (p.home && !p.home.dead) { const w = Math.atan2(p.home.x - p.x, p.home.z - p.z); if (p.sure || p.basic) p.dir = w; else p.dir += clamp(angDiff(w, p.dir), -(p.turn || 5) * dt, (p.turn || 5) * dt); const D = dist(p, p.home); p.y = lerp(p.y, 1.1, Math.min(1, p.spd * dt / Math.max(.5, D))); }
      const s = p.spd * dt; p.x += Math.sin(p.dir) * s; p.z += Math.cos(p.dir) * s; p.trav += s;
      for (const e of this.units) {
        if (e.dead || e.team === p.team || p.hit.has(e.id) || (e.st.hide > 0 && !p.pierce)) continue; if (p.sure && e !== p.home) continue; if (p.basic && p.home && !p.home.dead && e !== p.home) continue; if (dist(p, e) > p.r + e.r) continue;
        p.hit.add(e.id); this.hit(p.src, e, p.o); if (p.splash) { this.circle(p.src, p.x, p.z, p.splash, { dmg: p.o.dmg * .5, look: 'water' }); this.emit('fx', { n: 'splash', x: p.x, z: p.z, r: p.splash }); } if (!p.pierce) { p.dead = true; break; }
      }
      if (p.trav > p.range || (p.home && p.home.dead && p.sure)) p.dead = true; if (Math.abs(p.x) > halfWidth(p.z) + 2.5) p.dead = true;
    } this.projs = this.projs.filter(p => { if (p.dead) this.emit('projend', { p }); return !p.dead; });
  }
  tickZones(dt) { for (const z of this.zones) { z.t += dt; z.tk -= dt; if (z.follow) { z.x = z.follow.x; z.z = z.follow.z; if (z.follow.dead) z.t = 99; } if (z.t < z.dur && z.tk <= 0) { z.tk = z.tick; this.circle(z.src, z.x, z.z, z.r, z.o); } if (z.t >= z.dur) { z.dead = true; if (z.t < 90 && z.end) z.end(z); } } this.zones = this.zones.filter(z => !z.dead); }

  /* ============================================================ CPU players */
  think(u, dt) {
    if (u.dummy) { const c = u.cmd, dx = u.dummy.x - u.x, dz = u.dummy.z - u.z, l = Math.hypot(dx, dz); c.atk = false; c.cast = -1; c.mx = l > .4 ? dx / l : 0; c.mz = l > .4 ? dz / l : 0; if (l <= .4) u.dir = 0; return; }
    const A = u.ai, c = u.cmd, S = u.skill; A.t -= dt; if (A.t > 0) return; A.t = S.think * (.7 + this.rnd() * .6); A.n = (A.n || 0) + 1;
    const f = fwd(u.team), D = u.D, hpf = u.hp / u.max, ranged = D.range > 5; c.atk = false; c.cast = -1; c.mx = c.mz = 0; c.free = true;
    const seen = e => !this.unseen(e), H = this.foes(u, e => e.kind === 'hero' && seen(e) && dist(u, e) < 15), M = this.foes(u, e => (e.kind === 'minion' || e.kind === 'pet') && dist(u, e) < 12), allies = this.units.filter(a => a.kind === 'hero' && a.team === u.team && !a.dead && a !== u && dist(a, u) < 13);
    const strength = h => (h.hp / h.max + .25) * (1 + .1 * h.lvl), mine = strength(u) + allies.reduce((s, a) => s + strength(a), 0), theirs = H.reduce((s, a) => s + strength(a), 0);
    const tower = this.foes(u, e => (e.kind === 'tower' || e.kind === 'core') && this.attackable(e))[0], myWave = this.units.filter(m => m.kind === 'minion' && m.team === u.team), late = this.t > TUNE.surgeAt + 35;
    const goto = (x, z, stop = .6) => { const dx = x - u.x, dz = z - u.z, l = Math.hypot(dx, dz); if (l > stop) { c.mx = dx / l; c.mz = dz / l; } };
    const aimAt = (e, lead) => { let x = e.x, z = e.z; if (lead && e.moving && S.err < .3) { const t = dist(u, e) / lead; const mx = e.cmd ? e.cmd.mx : Math.sin(e.dir), mz = e.cmd ? e.cmd.mz : Math.cos(e.dir); x += mx * e.moving * t * .7; z += mz * e.moving * t * .7; } const er = (this.rnd() - .5) * 2 * S.err; const a = Math.atan2(x - u.x, z - u.z) + er; c.ax = Math.sin(a); c.az = Math.cos(a); c.ad = Math.hypot(x - u.x, z - u.z); };
    // step out of dangerous ground
    for (const Z of this.zones) if (Z.team !== u.team && Math.hypot(u.x - Z.x, u.z - Z.z) < Z.r + .8 && this.rnd() < S.dodge + .2) { goto(u.x + (u.x - Z.x || .3) * 5, u.z + (u.z - Z.z || .3) * 5 - f * 2); if (this.rnd() < S.dodge * .3 && Z.look !== 'skulls') c.dodge = true; if (hpf < .9) return; }
    for (const W of this.warn) if (Math.hypot(u.x - W.x, u.z - W.z) < W.r + .7 && this.rnd() < S.dodge + .45) { goto(u.x + (u.x - W.x || .3) * 5, u.z + (u.z - W.z || .3) * 5); return; }
    for (const p of this.projs) if (p.team !== u.team && p.pierce && dist(p, u) < 7 && Math.abs(angDiff(Math.atan2(u.x - p.x, u.z - p.z), p.dir)) < .5 && this.rnd() < S.dodge * .5) { const s = u.x > p.x ? 1 : -1; c.mx = s; c.mz = 0; if (p.o.big && u.dodgeCd <= 0) c.dodge = true; return; }
    const near = H.slice().sort((a, b) => dist(a, u) - dist(b, u))[0];
    for (const w of this.webs) if (w.up && !c.atk && Math.hypot(u.x - w.x, u.z - w.z) < w.r + .4) { c.atk = true; break; } // cut yourself free
    for (const k of this.kegs) if (k.up) { const d = Math.hypot(u.x - k.x, u.z - k.z); if (k.fuse > 0 && k.team !== u.team && d < 4.4 && this.rnd() < S.dodge + .4) { goto(u.x + (u.x - k.x || .3) * 5, u.z + (u.z - k.z || .3) * 5); return; } if (!k.fuse && d < 5 && this.rnd() < S.cast * .8 && H.some(e => Math.hypot(e.x - k.x, e.z - k.z) < 3.2)) { if (d < 2.3) { c.atk = true; c.ax = (k.x - u.x) / (d || 1); c.az = (k.z - u.z) / (d || 1); } else goto(k.x, k.z, 1.8); return; } }
    for (const q of this.souls) if (Math.hypot(q.x - u.x, q.z - u.z) < 9 && (!near || dist(near, u) > 4 || hpf > .5) && this.rnd() < S.cast + .25) { goto(q.x, q.z, .2); return; }
    // retreat
    if (A.mode === 'flee' && (hpf > .72 || (hpf > .5 && !near && this.t - u.dmgT > 6))) A.mode = 'push';
    if (A.mode !== 'flee' && (hpf < (S.flee || (late ? .2 : .27)) || (theirs > mine * 1.75 && hpf < .55 && H.length))) A.mode = 'flee';
    if (A.mode === 'flee') {
      const P = this.peaches.find(p => p.up && Math.hypot(p.x - u.x, p.z - u.z) < 14 && (!near || Math.hypot(p.x - near.x, p.z - near.z) > 6)); const hide = MAP.brush && MAP.brush.find(b => (b.z - u.z) * f < 3 && Math.hypot(b.x - u.x, b.z - u.z) < 11), pad = MAP.pads && !(u.padT > 0) && MAP.pads.find(b => (b.z - u.z) * f < 4 && b.z * f < -5 && Math.hypot(b.x - u.x, b.z - u.z) < 9); if (P) goto(P.x, P.z, .2); else if (hide && S.dodge > .04) goto(hide.x, hide.z, .4); else if (pad) { goto(pad.x, pad.z, .1); if (Math.hypot(pad.x - u.x, pad.z - u.z) < 2.2) c.mz = -f; } else goto(u.x * .7, -f * (MAP.core + 3), 1.5);
      if (near && dist(near, u) < 8) { D.ab.forEach((a, i) => { if (c.cast < 0 && !this.canCast(u, i) && this.rnd() < S.cast) { if (a.ai === 'heal') c.cast = i; else if (a.aim === 'dash') { c.ax = c.mx; c.az = c.mz; c.ad = a.range; c.cast = i; } else if ((a.ai === 'zone' || a.ai === 'pull' || a.ai === 'near' || a.ai === 'dmg') && dist(near, u) < a.range) { aimAt(near); c.cast = i; } } }); if (u.dodgeCd <= 0 && dist(near, u) < 4 && this.rnd() < S.dodge) c.dodge = true; }
      return;
    }
    if (hpf < .6) { const h = D.ab.findIndex(a => a.ai === 'heal'); if (h >= 0 && !this.canCast(u, h)) { c.cast = h; } }
    const P = this.peaches.find(p => p.up && Math.hypot(p.x - u.x, p.z - u.z) < 13); if (P && (hpf < .75 || (u.slot === (P.x > 0 ? 1 : 2) || this.o.mode === 1)) && (!near || dist(near, u) > 7)) { goto(P.x, P.z, .2); return; }
    // tower safety
    const waveAt = tower ? myWave.filter(m => dist(m, tower) < 10.5).length : 0, inT = tower && dist(u, tower) < 11.3, dive = late || (tower && tower.hp < tower.max * .12);
    if (inT && !waveAt && !dive) { goto(u.x * .8, u.z - f * 6); if (near && dist(near, u) < D.range + 1) { c.tid = near.id; c.atk = true; aimAt(near); } return; }
    if (inT && tower.tgt === u && tower.heat > 2 && hpf < .6) { goto(u.x, u.z - f * 6); return; }
    // choose a target
    let T = null, bs = 1e9; for (const e of H) { const d = dist(u, e); if (tower && !waveAt && !dive && dist(e, tower) < 9) continue; const s = d * .8 + e.hp / e.max * 9 + (e.D.role === 'Tank' ? 3 : 0) - (e.hp < this.atkd(u) * 3 ? 6 : 0) + (e.you ? S.focus || 0 : 0); if (d < D.range + 8 && s < bs) { bs = s; T = e; } }
    const brave = mine >= theirs * .8 || hpf > .75 || late;
    if (T && brave) {
      const d = dist(u, T); this.tryCast(u, T, H, M, S, aimAt); const want = ranged ? D.range * .85 : D.range * .7; if (d > want) goto(T.x, T.z); else if (ranged && d < D.range * .5) goto(u.x + (u.x - T.x), u.z + (u.z - T.z) - f * 2); else if (this.rnd() < .5) { const s = (u.id + A.n >> 2) % 2 ? 1 : -1; c.mx = (T.z - u.z) / (d || 1) * s * .6; c.mz = -(T.x - u.x) / (d || 1) * s * .6; }
      if (d < D.range + T.r + (D.lunge || 0)) { c.atk = true; c.tid = T.id; if (c.cast < 0) aimAt(T); } return;
    }
    if (tower && inT && waveAt && (M.length < 3 || late)) { const d = dist(u, tower) - tower.r; if (d > D.range * .8) goto(tower.x + (u.slot - 1) * 1.5, tower.z); if (d < D.range + 1) { c.atk = true; c.tid = tower.id; aimAt(tower); if (this.rnd() < .15 * S.cast) { const k = D.ab.findIndex((a, i) => i < 3 && a.ai === 'dmg' && !this.canCast(u, i)); if (k >= 0) c.cast = k; const s = D.ab.findIndex(a => a.ai === 'summon'); if (s >= 0 && !this.canCast(u, s)) c.cast = s; } } return; }
    if (M.length) {
      const m = M.sort((a, b) => dist(u, a) + a.hp / a.max * 2 - dist(u, b) - b.hp / b.max * 2)[0], d = dist(u, m); if (d > D.range * .8 + m.r) goto(m.x, m.z); if (d < D.range + m.r + (D.lunge || 0)) { c.atk = true; c.tid = m.id; aimAt(m); }
      if (M.length >= 3 && this.rnd() < S.cast * (D.res === 'spirit' ? .5 : .22)) { const k = D.ab.findIndex((a, i) => i < 3 && ['dmg', 'pull', 'zone', 'near'].includes(a.ai) && !this.canCast(u, i) && d < a.range && (D.res === 'spirit' ? u.res > 55 : u.res > 60)); if (k >= 0) { aimAt(m); c.cast = k; } } return;
    }
    // walk up with the wave
    let front = null; for (const m of myWave) if (front == null || (m.z - front) * f > 0) front = m.z; const mineT = this.units.filter(e => e.team === u.team && !e.dead && (e.kind === 'tower' || e.kind === 'core')).sort((a, b) => a.tier - b.tier)[0];
    const base = mineT ? mineT.z + f * 4 : 0; let gz = front == null ? base : front - f * (ranged ? 3.5 : 1); if ((gz - base) * f < 0) gz = base; if (MAP.pads && !(u.padT > 0) && front != null && (front - u.z) * f > 16) { const b = MAP.pads.find(b => (b.z - u.z) * f > 0 && (b.z - u.z) * f < 12 && (b.x > 0) === (u.slot > 0)); if (b) { goto(b.x, b.z, .1); return; } } goto((u.slot - 1) * 3.2 + (this.o.mode === 1 ? 1.5 : 0), gz, 1.2);
  }
  tryCast(u, T, H, M, S, aimAt) {
    if (this.rnd() > S.cast) return; const d = dist(u, T), c = u.cmd, safe = H.length <= 1 + this.units.filter(e => e.kind === 'hero' && e.team === u.team && !e.dead && e !== u && dist(e, T) < 10).length;
    for (const i of [3, 1, 0, 2]) {
      const a = u.D.ab[i]; if (this.canCast(u, i)) continue; let ok = false;
      switch (a.ai) {
        case 'dmg': ok = d < a.range * .92; break; case 'zone': ok = d < a.range + 1; break; case 'near': ok = d < a.radius * .95; break; case 'pull': ok = d < a.radius && d > 1; break; case 'summon': ok = d < 8; break;
        case 'gap': ok = safe && (d > u.D.range + 1 || u.D.res === 'spirit' && u.res > 60) && d < a.range + 2; break; case 'flee': ok = d < 3.6 && u.hp < u.max * .7; break; case 'heal': ok = u.hp < u.max * .55; break;
        case 'ultself': ok = d < 7 && T.hp > T.max * .25; break; case 'ultnear': ok = d < 6 && T.hp > T.max * .15; break; case 'ultline': ok = d < 10 && (H.length > 1 || T.hp < T.max * .75); break; case 'ultspot': ok = d < a.range && (H.length > 1 || T.hp < T.max * .75); break;
      }
      if (ok) { aimAt(T, a.aim === 'line' ? 24 : a.aim === 'spot' ? 18 : 0); if (a.ai === 'flee') { c.ax *= -1; c.az *= -1; c.ad = a.range; } c.cast = i; return; }
    }
  }
}
if (typeof module !== "undefined") module.exports = { Sim, HERO_IDS, HEROES, MAPS, TUNE };
