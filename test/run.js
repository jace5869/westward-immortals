// npm test: builds the game, then checks the rules. Ends with an error if anything is off.
const { spawnSync } = require('child_process'), path = require('path'); process.chdir(path.join(__dirname, '..')); let bad = 0;
const run = (what, args, check) => { const r = spawnSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 1e8 }), out = r.stdout + r.stderr, no = r.status !== 0 ? 'stopped with an error' : check(out); if (no) { bad++; console.log('BAD ', what + ':', no, '\n' + out.slice(-1500)); } else console.log('ok  ', what); };
run('build', ['build.js'], o => !/playable\.html/.test(o) && 'no page made');
run('troop rigs, shared textures and loading fallback', ['test/test-troops.js'], o => !o.includes('Troop fallback OK') && 'incomplete troop checks');
run('old bugs stay fixed', ['test/test-round-1-fixes.js'], o => ['12.98 13.00', 'immune foe: 0.0'].find(s => !o.includes(s)) && 'numbers changed');
run('support, and the same seed gives the same match', ['test/test-support.js'], o => /BAD/.test(o) && 'see the BAD lines');
run('second versions, sets and runs', ['test/test-sets.js'], o => /BAD/.test(o) && 'see the BAD lines');
run('Iron Fan, the Bone Spirit and Sha fight their own way', ['test/test-ways.js'], o => /BAD/.test(o) && 'see the BAD lines');
run('grave rot, and escapes of computer heroes', ['test/test-rot.js'], o => (/BAD/.test(o) || !/escapes in a fight/.test(o)) && 'see the BAD lines');
run('the ultimate fills with damage and healing', ['test/test-ult.js'], o => (/BAD/.test(o) || !/whole match/.test(o)) && 'see the BAD lines');
run('matches last 3 to 5 minutes', ['test/test-match-length.js', '8'], o => { const L = [...o.matchAll(/in3-5 (\d)\/8/g)].map(q => +q[1]); return (L.length !== 6 || L.some(n => n < 7)) && 'some matches are too short or too long'; });
process.exit(bad ? 1 : 0);
