/* ============================================================
   THE CLOUD CRANE ELDER — boss of the Cloud Terrace.
   An immortal crane five metres tall: ink-black neck and bustle, white
   body, crimson crown, an old scholar's brows, sash and jade beads, and
   one leg bound in linen. One skinned mesh, one material, one draw call.
   Every flight feather has its own bone, so the wings really fold and fan.
   ============================================================ */
BOSSES.terrace = (() => {
  const V3 = THREE.Vector3, QT = THREE.Quaternion, v3 = (x, y, z) => new V3(x, y, z), RAD = Math.PI / 180;
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }, fr = (x) => x - Math.floor(x);
  const hsh = (a, b = 0, c = 0) => hash3(a * 1.713 + 3.1, b * 2.377 + 1.7, c * 0.917 + 5.3);

  /* ---------------- bind pose (metres, facing +z, wings spread, every bone unrotated) ---------------- */
  const NK = [[3.02, .55], [3.30, .90], [3.62, 1.10], [3.96, 1.12], [4.26, .98], [4.50, .84], [4.68, .80]], HP = [0, 4.74, .84], JW = [0, 4.705, 1.14];
  const PIV = [0, 2.55, -.15], SH = [.42, 3.12, .28], EL = [1.32, 3.16, .12], WR = [2.42, 3.16, .32], HE = [3.22, 3.14, .18];
  const HIP = [.34, 2.42, -.08], HOCK = [.36, 1.28, -.24], ANK = [.36, .12, -.02], KNOT = [.2, 3.02, 1.06];
  // neck centre line by arc length
  const NP = [...NK.map(p => [0, p[0], p[1]]), HP], NL = [0]; for (let i = 1; i < NP.length; i++) NL.push(NL[i - 1] + Math.hypot(NP[i][1] - NP[i - 1][1], NP[i][2] - NP[i - 1][2]));
  const NLEN = NL[NL.length - 1];
  const cr = (a, b, c, d, t) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  const neckU = (s) => { const L = clamp(s, 0, 1) * NLEN; let i = 0; while (i < NL.length - 2 && NL[i + 1] < L) i++; return i + (L - NL[i]) / (NL[i + 1] - NL[i]) + (s < 0 ? s * 3 : 0); }; // bone-index units
  const neckAt = (s) => { // -> { p, t (tangent), f (front) }
    const u = clamp(neckU(clamp(s, 0, 1)), 0, NP.length - 1.0001), i = Math.floor(u), f = u - i, P = (k) => NP[clamp(k, 0, NP.length - 1)], a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    const y = cr(a[1], b[1], c[1], d[1], f), z = cr(a[2], b[2], c[2], d[2], f), e = .01, y2 = cr(a[1], b[1], c[1], d[1], f + e), z2 = cr(a[2], b[2], c[2], d[2], f + e), l = Math.hypot(y2 - y, z2 - z) || 1, ty = (y2 - y) / l, tz = (z2 - z) / l;
    const ex = s < 0 ? s * NLEN : 0; return { p: [0, y + ty * ex, z + tz * ex], t: [0, ty, tz], f: [0, -tz, ty] };
  };
  const neckR = (s) => lerp(.37, .165, Math.pow(clamp(s, 0, 1), .75)) + Math.max(0, -s) * .5;

  /* ---------------- shared detail textures: one atlas of four tiling columns ---------------- */
  let TEX = null;
  const textures = () => {
    if (TEX) return TEX; const S = 256, hm = new Float32Array(S * S), al = new Uint8Array(S * S * 4), nm = new Uint8Array(S * S * 4), W = S / 4;
    const H = (c, x, y) => { // height and albedo for column c, x and y in 0..1
      if (c === 0) { const s = Math.abs(x - .5) * 2, ph = y * 10 - s * 3.4, k = Math.floor(ph), w = .5 + .5 * Math.cos(TAU * ph), split = hsh(k, x < .5 ? 1 : 2, 7) < .16 ? 1 : 0, edge = sm(s / .12), ra = Math.exp(-(s / .07) * (s / .07));
        const h = ra * 1.1 + edge * (.35 * w - split * .5 * Math.pow(1 - w, 3)) - .25 * s * s; return [h, .88 + .12 * w * edge + ra * .1 - split * .2 * Math.pow(1 - w, 2) * edge]; }
      if (c === 1) { const r = Math.floor(y * 6), cx = fr(x * 2 + (r & 1) * .5), cy = fr(y * 6), d = (1 - Math.pow(Math.abs(2 * cx - 1), 4)) * (1 - Math.pow(Math.abs(2 * cy - 1), 3)); return [d * .9, .62 + .38 * Math.pow(d, .6)]; }
      if (c === 2) { const a = Math.sin(TAU * x * 14), b = Math.sin(TAU * y * 28), w = a * b; return [.14 * w + .1 * Math.sin(TAU * y * 3), .95 + .05 * w]; }
      const n = noise3(x * 30, y * 5, 3.3), g = noise3(x * 9, y * 9, 8.1); return [.16 * n + .1 * g, .93 + .07 * n];
    };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = x / W | 0, r = H(c, (x - c * W + .5) / W, (y + .5) / S), q = (x + y * S) * 4, a = clamp(r[1], 0, 1) * 255; hm[x + y * S] = r[0]; al[q] = al[q + 1] = al[q + 2] = a; al[q + 3] = 255; }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = x / W | 0, x0 = Math.max(c * W, x - 1), x1 = Math.min(c * W + W - 1, x + 1), dx = (hm[x1 + y * S] - hm[x0 + y * S]) * 1.5, dy = (hm[x + ((y + 1) % S) * S] - hm[x + ((y + S - 1) % S) * S]) * 1.5, l = Math.hypot(dx, dy, 1), q = (x + y * S) * 4; nm[q] = (-dx / l * .5 + .5) * 255; nm[q + 1] = (-dy / l * .5 + .5) * 255; nm[q + 2] = (1 / l * .5 + .5) * 255; nm[q + 3] = 255; }
    const mk = (d) => { const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    return TEX = { map: mk(al), nrm: mk(nm) };
  };
  const tri = (x) => Math.abs(fr(x) * 2 - 1), UC = (c, x) => (c + .08 + .84 * clamp(x, 0, 1)) * .25; // column c of the atlas

  /* ---------------- palette (linear) ---------------- */
  const WT = H('#f6f1e6'), WM = H('#d2d6de'), WR0 = H('#6c7890'), IK = H('#15171f'), IKT = H('#2d3550'), IK0 = H('#06070a'), RED = H('#c4141c'), RED2 = H('#7c0c12'), HORN0 = H('#3d4234'), HORN1 = H('#8d8a5c'), HORN2 = H('#e2d8ae');
  const SLATE = H('#2c2f36'), SLATE2 = H('#5a5d62'), SCAR = H('#a88078'), LINEN = H('#cdbf9f'), LINEN2 = H('#8a7758'), STAIN = H('#6e3a2c'), SILK = H('#2b39a6'), SILK2 = H('#141a5a'), GOLD = H('#e0b04a'), JADE = H('#57b68a'), JADE2 = H('#2c7a5c'), JADE3 = H('#a8dcc0'), PINK = H('#7a2a30');
  const plume = (k, t, s, v) => { // k: 0 white .. 1 ink, t along, s across
    const a = sm((t - .42) / .46), e = 1 - .16 * s * s, w = mix(mix(WR0, WM, sm(t / .5)), WT, a), tip = Math.max(sm((t - .78) / .22), sm((Math.abs(s) - .7) / .3) * .6) * .5, b = mix(mix(IK0, IK, a), IKT, tip);
    const c = mix(w, b, k), g = e * (1 + v * .1); return [c[0] * g * (1 + v * .03), c[1] * g, c[2] * g * (1 - v * .04)];
  };

  /* ---------------- geometry ---------------- */
  const CACHE = {};
  function makeGeo(low) {
    const sq0 = SQ; SQ = 1;
    const D = low ? { np: 8, ns: 10, nt: 4, fnu: 2, fnv: 4, cov: 1, bodyS: .21, neckK: .68, bnv: 2, cellB: .13, cellH: .034, cellF: .052, beads: 20, bseg: 6, tube: 7 }
      : { np: 10, ns: 13, nt: 5, fnu: 4, fnv: 7, cov: 2, bodyS: .135, neckK: 1, bnv: 3, cellB: .085, cellH: .0215, cellF: .032, beads: 26, bseg: 8, tube: 10 };
    /* bones */
    const spec = [['root', null, [0, 0, 0]], ['body', 'root', PIV], ['tail', 'body', [0, 2.5, -1.25]]];
    NK.forEach((p, i) => spec.push(['n' + i, i ? 'n' + (i - 1) : 'body', [0, p[0], p[1]]]));
    spec.push(['head', 'n6', HP], ['jaw', 'head', JW], ['browL', 'head', [.15, 4.9, .9]], ['browR', 'head', [-.15, 4.9, .9]], ['beard', 'jaw', [0, 4.6, 1.06]]);
    for (const c of ['a', 'b']) for (let i = 0; i < 3; i++) spec.push(['s' + c + i, i ? 's' + c + (i - 1) : 'n0', [KNOT[0] + (c === 'a' ? .05 : -.07), KNOT[1] - .04 - i * .38, KNOT[2] + .03]]);
    spec.push(['pend', 'n0', [0, 2.52, 1.16]]);
    const mx = (p, s) => [p[0] * s, p[1], p[2]];
    const flight = []; // left wing flight feathers: { seg, R, d, L, W, kind, u }
    for (let k = 0; k < D.nt; k++) { const u = (k + .5) / D.nt, f = .16 + .84 * u, a = lerp(-.3, -.05, u); flight.push({ seg: 0, kind: 2, u, R: [lerp(SH[0], EL[0], f), lerp(SH[1], EL[1], f), lerp(SH[2], EL[2], f)], a, L: lerp(1.15, 1.85, u), W: .23 }); }
    for (let k = 0; k < D.ns; k++) { const u = (k + .5) / D.ns, a = lerp(-.03, .2, u); flight.push({ seg: 1, kind: 1, u, R: [lerp(EL[0], WR[0], u), lerp(EL[1], WR[1], u), lerp(EL[2], WR[2], u)], a, L: lerp(1.34, 1.2, u), W: .2 * 11 / D.ns * (low ? 1.12 : 1.18) }); }
    for (let k = 0; k < D.np; k++) { const u = (k + .5) / D.np, a = lerp(.24, 1.4, Math.pow(u, 1.1)); flight.push({ seg: 2, kind: 0, u, R: [lerp(WR[0], HE[0], u), lerp(WR[1], HE[1], u), lerp(WR[2], HE[2], u)], a, L: lerp(1.18, 1.46, Math.sin(u * 2.5)), W: lerp(.19, .14, u) * (low ? 1.2 : 1) }); }
    for (const f of flight) { const l = Math.hypot(Math.sin(f.a), .05, Math.cos(f.a)); f.d = [Math.sin(f.a) / l, -.05 / l, -Math.cos(f.a) / l]; }
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      spec.push(['tib' + S, 'root', mx(HIP, s)], ['tar' + S, 'tib' + S, mx(HOCK, s)], ['foot' + S, 'tar' + S, mx(ANK, s)], ['toe' + S, 'foot' + S, mx([.36, .1, .1], s)]);
      spec.push(['wg' + S, 'body', mx(SH, s)], ['hu' + S, 'wg' + S, mx(SH, s)], ['fo' + S, 'hu' + S, mx(EL, s)], ['ha' + S, 'fo' + S, mx(WR, s)]);
      flight.forEach((f, i) => spec.push(['f' + S + i, ['hu', 'fo', 'ha'][f.seg] + S, mx(f.R, s)]));
    }
    spec.push(['rag', 'tarL', [.46, .78, -.1]]);
    const idx = {}, pos = {}, W = {}; spec.forEach((b, i) => { idx[b[0]] = i; pos[b[0]] = b[2]; W[b[0]] = new THREE.Matrix4().makeTranslation(b[2][0], b[2][1], b[2][2]); });
    const out = new MeshOut(); out.UV = [];
    const loc = (b, p) => [p[0] - pos[b][0], p[1] - pos[b][1], p[2] - pos[b][2]];
    const pushW = (w) => { if (typeof w === 'number') { out.SI.push(w, 0, 0, 0); out.SW.push(1, 0, 0, 0); return; } let s = 0, n = Math.min(4, w.length); for (let i = 0; i < n; i++) s += w[i][1]; for (let i = 0; i < 4; i++) { out.SI.push(i < n ? w[i][0] : 0); out.SW.push(i < n ? w[i][1] / s : 0); } };

    /* a sheet of nu x nv quads. fn(u,v) -> [x,y,z]; at(u,v,p) -> [r,g,b, metal, rough, emi, U, V]; w: bone index, or w(u,v,p) -> [[index, weight]..] */
    const ta = v3(), tb = v3(), tn = v3();
    const sheet = (nu, nv, fn, at, w, o = {}) => {
      const base = out.n, n1 = nu + 1, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(fn(i / nu, j / nv));
      const G = (i, j) => P[(o.wrap ? (i + nu) % nu : clamp(i, 0, nu)) + clamp(j, 0, nv) * n1];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const p = P[i + j * n1], a = G(i + 1, j), b = G(i - 1, j), c = G(i, j + 1), d = G(i, j - 1); ta.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); tb.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]); tn.crossVectors(ta, tb);
        if (tn.lengthSq() < 1e-12) { if (o.n) tn.set(o.n[0], o.n[1], o.n[2]); else tn.set(0, 1, 0); } tn.normalize(); if (o.flip) tn.negate();
        const q = at(i / nu, j / nv, p); out.P.push(p[0], p[1], p[2]); out.N.push(tn.x, tn.y, tn.z); out.C.push(q[0], q[1], q[2]); out.M.push(q[3], q[4], q[5]); out.F.push(0, 0, 0); out.UV.push(q[6], q[7]); pushW(typeof w === 'function' ? w(i / nu, j / nv, p) : w);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = base + i + j * n1, r = q + n1; if (o.flip) out.I.push(q, r, q + 1, q + 1, r, r + 1); else out.I.push(q, q + 1, r, q + 1, r + 1, r); }
    };
    /* one feather: root R, direction d, facing n, length L, half width Wd.
       o: nu nv lift curl camber pitch tip(0 round .. 1 pointed) k(ink, number or fn(t)) v(variation) rough w uvr */
    const fd = v3(), fnn = v3(), fs = v3();
    const feather = (R, d, n, L, Wd, o = {}) => {
      fd.set(d[0], d[1], d[2]).normalize(); fnn.set(n[0], n[1], n[2]); fnn.addScaledVector(fd, -fnn.dot(fd)).normalize(); fs.crossVectors(fd, fnn);
      const pt = o.pitch || 0, cp = Math.cos(pt), sp = Math.sin(pt), nx = fnn.x * cp + fs.x * sp, ny = fnn.y * cp + fs.y * sp, nz = fnn.z * cp + fs.z * sp, sx = fs.x * cp - fnn.x * sp, sy = fs.y * cp - fnn.y * sp, sz = fs.z * cp - fnn.z * sp, dx = fd.x, dy = fd.y, dz = fd.z;
      const nu = o.nu || 2, nv = o.nv || 3, lift = o.lift ?? .12, curl = o.curl ?? .2, cam = o.camber ?? .25, tip = o.tip ?? .25, ts = lerp(.62, .3, tip), v = o.v ?? 0, kf = o.k || 0, rg = o.rough, uvr = Math.max(2.4, (o.uvr || 3.4) * L), wf = o.w, c2 = o.c2;
      sheet(nu, nv, (u, vv) => {
        const t = 1 - Math.pow(1 - vv, 1.45), s = u * 2 - 1, q = t < ts ? 0 : (t - ts) / (1 - ts), w = Wd * lerp(.4, 1, sm(t / .28)) * Math.max(.1, Math.pow(Math.sqrt(Math.max(0, 1 - q * q)), 1 + tip * 1.4)) * (1 - tip * .25 * t), a = t * L, h = L * (lift * t - curl * t * t) - cam * w * s * s;
        return [R[0] + dx * a + sx * s * w + nx * h, R[1] + dy * a + sy * s * w + ny * h, R[2] + dz * a + sz * s * w + nz * h, t];
      }, (u, vv, p) => { const t = p[3], s = u * 2 - 1, k = typeof kf === 'function' ? kf(t, s) : kf, c = c2 ? c2(t, s, k) : plume(k, t, s, v); return [c[0], c[1], c[2], 0, rg ?? lerp(.74, .5, k), c[3] || 0, UC(0, u), t * uvr]; },
        typeof wf === 'function' ? (u, vv, p) => wf(p[3], p) : wf, { n: [nx, ny, nz] });
    };
    /* SDF layer through the shared mesher, then recoloured: shade(x,y,z, nx,ny,nz, ao) -> [r,g,b, metal, rough, emi, U, V] */
    const solid = (prims, o, shade) => {
      const L = { prims, m: { col: [1, 1, 1], metal: 0, rough: .6, emi: 0 }, k: o.k ?? .04, cell: o.cell, sig: o.sig || .06 }, a = out.n; meshLayer(L, W, idx, out);
      for (let i = a; i < out.n; i++) { const x = out.P[i * 3], y = out.P[i * 3 + 1], z = out.P[i * 3 + 2], nx = out.N[i * 3], ny = out.N[i * 3 + 1], nz = out.N[i * 3 + 2], h = o.ao || .04, ao = clamp(L.f(x + nx * h, y + ny * h, z + nz * h) / h, 0, 1) * .6 + clamp(L.f(x + nx * h * 3, y + ny * h * 3, z + nz * h * 3) / (h * 3), 0, 1) * .4;
        const q = shade(x, y, z, nx, ny, nz, ao), g = lerp(.36, 1, ao); out.C[i * 3] = q[0] * g; out.C[i * 3 + 1] = q[1] * g; out.C[i * 3 + 2] = q[2] * g; out.M[i * 3] = q[3]; out.M[i * 3 + 1] = q[4]; out.M[i * 3 + 2] = q[5]; out.UV.push(q[6], q[7]); }
      return L;
    };
    const Cw = (b, a, e, ra, rb, o) => C(b, loc(b, a), loc(b, e), ra, rb, o), Ew = (b, c, r, o) => E(b, loc(b, c), r, o);

    /* ---- body under the feathers ---- */
    const bodyPrims = [Ew('body', [0, 2.7, -.2], [.7, .7, 1.14], { rot: [-.22, 0, 0] }), Ew('body', [0, 2.82, .42], [.58, .59, .55]), Ew('body', [0, 2.56, -1.02], [.36, .33, .5]), Cw('body', [0, 2.92, .46], [0, 3.14, .7], .37, .33)];
    for (const [S, s] of [['L', 1], ['R', -1]]) bodyPrims.push(Cw('tib' + S, [.36 * s, 2.4, -.1], [.385 * s, 1.74, -.17], .27, .12, { s: .1 }));
    const BL = solid(bodyPrims, { cell: D.cellB, k: .12, sig: .1, ao: .08 }, (x, y, z, nx, ny, nz, ao) => [.5, .52, .58, 0, .8, 0, UC(3, tri(x * 2 + z * 2)), y * 2]);
    const fBody = BL.f, bodyPos = bodyPrims;
    const wBody = (x, y, z) => { const acc = []; let s = 0; for (const p of bodyPos) { const w = Math.exp(-Math.max(0, p.f(x, y, z) + .01) / .1); if (w > .01) { const j = idx[p.b], e = acc.find(q => q[0] === j); if (e) e[1] = Math.max(e[1], w); else acc.push([j, w]); } } return acc.length ? acc.sort((a, b) => b[1] - a[1]) : idx.body; };
    const neckD = (x, y, z) => { let m = 9; for (let i = 0; i <= 12; i++) { const s = i / 12, q = neckAt(s).p, d = Math.hypot(x, y - q[1], z - q[2]) - neckR(s); if (d < m) m = d; } return m; };
    const grad = (f, x, y, z, e = .02) => { const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(g[0], g[1], g[2]) || 1; return [g[0] / l, g[1] / l, g[2] / l]; };

    /* ---- neck tube, then its feathers ---- */
    const nW = (s) => { const u = neckU(s) - .5, i = Math.floor(u), f = u - i, nm = (k) => k < 0 ? idx.body : k > 6 ? idx.head : idx['n' + k]; return [[nm(i), 1 - f], [nm(i + 1), f]]; };
    const nPt = (s, th, r) => { const q = neckAt(s), c = Math.cos(th), sn = Math.sin(th); return [q.p[0] + c * r, q.p[1] + sn * q.f[1] * r, q.p[2] + sn * q.f[2] * r]; };
    const nInk = (s, th, v) => { const k = sm((s - .35 - v * .05) / .05), back = -Math.sin(th), nape = sm((back - lerp(1.15, -.15, sm((s - .5) / .5))) / .25); return k * (1 - nape); };
    { const SL = {}; sheet(D.tube, low ? 14 : 22, (u, v) => { const s = lerp(-.12, 1.02, v); SL[v] = s; return [...nPt(s, u * TAU, neckR(s) - .035), s]; }, (u, v, p) => { const k = nInk(p[3], u * TAU, 0), c = mix([.34, .36, .42], [.02, .02, .03], k); return [c[0], c[1], c[2], 0, .8, 0, UC(3, tri(u * 3)), v * 6]; }, (u, v, p) => nW(p[3]), { wrap: 1, flip: 1 }); }
    const SASH0 = .075, SASH1 = .2;
    { let s = .99, row = 0; while (s > -.1) {
        const L = lerp(.17, .46, Math.pow(1 - s, .8)) * (s < SASH0 ? 1.75 : 1), r = neckR(s), n = Math.max(7, Math.round(TAU * r / (lerp(.085, .15, 1 - s) / D.neckK))), q = neckAt(s), inS = s > SASH0 - .01 && s < SASH1;
        if (!inS) for (let i = 0; i < n; i++) { const th = (i + (row & 1) * .5 + hsh(row, i, 1) * .3) / n * TAU, v = hsh(row, i, 2) * 2 - 1, R = nPt(s, th, r - .02), c = Math.cos(th), sn = Math.sin(th), nr = [c, sn * q.f[1], sn * q.f[2]], k = nInk(s, th, v), ruff = s < SASH0;
          if (ruff && sn < -.3) continue; // the back of the ruff would only dive into the shoulders
          feather(R, [-q.t[0] + nr[0] * .12 + v * .1 * c, -q.t[1] + nr[1] * .12 - (ruff ? .5 : 0), -q.t[2] + nr[2] * .12 + (ruff ? .25 * sn : 0)], nr, L * (1 + v * .15), L * (ruff ? .2 : .3) * (1 + .5 * s), { nv: ruff ? D.bnv + 1 : D.bnv, lift: ruff ? .3 : .26, curl: ruff ? .34 : .2, tip: ruff ? .75 : .45, k, v, w: (t) => nW(s - t * L * .8 / NLEN), camber: .3 }); }
        s -= L * (s < SASH0 ? .2 : .36) / NLEN / (low ? .8 : 1); row++; } }

    /* ---- body contour feathers: rows from breast to rump, each row half a step round from the last ---- */
    { const cx = 0, cy = 2.7, cz = -.2, ax = .7, ay = .7, az = 1.14, step = D.bodyS; let row = 0;
      for (let ph = .2; ph < Math.PI - .12; ph += step / .82, row++) { const n = Math.max(5, Math.round(TAU * Math.sin(ph) * .7 / step));
        for (let i = 0; i < n; i++) { const th = (i + (row & 1) * .5 + (hsh(row, i, 3) - .5) * .35) / n * TAU, v = hsh(row, i, 4) * 2 - 1; let dx = Math.sin(ph) * Math.cos(th) * ax, dy = Math.sin(ph) * Math.sin(th) * ay, dz = Math.cos(ph) * az; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
          let t = .25; for (let k = 0; k < 40; k++) { const f = fBody(cx + dx * t, cy + dy * t, cz + dz * t); if (f > -.004) break; t += Math.max(-f, .012); }
          const x = cx + dx * t, y = cy + dy * t, z = cz + dz * t; if (neckD(x, y, z) < .1) continue; const w = wBody(x, y, z); if (typeof w !== 'number' && w[0][0] !== idx.body) continue;
          const n3 = grad(fBody, x, y, z), fl = [0, -.42 - .5 * sm(z), -1], dn = fl[1] * n3[1] + fl[2] * n3[2], d = [-n3[0] * dn + v * .08, fl[1] - n3[1] * dn, fl[2] - n3[2] * dn], back = sm((n3[1] - .35) / .4) * sm((.3 - z) / .5), L = lerp(.36, .58, sm((.5 - z) / 1.4)) * (1 + back * .7) * (1 + v * .12) * (low ? 1.35 : 1);
          feather([x - n3[0] * .02, y - n3[1] * .02, z - n3[2] * .02], d, n3, L, L * lerp(.3, .22, back) * (low ? 1.15 : 1), { nv: D.bnv, lift: .24, curl: lerp(.36, .3, back), tip: .2 + back * .3, k: back > .3 ? (t, q) => sm((t - .86 + q * q * .1) / .1) * .75 * back : 0, v, w, camber: .34 }); } } }
    /* thigh "trousers" */
    for (const [S, s] of [['L', 1], ['R', -1]]) { const a = [.36 * s, 2.4, -.1], e = [.385 * s, 1.74, -.17], ax = v3(e[0] - a[0], e[1] - a[1], e[2] - a[2]).normalize(), e1 = v3(1, 0, 0).addScaledVector(ax, -ax.x).normalize(), e2 = v3().crossVectors(ax, e1); let row = 0;
      for (let v = .2; v < 1.02; v += low ? .21 : .14, row++) { const r = lerp(.27, .12, v), n = Math.max(6, Math.round(TAU * r / (low ? .16 : .11))); for (let i = 0; i < n; i++) { const th = (i + (row & 1) * .5) / n * TAU, c = Math.cos(th), sn = Math.sin(th), nr = [e1.x * c + e2.x * sn, e1.y * c + e2.y * sn, e1.z * c + e2.z * sn], R = [lerp(a[0], e[0], v) + nr[0] * r, lerp(a[1], e[1], v) + nr[1] * r, lerp(a[2], e[2], v) + nr[2] * r], vr = hsh(row, i, 5 + s) * 2 - 1, L = lerp(.36, .3, v) * (1 + vr * .15);
          if (v < .45 && nr[0] * s < -.2) continue; feather(R, [ax.x + nr[0] * .1, ax.y + nr[1] * .1, ax.z + nr[2] * .1], nr, L, L * .3, { nv: D.bnv, lift: .25, curl: .2, tip: .5, k: 0, v: vr, w: v < .4 ? wBody(R[0], R[1], R[2]) : idx['tib' + S] }); } } }
    /* tail fan under the bustle */
    for (let i = 0; i < 9; i++) { const a = (i - 4) / 4 * .55; feather([Math.sin(a) * .2, 2.5 - Math.abs(a) * .1, -1.3], [Math.sin(a) * .8, -.32, -Math.cos(a)], [0, 1, .2], .8 - Math.abs(a) * .3, .15, { nu: 2, nv: D.bnv + 1, lift: .05, curl: .1, tip: .3, k: 0, v: hsh(i, 9) - .5, w: idx.tail, pitch: .2 }); }

    /* ---- wings ---- */
    const armR = [[.12, .1], [.095, .075], [.065, .03]], SEG = [[SH, EL], [EL, WR], [WR, HE]];
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      SEG.forEach(([a, b], k) => sheet(low ? 5 : 7, 3, (u, v) => { const r = lerp(armR[k][0], armR[k][1], v), t = lerp(-.06, 1.04, v), th = u * TAU * s; return [(lerp(a[0], b[0], t)) * s, lerp(a[1], b[1], t) + Math.cos(th) * r * .8, lerp(a[2], b[2], t) + Math.sin(th) * r + .02]; }, (u, v) => [WM[0] * .8, WM[1] * .8, WM[2] * .82, 0, .75, 0, UC(0, tri(u * 2)), v * 3], idx[['hu', 'fo', 'ha'][k] + S], { wrap: 1 }));
      flight.forEach((f, i) => { const b = idx['f' + S + i], R = mx(f.R, s), d = mx(f.d, s), up = [0, 1, 0], dn = [0, -1, 0], v = hsh(i, 11) * 2 - 1, O = (a, y) => [R[0] - d[0] * a, R[1] + y, R[2] - d[2] * a], pit = .16 * s;
        const ink = f.kind === 0 ? (t) => sm((t - .6) / .3) * .94 : 1;
        feather(R, d, up, f.L, f.W, { nu: D.fnu, nv: D.fnv, lift: .0, curl: f.kind === 2 ? .2 : .07, camber: .3, tip: f.kind === 0 ? .8 : f.kind === 2 ? .7 : .12, pitch: pit, k: ink, v, w: b, rough: f.kind ? .38 : undefined, uvr: 3.2 });
        const nx = flight[i + 1] && flight[i + 1].seg === f.seg ? flight[i + 1] : null;
        for (let h = 0; h < D.cov; h++) { // coverts: this feather, and one halfway to the next
          let R2 = R, d2 = d, L = f.L; if (h) { if (!nx) continue; const Rn = mx(nx.R, s), dq = mx(nx.d, s); R2 = [(R[0] + Rn[0]) / 2, (R[1] + Rn[1]) / 2, (R[2] + Rn[2]) / 2]; d2 = [(d[0] + dq[0]) / 2, (d[1] + dq[1]) / 2, (d[2] + dq[2]) / 2]; L = (f.L + nx.L) / 2; }
          const O2 = (a, y) => [R2[0] - d2[0] * a, R2[1] + y, R2[2] - d2[2] * a], vv = hsh(i, h, 12) * 2 - 1, cw = f.W * (D.cov === 1 ? 1.25 : .8), gk = f.kind === 2 ? (t) => .0 : 0;
          if (!h) feather(O2(.03, .035), d2, up, L * .5, cw * 1.3, { nv: D.bnv + 1, lift: .03, curl: .05, tip: .25, pitch: pit * .6, k: gk, v: vv, w: b, camber: .3 });
          if (D.cov === 1 || h) feather(O2(.11 + vv * .02, .06), d2, up, L * .34 * (1 + vv * .22), cw * 1.5, { nv: D.bnv, lift: .04, curl: .08, tip: .15, pitch: pit * (.4 + vv * .5), k: 0, v: -vv, w: b, camber: .4 });
          if (!h) feather(O2(.17 - vv * .02, .075), d2, up, L * .24 * (1 - vv * .25), cw * 1.5, { nv: 2, lift: .05, curl: .12, tip: .15, pitch: pit * (.3 - vv * .5), k: 0, v: vv * .7, w: b, camber: .4 });
          if (!low && h) feather(O2(.235, .07), d2, [0, 1, .5], L * .17, cw * 1.4, { nv: 2, lift: .1, curl: .3, tip: .2, pitch: pit * .3, k: 0, v: -vv * .6, w: b, camber: .4 });
          feather(O2(.05, -.035), d2, dn, L * .46, cw, { nv: D.bnv, lift: .03, curl: .05, tip: .25, pitch: -pit * .6, k: 0, v: vv - .5, w: b });
          if (!h) feather(O2(.16, -.07), d2, dn, L * .28, cw * 1.5, { nv: 2, lift: .05, curl: .1, tip: .2, pitch: -pit * .4, k: 0, v: -vv - .4, w: b });
        } });
    }

    /* ---- legs: scaled shanks, feet, and the bound left leg ---- */
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      const A = [lerp(HIP[0], HOCK[0], .5) * s, lerp(HIP[1], HOCK[1], .5), lerp(HIP[2], HOCK[2], .5)], K = mx(HOCK, s), F = mx(ANK, s), tb = idx['tib' + S], tr = idx['tar' + S];
      sheet(D.tube, low ? 10 : 16, (u, v) => { const k = v < .34 ? v / .34 : (v - .34) / .66, a = v < .34 ? A : K, b = v < .34 ? K : F, th = u * TAU, kn = Math.exp(-Math.pow((v - .34) / .05, 2)), r = (v < .34 ? lerp(.1, .082, k) : lerp(.078, .07, k) + sm((k - .88) / .12) * .02) + kn * .04 + (Math.sin(th) < 0 ? kn * .02 : 0); return [lerp(a[0], b[0], k) + Math.cos(th) * r, lerp(a[1], b[1], k), lerp(a[2], b[2], k) + Math.sin(th) * r * 1.08, v]; },
        (u, v, p) => { const n = noise3(p[0] * 9, p[1] * 7, p[2] * 9), sc = s > 0 ? sm((noise3(p[0] * 5 + 3, p[1] * 2.2, p[2] * 5) - .52) / .1) * sm((v - .02) / .1) : 0, c = mix(mix(SLATE, SLATE2, n * .7 + Math.exp(-Math.pow((v - .34) / .07, 2)) * .4), SCAR, sc * .8); return [c[0], c[1], c[2], 0, lerp(.5, .75, sc), 0, UC(1, tri(u * 2)), v * 5]; },
        (u, v) => { const f = sm((v - .3) / .08); return [[tb, 1 - f], [tr, f]]; }, { wrap: 1, flip: 1 });
      const toe = 'toe' + S, ft = 'foot' + S, P = [], T0 = [.36 * s, .07, .0];
      const toeTo = (b, e, r0, r1) => { P.push(Cw(b, T0, e, r0, r1), Ew(b, [lerp(T0[0], e[0], .5), .065, lerp(T0[2], e[2], .5)], [.05, .04, .06]), Cw(b, e, [e[0] + (e[0] - T0[0]) * .2, .0, e[2] + (e[2] - T0[2]) * .2], r1 * .95, .008, { claw: 1 })); };
      toeTo(toe, [.36 * s, .04, .74], .055, .034); toeTo(toe, [(.36 - .3) * s, .04, .52], .05, .032); toeTo(toe, [(.36 + .34) * s, .04, .5], .05, .032); toeTo(ft, [(.36 - .06) * s, .045, -.3], .045, .03); P.push(Cw(ft, F, T0, .075, .07), Ew(ft, [.36 * s, .06, -.01], [.09, .055, .1]));
      const claws = P.filter(p => p.claw);
      solid(P, { cell: D.cellF, k: .03, sig: .05, ao: .03 }, (x, y, z, nx, ny, nz) => { let cl = 9; for (const p of claws) cl = Math.min(cl, p.f(x, y, z)); const k = sm((.012 - cl) / .012), n = noise3(x * 14, y * 14, z * 14), c = mix(mix(SLATE, SLATE2, n * .6 + Math.max(0, ny) * .3), [.02, .02, .025], k); return [c[0], c[1], c[2], 0, lerp(.55, .22, k), 0, UC(k > .5 ? 3 : 1, tri(x * 5 + y * 3)), z * 6]; });
    }
    { // linen binding on the left shank, wound in overlapping turns, with a knot and two loose ends
      const K = HOCK, F = ANK, tr = idx.tarL, turns = 7, v0 = .2, v1 = .74;
      sheet(D.tube, low ? 14 : 28, (u, v) => { const k = lerp(v0, v1, v) + (u - .5) * .035, th = u * TAU, w = fr(v * turns + u), r = .087 + (1 - w) * .017 + .004 * Math.sin(th * 5 + v * 30); return [lerp(K[0], F[0], k) + Math.cos(th) * r, lerp(K[1], F[1], k), lerp(K[2], F[2], k) + Math.sin(th) * r * 1.06, w]; },
        (u, v, p) => { const n = noise3(p[0] * 12, p[1] * 12, p[2] * 12), st = sm((noise3(p[0] * 4 + 9, p[1] * 3, p[2] * 4) - .55) / .12), c = mix(mix(LINEN, LINEN2, n * .5 + (1 - p[3]) * .15 + sm((p[3] - .9) / .1) * .5), STAIN, st * .7); return [c[0], c[1], c[2], 0, .92, 0, UC(2, u * 2 % 1), v * 9]; }, tr, { wrap: 1, flip: 1 });
      const kp = [.36 + .1, lerp(K[1], F[1], v0 + .03), lerp(K[2], F[2], v0) - .02];
      sheet(6, 4, (u, v) => { const th = u * TAU, ph = v * Math.PI; return [kp[0] + Math.sin(ph) * Math.cos(th) * .04, kp[1] + Math.cos(ph) * .05, kp[2] + Math.sin(ph) * Math.sin(th) * .05]; }, () => [LINEN2[0], LINEN2[1], LINEN2[2], 0, .92, 0, UC(2, .5), 0], tr, { wrap: 1, flip: 1 });
      for (let e = 0; e < 2; e++) sheet(2, 5, (u, v) => { const L = e ? .34 : .5, x = (u - .5) * .09 * (1 - v * .3); return [kp[0] + .02 + v * (e ? .1 : .04) + Math.sin(v * 5) * .012, kp[1] - v * L, kp[2] + x + (e ? .03 : -.03) - v * .08 * (e ? 1 : -.4)]; }, (u, v, p) => { const n = noise3(p[1] * 20, p[2] * 20, e), c = mix(LINEN, LINEN2, n * .5 + sm((v - .8) / .2) * .5); return [c[0], c[1], c[2], 0, .92, 0, UC(2, u), v * 3]; }, (u, v) => [[tr, 1 - sm(v * 2.5)], [idx.rag, sm(v * 2.5)]]);
    }

    /* ---- head: skull, spear beak, crown, brows; then the lower mandible; then the eyes ---- */
    const hl = (p) => [p[0], p[1] - HP[1], p[2] - HP[2]];
    const crownP = E('head', [0, .152, .13], [.106, .05, .168], { s: .045 }), beakP = C('head', [0, -.005, .32], [0, -.15, 1.37], .074, .016, { s: .03 }), culm = C('head', [0, .045, .3], [0, -.132, 1.3], .036, .012, { s: .025 });
    const brows = [1, -1].map(s => C('head', [.088 * s, .1, .36], [.164 * s, .152, .1], .027, .022, { s: .018 }));
    const HL = solid([E('head', [0, .06, .12], [.155, .15, .2]), E('head', [0, -.02, -.03], [.13, .14, .14]), C('head', [0, .035, .24], [0, 0, .42], .11, .075), E('head', [0, -.055, .19], [.1, .08, .14]), E('head', [.1, .0, .15], [.07, .09, .12]), E('head', [-.1, .0, .15], [.07, .09, .12]),
      beakP, culm, crownP, ...brows, C('head', [.1, .02, .32], [.15, .028, .13], .022, .02, { s: .02 }), C('head', [-.1, .02, .32], [-.15, .028, .13], .022, .02, { s: .02 }),
      B('head', [0, -.2145, .95], [.2, .1, .6], .004, { neg: 1, rot: [.108, 0, 0], s: .006 }), E('head', [.143, .07, .212], [.054, .057, .063], { neg: 1, s: .012 }), E('head', [-.143, .07, .212], [.054, .057, .063], { neg: 1, s: .012 }),
      E('head', [.062, -.012, .56], [.02, .012, .07], { neg: 1, s: .01 }), E('head', [-.062, -.012, .56], [.02, .012, .07], { neg: 1, s: .01 })], { cell: D.cellH, k: .035, ao: .03 },
      (X, Y, Z, nx, ny, nz, ao) => { const [x, y, z] = hl([X, Y, Z]), n = noise3(x * 40, y * 40, z * 40), n2 = noise3(x * 110, y * 110, z * 110);
        const bk = Math.min(beakP.f(X, Y, Z), culm.f(X, Y, Z)), cr = crownP.f(X, Y, Z), br = Math.min(brows[0].f(X, Y, Z), brows[1].f(X, Y, Z)), ax = Math.abs(x);
        if (cr < .02 && br > .004) { const c = mix(RED, RED2, sm((n2 - .45) / .25) * .7 + (1 - sm(ny + .4)) * .5); return [c[0], c[1], c[2], 0, .5 + n2 * .2, .22, UC(3, n), n2]; }
        if (z > .355 && bk < .03) { const t = sm((z - .36) / .95), under = ny < -.88 && y < -.03 ? 1 : 0, gr = Math.exp(-Math.pow((y + .03 + (z - .36) * .1) / .014, 2)) * (1 - t) * .5, c = under ? [.07, .03, .03] : mix(mix(mix(HORN0, HORN1, sm(t * 2.4)), HORN2, sm((t - .5) / .5)), [.03, .03, .025], gr * (1 - t)); return [c[0], c[1], c[2], 0, under ? .6 : .3 + n * .1, 0, UC(3, n), z * 3]; }
                const wh = sm((.12 - z + n * .05) / .05) * sm((y + .09 + n * .03) / .05) * sm((ax - .03) / .04), c = mix(mix(IK, IKT, n * .25 + Math.max(0, ny) * .15), mix(WM, WT, n), wh); return [c[0], c[1], c[2], 0, lerp(.42, .7, wh), 0, UC(0, tri(z * 7 + y * 5)), y * 9 + ax * 4]; });
    { const jl = (p) => [p[0] - JW[0] + HP[0], p[1] - JW[1] + HP[1], p[2] - JW[2] + HP[2]], mand = C('jaw', jl([0, -.075, .33]), jl([0, -.168, 1.34]), .06, .008);
      solid([mand, B('jaw', jl([0, -.022, .95]), [.2, .1, .8], .004, { neg: 1, rot: [.108, 0, 0], s: .006 })], { cell: D.cellH * 1.15, k: .02, ao: .03 }, (X, Y, Z, nx, ny, nz) => { const [x, y, z] = hl([X, Y, Z]), t = sm((z - .36) / .95), n = noise3(x * 40, y * 40, z * 40), top = ny > .88 ? 1 : 0, c = top ? [.06, .025, .025] : mix(mix(mix(HORN0, HORN1, sm(t * 2.2)), HORN2, sm((t - .55) / .45)), [.03, .03, .025], sm(-ny) * .3); return [c[0], c[1], c[2], 0, top ? .6 : .32, 0, UC(3, n), z * 3]; }); }
    for (const s of [1, -1]) { const c = [.116 * s, HP[1] + .072, HP[2] + .212], a = v3(.9 * s, .04, .43).normalize(), e1 = v3(0, 1, 0).addScaledVector(a, -a.y).normalize(), e2 = v3().crossVectors(a, e1), r = .056, AMB = H('#ffd45e'), AMB2 = H('#b9650c');
      sheet(low ? 8 : 12, low ? 5 : 7, (u, v) => { const pl = v * 1.75, az = u * TAU * s, sp = Math.sin(pl), cp = Math.cos(pl), cx = Math.cos(az), sx = Math.sin(az); return [c[0] + r * (cp * a.x + sp * (cx * e1.x + sx * e2.x)), c[1] + r * (cp * a.y + sp * (cx * e1.y + sx * e2.y)), c[2] + r * (cp * a.z + sp * (cx * e1.z + sx * e2.z)), pl]; },
        (u, v, p) => { const pl = p[3], iris = sm((pl - .3) / .06) * (1 - sm((pl - .74) / .1)), g = mix(AMB, AMB2, sm((pl - .36) / .5)), d = pl < .33 ? [.005, .005, .006] : mix([.03, .02, .015], g, iris); return [d[0], d[1], d[2], 0, .1, iris * .32, UC(3, .5), 0]; }, idx.head, { wrap: 1 });
      const h = [c[0] + a.x * r * 1.03 + e2.x * .014 * s, c[1] + a.y * r * 1.03 + .017, c[2] + a.z * r * 1.03 + e2.z * .014 * s + .012];
      sheet(1, 1, (u, v) => [h[0] + (u - .5) * e2.x * .014 + (v - .5) * e1.x * .014, h[1] + (u - .5) * e2.y * .014 + (v - .5) * e1.y * .014, h[2] + (u - .5) * e2.z * .014 + (v - .5) * e1.z * .014], () => [1, 1, 1, 0, .2, 2.2, UC(3, .5), 0], idx.head, { n: [a.x, a.y, a.z] });
      for (let i = 0; i < 5; i++) { const q = i / 4; feather([lerp(.086, .168, q) * s, HP[1] + lerp(.118, .17, q), HP[2] + lerp(.37, .1, q)], [s * (.5 + q * .3), .22 + q * .2, -1], [s * .7, .7, .25], lerp(.13, .24, q), lerp(.03, .045, q), { nu: 2, nv: 2, lift: .1, curl: .25, tip: .6, k: 0, v: .5, camber: .5, w: idx.head }); }
      // an old master's brows, swept back from the ridge; three plumes a side
      for (let i = 0; i < 3; i++) feather([(.15 + i * .004) * s, HP[1] + .165 - i * .02, HP[2] + .1 - i * .03], [(.28 + i * .12) * s, .2 - i * .16, -1], [s, .5, 0], .62 - i * .12, .05, { nu: 2, nv: D.bnv + 2, lift: .12, curl: .32, tip: .85, k: 0, v: .4, camber: .4, w: (t) => [[idx.head, 1 - sm(t * 3)], [idx['brow' + (s > 0 ? 'L' : 'R')], sm(t * 3)]] }); }
    for (let i = 0; i < 3; i++) feather([(i - 1) * .03, HP[1] - .125, HP[2] + .2 - i * .03], [(i - 1) * .14, -1, -.22 - i * .05], [0, -.2, 1], .6 - Math.abs(i - 1) * .16, .05, { nu: 2, nv: D.bnv + 2, lift: .06, curl: -.1, tip: .9, k: 0, v: -.3, camber: .4, w: (t) => [[idx.head, 1 - sm(t * 3)], [idx.beard, sm(t * 3)]] });

    /* ---- the scholar's sash: a silk band on the neck, a knot, and two long tails ---- */
    const silk = (u, v, e) => { const edge = Math.max(sm((Math.abs(v - .5) - .38) / .04)), n = Math.sin(u * 60) * .5 + .5, c = mix(mix(SILK, SILK2, n * .5 + e), GOLD, edge); return [c[0], c[1], c[2], edge * .9, lerp(.42, .3, edge), 0, UC(2, fr(u * 4)), v * 2]; };
    sheet(low ? 14 : 24, 4, (u, v) => { const s = lerp(SASH0 - .015, SASH1 + .01, v), th = u * TAU; return [...nPt(s, th, neckR(s) + .05 + .012 * Math.sin(th * 9 + v * 2) + .025 * Math.sin(v * Math.PI)), s]; }, (u, v) => silk(u, v, 0), (u, v, p) => nW(p[3]), { wrap: 1, flip: 1 });
    sheet(8, 5, (u, v) => { const th = u * TAU, ph = v * Math.PI; return [KNOT[0] + Math.sin(ph) * Math.cos(th) * .1, KNOT[1] + Math.cos(ph) * .085 + Math.sin(ph) * Math.sin(th * 2) * .015, KNOT[2] - .03 + Math.sin(ph) * Math.sin(th) * .08]; }, (u, v) => silk(v, .5, .3), idx.n0, { wrap: 1, flip: 1 });
    for (const [c, s, L] of [['a', 1, 1.2], ['b', -1, .98]]) { const o = pos['s' + c + '0']; sheet(4, low ? 6 : 10, (u, v) => { const x = (u - .5), w = lerp(.15, .21, v); return [o[0] + x * w * .9 + s * v * .05, o[1] + .04 - v * L, o[2] + .01 - Math.cos(x * 2.6) * .04 + Math.sin(x * 12 + v * 4) * .008 * v, v]; },
      (u, v) => { const q = silk(v * .6, u, 0), fr2 = sm((v - .9) / .04); return [lerp(q[0], GOLD[0], fr2), lerp(q[1], GOLD[1], fr2), lerp(q[2], GOLD[2], fr2), Math.max(q[3], fr2 * .9), q[4], 0, UC(2, u), v * 4]; }, (u, v) => { const k = v * L / .38 - .35, i = clamp(Math.floor(k), 0, 2), f = clamp(k - i, 0, 1), j = Math.min(2, i + 1); return k < 0 ? [[idx.n0, -k / .35], [idx['s' + c + '0'], 1 + k / .35]] : [[idx['s' + c + i], 1 - f], [idx['s' + c + j], f]]; }); }

    /* ---- jade beads, strung round the base of the neck and hanging on the breast ---- */
    { const Cc = [0, 3.0, .72], Yv = [0, -.75, .66], field = (x, y, z) => Math.min(fBody(x, y, z), neckD(x, y, z)), br = low ? .078 : .07, ring = [];
      for (let i = 0; i < D.beads; i++) { const th = (i + .5) / D.beads * TAU, c = Math.sin(th), sn = -Math.cos(th), dx = c, dy = sn * Yv[1], dz = sn * Yv[2]; let t = .25; for (let k = 0; k < 60 && field(Cc[0] + dx * t, Cc[1] + dy * t, Cc[2] + dz * t) < .04 + br; k++) t += .015; const sag = Math.pow(Math.max(0, sn), 2) * .16; ring.push([Cc[0] + dx * t, Cc[1] + dy * t - sag, Cc[2] + dz * t + sag * .2, sn]); }
      ring.forEach((p, i) => { const gold = i % 6 === 3, big = Math.abs(p[0]) < .12 && p[3] > 0, r = br * (gold ? .72 : big ? 1.3 : 1) * (1 + (hsh(i, 21) - .5) * .12), hue = hsh(i, 22), col = gold ? GOLD : mix(mix(JADE, JADE2, hue), JADE3, hsh(i, 23) * .45), w = [[idx.n0, .55 + p[3] * .2], [idx.body, .45 - p[3] * .2]];
        sheet(D.bseg, D.bseg - 2, (u, v) => { const th = u * TAU, ph = v * Math.PI; return [p[0] + Math.sin(ph) * Math.cos(th) * r, p[1] + Math.cos(ph) * r, p[2] + Math.sin(ph) * Math.sin(th) * r]; }, (u, v) => { const m = .75 + .25 * noise3(u * 5 + i, v * 5, i * 3.1) + (1 - v) * .2; return [col[0] * m, col[1] * m, col[2] * m, gold ? 1 : 0, gold ? .3 : .16, gold ? 0 : .12, UC(3, u), v]; }, w, { wrap: 1, flip: 1 }); });
      // pendant: a jade ring and a silk tassel
      const pp = pos.pend, pi = idx.pend, pc = [0, pp[1] - .2, pp[2] + .0];
      sheet(low ? 10 : 14, low ? 5 : 6, (u, v) => { const th = u * TAU, ph = v * TAU, R = .105 + Math.cos(ph) * .04; return [pc[0] + Math.cos(th) * R, pc[1] + Math.sin(th) * R, pc[2] + Math.sin(ph) * .022]; }, (u, v) => { const m = .8 + .3 * noise3(u * 9, v * 4, 2); return [JADE3[0] * m * .8, JADE3[1] * m, JADE3[2] * m * .85, 0, .14, .14, UC(3, u), v]; }, pi, { wrap: 1 });
      sheet(6, 4, (u, v) => { const th = u * TAU, r = v < .12 ? .03 : lerp(.035, .055, v) * (1 + .15 * Math.sin(th * 6)); return [pc[0] + Math.cos(th) * r, pc[1] - .15 - v * .34, pc[2] + Math.sin(th) * r]; }, (u, v) => { const g = v < .16, c = g ? GOLD : mix(RED, RED2, .3 + .5 * (Math.sin(u * TAU * 6) * .5 + .5)); return [c[0], c[1], c[2], g ? 1 : 0, g ? .3 : .6, 0, UC(2, u), v * 2]; }, pi, { wrap: 1, flip: 1 });
      sheet(1, 1, (u, v) => [pc[0] + (u - .5) * .012, lerp(pp[1] + .02, pc[1] + .1, v), pc[2] + .0], () => [GOLD[0], GOLD[1], GOLD[2], 1, .35, 0, UC(3, .5), 0], pi);
    }

    const g = new THREE.BufferGeometry(), A = (n, a, s, T = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), s));
    A('position', out.P, 3); A('normal', out.N, 3); A('color', out.C, 3); A('mre', out.M, 3); A('fuv', out.F, 3); A('uv', out.UV, 2); A('skinIndex', out.SI, 4, Uint16Array); A('skinWeight', out.SW, 4);
    g.setIndex(new THREE.BufferAttribute(out.n > 65535 ? new Uint32Array(out.I) : new Uint16Array(out.I), 1)); g.boundingSphere = new THREE.Sphere(v3(0, 2.6, 0), 7); g.boundingBox = new THREE.Box3(v3(-6, 0, -6), v3(6, 9, 6));
    SQ = sq0; return { geo: g, spec, pos, flight };
  }

  /* ---------------- motion ---------------- */
  // neck shapes: how far each neck bone and the head are pitched from rest, in degrees (forward and down is positive)
  const POSE = { coil: [-30, -36, -26, 8, 38, 46, 30, 26], stab: [58, 80, 108, 136, 142, 124, 78, 30], sky: [-52, -46, -30, -8, -6, -24, -66, -108], bow: [30, 46, 64, 78, 72, 54, 30, 34], walk: [9, 12, 8, -2, -9, -10, -5, 0], dead: [70, 92, 106, 124, 124, 106, 64, 24] };
  const KEYS = ['ry', 'bx', 'by', 'bz', 'bp', 'bw', 'br', 'coil', 'stab', 'sky', 'bow', 'walk', 'dead', 'ny', 'hp', 'hr', 'jaw', 'fL', 'fR', 'aL', 'aR', 'sL', 'sR', 'tL', 'tR', 'spl', 'Lx', 'Ly', 'Lz', 'Rx', 'Ry', 'Rz', 'Lc', 'Rc', 'Lp', 'Rp', 'tail', 'shk'];
  const REST = {}; for (const k of KEYS) REST[k] = 0; REST.fL = REST.fR = 1;
  const K = (p, a) => { if (p <= a[0]) return a[1]; for (let i = 2; i < a.length; i += 2) if (p <= a[i]) { const t = (p - a[i - 2]) / (a[i] - a[i - 2]); return a[i - 1] + (a[i + 1] - a[i - 1]) * t * t * (3 - 2 * t); } return a[a.length - 1]; };
  const ACT = {
    /* a spear of a beak: the neck coils high and back, then the whole bird lunges behind it */
    atk(p, A) {
      A.coil = K(p, [0, 0, .4, 1, .45, .8, .52, 0]); A.stab = K(p, [.43, 0, .53, 1, .68, 1, .9, .12, 1, 0]); A.bp = K(p, [0, 0, .4, -.2, .45, -.16, .53, .3, .68, .28, 1, 0]) * 1; A.bz = K(p, [0, 0, .4, -.32, .45, -.26, .53, .8, .68, .74, 1, 0]);
      A.by = K(p, [0, 0, .4, .1, .45, .06, .53, -.42, .68, -.4, 1, 0]); A.fL = A.fR = K(p, [0, 1, .4, .74, .53, .42, .7, .55, 1, 1]); A.aL = A.aR = K(p, [0, 0, .4, .42, .53, -.1, .7, .05, 1, 0]); A.sL = A.sR = K(p, [0, 0, .4, .2, .53, .75, .7, .6, 1, 0]);
      A.Lz = K(p, [.4, 0, .53, .85, .7, .85, .92, 0]); A.Ly = K(p, [.4, 0, .47, .3, .53, 0]); A.Lc = K(p, [.4, 0, .47, .6, .53, 0]); A.jaw = K(p, [.45, 0, .53, .12, .7, .1, .85, 0]); A.hp = K(p, [0, 0, .4, .12, .53, 0]); A.tail = K(p, [0, 0, .4, -.3, .53, .4, 1, 0]);
    },
    /* a wing beat that sweeps low: both wings cocked high and back, then scythed down and round, tips at ankle height */
    slam(p, A) {
      A.fL = A.fR = K(p, [0, 1, .22, .3, .4, 0, .76, 0, .9, .6, 1, 1]); A.aL = K(p, [0, 0, .22, .55, .44, 1.0, .56, -.5, .72, -.44, .9, 0, 1, 0]); A.aR = K(p, [0, 0, .22, .5, .44, .85, .57, -.52, .72, -.46, .9, 0, 1, 0]);
      A.sL = K(p, [0, 0, .44, .5, .57, -.6, .72, -.45, 1, 0]); A.sR = K(p, [0, 0, .44, .3, .57, -.45, .72, -.35, 1, 0]); A.tL = A.tR = K(p, [0, 0, .44, -.25, .56, .3, .8, 0]);
      A.bw = K(p, [0, 0, .44, .5, .58, -.5, .72, -.42, 1, 0]); A.by = K(p, [0, 0, .2, -.2, .44, .22, .57, -.95, .72, -.9, 1, 0]); A.bp = K(p, [0, 0, .44, -.26, .57, .3, .72, .27, 1, 0]); A.coil = K(p, [0, 0, .44, .8, .6, .3, 1, 0]); A.bow = K(p, [.46, 0, .58, .45, .75, .4, 1, 0]);
      A.spl = K(p, [0, 0, .44, .6, .57, 1, .75, .8, 1, 0]); A.Lx = K(p, [0, 0, .3, .12, .9, .12, 1, 0]); A.Rx = -A.Lx; A.tail = K(p, [0, 0, .44, .5, .57, -.3, 1, 0]); A.ny = K(p, [0, 0, .44, -.3, .58, .25, 1, 0]);
    },
    /* the signature: three wing beats lift it clear, it hangs with every feather spread, then drives down talons first */
    special(p, A) {
      A.ry = K(p, [0, 0, .07, 0, .2, 1.4, .32, 2.7, .42, 3.3, .49, 3.25, .6, 0, 1, 0]); A.by = K(p, [0, 0, .07, -.55, .13, .1, .5, .1, .58, 0, .63, -.95, .76, -.75, 1, 0]);
      A.aL = A.aR = K(p, [0, 0, .07, .95, .13, -.6, .19, .9, .25, -.6, .31, .85, .365, -.35, .43, .58, .5, .5, .57, .75, .625, -.42, .76, -.36, .92, 0, 1, 0]);
      A.fL = A.fR = K(p, [0, 1, .06, .15, .1, 0, .16, 0, .19, .22, .22, 0, .28, 0, .31, .22, .34, 0, .5, 0, .56, .45, .6, .3, .635, 0, .78, 0, .93, .7, 1, 1]);
      A.sL = A.sR = K(p, [0, 0, .43, -.12, .5, -.1, .57, .8, .625, -.35, .76, -.25, 1, 0]); A.tL = A.tR = K(p, [0, 0, .43, -.3, .5, -.3, .57, .35, .7, 0]); A.spl = K(p, [0, 0, .1, .5, .43, 1, .52, 1, .57, .2, .63, 1, .78, .8, 1, 0]);
      A.bp = K(p, [0, 0, .07, .22, .13, -.3, .36, -.38, .45, -.62, .5, -.6, .57, .7, .63, .34, .76, .3, 1, 0]); A.bz = K(p, [0, 0, .45, -.5, .5, -.5, .6, .6, .76, .6, 1, 0]);
      A.coil = K(p, [0, 0, .07, .5, .36, .4, .45, 1, .5, 1, .55, 0]); A.stab = K(p, [.5, 0, .56, .6, .62, .22, .76, .3, 1, 0]); A.bow = K(p, [.56, 0, .63, .5, .78, .4, 1, 0]); A.jaw = K(p, [.4, 0, .46, .4, .52, .4, .58, 0, .62, .3, .8, 0]);
      const air = K(p, [0, 0, .13, 0, .2, 1, .5, 1, .58, .5, .615, 0]); A.Ly = air * K(p, [0, .55, .5, .55, .56, .5]); A.Ry = air * K(p, [0, .35, .5, .35, .56, .5]); A.Lz = air * K(p, [0, -.45, .5, -.5, .58, .9]); A.Rz = air * K(p, [0, -.75, .5, -.8, .58, .75]);
      A.Lc = air * K(p, [0, .9, .5, .9, .57, -.3]); A.Rc = A.Lc; A.Lp = air * K(p, [0, .7, .5, .8, .58, -.5]); A.Rp = A.Lp; A.Lx = K(p, [.56, 0, .63, .14, .9, .14, 1, 0]); A.Rx = -A.Lx; A.tail = K(p, [0, 0, .13, -.5, .45, .6, .57, -.6, .7, .3, 1, 0]);
    },
    /* the entrance: a deep scholar's bow, then the neck thrown back and a long call to the sky */
    roar(p, A) {
      A.bow = K(p, [0, 0, .22, 1, .3, .9, .43, 0]); A.sky = K(p, [.28, 0, .46, 1, .86, 1, 1, 0]); A.bp = K(p, [0, 0, .22, .36, .46, -.34, .86, -.3, 1, 0]); A.by = K(p, [0, 0, .22, -.32, .46, .16, .86, .12, 1, 0]); A.bz = K(p, [0, 0, .22, .15, .46, -.15, .86, -.12, 1, 0]);
      const hold = K(p, [.42, 0, .5, 1, .84, 1, .92, 0]); A.jaw = K(p, [.4, 0, .48, .55, .84, .5, .93, 0]); A.shk = hold; A.spl = K(p, [0, 0, .46, 1, .86, .9, 1, 0]);
      A.fL = A.fR = K(p, [0, 1, .22, .8, .46, .1, .86, .14, 1, 1]); A.aL = A.aR = K(p, [0, 0, .22, -.12, .46, .62, .86, .52, 1, 0]); A.sL = A.sR = K(p, [0, 0, .22, .1, .46, .38, .86, .34, 1, 0]); A.tL = A.tR = K(p, [0, 0, .46, -.2, .86, -.18, 1, 0]); A.tail = K(p, [0, 0, .22, .5, .46, -.5, .86, -.4, 1, 0]);
    },
  };

  function build(low) {
    const G = CACHE[low ? 1 : 0] || (CACHE[low ? 1 : 0] = makeGeo(!!low)), Bn = {}, list = [];
    for (const [n, p, q] of G.spec) { const b = new THREE.Bone(), o = p ? G.pos[p] : [0, 0, 0]; b.name = n; b.position.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]); Bn[n] = b; list.push(b); if (p) Bn[p].add(b); }
    const T = textures(), mat = heroMaterial({ rim: '#dbe8ff', rimS: .38 }); mat.map = T.map; mat.normalMap = T.nrm; mat.normalScale = new THREE.Vector2(.85, .85);
    const mesh = new THREE.SkinnedMesh(G.geo, mat), root = new THREE.Group(); mesh.add(Bn.root); root.add(mesh); root.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; Bn.head.scale.setScalar(1.3); mesh.castShadow = mesh.receiveShadow = true;

    /* wing fold targets: where every bone points when the wing is shut against the flank (left wing; the right mirrors) */
    const frame = (d, n) => { const D = v3(d[0], d[1], d[2]).normalize(), N = v3(n[0], n[1], n[2]); N.addScaledVector(D, -N.dot(D)).normalize(); return new THREE.Matrix4().makeBasis(D, N, v3().crossVectors(D, N)); };
    const turn = (d0, n0, d1, n1) => new QT().setFromRotationMatrix(frame(d1, n1).multiply(frame(d0, n0).transpose()));
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], up = [0, 1, 0];
    const QS = [turn(sub(EL, SH), up, [.56, -.26, -1], [1, .3, 0]), turn(sub(WR, EL), up, [-.02, .2, 1], [1, .25, .1]), turn(sub(HE, WR), up, [-.1, -.5, -1], [1, .2, 0])];
    const FF = G.flight.map((f) => { const u = f.u, to = f.kind === 0 ? [[-.04 - .03 * u, -.44 + .1 * u, -1], [1, .14 + .06 * u, .1 * u]] : f.kind === 1 ? [[.02, lerp(-.4, -.78, u), -1], [1, .22 + .1 * u, .04]] : [[-.2 + .08 * u, -.3 - .16 * u, -1], [.8, .6, 0]]; return { q: turn(f.d, up, to[0], to[1]), ax: v3(f.d[0], f.d[1], f.d[2]).cross(v3(0, 1, 0)).normalize(), seg: f.seg, kind: f.kind, u }; });
    const wings = [['L', 1], ['R', -1]].map(([S, s]) => ({ s, wg: Bn['wg' + S], seg: [Bn['hu' + S], Bn['fo' + S], Bn['ha' + S]], fb: FF.map((f, i) => Bn['f' + S + i]), a0: 0, av: 0 }));
    const legs = [['L', 1], ['R', -1]].map(([S, s]) => { const h = v3(HIP[0] * s, HIP[1], HIP[2]), k = v3(HOCK[0] * s, HOCK[1], HOCK[2]), a = v3(ANK[0] * s, ANK[1], ANK[2]); return { s, tib: Bn['tib' + S], tar: Bn['tar' + S], foot: Bn['foot' + S], toe: Bn['toe' + S], hip: h.clone().sub(v3(PIV[0], PIV[1], PIV[2])), a: h.distanceTo(k), b: k.distanceTo(a), dA: k.clone().sub(h).normalize(), dB: a.clone().sub(k).normalize(), ank: a }; });
    const neck = [0, 1, 2, 3, 4, 5, 6].map(i => Bn['n' + i]), St = { t: 0, ph: 0, wk: 0, td: 0, sw: 0, sv: 0, lp: 0, lr: 0, hs: 0, hv: 0, lh: 0 };
    const P = {}, A = {}, cum = new Float32Array(8), qa = new QT(), qb = new QT(), qc = new QT(), qd = new QT(), qI = new QT(), qSeg = [new QT(), new QT(), new QT()], e = new THREE.Euler(), t1 = v3(), t2 = v3(), t3 = v3(), t4 = v3(), bq = new QT(), bpos = v3(), AX = v3(1, 0, 0), AY = v3(0, 1, 0), AZ = v3(0, 0, 1), BACK = v3(0, 0, -1);
    const mirror = (q, s) => { if (s < 0) { q.y = -q.y; q.z = -q.z; } return q; };

    function update(dt, u) {
      dt = Math.min(dt || 0, .1); const S = St; S.t += dt; const t = S.t, dead = !!(u && u.dead), mv = u && !dead ? (u.mv || 0) : 0;
      S.wk += (clamp(mv / 2.4, 0, 1) - S.wk) * (1 - Math.exp(-dt * 7)); S.ph += dt * mv / 3.1; if (dead) S.td = Math.min(1.8, S.td + dt); else S.td = 0;
      const live = 1 - sm(S.td / .3), k = S.wk; for (const q of KEYS) P[q] = REST[q];
      /* idle: slow breath, weight drifting from leg to leg, the head turning to study the field, feathers settling */
      const br = Math.sin(t * 1.15), sw = Math.sin(t * .41), id = live * (1 - k * .6);
      P.by += .028 * br * live; P.bp += -.014 * br * live; P.coil += (.06 * br + .05) * id; P.bx += .07 * sw * id; P.br += -.022 * sw * id; P.bw += .03 * Math.sin(t * .29 + 1) * id; P.ny += (.3 * Math.sin(t * .33 + .6) + .12 * Math.sin(t * .83)) * id; P.hr += .09 * Math.sin(t * .47 + 2) * id; P.hp += .05 * Math.sin(t * .61) * id;
      const ruf = Math.pow(Math.max(0, Math.sin(t * .52 + 1.2)), 16) * id; P.fL -= .07 * ruf; P.fR -= .05 * ruf; P.aL += .06 * ruf; P.aR += .04 * ruf; P.tail += .1 * Math.sin(t * .7) * id + .3 * ruf;
      /* walk: a tall, deliberate stalk; each foot is lifted high with the toes drawn shut, and the head holds still then darts on */
      if (k > .001) for (const [c, off] of [['L', 0], ['R', .5]]) { const p = fr(S.ph + off); let z, y = 0, cl = 0, pt = 0; if (p < .6) z = lerp(.72, -.72, p / .6); else { const q = (p - .6) / .4; z = lerp(-.72, .72, sm(q)); y = Math.sin(Math.PI * q) * .8 * (1 - .3 * q); cl = Math.sin(Math.PI * Math.min(1, q * 1.25)) * 1.1; pt = Math.sin(Math.PI * q) * .7 * (1 - q); }
        P[c + 'z'] += k * z; P[c + 'y'] += k * y; P[c + 'c'] += k * cl; P[c + 'p'] += k * pt; }
      const w2 = Math.sin(2 * TAU * S.ph + .9), w1 = Math.sin(TAU * S.ph + 1.2); P.by += k * (-.1 + .055 * w2); P.bx += k * -.09 * w1; P.br += k * .035 * w1; P.bp += k * (.07 + .015 * w2); P.bw += k * .04 * Math.cos(TAU * S.ph + 1.2); P.walk += k * Math.sin(2 * TAU * S.ph - .4); P.tail += k * .12 * w2; P.fL -= k * .04; P.fR -= k * .04;
      /* actions */
      const a = !dead && u && u.act; if (a && ACT[a.n]) { const p = clamp(a.t / (a.d || 1), 0, 1), w = sm(p / .06) * sm((1 - p) / .1); for (const q of KEYS) A[q] = REST[q]; ACT[a.n](p, A); for (const q of KEYS) P[q] += (A[q] - P[q]) * w;
        if (A.shk) { const sh = A.shk * w, tt = a.t; P.aL += Math.sin(tt * 34) * .035 * sh; P.aR += Math.sin(tt * 34 + 1.4) * .035 * sh; P.jaw += Math.sin(tt * 27) * .05 * sh; P.hr += Math.sin(tt * 21) * .03 * sh; P.tL += Math.sin(tt * 30) * .04 * sh; P.tR += Math.sin(tt * 30 + .7) * .04 * sh; } }
      /* death: it staggers tall with wings flung wide, then the legs give and it folds down on its side, neck last */
      if (S.td > 0) { const d = S.td, s1 = sm(d / .3) * (1 - sm((d - .45) / .4)), c0 = clamp((d - .4) / .85, 0, 1), c = c0 * c0 * (3 - 2 * c0) * (.55 + .45 * c0), set = Math.sin(clamp((d - 1.25) / .5, 0, 1) * Math.PI) * .05, n2 = sm((d - .65) / .95);
        P.sky += s1 * .55; P.bp += s1 * -.25 + c * .16; P.fL = lerp(P.fL, .25, s1); P.fR = lerp(P.fR, .25, s1); P.aL += s1 * .6; P.aR += s1 * .5; P.jaw += s1 * .35 + n2 * .14; P.by += s1 * .12 - c * 1.9 + set; P.br += c * .42; P.bx += c * .35; P.bw += c * .2; P.bz += c * -.1;
        P.dead += n2; P.ny += n2 * .5; P.hr += n2 * .9; P.fL = lerp(P.fL, .62, c); P.fR = lerp(P.fR, .86, c); P.aL += c * -.42; P.sL += c * .35; P.aR += c * .1; P.spl += c * .5; P.Lz += c * .5; P.Rz += c * .25; P.Lx += c * .3; P.Rx += c * .1; P.Lc += c * .5; P.Rc += c * .7; P.tail += c * .5; }

      /* ---- apply: body ---- */
      Bn.root.position.y = P.ry; bpos.set(PIV[0] + P.bx, PIV[1] + P.by, PIV[2] + P.bz); Bn.body.position.copy(bpos); e.set(P.bp, P.bw, P.br, 'YXZ'); bq.setFromEuler(e); Bn.body.quaternion.copy(bq); Bn.tail.rotation.x = -P.tail * .5;
      /* neck and head */
      for (let i = 0; i < 8; i++) cum[i] = (POSE.coil[i] * P.coil + POSE.stab[i] * P.stab + POSE.sky[i] * P.sky + POSE.bow[i] * P.bow + POSE.walk[i] * P.walk + POSE.dead[i] * P.dead) * RAD;
      for (let i = 0; i < 7; i++) neck[i].rotation.set(cum[i] - (i ? cum[i - 1] : 0), i > 1 ? P.ny * .16 : 0, i > 3 ? P.hr * .1 : 0, 'YXZ');
      Bn.head.rotation.set(cum[7] - cum[6] + P.hp, P.ny * .2, P.hr * .7, 'YXZ'); Bn.jaw.rotation.x = P.jaw;
      /* wings */
      for (const w of wings) { const L = w.s > 0, f = clamp(L ? P.fL : P.fR, 0, 1), fl = L ? P.aL : P.aR, swp = L ? P.sL : P.sR, tw = L ? P.tL : P.tR, open = 1 - f;
        if (dt > 0) { const v = clamp((fl - w.a0) / dt, -14, 14); w.av += (v - w.av) * (1 - Math.exp(-dt * 16)); w.a0 = fl; }
        e.set(tw, swp, fl, 'YZX'); w.wg.quaternion.setFromEuler(e); mirror(w.wg.quaternion, w.s);
        const fs = [sm(f * 1.15), sm(f), sm(f * 1.08 - .08)]; for (let i = 0; i < 3; i++) qSeg[i].copy(qI).slerp(QS[i], fs[i]);
        w.seg[0].quaternion.copy(qSeg[0]); w.seg[1].quaternion.copy(qSeg[0]).invert().multiply(qSeg[1]); w.seg[2].quaternion.copy(qSeg[1]).invert().multiply(qSeg[2]); for (let i = 0; i < 3; i++) mirror(w.seg[i].quaternion, w.s);
        const lag = clamp(-w.av * .05, -.5, .5) * open, ff = sm(f * 1.05), wob = Math.sin(t * 2.3 + w.s) * .012 * open;
        for (let i = 0; i < FF.length; i++) { const F = FF[i], o = F.kind === 0 ? .35 + .65 * F.u : F.kind === 1 ? .3 : .22; qa.copy(qI).slerp(F.q, ff); qb.setFromAxisAngle(F.ax, lag * o + wob * (i % 3 - 1)); qa.multiply(qb);
          if (F.kind === 0 && P.spl) { qb.setFromAxisAngle(AY, -(F.u - .35) * .34 * P.spl * open); qa.multiply(qb); }
          qc.copy(qSeg[F.seg]).invert().multiply(qa); mirror(qc, w.s); w.fb[i].quaternion.copy(qc); } }
      /* legs: feet stay where they are planted while the body moves over them */
      for (const g of legs) { const c = g.s > 0 ? 'L' : 'R'; t1.copy(g.hip).applyQuaternion(bq).add(bpos); t2.set(g.ank.x + P[c + 'x'], g.ank.y + P[c + 'y'], g.ank.z + P[c + 'z']); t3.subVectors(t2, t1); let d = t3.length(); t3.multiplyScalar(1 / (d || 1)); d = clamp(d, Math.abs(g.a - g.b) + .12, g.a + g.b - .004);
        const x = (g.a * g.a - g.b * g.b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, g.a * g.a - x * x)); t4.copy(BACK).addScaledVector(t3, -t3.dot(BACK)); if (t4.lengthSq() < 1e-4) t4.set(0, 1, 0); t4.normalize(); t4.multiplyScalar(h).addScaledVector(t3, x); // hip -> hock
        t2.copy(t3).multiplyScalar(d).sub(t4).normalize(); t4.normalize(); qa.setFromUnitVectors(g.dA, t4); qb.setFromUnitVectors(g.dB, t2); g.tib.position.copy(t1); g.tib.quaternion.copy(qa); g.tar.quaternion.copy(qa).invert().multiply(qb);
        qc.setFromAxisAngle(AX, P[c + 'p']); g.foot.quaternion.copy(qb).invert().multiply(qc); g.toe.rotation.x = P[c + 'c']; }
      /* cloth, beads and plumes: hang plumb, swing late */
      const np = P.bp + cum[0], hpAbs = P.bp + cum[7] + P.hp; if (dt > 0) { const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n; for (let i = 0; i < n; i++) { S.sv += ((-np - S.sw) * 60 - S.sv * 5) * h; S.sw += S.sv * h; S.hv += ((-hpAbs * .5 - S.hs) * 90 - S.hv * 7) * h; S.hs += S.hv * h; } }
      const s0 = clamp(S.sw, -1.9, 1.3), sway = Math.sin(t * 1.3) * .03 * live; for (const c of ['a', 'b']) { const o = c === 'a' ? 0 : 1.3; Bn['s' + c + '0'].rotation.set(s0 * .8 + sway, 0, -P.br * .8 + Math.sin(t * .9 + o) * .03 * live); Bn['s' + c + '1'].rotation.x = (s0 * .2 + (S.sw + np) * -.5) + Math.sin(t * 1.3 + o + 1) * .04 * live; Bn['s' + c + '2'].rotation.x = (S.sw + np) * -.6 + Math.sin(t * 1.3 + o + 2) * .05 * live; }
      Bn.pend.rotation.set(clamp(S.sw, -1.2, .8) + Math.sin(t * 1.7) * .03 * live, 0, -P.br + Math.sin(t * 1.1) * .04 * live);
      const hs = clamp(S.hs, -.9, .9); Bn.browL.rotation.set(hs * .5 + Math.sin(t * 1.9) * .04 * live, 0, Math.sin(t * 1.4) * .03 * live); Bn.browR.rotation.set(hs * .5 + Math.sin(t * 1.9 + 1) * .04 * live, 0, Math.sin(t * 1.4 + 2) * .03 * live); Bn.beard.rotation.set(clamp(-hpAbs - P.jaw, -1.4, 1.2) * .8 + hs * .3 + Math.sin(t * 1.6) * .04 * live, 0, Math.sin(t * 1.2) * .05 * live); Bn.rag.rotation.set(Math.sin(t * 1.5) * .08 * live - P.Ly * .5, 0, Math.sin(t * 1.1) * .06 * live);
    }
    update(0, null);
    return { root, mats: [mat], update, bones: Bn, mesh };
  }
  return { name: 'Cloud Crane Elder', h: 5.2, build };
})();
