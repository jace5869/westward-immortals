/* ============================================================
   FACES — hand-drawn features and cloth patterns, painted at load.
   One 1024px sheet per hero: calm, blink, fierce, and a cloth corner.
   ============================================================ */
const FQ = 512, FACE_CACHE = {};
const fxy = (x, y) => [(x / .25 + .5) * FQ, FQ - y / .25 * FQ]; // head metres -> sheet pixels
function taper(g, pts, w0, w1, w2, col) { // brush stroke that swells and thins
  const n = 26, P = []; for (let i = 0; i <= n; i++) { const t = i / n, a = 1 - t, [p, q, r] = pts; P.push([a * a * p[0] + 2 * a * t * q[0] + t * t * r[0], a * a * p[1] + 2 * a * t * q[1] + t * t * r[1], t < .5 ? lerp(w0, w1, smooth(t * 2)) : lerp(w1, w2, smooth(t * 2 - 1))]); }
  g.fillStyle = col; g.beginPath(); const L = [], R = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = p[2] / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.unshift([p[0] + dy / l * w, p[1] - dx / l * w]); }); [...L, ...R].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.beginPath(); g.arc(P[0][0], P[0][1], w0 / 2, 0, 7); g.fill();
}
function drawEye(g, side, o, mood) {
  const [cx, cy] = fxy(o.x * side, o.y), w = o.w / .25 * FQ, h0 = o.h / .25 * FQ, h = mood === 2 ? h0 * .84 : h0, sl = o.sl ?? .1, lash = o.lash || '#1d0f14'; g.save(); g.translate(cx, cy); g.scale(side, 1);
  if (mood === 1) { taper(g, [[-w * .5, h * .02], [w * .02, h * .42], [w * .58, -h * sl * .5]], 7, 15, 6, lash); taper(g, [[w * .3, h * .2], [w * .5, h * .22], [w * .66, h * .06]], 6, 7, 2, lash); }
  else {
    const top = () => { g.moveTo(-w * .5, h * .2); g.bezierCurveTo(-w * .42, -h * .5, w * .2, -h * .72, w * .54, -h * sl); }, shape = () => { g.beginPath(); top(); g.bezierCurveTo(w * .46, h * .4, -w * .12, h * .6, -w * .5, h * .2); g.closePath(); };
    if (o.shadow) { const q = g.createRadialGradient(0, -h * .1, w * .2, 0, -h * .1, w * .85); q.addColorStop(0, o.shadow); q.addColorStop(1, o.shadow.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(-w, -h * 1.2, w * 2, h * 2.2); }
    g.save(); shape(); let q = g.createLinearGradient(0, -h * .6, 0, h * .5); q.addColorStop(0, o.wt || '#b8aec4'); q.addColorStop(.45, o.white || '#ffffff'); g.fillStyle = q; g.fill(); g.clip();
    const ix = -w * (o.in ?? .02), iy = -h * .06, rx = h * (o.ir ?? .43), ry = h * (o.ir ?? .43) * 1.16; q = g.createLinearGradient(0, iy - ry, 0, iy + ry); q.addColorStop(0, o.iris[0]); q.addColorStop(.5, o.iris[1]); q.addColorStop(1, o.iris[2]); g.fillStyle = q; g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = o.iris[0]; g.stroke();
    g.fillStyle = o.pupil || o.iris[0]; g.beginPath(); if (o.slit) g.ellipse(ix, iy, rx * .22, ry * .74, 0, 0, 7); else g.ellipse(ix, iy - ry * .05, rx * .42, ry * .5, 0, 0, 7); g.fill();
    g.fillStyle = o.iris[2]; g.globalAlpha = .75; g.beginPath(); g.ellipse(ix, iy + ry * .62, rx * .55, ry * .2, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    q = g.createLinearGradient(0, -h * .62, 0, -h * .1); q.addColorStop(0, '#1a0a1ecc'); q.addColorStop(1, '#1a0a1e00'); g.fillStyle = q; g.fillRect(-w, -h, w * 2, h * .95);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - side * rx * .36, iy - ry * .34, rx * .3, ry * .27, 0, 0, 7); g.fill(); g.globalAlpha = .85; g.beginPath(); g.arc(ix + side * rx * .4, iy + ry * .4, rx * .13, 0, 7); g.fill(); g.restore();
    const lw = o.lw || 15; taper(g, [[-w * .52, h * .2], [-w * .2, -h * 1.02], [w * .6, -h * (sl + .06)]], lw * .35, lw, lw * .6, lash); if (o.wing !== 0) taper(g, [[w * .42, -h * (sl + .14)], [w * .6, -h * (sl + .1)], [w * (.62 + .16 * (o.wing || 1)), -h * (sl + .34)]], lw * .8, lw * .6, 1, lash);
    taper(g, [[w * .5, -h * sl + 3], [w * .3, h * .5], [-w * .12, h * .4]], 4, 5, 1, lash + 'bb'); if (o.fold !== 0) taper(g, [[-w * .28, -h * .56], [w * .1, -h * .98], [w * .56, -h * (sl + .36)]], 1, 4, 1, lash + '88');
  }
  g.restore();
}
function drawFace(g, F, mood) {
  const skinD = F.line || '#7a3b2c'; if (F.under) F.under(g, mood); if (F.blush) for (const s of [-1, 1]) { const [x, y] = fxy(s * .068, F.eye.y - .036), q = g.createRadialGradient(x, y, 0, x, y, 54); q.addColorStop(0, F.blush + '66'); q.addColorStop(1, F.blush + '00'); g.fillStyle = q; g.fillRect(x - 60, y - 60, 120, 120); }
  for (const s of [-1, 1]) { drawEye(g, s, F.eye, mood); const b = F.brow; if (b) { const E = F.eye, y = b.y ?? E.y + E.h * .78, f = mood === 2 ? -.009 : 0, p = fxy(s * (E.x - E.w * (b.in ?? .5)), y + (b.a ?? -.004) + f), q = fxy(s * (E.x + E.w * .1), y + (b.arc ?? .014) + f * .3), r = fxy(s * (E.x + E.w * (b.out ?? .7)), y + (b.b ?? .002) - f * .4); taper(g, [p, q, r], b.t * .75, b.t, 2, b.col); } }
  if (F.nose !== 0) { const [x, y] = fxy(.004, F.noseY ?? .083); taper(g, [[x - 9, y + 6], [x + 1, y + 12], [x + 12, y + 3]], 2, 6, 2, skinD + '99'); }
  const m = F.mouth; if (m) { const [x, y] = fxy(0, m.y ?? .052), w = m.w || 24; if (m.lip) { g.fillStyle = m.lip; const o = mood === 2 ? 5 : 0; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .4, y - 11, x, y - 5); g.quadraticCurveTo(x + w * .4, y - 11, x + w, y); g.quadraticCurveTo(x, y + 18 + o * 2, x - w, y); g.fill(); taper(g, [[x - w, y], [x, y + 5 + o], [x + w, y]], 2, 5 + o, 2, '#4a0d1a'); g.fillStyle = '#ffffff66'; g.beginPath(); g.ellipse(x - 3, y + 9, w * .3, 2.6, 0, 0, 7); g.fill(); }
    else if (mood === 2) { g.fillStyle = '#3a0d12'; g.beginPath(); g.moveTo(x - w * .95, y - 8); g.quadraticCurveTo(x, y - 14, x + w * .95, y - 8); g.quadraticCurveTo(x + w * .7, y + 24, x, y + 24); g.quadraticCurveTo(x - w * .7, y + 24, x - w * .95, y - 8); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - w * .72, y - 9, w * 1.44, 8); if (m.fang) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * w * .7, y - 4); g.lineTo(x + s * w * .42, y - 4); g.lineTo(x + s * w * .56, y + 11); g.fill(); } g.fillStyle = '#d2544e'; g.beginPath(); g.ellipse(x, y + 19, w * .42, 7, 0, 0, 7); g.fill(); taper(g, [[x - w, y - 8], [x, y - 15], [x + w, y - 8]], 2, 5, 2, skinD); }
    else { const c = m.curve ?? 4; taper(g, [[x - w, y - (m.smirk || 0) * .3], [x, y + c * 2], [x + w, y - (m.smirk || 0)]], 2, 7, 3, skinD); taper(g, [[x - w * .4, y + 15], [x, y + 18], [x + w * .4, y + 15]], 1, 4, 1, skinD + '55'); } }
  if (F.over) F.over(g, mood);
}
function faceTex(id, def) {
  if (FACE_CACHE[id] !== undefined) return FACE_CACHE[id]; if (!def.face && !def.paint) return FACE_CACHE[id] = null; const c = document.createElement('canvas'); c.width = c.height = FQ * 2; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round';
  if (def.face) [0, 1, 2].forEach(m => { g.save(); g.beginPath(); g.rect((m % 2) * FQ, (m >> 1) * FQ, FQ, FQ); g.clip(); g.translate((m % 2) * FQ, (m >> 1) * FQ); drawFace(g, def.face, m); g.restore(); });
  g.save(); g.beginPath(); g.rect(FQ, FQ, FQ, FQ); g.clip(); g.translate(FQ, FQ); g.fillStyle = '#fff'; g.fillRect(0, 0, FQ, FQ); for (const [r, f] of def.paint || []) { const [a, b, x, y] = r.map(v => v * FQ); g.save(); g.beginPath(); g.rect(a, b, x - a, y - b); g.clip(); g.translate(a, b); f(g, x - a, y - b); g.restore(); } g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; return FACE_CACHE[id] = t;
}
/* ---- cloth painting: x runs around the body, y runs down to the hem ---- */
const PT = {
  fill: (g, w, h, a, b) => { const q = g.createLinearGradient(0, 0, 0, h); (Array.isArray(a) ? a : [a, b]).forEach((c, i, L) => q.addColorStop(i / (L.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, h); },
  hem: (g, w, h, bands) => { let y = h; for (const [c, t] of bands) { g.fillStyle = c; g.fillRect(0, y - t, w, t + 1); y -= t; } },
  side: (g, w, h, c, t) => { g.fillStyle = c; g.fillRect(0, 0, t, h); g.fillRect(w - t, 0, t, h); },
  waves: (g, w, h, y0, r, cs) => { for (let y = y0, k = 0; y < h + r; y += r * .55, k++) for (let x = -r + (k % 2) * r; x < w + r; x += r * 2) cs.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r * (1 - i / cs.length), 0, 7); g.fill(); }); },
  cloud: (g, x, y, s, c, lw = 4) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .28, r = s * (1 - i / 44); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .8); } g.stroke(); g.beginPath(); g.moveTo(x + s, y); g.quadraticCurveTo(x + s * 1.9, y - s * .9, x + s * 2.7, y + s * .1); g.quadraticCurveTo(x + s * 1.8, y + s * .6, x - s * 1.2, y + s * .9); g.stroke(); },
  flames: (g, w, h, y0, n, cs) => cs.forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); const W = w / n; for (let i = 0; i < n; i++) { const x = i * W, t = y0 + k * 18 + ((i * 7) % 3) * 12; g.lineTo(x, t + 46); g.bezierCurveTo(x + W * .1, t + 22, x + W * .5, t + 30, x + W * .45, t); g.bezierCurveTo(x + W * .75, t + 22, x + W * .6, t + 40, x + W, t + 46); } g.lineTo(w, h); g.fill(); }),
  tiger: (g, w, h) => { PT.fill(g, w, h, ['#ff9c2a', '#ffb347', '#fff0cc']); g.fillStyle = '#2a1408'; const n = 13; for (let i = 0; i < n; i++) for (let r = 0; r < 3; r++) { const x = (i + (r % 2) * .5 + .3) * w / n, y = h * (.12 + r * .3) + ((i * 5) % 4) * 5, L = h * .2, a = (i % 2 ? 1 : -1) * w * .018; taper(g, [[x, y - L * .6], [x + a, y], [x - a * .6, y + L * .7]], 2, w * .021, 1, '#2a1408'); } PT.hem(g, w, h, [['#fff6e0', h * .07]]); },
  scales: (g, w, h, r, a, b, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = h + r, k = 0; y > -r; y -= r * .8, k++) for (let x = -r + (k % 2) * r; x < w + r; x += r * 2) { const q = g.createRadialGradient(x, y - r * .4, r * .1, x, y, r * 1.05); q.addColorStop(0, a); q.addColorStop(.8, b); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.arc(x, y - r * .1, r * .96, 0, Math.PI); g.lineTo(x - r * .96, y - r); g.lineTo(x + r * .96, y - r); g.fill(); } },
};
