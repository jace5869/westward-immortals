'use strict';
/* The match server: hands out the page, keeps the rooms, and passes messages. One process, one dependency (ws).
   Settings come from the environment; see README.md. Nothing is written to disk. */
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const { Sim, MAPS, setMap } = require('../src/sim.js');
const { WIRE_V, WireIn } = require('../src/wire.js');
const { Room, now } = require('./room.js');

const num = (k, d) => { const v = +process.env[k]; return Number.isFinite(v) && process.env[k] !== '' && process.env[k] != null ? v : d; };
const CFG = { port: num('PORT', 8080), host: process.env.HOST || '0.0.0.0', rooms: num('MAX_ROOMS', 20), perIp: num('MAX_PER_ADDRESS', 60), proxy: process.env.TRUST_PROXY === '1', origins: (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean), site: process.env.SITE_DIR || path.join(__dirname, 'site') };
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789'; // no vowels, so no words; no 0, 1 or O, so nothing to misread

/* so many of something each second, with some saved up */
class Bucket { constructor(rate, most) { this.r = rate; this.m = this.n = most; this.t = now(); } take(k = 1) { const t = now(); this.n = Math.min(this.m, this.n + (t - this.t) * this.r); this.t = t; if (this.n < k) return false; this.n -= k; return true; } get full() { return this.n + (now() - this.t) * this.r >= this.m; } }

/* ---------- one connection ---------- */
class Sock {
  constructor(hub, ws, ip) {
    this.hub = hub; this.ws = ws; this.ip = ip; this.room = this.p = null; this.alive = now(); this.bins = new Bucket(75, 150); this.words = new Bucket(6, 30); this.size = new Bucket(8192, 32768); this.strikes = 0;
    ws.on('message', (d, bin) => { this.alive = now(); try { this.hear(d, bin); } catch (e) { this.strike(e); } }); ws.on('pong', () => { this.alive = now(); }); ws.on('error', () => { }); ws.on('close', () => { hub.socks.delete(this); hub.count(ip, -1); const { room, p } = this; this.room = this.p = null; if (room && p && p.sock === this) room.drop(p); });
    this.wait = setTimeout(() => { if (!this.room) this.bye('slow'); }, 15000);
  }
  strike(e) { if (!(e instanceof RangeError || e instanceof SyntaxError)) this.hub.log('message error: ' + (e && e.stack || e)); if (++this.strikes > 20) this.bye('bad'); }
  hear(d, bin) {
    if (!this.size.take(d.length)) return this.strike(new RangeError('too much')); if (bin) {
      if (!this.bins.take()) return this.strike(new RangeError('too often')); const n = new WireIn(d), op = n.u8(); if (op === 2 && d.length === 2) return this.bin(d); if (!this.room || !this.p) throw new RangeError('not in a room'); if (op === 1) this.room.input(this.p, n); else if (op === 3) this.room.choose(this.p, n); else throw new RangeError('unknown message'); return;
    }
    if (!this.words.take()) return this.strike(new RangeError('too often')); const m = JSON.parse(d.toString()); if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.t !== 'string') throw new RangeError('not a message'); if (this.room) { if (!this.room.says(this.p, m)) throw new RangeError('unknown message'); return; }
    if (m.t !== 'make' && m.t !== 'join') throw new RangeError('say hello first'); if (m.v !== WIRE_V || this.hub.build && typeof m.build === 'string' && m.build !== this.hub.build) return this.bye('old');
    const room = m.t === 'make' ? this.hub.make(this.ip) : this.hub.find(m.code, this.ip), p = typeof room === 'string' ? room : room.join(this, m); if (typeof p === 'string') return this.bye(p); clearTimeout(this.wait); this.room = room; this.p = p;
  }
  json(m) { this.text(JSON.stringify(m)); }
  text(s) { if (this.ws.readyState === 1) this.ws.send(s); }
  bin(b) { if (this.ws.readyState === 1) this.ws.send(b, { binary: true }); }
  waiting() { return this.ws.bufferedAmount; }
  /* they left the room but may make or join another */
  left() { this.room = this.p = null; this.json({ t: 'left' }); this.wait = setTimeout(() => { if (!this.room) this.bye('slow'); }, 60000); }
  bye(c) { const { room, p } = this; this.room = this.p = null; clearTimeout(this.wait); if (room && p && p.sock === this) room.drop(p); this.json({ t: 'bye', c }); this.ws.close(c === 'bad' ? 1008 : 1000, c); setTimeout(() => this.ws.terminate(), 2000).unref(); }
}

/* ---------- all rooms ---------- */
class Hub {
  constructor(opt = {}) { this.rooms = new Map(); this.socks = new Set(); this.ips = new Map(); this.guess = new Map(); this.slow = 0; this.log = opt.log || (s => console.log(s)); this.tap = opt.tap || null; this.build = ''; this.shut = false; this.max = opt.rooms ?? CFG.rooms; this.perIp = opt.perIp ?? CFG.perIp; this.busy = 0; const loop = () => { const t = now(); for (const r of this.rooms.values()) try { r.tick(t); } catch (e) { this.log(`room ${r.code} failed: ${e && e.stack || e}`); this.close(r, 'error'); } this.busy += now() - t; this.timer = setTimeout(loop, this.rooms.size ? 4 : 60); }; loop(); this.each = setInterval(() => this.sweep(), 1000); }
  count(ip, d) { const n = (this.ips.get(ip) || 0) + d; if (n > 0) this.ips.set(ip, n); else this.ips.delete(ip); return n; }
  bucket(kind, ip, rate, most) { const k = kind + ip; let b = this.guess.get(k); if (!b) this.guess.set(k, b = new Bucket(rate, most)); return b.take(); }
  make(ip) { if (this.shut) return 'restart'; if (this.rooms.size >= this.max * 5) return 'busy'; /* waiting rooms cost next to nothing; matches are counted when they start */ if (!this.bucket('m', ip, .1, 20)) return 'often'; let code; do code = Array.from({ length: 5 }, () => LETTERS[require('crypto').randomInt(LETTERS.length)]).join(''); while (this.rooms.has(code)); const r = new Room(this, code); this.rooms.set(code, r); return r; }
  find(code, ip) { if (typeof code !== 'string' || code.length > 12) return 'nocode'; const r = this.rooms.get(code.toUpperCase().replace(/[^A-Z0-9]/g, '')); if (r) return r; return this.bucket('g', ip, .5, 30) ? 'nocode' : 'often'; } // nobody finds a room by trying codes
  close(r, why) { this.rooms.delete(r.code); try { r.close(why); } catch { } }
  sweep() { const t = now(); for (const r of [...this.rooms.values()]) { let why = 'error'; try { why = r.sweep(t); } catch (e) { this.log(`room ${r.code} failed: ${e && e.stack}`); } if (why) this.close(r, why); } for (const s of this.socks) { const q = t - s.alive; if (q > 25) s.ws.terminate(); else if (q > 8 && !s.pinged) { s.pinged = true; s.ws.ping(); } else if (q < 8) s.pinged = false; } for (const [k, b] of this.guess) if (b.full) this.guess.delete(k); }
  get playing() { let n = 0; for (const r of this.rooms.values()) if (r.sim) n++; return n; }
  get players() { let n = 0; for (const r of this.rooms.values()) n += r.online; return n; }
  status() { return { ok: !this.shut, rooms: this.rooms.size, playing: this.playing, players: this.players, skipped: this.slow }; }
  stop() { clearTimeout(this.timer); clearInterval(this.each); }
}

/* ---------- the page and its files, packed beforehand by site.js ---------- */
class Site {
  constructor(dir) { this.files = {}; this.hash = ''; this.dir = dir; try { const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')); this.files = m.files; this.hash = m.hash; } catch { } }
  serve(q, s, name) {
    const v = /^v\/([0-9a-f]{6,40})\/(.+)$/.exec(name); if (v) name = v[2]; if (name === '' || name === 'index.html') name = 'index.html'; const f = Object.hasOwn(this.files, name) ? this.files[name] : null; if (!f) return s.writeHead(404, { 'Content-Type': 'text/plain', ...SAFE }).end('Not found\n');
    const A = String(q.headers['accept-encoding'] || ''), enc = f.br && /\bbr\b/.test(A) ? 'br' : f.gz && /\bgzip\b/.test(A) ? 'gz' : '', tag = `"${f.tag}${enc}"`, H = { 'Content-Type': f.type, ETag: tag, Vary: 'Accept-Encoding', 'Cache-Control': v && v[1] === this.hash ? 'public, max-age=31536000, immutable' : 'no-cache', ...SAFE }; if (name === 'index.html') Object.assign(H, PAGE); if (q.headers['if-none-match'] === tag) return s.writeHead(304, H).end();
    if (enc) H['Content-Encoding'] = enc === 'br' ? 'br' : 'gzip'; H['Content-Length'] = enc ? f[enc] : f.size; s.writeHead(200, H); if (q.method === 'HEAD') return s.end(); const r = fs.createReadStream(path.join(this.dir, name + (enc ? '.' + enc : ''))); r.on('error', () => s.destroy()); s.on('close', () => r.destroy()); r.pipe(s);
  }
}
const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }, PAGE = { 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' ws: wss: data: blob:; base-uri 'self'; form-action 'none'; frame-ancestors 'self'", 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };

function serve(opt = {}) {
  const hub = new Hub(opt), site = new Site(opt.site || CFG.site); hub.build = site.hash;
  const web = http.createServer({ headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 30000, maxHeaderSize: 8192 }, (q, s) => {
    if (q.method !== 'GET' && q.method !== 'HEAD') return s.writeHead(405, { Allow: 'GET, HEAD', ...SAFE }).end(); const p = q.url.split('?')[0]; const json = (c, o) => { s.writeHead(c, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SAFE }); s.end(JSON.stringify(o)); };
    if (p === '/healthz') return json(hub.shut ? 503 : 200, hub.status()); if (p === '/api/online') return json(200, { game: 'westward', v: WIRE_V, build: site.hash, open: !hub.shut }); let name; try { name = decodeURIComponent(p.slice(1)); } catch { name = '?'; } site.serve(q, s, name);
  }); web.maxConnections = 1200;
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false, clientTracking: false });
  web.on('upgrade', (q, sock, head) => {
    sock.on('error', () => { }); const no = (c, t) => { sock.end(`HTTP/1.1 ${c} ${t}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); }, ip = CFG.proxy && q.headers['x-forwarded-for'] ? String(q.headers['x-forwarded-for']).split(',').pop().trim() : q.socket.remoteAddress || '?', from = q.headers.origin; if (q.url.split('?')[0] !== '/ws') return no(404, 'Not Found');
    if (from) { let h = ''; try { h = new URL(from).host; } catch { } if (h !== q.headers.host && !CFG.origins.includes(from)) return no(403, 'Forbidden'); } // only our own page may open a line
    if (hub.shut || hub.socks.size >= hub.max * 12 + 60) return no(503, 'Service Unavailable'); if ((hub.ips.get(ip) || 0) >= hub.perIp) return no(429, 'Too Many Requests'); wss.handleUpgrade(q, sock, head, ws => { hub.count(ip, 1); hub.socks.add(new Sock(hub, ws, ip)); });
  });
  /* clean end: say so, close every line, then go */
  const stop = () => new Promise(done => { if (hub.shut) return done(); hub.shut = true; for (const r of [...hub.rooms.values()]) hub.close(r, 'restart'); for (const s of hub.socks) s.bye('restart'); hub.stop(); web.close(() => done()); web.closeIdleConnections(); setTimeout(() => { for (const s of hub.socks) s.ws.terminate(); web.closeAllConnections(); done(); }, 2500).unref(); });
  return new Promise((ok, no) => { web.on('error', no); web.listen(opt.port ?? CFG.port, opt.host || CFG.host, () => ok({ hub, web, site, stop, port: web.address().port })); });
}

/* the first match in an arena has to work out its walls and routes. Do that now, in small slices, with a practice match that nobody sees */
async function warm(hub) { const t = now(); for (const m of MAPS) { const s = new Sim({ mode: 3, diff: 1, map: m.id, seed: 1, auto: true }); for (let i = 0; i < 9000 && !s.over && !hub.shut; i += 30) { await new Promise(setImmediate); setMap(m.id); for (let k = 0; k < 30; k++) s.step(1 / 60); s.ev.length = 0; } } hub.log(`all arenas ready after ${(now() - t).toFixed(0)} s`); }

if (require.main === module) serve().then(S => {
  warm(S.hub);
  console.log(`Westward match server on port ${S.port}: ${S.site.hash ? 'page ' + S.site.hash : 'no page yet (run node server/site.js)'}, ${MAPS.length} arenas, at most ${CFG.rooms} rooms`);
  setInterval(() => { const s = S.hub.status(); if (s.rooms) console.log(`rooms ${s.rooms}, playing ${s.playing}, players ${s.players}, memory ${(process.memoryUsage().rss / 1048576).toFixed(0)} MB, steps skipped ${S.hub.slow}`); }, 300000).unref();
  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { console.log('stopping'); S.stop().then(() => process.exit(0)); });
  process.on('unhandledRejection', e => console.log('unhandled: ' + (e && e.stack || e)));
}, e => { console.error(e.message); process.exit(1); });
module.exports = { serve, warm, Hub, CFG };
