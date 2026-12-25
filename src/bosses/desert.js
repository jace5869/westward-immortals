/* ============================================================
   THE SCORPION DEMON — boss of the Five Finger Desert.
   A giant black-and-oxblood scorpion; the armoured body of a desert queen rises from the front of it.
   Everything is one skinned mesh (one draw call): rigid lacquer plates on about 70 bones.
   ============================================================ */
BOSSES.desert = (() => {
  const PI = Math.PI, T2 = PI * 2, V3 = THREE.Vector3, RAD = PI / 180;
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lp = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const G = (x, s) => Math.exp(-(x * x) / (s * s));
  const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const m3 = (a, b, t) => [lp(a[0], b[0], t), lp(a[1], b[1], t), lp(a[2], b[2], t)];
  const nz = (x, y, z) => noise3(x + 31.4, y + 17.2, z + 9.7);
  const K = { blk: hx('#090506'), ox: hx('#36070a'), red: hx('#7c1310'), hot: hx('#c8351c'), gold: hx('#b3873c'), goldD: hx('#553a16'), sand: hx('#cfae78'), amber: hx('#ffa424'), amberD: hx('#5e1c05'),
    skin: hx('#b07a58'), skinD: hx('#7a4a36'), kohl: hx('#0a0506'), lip: hx('#5c0b10'), eye: hx('#cfc2b0'), steel: hx('#8b8f98'), iron: hx('#17171b'), horn: hx('#1a0c0a'), mem: hx('#2a1710'), tass: hx('#b3120f') };

  /* ---------- surface shading: [r, g, b, metal, rough, glow] ---------- */
  const chit = (p, t, gl = 0) => { const n = nz(p.x * 6, p.y * 6, p.z * 6), n2 = nz(p.x * 21, p.y * 21, p.z * 21); t = cl(t + (n - .5) * .4); const c = t < .5 ? m3(K.blk, K.ox, t * 2) : m3(K.ox, K.red, t * 2 - 1); return [c[0], c[1], c[2], .3, .13 + n2 * .2, gl]; };
  const lac = (p, t) => { const n = nz(p.x * 9, p.y * 9, p.z * 9); t = cl(t + (n - .5) * .16); const c = t < .5 ? m3(K.blk, K.ox, t * 2) : m3(K.ox, K.red, t * 2 - 1); return [c[0], c[1], c[2], .3, .17 + n * .1, 0]; };
  const gold = (p, d = 1) => { const n = nz(p.x * 30, p.y * 30, p.z * 30), c = m3(K.goldD, K.gold, cl(.45 + n * .7) * d); return [c[0], c[1], c[2], .55, .5 + n * .15, 0]; };
  const memb = (p, gl = 0) => { const n = nz(p.x * 17, p.y * 17, p.z * 17), c = m3(K.mem, K.sand, n * n * .75); return [c[0], c[1], c[2], 0, .95, gl]; };
  const iron = (p, t = 0) => { const n = nz(p.x * 26, p.y * 26, p.z * 26), c = m3(K.iron, K.steel, cl(t + n * .2)); return [c[0], c[1], c[2], .6, .48 + n * .2, 0]; };
  const glow = (c, e, r = .3) => [c[0], c[1], c[2], 0, r, e];

  /* ---------- a small tiled bump texture: pits, grain and long scratches for the chitin ---------- */
  let NRM = null;
  const bumpTex = () => {
    if (NRM) return NRM; const N = 128, h = new Float32Array(N * N), hs = (i, j, s) => { const v = Math.sin((i % s + s) % s * 127.1 + ((j % s + s) % s) * 311.7 + s * 13.7) * 43758.5453; return v - Math.floor(v); };
    const vn = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lp(lp(hs(X, Y, s), hs(X + 1, Y, s), a), lp(hs(X, Y + 1, s), hs(X + 1, Y + 1, s), a), b); };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N; let e = vn(u * 8, v * 8, 8) * .5 + vn(u * 16, v * 16, 16) * .3 + vn(u * 32, v * 32, 32) * .2;
      const cx = u * 12, cy = v * 12, X = Math.floor(cx), Y = Math.floor(cy); let pit = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const px = X + a + .2 + .6 * hs(X + a, Y + b, 12), py = Y + b + .2 + .6 * hs(X + a + 5, Y + b + 3, 12), r = .16 + .2 * hs(X + a + 2, Y + b + 7, 12), d = Math.hypot(cx - px, cy - py) / r; if (d < 1) pit = Math.max(pit, (1 - d * d)); }
      const sc = Math.pow(vn(u * 4 + vn(u * 8, v * 8, 8) * .6, v * 64, 64), 6); h[i + j * N] = e * .5 + pit * .55 - sc * .5; }
    const d = new Uint8Array(N * N * 4), at = (i, j) => h[(i + N) % N + ((j + N) % N) * N];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const dx = (at(i + 1, j) - at(i - 1, j)) * 3.2, dy = (at(i, j + 1) - at(i, j - 1)) * 3.2, l = Math.hypot(dx, dy, 1), q = (i + j * N) * 4; d[q] = (-dx / l * .5 + .5) * 255; d[q + 1] = (-dy / l * .5 + .5) * 255; d[q + 2] = (1 / l * .5 + .5) * 255; d[q + 3] = 255; }
    NRM = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); NRM.wrapS = NRM.wrapT = THREE.RepeatWrapping; NRM.magFilter = THREE.LinearFilter; NRM.minFilter = THREE.LinearMipmapLinearFilter; NRM.generateMipmaps = true; NRM.anisotropy = 4; NRM.needsUpdate = true; return NRM;
  };

  /* ---------- measurements ---------- */
  const BY = 1.12;                                            // body centre height
  const LEG = [0, 1, 2, 3].map(i => { const s = [.92, 1, 1.06, 1.17][i]; return { s, l1: 1.08 * s, l2: 1.16 * s, l3: .56 * s, hip: [.7, -.2, [.62, .22, -.18, -.6][i]], home: [[1.95, 1.55], [2.5, .6], [2.55, -.6], [2.1, -1.85]][i] }; });
  const TL = [.73, .79, .83, .87, .94], TR = [.3, .285, .27, .255, .24];        // tail segment lengths and radii
  const PA = .92, PB = .86;                                   // pincer arm lengths
  const AU = .62, AL = .56;                                   // queen's arm lengths
  const GRIP = [0, -.215, .07];                               // where the trident shaft passes through the right hand
  const HR = [.2, .26, .225], HC = [0, .17, .02];             // skull radii and centre (head bone space)
  const mesoA = t => .4 + .52 * Math.sin(PI * (.25 + .75 * cl(t))), mesoT = t => .3 + .1 * Math.sin(PI * (.2 + .8 * cl(t))), mesoB = t => lp(.4, .24, cl(t));

  const faceD = (x, y) => { const ax = Math.abs(x); let d = -.026 * G(ax - .082, .044) * G(y - .03, .027); d += .015 * G(y - .08, .02) * G(ax - .075, .09);
    const t = cl((.065 - y) / .15); d += (.01 + .058 * t * t) * G(x, .017 + .017 * t) * ss(-.122, -.088, y) * ss(.11, .05, y);
    d += .012 * G(ax - .105, .05) * G(y + .035, .04) + .016 * G(x, .045) * G(y + .14, .011) + .013 * G(x, .04) * G(y + .163, .011) - .02 * ss(-.06, -.26, y) + .016 * G(x, .04) * G(y + .2, .03) - .008 * G(ax - .045, .02) * G(y + .1, .02); return d; };
  const jaw = y => 1 - .5 * ss(0, -.26, y);
  const faceZ = (x, y) => { const yb = y < 0 ? y / .86 : y, xb = x / jaw(yb), q = 1 - (xb / HR[0]) ** 2 - (yb / HR[1]) ** 2, cz = Math.sqrt(Math.max(0, q)); return HR[2] * cz + faceD(x, y) * ss(0, .3, cz); };

  /* ---------- skeleton ---------- */
  function skeleton() {
    const root = new THREE.Group(), B = {}, list = [];
    const bone = (n, par, p, r) => { const b = new THREE.Bone(); b.name = n; b.rotation.order = 'YXZ'; b.position.set(p[0], p[1], p[2]); if (r) b.rotation.set(r[0], r[1], r[2]); B[n] = b; list.push(b); (par ? B[par] : root).add(b); return b; };
    bone('spin', null, [0, 0, 0]); bone('body', 'spin', [0, BY, 0]);
    for (const [sd, sg] of [['L', 1], ['R', -1]]) {
      LEG.forEach((L, i) => { bone('hip' + i + sd, null, [L.hip[0] * sg, BY + L.hip[1], L.hip[2]], [0, sg * PI / 2, 0]); bone('fem' + i + sd, 'hip' + i + sd, [0, 0, 0]); bone('tib' + i + sd, 'fem' + i + sd, [0, 0, L.l1]); bone('tar' + i + sd, 'tib' + i + sd, [0, 0, L.l2]); });
      bone('palA' + sd, 'body', [.5 * sg, -.14, 1.1], [0, sg * 1.0, 0]); bone('palB' + sd, 'palA' + sd, [0, 0, PA], [0, -sg * 1.2, 0]); bone('claw' + sd, 'palB' + sd, [0, 0, PB], [0, sg * .3, 0]); bone('fing' + sd, 'claw' + sd, [.2 * sg, 0, .62]);
    }
    bone('t0', 'body', [0, .02, -1.7], [0, PI, 0]); for (let i = 1; i < 5; i++) bone('t' + i, 't' + (i - 1), [0, 0, TL[i - 1]]); bone('tel', 't4', [0, 0, TL[4]]);
    bone('waist', 'body', [0, .34, .74]).scale.setScalar(1.06); bone('chest', 'waist', [0, .58, 0]); bone('neck', 'chest', [0, .84, 0]); bone('head', 'neck', [0, .2, .02]); bone('veil', 'head', [0, .15, .1]); for (const [sd, sg] of [['L', 1], ['R', -1]]) for (let i = 0; i < 4; i++) bone('rb' + i + sd, i ? 'rb' + (i - 1) + sd : 'head', i ? [0, -.24, 0] : [.11 * sg, .2, -.24]);
    for (const [sd, sg] of [['L', 1], ['R', -1]]) { bone('armU' + sd, 'chest', [.47 * sg, .68, -.02]); bone('armL' + sd, 'armU' + sd, [0, -AU, 0]); bone('hand' + sd, 'armL' + sd, [0, -AL, 0]); }
    root.updateMatrixWorld(true); return { root, B, list };
  }

  /* ---------- geometry ---------- */
  const CACHE = {};
  function geometry(low, SK) {
    if (CACHE[low]) return CACHE[low];
    const q = low ? .56 : 1, W = {}, idx = {}; SK.list.forEach((b, i) => { W[b.name] = b.matrixWorld.clone(); idx[b.name] = i; });
    const P = [], N = [], C = [], M = [], UV = [], SI = [], SW = [], I = [], tmp = new V3(), a3 = new V3(), b3 = new V3(), n3 = new V3(), rn = n => n.replace(/L$/, 'R');
    /* one parametric sheet: o = { b bone, nu, nv, f(u,v,out), sh(u,v,p,n), wrap, flip, sym, w(u,v), uv [su,sv], d dust, ao } */
    const S = (o) => {
      const nu = Math.max(o.mu || 3, Math.round(o.nu * (o.keep ? 1 : q))), nv = Math.max(o.mv || 1, Math.round(o.nv * (o.keep ? 1 : q))), Wm = W[o.b], cols = nu + 1, d = o.d ?? .5;
      for (let side = 0; side < (o.sym ? 2 : 1); side++) {
        const base = P.length / 3, pp = new Float32Array(cols * (nv + 1) * 3), nn = new Float32Array(cols * (nv + 1) * 3), bad = [];
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { o.f(i / nu, j / nv, tmp); tmp.applyMatrix4(Wm); if (side) tmp.x = -tmp.x; const k = (i + j * cols) * 3; pp[k] = tmp.x; pp[k + 1] = tmp.y; pp[k + 2] = tmp.z; }
        const at = (i, j, t) => { if (o.wrap) i = i < 0 ? i + nu : i > nu ? i - nu : i; else i = cl(i, 0, nu); j = cl(j, 0, nv); const k = (i + j * cols) * 3; return t.set(pp[k], pp[k + 1], pp[k + 2]); }; let fl = (o.flip ? 1 : 0) ^ side;
        if (o.flip === undefined) { let cx = 0, cy = 0, cz = 0, sum = 0; const nt = cols * (nv + 1); for (let k = 0; k < nt; k++) { cx += pp[k * 3]; cy += pp[k * 3 + 1]; cz += pp[k * 3 + 2]; } cx /= nt; cy /= nt; cz /= nt; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { at(i, j, tmp); a3.copy(at(i + 1, j, b3)).sub(tmp); b3.copy(at(i, j + 1, n3)).sub(tmp); n3.crossVectors(a3, b3); sum += n3.x * (tmp.x - cx) + n3.y * (tmp.y - cy) + n3.z * (tmp.z - cz); } fl = sum < 0 ? 1 : 0; }
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const i0 = o.wrap && i === 0 ? nu - 1 : i - 1, i1 = o.wrap && i === nu ? 1 : i + 1; a3.copy(at(i1, j, tmp)).sub(at(i0, j, b3)); at(i, j + 1, b3).sub(at(i, j - 1, tmp)); n3.crossVectors(a3, b3); const k = (i + j * cols) * 3; if (n3.lengthSq() < 1e-13) { bad.push([i, j]); continue; } n3.normalize(); if (fl) n3.negate(); nn[k] = n3.x; nn[k + 1] = n3.y; nn[k + 2] = n3.z; }
        for (const [i, j] of bad) { const jj = j === 0 ? 1 : j === nv ? nv - 1 : j, k = (i + j * cols) * 3; n3.set(0, 0, 0); for (let a = 0; a < nu; a++) { const r = (a + jj * cols) * 3; n3.x += nn[r]; n3.y += nn[r + 1]; n3.z += nn[r + 2]; } if (jj === j || n3.lengthSq() < 1e-9) { const r = ((i ? i - 1 : 1) + j * cols) * 3; n3.set(nn[r], nn[r + 1], nn[r + 2]); } if (n3.lengthSq() < 1e-9) n3.set(0, 1, 0); n3.normalize(); nn[k] = n3.x; nn[k + 1] = n3.y; nn[k + 2] = n3.z; }
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          const k = (i + j * cols) * 3, u = i / nu, v = j / nv; tmp.set(pp[k], pp[k + 1], pp[k + 2]); n3.set(nn[k], nn[k + 1], nn[k + 2]); const s = o.sh(u, v, tmp, n3); let r = s[0], g = s[1], b = s[2], me = s[3], ro = s[4];
          if (o.ao !== 0) { const sh = lp(o.ao ?? .45, 1, ss(-1, .15, n3.y)); r *= sh; g *= sh; b *= sh; }
          if (d > 0) { const n1 = nz(tmp.x * 3.1, tmp.y * 3.1, tmp.z * 3.1), n2 = nz(tmp.x * 13, tmp.y * 13, tmp.z * 13), kk = cl(d * (ss(.95, 0, tmp.y) * ss(.3, .75, n1) * (.45 + n2 * .8) + ss(.5, .95, n3.y) * ss(.45, .72, n1 * .6 + n2 * .4) * .45)) * (s[5] > .2 ? .2 : 1); r = lp(r, K.sand[0], kk); g = lp(g, K.sand[1], kk); b = lp(b, K.sand[2], kk); ro = lp(ro, 1, kk); me *= 1 - kk; }
          P.push(tmp.x, tmp.y, tmp.z); N.push(n3.x, n3.y, n3.z); C.push(r, g, b); M.push(me, ro, s[5]); if (o.uv) UV.push(u * o.uv[0], v * o.uv[1]); else UV.push(0, 0);
          const ws = o.w ? o.w(u, v) : [[o.b, 1]]; for (let a = 0; a < 4; a++) { const e = ws[a]; SI.push(e ? idx[side ? rn(e[0]) : e[0]] : 0); SW.push(e ? e[1] : 0); }
        }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + i + j * cols, r = a + cols; if (fl) I.push(a, r, a + 1, a + 1, r, r + 1); else I.push(a, a + 1, r, a + 1, r + 1, r); }
      }
    };
    /* shape helpers: each returns f(u, v, out) in bone space */
    const tubeZ = (len, rf) => (u, v, o) => { const a = u * T2, r = rf(a, v); o.set(Math.cos(a) * r[0] + (r[3] || 0), Math.sin(a) * r[1] + (r[2] || 0), v * len); };
    const ell = (c, r, df) => (u, v, o) => { const a = -u * T2, ph = v * PI, k = df ? df(a, ph) : 1; o.set(c[0] + r[0] * Math.sin(ph) * Math.sin(a) * k, c[1] + r[1] * Math.cos(ph) * k, c[2] + r[2] * Math.sin(ph) * Math.cos(a) * k); };
    const sweep = (pts, rad, up = [0, 1, 0], n = 20) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], p[2])), false, 'centripetal'), F = []; let nr = new V3(up[0], up[1], up[2]);
      for (let i = 0; i <= n; i++) { const t = cv.getTangent(i / n).normalize(), p = cv.getPoint(i / n), b = new V3().crossVectors(t, nr).normalize(); nr = new V3().crossVectors(b, t).normalize(); F.push([p, b, nr.clone()]); }
      return (u, v, o) => { const k = cl(v) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i, A = F[i], Bq = F[i + 1], a = -u * T2, r = rad(v, a), cx = Math.cos(a) * r[0], cy = Math.sin(a) * r[1];
        o.set(lp(A[0].x + A[1].x * cx + A[2].x * cy, Bq[0].x + Bq[1].x * cx + Bq[2].x * cy, f), lp(A[0].y + A[1].y * cx + A[2].y * cy, Bq[0].y + Bq[1].y * cx + Bq[2].y * cy, f), lp(A[0].z + A[1].z * cx + A[2].z * cy, Bq[0].z + Bq[1].z * cx + Bq[2].z * cy, f)); }; };
    const cap = (v, a = .05, b = a) => Math.sqrt(cl(v / a)) * Math.sqrt(cl((1 - v) / b));
    const spike = (b, p, dir, len, r, sh, sym, d) => { const D = new V3(dir[0], dir[1], dir[2]).normalize(), X = new V3().crossVectors(D, Math.abs(D.y) > .9 ? new V3(1, 0, 0) : new V3(0, 1, 0)).normalize(), Y = new V3().crossVectors(D, X);
      S({ b, nu: 3, nv: 1, keep: 1, sym, d: d ?? .3, ao: 0, f: (u, v, o) => { const a = u * T2, k = r * (1 - v); o.set(p[0] + D.x * len * v + (X.x * Math.cos(a) + Y.x * Math.sin(a)) * k, p[1] + D.y * len * v + (X.y * Math.cos(a) + Y.y * Math.sin(a)) * k, p[2] + D.z * len * v + (X.z * Math.cos(a) + Y.z * Math.sin(a)) * k); }, sh }); };

    /* ===== the scorpion: trunk ===== */
    // belly and flanks, one closed dark hull under the plates
    S({ b: 'body', nu: 20, nv: 16, wrap: 1, uv: [5, 5], ao: .3, f: (u, v, o) => { const th = u * T2, t = lp(-.6, 1.02, v), k = cap(v, .08, .04) * .93, c = Math.cos(th), sg = 1 - .03 * Math.pow(Math.abs(Math.sin(t * 7 * PI)), 12), a = t < 0 ? .77 * (1 - .25 * t * t / .36) : mesoA(t); o.set(a * k * Math.sin(th), (c > 0 ? mesoT(t) * .9 : mesoB(t) * sg) * k * c, .15 - t * 1.9); },
      sh: (u, v, p, n) => { const t = lp(-.6, 1.02, v), s = Math.pow(Math.abs(Math.sin(t * 7 * PI)), 10); return n.y < -.2 ? chit(p, .3 - s * .3) : memb(p); } });
    // seven overlapping back plates
    for (let i = 0; i < 7; i++) S({ b: 'body', nu: 22, nv: 7, uv: [6, 1.2], f: (u, v, o) => { const th = lp(-2.05, 2.05, u), vv = Math.min(v, .88), t = (i - .1 + vv * 1.22) / 7, r = .975 + .07 * ss(0, .85, vv) - ss(.88, 1, v) * .1, c = Math.cos(th), kn = .03 * G(th, .14) * ss(.1, .6, vv) + .018 * G(Math.abs(th) - .95, .12) * ss(.2, .8, vv);
        o.set(mesoA(t) * r * Math.sin(th), (c > 0 ? mesoT(t) : mesoB(t) * .5) * r * c + kn, .15 - t * 1.9); },
      sh: (u, v, p) => v > .9 ? chit(p, .12) : chit(p, .1 + .75 * ss(.35, .88, v) * (.6 + .4 * Math.abs(u - .5) * 2) + .25 * G(u - .5, .05), 0) });
    // head shield, closed at the front
    S({ b: 'body', nu: 24, nv: 14, wrap: 1, uv: [6, 4], f: (u, v, o) => { const th = u * T2, w = cl((v - .68) / .32), k = Math.pow(Math.cos(w * PI / 2), .62) * (1.05 - .05 * ss(0, .12, v)), z = v < .68 ? lp(.02, .98, v / .68) : .98 + .44 * Math.sin(w * PI / 2), s = v, a = .8 * (1 - .22 * s * s), c = Math.cos(th);
        o.set(a * k * Math.sin(th), (c > 0 ? (.37 - .1 * ss(.55, 1, s)) * c + .03 * G(Math.abs(th) - .7, .2) * ss(.3, .7, s) : .36 * c) * k, z); },
      sh: (u, v, p, n) => n.y < -.35 ? memb(p) : chit(p, .12 + .55 * ss(.3, .9, v) * ss(-.2, .6, n.y)) });
    // jaws and side eyes
    S({ b: 'body', nu: 8, nv: 6, wrap: 1, sym: 1, f: sweep([[.15, -.1, 1.3], [.17, -.2, 1.5], [.13, -.34, 1.62], [.06, -.42, 1.58]], (v) => { const r = lp(.09, .012, Math.pow(v, 1.4)) * cap(v, .08, .001); return [r, r * 1.2]; }), sh: (u, v, p) => v > .7 ? [K.horn[0], K.horn[1], K.horn[2], .4, .18, 0] : chit(p, .3) });
    for (const e of [[.5, .13, 1.12], [.44, .14, 1.22], [.36, .14, 1.3]]) S({ b: 'body', nu: 6, nv: 4, wrap: 1, sym: 1, d: 0, ao: 0, f: ell(e, [.04, .04, .04]), sh: () => glow(K.amber, 1.6, .1) });

    /* ===== legs ===== */
    LEG.forEach((L, i) => {
      const s = L.s, fb = 'fem' + i + 'L', tb = 'tib' + i + 'L', rb = 'tar' + i + 'L';
      S({ b: 'body', nu: 9, nv: 6, wrap: 1, sym: 1, f: ell([L.hip[0] - .08, L.hip[1], L.hip[2]], [.26, .17, .17]), sh: (u, v, p) => chit(p, .25), uv: [2, 1] });   // socket
      S({ b: fb, nu: 10, nv: 9, wrap: 1, sym: 1, uv: [2, 3], f: tubeZ(L.l1, (a, v) => { const r = lp(.15, .112, v) * s * (1 + .22 * G(v - .06, .07) + .28 * G(v - .95, .06)) * cap(v, .04), kl = 1 + .2 * Math.pow(Math.max(0, Math.sin(a)), 8); return [r * .82, r * kl]; }),
        sh: (u, v, p) => (v < .05 || v > .965) ? memb(p) : chit(p, .05 + .25 * v + .5 * Math.pow(Math.max(0, Math.sin(u * T2)), 8)) });
      S({ b: tb, nu: 10, nv: 9, wrap: 1, sym: 1, uv: [2, 3], f: tubeZ(L.l2, (a, v) => { const r = lp(.118, .074, v) * s * (1 + .3 * G(v - .05, .06) + .22 * G(v - .96, .05)) * cap(v, .04), kl = 1 + .22 * Math.pow(Math.max(0, Math.sin(a)), 8); return [r * .8, r * kl]; }),
        sh: (u, v, p) => (v < .04 || v > .965) ? memb(p) : chit(p, .15 + .35 * v + .5 * Math.pow(Math.max(0, Math.sin(u * T2)), 8)) });
      S({ b: rb, nu: 8, nv: 8, wrap: 1, sym: 1, uv: [1.5, 2], f: tubeZ(L.l3, (a, v) => { const r = lp(.078, .008, Math.pow(v, 1.25)) * s * (1 + .3 * G(v - .05, .06)) * cap(v, .04, .001); return [r * .75, r * 1.15, -.1 * s * v * v]; }),
        sh: (u, v, p) => v < .05 ? memb(p) : v > .72 ? [K.horn[0], K.horn[1], K.horn[2], .4, .2, 0] : chit(p, .8 - .5 * v) });
      const nb = low ? 3 : 6; for (let k = 0; k < nb; k++) { const v = (k + .7) / (nb + .6), sd = k % 2 ? 1 : -1; spike(tb, [sd * .05 * s, -.07 * s, v * L.l2], [sd * .5, -1, .5], .16 * s, .012, (u, vv, p) => [K.sand[0] * .5, K.sand[1] * .42, K.sand[2] * .3, 0, .6, 0], 1); if (k < nb - 1) spike(rb, [sd * .03 * s, -.05 * s - .1 * s * v * v, v * L.l3 * .8], [sd * .5, -1, .6], .11 * s, .009, (u, vv, p) => [K.sand[0] * .5, K.sand[1] * .42, K.sand[2] * .3, 0, .6, 0], 1); }
      spike(fb, [0, .14 * s, L.l1 * .93], [0, 1, .6], .12 * s, .032, (u, v, p) => chit(p, .35 + .4 * v), 1);   // knee thorn
    });

    /* ===== pincers ===== */
    const armR = (r0, r1) => (a, v) => { const r = lp(r0, r1, ss(0, 1, v)) * (1 + .1 * G(v - .08, .08)) * cap(v, .06, .05), kl = 1 + .1 * Math.pow(Math.abs(Math.cos(a * 2)), 10) + .14 * Math.pow(Math.max(0, Math.sin(a)), 10); return [r * kl, r * .85 * kl]; };
    const armS = t0 => (u, v, p) => (v < .05 || v > .96) ? memb(p) : chit(p, t0 * .5 + .25 * v + .5 * Math.pow(Math.abs(Math.cos(u * T2 * 2)), 10));
    S({ b: 'body', nu: 10, nv: 6, wrap: 1, sym: 1, f: ell([.5, -.14, 1.1], [.24, .2, .24]), sh: (u, v, p) => chit(p, .3), uv: [2, 1] });
    S({ b: 'palAL', nu: 12, nv: 9, wrap: 1, sym: 1, uv: [3, 3], f: tubeZ(PA, armR(.16, .2)), sh: armS(.1) });
    S({ b: 'palBL', nu: 12, nv: 9, wrap: 1, sym: 1, uv: [3, 3], f: tubeZ(PB, armR(.175, .22)), sh: armS(.2) });
    for (let k = 0; k < 4; k++) { spike('palBL', [.19, .05, .22 + k * .17], [1, .5, .25], .15, .035, (u, v, p) => chit(p, .95), 1); if (k < 3) spike('palAL', [.16, .06, .3 + k * .2], [1, .6, .2], .11, .03, (u, v, p) => chit(p, .9), 1); }
    // the hand: a heavy ridged bulb, a fixed finger, a hinged finger
    S({ b: 'clawL', nu: 18, nv: 14, wrap: 1, sym: 1, uv: [4, 3], f: (u, v, o) => { const a = u * T2, z = lp(-.08, .86, v), t = v, r = Math.pow(Math.sin(PI * cl(t * .88 + .03)), .55) * cap(v, .03, .03), kl = 1 + .07 * Math.pow(Math.abs(Math.cos(a * 2.5 + .4)), 6), w = .36 * (1 - .25 * ss(.6, 1, t)); o.set(Math.cos(a) * w * r * kl + .03, Math.sin(a) * .24 * r * kl, z); },
      sh: (u, v, p) => v < .05 ? memb(p) : chit(p, .08 + .4 * v + .45 * Math.pow(Math.abs(Math.cos(u * T2 * 2.5 + .4)), 6)) });
    const fingR = (w, h) => (v, a) => { const k = Math.pow(1 - v, .7) * cap(v, .05, .001) + .04, c = Math.cos(a), tooth = c < -.3 ? 1 + .22 * Math.pow(Math.abs(Math.sin(v * 9 * PI)), 2) * (1 - v) : 1; return [w * k * tooth, h * k]; };
    const fingS = (u, v, p) => v > .78 ? [K.horn[0] + .06 * (v - .78), K.horn[1], K.horn[2], .45, .14, 0] : chit(p, .75 - .6 * v);
    S({ b: 'clawL', nu: 10, nv: 12, wrap: 1, sym: 1, uv: [2, 3], f: sweep([[-.17, 0, .6], [-.25, 0, 1.0], [-.21, 0, 1.4], [-.02, 0, 1.72]], fingR(.1, .15), [0, 1, 0], 24), sh: fingS });
    S({ b: 'fingL', nu: 10, nv: 12, wrap: 1, sym: 1, uv: [2, 3], f: sweep([[-.02, 0, -.06], [.07, 0, .34], [.03, 0, .74], [-.17, 0, 1.08]], (v, a) => { const r = fingR(.1, .14)(v, a + PI); return r; }, [0, 1, 0], 24), sh: fingS });
    S({ b: 'clawL', nu: 8, nv: 5, wrap: 1, sym: 1, f: ell([.2, 0, .62], [.1, .17, .11]), sh: (u, v, p) => memb(p) });   // hinge
    for (let k = 0; k < (low ? 3 : 6); k++) spike('clawL', [.3 * Math.cos(k * 1.1), .2 * Math.sin(k * 1.1 + .4) + .05, .2 + k * .09], [Math.cos(k * 1.1), 1, .4], .13, .011, () => [K.sand[0] * .5, K.sand[1] * .42, K.sand[2] * .3, 0, .6, 0], 1);

    /* ===== tail ===== */
    const KE = [PI / 2 - .62, PI / 2 + .62, 0, PI, -PI / 2 - .55, -PI / 2 + .55], keel = a => { let k = 0; for (const e of KE) { let d = a - e; d = Math.atan2(Math.sin(d), Math.cos(d)); k += G(d, .13); } return k; };
    for (let i = 0; i < 5; i++) { const R = TR[i], L = TL[i];
      S({ b: 't' + i, nu: 20, nv: 10, wrap: 1, uv: [4, 2], d: .35, f: tubeZ(L, (a, v) => { const pr = (lp(.84, 1, ss(0, .4, v)) + .1 * ss(.6, .92, v)) * cap(v, .04, .05), kk = keel(a), r = R * pr * (1 + .13 * kk * (1 + .3 * Math.sin(v * 26)) + .12 * kk * G(v - .9, .07) - .07 * G(Math.atan2(Math.sin(a - PI / 2), Math.cos(a - PI / 2)), .3)); return [r, r * .93]; }),
        sh: (u, v, p) => (v < .035 || v > .975) ? memb(p, .25 + i * .12) : chit(p, .04 + .12 * v + .7 * cl(keel(u * T2)) * (.5 + v * .5)) });
      if (i) S({ b: 't' + i, nu: 10, nv: 6, wrap: 1, d: 0, f: ell([0, 0, -.02], [R * .9, R * .84, .17]), sh: (u, v, p) => { const n = nz(p.x * 20, p.y * 20, p.z * 20); return [.16 + .1 * n, .04 + .03 * n, .012, 0, .75, .25 + i * .12]; } }); }
    S({ b: 'tel', nu: 16, nv: 12, wrap: 1, d: 0, uv: [3, 2], f: tubeZ(.74, (a, v) => { const r = .265 * Math.pow(Math.sin(PI * cl(v * .93 + .05)), .6) * (1 + .05 * Math.pow(Math.abs(Math.cos(a * 3)), 4)); return [r, r * .95, .06 * v * v]; }),
      sh: (u, v, p) => { const vein = Math.pow(Math.abs(Math.cos(u * T2 * 3)), 4), k = ss(.45, 1, v) * (1 - vein) * .55, g = k * 1.1; const c = m3(m3(K.blk, K.red, .25 + .5 * vein * (1 - v)), K.amber, k); return [c[0], c[1], c[2], .25, .16, g]; } });
    S({ b: 'tel', nu: 10, nv: 12, wrap: 1, d: 0, ao: 0, f: sweep([[0, .06, .6], [0, .14, .88], [0, .36, 1.1], [0, .68, 1.16]], (v) => { const r = lp(.125, .006, Math.pow(v, .8)); return [r, r]; }, [1, 0, 0], 20), sh: (u, v) => { const c = m3(K.amberD, K.amber, ss(.1, .75, v)); return [c[0], c[1], c[2], 0, .18, .5 + 3.2 * ss(.15, .9, v)]; } });

    /* ===== the queen ===== */
    // skirt of long lacquer petals that hides the join
    const petal = (ang, len, wid, y0, drop, r0, og = [0, .34, .74]) => { const sx = Math.sin(ang), cz = Math.cos(ang); return (u0, v, o) => { const u = .5 + .5 * Math.sign(2 * u0 - 1) * Math.pow(Math.abs(2 * u0 - 1), .4), w = wid * Math.pow(Math.sin(PI * cl(v * .8 + .14)), .7) * (1 - Math.pow(v, 5)), x = (u - .5) * w, rho = r0 + len * v, y = y0 - drop * Math.pow(v, 1.25) + .1 * ss(.72, 1, v) * len + .05 * Math.cos((u - .5) * PI) * (1 - v * .5) + .02 * G(u - .5, .12); o.set(og[0] + sx * rho + cz * x, og[1] + y, og[2] + cz * rho - sx * x); }; };
    const petalS = (u, v, p) => { const e = Math.pow(Math.abs(u - .5) * 2, .4); return e > .97 ? gold(p) : lac(p, .03 + .85 * ss(.9, .0, e) * ss(.1, .75, v)); };
    for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * T2; S({ b: 'body', nu: 6, nv: 8, flip: 1, d: .25, ao: .7, f: petal(a, .92 - .1 * Math.abs(Math.cos(a)) + (Math.cos(a) > .5 ? .1 : 0), .58, .4, .52 + (Math.cos(a) > .5 ? .3 : 0), .26), sh: petalS }); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * T2; S({ b: 'waist', nu: 6, nv: 7, flip: 1, d: .1, ao: .7, f: petal(a, .46, .38, .5, .26, .2, [0, 0, 0]), sh: petalS }); }
    // torso: banded waist, breastplate
    const TS = [[-.12, .3, .25], [.1, .255, .2], [.3, .2, .165], [.5, .225, .18], [.68, .275, .215], [.86, .32, .235], [1.04, .385, .215], [1.22, .43, .175], [1.33, .36, .15], [1.42, .13, .12]];
    const tors = y => { let i = 0; while (i < TS.length - 2 && y > TS[i + 1][0]) i++; const A = TS[i], Bq = TS[i + 1], f = ss(0, 1, (y - A[0]) / (Bq[0] - A[0])); return [lp(A[1], Bq[1], f), lp(A[2], Bq[2], f)]; };
    S({ b: 'waist', nu: 28, nv: 30, wrap: 1, d: 0, ao: .75, w: (u, v) => { const y = lp(-.12, 1.42, v), k = ss(.38, .74, y); return [['waist', 1 - k], ['chest', k]]; },
      f: (u, v, o) => { const a = u * T2, y = lp(-.12, 1.42, v), [hw, hd] = tors(y), sx = Math.sin(a), cz = Math.cos(a), bx = Math.sign(sx) * Math.pow(Math.abs(sx), .85), band = y < .64 ? 1 + .05 * (1 - ((y + .12) / .127) % 1) : 1; let x = hw * bx * band, z = hd * cz * band;
        if (cz > 0 && y > .6) { z += (.075 * G(Math.abs(x) - .15, .115) * G(y - .9, .13) + .028 * G(x, .035) * ss(.62, .75, y) * ss(1.3, 1.1, y)) * ss(0, .4, cz); }
        if (cz < 0) z -= .03 * G(x, .05) * ss(.3, .6, y) * ss(1.3, 1.1, y) - .02 * G(Math.abs(x) - .17, .1) * G(y - 1.05, .12);
        o.set(x, y, z - .01 - .03 * ss(.5, 1.2, y)); },
      sh: (u, v, p) => { const y = lp(-.12, 1.42, v), fr = ((y + .12) / .127) % 1, sx = Math.sin(u * T2), cz = Math.cos(u * T2); if (y < .62) return lac(p, .02 + .8 * (1 - fr) * (1 - fr));
        if (y < .68 || y > 1.36) return gold(p); const b = G(Math.abs(sx * .33) - .15, .1) * G(y - .9, .14); return lac(p, .12 + .75 * b + (cz < 0 ? -.1 : 0)); } });
    S({ b: 'chest', nu: 12, nv: 6, wrap: 1, d: 0, ao: 0, f: ell([0, .52, .225], [.06, .06, .028]), sh: (u, v, p) => v < .25 ? glow(K.hot, .45, .12) : gold(p) });
    for (let k = 0; k < 5; k++) { const a = (k - 2) * .62; spike('chest', [Math.sin(a) * .07, .52 - Math.cos(a) * .07, .225], [Math.sin(a), -Math.cos(a), .25], .13, .022, (u, v, p) => gold(p), 0, 0); }
    // neck and high collar
    S({ b: 'neck', nu: 10, nv: 4, wrap: 1, d: 0, f: (u, v, o) => { const a = u * T2, r = .085 + .012 * Math.pow(Math.abs(Math.sin(v * 3 * PI)), 2); o.set(Math.sin(a) * r, lp(-.08, .26, v), Math.cos(a) * r * 1.05); }, sh: (u, v, p) => (v * 3) % 1 < .18 ? gold(p, .7) : lac(p, .05) });
    S({ b: 'chest', nu: 20, nv: 5, d: 0, f: (u, v, o) => { const a = lp(-2.75, 2.75, u), bk = ss(.2, 2.4, Math.abs(a)), r = lp(.13, .2 + .08 * bk, v) , y = .78 + v * (.1 + .2 * bk) ; o.set(Math.sin(a) * r * 1.15, y, Math.cos(a) * r - .03 - .04 * v * bk); }, sh: (u, v, p) => v > .86 ? gold(p) : lac(p, .2 + .6 * v) });
    // shoulders: three flared plates each, the last with an upswept point
    for (let k = 0; k < 3; k++) S({ b: k ? 'armUL' : 'chest', sym: 1, nu: 20, nv: 6, d: 0, f: (u, v, o) => { const th = lp(-1.9, 1.9, u), vv = Math.min(v, .88), x = -.2 + k * .12 + vv * .19, R = (.185 + k * .03 + .06 * ss(0, .9, vv) - .06 * ss(.88, 1, v) + .01 * Math.cos(th * 8) * ss(.1, .6, vv)) * (1 + (k === 2 ? .55 * G(th, .5) * ss(.3, 1, vv) : 0)), lift = k === 2 ? .16 * ss(.4, 1, vv) * G(th, .7) : 0, ox = k ? 0 : .47, oy = k ? .02 : .7;
        o.set(ox + x + lift * .6, oy + Math.cos(th) * R * .9 + lift - .05 * k, (k ? 0 : -.02) + Math.sin(th) * R * 1.08); },
      sh: (u, v, p) => (v > .86 || Math.abs(u - .5) > .475) ? gold(p) : lac(p, .06 + .5 * ss(.1, .8, v) * G(u - .5, .3) + .3 * Math.max(0, Math.cos(lp(-1.9, 1.9, u) * 8)) * ss(.1, .6, v)) });
    // arms
    S({ b: 'armUL', sym: 1, nu: 10, nv: 12, wrap: 1, d: 0, f: (u, v, o) => { const a = u * T2, r = lp(.105, .082, v) * (1 + .06 * (1 - (v * 4) % 1)) * cap(v, .03); o.set(Math.cos(a) * r, -v * AU, Math.sin(a) * r); }, sh: (u, v, p) => lac(p, .03 + .75 * Math.pow(1 - (v * 4) % 1, 2)) });
    S({ b: 'armLL', sym: 1, nu: 8, nv: 6, wrap: 1, d: 0, f: ell([0, 0, -.01], [.105, .11, .115]), sh: (u, v, p) => lac(p, .7) });
    spike('armLL', [0, 0, -.09], [0, .25, -1], .2, .05, (u, v, p) => gold(p), 1, 0);
    S({ b: 'armLL', sym: 1, nu: 12, nv: 8, wrap: 1, d: 0, f: (u, v, o) => { const a = u * T2, r = lp(.1, .066, ss(0, 1, v)) * (1 + .12 * ss(.86, .97, v)) * cap(v, .03), fin = 1 + .5 * Math.pow(Math.max(0, Math.cos(a)), 14) * Math.sin(PI * cl(v * 1.1)); o.set(Math.cos(a) * r * fin, -v * (AL - .02), Math.sin(a) * r); },
      sh: (u, v, p) => (v > .86 || v < .08) ? gold(p) : lac(p, .2 + .7 * Math.pow(Math.max(0, Math.cos(u * T2)), 6)) });
    // hands: plated gauntlets. Left open and clawed, right closed on the trident
    const fing = (b, pts, r0, r1, tip) => S({ b, nu: 6, nv: 7, wrap: 1, d: 0, ao: .8, f: sweep(pts, (v) => { const r = lp(r0, r1, v) * (1 + .22 * Math.pow(Math.abs(Math.sin(v * 3 * PI)), 3)) * cap(v, .05, tip ? .001 : .08) * (tip && v > .75 ? lp(1, .15, (v - .75) / .25) : 1); return [r, r]; }, [1, 0, 0], 14), sh: (u, v, p) => (tip && v > .72) ? gold(p) : lac(p, .1 + .5 * Math.pow(Math.abs(Math.sin(v * 3 * PI)), 3)) });
    for (const [b, sg] of [['handL', 1], ['handR', -1]]) {
      S({ b, nu: 10, nv: 7, wrap: 1, d: 0, f: ell([0, -.1, .005], [.078, .115, .04]), sh: (u, v, p) => lac(p, .5 + .4 * Math.sin(u * T2)) });
      S({ b, nu: 10, nv: 3, wrap: 1, d: 0, f: (u, v, o) => { const a = u * T2, r = lp(.075, .095, v); o.set(Math.cos(a) * r, lp(-.04, .07, v), Math.sin(a) * r * .8); }, sh: (u, v, p) => v > .7 ? gold(p) : lac(p, .4) });
      for (let k = 0; k < 4; k++) { const x = (k - 1.5) * .037 * sg, ln = [.92, 1, .97, .8][k];
        if (sg < 0) { const c = (al, r = .075) => [x, GRIP[1] - r * Math.sin(al), GRIP[2] - r * Math.cos(al)]; fing(b, [c(-.5, .08), c(.5), c(1.6), c(2.7), c(3.7, .07)], .022, .017, 0); }
        else fing(b, [[x, -.19, .01], [x * 1.25, -.19 - .08 * ln, .035], [x * 1.4, -.19 - .15 * ln, .085], [x * 1.45, -.19 - .19 * ln, .15]], .021, .014, 1); }
      if (sg < 0) fing(b, [[-.07, -.1, .02], [-.085, -.16, .09], [-.04, -.2, .15], [.02, -.235, .145]], .024, .018, 0); else fing(b, [[.07, -.09, .02], [.12, -.14, .06], [.14, -.2, .11], [.13, -.25, .16]], .023, .014, 1);
    }
    // head
    const warp = s => Math.sign(s) * Math.pow(Math.abs(s), 1.45);
    S({ b: 'head', nu: 40, nv: 30, wrap: 1, d: 0, ao: .8, f: (u, v, o) => { const th = -PI * warp(2 * u - 1), ph = v * PI, cz = Math.cos(th) * Math.sin(ph); const yb = Math.cos(ph) * HR[1]; let y = yb < 0 ? yb * .86 : yb, x = Math.sin(th) * Math.sin(ph) * HR[0] * jaw(yb), z = cz * HR[2]; if (cz > 0) z += faceD(x, y) * ss(0, .3, cz); o.set(HC[0] + x, HC[1] + y, HC[2] + z); },
      sh: (u, v, p) => { const x = p.x, y = p.y - W.head.elements[13] - HC[1], ax = Math.abs(x), n = nz(p.x * 14, p.y * 14, p.z * 14); let c = m3(K.skin, K.skinD, cl(ss(.0, -.24, y) * .7 + ss(.1, .2, ax) * .5 + (n - .5) * .25));
        const band = ss(-.012, .004, y) * ss(.082, .066, y + ax * .08) * ss(.215, .17, ax), edge = ss(-.03, -.008, y) * ss(.1, .075, y) * ss(.22, .15, ax); c = m3(c, K.red, edge * .75); c = m3(c, K.kohl, band);
        const sh0 = lp(1, .55, ss(-.02, -.07, y)); c = [c[0] * sh0, c[1] * sh0, c[2] * sh0]; const lipm = G(x, .05) * G(y + .151, .017); c = m3(c, K.lip, cl(lipm * 1.6));  const dots = G(ax - .135, .008) * G(y - .092, .008) + G(ax - .165, .008) * G(y - .085, .008); if (dots > .5) c = K.gold;
        return [c[0], c[1], c[2], band > .5 ? .1 : 0, band > .5 ? .35 : .52, 0]; } });
    // eyes: almond patches, lids and gold brows
    const eyeP = (ex, ey, o, lift = 0) => { const x = .082 + ex * .05, y = .03 + ey * .0195 * Math.pow(Math.max(0, 1 - ex * ex), .55) + ex * .011 + .004 * (1 - ex * ex); o.set(HC[0] + x, HC[1] + y, HC[2] + faceZ(x, y) + lift + .012 * (1 - ex * ex) * (1 - ey * ey * .6)); };
    S({ b: 'head', sym: 1, nu: 16, nv: 10, d: 0, ao: 0, keep: 1, f: (u, v, o) => eyeP(u * 2 - 1, 1 - v * 2, o, .003), sh: (u, v) => { const ex = u * 2 - 1, ey = 1 - v * 2, dx = (ex + .06) * .05, dy = ey * .0195 * Math.pow(Math.max(0, 1 - ex * ex), .55), r = Math.hypot(dx, dy);
        if (Math.abs(dx) < .0042 && Math.abs(dy) < .013) return [.01, .005, .005, 0, .1, 0]; if (r < .0185) { const c = m3(K.amber, K.hot, ss(.008, .0185, r)); return [c[0], c[1], c[2], 0, .1, 1.9 - 60 * r]; } const sd = .75 - .4 * ss(0, 1, ey); return [K.eye[0] * sd, K.eye[1] * sd, K.eye[2] * sd, 0, .15, .08]; } });
    S({ b: 'head', sym: 1, nu: 22, nv: 4, wrap: 0, d: 0, ao: 0, keep: 1, f: (u, v, o) => { const a = u * T2, ex = Math.cos(a) * 1.04, ey = Math.sin(a), up = ey > 0, rr = (up ? .0075 : .0045) * (1 + (ex > .7 ? (ex - .7) * 2 : 0)), b = v * T2; eyeP(cl(ex, -1, 1), ey, o, .008 + Math.cos(b) * rr); if (Math.abs(ex) > 1) { o.x += (ex - Math.sign(ex)) * .5; } o.y += Math.sin(b) * rr * (up ? 1 : .7) + (ex > .9 ? (ex - .9) * .08 : 0); o.x += ex > .9 ? (ex - .9) * .25 : 0; }, sh: () => [K.kohl[0], K.kohl[1], K.kohl[2], 0, .3, 0] });
    S({ b: 'head', sym: 1, nu: 6, nv: 8, wrap: 1, d: 0, ao: 0, f: (u, v, o) => { const a = u * T2, x = lp(.028, .165, v), y = .083 + .022 * Math.sin(PI * cl(v * .8 + .1)) - .012 * v, r = lp(.0085, .003, v) * cap(v, .1, .02); o.set(HC[0] + x, HC[1] + y + Math.sin(a) * r, HC[2] + faceZ(x, y) + .004 + Math.cos(a) * r * .6); }, sh: (u, v, p) => gold(p) });
    // helmet: lacquer skull with a gold brow band, neck guard, horns, crest
    const rimY = a => { const c = Math.cos(a); return lp(-.1, .125, ss(-.15, .85, c)) - .1 * G(Math.abs(a) - 1.35, .28); };
    S({ b: 'head', nu: 48, nv: 12, wrap: 1, d: 0, ao: .8, f: (u, v, o) => { const a = -u * T2, ye = rimY(a), phE = Math.acos(cl(ye / (HR[1] * 1.08), -1, 1)), vv = Math.min(v, .9) / .9, ph = phE * vv, k = 1.09 + .035 * ss(.82, 1, vv) - .05 * ss(.9, 1, v) + .03 * G(Math.atan2(Math.sin(a), Math.cos(a)), .2) * ss(.2, 1, vv) + .016 * Math.pow(Math.abs(Math.cos(a * 6)), 10) * ss(.12, .5, vv) * (1 - ss(.74, .84, vv));
        o.set(HC[0] + Math.sin(a) * Math.sin(ph) * (HR[0] + .012) * k, HC[1] + Math.cos(ph) * HR[1] * k, HC[2] + Math.cos(a) * Math.sin(ph) * HR[2] * k); },
      sh: (u, v, p) => v > .84 ? gold(p) : lac(p, .05 + .55 * ss(.1, .75, v) + .4 * Math.pow(Math.abs(Math.cos(u * T2 * 6)), 10)) });
    for (let k = 0; k < 3; k++) S({ b: 'head', nu: 18, nv: 4, d: 0, f: (u, v, o) => { const a = PI + lp(-2.05, 2.05, u), vv = Math.min(v, .85), y = rimY(a) + .02 - k * .075 - vv * .1, r = 1.1 + k * .13 + vv * .2 - ss(.85, 1, v) * .12, fl = 1 + .25 * ss(1.5, 2.05, Math.abs(a - PI)) * (k * .5 + vv); o.set(HC[0] + Math.sin(a) * HR[0] * r * fl, HC[1] + y + .05 * ss(1.4, 2.05, Math.abs(a - PI)) * (k + vv), HC[2] + Math.cos(a) * HR[2] * r * .95); },
      sh: (u, v, p) => (v > .78 || Math.abs(u - .5) > .47) ? gold(p) : lac(p, .1 + .7 * v) });
    S({ b: 'head', sym: 1, nu: 10, nv: 20, wrap: 1, d: 0, uv: [2, 5], f: sweep([[.17, .27, -.02], [.36, .35, -.1], [.54, .54, -.12], [.59, .76, -.02], [.47, .94, .14]], (v) => { const r = lp(.082, .01, Math.pow(v, .85)) * (1 + .13 * Math.pow(Math.abs(Math.sin(v * 13 * PI)), 2) * (1 - v)); return [r, r * .9]; }, [0, 0, 1], 30),
      sh: (u, v, p) => v < .07 || (v > .5 && v < .54) ? gold(p) : v > .86 ? gold(p, .9) : chit(p, .1 + .6 * Math.pow(Math.abs(Math.sin(v * 13 * PI)), 2) * (1 - v)) });
    S({ b: 'head', nu: 12, nv: 10, d: 0, ao: 0, flip: 0, f: (u, v, o) => { const x = (u - .5) * .14 * Math.pow(Math.sin(PI * cl(v * .82 + .16)), .8) * (1 - Math.pow(v, 3)), y = .28 + v * .22, a = .5 * v; o.set(x, HC[1] + y - .17 + .06, HC[2] + .225 - .1 * v * v + .03 * Math.cos((u - .5) * PI) + .02); }, sh: (u, v, p) => { const e = Math.abs(u - .5) * 2; return e > .62 || v > .88 ? gold(p) : G(u - .5, .1) * G(v - .32, .1) > .45 ? glow(K.hot, 1.1, .1) : lac(p, .1); } });
    S({ b: 'head', nu: 8, nv: 6, wrap: 1, d: 0, ao: 0, f: ell([0, HC[1] + .105, HC[2] + .235], [.017, .028, .014]), sh: () => glow(K.amber, 1.2, .08) });
    // veil: a gold band under the eyes and fine chains that hang from it
    const vArc = (a, o) => o.set(Math.sin(a) * .228, HC[1] - .016 + .016 * (1 - Math.cos(a)), HC[2] + Math.cos(a) * .292 - .01);
    S({ b: 'head', nu: 5, nv: 20, wrap: 1, d: 0, ao: 0, f: (u, v, o) => { const a = lp(-1.42, 1.42, v), b = u * T2; vArc(a, o); o.y += Math.sin(b) * .006; const k = Math.cos(b) * .005; o.x += Math.sin(a) * k; o.z += Math.cos(a) * k; }, sh: (u, v, p) => gold(p) });
    const NC = low ? 15 : 27; for (let k = 0; k < NC; k++) { const a = lp(-1.3, 1.3, k / (NC - 1)), len = .36 - .12 * Math.abs(a) / 1.3 - (k % 2) * .03, links = low ? 7 : 11;
      S({ b: 'head', nu: 3, nv: links * 2, keep: 1, wrap: 1, d: 0, ao: 0, w: (u, v) => { const t = cl(v * 1.15); return [['head', 1 - t], ['veil', t]]; }, f: (u, v, o) => { const b = u * T2, j = Math.round(v * links * 2), end = v > .999, r = end ? 0 : v > .9 ? .008 : (j % 2 ? .0046 : .002); vArc(a, o); o.y -= v * len; o.x += Math.cos(b) * r - .035 * v * v * Math.sin(a); o.z += Math.sin(b) * r - .07 * v * v * Math.cos(a); }, sh: (u, v, p) => v > .88 ? glow(K.hot, .45, .3) : [K.gold[0] * .8, K.gold[1] * .8, K.gold[2] * .8, 0, .9, 0] }); }
    for (const vh of [.33, .66]) S({ b: 'head', nu: 3, nv: low ? 14 : 28, keep: 1, wrap: 1, d: 0, ao: 0, w: () => { const t = cl(vh * 1.15); return [['head', 1 - t], ['veil', t]]; }, f: (u, v, o) => { const a = lp(-1.3, 1.3, v), b = u * T2, len = .345 - .12 * Math.abs(a) / 1.3; vArc(a, o); o.y -= vh * len - Math.sin(b) * .003; const k = Math.cos(b) * .003; o.x += Math.sin(a) * (k - .035 * vh * vh); o.z += Math.cos(a) * (k - .07 * vh * vh); }, sh: () => [K.gold[0] * .8, K.gold[1] * .8, K.gold[2] * .8, 0, .9, 0] });
    // two silk streamers from the back of the helmet
    S({ b: 'rb0L', sym: 1, nu: 4, nv: 16, d: 0, ao: 0, flip: 0, w: (u, v) => { const k = v * 4 - .5, i = cl(Math.floor(k), 0, 3), f = cl(k - i), j = Math.min(3, i + 1); return k < 0 ? [['rb0L', 1]] : [['rb' + i + 'L', 1 - f], ['rb' + j + 'L', f]]; }, f: (u, v, o) => { const w = .05 + .05 * Math.sin(PI * cl(v * .9 + .05)) + (v > .9 ? -.4 * (v - .9) * Math.abs(u - .5) : 0); o.set((u - .5) * 2 * w, -v * .98 + (v > .9 ? Math.abs(u - .5) * .12 * (v - .9) / .1 : 0), .03 * Math.sin((u - .5) * PI) * Math.sin(v * 9)); }, sh: (u, v, p) => { const n = nz(p.x * 30, p.y * 6, p.z * 30); if (Math.abs(u - .5) > .4 || v > .93) return gold(p, .8); const c = m3(K.ox, K.red, cl(.3 + n * .9)); return [c[0], c[1], c[2], 0, .6, 0]; } });

    /* ===== the trident, held in the right hand; shaft along the hand's x axis, tines toward -x ===== */
    const TX = x => [x, GRIP[1], GRIP[2]];
    S({ b: 'handR', nu: 8, nv: 16, wrap: 1, d: 0, ao: 0, uv: [1, 10], f: (u, v, o) => { const a = u * T2, x = lp(.8, -1.3, v), r = .033 * (1 + .25 * Math.pow(Math.abs(Math.sin(v * 16 * PI)), 20)) * cap(v, .01, .01); o.set(x, GRIP[1] + Math.cos(a) * r, GRIP[2] + Math.sin(a) * r); }, sh: (u, v, p) => Math.pow(Math.abs(Math.sin(v * 16 * PI)), 20) > .3 ? gold(p) : lac(p, .75) });
    spike('handR', TX(.79), [1, 0, 0], .28, .05, (u, v, p) => iron(p, .5), 0, 0);
    S({ b: 'handR', nu: 10, nv: 8, wrap: 1, d: 0, ao: 0, f: ell(TX(-1.27), [.1, .075, .075]), sh: (u, v, p) => gold(p) });
    S({ b: 'handR', nu: 14, nv: 6, wrap: 1, d: 0, ao: 0, f: (u, v, o) => { const a = u * T2, x = lp(-1.18, -.78, v), r = lp(.07, .15, Math.pow(v, .7)) + (v > .6 ? .02 * Math.sin(u * 14 * PI) : 0); o.set(x + (v > .9 ? .05 * Math.abs(Math.sin(u * 7 * PI)) : 0), GRIP[1] + Math.cos(a) * r, GRIP[2] + Math.sin(a) * r); }, sh: (u, v, p) => { const n = nz(p.x * 40, p.y * 40, p.z * 40); const c = m3(K.ox, K.tass, cl(.3 + n * .9 - v * .3)); return [c[0], c[1], c[2], 0, .7, 0]; } });
    const tine = (pts, w) => S({ b: 'handR', nu: 6, nv: 12, wrap: 1, d: 0, ao: 0, f: sweep(pts, (v) => { const k = cap(v, .03, .001) * lp(1, .05, Math.pow(v, 2.2)); return [w * k, .028 * k]; }, [0, 1, 0], 20), sh: (u, v, p) => { const e = Math.pow(Math.abs(Math.cos(u * T2)), 3); return iron(p, .15 + .75 * e + .2 * v); } });
    tine([TX(-1.3), TX(-1.7), TX(-2.08)], .075);
    for (const s of [1, -1]) tine([[-1.3, GRIP[1], GRIP[2]], [-1.36, GRIP[1], GRIP[2] + s * .2], [-1.58, GRIP[1], GRIP[2] + s * .3], [-1.88, GRIP[1], GRIP[2] + s * .25]], .06);
    for (const s of [1, -1]) spike('handR', [-1.54, GRIP[1], GRIP[2] + s * .33], [.6, 0, s], .16, .03, (u, v, p) => iron(p, .7), 0, 0);

    const g = new THREE.BufferGeometry(), A = (n, a, s, T = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), s)); A('position', P, 3); A('normal', N, 3); A('color', C, 3); A('mre', M, 3); A('uv', UV, 2); A('fuv', new Float32Array(P.length), 3); A('skinIndex', SI, 4, Uint16Array); A('skinWeight', SW, 4);
    g.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 2.2, 0), 7); return CACHE[low] = g;
  }

  /* ---------- poses ---------- */
  const TAIL = { rest: [74, 18, 14, 22, 28, 18], slamUp: [78, 12, 8, 6, 14, 40], slamHit: [141, 20, 15, 15, 15, 17], sweep: [5, -3, -3, -3, -2, -6], roar: [72, 16, 12, 12, 14, 46], dead: [0, -3, -3, -2, 0, 14] };
  const LOFF = [[0, .5, 0, .5], [.5, 0, .5, 0]];

  function build(low) {
    const SK = skeleton(), { root, B, list } = SK, geo = geometry(low ? 1 : 0, SK), mat = heroMaterial({ rim: '#ffb070', rimS: .2 });
    mat.normalMap = bumpTex(); mat.normalScale = new THREE.Vector2(.4, .4); mat.envMapIntensity = 1.1;
    const mesh = new THREE.SkinnedMesh(geo, mat); mesh.frustumCulled = false; mesh.castShadow = true; root.add(mesh); mesh.bind(new THREE.Skeleton(list));
    const st = { T: 0, ph: 0, ps: 0, A: 0, dd: 0, hd: 0, vl: 0, vv: 0, hx: 0 }, hip = new V3(), foot = new V3(), bq = new THREE.Quaternion(), sq = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), bp = new V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), d3 = new V3(), f3 = new V3(), x3 = new V3(), y3 = new V3(), z3 = new V3(), mm = new THREE.Matrix4(), tl = new Float32Array(6);
    const R = (n, x = 0, y = 0, z = 0) => B[n].rotation.set(x, y, z);
    function update(dt, u) {
      st.T += dt; const T = st.T, a = u.act, n = a ? a.n : '', p = a && a.d > 0 ? cl(a.t / a.d) : 0, at = a ? a.t : 0, mv = u.dead ? 0 : (u.mv || 0);
      st.dd = u.dead ? Math.min(1, st.dd + dt / 1.35) : 0; const D = st.dd, De = 1 - (1 - D) * (1 - D), Db = D < .55 ? ss(0, .55, D) : 1 - .08 * Math.sin((D - .55) / .45 * PI) * (1 - D) * 4, live = 1 - ss(0, .5, D);
      const env = (a0, a1, b0, b1) => ss(a0, a1, p) * (1 - ss(b0, b1, p));
      const br = Math.sin(T * 1.7) * live, sw = Math.sin(T * .85) * live, wk = cl(mv / 2.5);
      // action weights
      let wA = 0, hA = 0, wS = 0, hS = 0, wP = 0, sp = 0, hP = 0, rr = 0;
      if (n === 'atk') { wA = env(0, .36, .44, .54); hA = env(.44, .54, .68, 1); }
      else if (n === 'slam') { wS = env(0, .34, .45, .53); hS = env(.45, .53, .74, 1); }
      else if (n === 'special') { wP = env(0, .38, .86, 1); sp = ss(.42, .9, p); hP = env(.4, .5, .84, .95); }
      else if (n === 'roar') rr = env(.02, .3, .78, 1);
      // gait clocks
      const spin = sp * T2, dps = Math.abs(spin - st.hx); st.hx = spin; st.ph = (st.ph + mv * dt * .62 / 1.15) % 1; st.ps = (st.ps + dps * .62 / .55) % 1; st.A += ((mv > .05 ? 1 : 0) - st.A) * Math.min(1, dt * 7); const As = hP > 0 || (n === 'special' && p > .38 && p < .93) ? 1 : 0;
      // body
      const by = lp(BY + .025 * br + wk * .035 * Math.sin(st.ph * 4 * PI) - .1 * wA + .05 * hA + .12 * wS - .22 * hS - .3 * wP + .16 * rr, .5, Db), bz = -.18 * wA + .5 * hA - .25 * wS + .7 * hS, brx = (-.05 * wA + .07 * hA - .1 * wS + .22 * hS - .13 * rr) * (1 - De) + .03 * De, bry = (.14 * wA - .2 * hA) + wk * .03 * Math.sin(st.ph * T2), brz = .012 * sw + wk * .025 * Math.sin(st.ph * T2 + 1) + .14 * De;
      B.spin.rotation.y = spin; B.body.position.set(0, by, bz); B.body.rotation.set(brx, bry, brz);
      // legs: planted feet, alternating fours, solved from hip to foot
      eu.set(brx, bry, brz); bq.setFromEuler(eu); sq.setFromAxisAngle(y3.set(0, 1, 0), spin); bp.set(0, by, bz);
      for (let sd = 0; sd < 2; sd++) for (let i = 0; i < 4; i++) {
        const L = LEG[i], sg = sd ? -1 : 1, nm = i + (sd ? 'R' : 'L'); hip.set(L.hip[0] * sg, L.hip[1], L.hip[2]).applyQuaternion(bq).add(bp).applyQuaternion(sq);
        let zo = 0, ao = 0, lift = 0; const off = LOFF[sd][i] - i * .045, du = .62;
        if (st.A > .01) { const q = ((st.ph + off) % 1 + 1) % 1; if (q < du) zo = .5 - q / du; else { const w = (q - du) / (1 - du); zo = -.5 + ss(0, 1, w); lift = Math.sin(PI * w) * .42 * st.A; } zo *= 1.15 * st.A; }
        if (As) { const q = ((st.ps + off) % 1 + 1) % 1; if (q < du) ao = .5 - q / du; else { const w = (q - du) / (1 - du); ao = -.5 + ss(0, 1, w); lift = Math.max(lift, Math.sin(PI * w) * .4); } ao *= .55 * env(.38, .46, .88, .95); }
        const spl = 1 + .2 * De + .06 * wP - .04 * rr; foot.set(L.home[0] * sg * spl, 0, L.home[1] * (1 + .1 * De) + zo); const ca = Math.cos(spin + ao), sa = Math.sin(spin + ao), fx = foot.x * ca + foot.z * sa, fz = -foot.x * sa + foot.z * ca;
        // while spinning the planted foot stays put in the world: the body's turn is cancelled, then the step offset is added
        foot.x = fx; foot.z = fz; foot.y = lift + .02;
        const dx = foot.x - hip.x, dz = foot.z - hip.z, hd = Math.hypot(dx, dz), ah = hd - L.l3 * .4, ay = foot.y + L.l3 * (.917 - .5 * De) - hip.y, dd = cl(Math.hypot(ah, ay), Math.abs(L.l1 - L.l2) + .05, L.l1 + L.l2 - .02), al = Math.atan2(ay, ah), be = Math.acos(cl((L.l1 * L.l1 + dd * dd - L.l2 * L.l2) / (2 * L.l1 * dd), -1, 1)), e1 = al + be, kx = L.l1 * Math.cos(e1), ky = L.l1 * Math.sin(e1), e2 = Math.atan2(dd * Math.sin(al) - ky, dd * Math.cos(al) - kx), e3 = Math.atan2(-(.917 - .5 * De), .4 + .5 * De);
        B['hip' + nm].position.copy(hip); B['hip' + nm].rotation.set(0, Math.atan2(dx, dz), 0); B['fem' + nm].rotation.x = -e1; B['tib' + nm].rotation.x = -(e2 - e1); B['tar' + nm].rotation.x = -(e3 - e2);
      }
      // pincers
      for (let sd = 0; sd < 2; sd++) { const sg = sd ? -1 : 1, s = sd ? 'R' : 'L', st2 = sd ? 0 : 1, idl = Math.sin(T * .9 + sd * 2.1) * live, snap = Math.max(0, Math.sin(T * 1.3 + sd * 1.7)) * live;
        const yA = 1.0 + .05 * idl + st2 * (.55 * wA - .78 * hA) + (1 - st2) * (.15 * wA) + .25 * wS + .45 * hS + .5 * wP + .55 * rr - .2 * De, xA = -.08 + .03 * idl + st2 * (-.3 * wA + .12 * hA) - .12 * wS - .3 * hS - .95 * rr + .1 * wP + .02 * De + wk * .04 * Math.sin(st.ph * T2 + sd * PI);
        const yB = -1.2 + st2 * (-.45 * wA + 1.05 * hA) - .2 * wP + .55 * rr + .1 * wS + .25 * De, xC = .12 + st2 * (-.2 * wA + .1 * hA) - .35 * rr - .15 * hS - .1 * De, yC = .3 + st2 * (.1 * wA - .15 * hA), zC = .45 - .2 * rr, op = cl(.22 + .1 * snap + st2 * (.65 * wA - .5 * hA - .22 * ss(.54, .6, p) * (n === 'atk' ? 1 : 0)) + .35 * wS + .5 * wP + .7 * rr * (.85 + .15 * Math.sin(at * 30)) - .2 * De, 0, 1.2);
        R('palA' + s, xA, sg * yA, 0); R('palB' + s, 0, sg * yB, 0); R('claw' + s, xC, sg * yC, sg * zC); R('fing' + s, 0, sg * op, 0); }
      // tail: six joints, blended between whole poses
      const wd = De, wsum = Math.min(1, wS + hS + wP + rr + wd); for (let i = 0; i < 6; i++) { let v = TAIL.rest[i] * (1 - wsum) + TAIL.slamUp[i] * wS + TAIL.slamHit[i] * hS + TAIL.sweep[i] * wP * (1 - wd) + TAIL.roar[i] * rr + TAIL.dead[i] * wd;
        v += (Math.sin(T * 1.15 - i * .55) * 2.2 + wk * 3 * Math.sin(st.ph * 4 * PI - i * .6)) * live * (1 - wP) + rr * Math.sin(at * 34 - i * .9) * (1.2 + i * .9) + wS * Math.sin(at * 40 - i) * (i * .5) + wA * 3 - hA * 2; tl[i] = v * RAD; }
      const lag = Math.sin(cl((p - .42) / .5) * PI) * (n === 'special' ? 1 : 0), ty = .07 * sw + wk * .05 * Math.sin(st.ph * T2) - .16 * hS - .1 * wS + wP * (.3 - .55 * lag) + .75 * De;
      R('t0', -tl[0], PI + ty, 0); for (let i = 1; i < 5; i++) R('t' + i, -tl[i], (.035 * Math.sin(T * .9 - i * .7) * live + wk * .03 * Math.sin(st.ph * T2 - i * .7)) - .13 * lag + .2 * De, 0); R('tel', -tl[5], 0, 0);
      // the queen
      const hy = .1 * Math.sin(T * .47) * live + .25 * wA - .15 * hA - .3 * hS; st.hd += (hy - st.hd) * Math.min(1, dt * 10);
      R('waist', .06 + .012 * br + wk * .06 - .16 * wA + .3 * hA - .1 * wS + .42 * hS + .35 * wP - .2 * rr + .95 * De, .05 * sw - .2 * wA + .3 * hA + .35 * hS, -.02 * sw + .12 * wS - .42 * hS + .25 * De);
      R('chest', -.025 * br - .1 * wA + .12 * hA + .1 * hS + .12 * wP - .2 * rr + .35 * De, .04 * sw - .15 * wA + .2 * hA, -.1 * hS + .1 * De); R('neck', .05 + .1 * hS - .12 * rr + .2 * De, st.hd * .4, .08 * hS);
      R('head', -.03 + .02 * br + .08 * wA - .1 * hA + .15 * wP - .3 * rr + .35 * De, st.hd * .6, .1 * hS - .05 * sw);
      const vt = -B.head.rotation.x * .5 - B.waist.rotation.x * .35 + .03 * Math.sin(T * 2.3) * live + wk * .04 * Math.sin(st.ph * 4 * PI); st.vv += ((vt - st.vl) * 60 - st.vv * 9) * Math.min(dt, .05); st.vl += st.vv * Math.min(dt, .05); R('veil', cl(st.vl, -.5, .7), 0, .03 * sw + .5 * (B.head.rotation.z));
      for (let sd = 0; sd < 2; sd++) { const sg = sd ? -1 : 1, s = sd ? 'R' : 'L'; for (let i = 0; i < 4; i++) R('rb' + i + s, (i ? -.12 : .42) + .1 * Math.sin(T * 1.9 - i * .9 + sd) * (.5 + wk) * live + wk * .12 + (i ? .12 : .3) * hA + (i ? .1 : .5) * hS + .28 * lag - (i ? .2 : .4) * rr - (i ? .12 : .5) * De - B.head.rotation.x * (i ? 0 : .8), 0, sg * (i ? .03 : .2) + .08 * Math.sin(T * 1.3 - i * .8 + sd * 2) * live + .22 * lag + (i ? 0 : -B.head.rotation.z)); }
      // left arm: open hand, points on the strike, flung wide on the roar
      R('armUL', -.25 + .03 * br + .35 * wA - 1.15 * hA - .5 * wS - .3 * hS - .3 * wP - .9 * rr + .5 * De, 0, .32 + .03 * sw + .25 * wA + .35 * wS + .45 * hS + .2 * wP + 1.5 * rr - .2 * De); R('armLL', -.75 - .5 * wA + .6 * hA - .6 * wS + .2 * hS - .7 * wP + .35 * rr + .3 * De, 0, 0); R('handL', -.2 + .15 * br * .3 - .3 * hA - .5 * rr, -.9 + .5 * hA - .6 * rr, 0);
      // right arm carries the trident: the hand is turned so the shaft points where the pose asks
      R('armUR', -.35 + .02 * br - .25 * wA + .1 * hA - .1 * hS - 2.1 * rr + .35 * wP + .7 * De, 0, -.62 - .02 * sw - .25 * wS - .35 * hS - .1 * wA + .3 * rr - .1 * wP + .25 * De); R('armLR', -1.25 - .1 * wA - .25 * hA + .95 * rr - .5 * wP + .7 * De, 0, 0);
      d3.set(-.1 - .1 * sw * .3 + .25 * wA - .1 * hA - .5 * wS - .75 * hS - .5 * wP - .1 * rr - .6 * De, 1 - .2 * hA - .75 * wP - .85 * De, .08 + .2 * wA + .35 * hA + .15 * hS + .6 * wP + .12 * rr + .9 * De).normalize();
      B.spin.updateWorldMatrix(true, false); B.armLR.updateWorldMatrix(true, false); q1.setFromRotationMatrix(B.spin.matrixWorld); q2.setFromRotationMatrix(B.armLR.matrixWorld); q3.copy(q1).invert().multiply(q2);   // forearm in the spin frame
      f3.set(0, -1, 0).applyQuaternion(q3); x3.copy(d3).negate(); y3.copy(f3).addScaledVector(d3, -f3.dot(d3)); if (y3.lengthSq() < 1e-4) y3.set(0, 0, 1).addScaledVector(d3, -d3.z); y3.normalize().negate(); z3.crossVectors(x3, y3); mm.makeBasis(x3, y3, z3); q2.setFromRotationMatrix(mm); B.handR.quaternion.copy(q3.invert().multiply(q2));
    }
    update(0, { act: null, mv: 0, dead: false });
    return { root, mats: [mat], update, bones: B };
  }
  return { name: 'The Scorpion Demon', h: 4.8, build };
})();
