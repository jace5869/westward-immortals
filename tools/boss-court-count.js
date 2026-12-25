// node tools/boss-court-count.js [low]  -> triangles per layer and build time of the court boss, without a browser
const fs = require('fs'), path = require('path'), R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
global.THREE = require('../lib/three.min.js');
const code = [R('src/sim.js').replace(/if \(typeof module.*\n/, ''), R('src/sculpt.js'), R('src/bosses/_index.js'), R('src/bosses/court.js')].join('\n') + `
const low = process.argv[2] === 'low'; const mo = meshLayer, mg = meshGrid; const rows = [];
meshLayer = (L, W, idx, out) => { const i0 = out.I.length, t = Date.now(); const r = mo(L, W, idx, out); rows.push([(out.I.length - i0) / 3, Date.now() - t, L.prims[0].b + ' ' + L.prims.length + ' prims, cell ' + L.cell.toFixed(4)]); return r; };
meshGrid = (L, W, idx, out) => { const i0 = out.I.length; const r = mg(L, W, idx, out); rows.push([(out.I.length - i0) / 3, 0, 'grid ' + L.b]); return r; };
const t0 = Date.now(), b = BOSSES.court.build(low), ms = Date.now() - t0; let tri = 0; b.root.traverse(q => { if (q.isMesh) tri += q.geometry.index.count / 3; });
for (const r of rows) console.log(String(r[0]).padStart(7), String(r[1]).padStart(5) + ' ms', r[2]);
console.log('total', tri, 'triangles,', ms, 'ms');
b.update(1 / 60, { act: null, mv: 0, dead: false }); b.update(1 / 60, { act: { n: 'slam', t: .5, d: 1.4 }, mv: 0 }); b.update(1 / 60, { dead: true });`;
new Function(code)();
