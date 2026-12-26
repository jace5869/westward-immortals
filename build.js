// node build.js          -> playable.html   (double-click it: works offline, reads assets.js and assets-closeups.js beside it)
// node build.js hosted   -> dist/           (the live version: Three.js and fonts from a CDN, assets fetched from music/ and models/)
const fs = require('fs'), path = require('path'); process.chdir(__dirname);
const dir = d => fs.readdirSync('src/' + d).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f.slice(0, -3)); // whole folders
const order = ['sim', 'ways', 'arts', ...dir('maps'), 'sculpt', 'faces', 'heroes', 'anim', 'models', 'world', ...dir('kit'), 'post', ...dir('arenas'), 'fx', 'fx2', 'fx3', ...dir('ults'), ...dir('bosses'), 'keep', 'wear', 'grow', 'audio', 'music', 'cards', 'main', 'view', 'hud', 'wardrobe'], mode = process.argv[2] || 'playable';
const read = f => fs.readFileSync(f, 'utf8');
// the offline game cannot fetch files from disk, so assets/ is packed as text into two scripts beside it (made again when a file in assets/ is newer)
const files = () => ['music', 'models'].flatMap(d => fs.readdirSync('assets/' + d).filter(f => !f.startsWith('.')).sort().map(f => d + '/' + f)), key = f => f.replace('.glb', '.json'), b64 = f => fs.readFileSync('assets/' + f).toString('base64');
function pack() {
  const all = files(), close = f => f.endsWith('-close.glb');
  for (const [out, L] of [['assets.js', all.filter(f => !close(f))], ['assets-closeups.js', all.filter(close)]]) {
    const when = fs.existsSync(out) ? fs.statSync(out).mtimeMs : 0; if (when && !L.some(f => fs.statSync('assets/' + f).mtimeMs > when) && fs.readFileSync(out, 'utf8').split('\nPACK[').length - 1 === L.length) continue;
    fs.writeFileSync(out, 'window.PACK = window.PACK || {}; var PACK = window.PACK;\n' + L.map(f => `PACK[${JSON.stringify(key(f))}]="${b64(f)}";`).join('\n')); console.log('packed', out, L.length, 'files');
  }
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
if (mode !== 'hosted') { pack(); fs.writeFileSync('playable.html', h); console.log('playable.html', (h.length / 1024 | 0) + ' KB'); }
else { // the live version: dist/ holds everything a web host needs. Models are GLB files wrapped as { glb: base64 } JSON, because some hosts refuse .glb
  fs.rmSync('dist', { recursive: true, force: true }); for (const d of ['music', 'models']) fs.mkdirSync('dist/' + d, { recursive: true });
  for (const f of files()) f.endsWith('.glb') ? fs.writeFileSync('dist/' + key(f), JSON.stringify({ glb: b64(f) })) : fs.copyFileSync('assets/' + f, 'dist/' + f);
  fs.writeFileSync('dist/index.html', h); console.log('dist/index.html', (h.length / 1024 | 0) + ' KB, plus', files().length, 'files');
}
