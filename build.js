// node build.js          -> playable.html   (double-click it: works offline, reads assets.js and assets-closeups.js beside it)
// node build.js hosted   -> index.html      (the live version: Three.js and fonts from a CDN, assets fetched from music/ and models/)
// node build.js unpack   -> writes music/ and models/ as ordinary .mp3, .glb, .json and .png files
const fs = require('fs'), path = require('path'); process.chdir(__dirname);
const dir = d => fs.readdirSync('src/' + d).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f.slice(0, -3)); // whole folders
const order = ['sim', ...dir('maps'), 'sculpt', 'faces', 'heroes', 'anim', 'models', 'world', ...dir('kit'), 'post', ...dir('arenas'), 'fx', ...dir('ults'), ...dir('bosses'), 'wear', 'audio', 'music', 'cards', 'main', 'view', 'hud', 'wardrobe'], mode = process.argv[2] || 'playable';
const read = f => fs.readFileSync(f, 'utf8');
if (mode === 'unpack') {
  const PACK = {}; for (const f of ['assets.js', 'assets-closeups.js']) if (fs.existsSync(f)) new Function('PACK', read(f).replace(/^window\.PACK[^\n]*\n/, ''))(PACK);
  for (const k in PACK) { fs.mkdirSync(path.dirname(k), { recursive: true }); const b = Buffer.from(PACK[k], 'base64'); if (k.endsWith('.json')) { fs.writeFileSync(k, JSON.stringify({ glb: PACK[k] })); fs.writeFileSync(k.replace('.json', '.glb'), b); } else fs.writeFileSync(k, b); }
  console.log('unpacked', Object.keys(PACK).length, 'files'); process.exit();
}
// playable.html cannot fetch files from disk, so this answers the game's own requests from the packed data
const shim = `(() => { const P = window.PACK || {}, F = window.fetch.bind(window), raw = k => { const s = atob(P[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  window.fetch = (u, o) => typeof u === 'string' && P[u] ? Promise.resolve(new Response(u.endsWith('.json') ? '{"glb":"' + P[u] + '"}' : raw(u))) : /^(music|models)\\//.test(u) ? Promise.resolve(new Response('', { status: 404 })) : F(u, o);
  THREE.DefaultLoadingManager.setURLModifier(u => P[u] ? 'data:image/png;base64,' + P[u] : u); })();`;
let h = read('src/index.html');
const code = order.map(n => read('src/' + n + '.js').replace(/if \(typeof module.*\n/, '')).join('\n');
try { new (require('vm').Script)(code, { filename: 'joined source' }); } catch (e) { console.error('BUILD ERROR (all files share one scope):', e.message, '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n').slice(0, 400)); process.exit(1); }
const libs = mode === 'hosted'
  ? '<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>'
  : '<script>' + read('lib/three.min.js').replace(/<\/script/gi, '<\\/script') + '</script>\n<script src="assets.js"></script>\n<script src="assets-closeups.js"></script>\n<script>' + shim + '</script>';
if (mode !== 'hosted') h = h.replace(/<link href="https:\/\/fonts[^>]*>/, () => '<style>' + read('lib/fonts.css') + '</style>');
h = h.replace('<!--LIBS-->', () => libs).replace('<!--SCRIPTS-->', () => '<script>\n"use strict";\n' + code + '\n</script>');
const out = mode === 'hosted' ? 'index.html' : 'playable.html'; fs.writeFileSync(out, h); console.log(out, (h.length / 1024 | 0) + ' KB');
