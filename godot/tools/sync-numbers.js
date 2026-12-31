/* Copies every hero's and ability's texts and numbers from the rules into data/gear.json, for the menus.
   node godot/tools/sync-numbers.js     after a change to numbers in src/sim.js or src/arts.js
   export-wear.js writes the same two tables, with all the rest of that file, but needs the browser. */
const fs = require('fs'), path = require('path'), { HEROES, HERO_IDS, Sim } = require('../../src/sim.js');
const F = path.join(__dirname, '../data/gear.json'), D = JSON.parse(fs.readFileSync(F, 'utf8')), was = JSON.stringify([D.heroes, D.alts]);
const txt = q => { const o = {}; for (const k in q) if (['string', 'number', 'boolean'].includes(typeof q[k])) o[k] = q[k]; return o; };
for (const h of HERO_IDS) { const H = HEROES[h]; D.heroes[h] = { ...txt(H), passive: H.passive, ab: H.ab.map(txt) }; D.alts[h] = Sim.ALTS[h].map(txt); }
const now = JSON.stringify([D.heroes, D.alts]); if (now !== was) fs.writeFileSync(F, JSON.stringify(D));
console.log(now === was ? 'gear.json: heroes and abilities already match the rules' : 'gear.json: heroes and abilities updated from the rules');
/* where every piece of music loops, in seconds, from src/music.js: data/loops.json */
const M = fs.readFileSync(path.join(__dirname, '../../src/music.js'), 'utf8'), T = Function('return ' + M.match(/const TRACK = (\{[\s\S]*?\});/)[1])(), LF = path.join(__dirname, '../data/loops.json'), L = JSON.stringify(Object.fromEntries(Object.entries(T).map(([k, v]) => [k, [v.a, v.b]])));
if (!fs.existsSync(LF) || fs.readFileSync(LF, 'utf8') !== L) { fs.writeFileSync(LF, L); console.log('loops.json: updated'); } else console.log('loops.json: matches');
