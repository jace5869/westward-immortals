'use strict';
/* A deliberately bad line: a TCP relay that delays everything, wobbles, now and then holds everything back, and can be cut. */
const net = require('net');
function badNet(to, o = {}) { // o: { delay, jitter, stall (share of packets), hold: [least, most] } in ms, each way
  const { delay = 150, jitter = 40, stall = .03, hold = [200, 400] } = o, live = new Set(); let stalls = 0, chunks = 0;
  const srv = net.createServer(a => {
    const b = net.connect(to, '127.0.0.1'), pair = { a, b, kill() { a.destroy(); b.destroy(); live.delete(pair); } }; live.add(pair); a.setNoDelay(true); b.setNoDelay(true);
    const way = (from, dest) => { let last = 0; const Q = [], next = () => { while (Q.length && Q[0][0] <= Date.now()) { const d = Q.shift()[1]; if (!dest.destroyed) dest.write(d); } if (Q.length) setTimeout(next, Math.max(1, Q[0][0] - Date.now())); }; /* one queue, so nothing ever overtakes */ from.on('data', d => { chunks++; let t = Date.now() + delay + (Math.random() - .5) * 2 * jitter; if (Math.random() < stall) { stalls++; t += hold[0] + Math.random() * (hold[1] - hold[0]); } last = Math.max(t, last); Q.push([last, d]); if (Q.length === 1) setTimeout(next, last - Date.now()); }); from.on('close', () => setTimeout(() => dest.destroy(), delay)); from.on('error', () => { }); }; way(a, b); way(b, a);
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok({ port: srv.address().port, cut() { for (const p of [...live]) p.kill(); }, stats: () => ({ stalls, chunks }), close() { this.cut(); srv.close(); } })));
}
module.exports = { badNet };
