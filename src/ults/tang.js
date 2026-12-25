/* ============================================================
   TANG SANZANG — Nine Tolls for the Wicked, and the palm.
   A cast bronze bell, its sutra, eight golden shadows, a hand.
   Metres; the bell stands on y = 0, its lip is 5.25 m from the middle.
   ============================================================ */
const TANG = {
  fingers: [[.66, .78, .13, 1.42, .225], [.22, .92, .02, 1.6, .235], [-.23, .87, -.11, 1.48, .222], [-.65, .65, -.29, 1.15, .19]], // where each finger starts, its lean, length and thickness: index, middle, ring, little

  /* ---- the bell's wall, drawn once from lip to crown as [radius, height] ---- */
  prof: [[5.25, 0], [4.94, .36], [4.64, .95], [4.38, 1.8], [4.18, 2.9], [4.05, 4.1], [3.94, 5.3], [3.78, 6.3], [3.45, 7.12], [2.86, 7.74], [2.05, 8.07], [1, 8.21], [.02, 8.24]],
  ridges: [.98, 2.53, 5.5, 6.98], // raised cords, as distances up the wall
  wall(s) { // a point of the wall s metres up from the lip: [radius, height, outward r, outward y]
    if (!this.wl) { const c = new THREE.SplineCurve(this.prof.map(p => new THREE.Vector2(...p))); c.arcLengthDivisions = 400; const n = 240; this.len = c.getLength(); this.wl = Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); return [p.x, p.y, t.y, -t.x]; }); }
    const n = this.wl.length - 1, k = clamp(s / this.len, 0, 1) * n, i = Math.min(n - 1, k | 0), f = k - i, a = this.wl[i], b = this.wl[i + 1]; return a.map((v, q) => lerp(v, b[q], f));
  },
  lobe: (th, s) => .5 * (1 - Math.abs(Math.sin(th * 4))) * Math.exp(-s * s * 2.6), // a lotus mouth: eight petals touch the ground

  /* ---- what is cast into the bronze: one picture for half the way round. Red and green = slope, blue = height, alpha = gilding ---- */
  SUTRA: '觀自在菩薩行深般若波羅蜜多時照見五蘊皆空度一切苦厄舍利子色不異空空不異色色即是空空即是色受想行識亦復如是舍利子是諸法空相不生不滅不垢不淨不增不減是故空中無色無受想行識無眼耳鼻舌身意無色聲香味觸法', // the Heart Sutra, in Tang Sanzang's own translation
  relief() {
    if (this.rl) return this.rl; this.wall(0); const W = LOW ? 1024 : 2048, N = W / 2, L = this.len, XM = Math.PI * 4.1, kx = W / XM, ky = N / L, cv = document.createElement('canvas'); cv.width = W; cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true });
    g.fillStyle = 'rgb(92,0,0)'; g.fillRect(0, 0, W, N); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    const at = (x, s, f) => { for (const o of [-XM, 0, XM]) { if (Math.abs(x + o - XM / 2) > XM / 2 + 1.2) continue; g.setTransform(kx * .01, 0, 0, ky * .01, (x + o) * kx, N - s * ky); f(); } }; // inside f: centimetres, y down
    const ink = (h, m) => { g.fillStyle = g.strokeStyle = `rgb(${h},${m},0)`; }, loop = (P, close = 1) => { g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 6) g.bezierCurveTo(...P.slice(i, i + 6)); close && g.closePath(); };
    for (const X of [0, XM / 2]) { // two cords and two panels in this half
      at(X, 0, () => { ink(70, 0); g.fillRect(-15, -692, 7, 432); g.fillRect(8, -692, 7, 432); g.fillRect(-4, -692, 8, 432); });
      at(X, 1.74, () => { for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); loop([0, -14, -26, -26, -20, -52, 0, -62, 20, -52, 26, -26, 0, -14]); ink(56, 0); g.fill(); g.lineWidth = 3.4; ink(40, 190); g.stroke(); g.restore(); } ink(100, 210); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); ink(20, 200); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.stroke(); });
      at(X + XM / 4, 0, () => { ink(54, 0); g.lineWidth = 5; g.strokeRect(-284, -538, 568, 268); g.strokeRect(-284, -686, 568, 122); });
    }
    g.font = '900 46px "Noto Serif CJK TC","Noto Serif TC","Songti TC","Songti SC","STSong","PMingLiU","SimSun",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; let i = 0;
    for (let c = 19; c >= 0; c--) for (let r = 0; r < 5; r++) { const ch = this.SUTRA[i++ % this.SUTRA.length], x = (c < 10 ? 1 : 3) * XM / 4 + (c % 10 - 4.5) * .55; at(x, 5.08 - r * .53, () => { ink(104, 250); g.fillText(ch, 0, 2); g.lineWidth = 1.6; g.strokeText(ch, 0, 2); }); }
    for (let q = 0; q < 12; q++) { const x = (q + .5) * XM / 12; // lotus petals over the shoulder
      at(x, 8.72, () => { loop([-50, -4, -60, 60, -34, 118, 0, 156, 34, 118, 60, 60, 50, -4]); ink(44, 0); g.fill(); g.lineWidth = 5; ink(52, 210); g.stroke(); loop([-28, 6, -36, 58, -20, 96, 0, 122, 20, 96, 36, 58, 28, 6]); g.lineWidth = 3; ink(34, 120); g.stroke(); });
      at(x + XM / 24, 8.72, () => { loop([-14, 70, -10, 110, -6, 130, 0, 160, 6, 130, 10, 110, 14, 70]); ink(24, 60); g.fill(); }); }
    for (let q = 0; q < 24; q++) at(q * XM / 24, 9.4, () => { ink(60, 0); g.fillRect(-2, -110, 4, 150); }); at(XM / 2, 8.84, () => { ink(66, 160); g.fillRect(-XM * 51, -6, XM * 102, 9); });
    for (let r = 0; r < 3; r++) for (let q = 0; q < 24; q++) at((q + (r % 2) / 2) * XM / 24, .16 + r * .25, () => { for (const [R, m] of [[27, 170], [18, 0], [9, 120]]) { ink(46, m); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); } }); // the sea along the lip
    for (let q = 0; q < 14; q++) at((q + .5) * XM / 14, 1.3 + hash3(q, 3, 1) * .85, () => { ink(20, 0); g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 11; a += .3) g.lineTo(Math.cos(a) * a * 2.6, Math.sin(a) * a * 1.7); g.stroke(); }); // clouds behind the dragons
    const D = g.getImageData(0, 0, W, N).data; cv.width = cv.height = 1; let A = new Float32Array(W * N), B = new Float32Array(W * N); const O = new Uint8Array(W * N * 4); for (let q = 0; q < A.length; q++) A[q] = D[q * 4] / 255;
    for (let k = 0; k < (LOW ? 1 : 2); k++) { for (let y = 0; y < N; y++) { const o = y * W; for (let x = 0; x < W; x++) B[o + x] = (A[o + (x + W - 1) % W] + A[o + x] * 2 + A[o + (x + 1) % W]) * .25; } for (let y = 0; y < N; y++) { const o = y * W, u = Math.max(0, y - 1) * W, v = Math.min(N - 1, y + 1) * W; for (let x = 0; x < W; x++) A[o + x] = (B[u + x] + B[o + x] * 2 + B[v + x]) * .25; } }
    const sx = .16 * kx / 2, sy = .16 * ky / 2; for (let y = 0; y < N; y++) { const o = y * W, u = Math.max(0, y - 1) * W, v = Math.min(N - 1, y + 1) * W, p = (N - 1 - y) * W; for (let x = 0; x < W; x++) { const a = (A[o + (x + W - 1) % W] - A[o + (x + 1) % W]) * sx, b = (A[v + x] - A[u + x]) * sy, l = 127 / Math.sqrt(a * a + b * b + 1), k = (p + x) * 4; O[k] = 128 + a * l; O[k + 1] = 128 + b * l; O[k + 2] = Math.min(255, A[o + x] * 255); O[k + 3] = D[(o + x) * 4 + 1]; } }
    const t = this.rl = new THREE.DataTexture(O, W, N); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = LOW ? 2 : 8; t.needsUpdate = true; return t;
  },

  /* ---- the bell as a mesh, and the same bell already broken ----
     ax = which toll lights it (-1: ask the picture), gilding, 1 = has the picture 2 = inside wall, crease shade */
  bell() {
    if (this.bg) return this.bg; this.wall(0); const L = this.len, SEG = LOW ? 64 : 96, rows = []; for (let s = 0, st = LOW ? .55 : .3; s < L; s += st) if (!this.ridges.some(r => Math.abs(r - s) < .17)) rows.push([s, 0]); rows.push([.12, 0], [L, 0]); for (const r of this.ridges) for (const [o, h] of LOW ? [[-.1, 0], [0, .08], [.1, 0]] : [[-.13, 0], [-.07, .06], [0, .085], [.07, .06], [.13, 0]]) rows.push([r + o, h]); rows.sort((a, b) => a[0] - b[0]);
    const O = { P: [], N: [], U: [], X: [], I: [] }, nR = rows.length, T = SEG + 1, put = (p, n, u, x) => { O.P.push(...p); O.N.push(...n); O.U.push(...u); O.X.push(...x); return O.P.length / 3 - 1; };
    const pt = (i, j, inn) => { const th = i / SEG * TAU, [s, h] = rows[j], [r, y, nr, ny] = this.wall(s), k = inn ? -.3 : h, R = Math.max(.01, r + nr * k), Y = Math.max(inn ? .04 : 0, y + ny * k) + this.lobe(th, s); return [Math.sin(th) * R, Y, Math.cos(th) * R]; }, a = V3(), b = V3(), n = V3();
    for (const inn of [0, 1]) for (let j = 0; j < nR; j++) for (let i = 0; i <= SEG; i++) { const e = (p, q) => pt((p + SEG) % SEG, clamp(q, 0, nR - 1), inn); a.set(...e(i + 1, j)).sub(b.set(...e(i - 1, j))); n.set(...e(i, j + 1)).sub(b.set(...e(i, j - 1))); n.crossVectors(a, n).normalize(); if (n.lengthSq() < .5) n.set(0, 1, 0); if (inn) n.negate(); put(pt(i, j, inn), [n.x, n.y, n.z], [i / SEG * 2, rows[j][0] / L], [-1, 0, inn ? 2 : 1, 1]); }
    const wallN = O.P.length / 3, inN = wallN / 2, tri = []; // [a, b, c, how far round, how far up]
    for (let j = 0; j < nR - 1; j++) for (let i = 0; i < SEG; i++) { const q = i + j * T, v = (rows[j][0] + rows[j + 1][0]) / 2, u = (i + .5) / SEG * TAU, f = (i + j) & 1; tri.push(...(f ? [[q, q + 1, q + T, u, v], [q + 1, q + T + 1, q + T, u, v]] : [[q, q + 1, q + T + 1, u, v], [q, q + T + 1, q + T, u, v]])); }
    for (const t of tri) O.I.push(t[0], t[1], t[2], t[0] + inN, t[2] + inN, t[1] + inN); for (let i = 0; i < SEG; i++) O.I.push(i, i + inN, i + 1, i + 1, i + inN, i + 1 + inN); // the lip
    const extra = [], add = (g, f, x, flip) => { const p = g.attributes.position.array, m = g.attributes.normal.array, c = g.attributes.color, base = O.P.length / 3, I0 = O.I.length, ix = g.index.array; for (let i = 0; i < p.length; i += 3) { const [q, k] = f([p[i], p[i + 1], p[i + 2]], [m[i], m[i + 1], m[i + 2]]), R = c ? c.array[i] : 1; put(q, k, [Math.atan2(q[0], q[2]) / Math.PI, 0], [x[0], c ? c.array[i + 1] / Math.max(R, .05) : p[i + 2] < .06 ? 1 : p[i + 2] > .19 ? .8 : .06, 0, Math.min(1, R * 1.1)]); } for (let i = 0; i < ix.length; i += 3) O.I.push(base + ix[i], base + ix[i + (flip ? 2 : 1)], base + ix[i + (flip ? 1 : 2)]); extra.push([I0, O.I.length]); };
    const onto = (th0, s0, k = 1) => (p, m) => { const [r, y, nr, ny] = this.wall(s0 + p[1]), th = th0 + p[0] * k / 4.62, S = Math.sin(th), C = Math.cos(th), z = p[2] - .03; return [[S * (r + nr * z), y + ny * z, C * (r + nr * z)], [C * m[0] * k + S * (nr * m[2] - ny * m[1]), ny * m[2] + nr * m[1], -S * m[0] * k + C * (nr * m[2] - ny * m[1])]]; };
    const knob = new THREE.LatheGeometry([[.17, 0], [.175, .035], [.125, .05], [.13, .12], [.09, .2], [.001, .225]].map(p => new THREE.Vector2(...p)), LOW ? 7 : 12); knob.rotateX(Math.PI / 2); for (let P = 0; P < 4; P++) for (let c = 0; c < 9; c++) for (let r = 0; r < 3; r++) if (!LOW || r !== 1 || c % 2) add(knob, onto(P * Math.PI / 2 + Math.PI / 4 + (c - 4) * .147, 5.86 + r * .4), [1]);
    const dr = piece('tangDragon'); for (let P = 0; P < 4; P++) { const k = P & 1 ? -1 : 1; add(dr, onto(P * Math.PI / 2 + Math.PI / 4, 1.76, k), [7, 0], k < 0); } add(piece('tangCrown'), (p, m) => [[p[0], p[1] + 8.14, p[2]], m], [0, 0]);
    const build = (o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.U, 2)); g.setAttribute('ax', new THREE.Float32BufferAttribute(o.X, 4)); if (o.S) { g.setAttribute('sc', new THREE.Float32BufferAttribute(o.S, 4)); } g.setIndex(o.I); g.boundingSphere = new THREE.Sphere(V3(0, 4.5, 0), o.S ? 16 : 8); return g; };
    /* the break: every triangle goes to its nearest seed, and each piece gets the thickness of the wall along its edges */
    const NS = LOW ? 26 : 44, seeds = Array.from({ length: NS }, (_, i) => { const s = Math.sqrt(hash3(i, 7, 2)) * 1.02; return [i * 2.39996 % TAU, (1 - s * s * .999) * 9 + .3]; }), near = (u, v) => { let m = 1e9, k = 0; u = ((u % TAU) + TAU) % TAU; seeds.forEach(([a, h], i) => { const [r] = this.wall(v), d = Math.abs(u - a), x = Math.min(d, TAU - d) * r, q = x * x + (v - h) ** 2 * 1.2; if (q < m) { m = q; k = i; } }); return k; };
    const Q = { P: [], N: [], U: [], X: [], I: [], S: [] }, map = new Map(), who = tri.map(t => near(t[3] + (hash3(t[0], 1, 3) - .5) * .12, t[4] + (hash3(t[1], 5, 3) - .5) * .5)), cen = seeds.map(() => [0, 0, 0, 0]); tri.forEach((t, i) => { const c = cen[who[i]]; for (let q = 0; q < 3; q++) { for (let k = 0; k < 3; k++) c[k] += O.P[t[q] * 3 + k]; c[3]++; } });
    const get = (v, w, side) => { const key = v * 64 + w + (side ? 1e8 * side : 0); let k = map.get(key); if (k === undefined) { k = Q.P.length / 3; map.set(key, k); const c = cen[w]; for (let q = 0; q < 3; q++) { Q.P.push(O.P[v * 3 + q]); Q.N.push(O.N[v * 3 + q]); Q.S.push(c[3] ? c[q] / c[3] : 0); } Q.S.push(w); Q.U.push(O.U[v * 2], O.U[v * 2 + 1]); Q.X.push(...(side ? [-1, 0, 3, 1] : O.X.slice(v * 4, v * 4 + 4))); } return k; };
    const edge = new Map(), ek = (a, b) => { const w = v => v % T === SEG ? v - SEG : v; a = w(a); b = w(b); return a < b ? a * 1e5 + b : b * 1e5 + a; }; tri.forEach((t, i) => { const w = who[i]; Q.I.push(get(t[0], w), get(t[1], w), get(t[2], w), get(t[0] + inN, w), get(t[2] + inN, w), get(t[1] + inN, w)); for (let q = 0; q < 3; q++) { const a = t[q], b = t[(q + 1) % 3], k = ek(a, b), e = edge.get(k); if (e) e.push([w, a, b]); else edge.set(k, [[w, a, b]]); } });
    for (const e of edge.values()) if (e.length === 1 || e[0][0] !== e[1][0]) for (const [w, a, b] of e) { const p = get(a, w, 1), q = get(b, w, 1), r = get(a + inN, w, 1), s = get(b + inN, w, 1); Q.I.push(p, r, q, q, r, s); }
    for (const [i0, i1] of extra) { let k = 0; for (let i = i0; i < i1; i += 3) { const c = [0, 1, 2].map(q => (O.P[O.I[i] * 3 + q] + O.P[O.I[i + 1] * 3 + q] + O.P[O.I[i + 2] * 3 + q]) / 3); if (i === i0 || i1 - i0 > 900) k = near(Math.atan2(c[0], c[2]), c[1] > 8.2 ? 9.8 : c[1] * 1.09 + .1); Q.I.push(get(O.I[i], k), get(O.I[i + 1], k), get(O.I[i + 2], k)); } }
    return this.bg = { whole: build(O), broken: build(Q), cen: cen.map(c => c.map(v => v / (c[3] || 1))) };
  },
};
Object.assign(PIECES, {
  /* a dragon in low relief, 5 m long, head to the right, reaching for the lotus. Colour: red = metal, green = gilding */
  tangDragon: () => { const b = 'hips', c = LOW ? .105 : .078, body = M((x, y, z, nx, ny, nz) => [1, clamp((Math.abs(Math.sin(x * 11 + y * 8)) > .74 ? .8 : .1) * clamp(nz * 1.6 - .2, 0, 1), 0, 1), 0]), lit = M([1, .95, 0]), way = [[-2.42, .34, 0], [-2.2, -.06, 0], [-1.86, -.32, .02], [-1.46, -.24, .04], [-1.14, .1, .05], [-.82, .36, .05], [-.42, .3, .05], [-.12, -.02, .06], [.2, -.34, .06], [.62, -.34, .07], [.94, -.02, .08], [1.22, .22, .1], [1.52, .26, .12]], n = way.length - 1, rad = i => .07 + .19 * Math.sin(Math.min(1, i / n * 1.55) * Math.PI / 2);
    const leg = (x, y, s, k) => [C(b, [x, y, .08], [x + .22 * k, y + .24 * s, .12], .13, .095), C(b, [x + .22 * k, y + .24 * s, .12], [x + .48 * k, y + .2 * s, .12], .095, .08), ...[-1, 0, 1].map(q => C(b, [x + .48 * k, y + .2 * s, .12], [x + .72 * k, y + (.2 + q * .17) * s, .09], .06, .032))];
    return { rig: { hip: 0 }, layers: [
      sdf(way.slice(1).map((p, i) => C(b, way[i], p, rad(i), rad(i + 1))), body, { k: .06, cell: c }),
      sdf([E(b, [1.72, .3, .16], [.32, .25, .21]), C(b, [1.86, .33, .17], [2.26, .27, .15], .17, .11), C(b, [1.8, .12, .14], [2.14, -.08, .12], .1, .06), E(b, [2.3, .36, .18], [.1, .08, .1])], M([1, .5, 0]), { k: .07, cell: c }),
      sdf([...strand(b, [[1.7, .48, .16], [1.46, .66, .14], [1.12, .62, .1]], .075, .032), ...[0, 1, 2, 3].flatMap(i => strand(b, [[1.56, .36 - i * .13, .16], [1.24, .34 - i * .22, .2], [.9, .42 - i * .3, .1]], .085, .034)), ...strand(b, [[2.3, .4, .18], [2.46, .56, .12], [2.6, .36, .08]], .04, .03), E(b, [1.86, .43, .32], [.07, .055, .05]),
        ...way.slice(2, -1).map(([x, y], i) => { const p = way[i + 3], q = way[i + 1], dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy); return C(b, [x - dy / l * .17, y + dx / l * .17, .1], [x - dy / l * .36 - dx / l * .14, y + dx / l * .36 - dy / l * .14, .07], .085, .03); }), ...strand(b, [[-2.42, .34, 0], [-2.6, .54, .02], [-2.42, .7, .02]], .08, .035), ...strand(b, [[-2.42, .34, 0], [-2.7, .28, .02], [-2.82, .46, .02]], .07, .035)], lit, { k: .035, cell: c }),
      sdf([...leg(-1.42, -.28, -1.2, .8), ...leg(-.66, .42, .8, 1), ...leg(.46, -.42, -.9, 1), ...leg(.98, .1, 1.9, .55)], M([1, .35, 0]), { k: .035, cell: c })] }; },
  /* the loop the bell would hang from: Pulao, the dragon who cries out when struck, with two heads and a pearl */
  tangCrown: () => { const b = 'hips', c = LOW ? .125 : .085, body = M((x, y, z) => [1, Math.abs(Math.sin(y * 11 + Math.abs(x) * 9)) > .8 ? .6 : .08, 0]); return { rig: { hip: 0 }, layers: [
    sdf([...strand(b, [[-1.12, .5, 0], [-.92, 1.05, 0], [-.45, 1.42, 0], [0, 1.5, 0], [.45, 1.42, 0], [.92, 1.05, 0], [1.12, .5, 0]], .27, .27), ...mirror([C(b, [1.12, .5, 0], [1.3, .28, 0], .3, .3), ...[-1, 1].flatMap(s => [C(b, [.98, .55, .16 * s], [.92, .3, .5 * s], .15, .11), C(b, [.92, .3, .5 * s], [1.02, .04, .62 * s], .11, .09), ...[-1, 0, 1].map(q => C(b, [1.02, .05, .62 * s], [1.22, .0, (.62 + q * .13) * s], .065, .035))])])], body, { k: .1, cell: c }),
    sdf(mirror([E(b, [1.42, .42, 0], [.36, .28, .31]), C(b, [1.5, .44, 0], [1.98, .34, 0], .23, .15), E(b, [2.02, .42, 0], [.13, .11, .17]), C(b, [1.45, .22, 0], [1.88, .08, 0], .16, .1), ...[-1, 1].flatMap(s => [E(b, [1.62, .62, .17 * s], [.13, .08, .09]), C(b, [1.9, .2, .1 * s], [1.93, .1, .1 * s], .045, .03)])]), M([1, .22, 0]), { k: .08, cell: c * .85 }),
    sdf(mirror([...[-1, 1].flatMap(s => [...strand(b, [[1.38, .62, .14 * s], [1.22, .95, .24 * s], [1.32, 1.24, .3 * s]], .08, .035), ...strand(b, [[1.25, .42, .24 * s], [1.0, .5, .44 * s], [.78, .78, .5 * s]], .08, .035), ...strand(b, [[1.28, .3, .26 * s], [1.05, .24, .46 * s], [.82, .4, .58 * s]], .075, .035), ...strand(b, [[1.98, .42, .12 * s], [2.2, .5, .3 * s], [2.16, .3, .46 * s]], .045, .035), E(b, [1.67, .6, .21 * s], .055)]), ...[0, 1, 2, 3].map(i => { const a = .35 + i * .33; return C(b, [Math.sin(a) * 1.15, .42 + Math.cos(a) * 1.28, 0], [Math.sin(a) * 1.2 + .06, .5 + Math.cos(a) * 1.55, 0], .11, .04); })]), M([1, .95, 0]), { k: .04, cell: c * .8 }),
    sdf([E(b, [0, 1.92, 0], .2), ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2 + .4, S = Math.sin(a) * .2, K = Math.cos(a) * .2; return strand(b, [[S, 1.78, K], [S * 1.5, 2.0, K * 1.5], [S * .4, 2.36, K * .4]], .09, .04); })], M([1, 1, 0]), { k: .05, cell: c * .8 })] }; },
  /* the hand: a right hand, fingers up +y, palm +z, thumb +x; the palm is about 2 wide and the whole 4.7 long */
  tangHand: () => { const b = 'hips', c = LOW ? .078 : .05, P = [], N = []; const skin = M([1, 0, 0], .3, 1, 0);
    P.push(E(b, [0, -.08, 0], [.9, .98, .29]), E(b, [.5, -.45, .15], [.38, .7, .3], { rot: [0, 0, -.42] }), E(b, [-.56, -.4, .13], [.31, .8, .27], { rot: [0, 0, .1] }), E(b, [0, -1.12, -.02], [.6, .6, .36]), C(b, [0, -1.2, -.03], [0, -1.62, -.05], .46, .48), E(b, [-.42, -1.34, -.24], [.13, .16, .11]));
    for (const [x, y, a, L, r] of TANG.fingers) { const S = Math.sin(a), K = Math.cos(a), at = (l, z) => [x + S * l, y + K * l, z], j1 = L * .46, j2 = L * .76, s = { s: .03 }, o = (q) => ({ rot: [0, 0, -a], s: q });
      P.push(C(b, [x * .5, -.95, -.04], [x, y, -.01], .26, r * 1.1), E(b, [x * .94, y - .24, .14], [.25, .27, .16]), E(b, [x, y - .02, -.16], [r * .85, .24, .13]), C(b, [x * .34, -1.0, -.25], [x * .97, y - .05, -.21], .05, .06, { s: .14 }));
      P.push(C(b, at(0, 0), at(j1, -.05), r, r * .94, s), C(b, at(j1, -.05), at(j2, -.01), r * .94, r * .84, s), C(b, at(j2, -.01), at(L - r * .62, .05), r * .84, r * .62, s), E(b, at(j1, -.075), [r * .97, r * 1.1, r * .92], o(.08)), E(b, at(j1 * .5, r * .3), [r * .86, j1 * .5, r * .76], o(.1)), E(b, at((j1 + j2) / 2, r * .28), [r * .8, (j2 - j1) * .56, r * .7], o(.1)), E(b, at((j2 + L) / 2 - .04, r * .3 + .02), [r * .76, (L - j2) * .56, r * .6], o(.1)));
      N.push(E(b, at((j2 + L) / 2 + .07, .03 - r * .66), [r * .52, (L - j2) * .42, .05], { rot: [.24, 0, -a] })); }
    P.push(C(b, [.42, -.82, .08], [1.04, -.2, .26], .36, .28, { s: .16 }), C(b, [1.04, -.2, .26], [1.42, .3, .26], .27, .225, { s: .04 }), C(b, [1.42, .3, .26], [1.62, .76, .2], .222, .165, { s: .03 }), E(b, [1.03, -.2, .2], [.28, .27, .27]), E(b, [1.42, .3, .22], [.23, .21, .21], { s: .03 }), E(b, [1.5, .6, .34], [.17, .27, .14], { rot: [0, 0, -.4], s: .05 })); N.push(E(b, [1.62, .68, .035], [.125, .2, .05], { rot: [.1, .35, -.4] }));
    P.push(E(b, [0, .02, .5], [.42, .5, .2], { neg: 1, s: .22 })); const L = sdf(P, skin, { k: .1, cell: c }); TANG.hd = L; return { rig: { hip: 0 }, layers: [L, sdf(N, M([1, .74, .42], .16, 1, 1), { k: .01, cell: c * .7, noAO: 1 })] }; },
  /* wrist and forearm from the joint downwards, with prayer beads: rosewood, gold, one great bead of jade and a silk tassel */
  tangArm: () => { const b = 'hips', c = LOW ? .09 : .06, n = 15, B = [], G = []; for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, q = i % 5 === 2, p = [Math.sin(a) * .68, -.42 + Math.cos(a) * .1, Math.cos(a) * .56]; (q ? G : B).push(E(b, p, q ? .125 : .15)); } return { rig: { hip: 0 }, layers: [
    sdf([E(b, [0, .02, 0], [.5, .4, .4]), C(b, [0, 0, 0], [0, -.9, 0], .46, .5), C(b, [0, -.9, 0], [0, -3, 0], .5, .66)], M([1, 0, 0], .3, 1, 0), { k: .1, cell: c * 1.4 }), sdf(B, M([.2, .032, .02], .2, 0, 1), { k: .005, cell: c * .8 }), sdf(G, M([1, .66, .24], .22, 1, 1), { k: .005, cell: c * .7 }),
    sdf([E(b, [0, -.32, .78], .21)], M([.09, .42, .25], .14, 0, 1), { cell: c * .8 }), sdf([C(b, [0, -.32, .98], [0, -.32, 1.14], .09, .12), T(b, [0, -.32, 1.13], .1, .035, { rot: [Math.PI / 2, 0, 0] })], M([1, .66, .24], .22, 1, 1), { cell: c * .7 }), sdf([0, 1, 2, 3, 4, 5, 6].flatMap(i => strand(b, [[Math.sin(i * .9) * .05, -.32 + Math.cos(i * .9) * .05, 1.14], [Math.sin(i * .9) * .1, -.36 + Math.cos(i * .9) * .1, 1.5], [Math.sin(i * .9) * .16, -.44 + Math.cos(i * .9) * .12, 1.95]], .05, .02)), M([.5, .03, .025], .6, 0, 1), { k: .02, cell: c * .75 })] }; },
  tangWarm: () => { try { TANG.warm(); } catch (e) { console.warn('Nine Tolls: not warmed', e); } return { rig: { hip: 0 }, layers: [] }; }, // last of the pieces that the menu prepares
});

/* ---------- what they are made of ---------- */
Object.assign(TANG, {
  IGN: 'fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))',
  /* soft edges for solid things: how much of a pixel is covered goes to the edge smoothing, so nothing has to be sorted */
  cover: (a) => LOW ? `if(${a}<=${TANG.IGN})discard;gl_FragColor.a=1.;` : `{float ca=${a};if(ca<.995){ca+=(${TANG.IGN}-.5)*.25;if(ca<.06)discard;}gl_FragColor.a=min(ca,1.);}`,
  ROT: 'mat3 tgR(vec3 a,float t){float s=sin(t),c=cos(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}',
  /* a piece of the broken bell: thrown out, hanging, then falling. uB = seconds since the break */
  FLY: `attribute vec4 sc;uniform float uB;mat3 tgM;vec3 tgO;void tgFly(){vec3 r=fract(sin(vec3(sc.w*12.99+1.,sc.w*78.23+2.,sc.w*37.7+3.))*43758.5);float q=length(sc.xz),an=q<1.6?r.x*6.283:atan(sc.x,sc.z),e=1.-exp(-uB*7.),up=.3+3.4*r.y*r.y+sc.y*.12,tf=.40+.22*r.z;vec3 di=vec3(sin(an),0.,cos(an));
    float tl=tf+sqrt(max(0.,(sc.y+up-.25)/15.)),T=min(uB,tl);tgO=di*(e*(2.2+3.6*r.x+(q<1.6?3.4:0.))+T*.5)+vec3(0.,e*up-15.*pow(max(0.,T-tf),2.)-max(0.,uB-tl-.35)*.35,0.);tgM=tgR(normalize(r-.5+vec3(.02)),(e*(.35+1.3*r.y)+T*.45+max(0.,T-tf)*(2.5+4.*r.x))*(r.z>.5?1.:-1.)*step(1e-4,uB));}`,
  bronze(U, fly) {
    const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .5, side: fly ? THREE.DoubleSide : THREE.FrontSide }); m.alphaToCoverage = !LOW; m.shadowSide = THREE.DoubleSide; const L = this.len.toFixed(3);
    m.onBeforeCompile = (s) => { LIT(s); Object.assign(s.uniforms, U, { nzT: NZ, tR: { value: this.relief() }, uSunC: SH.sunC });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 ax;varying vec4 vA;varying vec3 vB,vW,vT;varying vec2 vU;uniform vec4 uK;uniform vec2 uWob;${fly ? this.ROT + this.FLY : ''}`)
        .replace('#include <beginnormal_vertex>', `${fly ? 'tgFly();vec3 objectNormal=tgM*normal;vT=normalMatrix*(tgM*vec3(normal.z,0.,-normal.x));' : 'vec3 objectNormal=normal;vT=normalMatrix*vec3(normal.z,0.,-normal.x);'}`)
        .replace('#include <begin_vertex>', `vA=ax;vB=position;vU=uv;vec3 transformed=${fly ? 'sc.xyz+tgO+tgM*(position-sc.xyz);transformed.y=max(transformed.y,.02+.1*fract(position.x*7.))' : 'position'};${fly ? '' : 'transformed.xz*=1.+uWob.x*cos(2.*(atan(position.x,position.z)-uWob.y))*(1.-position.y*.07);'}vW=(modelMatrix*vec4(transformed,1.)).xyz;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vA;varying vec3 vB,vW,vT;varying vec2 vU;uniform sampler2D nzT,tR;uniform vec4 uK,uC;uniform vec3 uSunC;uniform float uDis,uHot;vec4 tgT;vec3 tgE;float tgN,tgMk,tgOn,tgG,tgH,tgA;float nz(vec2 p){return texture2D(nzT,p).r;}
        float tgBand(float s){return s>6.98?0.:s>5.5?1.:s>2.53?2.+clamp(floor((5.345-s)/.53),0.,4.):7.;}`)
        .replace('#include <color_fragment>', `
        float pic=step(.5,vA.z)*step(vA.z,1.5),inn=step(1.5,vA.z)*step(vA.z,2.5),cut=step(2.5,vA.z),tn=vU.x*.5,s=vA.z>.5?vU.y*${L}:vB.y*1.08;tgT=texture2D(tR,vU);vec4 lo=texture2D(tR,vU,${LOW ? '2.' : '3.'});
        float h=mix(.62,tgT.b,pic),n1=nz(vec2(tn*3.,s*.11)),n2=nz(vec2(tn*13.,s*.6+.3)),n3=nz(vec2(tn*41.,s*.07)),n4=nz(vec2(tn*67.,s*2.9)),mk=mix(vA.y,tgT.a,pic);
        float green=smoothstep(.40,.60,n1*.6+n3*.32+n2*.2+(n4-.47)*.30+.04-(h-.36)*.55-(1.-pic)*.10)*(1.-inn*.7)*(1.-cut);
        vec3 br=mix(vec3(.075,.043,.022),vec3(.56,.325,.135),smoothstep(.34,.86,h*.9+(n2-.47)*.9)),ve=mix(vec3(.052,.165,.128),vec3(.25,.44,.35),smoothstep(.40,.66,n2*.45+n3*.35+n4*.32-(h-.36)*.3));
        float leaf=mk*smoothstep(.30,.50,n2)*(1.-inn)*(1.-cut);diffuseColor.rgb=mix(br,ve,green);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.64,.24),leaf*.85);diffuseColor.rgb*=mix(1.,clamp(1.-(lo.b-h)*2.2,.3,1.),pic)*vA.w;
        if(inn>.5)diffuseColor.rgb=mix(vec3(.10,.056,.028),vec3(.055,.10,.08),smoothstep(.45,.6,n1));if(cut>.5)diffuseColor.rgb=vec3(.72,.38,.15)*(.7+.6*n2);
        tgG=mix(.92,.12,green*(1.-leaf))*(1.-inn*.4);tgH=clamp(mix(.34,.86,green*(1.-leaf))+(n2-.47)*.35+inn*.2,.16,1.);
        float bd=vA.x>=0.?vA.x:tgBand(s),da=abs(fract(tn-uK.z+.5)-.5)*2.,fr=uK.y*5.5-da,now=smoothstep(0.,.22,fr),is=step(abs(bd-uK.x),.5),on=max(step(bd,uK.x-.5),is*now),hot=is*now*exp(-max(0.,fr)*1.15);
        float gl=(on*(.42+.055*uK.x+.22*exp(-uK.y*7.))+hot*1.5)*uK.w;mk*=(1.-cut);tgN=mk*on;
        tgE=mix(vec3(1.,.22,.03),mix(vec3(1.,.60,.19),vec3(1.,.80,.46),clamp(gl-.7,0.,1.)),smoothstep(.2,.9,mk))*mk*gl*(1.-inn)*mix(.95,1.75,pic)+vec3(1.,.36,.07)*lo.a*gl*(pic*.30+inn*.42)+vec3(1.,.46,.14)*inn*uK.w*(.03+.012*uK.x)*exp(-s*.35);
        if(cut>.5)tgE=vec3(1.,.42,.10)*uHot*(.5+1.4*n2);
        tgA=1.;if(uC.w>0.&&inn<.5&&cut<.5){vec3 V=normalize(vW-cameraPosition);float t=V.y<-.01?max(0.,(2.1-vW.y)/V.y):99.;float see=max(max(smoothstep(6.4,4.2,length(vW.xz+V.xz*t-uC.xz)),smoothstep(3.,2.,vW.y)),smoothstep(11.,8.,length(cameraPosition.xz-uC.xz)))*uC.w;float fre=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);tgA=1.-see*(1.-clamp(.05+max(mk*on*.95,max(fre*1.15,pic*smoothstep(.5,.62,h)*.42)),0.,1.));}
        ${fly ? 'if(uDis>0.){float d=n2*.7+n1*.3-.18;if(d<uDis*.62)discard;tgE+=vec3(1.,.6,.2)*smoothstep(.05,0.,d-uDis*.62)*2.2;}' : ''}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tgH;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=tgG;')
        .replace('#include <normal_fragment_maps>', 'if(pic>.5){vec3 q=tgT.xyz*2.-1.,T=normalize(vT),b=cross(normal,T);normal=normalize(T*q.x+b*q.y+normal*max(.25,sqrt(max(0.,1.-dot(q.xy,q.xy)))));}')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=tgE;')
        .replace('#include <opaque_fragment>', `{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=uSunC*(diffuseColor.rgb*.6+.05)*pow(1.-nv,3.5)*.8;}\n#include <opaque_fragment>\n${this.cover('tgA')}`); };
    m.customProgramCacheKey = () => 'tgBell' + (fly ? 'f' : ''); return m;
  },
  /* lines of the palm and the wheel of the law: x across, y towards the fingers. Returns [wheel, creases] */
  LINES: `float tgArc(vec2 p,vec2 c,float r,vec2 ax,float ca){vec2 q=p-c;float d=abs(length(q)-r);return smoothstep(.034,.012,d)*smoothstep(ca-.06,ca+.06,dot(normalize(q),normalize(ax)));}
    vec2 tgPalm(vec2 p){vec2 q=p-vec2(-.02,.0);float r=length(q),a=atan(q.x,q.y),w=smoothstep(.034,.014,abs(r-.50))+smoothstep(.024,.008,abs(r-.415))+smoothstep(.026,.008,abs(r-.155))+smoothstep(.075,.05,r);float k=a*8./6.2831853,sp=abs(fract(k+.5)-.5)/8.*6.2831853*r;w+=smoothstep(.030,.012,sp-.022*smoothstep(.06,0.,abs(r-.29)))*step(.155,r)*step(r,.42);float pe=abs(fract(k)-.5)*2.;w+=smoothstep(.022,.006,abs(r-.60-.075*sqrt(max(0.,1.-pe*pe))))*step(.5,r);
    float c=tgArc(p,vec2(.86,-.52),.80,vec2(-1.,.25),.35)+tgArc(p,vec2(.30,-.95),1.36,vec2(-.32,1.),.86)*.8+tgArc(p,vec2(.05,1.52),1.05,vec2(-.35,-1.),.80);return vec2(min(w,1.),min(c,1.));}`,
  /* gold leaf over red lacquer: squares of leaf, each with its own tone, lifted and worn through at the seams */
  gilt(U, man) {
    const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .3, side: THREE.FrontSide }); m.alphaToCoverage = !LOW;
    m.onBeforeCompile = (s) => { LIT(s); Object.assign(s.uniforms, U, { nzT: NZ, uSunC: SH.sunC });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mre,color;varying vec3 vM,vB,vL,vK,vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=mre;vK=color;vB=position;vL=normal;vW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM,vB,vL,vK,vW;uniform sampler2D nzT;uniform float uA,uDis,uWh,uSoft,uSee;uniform vec3 uSunC;float tgG,tgH,tgA;vec3 tgE;float nz(vec2 p){return texture2D(nzT,p).r;}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}${this.LINES}`)
        .replace('#include <color_fragment>', `
        vec3 nl=normalize(vL),an=abs(nl);vec2 q=an.z>.55?vB.xy:(an.x>an.y?vB.zy:vB.xz),g=mat2(.94,.34,-.34,.94)*q*3.4,ce=floor(g),f=fract(g);${man ? 'q*=2.3;g=mat2(.94,.34,-.34,.94)*q*3.4;ce=floor(g);f=fract(g);' : ''}float id=h2(ce+17.),n1=nz(q*.55+.2),n2=nz(q*2.6),ed=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
        float ao=${man ? 'clamp(.35+.8*max(vK.r,max(vK.g,vK.b)),0.,1.)' : 'vM.z>.5?1.:clamp(vK.r*1.08,0.,1.)'},bare=smoothstep(.07,.0,ed+(n2-.47)*.16)*smoothstep(.46,.62,n1+id*.22)*.85+smoothstep(.60,.70,n1*.7+n2*.4+(1.-ao)*.25);bare=clamp(bare,0.,1.);
        vec3 gold=mix(vec3(.90,.44,.10),vec3(1.,.73,.33),clamp(id*.65+n2*.55-.05,0.,1.));vec2 pl=${man ? 'vec2(0.)' : 'nl.z>.15?tgPalm(vB.xy)*smoothstep(.15,.5,nl.z):vec2(0.)'};tgE=vec3(0.);
        if(${man ? 'false' : 'vM.z>.5'}){diffuseColor.rgb=vK*(.8+.4*n2);tgG=vM.x;tgH=vM.y;}else{gold=mix(gold,vec3(.26,.040,.022),bare*.8);gold*=mix(.22,1.,ao*ao);gold=mix(gold,vec3(.13,.035,.015),pl.y*.75);diffuseColor.rgb=mix(gold,vec3(1.,.78,.42),pl.x*.8);tgG=1.-bare*.75;tgH=clamp(.24+.2*id+(n2-.4)*.4+bare*.35,.14,1.);tgE=vec3(1.,.66,.26)*pl.x*uWh+vec3(1.,.36,.08)*pl.y*uWh*.22;}
        tgA=uA;if(uDis>0.){float d=nz(q*.8+.4)*.55+n2*.25+${man ? '0.' : '(vB.y+2.)*-.03'}+id*.16;d=d-uDis*.95;if(d<0.)discard;tgE+=vec3(1.,.62,.22)*smoothstep(.06,0.,d)*2.4;}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tgH;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=tgG;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=tgE;')
        .replace('#include <opaque_fragment>', `{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),fr=pow(1.-nv,2.6);outgoingLight+=(uSunC*.5+vec3(.5,.36,.2))*(diffuseColor.rgb*.8+.04)*fr*.9+vec3(1.,.55,.18)*(fr*.9+.05)*uSoft*${man ? '1.' : '(vM.z>.5?.25:1.)'};tgA*=1.-uSee*(1.-clamp(.22+fr*1.3+pl.x*.6,0.,1.));}\n#include <opaque_fragment>\n${this.cover('tgA')}`); };
    m.customProgramCacheKey = () => 'tgHand' + (man ? 1 : 0); return m;
  },

  /* ---- light and air: small shaders of their own ---- */
  fx(frag, U, o = {}) { return new THREE.ShaderMaterial({ vertexShader: o.vs || EV, fragmentShader: `varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uT,p,a;${NOISE_GLSL}${o.pre || ''}void main(){vec3 c=vec3(0.);float al=0.,gl=0.;${frag}
      al=clamp(al,0.,1.)*a*smoothstep(.6,3.4,vV.z);gl*=a*smoothstep(.6,3.4,vV.z);if(al+gl<.004)discard;gl_FragColor=vec4(c*max(al,gl),al);}`, uniforms: Object.assign({ nzT: NZ, uT: FXT, p: { value: 0 }, a: { value: 1 } }, U), transparent: true, depthWrite: false, depthTest: o.depth !== false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); }, // al covers what is behind, gl only adds light
  /* the picture so far, copied once a frame, for air that bends what stands behind it */
  copy() {
    const T = Post.main; if (LOW || !gl.capabilities.isWebGL2 || gl.getRenderTarget() !== T) return null; let R = this.rt; const fr = gl.info.render.frame; if (this.copied === fr && R) return R.texture; this.copied = fr; if (!R || R.width !== T.width || R.height !== T.height) { R?.dispose(); R = this.rt = new THREE.WebGLRenderTarget(T.width, T.height, { type: THREE.HalfFloatType, depthBuffer: false }); }
    const g = gl.getContext(), q = gl.properties; gl.setRenderTarget(R); const t = q.get(T), a = t.__webglMultisampledFramebuffer || t.__webglFramebuffer, b = q.get(R).__webglFramebuffer; g.bindFramebuffer(g.READ_FRAMEBUFFER, a); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, b); g.blitFramebuffer(0, 0, T.width, T.height, 0, 0, T.width, T.height, g.COLOR_BUFFER_BIT, g.NEAREST); gl.setRenderTarget(T); return R.texture;
  },
  /* one ring of sound: a wall of bent air running outwards */
  sound(F, x, z, y, r1, hh, d, k, delay = 0) {
    const g = geo('tgRing', () => new THREE.CylinderGeometry(1, 1, 2, 72, 1, true)), m = this.fx(`float v=abs(vUv.y*2.-1.),e=pow(max(0.,1.-v*v),1.5),w=vUv.y*2.-1.;float wv=sin(w*9.-p*16.)*e;float n=fbm(vec2(vUv.x*32.,vUv.y*2.+p*2.));float fade=(1.-p)*(1.-p)*smoothstep(0.,.06,p);float cr=pow(max(0.,1.-abs(w+.05+(n-.47)*.25)*2.6),3.),fc=smoothstep(.0,.5,abs(dot(normalize(vN),normalize(vV))));
      ${LOW ? '' : 'vec2 sv=(gl_FragCoord.xy+normalize(vN).xy*wv*fc*k*fade*rs.y*.034+vec2(0.,cr*fc*fade*rs.y*.014*k))/rs;c=texture2D(tS,clamp(sv,.002,.998)).rgb;al=e*smoothstep(0.,.25,fade)*smoothstep(0.,.12,fc)*.999;'}
      vec3 li=mix(vec3(1.,.42,.10),vec3(1.,.78,.44),cr)*(cr*.75+.10*max(0.,wv))*(.45+1.1*smoothstep(.3,.65,n))*fade*k*.8;${LOW ? 'c=li;gl=1.;' : 'c+=li;'}`, { tS: { value: null }, rs: { value: new THREE.Vector2(1, 1) }, k: { value: k } }, { pre: 'uniform sampler2D tS;uniform vec2 rs;uniform float k;' });
    const o = F.mesh(g, m, x, y, z); o.renderOrder = 7; if (!LOW) o.onBeforeRender = () => { const t = this.copy(); m.uniforms.tS.value = t || BLANK; if (t) m.uniforms.rs.value.set(this.rt.width, this.rt.height); };
    F.run(o, d, p => { const e = 1 - Math.pow(1 - p, 1.9), r = lerp(4.6, r1, e); m.uniforms.p.value = p; o.scale.set(r, hh * (.55 + .8 * e), r); o.position.y = lerp(y, Math.min(y, 1.6), e); }, delay); return o;
  },
  /* a wall of dust rolling outwards */
  dust(F, x, z, r0, r1, h, d, o = {}) {
    const g = geo('tgDust', () => { const P = new THREE.PlaneGeometry(1, 1, LOW ? 48 : 80, 8); return P; }), K = world.K, C = new THREE.Color(o.c || (K.ground && K.ground.wearTint) || '#a8957a'), s = SH.sunC.value, li = C.clone().multiply(new THREE.Color(s.r, s.g, s.b)).multiplyScalar(.85), da = C.clone().multiply(new THREE.Color(K.hemi[0])).multiplyScalar(.28 + K.hemi[2] * .25);
    const m = this.fx(`float n=fbm(vec2(vUv.x*24.+sd,vUv.y*2.6-p*2.4)),m=fbm(vec2(vUv.x*72.,vUv.y*7.-p*4.+sd));float d=n*.8+m*.45;al=smoothstep(.0,.30,d-.18-vUv.y*.62-p*.34)*smoothstep(0.,.08,p)*.92*smoothstep(1.,.6,p);float l=clamp(dot(normalize(vP),sn)*.5+.5,0.,1.);c=mix(da,li,l*(.35+.9*smoothstep(.35,.75,d))*(.55+.6*vUv.y));`, { li: { value: li }, da: { value: da }, sd: { value: Math.random() * 9 }, R: { value: r0 }, H: { value: h }, sn: SH.sunD }, { pre: 'uniform vec3 li,da,sn;uniform float sd;',
      vs: `varying vec2 vUv;varying vec3 vN,vV,vP;uniform float R,H,sd;uniform sampler2D nzT;void main(){vUv=uv;float a=uv.x*6.2831853,b=texture2D(nzT,vec2(uv.x*4.+sd,R*.04)).r,v=uv.y,r=R*(1.+(b-.47)*.22)+sin(v*2.8)*H*.55-v*v*H*.45;vec3 q=vec3(sin(a)*r,v*H*(.6+b*.9),cos(a)*r);vP=vec3(sin(a),v*1.2,cos(a));vN=vP;vec4 m=modelViewMatrix*vec4(q,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}` });
    const q = F.mesh(g, m, x, 0, z); q.frustumCulled = false; q.renderOrder = 5; F.run(q, d, p => { const e = 1 - Math.pow(1 - p, 2.6); m.uniforms.p.value = p; m.uniforms.R.value = lerp(r0, r1, e); m.uniforms.H.value = h * (.35 + .65 * Math.sin(Math.min(1, p * 1.9) * Math.PI / 2)); }, o.delay || 0); return q;
  },
  /* stones on the ground that jump with every blow */
  stones(F, x, z, d) {
    const n = LOW ? 60 : 150, g = new THREE.InstancedBufferGeometry(), b = geo('tgStone', () => new THREE.IcosahedronGeometry(1, 0)); g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); const A = new Float32Array(n * 4), B = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = 5.6 + Math.pow(Math.random(), 1.3) * 7.5; A.set([Math.sin(a) * r, Math.cos(a) * r, .03 + Math.random() ** 3 * .13, r], i * 4); B.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); } g.setAttribute('i1', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('i2', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(V3(), 14);
    const U = { uJ: { value: [0, 1, 2].map(() => new THREE.Vector2(9, 0)) }, uZ: { value: 1 } }, m = new THREE.MeshStandardMaterial({ color: (world.K.ground && world.K.ground.roadTint) || '#8b7d66', roughness: .95, flatShading: true });
    m.onBeforeCompile = (s) => { LIT(s); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 i1,i2;uniform vec2 uJ[3];uniform float uZ;${this.ROT}`).replace('#include <begin_vertex>', 'float hy=0.,sp=0.;for(int i=0;i<3;i++){float t=uJ[i].x-i1.w/34.,v=uJ[i].y*(.35+.65*i2.x);if(t>0.){float y=v*t-11.*t*t;hy=max(hy,y);sp+=min(t,v/11.)*(4.+8.*i2.y);}}vec3 transformed=tgR(normalize(i2.xyz-.5+vec3(.01)),i2.w*6.+sp)*(position*i1.z*vec3(1.,.75,1.)*uZ)+vec3(i1.x,hy+i1.z*.5*uZ,i1.y);'); }; m.customProgramCacheKey = () => 'tgStone';
    const o = F.mesh(g, m, x, 0, z), J = []; o.renderOrder = 0; F.run(o, d, (p, _, dt) => { for (const j of J) j.x += dt || 0; U.uJ.value.forEach((v, i) => { const j = J[J.length - 1 - i]; j ? v.copy(j) : v.set(9, 0); }); U.uZ.value = Math.min(1, p * 30) * clamp((1 - p) * 6, 0, 1); if (p >= 1) { g.dispose(); m.dispose(); } }); return (v) => { J.push(new THREE.Vector2(0, v)); if (J.length > 3) J.shift(); };
  },
  /* edges of the picture darken and cool while the bell stands, so its light is the brightest thing there */
  dusk(F, x, z, d, k) {
    const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform vec2 q;uniform float a,as;void main(){float r=length((u-q)*vec2(as,1.)*vec2(.72,.85));gl_FragColor=vec4(mix(vec3(1.),vec3(.30,.38,.54),a*(.16+.84*smoothstep(.40,1.6,r))),1.);}', uniforms: { q: { value: new THREE.Vector2() }, a: { value: 0 }, as: { value: 1.7 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    const o = F.mesh(geo('tgFull', () => new THREE.PlaneGeometry(2, 2)), m), v = V3(); o.frustumCulled = false; o.renderOrder = 1; F.run(o, d, p => { const t = p * d; m.uniforms.a.value = k * smooth(t / .5) * (1 - smooth((t - d + .7) / .7)); v.set(x, 3.4, z).project(cam); m.uniforms.q.value.set(clamp(v.x, -1, 1), clamp(v.y, -1, 1)); m.uniforms.as.value = cam.aspect; }); return o;
  },
  /* the ground under the bell: its shadow while it falls, sand that dances into patterns with each toll, light spilling from the sutra */
  floor(F, x, z, d) {
    const R = 10, m = this.fx(`vec2 q=(vUv*2.-1.)*${R}.;float r=length(q),an=atan(q.x,q.y);
      float s0=smoothstep(8.,2.,r)*smoothstep(0.,.36,t0)*step(t0,.42)*.72;float on=step(.42,t0),lip=smoothstep(1.3,0.,abs(r-5.35))*.55*on*st;
      vec2 LT=tgLotus(q+(vec2(h2(floor(q*31.)),h2(floor(q*31.)+7.))-.5)*.05,kk,kt)*step(0.,kk);float gr=h2(floor(q*31.)),sand=LT.x*(.25+.75*step(.3,gr))*on;float hot=exp(-kt*7.)*step(0.,kk);
      vec3 cs=mix(vec3(.40,.20,.06),vec3(1.,.62,.22),gr)*(.55+.05*kk+LT.y*hot*2.2);
      float rim=smoothstep(.10,.0,abs(r-6.))*on*.9;vec3 cr=vec3(1.,.72,.34)*(.5+hot*.9);float sp=smoothstep(7.4,2.5,r)*(.03+.016*kk+hot*.10)*step(0.,kk);
      al=max(max(s0,lip),max(sand*.88,rim*.6))*st;c=mix(vec3(.012,.010,.012),cs,clamp(sand/max(al,.01),0.,1.));c=mix(c,cr,rim/max(rim+sand+lip,.01));c=(c*al+vec3(1.,.52,.18)*sp*st)/max(al,1e-3);gl=0.;if(al<.004){gl=1.;c=vec3(1.,.52,.18)*sp*st;}`, { t0: { value: 0 }, kk: { value: -1 }, kt: { value: 9 }, st: { value: 1 } }, { pre: `uniform float t0,kk,kt,st;
      vec2 tgLotus(vec2 q,float k,float kt){float r=length(q),a=atan(q.x,q.y),L=0.,H=0.;for(int i=0;i<8;i++){float j=float(i);if(j>k+.1)break;float n=8.+4.*floor(j*.5),b=.55+j*.62,f=abs(fract(a*n/6.2831853+.5*mod(j,2.))-.5)*2.,pr=b+.78*(1.-pow(f,2.2)),sl=1.+1.1*f*n*.12;float nw=step(k-.1,j),w=mix(.055,.16*exp(-kt*9.)+.055,nw);float l=smoothstep(w,w*.3,abs(r-pr)/sl)+.55*smoothstep(w*.7,.01,abs(r-b));l*=mix(1.,smoothstep(0.,.14,kt),nw);L=max(L,l);H=max(H,l*nw);}return vec2(min(L,1.),H);}` });
    const o = F.mesh(flat(), m, x, .055, z, R); o.renderOrder = 2; F.run(o, d, () => { }); return m.uniforms;
  },
});

Object.assign(TANG, {
  /* the hand as a flat map of distances, for the print it leaves */
  printTex() {
    if (this.pt) return this.pt; piece('tangHand'); const f = this.hd.f, W = 72, N = 98, D = new Uint8Array(W * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < W; i++) { const x = -1.6 + (i + .5) / W * 3.6, y = -2.1 + (j + .5) / N * 4.9, v = clamp(Math.min(f(x, y, .06), f(x, y, .24)) * .8 + .5, 0, 1) * 255; D.set([v, v, v, 255], (i + j * W) * 4); }
    const t = this.pt = new THREE.DataTexture(D, W, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  },
  /* pressed earth with a burning edge; the lines of the palm cool last */
  print(F, H, d) {
    const m = this.fx(`vec2 q=vec2(-1.6,-2.1)+vUv*vec2(3.6,4.9);float n=fbm(q*7.),s=(texture2D(tD,vUv).r-.5)/.8+(n-.47)*.05,s2=(texture2D(tD,vUv+sl).r-.5)/.8;float in_=smoothstep(.015,-.03,s),age=p;vec2 L=tgPalm(q)*in_;
      float cool=smoothstep(1.,.12,age),rim=exp(-abs(s+.01)*(9.+14.*age)),em=smoothstep(.42,.72,n+.2*(1.-age))*in_;float lines=max(L.x,L.y*.7);
      vec3 hot=mix(vec3(1.,.16,.02),vec3(1.,.66,.26),clamp(cool*1.15-.25+rim*.3,0.,1.));float heap=smoothstep(.17,.05,s)*smoothstep(-.01,.05,s),lit=clamp((s2-s)*9.+.5,0.,1.);
      float g=(rim*1.25*cool+lines*1.35*smoothstep(1.,.35,age)+em*.35*pow(cool,2.))*smoothstep(1.,.8,age);float sh=in_*.78+heap*.55;al=clamp(max(sh*smoothstep(1.,.72,age),g*.8),0.,1.);
      vec3 earth=mix(vec3(.030,.020,.014),vec3(.16,.115,.075)*(.35+lit),heap*(1.-in_));c=mix(earth,hot*(1.1+g*.5),clamp(g,0.,1.));`, { tD: { value: this.printTex() }, sl: { value: new THREE.Vector2() } }, { pre: 'uniform sampler2D tD;uniform vec2 sl;' + this.LINES });
    const g = geo('tgPrint', () => { const q = new THREE.PlaneGeometry(3.6, 4.9); q.translate(.2, .35, 0); return q; }), o = F.mesh(g, m, 0, 0, 0); o.position.copy(H.G.position); o.position.y = .07; o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(H.X, H.f0, V3(0, -1, 0))); o.scale.setScalar(H.k); o.renderOrder = 3;
    const S = SH.sunD.value; m.uniforms.sl.value.set(S.dot(H.X) * .035, S.dot(H.f0) * .026); F.run(o, d, p => { m.uniforms.p.value = p; }); return o;
  },
  /* a golden shadow of the monk, more than twice his size, that strikes the bell and comes apart into leaf */
  monk(F, rig, k, x, z, th) {
    const L = (this.monks ||= {})[rig.id] ||= []; let g = L.find(q => !q.busy); if (!g) { if (L.length >= (LOW ? 3 : 6)) return; const U = { uA: { value: 1 }, uDis: { value: 0 }, uWh: { value: 0 }, uSoft: { value: .5 }, uSee: { value: 0 } }, m = this.gilt(U, 1); m.transparent = true; const r = new Rig(rig.id, m); m.transparent = false; r.mesh.castShadow = r.mesh.receiveShadow = false; g = { r, U }; L.push(g); }
    g.busy = 1; const { r, U } = g, { ry, ...pose } = MV.fists[k % 3][2][1], S = Math.sin(th), C = Math.cos(th); F.scene.add(r.root); r.root.scale.setScalar(2.35); r.root.rotation.y = th + Math.PI; r.cur.set(packPose(pose, r.idle)); r.ry = r.flip = 0; for (const q of r.dyn) q.init = false; r.apply(.016);
    F.run(null, LOW ? .5 : .8, (p) => { const t = p * (LOW ? .5 : .8), R = 6.3 + 1.7 * Math.exp(-t * 38) + t * .5; r.root.position.set(x + S * R, t * t * .5, z + C * R); U.uA.value = Math.min(1, t * 22 + .25); U.uSoft.value = .35 + 1.3 * Math.exp(-t * 14); U.uSee.value = .30 + .45 * smooth(p * 1.6); U.uDis.value = clamp((p - .38) / .6, 0, 1.05); if (p >= 1) { F.scene.remove(r.root); g.busy = 0; } });
  },
  /* a hand, wrist, beads and sleeve that can be posed. It comes from beyond the target as seen by whoever is watching, so the palm faces the watcher until it falls */
  hand(F, x, z, k) {
    const U = { uA: { value: 1 }, uDis: { value: 0 }, uWh: { value: 1 }, uSoft: { value: .35 }, uSee: { value: 0 } }, mat = this.gilt(U), G = new THREE.Group(), J = new THREE.Group(), h = new THREE.Mesh(piece('tangHand'), mat), arm = new THREE.Mesh(piece('tangArm'), mat);
    const silk = this.fx(`float an=vUv.x*6.2831853,v=vUv.y;vec3 N=normalize(vN),V=normalize(vV);float f=1.-abs(dot(N,V)),fo=.5+.5*sin(an*9.+v*3.-uT*1.5+sin(an*4.)*.8),n=fbm(vec2(vUv.x*24.,v*6.+uT*.5));float top=smoothstep(1.,.30,v+(n-.47)*.5);
      float hem=smoothstep(.075,.06,v),ed=smoothstep(.012,.0,abs(v-.075))+smoothstep(.02,.0,v);float k1=vUv.x*36.,k2=v*60.;float key=smoothstep(.12,.02,abs(length(fract(vec2(k1,k2*.34))-.5)-.32))*hem;
      c=mix(vec3(.50,.10,.03),vec3(1.,.58,.18),clamp(fo*.8+f*.4,0.,1.));c=mix(c,vec3(1.,.84,.52),pow(f,2.5)*.8);c=mix(c,vec3(.36,.03,.03),hem*(1.-key)*.85);c=mix(c,vec3(1.,.80,.40)*1.5,clamp(key+ed,0.,1.));al=(.34+.42*f+.22*fo+hem*.5+ed)*top;gl=pow(f,2.)*.2*top;`, {}, { vs: `varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uT;void main(){vUv=uv;float a=uv.x*6.2831853,v=uv.y,w=a*9.+v*3.-uT*1.5+sin(a*4.)*.8,am=.05+.05*v;float r=1.02+.62*pow(1.-v,5.)+.75*v*v+am*sin(w)+.03*sin(a*17.+uT*2.),dr=am*9.*cos(w);float hg=pow(1.-v,3.)*(.5+.5*cos(a));vec3 q=vec3(sin(a)*r,-1.0-6.6*v+.10*sin(a*3.+uT)*(1.-v)-hg*.25,cos(a)*r*.92+hg*1.15);
      vP=q;float b=a-atan(dr/r);vN=normalize(normalMatrix*vec3(sin(b),.18,cos(b)));vec4 m=modelViewMatrix*vec4(q,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}` });
    const sl = new THREE.Mesh(geo('tgSleeve', () => new THREE.PlaneGeometry(1, 1, LOW ? 54 : 108, 18)), silk); sl.frustumCulled = false; sl.renderOrder = 4; h.castShadow = arm.castShadow = true; J.position.set(0, -1.42, -.04); J.add(arm, sl); G.add(h, J); G.scale.setScalar(k); F.scene.add(G);
    const dx = x - cam.position.x, dz = z - cam.position.z, l = Math.hypot(dx, dz) || 1, vx = dx / l, vz = dz / l, rx = -vz, rz = vx, A = .62, f0 = V3(-vx * Math.cos(A) - rx * Math.sin(A), 0, -vz * Math.cos(A) - rz * Math.sin(A)), Y = V3(0, 1, 0), f = V3(), n = V3(), X = V3(), M4 = new THREE.Matrix4();
    return { G, U, mat, silk, sl, h, arm, k, f0, X, at: (a, s, y) => [x + vx * a + rx * s, y, z + vz * a + rz * s], pose(P, tilt, bend, roll = 0) { f.copy(f0).multiplyScalar(Math.cos(tilt)).addScaledVector(Y, Math.sin(tilt)); n.copy(Y).multiplyScalar(-Math.cos(tilt)).addScaledVector(f0, Math.sin(tilt)); X.crossVectors(f, n); G.quaternion.setFromRotationMatrix(M4.makeBasis(X, f, n)); if (roll) G.rotateY(roll); G.position.set(P[0], P[1], P[2]).addScaledVector(f, -.5 * k); J.rotation.x = bend; } };
  },
  /* clouds wheel over the place, then open */
  sky(F, x, z, d) {
    const g = geo('tgSky', () => { const P = [], I = [], U = []; for (let i = 0; i < 3; i++) { const b = P.length / 3; P.push(-1, i, -1, 1, i, -1, 1, i, 1, -1, i, 1); U.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(b, b + 2, b + 1, b, b + 3, b + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); return q; });
    const fog = F.scene.fog.color, sun = SH.sunC.value, m = this.fx(`vec2 q=vUv*2.-1.;float r=length(q);if(r>1.)discard;float ly=vP.y,sw=(1.2-r)*(1.6+hh*1.4)+ly*.5+uT*.10,s=sin(sw),k=cos(sw);vec2 u=mat2(k,s,-s,k)*q;float d=fbm(u*13.+ly*3.1)*.75+fbm(u*31.+ly*5.)*.35;float ho=.03+.24*hh+ly*.02;float e=r-ho+(d-.5)*.16;
      al=smoothstep(.44,.66,d+.10*(1.-r))*smoothstep(1.,.55,r)*smoothstep(0.,.07,e)*.92;float li=exp(-max(0.,e)*7.)*hh;c=mix(fg*(.30+.55*d),sc*(.35+.9*d),.25+.3*smoothstep(.5,.8,d));c+=vec3(1.,.60,.24)*li*(.5+1.1*d);`, { hh: { value: 0 }, fg: { value: fog }, sc: { value: sun } }, { pre: 'uniform float hh;uniform vec3 fg,sc;' });
    const o = F.mesh(g, m, x, 14.6, z, [30, .9, 30]); o.renderOrder = 3;
    const ray = this.fx(`float f=pow(abs(dot(normalize(vN),normalize(vV))),1.3),n=fbm(vec2(vUv.x*32.+uT*.5,vUv.y*.7)),n3=fbm(vec2(vUv.x*88.-uT*.4,vUv.y*.5+3.));gl=(.10+.95*smoothstep(.40,.72,n*.7+n3*.4))*f*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.82,vUv.y);c=vec3(1.,.66,.30);`, {}), q = F.mesh(tubeG(1, 1.15, 1), ray, x, .1, z, [6.4, 15.5, 6.4]); q.renderOrder = 4;
    F.run(o, d, p => { const t = p * d; m.uniforms.a.value = smooth(t / .5) * (1 - smooth((t - d + .7) / .7)); m.uniforms.hh.value = smooth((t - .35) / .5); }); F.run(q, d, p => { const t = p * d; ray.uniforms.a.value = .24 * smooth((t - .4) / .4) * (1 - smooth((t - d + 1) / .8)); });
  },
  /* while the menu is open: cast the bell, draw the pictures and compile the shaders, so the first cast does not stutter. One of each stays, or Three would throw the programs away after every cast */
  warm() {
    if (this.kept) return; const { whole, broken } = this.bell(), F = { q: 1, L: [], scene: new THREE.Group(), mesh: FX.prototype.mesh, run(o) { this.L.push(o); } }, U = { uK: { value: new THREE.Vector4() }, uC: { value: new THREE.Vector4() }, uWob: { value: new THREE.Vector2() }, uDis: { value: 0 }, uHot: { value: 0 }, uB: { value: 0 } }; this.printTex();
    F.scene.add(new THREE.Mesh(whole, this.bronze(U)), new THREE.Mesh(broken, this.bronze(U, 1))); const H = this.hand(F, 0, 0, 1); H.pose([0, 0, 0], 0, 0); this.print(F, H, 1); this.floor(F, 0, 0, 1); this.stones(F, 0, 0, 1); this.dust(F, 0, 0, 1, 2, 1, 1); this.sound(F, 0, 0, 1, 2, 1, 1, 1); this.sky(F, 0, 0, 1); this.dusk(F, 0, 0, 1, 1); this.kept = F.scene;
    const T = gl.getRenderTarget(); try { gl.setRenderTarget(Post.main); gl.compile(F.scene, cam, scene); } finally { gl.setRenderTarget(T); }
  },
  fall: .42, crack: 1.965, // seconds after the bell appears: it lands, it breaks
});

/* F = FX, e = the event from sim.js, rig = the caster, x z = origin, d = heading, S K = sin and cos of d,
   c(hex, brightness) = colour, at(ahead, sideways) = a spot in front of the caster */
ULTS.tang = (F, e, rig, { x, z, d, S, K, c, at }) => ({
  /* a hall-sized bell dropped over the wicked, struck nine times */
  greatbell() {
    const nr = +near(x, z), D = 3.9, own = sim && sim.player && e.u === sim.player.id, B = (F.tangB ||= {})[e.u] = { k: -1, kt: 9, ka: 0, sw: 0, sx: 0, sz: 0, wob: 0, hand: null }; if (own) ultT = Math.max(ultT, 2.95); // the view stays drawn back until the shards fall
    const { whole, broken } = TANG.bell(), U = { uK: { value: new THREE.Vector4(-1, 9, 0, 1) }, uC: { value: new THREE.Vector4(x, 0, z, 0) }, uWob: { value: new THREE.Vector2() }, uDis: { value: 0 }, uHot: { value: 0 }, uB: { value: 0 } }, G = new THREE.Group(), m = new THREE.Mesh(whole, TANG.bronze(U)), q = new THREE.Mesh(broken, TANG.bronze(U, 1)); m.castShadow = true; q.visible = false; G.add(m, q); F.scene.add(G);
    const fl = TANG.floor(F, x, z, D), hop = TANG.stones(F, x, z, D); if (nr > .25) TANG.dusk(F, x, z, 2.7, .85 * nr); B.hop = hop; let landed = 0, broke = 0; const turn = d + .4;
    F.run(G, D, (p, _, dt) => {
      const t = p * D, f = clamp(t / TANG.fall, 0, 1), a = t - TANG.fall; dt ||= 0; B.kt += dt; B.sw *= Math.exp(-dt * 6); B.wob *= Math.exp(-dt * 5.5);
      if (t < TANG.crack) { const j = Math.sin(t * 40) * B.sw; G.position.set(x, 25 * (1 - Math.pow(f, 2.1)) - (a > 0 ? .10 * Math.sin(Math.min(1, a * 9) * Math.PI) : 0), z); G.rotation.set(j * B.sz + (1 - f) * .10, turn, -j * B.sx + (1 - f) * .07); const s = a > 0 ? Math.sin(a * 30) * Math.exp(-a * 9) * .035 : -.03 * f; G.scale.set(1 + s * .6, 1 - s, 1 + s * .6); }
      else { G.position.set(x, 0, z); G.rotation.set(0, turn, 0); G.scale.setScalar(1); }
      U.uK.value.set(B.k, B.kt, (B.ka - turn) / TAU, 1 + Math.max(0, t - 1.7) * 1.5); U.uC.value.w = smooth((a - .10) / .30); U.uWob.value.set(B.wob * Math.sin(t * 46), B.ka - turn); m.castShadow = a < .2; // once it can be seen through, the sun reaches those inside
      fl.t0.value = t; fl.kk.value = B.k; fl.kt.value = B.kt; fl.st.value = t < TANG.crack ? 1 : Math.max(0, 1 - (t - TANG.crack) * 5);
      if (t >= TANG.crack) { const b = t - TANG.crack; if (!broke) { broke = 1; m.visible = false; q.visible = true; q.castShadow = false; } U.uB.value = b; U.uHot.value = 2.4 * Math.exp(-b * 1.9); U.uK.value.w = 1.5 * Math.exp(-b * 1.6); U.uDis.value = clamp((b - 1.25) / .6, 0, 1); }
      if (p >= 1) { m.material.dispose(); q.material.dispose(); if (F.tangB[e.u] === B) delete F.tangB[e.u]; }
    });
    for (let i = 0; i < 3; i++) F.wait(.06 + i * .11, () => F.burst({ x, z, y: 14 - i * 3, h: 5, r: 4.4, n: 7, c: ['#d8c8a4', '#9fc4b4'], nor: 1, sh: 'shard', sp: .5, vy: -26, l: .3, s: .26, dr: .4 }));
    F.wait(TANG.fall, () => { Snd.play('crash'); Snd.play('bell'); B.sw = .035; B.sx = S; B.sz = K; B.wob = .03; hop(10); TANG.dust(F, x, z, 5.2, 13.5, 3.4, 1.25); TANG.dust(F, x, z, 5.0, 8.4, 1.6, .9, { delay: .07 }); F.decal('crack', x, z, 9.4, c('#c98a4a', .8), c('#5a2c12', .7), 3.2, { add: false, y: .045 }); F.debris(x, z, 30, 10); F.kick(1.25); TANG.sound(F, x, z, 1.4, 15, 1.5, .55, 1.1); F.flash(x, 2.2, z, '#ffc98a', 46, .5, 20); });
    F.wait(1.02, () => { if (nr > .15) TANG.sky(F, x, z, 2.1); B.hand = heavens(); });
    const heavens = () => { const H = TANG.hand(F, x, z, 3.05), por = cam.aspect < 1, P0 = H.at(14, por ? 7 : 11, 27), P1 = H.at(9.5, por ? 4.5 : 7.8, 11.6), End = H.at(0, 0, 1.02), T = .4; H.s = -1; let hit = 0, leaf = 0; const v = [0, 0, 0];
      F.run(H.G, 2.05, (p, _, dt) => { const t = p * 2.05; dt ||= 0; if (H.s >= 0) H.s += dt; const s = H.s, u = clamp(s / T, 0, 1), q = 1 - Math.pow(1 - clamp(t / .62, 0, 1), 2.2), w = Math.sin(clamp(u / .34, 0, 1) * Math.PI) * .9, g = Math.pow(clamp((u - .2) / .8, 0, 1), 2.7), ls = s - T; for (let i = 0; i < 3; i++) v[i] = lerp(lerp(P0[i], P1[i], q), End[i], g); v[1] += w + Math.sin(g * Math.PI) * 1.4;
        const land = ls > 0, sq = land ? Math.exp(-ls * 9) * Math.sin(Math.min(ls, .35) * 26) : 0; if (land) v[1] = End[1] - sq * .22 + Math.max(0, ls - .42) * 1.6; H.pose(v, lerp(lerp(1.02, .86, q), 0, Math.pow(g, 1.15)), lerp(.05, .92, g), lerp(-.16, 0, g)); H.G.scale.setScalar(H.k); H.G.scale.z *= 1 - sq * .12;
        H.U.uA.value = s < 0 && t > .95 ? 1 - smooth((t - .95) / .3) : smooth(t / .3); H.U.uWh.value = land ? 1.5 + 2.6 * Math.exp(-ls * 5) : 1.1 + 1.3 * q; H.U.uSoft.value = land ? .3 + .9 * Math.exp(-ls * 6) + smooth((ls - .25) / .3) * .8 : .32; H.U.uSee.value = smooth((ls - .24) / .22) * .8; H.U.uDis.value = clamp((ls - .36) / .52, 0, 1); H.silk.uniforms.a.value = H.U.uA.value * (1 - smooth((ls - .3) / .45)) * .92; H.h.castShadow = H.arm.castShadow = ls < .3;
        if (land && !hit) { hit = 1; TANG.print(F, H, 5.2); }
        if (ls > .32 && ls < .9) { leaf += dt * 150 * F.q; for (; leaf > 1; leaf--) { const a = H.f0, l = (Math.random() * 4.4 - 1.7) * H.k, b = (Math.random() - .5) * 2.1 * H.k; F.nor.spawn(H.G.position.x + a.x * l + H.X.x * b, .8 + Math.random() * 1.6, H.G.position.z + a.z * l + H.X.z * b, (Math.random() - .5) * 2, 1.5 + Math.random() * 4, (Math.random() - .5) * 2, 1 + Math.random() * .9, .16 + Math.random() * .2, .10, c(['#ffcf6a', '#fff0c0', '#d8902a'][Math.random() * 3 | 0], 1.5), 1, 2, .5, 1.2, 12); } }
        if (p >= 1) H.mat.dispose(); }); return H; };
  },
  toll() {
    const B = F.tangB && F.tangB[e.u], last = e.k === 8, th = Math.atan2(e.sx - x, e.sz - z), sx = Math.sin(th), sz = Math.cos(th), k = e.k, w = k / 7; if (last) { F.kick(1.35); return; } // the ninth is the hand
    if (rig) TANG.monk(F, rig, k, x, z, th);
    if (B) { B.k = k; B.kt = 0; B.ka = th; B.sx = -sx; B.sz = -sz; B.sw = .016 + .012 * w; B.wob = .013 + .014 * w; B.hop(3.2 + 2.6 * w); }
    const y = [7.7, 6.2, 5.1, 4.55, 4.0, 3.5, 3.0, 1.7][k], hx2 = x + sx * 4.9, hz2 = z + sz * 4.9; TANG.sound(F, x, z, y, 10.5 + k * .8, .8 + .11 * k, .55 + .02 * k, .75 + .6 * w);
    F.burst({ x: hx2, z: hz2, y: 2.9, n: 9, c: ['#ffd890', '#ff9a3a'], k: 2, dir: th, half: 1.2, up: .8, sp: 10, l: .4, s: .2, sh: 'star', g: 12 }); F.dust(hx2 + sx, hz2 + sz, 1.6, 5);
    F.flash(x, 2.4, z, k % 2 ? '#ffb45a' : '#ffd9a0', 12 + 9 * w, .3, 13); F.kick(.24 + .3 * w);
  },
  /* Buddha's palm: falls out of the clouds, presses the print of a hand into the road */
  palm() {
    const T = .4, big = e.great, B = big && F.tangB && F.tangB[e.u]; if (B && B.hand) B.hand.s = 0; else F.decal('tele', x, z, e.r, c('#ffd79a', .9), c('#ffd79a', .8), T);
    if (!(B && B.hand)) { const k = e.r / 2.45, H = TANG.hand(F, x, z, k), P1 = H.at(k * 2.6, k * 2.2, k * 6.4), End = H.at(0, 0, k * .33), L = big ? 1.5 : 1.02, v = [0, 0, 0]; let hit = 0; F.run(H.G, L, p => { const t = p * L, u = clamp(t / T, 0, 1), g = Math.pow(u, 2.6), ls = t - T, sq = ls > 0 ? Math.exp(-ls * 11) * Math.sin(Math.min(ls, .3) * 28) : 0; for (let i = 0; i < 3; i++) v[i] = lerp(P1[i], End[i], g); if (ls > 0) v[1] = End[1] - sq * .1 * k + Math.max(0, ls - .2) * 1.2; H.pose(v, lerp(.8, 0, Math.pow(g, 1.1)), lerp(.1, .85, g), lerp(-.14, 0, g)); H.G.scale.setScalar(k); H.G.scale.z *= 1 - sq * .12;
        H.U.uA.value = smooth(t / .12); H.U.uWh.value = ls > 0 ? 1.2 + 2 * Math.exp(-ls * 6) : 1.2; H.U.uSoft.value = ls > 0 ? .3 + .8 * Math.exp(-ls * 7) + smooth((ls - .08) / .2) * .6 : .3; H.U.uSee.value = smooth((ls - .06) / .16) * .85; H.U.uDis.value = clamp((ls - .16) / .4, 0, 1); H.silk.uniforms.a.value = H.U.uA.value * (1 - smooth((ls - .05) / .3)) * .85; H.h.castShadow = H.arm.castShadow = ls < .15; if (ls > 0 && !hit) { hit = 1; TANG.print(F, H, big ? 5.2 : 2.6); } if (p >= 1) H.mat.dispose(); }); }
    F.wait(T, () => { TANG.dust(F, x, z, e.r * .62, e.r * (big ? 1.9 : 1.5), big ? 3 : 1.3, big ? 1.2 : .7); if (big) { TANG.dust(F, x, z, e.r * .9, e.r * 1.35, 1.3, .9, { delay: .06 }); F.debris(x, z, 34, 12); if (B) B.hop && B.hop(12); F.burst({ x, z, y: 1.4, h: 3, r: 5, n: 30, c: ['#ffd890', '#ff9a3a', '#fff4d8'], k: 2.2, sh: 'shard', sp: 17, up: .8, l: 1, s: .3, g: 12, spin: 12 }); } else F.debris(x, z, 10, 6); TANG.sound(F, x, z, big ? 1.8 : .9, e.r * (big ? 2.3 : 1.7), big ? 1.7 : .8, big ? .7 : .4, big ? 1.5 : .7);
      F.decal('crack', x, z, e.r * 1.3, c('#e0a050', big ? 1.1 : .9), c('#7a3410', .8), big ? 4 : 2, { add: false, y: .045 }); F.flash(x, 3, z, '#ffcf8a', big ? 60 : 16, big ? .6 : .35, big ? 26 : 14); F.kick(big ? 1.45 : .6); Snd.play(big ? 'crash' : 'boom', near(x, z)); });
  },
});
