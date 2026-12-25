/* ============================================================
   THE SPIDER QUEEN — boss of the Cave of Silken Webs.
   Eldest of the seven spider spirits: a vast black and violet spider
   carrying the upper body of a pale queen in a court robe of woven silk.
   One skinned mesh, one material, one painted sheet. Everything is made here.
   ============================================================ */
BOSSES.webs = (() => {
  const QS = 2.1, HS = 2.1 * 1.12, LC = .35, L1 = 2.0, L2 = 2.5, L3 = 1.15, BY = 2.35, STR = 1.9, DUTY = .6, CACHE = {};
  const HIP = [[.6, -.1, .62, .55], [.68, -.12, .22, 1.2], [.68, -.12, -.2, 1.9], [.58, -.1, -.6, 2.5]]; // x y z and the way each leg points
  const HOME = [[1.75, 3.1], [3.2, 1.45], [3.3, -.95], [2.7, -2.9]];                                  // where each foot rests
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), ez = t => smooth(t), env = (p, a, b, c, d) => smooth((p - a) / (b - a)) * (1 - smooth((p - c) / (d - c)));
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const LEGS = []; for (let k = 0; k < 4; k++) for (const s of [1, -1]) LEGS.push({ n: (s > 0 ? 'L' : 'R') + k, k, s });

  /* ---------------- skeleton ---------------- */
  function skeleton() {
    const B = {}, list = [], add = (n, p, pos, o = {}) => { const b = new THREE.Bone(); b.name = n; b.position.set(...pos); if (o.s) b.scale.setScalar(o.s); if (o.r) b.rotation.set(...o.r); B[n] = b; list.push(b); if (p) B[p].add(b); return b; };
    add('body', null, [0, BY, 0]); add('abd', 'body', [0, .12, -.95]);
    for (const { n, k, s } of LEGS) { const h = HIP[k]; add('c' + n, 'body', [s * h[0], h[1], h[2]], { r: [0, s * h[3] - Math.PI / 2, 0] }); add('f' + n, 'c' + n, [LC, 0, 0]); add('t' + n, 'f' + n, [L1, 0, 0]); add('m' + n, 't' + n, [L2, 0, 0]); }
    add('waist', 'body', [0, .34, .42], { s: QS }); add('spine', 'waist', [0, .1, 0]); add('chest', 'spine', [0, .14, 0]); add('neck', 'chest', [0, .2, 0]); add('head', 'neck', [0, .085, .008], { s: 1.12 });
    for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L'; add('aU' + n, 'chest', [s * .142, .15, 0], { r: [0, 0, s * .6] }); add('aL' + n, 'aU' + n, [0, -.27, 0]); add('h' + n, 'aL' + n, [0, -.25, 0]); add('sl' + n, 'aL' + n, [0, -.2, -.06]); add('sk' + n + '0', 'sl' + n, [0, -.08, -.36]); add('sk' + n + '1', 'sk' + n + '0', [0, 0, -.3]); add('sk' + n + '2', 'sk' + n + '1', [0, 0, -.3]); }
    add('hb0', 'head', [0, .1, -.085]); add('hb1', 'hb0', [0, -.2, 0]); add('hb2', 'hb1', [0, -.2, 0]);
    return { B, list };
  }

  /* ---------------- painted sheet: three faces (calm, blink, lit) with the abdomen mark, and the cloth ---------------- */
  function sheet(low) {
    const Q = low ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = Q * 2; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round';
    const fp = (x, y) => [(x / .26 + .5) * .6 * Q, (1 - (.4 + (y + .01) / .26 * .6)) * Q], k = .6 * Q / .26;
    const ap = (x, d) => [(.6 + (x / 2.8 + .5) * .4) * Q, (d / 1.4 + 1.9) / 4.3 * Q], ka = .4 * Q / 2.8; // across, and metres along the back from the top
    const rad = (x, y, r, stops, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([t, col]) => q.addColorStop(t, col)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); };
    const stroke = (pts, w0, w1, w2, col) => { const n = 24, P = []; for (let i = 0; i <= n; i++) { const t = i / n, a = 1 - t, [p, q, r] = pts; P.push([a * a * p[0] + 2 * a * t * q[0] + t * t * r[0], a * a * p[1] + 2 * a * t * q[1] + t * t * r[1], t < .5 ? lerp(w0, w1, smooth(t * 2)) : lerp(w1, w2, smooth(t * 2 - 1))]); } g.fillStyle = col; g.beginPath(); const L = [], R = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = p[2] / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.unshift([p[0] + dy / l * w, p[1] - dx / l * w]); }); [...L, ...R].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };
    const face = (m) => {
      for (const s of [-1, 1]) {
        // shadow swept from the eye to the temple
        { const [x, y] = fp(s * .038, .113); g.save(); g.translate(x, y); g.rotate(-s * .22); rad(0, 0, .034 * k, [[0, m === 2 ? 'rgba(190,20,110,.62)' : 'rgba(128,18,74,.5)'], [.55, 'rgba(110,20,80,.22)'], [1, 'rgba(110,20,80,0)']], .5); g.restore(); }
        const I = fp(s * .0132, .105), O = fp(s * .0496, .1134), up = .0128 * k * (m === 2 ? 1.12 : 1), dn = .0062 * k, dx = (O[0] - I[0]);
        const top = () => { g.moveTo(...I); g.bezierCurveTo(I[0] + dx * .22, I[1] - up * 1.15, O[0] - dx * .42, O[1] - up * 1.2, O[0], O[1]); }, eye = () => { g.beginPath(); top(); g.bezierCurveTo(O[0] - dx * .3, O[1] + dn * 1.5, I[0] + dx * .35, I[1] + dn * 1.25, I[0], I[1]); g.closePath(); };
        if (m === 1) { stroke([I, [I[0] + dx * .5, I[1] + dn * 1.3], O], .002 * k, .0042 * k, .003 * k, '#140a14'); stroke([O, [O[0] + dx * .14, O[1] - .001 * k], [O[0] + dx * .3, O[1] - .0075 * k]], .003 * k, .002 * k, .0004 * k, '#140a14'); }
        else {
          g.save(); eye(); let q = g.createLinearGradient(0, I[1] - up, 0, I[1] + dn); q.addColorStop(0, '#8d8397'); q.addColorStop(.5, '#ece6f0'); q.addColorStop(1, '#d8cede'); g.fillStyle = q; g.fill(); g.clip();
          const [ix, iy] = fp(s * .031, .1095), ir = .009 * k * (m === 2 ? 1.08 : 1);
          rad(ix, iy, ir, m === 2 ? [[0, '#ffffff'], [.3, '#ffd0f4'], [.62, '#ff4fc8'], [.9, '#a0107a'], [1, '#3a0430']] : [[0, '#f4c8ee'], [.32, '#d77ad0'], [.7, '#7a2a96'], [.92, '#2a0c40'], [1, '#12061c']]);
          g.fillStyle = m === 2 ? '#2a0420' : '#08040a'; g.beginPath(); g.ellipse(ix, iy, ir * .2, ir * (m === 2 ? .72 : .5), 0, 0, 7); g.fill();
          q = g.createLinearGradient(0, I[1] - up, 0, iy); q.addColorStop(0, 'rgba(20,6,26,.85)'); q.addColorStop(1, 'rgba(20,6,26,0)'); g.fillStyle = q; g.fillRect(ix - dx, I[1] - up * 1.4, dx * 2, up * 1.5);
          g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - ir * .34, iy - ir * .36, ir * .2, ir * .15, -.4, 0, 7); g.fill(); g.globalAlpha = .6; g.beginPath(); g.arc(ix + ir * .4, iy + ir * .42, ir * .09, 0, 7); g.fill(); g.restore();
          stroke([I, [I[0] + dx * .36, I[1] - up * 1.5], O], .0012 * k, .0046 * k, .0034 * k, '#120812');                                                    // upper lash line
          stroke([O, [O[0] + dx * .16, O[1] - .0012 * k], [O[0] + dx * .36, O[1] - .0085 * k]], .0032 * k, .0022 * k, .0003 * k, '#120812');                // wing
          stroke([O, [O[0] - dx * .35, O[1] + dn * 1.75], [I[0] + dx * .12, I[1] + dn * .55]], .0016 * k, .0012 * k, .0004 * k, 'rgba(40,14,34,.8)');       // lower lash
          stroke([[I[0] + dx * .08, I[1] - up * .95], [I[0] + dx * .45, I[1] - up * 1.75], [O[0] - dx * .02, O[1] - up * .62]], .0004 * k, .0012 * k, .0004 * k, 'rgba(60,20,50,.5)'); // lid fold
        }
        const f = m === 2 ? .006 : 0; stroke([fp(s * .011, .1265 - f), fp(s * .034, .137 - f * .2), fp(s * .061, .1305 + f * .3)], .0034 * k, .0026 * k, .0003 * k, '#170d18');  // brow
        // six small eyes on the brow
        for (const [ex, ey, er] of [[.0135, .1475, .0043], [.0315, .1565, .0052], [.0505, .1535, .0041]]) { const [x, y] = fp(s * ex, ey), r = er * k;
          if (m === 2) rad(x, y, r * 3.2, [[0, 'rgba(255,60,170,.55)'], [1, 'rgba(255,60,170,0)']]);
          rad(x, y, r * 1.28, [[0, '#0a0308'], [.8, '#12050c'], [1, 'rgba(60,14,40,0)']]); rad(x - r * .1, y - r * .1, r, m === 2 ? [[0, '#ffffff'], [.35, '#ffb0e4'], [.8, '#ff2aa0'], [1, '#7a0a50']] : [[0, '#ff6aa8'], [.3, '#b01458'], [.75, '#3c0620'], [1, '#12030a']]);
          g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(x - r * .32, y - r * .36, r * .24, r * .17, -.5, 0, 7); g.fill(); }
        { const [x, y] = fp(s * .0068, .0738); rad(x, y, .0034 * k, [[0, 'rgba(92,40,60,.55)'], [1, 'rgba(92,40,60,0)']], .7); }                                // nostril
      }
      // brow mark: a small red web-knot
      { const [x, y] = fp(0, .1335); g.fillStyle = '#c4122e'; for (const a of [0, .8, -.8]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, -.0042 * k, .0013 * k, .0042 * k, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x, y + .0006 * k, .0012 * k, 0, 7); g.fill(); }
      // lips
      { const [x, y] = fp(0, .0492), w = .0175 * k, o = m === 2 ? .0022 * k : 0; let q = g.createLinearGradient(0, y - .006 * k, 0, y + .008 * k + o); q.addColorStop(0, '#6e0a22'); q.addColorStop(.5, '#a8122f'); q.addColorStop(1, '#d0344e'); g.fillStyle = q;
        g.beginPath(); g.moveTo(x - w, y + .0006 * k); g.bezierCurveTo(x - w * .55, y - .003 * k, x - w * .28, y - .0068 * k, x - w * .1, y - .0058 * k); g.quadraticCurveTo(x, y - .0042 * k, x + w * .1, y - .0058 * k); g.bezierCurveTo(x + w * .28, y - .0068 * k, x + w * .55, y - .003 * k, x + w, y + .0006 * k); g.bezierCurveTo(x + w * .5, y + .0092 * k + o * 2, x - w * .5, y + .0092 * k + o * 2, x - w, y + .0006 * k); g.fill();
        stroke([[x - w * .96, y + .0005 * k], [x, y + .0016 * k + o * .5], [x + w * .96, y + .0005 * k]], .0006 * k, .0016 * k + o, .0006 * k, '#2a0410'); g.fillStyle = 'rgba(255,200,210,.22)'; g.beginPath(); g.ellipse(x - w * .08, y + .0045 * k + o, w * .26, .001 * k, 0, 0, 7); g.fill();
        if (m === 2) { g.fillStyle = '#f6eef0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * w * .34, y + .0002 * k); g.lineTo(x + s * w * .2, y + .0004 * k); g.lineTo(x + s * w * .28, y + .0036 * k); g.fill(); } } }
      // the mark on her back: a chain of red knots in a silver web
      const lit = m === 2, red = lit ? ['#fff2e4', '#ff6a8a', '#ff1846'] : ['#ffd6c0', '#e42a4e', '#8a0c2c'], sil = lit ? 'rgba(255,236,255,.95)' : 'rgba(212,198,236,.8)';
      g.strokeStyle = sil; g.lineWidth = .016 * ka;
      for (let i = 0; i < 9; i++) { const d = -1.75 + i * .56, w = 1.08 - Math.abs(i - 3.5) * .1; g.beginPath(); const a = ap(-w, d - .2), b = ap(0, d + .2), e = ap(w, d - .2); g.moveTo(...a); g.quadraticCurveTo(a[0] * .5 + b[0] * .5, b[1] + .02 * ka, b[0], b[1]); g.quadraticCurveTo(e[0] * .5 + b[0] * .5, b[1] + .02 * ka, e[0], e[1]); g.stroke(); }
      for (const s of [-1, 1]) for (const [x0, x1] of [[.12, .5], [.3, 1.02], [.5, 1.12]]) { g.beginPath(); g.moveTo(...ap(s * x0, -2.1)); g.quadraticCurveTo(...ap(s * x1 * 1.06, .3), ...ap(s * x1 * .4, 3)); g.stroke(); }
      for (let i = 0; i < 8; i++) { const sz = (.31 - Math.abs(i - 2.6) * .034) * ka, [x, y] = ap(0, -1.55 + i * .6); g.save(); g.translate(x, y);
        if (lit) rad(0, 0, sz * 2.4, [[0, 'rgba(255,40,90,.5)'], [1, 'rgba(255,40,90,0)']]);
        const q = g.createRadialGradient(0, -sz * .2, 0, 0, 0, sz * 1.25); q.addColorStop(0, red[0]); q.addColorStop(.35, red[1]); q.addColorStop(1, red[2]); g.fillStyle = q; g.strokeStyle = lit ? '#fff6d8' : '#f2d6a0'; g.lineWidth = .022 * ka;
        g.beginPath(); g.moveTo(0, -sz * 1.25); g.bezierCurveTo(sz * .5, -sz * .5, sz * 1.15, -sz * .35, sz * 1.2, 0); g.bezierCurveTo(sz * 1.0, sz * .3, sz * .4, sz * .45, 0, sz * 1.25); g.bezierCurveTo(-sz * .4, sz * .45, -sz * 1.0, sz * .3, -sz * 1.2, 0); g.bezierCurveTo(-sz * 1.15, -sz * .35, -sz * .5, -sz * .5, 0, -sz * 1.25); g.fill(); g.stroke();
        for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * sz * 1.75, sz * .05, sz * .17, sz * .26, s * .5, 0, 7); g.fill(); g.stroke(); } g.restore(); }
    };
    [0, 1, 2].forEach(m => { g.save(); g.beginPath(); g.rect((m % 2) * Q, (m >> 1) * Q, Q, Q); g.clip(); g.translate((m % 2) * Q, (m >> 1) * Q); face(m); g.restore(); });
    // cloth corner
    g.save(); g.translate(Q, Q); g.beginPath(); g.rect(0, 0, Q, Q); g.clip(); g.fillStyle = '#fff'; g.fillRect(0, 0, Q, Q);
    const box = (r, f) => { const [a, b, x, y] = r.map(v => v * Q); g.save(); g.beginPath(); g.rect(a, b, x - a, y - b); g.clip(); g.translate(a, b); f(x - a, y - b); g.restore(); }, grad = (w, h, cs) => { const q = g.createLinearGradient(0, 0, 0, h); cs.forEach(([t, col]) => q.addColorStop(t, col)); g.fillStyle = q; g.fillRect(0, 0, w, h); };
    const lattice = (w, h, n, col, lw, y0 = 0, y1 = h) => { g.strokeStyle = col; g.lineWidth = lw; const d = w / n; for (let i = -n; i < n * 2; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * d, y0); g.lineTo(i * d + s * (y1 - y0) * .6, y1); g.stroke(); } };
    const scallop = (w, y, n, r, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; for (let i = 0; i < n; i++) { const x = (i + .5) * w / n; for (const q of [1, .66, .34]) { g.beginPath(); g.ellipse(x, y, w / n / 2, r * q, 0, Math.PI, TAU); g.stroke(); } for (const a of [-.9, -.45, 0, .45, .9]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * w / n / 2, y - Math.cos(a) * r * (1 - Math.abs(a) * .18)); g.stroke(); } } };
    // robe body: moon-white silk with a faint woven web, dark towards the waist
    box([0, 0, .5, .45], (w, h) => { grad(w, h, [[0, '#f6f0f8'], [.55, '#e6daf0'], [1, '#b9a2d6']]); lattice(w, h, 14, 'rgba(150,124,196,.5)', Q / 520); g.fillStyle = 'rgba(214,176,98,.85)'; const d = w / 14, r = h / (.6 * d) / 2; for (let j = 0; j < 12; j++) for (let i = 0; i < 15; i++) { g.beginPath(); g.arc((i + (j % 2) * .5) * d, j * d / 1.2, Q / 420, 0, 7); g.fill(); }
      const X = a => w * (.5 + a / TAU), lap = (a0, v0, a1, v1) => { g.lineCap = 'butt'; for (const [col, lw] of [['#d9b566', .062], ['#1c1030', .05], ['#8e1030', .006]]) { g.strokeStyle = col; g.lineWidth = w * lw; g.beginPath(); g.moveTo(X(a0), h * v0); g.lineTo(X(a1), h * v1); g.stroke(); } g.lineCap = 'round'; }; lap(-.75, -.02, .12, .34); lap(.75, -.02, -.62, .72); });
    // sleeve: white to lilac, then a deep border with silver web scallops and gold lines
    box([.5, 0, 1, .45], (w, h) => { grad(w, h, [[0, '#f4eef8'], [.5, '#ece2f4'], [.8, '#c4aee0'], [.815, '#2a1646'], [1, '#150a26']]); lattice(w, h * .8, 12, 'rgba(150,124,196,.42)', Q / 560); g.fillStyle = '#d9b566'; g.fillRect(0, h * .805, w, h * .014); g.fillRect(0, h * .96, w, h * .02); g.fillStyle = '#8e1030'; g.fillRect(0, h * .828, w, h * .01); scallop(w, h * .95, 8, h * .1, 'rgba(226,214,246,.9)', Q / 420); });
    // shoulder mantle: night violet with a silver web, gold at the rim
    box([.25, .45, .75, 1], (w, h) => { grad(w, h, [[0, '#3a2060'], [.5, '#241240'], [1, '#150a28']]); g.strokeStyle = 'rgba(222,208,246,.9)'; g.lineWidth = Q / 380; for (let i = 0; i <= 32; i++) { g.beginPath(); g.moveTo(i * w / 32, 0); g.lineTo(i * w / 32, h * .9); g.stroke(); } for (let j = 1; j < 6; j++) { g.beginPath(); for (let i = 0; i <= 32; i++) { const x = i * w / 32, y = h * (.06 + j * .14); i ? g.quadraticCurveTo(x - w / 64, y - h * .035, x, y) : g.moveTo(x, y); } g.stroke(); } g.fillStyle = '#d9b566'; g.fillRect(0, h * .9, w, h * .1); g.fillStyle = '#8e1030'; g.fillRect(0, h * .925, w, h * .03); g.fillStyle = '#d9b566'; g.fillRect(0, 0, w, h * .05); });
    // skirt over the carapace
    box([.75, .45, 1, 1], (w, h) => { grad(w, h, [[0, '#c9b4e2'], [.3, '#eee6f6'], [.62, '#d2c0e8'], [.72, '#2a1646'], [1, '#150a26']]); g.strokeStyle = 'rgba(120,96,170,.4)'; g.lineWidth = Q / 500; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo((i + .5) * w / 20, h * .1); g.lineTo((i + .5) * w / 20, h * .7); g.stroke(); } g.fillStyle = '#d9b566'; g.fillRect(0, h * .705, w, h * .014); g.fillRect(0, h * .95, w, h * .03); scallop(w, h * .93, 4, h * .16, 'rgba(226,214,246,.9)', Q / 400); });
    // sash
    box([0, .45, .25, 1], (w, h) => { grad(w, h, [[0, '#a0142e'], [.5, '#6c0c22'], [1, '#a0142e']]); g.strokeStyle = '#d9b566'; g.lineWidth = Q / 300; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse((i + .5) * w / 8, h * .5, w / 20, h * .2, 0, 0, 7); g.stroke(); } });
    g.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = low ? 2 : 8; return t;
  }

  /* ---------------- geometry ---------------- */
  function geometry(low) {
    const { B, list } = skeleton(); B.body.updateMatrixWorld(true); const W = {}, IV = {}, idx = {}; list.forEach((b, i) => { W[b.name] = b.matrixWorld.clone(); IV[b.name] = b.matrixWorld.clone().invert(); idx[b.name] = i; });
    const out = new MeshOut(), K = [], sdfs = [], R = rng(77), tv = V3(), keep = SQ; SQ = low ? 1.95 : 1;
    const loc = (n, x, y, z) => tv.set(x, y, z).applyMatrix4(IV[n]);
    const STATS = {}, NOAO = [], lay = (L, kind, fuv) => { const b = out.n, i0 = out.I.length; if (L.grid) NOAO.push(b); const tag = 'L' + (STATS.n = (STATS.n || 0) + 1); if (L.grid) { meshGrid(L, W, idx, out); NOAO.push(out.n); } else { meshLayer(L, W, idx, out); sdfs.push(L); if (L.cut) { const e = L.cell * SQ * .7, on = (v, c) => Math.abs(c[0] * out.P[v * 3] + c[1] * out.P[v * 3 + 1] + c[2] * out.P[v * 3 + 2] - c[3]) < e, I = out.I.splice(i0); for (let t = 0; t < I.length; t += 3) if (!L.cut.some(c => on(I[t], c) && on(I[t + 1], c) && on(I[t + 2], c))) out.I.push(I[t], I[t + 1], I[t + 2]); } } for (let i = b; i < out.n; i++) { K.push(kind); if (fuv) { const f = fuv(out.P[i * 3], out.P[i * 3 + 1], out.P[i * 3 + 2], out.N[i * 3 + 1]); if (f) { out.F[i * 3] = f[0]; out.F[i * 3 + 1] = f[1]; out.F[i * 3 + 2] = f[2]; } } } STATS[tag] = (STATS[tag] || 0) + (out.I.length - i0) / 3; };
    const pw = w => pushWeights(out, new Map(w));
    /* a tube along a path, in the space of matrix o.m */
    const pipe = o => {
      const n = o.n, P = o.P.map(p => V3(...p).applyMatrix4(o.m)), base = out.n, S = o.m.getMaxScaleOnAxis(), N = V3(...(o.up || [0, 1, 0])).transformDirection(o.m), T = V3(), Bn = V3(), v = V3(), e = P.length - 1;
      for (let i = 0; i <= e; i++) {
        T.copy(P[Math.min(e, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); Bn.crossVectors(T, N);
        const r = o.r(i), sl = (o.r(Math.min(e, i + 1))[0] - o.r(Math.max(0, i - 1))[0]) * S / (P[Math.min(e, i + 1)].distanceTo(P[Math.max(0, i - 1)]) || 1), w = o.w(i), mre = o.mre(i);
        for (let j = 0; j < n; j++) { const a = j / n * TAU, ca = Math.cos(a), sa = Math.sin(a), rg = 1 + (o.ridge || 0) * Math.pow(Math.max(0, ca), 6);
          v.copy(P[i]).addScaledVector(N, ca * r[0] * S * rg).addScaledVector(Bn, sa * r[1] * S); out.P.push(v.x, v.y, v.z);
          v.set(0, 0, 0).addScaledVector(N, ca * r[1]).addScaledVector(Bn, sa * r[0]).normalize().addScaledVector(T, -sl).normalize(); out.N.push(v.x, v.y, v.z);
          const c = o.col(i, ca, sa); out.C.push(c[0], c[1], c[2]); out.M.push(mre[0], mre[1], mre[2]); out.F.push(0, 0, 0); K.push(o.kind ? o.kind(i) : 0); pw(w); }
      }
      for (let i = 0; i < e; i++) for (let j = 0; j < n; j++) { const a = base + i * n + j, b = base + i * n + (j + 1) % n; out.I.push(a, b, a + n, b, b + n, a + n); }
    };
    /* one fine hair: a single sliver */
    const hair = (p, o, t, len, wd, w, c0, c1) => { const s = V3().crossVectors(o, t); if (s.lengthSq() < 1e-6) s.set(1, 0, 0); s.normalize().multiplyScalar(wd); const b = out.n, tip = V3().copy(p).addScaledVector(t, len);
      for (const [q, c] of [[V3().copy(p).add(s), c0], [V3().copy(p).sub(s), c0], [tip, c1]]) { out.P.push(q.x, q.y, q.z); out.N.push(o.x, o.y, o.z); out.C.push(c[0], c[1], c[2]); out.M.push(0, .75, 0); out.F.push(0, 0, 0); K.push(4); pw(w); } out.I.push(b, b + 1, b + 2); };
    /* a flat thread */
    const thread = (pts, wd, w, col, emi, nrm) => { const b = out.n, e = pts.length - 1, d = V3(), s = V3(); pts.forEach((p, i) => { d.copy(pts[Math.min(e, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); s.crossVectors(d, nrm).normalize().multiplyScalar(wd(i / e)); for (const q of [1, -1]) { out.P.push(p.x + s.x * q, p.y + s.y * q, p.z + s.z * q); out.N.push(nrm.x, nrm.y, nrm.z); out.C.push(col[0], col[1], col[2]); out.M.push(0, .35, emi); out.F.push(0, 0, 0); K.push(0); pw(w(i / e)); } if (i < e) out.I.push(b + i * 2, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 3, b + i * 2 + 2); }); };

    /* ---- colours ---- */
    const INK = H('#0b0812'), VIO = H('#3d217c'), VIO2 = H('#6a48c8'), MEM = H('#5c163e'), BONE = H('#dcd2ea'), SKIN = H('#f3e7ec'), SKD = H('#d9bccb'), HAIRC = H('#0d0a14'), GOLD = H('#e2b04a'), GOLDD = H('#7a4a14');
    const chitin = M((x, y, z, nx, ny) => { const n = noise3(x * 2.2, y * 2.2, z * 2.2), t = clamp(ny * .5 + .5, 0, 1); return mix(mix(H('#0e0916'), INK, t), VIO, smooth(n * 1.6 - .55) * .5 * t); }, .26, .32);
    const abdM = M((x, y, z, nx, ny) => { const a = loc('abd', x, y, z), ax = a.x, az = a.z, n = noise3(ax * 1.8, a.y * 1.8, az * 1.8), band = Math.pow(.5 + .5 * Math.cos((az - a.y * .8 - Math.abs(ax) * .55) * 4.4), 2), up = smooth(ny * 1.2 + .75), belly = smooth(-ny * 2 - .3); let c = mix(INK, H('#4a2a9c'), clamp(band * up * .9 + n * .12, 0, 1)); c = mix(c, VIO2, Math.pow(band, 3) * up * smooth(Math.abs(ax) * 1.4 - .3) * .6); c = mix(c, H('#b8a2e8'), smooth((noise3(ax * 3.1 + 7, a.y * 3.1, az * 3.1) - .66) * 9) * smooth(ny + .5) * .45); return mix(c, H('#2a1024'), belly * .7); }, .3, .28);
    const silk = M('#ffffff', .5), white = M('#f2ecf6', .5), dark = M('#1c1030', .45, .1), crim = M('#ffffff', .42), gold = M((x, y, z, nx, ny) => mix(GOLDD, GOLD, clamp(.55 + ny * .5 + noise3(x * 30, y * 30, z * 30) * .3, 0, 1)), .3, .9);
    const skin = M((x, y, z) => { const h = loc('head', x, y, z); return mix(SKD, SKIN, clamp(.75 + h.z * 4 + (h.y - .08) * 1.2, 0, 1)); }, .5);
    const hairM = M((x, y, z, nx, ny) => mix(HAIRC, H('#3a2a5c'), clamp(ny * .5 + noise3(x * 6, y * 40, z * 6) * .55 - .1, 0, 1) * .8), .32, .15);

    /* ---- the spider ---- */
    const mir = L => mirror(L);
    lay(sdf([E('body', [0, 0, 0], [.82, .46, 1.08]), E('body', [0, .1, .5], [.56, .4, .52]), E('body', [0, -.2, 0], [.5, .3, .8]),
      ...mir([C('body', [-.17, -.1, .92], [-.16, -.5, 1.12], .155, .105), C('body', [-.4, -.02, .9], [-.56, .06, 1.38], .075, .055), C('body', [-.56, .06, 1.38], [-.46, -.4, 1.66], .052, .02), E('body', [-.56, .06, 1.38], .07),
        C('body', [-.3, .34, .2], [-.72, .1, .5], .03, .03, { neg: 1 }), C('body', [-.3, .36, -.3], [-.76, .1, -.62], .03, .03, { neg: 1 }), C('body', [-.2, .4, -.05], [-.8, .12, -.05], .03, .03, { neg: 1 })]),
      ...LEGS.map(l => E('c' + l.n, [.02, 0, 0], [.2, .16, .16]))], chitin, { k: .16, cell: .1, sig: .08 }), 1);
    lay(sdf(mir([C('body', [-.16, -.53, 1.12], [-.09, -.78, 1.16], .07, .042), C('body', [-.09, -.78, 1.16], [-.03, -.97, 1.02], .042, .006)]), M((x, y) => mix(H('#3a0a1e'), BONE, smooth((y - BY + 1.0) / .42)), .2, .3), { k: .03, cell: .04, noAO: 1 }), 0);
    // the spider's own eyes under the hem
    lay(sdf(mir([E('body', [-.09, .02, 1.05], .042), E('body', [-.24, .05, .98], .036), E('body', [-.37, .1, .86], .03), E('body', [-.17, .17, 1.0], .026)]), M('#e0124e', .12, .2, .7), { k: .005, cell: .034, noAO: 1 }), 0);
    const abd = sdf([E('abd', [0, .52, -1.75], [1.2, 1.0, 1.72], { rot: [.18, 0, 0] }), E('abd', [0, .68, -2.3], [1.27, .92, 1.15], { rot: [.18, 0, 0] }), C('abd', [0, 0, .25], [0, .22, -.5], .34, .55),
      C('abd', [0, -.02, -3.3], [0, -.3, -3.68], .2, .05), ...mir([C('abd', [-.2, .0, -3.2], [-.3, -.24, -3.5], .13, .04)])], abdM, { k: .3, cell: .125, sig: .1 });
    lay(abd, 1, (x, y, z) => { const a = loc('abd', x, y, z), th = Math.atan2(-(a.z + 1.8), a.y - .55); return [.6 + (a.x / 2.8 + .5) * .4, 1 - (th + 1.9) / 4.3, th > -1.8 && th < 2.3 ? 2 : 0]; });

    /* legs: one long tube each, pinched at the joints, with a ridge along the top */
    const SEG = [['c', 0, LC, .16, .14], ['f', LC, L1, .135, .09], ['t', LC + L1, L2, .086, .052], ['m', LC + L1 + L2, L3, .048, .008]], PRO = [[0, .6], [.03, 1.2], [.1, 1.34], [.24, 1.04], [.5, .94], [.78, .98], [.93, 1.24], [.975, 1.2], [1, .6]];
    for (const { n } of LEGS) {
      const m = W['c' + n], P = [], rr = [], ww = [], cc = [], mm = [];
      SEG.forEach(([bn, x0, len, r0, r1], si) => { const tip = si === 3, ts = tip ? [0, .04, .12, .3, .5, .7, .86, .95, 1].slice(0, 9) : low ? PRO.filter((_, i) => i !== 3 && i !== 5).map(p => p[0]) : PRO.map(p => p[0]);
        ts.forEach((t, j) => { if (si && j === 0) return; const pr = tip ? (t < .12 ? lerp(.62, 1.15, smooth(t / .12)) : 1.15) : PRO.find(p => p[0] === t)[1], r = lerp(r0, r1, tip ? Math.pow(t, .8) : t) * pr, arch = si === 1 ? Math.sin(t * Math.PI) * .07 : si === 2 ? -Math.sin(t * Math.PI) * .05 : tip ? -t * t * .1 : 0;
          P.push([x0 + len * t, arch, 0]); rr.push([r * 1.1, r * .9]); const jn = t === 1 && si < 3, j0 = t < .001; ww.push(jn ? [[idx[bn + n], .5], [idx[SEG[si + 1][0] + n], .5]] : [[idx[bn + n], 1]]);
          const band = si === 1 || si === 2 ? smooth((t - .5) / .2) * (1 - smooth((t - .9) / .08)) : 0; cc.push(jn || j0 ? MEM : tip ? mix(mix(INK, VIO, .2), H('#8a80a6'), smooth((t - .45) / .55) * .8) : mix(INK, VIO, band * .7)); mm.push(tip ? [.25, lerp(.3, .5, t), 0, 4] : jn ? [.1, .5, 0] : [.32, .24, 0]); }); });
      pipe({ m, P, n: low ? 6 : 9, ridge: .09, r: i => rr[i], w: i => ww[i], mre: i => mm[i], kind: i => mm[i][3] || 1, col: (i, ca) => { const c = cc[i], l = 1 + Math.max(0, ca) * .3; return [c[0] * l + Math.pow(Math.max(0, ca), 8) * .012, c[1] * l, c[2] * l + Math.pow(Math.max(0, ca), 8) * .03]; } });
      // fine hair, thicker towards the foot
      const o = V3(), t = V3(), p = V3(), c0 = H('#0e0a14'), c1 = H('#4e4070');
      SEG.forEach(([bn, x0, len, r0, r1], si) => { const cnt = [0, 40, 70, 44][si] * (low ? .35 : 1) | 0; for (let h = 0; h < cnt; h++) { const u = .08 + R() * .88, a = R() * TAU, r = lerp(r0, r1, u) * .92, L = (.06 + R() * .11) * (si === 2 ? 1.2 : 1) * (si === 3 ? .7 : 1);
        p.set(x0 + len * u, Math.cos(a) * r * 1.05, Math.sin(a) * r * .9).applyMatrix4(m); o.set(0, Math.cos(a), Math.sin(a)).transformDirection(m); t.set(.55 + R() * .5, Math.cos(a) * .8, Math.sin(a) * .8).transformDirection(m); hair(p, o, t, L, .009, [[idx[bn + n], 1]], c0, c1); } });
    }
    /* bristles on the abdomen and carapace */
    { const d = V3(), p = V3(), nn = V3(), t = V3(), f = abd.f, c0 = H('#0e0a14'), c1 = H('#5a4a84'), cen = V3(0, .55, -1.8).applyMatrix4(W.abd), N = low ? 240 : 700;
      for (let i = 0; i < N; i++) { d.set(R() * 2 - 1, R() * 1.6 - .6, R() * 2 - 1).normalize(); p.copy(cen).addScaledVector(d, 2.6); let ok = false; for (let s = 0; s < 40; s++) { const q = f(p.x, p.y, p.z); if (q < .004) { ok = true; break; } p.addScaledVector(d, -q * .9); } if (!ok) continue;
        const e = .02; nn.set(f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z), f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z), f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e)).normalize(); t.copy(nn).add(V3(0, -.15, -.75)).normalize(); hair(p, nn, t, .05 + R() * .08, .009, [[idx.abd, 1]], c0, c1); } }

    /* ---- the queen ---- */
    // face: sculpted, with eyes, brows and lips painted over it
    const face = sdf([E('head', [0, .135, -.012], [.068, .085, .086]), E('head', [0, .096, .033], [.056, .07, .069]), E('head', [0, .037, .052], [.029, .028, .032], { s: .07 }),
      ...mir([E('head', [-.034, .084, .07], [.016, .016, .012], { s: .07 }), E('head', [-.029, .1275, .084], [.025, .005, .009], { s: .035 }),
        E('head', [-.031, .1085, .108], [.02, .0095, .012], { neg: 1, s: .03 }), E('head', [-.068, .098, -.005], [.008, .022, .015], { rot: [0, .3, 0], s: .02 })]),
      C('head', [0, .122, .092], [0, .086, .1125], .0048, .006, { s: .024 }), E('head', [0, .0795, .1145], [.008, .0062, .0078], { s: .014 }), E('head', [0, .022, .071], [.0135, .0115, .0125], { s: .04 }),
      E('head', [0, .0522, .0885], [.016, .0045, .0066], { s: .014 }), E('head', [0, .0445, .0875], [.0135, .0056, .0066], { s: .014 }),
      C('neck', [0, -.02, -.008], [0, .088, -.012], .034, .03)], skin, { k: .055, cell: low ? .02 / SQ : .0135, sig: .07, cut: [[0, 0, -1, -(W.head.elements[14] - .03 * HS)], [0, 1, 0, W.head.elements[13] + .2 * HS], [0, -1, 0, -(W.neck.elements[13] + .02 * QS)]] });
    lay(face, 0, (x, y, z) => { const h = loc('head', x, y, z); return [(h.x / .26 + .5) * .6, .4 + (h.y + .01) / .26 * .6, h.z > .012 && h.y > 0 ? 2 : 0]; });
    // hair: swept back from a centre parting into a tall knot, two long locks by the face, a fall down the back
    const cur = (P, m = 3) => { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; O.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } O.push(P[P.length - 1]); return O; };
    const lk = (b, pts, r, r1 = .08) => { const P = cur(pts), n = P.length - 1, f = t => r * (t < .25 ? lerp(.7, 1, smooth(t / .25)) : lerp(1, r1, Math.pow((t - .25) / .75, 1.1))); return P.slice(1).map((p, i) => C(b, P[i], p, f(i / n), f((i + 1) / n), i ? { s: .002 } : undefined)); };
    lay(sdf([E('head', [0, .16, -.03], [.082, .088, .1]), ...mir([...lk('head', [[-.004, .236, .038], [-.05, .214, .064], [-.079, .15, .05], [-.086, .08, .02]], .03, .5), ...lk('head', [[-.07, .15, .035], [-.088, .05, .038], [-.082, -.06, .05], [-.07, -.2, .075]], .019),
      ...lk('head', [[-.02, .23, -.0], [-.06, .21, -.05], [-.075, .13, -.09]], .04, .6)]), E('head', [0, .262, -.04], [.046, .05, .046]), T('head', [0, .236, -.04], .04, .016), E('head', [0, .318, -.045], [.036, .042, .036]),
      C('hb0', [0, .06, .01], [0, -.2, 0], .062, .058), C('hb1', [0, 0, 0], [0, -.2, 0], .058, .048), C('hb2', [0, 0, 0], [0, -.26, 0], .048, .008)], hairM, { k: .028, cell: .036, sig: .08 }), 3);
    // crown: a gold band, a red stone and eight hairpins jointed like a spider's legs
    lay(sdf([T('head', [0, .284, -.042], .04, .011), E('head', [0, .284, .0], [.02, .026, .012]), ...mir([E('head', [-.046, .284, -.03], .014)])], gold, { k: .008, cell: .021, noAO: 1 }), 0);
    lay(sdf([E('head', [0, .286, .012], [.011, .016, .008]), ...mir([E('head', [-.088, .068, .012], [.007, .013, .007])])], M('#ff2448', .12, .1, .9), { cell: .0085, noAO: 1 }), 0);
    const pins = [];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = [.2, .58, .98, 1.38][i], l1 = [.27, .25, .21, .16][i], l2 = [.15, .16, .15, .13][i], zb = -.045 - i * .012, p0 = [s * .03, .29, zb], kn = [p0[0] + s * Math.sin(a) * l1, p0[1] + Math.cos(a) * l1, zb - .02 - i * .014], a2 = a + 1.15, tip = [kn[0] + s * Math.sin(a2) * l2, kn[1] + Math.cos(a2) * l2, kn[2] + .012], mid = t => [0, 1, 2].map(j => lerp(p0[j], kn[j], t) + (j === 1 ? Math.sin(t * Math.PI) * .012 : 0)), mid2 = t => [0, 1, 2].map(j => lerp(kn[j], tip[j], t));
      const P = [p0, mid(.3), mid(.7), mid(.94), kn, mid2(.08), mid2(.4), mid2(.75), tip], rs = [.0075, .0062, .0058, .0085, .0105, .008, .0052, .0036, .0006]; pins.push({ kn, tip });
      pipe({ m: W.head, P, n: low ? 4 : 6, up: [0, 0, 1], r: j => [rs[j], rs[j]], w: () => [[idx.head, 1]], mre: j => [.92, .28, j === 4 ? .25 : 0], col: (j, ca) => mix(GOLDD, GOLD, clamp(.6 + ca * .4 + (j === 4 ? .3 : 0), 0, 1)) }); }
    // threads strung between the pins
    for (const s of [0, 4]) for (let i = 0; i < 3; i++) for (const key of ['kn', 'tip']) { const a = V3(...pins[s + i][key]), b = V3(...pins[s + i + 1][key]), pts = []; for (let q = 0; q <= 5; q++) { const t = q / 5; pts.push(V3().lerpVectors(a, b, t).add(V3(0, -Math.sin(t * Math.PI) * .014, 0)).applyMatrix4(W.head)); } thread(pts, () => .0045, () => [[idx.head, 1]], H('#efe4ff'), .7, V3(0, 0, 1)); }
    // high collar and robe body
    lay(sdf([C('neck', [0, -.045, 0], [0, .062, .006], .05, .0435), T('neck', [0, .066, .006], .041, .0065)], white, { k: .012, cell: .026, sig: .07 }), 2);
    const robe = sdf([E('chest', [0, .02, 0], [.125, .112, .086]), ...mir([E('chest', [-.052, .03, .048], [.05, .046, .042]), C('chest', [-.05, .147, -.005], [-.138, .142, 0], .046, .042)]), E('spine', [0, .03, 0], [.094, .1, .07]), E('waist', [0, -.01, 0], [.128, .1, .104])], silk, { k: .09, cell: .045, sig: .09 });
    lay(robe, 2, (x, y, z) => { const c = loc('chest', x, y, z); return [(Math.atan2(c.x, c.z) / TAU + .5) * .5 * .996 + .001, clamp((.2 - c.y) / .5, 0, 1) * .44 + .004, 3]; });
    // crossed lapels and the sash with its cord
    lay(sdf([T('spine', [0, .02, 0], .087, .031, { sq: 1.28 })], crim, { cell: .037, sig: .08 }), 2, (x, y, z) => { const c = loc('spine', x, y, z); return [(Math.atan2(c.x, c.z) / TAU + .5) * .24 + .005, .46 + clamp((.05 - c.y) / .06, 0, 1) * .53, 3]; });
    lay(sdf([T('spine', [0, .022, 0], .116, .006, { sq: 1.28 }), E('spine', [0, .022, .093], [.017, .02, .011]), C('spine', [0, .0, .096], [.004, -.12, .12], .006, .005), E('spine', [.004, -.14, .122], [.012, .026, .009])], gold, { k: .006, cell: .022, noAO: 1 }), 0);
    // shoulder mantle with eight points, like a web
    lay(grid('chest', low ? 32 : 64, low ? 5 : 8, (u, v) => { const a = u * TAU, pt = Math.pow(Math.abs(Math.sin(a * 4)), .8), r = lerp(.05, .25 * (1 - .22 * pt), Math.pow(v, .9)), dr = Math.pow(v, 1.5) * (.035 + .17 * Math.cos(a) * Math.cos(a)) + .012 * v * pt; return [Math.sin(a) * r, .236 - dr - .03 * (1 - v), Math.cos(a) * r * .66 - .008]; }, M('#ffffff', .46, .08), { wrap: 1, flip: 1, uv: [.255, .455, .745, .995] }), 2);
    // arms inside the sleeves, and hands
    lay(sdf(mir([C('aUR', [0, 0, 0], [0, -.27, 0], .044, .037), C('aLR', [0, 0, 0], [0, -.26, 0], .036, .026)]), white, { k: .03, cell: .05, sig: .07 }), 2);
    for (const n of ['R', 'L']) { const s = n === 'R' ? 1 : -1, hb = 'h' + n, fl = [];
      for (let i = 0; i < 4; i++) { const z = .027 - i * .018, L = .152 - Math.abs(i - 1.3) * .013; fl.push(C(hb, [0, -.075, z], [s * .007, -L * .72, z * 1.12], .0092, .0082), C(hb, [s * .007, -L * .72, z * 1.12], [s * .02, -L, z * 1.16], .0082, .0062), C(hb, [s * .02, -L, z * 1.16], [s * .034, -L - .034, z * 1.18], .0058, .0012, { s: .004 })); }
      lay(sdf([E(hb, [0, -.042, 0], [.0165, .044, .034]), C(hb, [0, .02, 0], [0, -.02, 0], .024, .022), ...fl, C(hb, [s * .004, -.026, .03], [s * .02, -.075, .055], .0115, .0088), C(hb, [s * .02, -.075, .055], [s * .032, -.108, .062], .0085, .002)],
        M((x, y, z) => { const h = loc(hb, x, y, z); return mix(mix(SKD, SKIN, .8), H('#2a0c2a'), smooth((-h.y - .128 + Math.abs(h.z - .0) * .35) / .012)); }, .42), { k: .014, cell: low ? .023 / SQ : .0165, noAO: 1, sig: .05 }), 0);
      // the great sleeve: a bell with a long hanging lobe
      const drop = v => .46 * Math.pow(smooth((v - .22) / .78), 1.5), LEN = .6;
      lay(grid('aU' + n, low ? 18 : 30, low ? 9 : 15, (u, v) => { const a = u * TAU, r = lerp(.064, .088, v) + .075 * Math.pow(smooth((v - .35) / .65), 1.4), d = drop(v), dn = Math.pow(Math.max(0, -Math.cos(a)), 1.6), fold = 1 + .05 * Math.sin(a * 5 + v * 3) * v; return [Math.sin(a) * r * (.72 - .34 * dn * smooth(d * 3)) * fold, .035 - v * LEN - d * dn * .1, Math.cos(a) * r * fold - d * dn]; },
        M('#ffffff', .5), { wrap: 1, flip: 1, uv: [.505, .004, .995, .446], w: (u, v) => { const dn = Math.pow(Math.max(0, -Math.cos(u * TAU)), 1.6), l = smooth(drop(v) * dn * 3.2), e = smooth((v * LEN - .2) / .14); return [['aU' + n, (1 - e) * (1 - l)], ['aL' + n, e * (1 - l)], ['sl' + n, l]]; } }), 2);
      // silk trailing from the sleeve
      for (let q = 0; q < (low ? 3 : 5); q++) { const ox = (q - 2) * .016 + (R() - .5) * .01, len = .66 + R() * .26, pts = [], m = W['sk' + n + '0']; for (let i = 0; i <= 9; i++) { const t = i / 9; pts.push(V3(ox + Math.sin(t * 5 + q) * .012 * t, (R() - .5) * .004 + (q - 2) * .012, .06 - t * len).applyMatrix4(m)); }
        thread(pts, t => .0085 * QS * (1 - t * .85), t => { const z = t * len - .06, k = clamp(z / .3, 0, 2), i = Math.min(1, Math.floor(k)), f = k - i; return z < 0 ? [[idx['sl' + n], 1]] : [[idx['sk' + n + i], 1 - f], [idx['sk' + n + (i + 1)], f]]; }, H('#f1e8ff'), .55, V3(1, 0, 0).transformDirection(m)); }
    }
    // skirt spread over the carapace, hem in scallops
    lay(grid('body', low ? 36 : 64, low ? 7 : 11, (u, v) => { const a = u * TAU, sa = Math.sin(a), ca = Math.cos(a), e = Math.pow(v, .8), sc = 1 - .09 * Math.pow(Math.abs(Math.sin(a * 4)), 1.5) * v, x = sa * lerp(.28, .98, e) * sc, z = lerp(.42, .22, e) + ca * lerp(.228, ca > 0 ? .84 : .86, e) * sc, q = x * x / .7 + z * z / 1.2, q2 = x * x / .32 + (z - .5) * (z - .5) / .26;
      const dome = Math.max(q < 1 ? .47 * Math.sqrt(1 - q) : -(q - 1) * .5, q2 < 1 ? .1 + .4 * Math.sqrt(1 - q2) : -1) + .05, pl = .028 * Math.sin(a * 16) * smooth(v * 1.6 - .3); return [x * (1 + pl * .6), lerp(.4, dome + pl, smooth(v * 2.4)) - .1 * smooth((v - .8) / .2), z]; },
      M('#ffffff', .5), { wrap: 1, flip: 1, uv: [.755, .455, .995, .995], w: (u, v) => { const t = smooth(v * 3.2); return [['waist', 1 - t], ['body', t]]; } }), 2);

    /* creases: darken where surfaces crowd together */
    for (let i = 0; i < out.n; i++) { const x = out.P[i * 3], y = out.P[i * 3 + 1], z = out.P[i * 3 + 2], a = out.N[i * 3], b = out.N[i * 3 + 1], c = out.N[i * 3 + 2]; let o = 0, sheet = false; for (let q = 0; q < NOAO.length; q += 2) if (i >= NOAO[q] && i < NOAO[q + 1]) sheet = true;
      if (!sheet) for (const [h, w] of [[.07, 5], [.22, 1.7]]) { let d = h; const X = x + a * h, Y = y + b * h, Z = z + c * h; for (const L of sdfs) { if (L.noAO) continue; const q = L.box; if (X < q[0] - d || Y < q[1] - d || Z < q[2] - d || X > q[3] + d || Y > q[4] + d || Z > q[5] + d) continue; const e = L.f(X, Y, Z); if (e < d) d = e; } o += Math.max(0, h - Math.max(d, 0)) * w; }
      const s = clamp(o, 0, 1) * .78, g = .8 + .2 * clamp(y / 2.4, 0, 1); for (let k = 0; k < 3; k++) { const v = out.C[i * 3 + k]; out.C[i * 3 + k] = lerp(v, v * .22, s) * g; } }
    SQ = keep;
    const g = new THREE.BufferGeometry(), A = (n, a, s, T = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), s)); A('position', out.P, 3); A('normal', out.N, 3); A('color', out.C, 3); A('mre', out.M, 3); A('fuv', out.F, 3); A('wkind', K, 1); A('skinIndex', out.SI, 4, Uint16Array); A('skinWeight', out.SW, 4);
    g.setIndex(new THREE.BufferAttribute(out.n > 65535 ? new Uint32Array(out.I) : new Uint16Array(out.I), 1)); g.boundingSphere = new THREE.Sphere(V3(0, 2.5, -.5), 7); g.boundingBox = new THREE.Box3(V3(-6, 0, -6), V3(6, 6, 6)); STATS.all = out.I.length / 3; g.userData.stats = STATS; return g;
  }

  /* ---------------- material: the shared hero shader plus fine surface grain (pitted shell, woven silk, combed hair) ---------------- */
  function material(tex) {
    const m = heroMaterial({ rim: '#b9a0ff', rimS: .34 }), base = m.onBeforeCompile, U = m.userData.U; U.uFace.value = tex; U.uEye.value = .3;
    m.onBeforeCompile = s => { base(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float wkind; varying float vWk; varying vec3 vWq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWk=wkind; vWq=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vWk; varying vec3 vWq;
      float wqh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float wqn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wqh(i),wqh(i+vec3(1,0,0)),f.x),mix(wqh(i+vec3(0,1,0)),wqh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wqh(i+vec3(0,0,1)),wqh(i+vec3(1,0,1)),f.x),mix(wqh(i+vec3(0,1,1)),wqh(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float wqH(vec3 q,float k){ if(k>3.5) return 0.; float w=max(fwidth(q.x),max(fwidth(q.y),fwidth(q.z)));
        if(k<1.5) return wqn(q*4.)*.014+wqn(q*13.)*.005*(1.-smoothstep(.01,.04,w));
        if(k<2.5){ float a=sin((q.x+q.z*.7)*640.)*sin((q.y-q.z*.45)*640.); return a*.0002*(1.-smoothstep(.0012,.0035,w))+wqn(q*9.)*.004; }
        return wqn(vec3(q.x*130.,q.y*7.,q.z*130.))*.006*(1.-smoothstep(.004,.014,w))+wqn(vec3(q.x*38.,q.y*3.,q.z*38.))*.007; }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(vWk>.5){ float hg=wqH(vWq,vWk); vec3 dpx=dFdx(vViewPosition),dpy=dFdy(vViewPosition); float hx=dFdx(hg),hy=dFdy(hg); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float dt=dot(dpx,r1); vec3 sg=sign(dt)*(hx*r1+hy*r2); normal=normalize(abs(dt)*normal-sg*1.6); }`)
        .replace('#include <lights_physical_fragment>', `if(vWk>.5&&vWk<1.5) roughnessFactor=clamp(roughnessFactor+(wqn(vWq*3.1)-.5)*.22,.08,1.);
      #include <lights_physical_fragment>`).replace('#include <opaque_fragment>', 'if(vWk>3.5) outgoingLight=min(outgoingLight,vec3(.1,.085,.16)+uFlash);\n#include <opaque_fragment>');
    }; m.customProgramCacheKey = () => 'bosswebs'; return m;
  }

  /* ---------------- arm poses for the right arm; the left mirrors them ---------------- */
  const POSE = {
    rest: [[-.12, -.2, -.4], [-1.05, 0, 0], [-.15, 0, 0]], point: [[-1.5, .1, -.1], [-.15, 0, 0], [-.2, 0, 0]], raise: [[-2.5, 0, -.5], [-.6, 0, 0], [0, 0, 0]], down: [[-.95, .15, -.3], [-.3, 0, 0], [.3, 0, 0]],
    back: [[.15, -.6, -1.25], [-.7, 0, 0], [0, 0, 0]], cast: [[-1.62, .12, -.1], [-.08, 0, 0], [-.7, 0, 0]], open: [[-.15, .15, -1.8], [-.4, 0, 0], [0, 0, -.3]], limp: [[.1, 0, -.1], [-.2, 0, 0], [.2, 0, 0]],
  };

  function build(low) {
    const key = low ? 'l' : 'h', geo = CACHE[key] || (CACHE[key] = geometry(!!low)), stats = BOSSES.webs.stats = geo.userData.stats, tex = CACHE['t' + key] || (CACHE['t' + key] = sheet(!!low)), { B, list } = skeleton(), mat = material(tex), U = mat.userData.U;
    const root = new THREE.Group(), mesh = new THREE.SkinnedMesh(geo, mat); root.add(B.body); root.add(mesh); root.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = true; mesh.name = 'spiderQueen';
    const st = { T: 0, ph: 0, w: 0, dead: 0, n: 0, la: null, lt: -1, dir: null, foot: LEGS.map(l => V3(l.s * HOME[l.k][0], 0, HOME[l.k][1])) };
    const HG = [], hang = (n, ax, g, stiff, kick = 0) => HG.push({ b: B[n], ax: V3(...ax), g, stiff, kick, cur: null }); // parts that hang and lag
    for (const n of ['R', 'L']) { hang('sl' + n, [0, 0, -1], .8, 7); hang('sk' + n + '0', [0, 0, -1], .85, 5, .7); hang('sk' + n + '1', [0, 0, -1], .9, 3.6, 1); hang('sk' + n + '2', [0, 0, -1], .95, 2.8, 1.2); }
    hang('hb0', [0, -1, 0], .5, 6); hang('hb1', [0, -1, 0], .75, 4.5); hang('hb2', [0, -1, 0], .9, 3.5);
    const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v0 = V3(), v1 = V3(), v2 = V3(), mB = new THREE.Matrix4(), mI = new THREE.Matrix4(), DOWN = V3(0, -1, 0);
    const wq = (b, q) => { q.identity(); for (let p = b; p && p.isBone; p = p.parent) q.premultiply(p.quaternion); return q; };
    const arm = (n, s, W) => { const o = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let rw = 1; for (const k in W) if (k !== 'rest') rw -= W[k]; W.rest = Math.max(0, rw); let tot = 0; for (const k in W) tot += W[k]; for (const k in W) { const p = POSE[k], w = W[k] / tot; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i][j] += p[i][j] * w; }
      [B['aU' + n], B['aL' + n], B['h' + n]].forEach((b, i) => b.rotation.set(o[i][0], o[i][1] * s, o[i][2] * s)); };

    function update(dt, u) {
      st.T += dt; const T = st.T, a = u.act && u.act.d > 0 && !u.dead ? u.act : null; if (a && (st.la !== a.n || a.t < st.lt - 1e-4)) st.n++; st.la = a ? a.n : null; st.lt = a ? a.t : -1;
      const isDead = !!u.dead || u.hp <= 0; st.dead = isDead ? Math.min(1.7, st.dead + dt) : 0; const dT = st.dead, D = ez(dT / 1.5), fall = Math.min(1, Math.pow(dT / .85, 2)), settle = dT > .85 ? Math.exp(-(dT - .85) * 6) * Math.sin((dT - .85) * 16) * .08 : 0;
      let om = 0; if (st.dir !== null && dt > 0) om = Math.abs(Math.atan2(Math.sin(u.dir - st.dir), Math.cos(u.dir - st.dir))) / dt; st.dir = u.dir;
      const sp = isDead ? 0 : (u.mv || 0) + Math.min(om, 2.5) * 1.5; st.w = lerp(st.w, clamp(sp / 1.2, 0, 1), 1 - Math.exp(-dt * 7)); st.ph += dt * (st.w > .02 ? sp / Math.max(st.w, .15) : 0) * DUTY / STR; const w = st.w, ph = st.ph;
      const p = a ? clamp(a.t / a.d, 0, 1) : 0, is = n => a && a.n === n, side = st.n % 2 ? 1 : -1;
      // act envelopes: w0 wind-up, w1 the blow, both fall away by the end
      const atkW = is('atk') ? env(p, 0, .38, .45, .52) : 0, atkH = is('atk') ? env(p, .45, .56, .72, 1) : 0, slW = is('slam') ? env(p, 0, .4, .46, .56) : 0, slH = is('slam') ? env(p, .46, .57, .74, 1) : 0;
      const spW = is('special') ? env(p, 0, .4, .45, .55) : 0, spH = is('special') ? env(p, .45, .56, .8, 1) : 0, roA = is('roar') ? env(p, 0, .22, .3, .42) : 0, roB = is('roar') ? env(p, .26, .42, .84, 1) : 0, shake = roB * Math.sin((a ? a.t : 0) * 41) * .014;
      // body
      const idle = 1 - w, br = Math.sin(T * 1.25);
      let by = br * .045 + w * Math.sin(ph * TAU * 2) * .05, bx = Math.sin(T * .52) * .08 * idle, bz = 0, pitch = w * .03, roll = Math.sin(T * .52) * .018 * idle + w * Math.sin(ph * TAU) * .03, yaw = w * Math.sin(ph * TAU + .6) * .035, abx = .04 + Math.sin(T * 1.25 + 1) * .03 + w * Math.sin(ph * TAU * 2 + 1) * .04, aby = -w * Math.sin(ph * TAU + .6) * .08 + Math.sin(T * .7) * .03 * idle * (1 - D);
      let lean = Math.sin(T * 1.25 - .7) * .018 + w * .07, tw = Math.sin(T * .52 + 1) * .04 * idle - yaw * .6, hx = -Math.sin(T * 1.25 - 1.2) * .02, hy = Math.sin(T * .37) * .16 * idle, hz = Math.sin(T * .29) * .04 * idle * (1 - D), chx = br * .012 * (1 - D);
      by += atkW * .16 - atkH * .28; bz += -atkW * .4 + atkH * .75; pitch += -atkW * .13 + atkH * .17; yaw += (atkW * .16 - atkH * .1) * side; lean += -atkW * .14 + atkH * .26; tw += (atkW * .3 - atkH * .2) * side;
      by += slW * .62 - slH * .62; bz += -slW * .35 + slH * .55; pitch += -slW * .58 + slH * .2; abx += slW * .55 - slH * .25; lean += slW * .4 + slH * .34; hx += -slW * .3 + slH * .25;
      by += -spW * .3 - spH * .22; pitch += spW * .14 + spH * .1; abx += spW * .78 + spH * (.62 + Math.sin((a ? a.t : 0) * 14) * .04); lean += -spW * .2 + spH * .3; hx += -spW * .12 + spH * .12; bz += -spW * .15 + spH * .2;
      by += -roA * .32 + roB * .36 + shake; pitch += -roB * .1; lean += roA * .18 - roB * .2; hx += roA * .25 - roB * .3; abx += roB * .3; bx += shake * .6;
      by = lerp(by, -(BY - .86), fall) + settle; roll = lerp(roll, .26, D); pitch = lerp(pitch, .06, D); bx *= 1 - D; lean = lerp(lean, 1.05, ez((dT - .25) / 1.1)); tw = lerp(tw, .35, D); hx = lerp(hx, .55, D); hy = lerp(hy, -.5, D); abx = lerp(abx, -.1, D);
      B.body.position.set(bx, BY + by, bz); B.body.rotation.set(pitch, yaw, roll); B.abd.rotation.set(abx, aby, 0);
      B.waist.rotation.set(lean, tw, -roll * .8 * (1 - D)); B.spine.rotation.set(lean * .35, tw * .5, 0); B.chest.rotation.set(chx + lean * .15, tw * .4, 0); B.neck.rotation.set(hx * .4 - lean * .3, hy * .4, hz * .5); B.head.rotation.set(hx * .6 - lean * .25, hy * .6, hz * .5);
      // arms
      for (const [n, s] of [['R', 1], ['L', -1]]) { const mine = (side < 0) === (n === 'R') ? 1 : .25, W = { point: atkH * mine, raise: atkW * mine * .9 + slW, down: slH, back: spW, cast: spH, open: roB, limp: D }; arm(n, s, W);
        const dr = Math.sin(T * .8 + (n === 'R' ? 0 : 2)) * .05 * (1 - D); B['aU' + n].rotation.x += dr + (n === 'L' ? -.12 : 0) * (W.rest || 0); B['aL' + n].rotation.x += (n === 'L' ? -.42 : 0) * (W.rest || 0) - dr; B['h' + n].rotation.y = (n === 'L' ? -.9 : .3) * (W.rest || 0); B['aU' + n].rotation.x += w * Math.sin(ph * TAU + (n === 'R' ? 0 : Math.PI)) * .05; }
      // legs: each foot is planted on the ground and the leg is solved back to the hip
      B.body.updateMatrix(); mB.copy(B.body.matrix); mI.copy(mB).invert();
      LEGS.forEach((L, i) => {
        const { n, k, s } = L, H0 = HOME[k], f = st.foot[i], grp = (k + (s > 0 ? 0 : 1)) % 2, ps = ((ph + grp * .5 + k * .06) % 1 + 1) % 1, spread = 1 + roB * .2 - roA * .06;
        let fx = s * H0[0] * spread, fz = H0[1] * (k > 1 ? spread : 1) + (k === 0 ? roB * .2 : 0), fy = 0;
        if (ps < DUTY) fz += w * STR * (.5 - ps / DUTY); else { const q = (ps - DUTY) / (1 - DUTY); fz += w * STR * (ez(q) - .5); fy += w * Math.sin(q * Math.PI) * (k === 0 ? .6 : .48); }
        if (k === 0 && !a) fy += Math.pow(Math.max(0, Math.sin(T * .7 + (s > 0 ? 0 : 2.4))), 10) * .3 * idle * (1 - D);            // a front foot feels the air now and then
        f.set(fx, fy, fz);
        const to = (x, y, z, t) => { f.x = lerp(f.x, x, t); f.y = lerp(f.y, y, t); f.z = lerp(f.z, z, t); };
        if (k === 0 && s === side) { to(s * 2.3, 4.5, 2.5, atkW); to(s * .3, .02, 4.7, atkH); if (atkH > 0 && p > .72) f.y += Math.sin(atkH * Math.PI) * .7; }
        if (k < 2) { k === 0 ? to(s * 1.35, 4.7, 2.3, slW) : to(s * 3.0, 4.0, 1.5, slW); k === 0 ? to(s * 1.05, 0, 4.0, slH) : to(s * 2.7, 0, 2.75, slH); if (slH > 0 && p > .74) f.y += Math.sin(slH * Math.PI) * .5; }
        if (k === 0) to(s * 2.7, 4.3, 2.3, roB); if (k === 1) to(s * 3.9, 1.6 + shake * 4, 2.2, roB * .0);
        if (k === 3) to(s * 2.2, 0, -2.5, spW + spH);
        // into the body's own space, then two bones and a fixed-slope foot
        v0.copy(f).applyMatrix4(mI); const h = HIP[k], dx = v0.x - s * h[0], dy = v0.y - h[1], dz = v0.z - h[2], yw = Math.atan2(-dz, dx), X = Math.hypot(dx, dz) - LC, beta = 1.12 - clamp(f.y * .42, 0, 1.75), ax = X - L3 * Math.cos(beta), ay = dy + L3 * Math.sin(beta);
        const Dd = clamp(Math.hypot(ax, ay), Math.abs(L1 - L2) + .05, L1 + L2 - .02), g = Math.atan2(ay, ax); let a1 = g + Math.acos(clamp((L1 * L1 + Dd * Dd - L2 * L2) / (2 * L1 * Dd), -1, 1)), a2 = Math.atan2(Dd * Math.sin(g) - L1 * Math.sin(a1), Dd * Math.cos(g) - L1 * Math.cos(a1)), a3 = -beta;
        // death: the legs curl in under the body, one after another
        const c = ez((dT - .12 - i * .05) / 1.0); a1 = lerp(a1, .5 + (i % 3) * .09, c); a2 = lerp(a2, -2.42 - (i % 2) * .1, c); a3 = lerp(a3, -3.05, c);
        B['c' + n].rotation.y = yw; B['f' + n].rotation.z = a1; B['t' + n].rotation.z = a2 - a1; B['m' + n].rotation.z = a3 - a2;
      });
      // sleeves, silk and hair hang and lag
      const fwd = spH * 1.0 + atkH * .3 + slH * .4, sway = w * Math.sin(ph * TAU * 2) * .12;
      for (const h of HG) { wq(h.b.parent, q0); v0.copy(h.ax).applyQuaternion(q0); v1.copy(v0).multiplyScalar(1 - h.g).addScaledVector(DOWN, h.g); v1.z += h.kick * (fwd * 1.5 - spW * .5) - w * .18 * h.kick; v1.x += sway * h.kick + Math.sin(T * .9 + h.stiff) * .04 * h.kick * (1 - D); v1.y += h.kick * fwd * .9; v1.normalize();
        if (!h.cur) h.cur = v1.clone(); else h.cur.lerp(v1, 1 - Math.exp(-dt * h.stiff)).normalize(); q1.setFromUnitVectors(v0, h.cur); q2.copy(q0).invert(); h.b.quaternion.copy(q2).multiply(q1).multiply(q0); }
      // eyes
      const bl = (T * .23 + .1) % 1; U.uMood.value = D > .4 ? 1 : roB > .25 || atkH > .3 || slH > .3 || spH > .3 ? 2 : bl > .965 ? 1 : 0; U.uEye.value = (.3 + roB * 2.2 + spH * 1.2 + (atkH + slH) * .7 + Math.sin(T * 2.1) * .05) * (1 - D);
    }
    return { root, mats: [mat], update };
  }
  return { name: 'The Spider Queen', h: 5, build };
})();
