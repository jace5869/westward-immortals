/* ============================================================
   RED BOY, THE FIRE CHILD — boss of the Flaming Mountains.
   A three-metre demon lord with a porcelain child's face, cracked like
   kiln-fired clay with embers inside, riding a bronze dais carried on
   five burning chariot wheels. One skinned mesh plus one flame mesh.
   ============================================================ */
BOSSES.flame = (() => {
  const DECK = 1.32, HK = 2.3, WR = .645, GEO = {}, TEX = {}, STATS = {};
  const HX = 0, HY = DECK + 2.49, HZ = .012;                       // head bone in the bind pose
  const WHEELS = [36, -36, 108, -108, 180].map(d => d * Math.PI / 180), YAW = [-.5, .5, .35, -.35, 0];
  const hx = (s) => H(s).slice(), v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const sm = (a, b, x) => smooth((x - a) / (b - a));
  const MS = (c, ro = .7, me = 0, em = 0, p) => ({ c, ro, me, em, p: p || [0, 0, 0, 0] });
  const seg2 = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); return [Math.hypot(px - ax - dx * t, py - ay - dy * t), t]; };
  const cr = (P, m = 3) => { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; O.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } O.push(P[P.length - 1]); return O; };
  const lockS = (b, pts, r, m = 3) => { const P = cr(pts, m), n = P.length - 1, f = t => r * (t < .3 ? lerp(.7, 1, smooth(t / .3)) : lerp(1, .05, Math.pow((t - .3) / .7, 1.05))); return P.slice(1).map((p, i) => C(b, P[i], p, f(i / n), f((i + 1) / n), i ? { s: .001 } : undefined)); };

  /* ---------- palette (linear) ---------- */
  const PAL = {
    skinLo: hx('#c79a84'), skinHi: hx('#f0d6c4'), rose: hx('#cf5a48'), lip: hx('#8e1a22'), liner: hx('#3a070c'), paint: hx('#c2180f'), brow: hx('#22060a'),
    hair: hx('#14050a'), hairHi: hx('#5e0f0a'),
    crim: hx('#8a1019'), crimD: hx('#3c060d'), crimH: hx('#b8242a'), ink: hx('#0f0b10'), indigo: hx('#15131f'),
    lacq: hx('#180b0b'), lacqR: hx('#5e0c0e'), gold: hx('#e2a43a'), goldD: hx('#9a6a1c'), bronze: hx('#7d5226'), bronzeD: hx('#2e2016'), iron: hx('#231f1e'),
    jade: hx('#1e9079'), jadeD: hx('#0b4a42'), wood: hx('#1a110d'), woodH: hx('#3a2418'), steel: hx('#c4c9d2'),
    hot: [1, .34, .05], hotY: [1, .72, .22], hotW: [1, .9, .6], ember: [.9, .1, .02],
  };

  /* ---------- one small tiling texture: R gold-thread motifs, G lamellar relief, B kiln cracks, A grain ---------- */
  function patternTex(S) {
    if (TEX[S]) return TEX[S];
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / 256;
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    const rep = (f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { g.save(); g.translate(i * S, j * S); f(); g.restore(); } };
    const curl = (x, y, r, a0, turns, dir, w) => { g.lineWidth = w * k; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = a0 + dir * t * turns * TAU, rr = r * (1 - t * .86) * k; const X = x * k + Math.cos(a) * rr, Y = y * k + Math.sin(a) * rr; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); };
    const lick = (x, y, a, L, w) => { g.save(); g.translate(x * k, y * k); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w * k, -L * .3 * k, -w * .6 * k, -L * .7 * k, w * .3 * k, -L * k); g.bezierCurveTo(-w * 1.3 * k, -L * .6 * k, -w * .4 * k, -L * .25 * k, 0, 0); g.fill(); g.restore(); };
    rep(() => {
      // the five-wheel fire roundel
      g.lineWidth = 5 * k; g.beginPath(); g.arc(128 * k, 128 * k, 58 * k, 0, 7); g.stroke(); g.lineWidth = 2.2 * k; g.beginPath(); g.arc(128 * k, 128 * k, 48 * k, 0, 7); g.stroke();
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; curl(128 + Math.cos(a) * 26, 128 + Math.sin(a) * 26, 17, a + 2.4, 1.15, 1, 4.2); lick(128 + Math.cos(a + .63) * 64, 128 + Math.sin(a + .63) * 64, a + .63 + Math.PI / 2, 26, 9); }
      g.beginPath(); g.arc(128 * k, 128 * k, 8 * k, 0, 7); g.fill();
      // cloud curls in the corners, sparks between
      for (const [x, y, d] of [[0, 0, 1], [256, 0, -1], [0, 256, -1], [256, 256, 1]]) { curl(x, y, 34, .5, 1.3, d, 5); curl(x + d * 30, y + 16, 20, 2.2, 1.2, -d, 4); curl(x - d * 26, y - 20, 18, 4, 1.2, d, 3.6); }
      for (const [x, y] of [[128, 12], [128, 244], [12, 128], [244, 128]]) { lick(x, y + 14, 0, 30, 9); g.beginPath(); g.arc((x - 16) * k, y * k, 3 * k, 0, 7); g.arc((x + 16) * k, y * k, 3 * k, 0, 7); g.fill(); }
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .785; g.beginPath(); g.arc((128 + Math.cos(a) * 82) * k, (128 + Math.sin(a) * 82) * k, 3.4 * k, 0, 7); g.fill(); }
    });
    const R = g.getImageData(0, 0, S, S).data, D = new Uint8Array(S * S * 4);
    // periodic value noise
    const hsh = (x, y, p, s) => { x = ((x % p) + p) % p; y = ((y % p) + p) % p; const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
    const vn = (x, y, p, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, q = y - Y, u = f * f * (3 - 2 * f), v = q * q * (3 - 2 * q); return lerp(lerp(hsh(X, Y, p, s), hsh(X + 1, Y, p, s), u), lerp(hsh(X, Y + 1, p, s), hsh(X + 1, Y + 1, p, s), u), v); };
    // cracks: two scales of cell borders, broken up so that only some stretches are open
    const cells = (n, s) => { const P = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.push((i + .15 + .7 * hsh(i, j, n, s)) / n, (j + .15 + .7 * hsh(i, j, n, s + 5)) / n); return P; };
    const edge = (P, n, u, v) => { const ci = Math.floor(u * n), cj = Math.floor(v * n); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const I = (ci + i + n) % n, J = (cj + j + n) % n, q = (I + J * n) * 2; let dx = Math.abs(P[q] - u), dy = Math.abs(P[q + 1] - v); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const d = Math.hypot(dx, dy) * n; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
    const P1 = cells(5, 1), P2 = cells(11, 2);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const o = (x + y * S) * 4, u = x / S, v = y / S;
      D[o] = R[(x + (S - 1 - y) * S) * 4];
      // lamellar: 8 plates across, 4 rows, every other row shifted; each plate rises to a proud rounded lower lip
      const row = Math.floor(v * 4), fy = v * 4 - row, px = u * 8 + (row & 1) * .5, fx = px - Math.floor(px), ex = Math.min(fx, 1 - fx), rb = Math.max(0, .16 - ex) / .16, low = 1 - Math.sqrt(Math.max(0, 1 - rb * rb)) * 0;
      let h = .25 + .62 * smooth(fy * 1.15); h *= smooth(ex / .09) * .5 + .5; const lip = fy - (1 - .2 * (1 - Math.sqrt(Math.max(0, 1 - rb * rb)))); if (lip > 0) h *= 1 - smooth(lip / .06) * low; h *= 1 - smooth((fy - .93) / .07) * .75;
      const hole = Math.min(Math.hypot((fx - .32) * .5, fy - .2), Math.hypot((fx - .68) * .5, fy - .2)); h -= .28 * (1 - smooth(hole / .045)); h += .1 * (1 - smooth(Math.abs(fx - .5) / .07)) * smooth(fy * 3);
      D[o + 1] = clamp(h, 0, 1) * 255;
      const m1 = smooth((vn(u * 4, v * 4, 4, 9) - .3) / .3), w1 = .035 + .09 * vn(u * 7, v * 7, 7, 3), e1 = edge(P1, 5, u, v), e2 = edge(P2, 11, u, v);
      D[o + 2] = clamp(Math.max((1 - smooth(e1 / w1)) * (.45 + .55 * m1), (1 - smooth(e2 / .06)) * .55 * m1 * smooth((vn(u * 9, v * 9, 9, 4) - .4) / .2)), 0, 1) * 255;
      D[o + 3] = clamp(.5 + (vn(u * 16, v * 48, 16, 5) - .5) * .5 + (vn(u * 64, v * 64, 64, 6) - .5) * .5 + (vn(u * 6, v * 6, 6, 7) - .5) * .4, 0, 1) * 255;
    }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return TEX[S] = t;
  }

  /* ---------- skeleton ---------- */
  function bones() {
    const L = [['plat', null, [0, 0, 0]], ['fig', 'plat', [0, DECK, 0]], ['hips', 'fig', [0, 1.5, 0]], ['spine', 'hips', [0, .2, 0]], ['chest', 'spine', [0, .3, 0]], ['neck', 'chest', [0, .44, 0]], ['head', 'neck', [0, .05, .012], null, HK], ['jaw', 'head', [0, .07, .02]],
      ['hf0', 'head', [0, .3, -.04]], ['hf1', 'hf0', [0, .055, 0]], ['hf2', 'hf1', [0, .055, 0]], ['hf3', 'hf2', [0, .055, 0]],
      ['armUR', 'chest', [-.47, .36, 0], [0, 0, -.45]], ['armLR', 'armUR', [0, -.5, 0]], ['handR', 'armLR', [0, -.46, 0]], ['weapon', 'handR', [.0246, -.1845, 0], [Math.PI / 2, 0, 0]],
      ['armUL', 'chest', [.47, .36, 0], [0, 0, .45]], ['armLL', 'armUL', [0, -.5, 0]], ['handL', 'armLL', [0, -.46, 0]],
      ['cp0', 'chest', [0, .34, -.23]], ['cp1', 'cp0', [0, -.42, 0]], ['cp2', 'cp1', [0, -.42, 0]], ['cp3', 'cp2', [0, -.42, 0]],
      ['tsF', 'hips', [0, .12, .3]], ['tsL', 'hips', [.33, .12, 0], [0, Math.PI / 2, 0], 0, 'YXZ'], ['tsR', 'hips', [-.33, .12, 0], [0, -Math.PI / 2, 0], 0, 'YXZ'],
      ['sa0', 'hips', [.17, .3, .27]], ['sa1', 'sa0', [0, -.3, 0]], ['sa2', 'sa1', [0, -.3, 0]],
      ['footR', 'fig', [-.3, 0, .04]], ['footL', 'fig', [.3, 0, .04]]];
    WHEELS.forEach((a, i) => L.push(['wa' + i, 'plat', [Math.sin(a) * .78, .82, Math.cos(a) * .78], [0, a, 0], 0, 'YXZ'], ['wk' + i, 'wa' + i, [0, WR - .82, .94]], ['ww' + i, 'wk' + i, [0, 0, 0], [0, YAW[i] - a, 0]]));
    const B = {}, list = [];
    for (const [n, p, pos, rot, sc, ord] of L) { const b = new THREE.Bone(); b.name = n; b.position.set(...pos); if (ord) b.rotation.order = ord; if (rot) b.rotation.set(...rot); if (sc) b.scale.setScalar(sc); b.userData.rest = { p: b.position.clone(), q: b.quaternion.clone() }; B[n] = b; list.push(b); if (p) B[p].add(b); }
    return { B, list };
  }

  /* ---------- geometry builder ---------- */
  function builder(W, idx) {
    const G = { P: [], N: [], C: [], M: [], U: [], T: [], SI: [], SW: [], I: [], W, idx, get n() { return this.P.length / 3; }, st: {}, i0: 0, mark(k) { this.st[k] = (this.st[k] || 0) + (this.I.length - this.i0) / 3; this.i0 = this.I.length; } };
    const a = v3(), b = v3(), c = v3(), nrm = new THREE.Matrix3();
    const put = (x, y, z, nx, ny, nz, s, uv, w) => { G.P.push(x, y, z); G.N.push(nx, ny, nz); G.C.push(s.c[0], s.c[1], s.c[2]); G.M.push(s.me, s.ro, s.em); G.T.push(s.p[0], s.p[1], s.p[2], s.p[3]); G.U.push(uv[0], uv[1]); const e = w.slice().sort((p, q) => q[1] - p[1]).slice(0, 4); let t = 0; for (const q of e) t += q[1]; for (let i = 0; i < 4; i++) { G.SI.push(e[i] ? idx[e[i][0]] : 0); G.SW.push(e[i] ? e[i][1] / t : 0); } };
    /* a sheet or tube: fn(u,v) -> point local to bone bn */
    G.surf = (bn, us, vs, fn, mat, o = {}) => {
      const Us = typeof us === 'number' ? Array.from({ length: us + 1 }, (_, i) => i / us) : us, Vs = typeof vs === 'number' ? Array.from({ length: vs + 1 }, (_, i) => i / vs) : vs, nu = Us.length - 1, nv = Vs.length - 1, M4 = o.world ? null : W[bn], base = G.n, Pt = new Float32Array((nu + 1) * (nv + 1) * 3), Nn = new Float32Array((nu + 1) * (nv + 1) * 3);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(Us[i], Vs[j]); a.set(p[0], p[1], p[2]); if (M4) a.applyMatrix4(M4); Pt.set([a.x, a.y, a.z], (i + j * (nu + 1)) * 3); }
      const at = (i, j, t) => { if (o.wrap) i = (i + nu) % nu; else i = clamp(i, 0, nu); j = clamp(j, 0, nv); const q = (i + j * (nu + 1)) * 3; return t.set(Pt[q], Pt[q + 1], Pt[q + 2]); };
      const bad = []; let sgn = o.flip ? -1 : 1;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { at(i + 1, j, a).sub(at(i - 1, j, b)); at(i, j + 1, b).sub(at(i, j - 1, c)); c.crossVectors(a, b); const q = (i + j * (nu + 1)) * 3; if (c.lengthSq() < 1e-16) { bad.push([i, j]); continue; } c.normalize(); Nn.set([c.x, c.y, c.z], q); }
      for (const [i, j] of bad) { const jj = j === 0 ? 1 : j === nv ? nv - 1 : j + 1; c.set(0, 0, 0); for (let k = 0; k <= nu; k++) { const q = (k + jj * (nu + 1)) * 3; c.x += Nn[q]; c.y += Nn[q + 1]; c.z += Nn[q + 2]; } if (c.lengthSq() < 1e-12) { const q = (i + jj * (nu + 1)) * 3; c.set(Nn[q], Nn[q + 1], Nn[q + 2]); } if (c.lengthSq() < 1e-12) c.set(0, 1, 0); c.normalize(); Nn.set([c.x, c.y, c.z], (i + j * (nu + 1)) * 3); }
      if (o.out) { a.set(...o.out); if (M4) a.applyMatrix4(M4); let s = 0; for (let q = 0; q < Pt.length; q += 3) s += (Pt[q] - a.x) * Nn[q] + (Pt[q + 1] - a.y) * Nn[q + 1] + (Pt[q + 2] - a.z) * Nn[q + 2]; if (s < 0) sgn = -sgn; }
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const q = (i + j * (nu + 1)) * 3, u = Us[i], v = Vs[j], x = Pt[q], y = Pt[q + 1], z = Pt[q + 2], nx = Nn[q] * sgn, ny = Nn[q + 1] * sgn, nz = Nn[q + 2] * sgn;
        const s = typeof mat === 'function' ? mat(u, v, x, y, z, nx, ny, nz) : mat, uv = typeof o.uv === 'function' ? o.uv(u, v, x, y, z) : o.uv ? [u * o.uv[0], v * o.uv[1]] : [u, v];
        put(x, y, z, nx, ny, nz, s, uv, o.w ? o.w(u, v, x, y, z) : [[bn, 1]]);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = base + i + j * (nu + 1), r = q + nu + 1; if (sgn < 0) G.I.push(q, r, q + 1, q + 1, r, r + 1); else G.I.push(q, q + 1, r, q + 1, r + 1, r); }
    };
    /* turned on a lathe around y (or any axis through o.rot); prof is [radius, height] going up the outside */
    G.lathe = (bn, prof, seg, mat, o = {}) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))), cc = o.c || [0, 0, 0], n = prof.length - 1, t = v3(), sc = o.s || 1; G.surf(bn, seg, n, (u, v) => { const p = prof[Math.round(v * n)], an = u * TAU, k = o.mod ? o.mod(an, p[0], p[1]) : null, r = (k ? k[0] : p[0]) * sc, y = (k ? k[1] : p[1]) * sc; t.set(Math.sin(an) * r * (o.sx || 1), y, Math.cos(an) * r * (o.sz || 1)).applyQuaternion(q); return [t.x + cc[0], t.y + cc[1], t.z + cc[2]]; }, mat, Object.assign({ wrap: 1 }, o)); };
    /* a tube swept along a curve; rad(t) -> radius or [across, deep] */
    G.tube = (bn, pts, rad, mat, o = {}) => {
      const P = o.raw ? pts : cr(pts, o.sub || 3), n = P.length - 1, ns = o.ns || 8, F = []; let N0 = v3(...(o.up || [0, 0, 1])); const tg = v3();
      for (let i = 0; i <= n; i++) { const p = P[Math.min(n, i + 1)], q = P[Math.max(0, i - 1)]; tg.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize(); let nv = N0.clone().addScaledVector(tg, -N0.dot(tg)); if (nv.lengthSq() < 1e-6) nv.set(1, 0, 0).addScaledVector(tg, -tg.x); nv.normalize(); F.push([nv, v3().crossVectors(tg, nv)]); N0 = nv; }
      G.surf(bn, ns, n, (u, v) => { const i = Math.round(v * n), an = u * TAU + (o.tw || 0) * v, r = rad(i / n), ra = Array.isArray(r) ? r[0] : r, rb = Array.isArray(r) ? r[1] : r, nv = F[i][0], bv = F[i][1], cs = Math.cos(an) * ra, sn = Math.sin(an) * rb; return [P[i][0] + nv.x * cs + bv.x * sn, P[i][1] + nv.y * cs + bv.y * sn, P[i][2] + nv.z * cs + bv.z * sn]; }, mat, Object.assign({ wrap: 1 }, o));
    };
    /* soft-blended volumes through the sculpting mesher, repainted with full materials and creases */
    G.blob = (layers) => {
      const done = layers.map(L => { const out = new MeshOut(); L.m = { col: [1, 1, 1], metal: 0, rough: .5, emi: 0 }; meshLayer(L, W, idx, out); return out; });
      layers.forEach((L, li) => {
        const out = done[li], base = G.n, n = out.n, sc = L.aoS || 1;
        for (let i = 0; i < n; i++) {
          const x = out.P[i * 3], y = out.P[i * 3 + 1], z = out.P[i * 3 + 2], nx = out.N[i * 3], ny = out.N[i * 3 + 1], nz = out.N[i * 3 + 2], s = L.paint(x, y, z, nx, ny, nz); let o = 0;
          if (!L.noAO) for (const [h0, w] of [[.035, 9], [.1, 3.6]]) { const h = h0 * sc; let d = h; for (const K of layers) { if (K.noAO) continue; const q = K.box, X = x + nx * h, Y = y + ny * h, Z = z + nz * h; if (X < q[0] - d || Y < q[1] - d || Z < q[2] - d || X > q[3] + d || Y > q[4] + d || Z > q[5] + d) continue; const e = K.f(X, Y, Z); if (e < d) d = e; } o += Math.max(0, h - Math.max(d, 0)) * w / sc; }
          const k = clamp(o, 0, 1) * .8, mx = Math.max(s.c[0], s.c[1], s.c[2], .001), cc = s.c.map(v => lerp(v, v * (.14 + .3 * v / mx), k));
          G.P.push(x, y, z); G.N.push(nx, ny, nz); G.C.push(cc[0], cc[1], cc[2]); G.M.push(s.me, s.ro, s.em); G.T.push(s.p[0], s.p[1], s.p[2], s.p[3]); const uv = L.uv ? L.uv(x, y, z, nx, ny, nz) : Math.abs(ny) > .7 ? [x, z] : Math.abs(nx) > Math.abs(nz) ? [z, y] : [x, y]; G.U.push(uv[0], uv[1]);
          for (let q = 0; q < 4; q++) { G.SI.push(out.SI[i * 4 + q]); G.SW.push(out.SW[i * 4 + q]); }
        }
        const cuts = L.cut || [], eps = L.cell * SQ * .8, onCut = (i) => cuts.some(c => Math.abs(c[0] * out.P[i * 3] + c[1] * out.P[i * 3 + 1] + c[2] * out.P[i * 3 + 2] - c[3]) < eps);
        for (let t = 0; t < out.I.length; t += 3) { const a = out.I[t], b = out.I[t + 1], c = out.I[t + 2]; if (cuts.length && onCut(a) && onCut(b) && onCut(c)) continue; G.I.push(a + base, b + base, c + base); }
      });
    };
    return G;
  }

  /* ---------- flame mesh builder: soft tongues that the shader bends and stretches ---------- */
  function flames(W, idx) {
    const F = { P: [], N: [], FL: [], FD: [], FB: [], SI: [], SW: [], I: [], get n() { return this.P.length / 3; } }, a = v3(), d = v3(), l = v3(), m = v3(), p = v3(), q = v3();
    F.tongue = (bn, base, dir, len, rad, o = {}) => {
      const ns = o.ns || 6, nr = o.nr || 7, M4 = W[bn], b0 = F.n, sc = M4.getMaxScaleOnAxis(); d.set(...dir).normalize(); l.set(...(o.lat || (Math.abs(d.y) > .8 ? [1, 0, 0] : [0, 1, 0]))); l.addScaledVector(d, -l.dot(d)).normalize(); m.crossVectors(d, l);
      const fb = a.set(...base).applyMatrix4(M4).clone(), fd = l.clone().transformDirection(M4), ph = o.ph ?? 0, pts = [];
      for (let j = 0; j <= nr; j++) { const t = j / nr, pr = t < .22 ? lerp(.55, 1, smooth(t / .22)) : Math.pow(1 - (t - .22) / .78, 1.15), bend = Math.sin(t * Math.PI) * len * (o.bend ?? .12); for (let i = 0; i < ns; i++) { const an = i / ns * TAU; p.set(...base).addScaledVector(d, t * len).addScaledVector(l, Math.cos(an) * rad * pr + bend).addScaledVector(m, Math.sin(an) * rad * pr * (o.flat ?? .8)); q.copy(p).applyMatrix4(M4); pts.push(q.x, q.y, q.z, t); } }
      for (let j = 0; j <= nr; j++) for (let i = 0; i < ns; i++) { const k = (i + j * ns) * 4, t = pts[k + 3], an = i / ns * TAU; p.copy(l).multiplyScalar(Math.cos(an)).addScaledVector(m, Math.sin(an)).addScaledVector(d, .35).transformDirection(M4); F.P.push(pts[k], pts[k + 1], pts[k + 2]); F.N.push(p.x, p.y, p.z); F.FL.push(t, ph, o.g || 0, (o.wob ?? .1) * len * sc); F.FD.push(fd.x, fd.y, fd.z); F.FB.push(fb.x, fb.y, fb.z); F.SI.push(idx[bn], 0, 0, 0); F.SW.push(1, 0, 0, 0); }
      for (let j = 0; j < nr; j++) for (let i = 0; i < ns; i++) { const A = b0 + i + j * ns, Bq = b0 + (i + 1) % ns + j * ns; F.I.push(A, Bq, A + ns, Bq, Bq + ns, A + ns); }
    };
    return F;
  }

  /* ---------- the sculpture ---------- */
  function make(low) {
    const { B, list } = bones(); B.plat.updateMatrixWorld(true); const W = {}, idx = {}; list.forEach((b, i) => { W[b.name] = b.matrixWorld.clone(); idx[b.name] = i; });
    const G = builder(W, idx), F = flames(W, idx), q = low ? .5 : 1, N = (n, lo = 3) => Math.max(lo, Math.round(n * q)), P = PAL, sq0 = SQ; SQ = 1;
    const rnd = (i, s = 0) => hash3(i * 1.37 + s, s * 2.1 + .3, i * .71 + s);

    /* ===== the dais ===== */
    const deckP = (u, v, x, y, z, nx, ny) => {
      const r = Math.hypot(x, z);
      if (y > 1.318) { if (r < .5) return MS(mix(P.lacqR, P.crimD, r * 1.4), .3, .1, 0, [.55, 0, 0, .25]); if (r < .8) return MS(P.lacq, .28, .2, 0, [1, 0, 0, .2]); return MS(mix(P.lacqR, P.lacq, sm(.8, 1.2, r)), .32, .1, 0, [.25, 0, 0, .3]); }
      if (y > 1.12) return MS(mix(P.bronzeD, P.gold, sm(1.14, 1.27, y) * (ny > -.3 ? 1 : .25)), .36, .9, 0, [0, 0, .25, .5]);
      if (y > .985 && y < 1.1) return MS(P.gold, .32, .95, 0, [0, 0, 0, .4]);
      if (y > .7) return MS(mix(P.bronzeD, P.bronze, .35 + .3 * sm(.74, .98, y)), .5, .85, 0, [.9, 0, .22, .6]);
      return MS(mix(P.ink, P.bronzeD, sm(.5, .7, y)), .6, .7, 0, [0, 0, .35, .6]);
    };
    G.lathe('plat', [[0, .5], [.55, .5], [.92, .56], [.99, .6], [1, .66], [.93, .7], [.9, .74], [.9, .98], [.94, 1], [.96, 1.04], [.94, 1.08], [.9, 1.1], [.92, 1.14], [1.1, 1.2], [1.2, 1.235], [1.235, 1.27], [1.235, 1.305], [1.215, 1.32], [1.1, 1.32], [.805, 1.322], [.8, 1.322], [.505, 1.322], [.5, 1.322], [0, 1.322]], N(34, 14), deckP, { uv: (u, v, x, y, z) => y > 1.318 ? [x * 1.3, z * 1.3] : [u * 12, y * 4.1] });
    // flame petals standing round the rim, hot at the tips
    const NP = low ? 8 : 18;
    for (let i = 0; i < NP; i++) {
      const an = (i + .5) / NP * TAU, big = i % 2 === 0, L = big ? .34 : .22, wd = big ? .2 : .15, sx = Math.sin(an), cz = Math.cos(an);
      G.surf('plat', N(4, 2), N(6, 4), (u, v) => { const s = (u - .5) * 2, w = wd * Math.pow(Math.sin(Math.PI * (.12 + .88 * v)), .75) * (1 - .3 * v), ro = 1.19 + .2 * Math.sin(v * 2.4) - .05 * (1 - s * s) * (1 - v) + .1 * v * v, y = 1.24 + L * Math.pow(v, 1.05), tx = s * w; return [sx * ro + cz * tx, y, cz * ro - sx * tx]; },
        (u, v) => { const e = Math.abs(u - .5) * 2, h = smooth(v * 1.5 - .45); return MS(mix(mix(P.bronzeD, P.gold, .2 + .7 * e * e), P.hot, h * .8), .38, .9 * (1 - h * .7), h * 1.1, [0, 0, .3 * (1 - h), .5]); }, { uv: [1, 2] });
    }
    // dragon-neck arms to the wheels
    const armP = (u, v) => MS(mix(P.bronzeD, P.bronze, .3 + .5 * Math.sin(u * TAU) ** 2), .46, .85, 0, [0, .9, .3, .4]);
    WHEELS.forEach((an, i) => {
      const sx = Math.sin(an), cz = Math.cos(an), c = [sx * 1.72, WR, cz * 1.72], p0 = [sx * .8, .84, cz * .8], side = Math.abs(sx) < .01 ? [-1, 1] : [Math.sign(sx) * -1];
      for (const s of side) { const end = [c[0] + s * .2 * Math.cos(YAW[i]), WR, c[2] - s * .2 * Math.sin(YAW[i])], mid = [lerp(p0[0], end[0], .5) + (side.length > 1 ? s * .08 : 0), 1.06, lerp(p0[2], end[2], .5)]; G.tube('wa' + i, [p0, mid, [end[0], WR + .1, end[2]], end], t => lerp(.095, .06, t), armP, { world: 1, ns: N(7, 4), sub: N(4, 2), uv: [3, 4] }); }
      if (!low) G.lathe('plat', [[0, -.13], [.1, -.1], [.14, 0], [.1, .1], [0, .13]], 10, MS(P.gold, .3, .95), { c: p0 });
      /* ---- a wheel ---- */
      const wb = 'ww' + i, rx = [0, 0, -Math.PI / 2];
      const RIM = low ? [[.645, -.075], [.645, .075], [.585, .09], [.5, .075], [.47, .06], [.47, -.06], [.5, -.075], [.585, -.09], [.645, -.075]] : [[.645, -.075], [.645, .075], [.635, .09], [.585, .09], [.575, .075], [.5, .075], [.47, .06], [.47, -.06], [.5, -.075], [.575, -.075], [.585, -.09], [.635, -.09], [.645, -.075]];
      G.lathe(wb, RIM, N(22, 10), (u, v) => { const r = RIM[Math.round(v * (RIM.length - 1))][0]; if (r > .64) return MS(mix(P.hot, P.ember, .35), .5, .3, .95, [0, 0, 0, .8]); if (r > .58) return MS(mix(P.iron, P.bronze, .25), .42, .85, r > .63 ? .25 : 0, [0, 0, .45, .6]); return MS(mix(P.wood, P.woodH, .5), .75, 0, 0, [0, 0, .5, 1]); }, { rot: rx, uv: [10, 1.6] });
      const NS = low ? 6 : 8; for (let k = 0; k < NS; k++) { const sa = k / NS * TAU + .2, sy = Math.sin(sa), sz = Math.cos(sa); G.tube(wb, [[0, sy * .1, sz * .1], [0, sy * .24, sz * .24], [0, sy * .38, sz * .38], [0, sy * .49, sz * .49]], t => .034 + .022 * Math.sin(Math.min(1, t * 2.2) * Math.PI) * (1 - t * .5), (u, v) => MS(mix(P.woodH, P.wood, v), .7, 0, 0, [0, 0, .5, 1]), { raw: 1, ns: N(5, 4), up: [1, 0, 0], uv: [1, 3] }); }
      G.lathe(wb, [[0, -.22], [.04, -.215], [.075, -.17], [.085, -.14], [.13, -.12], [.155, -.08], [.155, .08], [.13, .12], [.085, .14], [.075, .17], [.04, .215], [0, .22]], N(12, 6), (u, v) => { const e = Math.abs(v - .5) * 2; return e > .86 ? MS(P.hotY, .3, .2, 1.7) : e > .45 ? MS(P.gold, .3, .95) : MS(mix(P.bronzeD, P.bronze, .5), .5, .85, 0, [0, 0, .5, .5]); }, { rot: rx });
      const NF = low ? 3 : 6; for (let k = 0; k < NF; k++) { const fa = k / NF * TAU + i, fy = Math.sin(fa), fz = Math.cos(fa); F.tongue(wb, [0, fy * .6, fz * .6], [0, fy * .6 - fz * .8, fz * .6 + fy * .8], .42 + .2 * rnd(k, i), .085, { g: 1, ph: k * 2.3 + i, lat: [1, 0, 0], wob: .09, ns: low ? 5 : 6, nr: low ? 5 : 6 }); }
    });

    G.mark('dais');
    /* ===== body: torso as stacked ellipses ===== */
    const TS = [[1.6, .3, .235, 0], [1.72, .295, .23, 0], [1.86, .31, .24, .005], [2.04, .385, .275, .015], [2.2, .435, .285, .01], [2.32, .45, .26, 0], [2.4, .36, .2, -.01], [2.455, .17, .15, -.01], [2.52, .125, .125, 0]];
    const tor = (y) => { let i = 0; while (i < TS.length - 2 && y > TS[i + 1][0]) i++; const a = TS[i], b = TS[i + 1], t = smooth((y - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; };
    const tr = (an, y, off = 0) => { const [rx, rz, zc] = tor(y), r = 1 / Math.hypot(Math.sin(an) / (rx + off), Math.cos(an) / (rz + off)); return [Math.sin(an) * r, y, Math.cos(an) * r + zc]; };
    const torW = (u, v, x, y) => { const yy = y - DECK, h = 1 - sm(1.66, 1.82, yy), c = sm(1.9, 2.12, yy); return [['hips', h], ['spine', Math.max(0, 1 - h - c)], ['chest', c]]; };
    const tys = []; for (let i = 0; i < TS.length - 1; i++) for (let k = 0; k < (low ? 1 : 2); k++) tys.push(lerp(TS[i][0], TS[i + 1][0], k / (low ? 1 : 2))); tys.push(2.52);
    G.surf('fig', N(30, 13), tys.map(y => (y - 1.6) / .92), (u, v) => tr(u * TAU, 1.6 + v * .92), (u, v, x, y) => { const yy = y - DECK, t = sm(1.7, 2.3, yy); return MS(mix(P.lacq, P.lacqR, .25 + .5 * t), .3, .35, 0, [0, 1, 0, .2]); }, { wrap: 1, w: torW, uv: (u, v) => [u * 14, -v * 6.4] });
    // cloud collar: four ogee lobes lying on chest, back and shoulders
    const lobe = (an) => .34 - .25 * Math.pow(Math.max(0, Math.cos(2 * an)), .7) - .05 * Math.pow(Math.max(0, -Math.cos(2 * an)), .7);
    G.surf('fig', N(48, 20), [0, .2, .4, .6, .8, .9, .93, 1], (u, v) => { const an = u * TAU, y = lerp(2.47, 2 + lobe(an), Math.pow(v, 1.1)); return tr(an, y, .028 + .012 * Math.sin(v * Math.PI)); },
      (u, v) => v > .9 ? MS(P.gold, .3, .95) : MS(mix(P.crim, P.crimH, v * .6), .5, .05, 0, [1, 0, 0, .5]), { wrap: 1, w: torW, uv: [9, 1.6] });
    // standing collar, open at the throat
    G.lathe('chest', [[.21, .38], [.18, .42], [.168, .48], [.178, .53], [.19, .536], [.194, .53]], N(20, 10), (u, v) => v > .7 ? MS(P.gold, .3, .95) : MS(P.crimD, .55, 0, 0, [.8, 0, 0, .5]), { mod: (an, r, y) => [r, y - (y > .45 ? .09 * Math.pow(Math.max(0, Math.cos(an)), 3) : 0)], uv: [4, 1], w: () => [['chest', .75], ['neck', .25]] });
    // belt, jade sash and the furnace mirror
    G.surf('fig', N(30, 16), [0, .12, .2, .8, .88, 1], (u, v) => { const pr = [[0, 1.62], [.035, 1.635], [.042, 1.66], [.042, 1.76], [.035, 1.785], [0, 1.8]], i = [0, .12, .2, .8, .88, 1].indexOf(v); return tr(u * TAU, pr[i][1], pr[i][0] + .012); }, (u, v) => v < .2 || v > .8 ? MS(P.gold, .3, .95) : MS(P.ink, .45, .2, 0, [.9, 0, 0, .4]), { wrap: 1, w: () => [['hips', 1]], uv: [10, .5] });
    const sashP = (u, v) => MS(mix(P.jadeD, P.jade, .5 + .5 * Math.sin((u + v * 9) * TAU)), .42, .05, 0, [.3, 0, 0, .8]);
    G.tube('fig', Array.from({ length: 25 }, (_, i) => { const an = Math.PI + i / 24 * TAU, p = tr(an, 1.84 + .014 * Math.sin(an * 3), .03); return p; }), () => [.045, .04], sashP, { raw: 1, ns: N(7, 5), up: [0, 1, 0], w: () => [['hips', .6], ['spine', .4]], uv: [1, 6] });
    G.lathe('sa0', [[0, -.085], [.06, -.06], [.08, 0], [.06, .06], [0, .08]], N(8, 6), sashP, { sz: .7 });
    G.surf('sa0', 3, N(12, 6), (u, v) => { const s = (u - .5) * 2, w = .055 + .03 * v; return [s * w, -.04 - v * .86, .03 + .02 * Math.sin(v * 9) * v - s * s * .02]; }, (u, v) => v > .9 ? MS(P.gold, .32, .9, 0, [0, 0, 0, .5]) : sashP(u * .5, v * .2), { flip: 1, uv: [1, 4], w: (u, v) => { const k = v * 2.9, i = Math.min(2, Math.floor(k)), f = k - i; return [['sa' + i, 1 - f], ['sa' + Math.min(2, i + 1), f]]; } });
    G.lathe('fig', [[.17, -.03], [.178, 0], [.166, .022], [.14, .026], [.128, .042], [.09, .05], [.062, .046], [.05, .062], [.03, .076], [0, .08]], N(18, 10), (u, v, x, y, z) => { const r = Math.hypot(x, y - DECK - 1.99); return r < .052 ? MS(P.hotY, .25, .1, 2) : r < .095 ? MS(P.bronzeD, .4, .9, 0, [0, 0, .9, .3]) : MS(P.gold, .28, .95); }, { rot: [Math.PI / 2, 0, 0], c: [0, 1.99, .272], w: () => [['spine', .5], ['chest', .5]] });

    G.mark('torso');
    /* ===== robe: under-skirt, split battle robe, tassets ===== */
    const skirtW = (u, v, x) => { const t = smooth(v * 1.15), an = u * TAU, f = .7 * Math.max(0, Math.cos(an)) * t, sL = smooth(x / .5 + .5); return [['hips', 1 - t], ['fig', t - f], ['footL', f * sL], ['footR', f * (1 - sL)]]; };
    const skirt = (o) => G.surf('fig', o.nu, o.vs, (u, v) => { const an = lerp(o.slit, TAU - o.slit, u), r = Math.pow(v, o.pow), pl = 1 + o.amp * Math.pow(v, 1.15) * (Math.cos(an * o.folds + o.ph) + .4 * Math.cos(an * o.folds * 2 + 1)), dag = o.dag ? o.dag * Math.abs(Math.sin(an * o.folds * .5 + .4)) * sm(.9, 1, v) : 0; return [Math.sin(an) * lerp(o.top[0], o.bot[0], r) * pl, lerp(o.y0, o.y1, v) + dag, Math.cos(an) * lerp(o.top[1], o.bot[1], r) * pl + o.dz * v]; }, o.m, { wrap: !o.slit, flip: 1, w: skirtW, uv: o.uv });
    skirt({ nu: low ? 20 : 54, vs: [0, .15, .3, .45, .6, .72, .82, .9, .905, .96, .965, 1], slit: 0, pow: .8, amp: .05, folds: 11, ph: 0, top: [.3, .235], bot: [.66, .6], y0: 1.68, y1: .05, dz: .02, uv: [8, 3],
      m: (u, v) => v > .962 ? MS(P.gold, .32, .9) : v > .9 ? MS(P.ink, .5, .1, 0, [1, 0, 0, .5]) : MS(mix(P.ink, P.indigo, v), .62, 0, 0, [.12, 0, 0, .9]) });
    skirt({ nu: low ? 22 : 60, vs: [0, .12, .25, .4, .55, .68, .78, .84, .845, .9, .905, 1], slit: .3, pow: .7, amp: .075, folds: 8, ph: .6, top: [.325, .26], bot: [.8, .72], y0: 1.7, y1: .42, dz: .03, dag: .1, uv: [7, 2.4],
      m: (u, v) => { const e = Math.min(u, 1 - u); return e < .012 || (v > .842 && v < .903) ? MS(P.gold, .32, .92) : v > .9 ? MS(mix(P.ink, P.ember, sm(.94, 1, v) * .8), .5, 0, sm(.95, 1, v) * 1.6, [.6, 0, .6, .6]) : MS(mix(P.crimD, P.crim, .25 + .75 * sm(0, .7, v)), .48, .04, 0, [.75, 0, 0, .7]); } });
    const tasset = (bn, wd, len, o) => G.surf(bn, [0, .06, .065, .3, .5, .7, .935, .94, 1], [0, .04, .045, .3, .55, .78, .86, .865, .93, 1], (u, v) => { const s = (u - .5) * 2, pt = o.point ? 1 - o.point * Math.pow(sm(.78, 1, v), 1.6) : 1 - .25 * Math.pow(sm(.86, 1, v), 2), w = lerp(wd, wd * 1.2, v) * pt * .5; return [s * w, -v * len + (o.point ? 0 : -.03 * (1 - s * s) * v), .035 + o.fl * Math.pow(v, 1.15) - s * s * w * w * o.cv]; },
      (u, v) => { const e = Math.min(u, 1 - u, v, (1 - v) * 1.5); return e < .062 ? MS(P.gold, .3, .95) : o.m(u, v); }, { flip: 1, uv: o.uv });
    tasset('tsF', .36, 1.0, { point: .92, fl: .3, cv: 1.6, uv: [1.4, 3.2], m: (u, v) => { const d = Math.hypot((u - .5) * .4, (v - .42) * 1.0); return d < .06 ? MS(P.hotY, .3, .2, 2.2) : d < .1 ? MS(P.gold, .3, .95) : MS(mix(P.lacqR, P.lacq, sm(.1, .5, d)), .3, .3, 0, [0, 1, 0, .3]); } });
    for (const s of ['L', 'R']) tasset('ts' + s, .56, .86, { fl: .22, cv: 1.5, uv: [3.5, -3.4], m: (u, v) => MS(mix(P.lacq, P.lacqR, .2 + .35 * v), .3, .35, 0, [0, 1, 0, .25]) });

    /* ===== cloak, smouldering at the hem ===== */
    G.surf('cp0', [0, .035, .04, .15, .27, .38, .5, .62, .73, .85, .96, .965, 1], N(18, 9), (u, v) => { const s = (u - .5) * 2, w = .44 + .3 * v, dg = .12 * Math.abs(Math.sin(u * Math.PI * 6)) * sm(.85, 1, v); return [s * w, .03 - v * 1.66 + dg, .2 * s * s * (1 - v * .7) - .13 * Math.sin(v * 2.6) + .03 * Math.sin(s * 8) * v]; },
      (u, v) => { const e = Math.min(u, 1 - u), b = sm(.86, 1, v); return e < .038 && v < .9 ? MS(P.gold, .32, .92) : MS(mix(mix(P.crimD, P.ink, .55), P.ember, b * .9), .55, 0, b * b * 2.2, [.85 * (1 - b), 0, .7 * b, .7]); },
      { uv: [3, 3.4], w: (u, v) => { const k = v * 3.95 - .45, i = clamp(Math.floor(k), 0, 3), f = clamp(k - i, 0, 1); return k < 0 ? [['chest', 1]] : [['cp' + i, 1 - f], ['cp' + Math.min(3, i + 1), f]]; } });

    G.mark('robe');
    /* ===== arms: sleeves, bracers, pauldrons ===== */
    for (const s of ['R', 'L']) {
      const sg = s === 'R' ? -1 : 1;
      G.lathe('armU' + s, [[.205, -.52], [.212, -.5], [.2, -.455], [.198, -.45], [.165, -.3], [.145, -.1], [.15, .07]], N(16, 7), (u, v, x, y) => v < .18 ? MS(P.gold, .32, .92) : v < .4 ? MS(P.ink, .5, .1, 0, [1, 0, 0, .5]) : MS(mix(P.crimD, P.crim, .7), .48, .04, 0, [.75, 0, 0, .7]), { uv: [4, 2], sz: 1.08 });
      G.lathe('armL' + s, [[.086, -.2], [.1, -.1], [.112, 0], [.118, .1]], N(12, 7), MS(P.indigo, .65, 0, 0, [.1, 0, 0, .9]), { uv: [3, 1], w: (u, v) => [['armL' + s, 1 - .6 * sm(.5, 1, v)], ['armU' + s, .6 * sm(.5, 1, v)]] });
      G.lathe('armL' + s, [[.086, -.47], [.104, -.46], [.106, -.43], [.094, -.42], [.104, -.3], [.12, -.17], [.132, -.155], [.134, -.125], [.12, -.115]], N(14, 6), (u, v) => v < .3 || v > .72 ? MS(P.gold, .3, .95) : MS(mix(P.lacq, P.lacqR, .3), .28, .35, 0, [0, 1, 0, .2]), { uv: [6, -1.6] });
      [[.0, .05, .52, .2, .5, 1], [.09, -.025, .86, .24, .15, 0], [.165, -.12, 1.14, .215, 0, 0]].forEach(([ox, oy, rz, R, cw, cap]) => { const pr = [[R - .02, -.004], [R, 0], [R + .014, .008], [R + .01, .026], [R - .008, .03], [R * .78, .075], [R * .5, .118], [R * .2, .14]]; if (cap) pr.push([R * .17, .156], [0, .164]); else pr.push([0, .146]); const n = pr.length - 1;
        G.lathe('chest', pr, N(18, 8), (u, v) => { const i = Math.round(v * n); return i < 5 ? MS(P.goldD, .34, .95) : cap && i >= n ? MS(P.hot, .28, .2, 1.3) : MS(mix(P.lacq, P.lacqR, .2 + .5 * sm(.3, 1, v)), .24, .4, 0, [.75, 0, 0, .2]); },
          { c: [sg * (.47 + ox), .36 + oy, 0], rot: [0, 0, -sg * rz], sz: 1.18, uv: [5, 1.5], w: () => [['chest', cw], ['armU' + s, 1 - cw]] }); });
    }

    G.mark('arms');
    /* ===== head, hands and boots: sculpted ===== */
    const hw = (x, y, z) => [x * HK + HX, y * HK + HY, z * HK + HZ], cellF = low ? .029 : .0134;
    const skin = (x, y, z, nx, ny, nz) => {
      const X = (x - HX) / HK, Y = (y - HY) / HK, Z = (z - HZ) / HK, ax = Math.abs(X), front = sm(.03, .07, Z);
      let c = mix(P.skinLo, P.skinHi, clamp(ny * .4 + nz * .25 + .5, 0, 1)), ro = .38, em = 0, pz = 0;
      const bl = Math.exp(-((ax - .064) ** 2 + (Y - .07) ** 2) / .0011) * front; c = mix(c, P.rose, bl * .45); c = mix(c, P.rose, .3 * Math.exp(-(X * X + (Y - .08) ** 2 + (Z - .122) ** 2) / .0003));
      // red wings of paint sweeping from the eyes to the temples, dark liner round the sockets
      const [dw] = seg2(ax, Y, .086, .108, .127, .146); c = mix(c, P.paint, (1 - sm(.005, .011, dw)) * front * .9);
      const de = Math.hypot((ax - .054) / .04, (Y - .1) / .022); c = mix(c, P.liner, (1 - sm(.75, 1.2, de)) * front * .8);
      // the flame mark on the brow
      if (Z > .04) c = mix(c, P.paint, .55 * Math.exp(-((X / .02) ** 2 + ((Y - .2) / .04) ** 2)));
      // lips and the dark of the mouth
      if (Z > .085 && ax < .03) { const lw = .0205 * Math.sqrt(Math.max(0, 1 - ((Y - .0515) / .011) ** 2)), k = (1 - sm(lw * .75, lw + .003, ax)) * sm(.088, .098, Z); c = mix(c, mix(P.lip, P.rose, .2), k * .9); ro = lerp(ro, .22, k); }
      if (Math.abs(Y - .0515) < .003 && Z < .104 && ax < .024) { c = [.05, .004, .004]; em = -1; }
      // where the porcelain has cracked: jaw, temples, the neck, and one long break over the left cheek
      const nmask = noise3(x * 3.1, y * 3.1, z * 3.1), side = sm(.07, .11, ax), [dc] = seg2(X, Y, .035, .02, .105, .2);
      pz = clamp(side * .7 + sm(.03, -.01, Y) * .9 + (1 - sm(.01, .028, dc)) * sm(-.02, .02, X) * 1.1 + sm(.215, .26, Y) * .4, 0, 1) * (.4 + .8 * nmask) * (1 - bl * .6); if (em < 0) pz = 0;
      return MS(c, ro, 0, em, [0, 0, clamp(pz, 0, 1), .12]);
    };
    const hairP = (x, y, z, nx, ny, nz) => { const Y = (y - HY) / HK; return MS(mix(P.hair, P.hairHi, smooth(1 - Math.abs(ny - .5) / .22) * .55 + sm(.28, .34, Y) * .6), .36, .15, sm(.3, .36, Y) * .5, [0, 0, 0, 1]); };
    const cutN = [0, .6, -.8], cutP = hw(0, .225, 0), hairCut = [cutN[0], cutN[1], cutN[2], cutN[0] * cutP[0] + cutN[1] * cutP[1] + cutN[2] * cutP[2]], zc = HZ + .03 * HK, faceUV = (x, y, z) => [((x - HX) + (z - HZ) * .45) / HK * 5.2 + .37, (y - HY) / HK * 5.2 + .21];
    const skull = () => [E('head', [0, .168, -.014], [.122, .118, .126]), E('head', [0, .092, .02], [.1, .088, .098]), ...mirror([E('head', [-.055, .072, .06], [.044, .04, .042]), E('head', [-.121, .095, -.008], [.013, .034, .024], { rot: [0, .35, 0], s: .02 }), C('head', [-.125, .116, -.012], [-.152, .168, -.04], .012, .003, { s: .012 })]),
      E('jaw', [0, -.032, .034], [.034, .028, .038], { s: .03 }), E('jaw', [0, -.016, .01], [.072, .034, .058]), C('neck', [0, -.08, -.005], [0, .1, .005], .105, .095)];
    G.blob([
      { prims: [...skull(), ...mirror([C('head', [-.018, .118, .102], [-.088, .136, .078], .01, .008, { s: .03 }), E('head', [-.012, .076, .113], [.009, .0075, .009], { s: .01 }),
          C('head', [-.026, .1045, .108], [-.084, .1185, .09], .0085, .0065, { s: .008 }), C('head', [-.03, .089, .106], [-.078, .092, .094], .005, .004, { s: .006 }),
          E('head', [-.054, .1, .104], [.029, .0135, .022], { neg: 1, s: .007, rot: [0, 0, -.24] })]),
          C('head', [0, .098, .104], [0, .082, .12], .009, .0125, { s: .02 }), E('head', [0, .08, .122], [.014, .0115, .012], { s: .012 }),
          E('head', [0, .0572, .106], [.019, .0065, .01], { s: .012 }), E('jaw', [0, -.0245, .083], [.016, .0075, .0105], { s: .012 }),
          E('head', [0, .0515, .11], [.024, .0026, .03], { neg: 1, s: .004 })],
        k: .1, cell: cellF, sig: .055, aoS: 1.8, paint: skin, cut: [hairCut, [0, 0, -1, -zc]], uv: faceUV },
      { prims: skull(), k: .1, cell: low ? .048 : .027, sig: .055, aoS: 1.8, paint: skin, cut: [hairCut, [0, 0, 1, zc + .006]], uv: faceUV },
      { prims: [E('head', [0, .178, -.026], [.128, .118, .134]), E('head', [0, .11, -.08], [.096, .09, .068]), E('head', [0, .312, -.04], [.046, .04, .046]),
          ...mirror(lockS('head', [[-.112, .205, .03], [-.123, .14, .04], [-.114, .088, .046]], .0145))],
        k: .03, cell: low ? .052 : .031, sig: .055, aoS: 1.8, paint: hairP, uv: (x, y, z) => [x * 6, y * 2 + z] },
    ]);
    G.mark('head');
    // eyes: molten irises under heavy lids
    for (const sg of [-1, 1]) { const ec = hw(sg * .054, .1, .076), gz = v3(-sg * .04, -.06, 1).normalize(), ex = v3(1, 0, 0).addScaledVector(gz, -gz.x).normalize(), ey = v3().crossVectors(gz, ex), R = .0275 * HK, rings = [0, 6, 14, 15.5, 24, 32, 35.5, 48, 64, 85];
      G.surf('head', N(16, 8), rings.map(d => d / 85), (u, v) => { const ph = v * 85 * Math.PI / 180, an = u * TAU, s = Math.sin(ph) * R, c = Math.cos(ph) * R; return [ec[0] + ex.x * Math.cos(an) * s + ey.x * Math.sin(an) * s + gz.x * c, ec[1] + ex.y * Math.cos(an) * s + ey.y * Math.sin(an) * s + gz.y * c, ec[2] + ex.z * Math.cos(an) * s + ey.z * Math.sin(an) * s + gz.z * c]; },
        (u, v) => { const d = v * 85; return d < 14.6 ? MS([.012, .002, .002], .08) : d < 33 ? MS(mix(hx('#ffc23a'), hx('#c8320c'), sm(15, 32, d)), .12, 0, lerp(.9, .35, sm(15, 32, d))) : d < 36 ? MS(hx('#2a0605'), .2) : MS(mix(hx('#e6d2c6'), hx('#a8655a'), sm(40, 85, d)), .18); }, { world: 1, out: ec }); }
    for (const sg of [-1, 1]) {
      G.tube('head', [[.014, .1135, .1145], [.04, .1245, .112], [.07, .1345, .1005], [.094, .1415, .0855], [.104, .149, .075]].map(p => [sg * p[0], p[1], p[2]]), t => [.0066 * (1 - t * .72) * (t < .12 ? .6 + t * 3.3 : 1) + .0006, .0034 * (1 - t * .6)], MS(P.brow, .5, 0, 0, [0, 0, 0, .8]), { ns: low ? 4 : 6, sub: low ? 2 : 3, up: [0, 1, 0], uv: [1, 4] });
      G.tube('head', [[.0245, .0968, .1128], [.04, .1005, .1105], [.056, .1052, .1048], [.084, .113, .0945], [.098, .1215, .0835]].map(p => [sg * p[0], p[1], p[2]]), t => .0026 * (1 - t * .55) * (t < .15 ? .5 + t * 3.3 : 1) + .0004, MS([.015, .003, .004], .5), { ns: low ? 3 : 5, sub: low ? 2 : 3, up: [0, 1, 0] }); }
    { const zs = (x, y) => -.014 + .126 * Math.sqrt(Math.max(0, 1 - (x / .122) ** 2 - ((y - .168) / .118) ** 2)) + .0028;
      for (const [x0, y0, L, lean] of [[.026, .268, .04, .25], [-.026, .268, .04, -.25], [.056, .258, .046, .1], [-.056, .258, .046, -.1], [.084, .24, .05, -.12], [-.084, .24, .05, .12]]) G.tube('head', [0, .35, .7, 1].map(t => { const x = x0 + lean * L * t * t, y = y0 - L * t; return [x, y, zs(x, y) + .004 * (1 - t) + .0012]; }), t => [.0125 * Math.pow(1 - t, .75) + .0006, .0045 * (1 - t * .7)], (u, v) => MS(mix(P.hair, P.hairHi, .25 + .3 * v), .36, .15, 0, [0, 0, 0, 1]), { ns: low ? 4 : 5, sub: low ? 1 : 2, up: [1, 0, 0], uv: [1, 2] });
      G.surf('head', [0, .22, .5, .78, 1], N(8, 5), (u, v) => { const w = .0165 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.7 + .06)), .8) * Math.pow(1 - v, .65) + .0006, x = (u - .5) * 2 * w + .004 * Math.sin(v * 5) * v, y = .168 + v * .078; return [x, y, zs(x, y) + .0035 * (1 - (2 * u - 1) ** 2)]; }, (u, v) => Math.abs(u - .5) > .35 ? MS(P.gold, .3, .95) : MS(mix(P.hotW, P.hot, v), .3, .1, 1.7), { uv: [1, 1] }); }
    G.mark('eyes');
    // hands
    { const s = 2.05, fingers = [0, 1, 2, 3].flatMap(i => { const z = (.036 - i * .024) * s, r = .0125 * s * (i === 3 ? .88 : 1); return [C('handR', [-.022 * s, -.092 * s, z], [-.004 * s, -.118 * s, z], r), C('handR', [-.004 * s, -.118 * s, z], [.03 * s, -.112 * s, z], r, r * .95), C('handR', [.03 * s, -.112 * s, z], [.04 * s, -.084 * s, z], r * .95, r * .85)]; });
      G.blob([{ prims: mirror([E('handR', [-.018 * s, -.052 * s, 0], [.024 * s, .05 * s, .046 * s]), ...fingers, C('handR', [-.004 * s, -.04 * s, .04 * s], [.03 * s, -.052 * s, .048 * s], .014 * s, .013 * s), C('handR', [.03 * s, -.052 * s, .048 * s], [.042 * s, -.08 * s, .036 * s], .013 * s, .011 * s), C('handR', [0, .04, 0], [0, -.03 * s, 0], .078, .07)]),
        k: .026, cell: low ? .04 : .021, sig: .05, aoS: 1.3, paint: (x, y, z, nx, ny) => MS(mix(P.skinLo, P.skinHi, clamp(ny * .4 + .45, 0, 1)), .4, 0, 0, [0, 0, clamp(noise3(x * 4, y * 4, z * 4) * 1.5 - .3, 0, 1), .15]), uv: (x, y, z) => [(x + z * .6) * 2.8, y * 2.8] }]); }
    G.mark('hands');
    // boots with upturned toes
    G.blob([{ prims: mirror([E('footR', [0, .075, .07], [.115, .078, .2]), C('footR', [0, .075, .23], [0, .19, .31], .062, .024), C('footR', [0, .14, -.02], [0, .3, -.03], .1, .11)]), k: .05, cell: low ? .07 : .042, sig: .06, noAO: 1,
      paint: (x, y, z) => { const t = sm(.16, .26, z - .04); return MS(mix(P.ink, P.gold, t), lerp(.4, .3, t), lerp(.2, .95, t), 0, [.6 * (1 - t), 0, 0, .4]); }, uv: (x, y, z) => [x * 3, z * 3] }]);

    G.mark('boots');
    /* ===== topknot: a crown ring and locks of solid fire ===== */
    G.lathe('head', [[.049, .287], [.055, .289], [.056, .298], [.05, .303], [.045, .298]], N(15, 10), MS(P.gold, .26, .95), { c: [0, 0, -.04], mod: (an, r, y) => [r + (y > .295 ? .006 * Math.abs(Math.sin(an * 2.5)) : 0), y + (y > .295 ? .026 * Math.pow(Math.abs(Math.sin(an * 2.5)), 2) : 0)] });
    const LOCKS = [[0, 0, .25, .036, 0], ...[0, 1, 2, 3, 4].map(i => [.028, i / 5 * TAU + .4, .16 + .04 * rnd(i, 3), .027, .5]), ...(low ? [] : [0, 1, 2, 3, 4].map(i => [.042, (i + .5) / 5 * TAU + .4, .095 + .03 * rnd(i, 5), .02, .95]))];
    LOCKS.forEach(([r0, an, L, rad, lean], i) => { const sx = Math.sin(an), cz = Math.cos(an), tw = rnd(i, 7) * 6;
      G.tube('hf0', [0, .33, .66, 1].map(t => [sx * (r0 + lean * L * t * .5) + .018 * Math.sin(t * 5 + tw), .01 + L * t, cz * (r0 + lean * L * t * .5) + .018 * Math.cos(t * 4 + tw) - .02 * t]), t => { const r = rad * (t < .25 ? lerp(.75, 1, smooth(t / .25)) : Math.pow(1 - (t - .25) / .75, .9)); return [r, r * .62]; },
        (u, v) => MS(v < .1 ? mix(P.hairHi, P.hotY, v / .1) : v < .45 ? mix(P.hotY, P.hot, (v - .1) / .35) : mix(P.hot, P.ember, sm(.45, 1, v)), .5, 0, v < .1 ? .6 + v * 9 : lerp(1.5, .95, v), [0, 0, 0, 0]),
        { ns: N(7, 5), sub: N(4, 3), tw: 1.5 + tw * .2, up: [cz, 0, -sx], w: (u, v) => { const k = v * L / .055, j = Math.min(3, Math.floor(k)), f = clamp(k - j, 0, 1); return [['hf' + j, 1 - f], ['hf' + Math.min(3, j + 1), f]]; } });
      if (i < (low ? 4 : 9)) F.tongue('hf' + (lean < .3 ? 2 : 1), [sx * r0 * 1.2, lean < .3 ? .0 : .02, cz * r0 * 1.2 - .01], [sx * lean * .7, 1, cz * lean * .7 - .1], L * (lean < .3 ? .95 : 1.25), rad * 1.9, { g: 0, ph: i * 1.9, lat: [cz, 0, -sx], wob: .13, ns: low ? 5 : 6, nr: low ? 5 : 6 }); });

    G.mark('topknot');
    /* ===== the fire-tipped spear ===== */
    const shaftP = (u, v, x, y, z) => { const Y = v; return Y < .045 ? MS(P.bronze, .4, .9) : Y < .075 || (Y > .41 && Y < .425) || (Y > .59 && Y < .605) || Y > .905 ? MS(P.gold, .28, .95, Y > .975 ? 0 : 0) : MS(mix(P.lacqR, P.lacq, .45), .26, .25, 0, [.65, 0, 0, .3]); };
    const SH = [[0, -1.95], [.014, -1.93], [.03, -1.8], [.046, -1.79], [.046, -1.73], [.035, -1.72], [.035, -1.0], [.035, -.3], [.038, -.295], [.038, -.24], [.035, -.235], [.035, .3], [.038, .305], [.038, .36], [.035, .365], [.035, 1.05], [.052, 1.06], [.052, 1.12], [.041, 1.13], [.041, 1.2], [.066, 1.22], [.072, 1.26], [.046, 1.3], [.03, 1.33], [0, 1.33]];
    G.surf('weapon', N(9, 6), SH.map(p => (p[1] + 1.95) / 3.28), (u, v) => { const p = SH[SH.findIndex(q => Math.abs((q[1] + 1.95) / 3.28 - v) < 1e-6)], an = u * TAU; return [Math.sin(an) * p[0], p[1], Math.cos(an) * p[0]]; }, shaftP, { wrap: 1, uv: [1.5, 12] });
    const bw = (t) => .095 * Math.pow(Math.sin(Math.PI * (.1 + .9 * t)), .8) * (1 - .25 * t), bt = (t) => .02 * (1 - .8 * t);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.surf('weapon', 2, N(9, 5), (u, v) => [sx * bw(v) * u, 1.3 + v * .66, sz * bt(v) * (1 - u)], (u, v) => { const e = sm(.55, 1, u), tip = sm(.6, 1, v); return MS(mix(P.steel, P.hotY, Math.max(e * .85, tip * .6)), .2, .95 * (1 - e * .8), Math.max(e * 1.5, tip * 1.1) * (.35 + .65 * (1 - v * .5)), [0, 0, 0, .3]); }, { out: [0, 1.6, 0], uv: [1, 3] });
    for (const sx of [-1, 1]) G.tube('weapon', [[sx * .04, 1.24, 0], [sx * .15, 1.31, 0], [sx * .205, 1.46, 0], [sx * .16, 1.62, 0]], t => { const r = .034 * Math.pow(1 - t, .7) + .002; return [r, r * .4]; }, (u, v) => MS(mix(P.gold, P.hot, sm(.5, 1, v)), .3, .95 * (1 - sm(.5, 1, v)), sm(.5, 1, v) * 1.3), { ns: N(6, 4), sub: N(3, 2), up: [1, 0, 0] });
    const NT = low ? 5 : 8; for (let i = 0; i < NT; i++) { const an = i / NT * TAU, sx = Math.sin(an), cz = Math.cos(an), L = .3 + .12 * rnd(i, 9);
      G.tube('weapon', [[sx * .05, 1.21, cz * .05], [sx * .15, 1.17, cz * .15], [sx * .17, 1.17 - L * .6, cz * .17], [sx * .13, 1.17 - L, cz * .13]], t => { const r = .028 * Math.pow(1 - t, .8) + .001; return [r, r * .5]; }, (u, v) => MS(mix(P.hot, P.ember, v), .5, 0, lerp(1.4, .9, v)), { ns: N(5, 4), sub: 2, up: [cz, 0, -sx] });
      if (i % 2 === 0) F.tongue('weapon', [sx * .06, 1.22, cz * .06], [sx * .35, 1, cz * .35], .5 + .2 * rnd(i, 2), .075, { g: 2, ph: i * 2.1, lat: [cz, 0, -sx], wob: .1, ns: low ? 5 : 6, nr: low ? 5 : 7 }); }

    G.mark('spear'); G.st.fire = F.I.length / 3; STATS[low ? 'low' : 'high'] = G.st;
    SQ = sq0;
    const geo = new THREE.BufferGeometry(), A = (g, n, a, s, T = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), s));
    A(geo, 'position', G.P, 3); A(geo, 'normal', G.N, 3); A(geo, 'color', G.C, 3); A(geo, 'mre', G.M, 3); A(geo, 'pat', G.T, 4); A(geo, 'uv', G.U, 2); A(geo, 'skinIndex', G.SI, 4, Uint16Array); A(geo, 'skinWeight', G.SW, 4); geo.setIndex(G.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(G.I), 1) : new THREE.BufferAttribute(new Uint16Array(G.I), 1));
    const fg = new THREE.BufferGeometry(); A(fg, 'position', F.P, 3); A(fg, 'normal', F.N, 3); A(fg, 'fl', F.FL, 4); A(fg, 'fd', F.FD, 3); A(fg, 'fb', F.FB, 3); A(fg, 'skinIndex', F.SI, 4, Uint16Array); A(fg, 'skinWeight', F.SW, 4); fg.setIndex(new THREE.BufferAttribute(new Uint16Array(F.I), 1));
    for (const g of [geo, fg]) { g.boundingSphere = new THREE.Sphere(v3(0, 2.5, 0), 5); g.boundingBox = new THREE.Box3(v3(-3, 0, -3), v3(3, 5.6, 3)); }
    return { geo, fg };
  }

  /* ---------- materials ---------- */
  const NOISE = `float bh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  function bodyMaterial(low, X) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.envMapIntensity = .9;
    const U = m.userData.U = { uRim: { value: new THREE.Color('#ffb070') }, uRimS: { value: .32 }, uFlash: { value: 0 }, uTint: { value: new THREE.Color('#ff7a2a') }, uTintA: { value: 0 }, uFade: { value: 1 }, uDis: { value: 0 }, uPat: { value: patternTex(low ? 256 : 512) }, uHeat: X.uHeat, uMouth: X.uMouth, uT: X.uT };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mre; attribute vec4 pat; varying vec3 vMre,vBind; varying vec4 vPat; varying vec2 vUb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMre=mre; vPat=pat; vBind=position; vUb=uv;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vMre,vBind; varying vec4 vPat; varying vec2 vUb; uniform sampler2D uPat; uniform vec3 uRim,uTint; uniform float uRimS,uFlash,uTintA,uFade,uDis,uHeat,uMouth,uT;
        ${NOISE}
        float bHt(vec4 t){return t.r*vPat.x*.0035+t.g*vPat.y*.014-t.b*vPat.z*.006+(t.a-.5)*vPat.w*.0022;}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if(uDis>0.&&bn(vBind*4.)*.75+bn(vBind*13.)*.25<uDis) discard;
        vec4 px=texture2D(uPat,vUb); float bEmb=px.r*vPat.x, bCr=px.b*vPat.z, bGr=(px.a-.5)*vPat.w;
        diffuseColor.rgb*=mix(1.,.42+.8*px.g,vPat.y); diffuseColor.rgb*=1.+bGr*.7;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.58,.15),bEmb*.92); diffuseColor.rgb*=1.-bCr*.88;
        if(!gl_FrontFacing) diffuseColor.rgb*=.5;
        diffuseColor.rgb=mix(diffuseColor.rgb,uTint,uTintA); diffuseColor.a*=uFade;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(vMre.y,.36,bEmb)+bGr*.35+vPat.y*(.5-px.g)*.25,.06,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(mix(vMre.x,.9,bEmb),0.,1.);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); ${low ? 'float h0=bHt(px); vec2 dh=vec2(dFdx(h0),dFdy(h0));' : 'vec2 dx=dFdx(vUb), dy=dFdy(vUb); float h0=bHt(px); vec2 dh=vec2(bHt(texture2D(uPat,vUb+dx))-h0,bHt(texture2D(uPat,vUb+dy))-h0);'}
          vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); vec3 gr=sign(det)*(dh.x*r1+dh.y*r2); normal=normalize(abs(det)*normal-gr*faceDirection); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float pulse=.78+.22*sin(uT*2.3+vBind.y*2.7+vBind.x*1.9);
        totalEmissiveRadiance+=diffuseColor.rgb*max(vMre.z,0.)*(vMre.z>.5?.2+.8*min(uHeat,1.5):1.)+vec3(1.,.36,.06)*(px.b*px.b*vPat.z*uHeat*pulse*2.)+vec3(1.,.5,.12)*(max(-vMre.z,0.)*uMouth*4.);`)
        .replace('#include <opaque_fragment>', `float rm=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6); outgoingLight+=uRim*rm*uRimS*(.35+.65*clamp(normal.y*.5+.6,0.,1.))*(.4+diffuseColor.rgb);
        outgoingLight=mix(outgoingLight,vec3(1.,.93,.8)*1.6,uFlash); if(uDis>0.) outgoingLight+=uTint*smoothstep(.1,0.,bn(vBind*4.)*.75+bn(vBind*13.)*.25-uDis)*2.;
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'bossflame' + (low ? 'l' : ''); return m;
  }
  function fireMaterial(X) {
    const U = { uT: X.uT, uFlare: X.uFlare, uFade: { value: 1 }, uFlash: { value: 0 }, uDis: { value: 0 }, uTint: { value: new THREE.Color('#ff7a2a') }, uTintA: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `#include <common>
        #include <skinning_pars_vertex>
        attribute vec4 fl; attribute vec3 fd,fb; uniform float uT; uniform vec3 uFlare; varying vec3 vN,vV,vB; varying vec2 vF; varying float vG;
        void main(){
          #include <skinbase_vertex>
          vec3 objectNormal=normal;
          #include <skinnormal_vertex>
          float t=fl.x, sc=fl.z<.5?uFlare.x:fl.z<1.5?uFlare.y:uFlare.z; vG=fl.z;
          vec3 transformed=fb+(position-fb)*sc*(1.+.14*sin(uT*9.+fl.y*3.)*t);
          transformed+=fd*(sin(uT*7.+fl.y+t*5.)*.6+sin(uT*11.3+fl.y*1.7+t*9.)*.4)*t*t*fl.w*sc;
          vB=transformed; vF=vec2(t,fl.y);
          #include <skinning_vertex>
          vec4 mv=modelViewMatrix*vec4(transformed,1.); vN=normalMatrix*objectNormal; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float uT,uFade,uDis; varying vec3 vN,vV,vB; varying vec2 vF; varying float vG; ${NOISE}
        void main(){ float t=vF.x, ndv=abs(dot(normalize(vN),normalize(vV))), n=bn(vB*5.-vec3(0.,uT*2.6,0.)+vF.y)*.65+bn(vB*13.-vec3(0.,uT*4.,0.))*.35;
          float a=smoothstep(.05,.75,ndv)*(1.-smoothstep(.5,1.,t+(n-.5)*.7))*smoothstep(0.,.1,t);
          vec3 c=mix(vec3(1.,.8,.36)*1.5,vec3(1.,.34,.05)*1.3,smoothstep(.0,.5,t+(n-.5)*.3)); c=mix(c,vec3(.75,.07,.02),smoothstep(.5,1.,t));
          gl_FragColor=vec4(c,a*uFade*(1.-uDis)*(vG<.5?.42:.6)); }` });
    m.userData.U = U; return m;
  }

  /* ---------- poses ---------- */
  const IDLE = { platY: 0, platRx: 0, platRz: 0, wheelH: 0, lean: 0, hipsY: 0, hipsZ: 0, hipsRx: 0, hipsRy: 0, spineRx: -.03, spineRy: 0, chestRx: -.05, chestRy: 0, chestRz: 0, neckRx: 0, headRx: .1, headRy: 0, headRz: 0, jaw: 0,
    R: [-.76, 1.95, .2], Sd: [.06, 1, .03], slide: 0, L: [.44, 1.7, .13], two: 0, eR: [-.8, -.35, -.5], eL: [.85, -.1, -.5], hair: 1, hairRx: 0, heat: 1, mouth: 0, flare: 1, footL: 0, footR: 0, cloak: .04, tas: 0 };
  const POSE = {
    walk: { platRx: .035, spineRx: .06, chestRx: .04, headRx: -.12, R: [-.6, 1.9, .34], Sd: [.05, .82, .57], slide: .25, cloak: .3, hairRx: -.3, flare: 1.2, heat: 1.25, tas: -.12 },
    atk0: { hipsRx: -.08, hipsRy: -.25, spineRx: -.08, spineRy: -.2, chestRy: -.3, headRy: .5, headRx: .12, R: [-.56, 1.86, -.42], Sd: [.16, -.3, .94], slide: -.45, two: 1, eR: [-.7, .1, -.7], eL: [.6, -.6, .2], footR: -.14, platRx: -.03, heat: 1.5, cloak: .12 },
    atk1: { hipsRx: .3, hipsRy: .22, hipsZ: .12, hipsY: -.1, spineRx: .16, spineRy: .16, chestRy: .3, headRy: -.42, headRx: -.2, R: [-.1, 1.62, .84], Sd: [.02, -.44, .9], slide: 1.25, two: 0, L: [.62, 1.75, -.3], eR: [-.8, .2, -.4], eL: [.7, -.2, -.7], footL: .3, platRx: .07, heat: 1.6, flare: 1.4, cloak: .5, hairRx: -.35, tas: -.3 },
    slam0: { platY: .62, wheelH: .52, lean: .3, hipsY: -.16, hipsRx: .1, spineRx: -.16, chestRx: -.14, headRx: .22, R: [-.6, 2.55, .1], Sd: [.05, 1, 0], slide: -.3, L: [.62, 2.3, .2], eL: [.9, -.2, -.4], hair: 1.25, heat: 1.6, flare: 1.3, cloak: -.15, tas: .2 },
    slam1: { platY: -.42, wheelH: 0, lean: .1, hipsY: -.3, hipsRx: .26, spineRx: .16, chestRx: .1, headRx: .05, R: [-.62, 1.66, .3], Sd: [.04, 1, .05], slide: .28, L: [.55, 1.55, .35], eL: [.9, 0, -.4], hair: .8, heat: 2, flare: 1.7, cloak: .45, hairRx: .2, tas: -.35 },
    spec0: { spineRx: -.08, chestRx: -.08, chestRy: .12, headRx: -.1, L: [.26, 2.52, .52], eL: [.75, -.55, .1], heat: 1.3 },
    spec1: { spineRx: -.04, chestRx: -.04, chestRy: .18, headRx: -.2, L: [.05, 2.73, .37], eL: [.75, -.55, .1], heat: 1.7, hair: 1.15 },
    spec2: { spineRx: -.2, chestRx: -.2, headRx: -.4, neckRx: -.12, jaw: .1, L: [.7, 1.9, -.25], eL: [.8, -.2, -.6], heat: 2, hair: 1.3, mouth: .4, cloak: -.1 },
    spec3: { hipsRx: .14, spineRx: .2, chestRx: .16, neckRx: .14, headRx: .32, jaw: .62, L: [.72, 1.78, -.4], eL: [.8, -.1, -.7], R: [-.78, 1.88, .1], Sd: [-.1, 1, -.12], heat: 2.3, hair: 1.25, hairRx: -.3, mouth: 1, flare: 1.5, cloak: .3, platRx: .03 },
    roar0: { hipsY: -.14, hipsRx: .14, spineRx: .16, chestRx: .1, headRx: .3, R: [-.6, 1.7, .25], L: [.4, 1.6, .3], eL: [.8, -.2, -.3], hair: .6, heat: .6, flare: .6 },
    roar1: { hipsRx: -.06, spineRx: -.16, chestRx: -.2, neckRx: -.1, headRx: -.36, jaw: .5, R: [-.66, 3.02, .02], Sd: [-.12, 1, -.06], slide: .15, L: [.78, 1.72, -.2], eR: [-.9, .1, -.4], eL: [.9, -.3, -.4], hair: 1.6, heat: 2.4, flare: 1.6, mouth: .5, cloak: -.2, platY: .05, hairRx: .1 },
    dead: { platY: -.4, platRx: .1, platRz: -.07, wheelH: 0, lean: .95, hipsY: -.82, hipsZ: .1, hipsRx: .3, spineRx: .3, chestRx: .24, chestRz: .1, neckRx: .3, headRx: .5, headRz: .2, jaw: .12, R: [-.42, 1.2, .5], Sd: [.3, .86, .4], slide: .5, L: [.4, .5, .62], eR: [-.9, -.2, -.2], eL: [.9, .2, -.2], hair: .22, heat: .07, flare: .1, cloak: .0, tas: .1 },
  };
  const blend = (P, Q, w) => { if (w <= 0) return; for (const k in Q) { const a = P[k], b = Q[k]; if (typeof b === 'number') P[k] = a + (b - a) * w; else P[k] = [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; } };
  const snap = (x) => x * x * x * (x * (6 * x - 15) + 10), hit = (p, a, b) => { const x = clamp((p - a) / (b - a), 0, 1); return 1 - Math.pow(1 - x, 3); }, ph = (p, a, b) => snap(clamp((p - a) / (b - a), 0, 1));

  function build(low) {
    const key = low ? 'l' : 'h'; if (!GEO[key]) GEO[key] = make(!!low); const { geo, fg } = GEO[key], { B, list } = bones();
    const X = { uT: { value: 0 }, uHeat: { value: 1 }, uMouth: { value: 0 }, uFlare: { value: v3(1, 1, 1) } }, mat = bodyMaterial(!!low, X), fmat = fireMaterial(X);
    const root = new THREE.Group(), mesh = new THREE.SkinnedMesh(geo, mat); mesh.add(B.plat); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; root.add(mesh);
    const fire = new THREE.SkinnedMesh(fg, fmat); fire.frustumCulled = false; fire.bind(mesh.skeleton, mesh.bindMatrix); fire.renderOrder = 3; mesh.add(fire);
    const S = { t: 0, wk: 0, roll: 0, td: 0 }, T1 = v3(), T2 = v3(), T3 = v3(), T4 = v3(), d = v3(), d1 = v3(), d2 = v3(), nn = v3(), pp = v3(), X1 = v3(), Y1 = v3(), Z1 = v3(), S0 = v3(), el = v3(), m4 = new THREE.Matrix4(), qp = new THREE.Quaternion(), qU = new THREE.Quaternion(), qL = new THREE.Quaternion(), qH = new THREE.Quaternion(), qFig = new THREE.Quaternion();
    const basis = (q, x, y, z) => q.setFromRotationMatrix(m4.makeBasis(x, y, z));
    /* two-bone arm: shoulder to a wrist target, elbow toward a hint; the fist can be turned so that its grip runs along zdir */
    const ik = (s, tgt, hint, zdir, sc) => {
      const up = B['armU' + s], lo = B['armL' + s], hd = B['hand' + s], l1 = .5 * sc, l2 = .46 * sc; up.parent.updateWorldMatrix(false, false); up.updateWorldMatrix(false, false); S0.setFromMatrixPosition(up.matrixWorld); d.copy(tgt).sub(S0); const dist = clamp(d.length(), Math.abs(l1 - l2) + 1e-3, (l1 + l2) * .999); d.normalize();
      const cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA); pp.copy(hint).addScaledVector(d, -hint.dot(d)).normalize(); d1.copy(d).multiplyScalar(cosA).addScaledVector(pp, sinA); el.copy(S0).addScaledVector(d1, l1); d2.copy(S0).addScaledVector(d, dist).sub(el).normalize();
      nn.crossVectors(d1, d2); if (nn.lengthSq() < 1e-8) nn.crossVectors(d, pp); nn.normalize(); X1.copy(nn).negate(); Y1.copy(d1).negate(); Z1.crossVectors(X1, Y1); basis(qU, X1, Y1, Z1); up.parent.getWorldQuaternion(qp); up.quaternion.copy(qp.invert()).multiply(qU);
      Y1.copy(d2).negate(); Z1.crossVectors(X1, Y1); basis(qL, X1, Y1, Z1); lo.quaternion.copy(qU).invert().multiply(qL);
      if (zdir) { X1.addScaledVector(zdir, -X1.dot(zdir)).normalize(); Y1.crossVectors(zdir, X1); if (Y1.dot(d2) > 0) { X1.negate(); Y1.negate(); } basis(qH, X1, Y1, zdir); } else qH.copy(qL);
      hd.quaternion.copy(qL).invert().multiply(qH); return qH;
    };
    const GRIP = v3(.0246, -.1845, 0);
    function update(dt, u) {
      const mv = u.mv || 0, act = u.act, a = act && act.d > 0 ? clamp(act.t / act.d, 0, 1) : 0, n = act ? act.n : '';
      if (u.dead) S.td = Math.min(1.7, S.td + dt); else S.td = 0; const dk = S.td / 1.7, live = 1 - smooth(dk * 1.5);
      S.t += dt * live; S.wk += (clamp(mv / 3.4, 0, 1) - S.wk) * Math.min(1, dt * 5); S.roll += mv * dt / WR * live; const t = S.t, wk = S.wk * live;
      const P = Object.assign({}, IDLE), sw = Math.sin(t * .62), br = Math.sin(t * 1.5);
      blend(P, POSE.walk, wk);
      let busy = 0;
      if (n === 'atk') { const w0 = ph(a, 0, .4) * (1 - hit(a, .45, .56)), w1 = hit(a, .45, .56) * (1 - ph(a, .7, 1)); blend(P, POSE.atk0, w0); blend(P, POSE.atk1, w1); busy = Math.max(w0, w1); }
      else if (n === 'slam') { const w0 = ph(a, 0, .38) * (1 - hit(a, .45, .53)), w1 = hit(a, .45, .53) * (1 - ph(a, .68, 1)); blend(P, POSE.slam0, w0); blend(P, POSE.slam1, w1); busy = Math.max(w0, w1); P.platY += w1 * .07 * Math.sin((a - .53) * 60) * Math.exp(-(a - .53) * 22) * (a > .53 ? 1 : 0); }
      else if (n === 'special') { const env = ph(a, 0, .08) * (1 - ph(a, .86, 1)), k1 = Math.exp(-(((a - .17) / .035) ** 2)), k2 = Math.exp(-(((a - .31) / .035) ** 2)), kn = Math.max(k1, k2), w2 = ph(a, .36, .45) * (1 - hit(a, .45, .52)), w3 = hit(a, .45, .52) * (1 - ph(a, .86, 1));
        blend(P, POSE.spec0, env * (1 - w3)); blend(P, POSE.spec1, kn * env); blend(P, POSE.spec2, w2); blend(P, POSE.spec3, w3); P.headRx -= .16 * Math.max(Math.exp(-(((a - .19) / .03) ** 2)), Math.exp(-(((a - .33) / .03) ** 2))); P.headRy += w3 * .42 * Math.sin((a - .5) / .36 * TAU); P.chestRy += w3 * .16 * Math.sin((a - .5) / .36 * TAU); P.jaw += w3 * .05 * Math.sin(a * 90); busy = env; }
      else if (n === 'roar') { const w0 = ph(a, 0, .3) * (1 - hit(a, .36, .46)), w1 = hit(a, .36, .46) * (1 - ph(a, .8, 1)); blend(P, POSE.roar0, w0); blend(P, POSE.roar1, w1); P.platRz += w1 * .012 * Math.sin(a * 150); P.headRz += w1 * .03 * Math.sin(a * 110); P.hair += w1 * .15 * Math.sin(a * 70); busy = Math.max(w0, w1); }
      blend(P, POSE.dead, snap(clamp(dk * 1.15, 0, 1)));
      if (u.dead) { const k = clamp(dk * 1.15, 0, 1); P.platY += .28 * Math.sin(Math.min(1, k * 2.2) * Math.PI) * (k < .46 ? .3 : 0) - .0; P.headRx += .25 * Math.sin(k * Math.PI) * (1 - k); }
      const id = (1 - busy * .8) * live;
      // the dais and its wheels
      const bump = Math.abs(Math.sin(t * 8.5)) * .022 * wk;
      B.plat.position.y = P.platY + bump; B.plat.rotation.set(P.platRx + Math.sin(t * 4.25) * .012 * wk, 0, P.platRz + Math.sin(t * .8) * .004 * id);
      for (let i = 0; i < 5; i++) { const wh = P.wheelH * (1 + .18 * Math.sin(i * 2.4)) + Math.max(0, Math.sin(t * 8.5 + i * 1.9)) * .035 * wk, lift = Math.asin(clamp((wh - B.plat.position.y) / .94, -.9, .9)), sx = Math.sin(WHEELS[i]), out = Math.abs(sx) < .01 ? (dk > 0 ? 1 : 0) : Math.sign(sx);
        B['wa' + i].rotation.set(-lift, WHEELS[i], 0); B['wk' + i].rotation.set(lift - P.platRx * Math.cos(WHEELS[i]), 0, 0); const w = B['ww' + i]; w.rotation.set(0, YAW[i] - WHEELS[i], 0); w.rotateZ(-out * P.lean * (dk > 0 ? 1 + .25 * Math.sin(i * 3.1) : 1)); w.rotateX(S.roll + Math.sin(t * .5 + i) * .05 * id + (n === 'roar' ? smooth((a - .36) / .5) * 9 * (1 - a) : 0)); }
      // the figure
      B.fig.rotation.set(-P.platRx * .6, 0, -P.platRz * .5);
      B.hips.position.set(sw * .028 * id, 1.5 + P.hipsY + br * .006 * id, P.hipsZ); B.hips.rotation.set(P.hipsRx, P.hipsRy + sw * .02 * id, -sw * .025 * id);
      B.spine.rotation.set(P.spineRx + br * .012 * id, P.spineRy, sw * .02 * id); B.chest.rotation.set(P.chestRx + br * .022 * id, P.chestRy, P.chestRz + sw * .012 * id);
      B.neck.rotation.set(P.neckRx - br * .012 * id, P.headRy * .35, 0); B.head.rotation.set(P.headRx, P.headRy * .65 + Math.sin(t * .37) * .11 * id, P.headRz + Math.sin(t * .29 + 1) * .03 * id); B.jaw.rotation.x = P.jaw;
      B.footL.position.z = .04 + P.footL; B.footR.position.z = .04 + P.footR;
      for (let i = 0; i < 4; i++) { const b = B['hf' + i], k = (i + 1) * .5; b.rotation.set(P.hairRx * (.4 + .2 * i) + Math.cos(t * 2.3 + i * 1.1) * .06 * k * live, 0, Math.sin(t * 3.1 + i * .9) * .08 * k * live); b.scale.set(1, i === 0 ? 1 : lerp(1, P.hair, .75) * (1 + .05 * Math.sin(t * 6.3 + i * 2) * live), 1); }
      B.hf0.scale.set(lerp(1, P.hair, .3), P.hair, lerp(1, P.hair, .3));
      for (let i = 0; i < 4; i++) B['cp' + i].rotation.set((i === 0 ? .1 + P.cloak * 1.2 : P.cloak * .8) + Math.sin(t * 1.3 - i * .8) * (.025 + .06 * wk) * live - P.chestRx * (i === 0 ? .8 : 0) - P.spineRx * (i === 0 ? .8 : 0), 0, Math.sin(t * .9 - i * .7) * .02 * live);
      B.tsF.rotation.x = P.tas + Math.sin(t * 1.9) * .02 * id - P.hipsRx * .7; B.tsL.rotation.set(P.tas * .6 - Math.sin(t * 1.7) * .02 * id, Math.PI / 2, 0); B.tsR.rotation.set(P.tas * .6 + Math.sin(t * 1.7 + 1) * .02 * id, -Math.PI / 2, 0);
      for (let i = 0; i < 3; i++) B['sa' + i].rotation.set(P.tas * .7 + Math.sin(t * 2 - i) * .04 * id - (i === 0 ? P.hipsRx * .7 : 0), 0, Math.sin(t * 1.4 - i * .9) * .05 * id);
      // arms: the spear hand first, then the free hand (or both on the shaft)
      root.updateWorldMatrix(true, false); B.plat.updateMatrixWorld(true); const FM = B.fig.matrixWorld, sc = FM.getMaxScaleOnAxis(); B.fig.getWorldQuaternion(qFig);
      const sd = T3.set(P.Sd[0] + Math.sin(t * .7) * .012 * id, P.Sd[1], P.Sd[2] + Math.cos(t * .53) * .012 * id).normalize().applyQuaternion(qFig), grip = T1.set(P.R[0], P.R[1] + br * .012 * id, P.R[2]).applyMatrix4(FM), hint = T2.set(...P.eR).applyQuaternion(qFig);
      let q = ik('R', grip, hint, sd, sc); for (let k = 0; k < 2; k++) { T4.copy(GRIP).multiplyScalar(sc).applyQuaternion(q); q = ik('R', T4.subVectors(grip, T4), hint, sd, sc); }
      B.weapon.position.set(GRIP.x, GRIP.y, GRIP.z + P.slide);
      const lt = T1.set(P.L[0], P.L[1], P.L[2]).applyMatrix4(FM); if (P.two > 0) { T4.set(P.R[0], P.R[1], P.R[2]).applyMatrix4(FM).addScaledVector(sd, .78 * sc); lt.lerp(T4, P.two); }
      T2.set(...P.eL).applyQuaternion(qFig); const zl = P.two > .5 ? T4.copy(sd).negate() : null; q = ik('L', lt, T2, zl, sc); if (zl) { pp.copy(GRIP); pp.x = -pp.x; T3.copy(pp).multiplyScalar(sc).applyQuaternion(q); ik('L', lt.sub(T3), T2, zl, sc); }
      // fire
      X.uT.value += dt * (.15 + .85 * live); X.uHeat.value = P.heat * (1 + .12 * Math.sin(t * 3.3) * live); X.uMouth.value = P.mouth; X.uFlare.value.set(P.flare * lerp(1, P.hair, .6), P.flare * (1 + .25 * wk), P.flare);
    }
    update(0, { mv: 0, act: null, dead: false });
    return { root, mats: [mat, fmat], update };
  }
  return { name: 'Red Boy, the Fire Child', h: 5.1, build, stats: STATS };
})();
