/* ============================================================
   GROW — what a hero earns by being played: levels, second versions of
   the abilities, weapon finishes, clouds and titles. Saved in the browser
   with the wardrobe (wi.grow). Nothing here is bought or drawn by lot.
   ============================================================ */
/* weapon finishes. a light, b dark, r rough, g glow on the brightest parts, trail = the ribbon it leaves */
const FORGE = [
  { n: 'As it was forged' },
  { n: 'Moon Steel', lv: 5, d: 'Quenched in a well with the moon in it.', a: 'eef6ff', b: '34486e', r: .16, g: .1, trail: ['#ffffff', '#6fa8ff'] },
  { n: 'Dragon Jade', lv: 9, d: 'Cut from the Dragon King\u2019s own pillars.', a: 'c8ffe6', b: '0c5a48', r: .12, g: .35, trail: ['#d8fff0', '#17c890'] },
  { n: 'Fire of Heaven', lv: 10, d: 'It has never cooled since the day it was made.', a: 'ffd05a', b: '7a1204', r: .3, g: 1.5, trail: ['#fff0a8', '#ff4a0a'] },
];
const CLOUDS = [
  { n: 'White Cloud', c: ['#ffffff', '#ffe9b8'], s: '#ffd76a' },
  { n: 'First Light', lv: 3, d: 'The colour of the sky just before the sun.', c: ['#ffd6c0', '#ff9ec4'], s: '#ffc0a0' },
  { n: 'Thunderhead', lv: 7, d: 'It mutters while you ride it.', c: ['#5a5478', '#8a84b8'], s: '#9ad8ff' },
  { n: 'Nine Colours', lv: 10, d: 'Seen once, over the birth of a stone egg.', c: ['#ff9ab0', '#ffd88a', '#9affc0', '#8ad0ff', '#c8a0ff'], s: '#ffffff' },
];
const TITLES = { // earned at level 5 and level 10
  wukong: ['Keeper of the Heavenly Horses', 'Great Sage, Equal of Heaven'], tang: ['Sworn Brother of the Emperor', 'Buddha of Sandalwood Merit'], sha: ['The General Who Lifts the Curtain', 'The Golden-Bodied Arhat'], bajie: ['Son-in-Law of Gao Village', 'Cleanser of the Altar'],
  dragon: ['Prisoner of Eagle\u2019s Grief Stream', 'Horse of the Eight Heavenly Legions'], fan: ['Keeper of the True Fan', 'Immortal of Emerald Cloud Mountain'], bull: ['Eldest of the Seven Sages', 'The White Bull of a Thousand Li'], bone: ['She Who Fooled the Monk', 'Empress of the White Ridge'],
};
const ORDER = { 2: 0, 4: 1, 6: 2, 8: 3 }; // hero level: which ability gets its second version
const Grow = {
  s: null, trial: {}, MAX: 10,
  load() { const s = store.get('grow', null); this.s = Object.assign({ xp: {}, kit: {}, seen: {} }, s || {}); if (!s) { for (const h in Wear.s.wins) this.s.xp[h] = Math.min(600, Wear.s.wins[h] * 110); this.save(); } return this; }, // wins from before there were levels still count
  save() { store.set('grow', this.s); },
  need: l => 30 + 30 * l, // from level l to the next: 60, 90 ... 300
  at(xp) { let l = 1; while (l < this.MAX && xp >= this.need(l)) xp -= this.need(l++); return { l, xp: l >= this.MAX ? 0 : xp, of: l >= this.MAX ? 0 : this.need(l) }; },
  lvl(h) { return this.at(this.s.xp[h] || 0).l; },
  has(h, i) { return this.lvl(h) >= (i + 1) * 2; },
  /* the versions this hero takes into a match. In Practice you may also try what is still locked */
  kit(h, practice) { const k = this.s.kit[h] || [], t = this.trial[h] || []; return [0, 1, 2, 3].map(i => practice && t[i] != null ? t[i] : k[i] && this.has(h, i) ? 1 : 0); },
  use(h, i, v) { if (v && !this.has(h, i)) { (this.trial[h] ||= [])[i] = 1; return; } if (this.trial[h]) this.trial[h][i] = null; (this.s.kit[h] ||= [0, 0, 0, 0])[i] = v; this.s.seen[h + i] = 1; this.save(); },
  title(h) { const l = this.lvl(h); return l >= 10 ? TITLES[h][1] : l >= 5 ? TITLES[h][0] : HEROES[h].title; },
  /* what level l brings to hero h: [kind, value, name, line] */
  gifts(h, l) { const G = []; if (ORDER[l] != null) { const i = ORDER[l], a = ALTS[h][i]; G.push(['art', i, a.n, `A second version of ${HEROES[h].ab[i].n}`]); } for (const [k, L] of [['weapon', FORGE], ['cloud', CLOUDS]]) L.forEach((q, i) => { if (q.lv === l) G.push([k, i, q.n, k === 'weapon' ? (h === 'tang' || HEROES[h].range > 5 && h !== 'fan' ? 'New look for your jewels' : 'New look for your weapon') : 'New cloud to ride']); }); if (l === 5 || l === 10) G.push(['title', l === 10 ? 2 : 1, TITLES[h][l === 10 ? 1 : 0], 'New title']); if (l === 10 && LOOKS[h][4]) G.push(['skin', 4, LOOKS[h][4].n, 'New armor']); return G; },
  /* a match is over: how much was it worth, and what does it bring? */
  match(s, u, won, best) { const h = u.hid, a = this.at(this.s.xp[h] || 0), n = Math.round((45 + (won ? 45 : 0) + Math.min(45, u.k * 4 + u.as * 3 + (u.stats.heal + u.stats.shield + u.stats.guard) / 160) + (best ? 15 : 0)) * [.85, 1, 1.25][s.o.diff]); this.s.xp[h] = (this.s.xp[h] || 0) + n; this.save(); const b = this.at(this.s.xp[h]), gifts = []; for (let l = a.l + 1; l <= b.l; l++) gifts.push(...this.gifts(h, l)); return { n, a, b, gifts }; },
  next(h) { const l = this.lvl(h); for (let k = l + 1; k <= this.MAX; k++) { const G = this.gifts(h, k); if (G.length) return [k, G]; } return null; },
  news(h) { return [0, 1, 2, 3].filter(i => this.has(h, i) && !this.s.seen[h + i]).length; },
};
const trailOf = u => { const w = u.look && u.look.weapon; return w ? FORGE[w].trail : TRAILC[u.hid]; }, cloudOf = u => CLOUDS[u.look && u.look.cloud || 0];
