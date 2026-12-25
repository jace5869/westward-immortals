'use strict';
/* Makes server/site: the page and its files, ready to hand out. Run: node server/site.js [folder]
   It builds the ordinary hosted page (build.js), then
   - takes Three.js, the fonts and the script out into files of their own, so nothing is fetched from anywhere else,
   - marks the page with a fingerprint: every other file lives under /v/<fingerprint>/ and may be kept for ever,
   - packs each file with brotli and gzip once, instead of at every visit. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), out = path.resolve(process.argv[2] || path.join(__dirname, 'site')), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };

execFileSync(process.execPath, ['build.js', 'hosted'], { cwd: root, stdio: 'inherit' });
let page = read('index.html'); const once = (re, to) => { const n = (page.match(new RegExp(re.source, re.flags + 'g')) || []).length; if (n !== 1) throw new Error(`the page has changed: ${re} found ${n} times`); page = page.replace(re, to); };
const files = new Map(); let code = ''; once(/<script>\n("use strict";[\s\S]*?)\n<\/script>/, (_, c) => { code = c; return '<script src="game.js"></script>'; });
once(/<script src="https:\/\/cdn[^"]*three[^"]*"><\/script>/, '<script src="lib/three.min.js"></script>'); once(/<link href="https:\/\/fonts[^>]*>/, '<link href="lib/fonts.css" rel="stylesheet">'); page = page.replace(/<meta name="claude:[^>]*>\n?/g, '');
files.set('game.js', Buffer.from(code)); files.set('lib/three.min.js', Buffer.from(read('lib/three.min.js'))); files.set('lib/fonts.css', Buffer.from(read('lib/fonts.css'))); for (const f of fs.readdirSync(path.join(root, 'lib'))) if (f.endsWith('LICENSE.txt')) files.set('lib/' + f, Buffer.from(read('lib/' + f)));
const PACK = {}; for (const f of ['assets.js', 'assets-closeups.js']) { if (!fs.existsSync(path.join(root, f))) throw new Error(`${f} is missing: it holds the music and the hero models`); new Function('PACK', read(f).replace(/^window\.PACK[^\n]*\n/, ''))(PACK); }
for (const k in PACK) { if (!/^(music|models)\/[\w-]+\.(mp3|json|png)$/.test(k)) throw new Error('unexpected file ' + k); files.set(k, k.endsWith('.json') ? Buffer.from(JSON.stringify({ glb: PACK[k] })) : Buffer.from(PACK[k], 'base64')); }
const sum = crypto.createHash('sha256').update(page); for (const [k, b] of files) sum.update(k).update(b); const hash = sum.digest('hex').slice(0, 12);
once(/<head>/, `<head><base href="/v/${hash}/"><meta name="wi-build" content="${hash}">`); files.set('index.html', Buffer.from(page));

fs.rmSync(out, { recursive: true, force: true }); const list = {}; let raw = 0, sent = 0;
for (const [k, b] of files) {
  const f = path.join(out, k), e = { type: TYPE[path.extname(k)] || 'application/octet-stream', size: b.length, tag: crypto.createHash('sha256').update(b).digest('base64url').slice(0, 16) }; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b);
  if (!/\.(mp3|png)$/.test(k)) { const br = zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: b.length > 5e5 && k.endsWith('.json') ? 7 : 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 22, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } }), gz = zlib.gzipSync(b, { level: 9 }); fs.writeFileSync(f + '.br', br); fs.writeFileSync(f + '.gz', gz); e.br = br.length; e.gz = gz.length; } list[k] = e; raw += b.length; sent += e.br || b.length;
}
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ hash, files: list }));
const mb = n => (n / 1048576).toFixed(1) + ' MB', some = re => Object.keys(list).filter(k => re.test(k)).reduce((a, k) => a + (list[k].br || list[k].size), 0);
console.log(`site ${hash}: ${files.size} files, ${mb(raw)}, sent as ${mb(sent)} (page and code ${mb(some(/html|\.js$|css/))}, hero models ${mb(some(/models\/[a-z]+\./))}, close-ups ${mb(some(/-close/))}, music ${mb(some(/mp3/))})`);
