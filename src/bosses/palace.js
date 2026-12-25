/* ============================================================
   THE DRAGON TURTLE — oldest gatekeeper of the Dragon King's Palace.
   A carriage-sized turtle with a dragon's head, antlers and whiskers.
   Its shell carries centuries of growth: coral, barnacles, a broken
   stone tablet and a small sunken shrine with a pearl light inside.

   One skinned mesh (shell, body, head, growth) + one small glow mesh.
   Shell, tablet, roof and eyes read a generated atlas (colour, normal,
   roughness/metal); the skin gets a tiled scale pattern projected in
   bind space, so it sticks to the body as it bends.
   ============================================================ */
BOSSES.palace = (() => {
  const PI = Math.PI, V3 = THREE.Vector3, Q4 = THREE.Quaternion;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const bump = (x, a, b, c, d) => ss(a, b, x) * (1 - ss(c, d, x));
  const fr = x => x - Math.floor(x);
  const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };            // linear, for vertex colours
  const sx3 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }; // sRGB bytes, for textures
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const RT = new Float32Array(65536); { let q = 20261225; for (let i = 0; i < 65536; i++) { q = (q * 1664525 + 1013904223) >>> 0; RT[i] = q / 4294967296; } }
  const h2 = (x, y) => RT[(x & 255) + ((y & 255) << 8)];   // whole numbers only
  const vn = (x, y, per) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); let x0 = X, x1 = X + 1, y0 = Y, y1 = Y + 1; if (per) { x0 = ((x0 % per) + per) % per; x1 = ((x1 % per) + per) % per; y0 = ((y0 % per) + per) % per; y1 = ((y1 % per) + per) % per; }
    const a = RT[(x0 & 255) + ((y0 & 255) << 8)], b = RT[(x1 & 255) + ((y0 & 255) << 8)], c = RT[(x0 & 255) + ((y1 & 255) << 8)], d = RT[(x1 & 255) + ((y1 & 255) << 8)]; return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v; };
  const fbm = (x, y, o = 4, per = 0) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y, per); n += a; a *= .5; x = x * 2 + 17.3; y = y * 2 + 9.1; if (per) per *= 2; } return s / n; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const crom = (P, t) => { const n = P.length - 1, k = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)], r = []; for (let a = 0; a < p1.length; a++) r.push(.5 * (2 * p1[a] + (-p0[a] + p2[a]) * f + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * f * f + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * f * f * f)); return r; };
  const lin = (A, t) => { const n = A.length - 1, k = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(k)); return lerp(A[i], A[i + 1], k - i); };

  /* ---------------- palette ---------------- */
  const K = { deep: hx('#10222e'), teal: hx('#1f5560'), sea: hx('#3f8a78'), belly: hx('#d6bd86'), bellyD: hx('#8a6a3c'), red: hx('#c0341c'), redD: hx('#6e1a12'), gold: hx('#e2b04c'), horn: hx('#eadfc4'), hornD: hx('#5e4a34'),
    coral: hx('#ff6f68'), coralO: hx('#ff9a4a'), coralP: hx('#c66ad8'), mouth: hx('#a01a1e'), tongue: hx('#d8606c'), beak: hx('#c99a50'), beakD: hx('#38241a'), stone: hx('#8f978c'), stoneD: hx('#4d564e'), lac: hx('#a3271a'), barn: hx('#d8d0bc'), pearl: hx('#d8fbff'), white: [1, 1, 1] };

  /* ---------------- layout (metres; faces +z) ---------------- */
  const SC = [0, 1.55, -.15], RX = 2.15, RZ = 2.75, SH = 1.42, TR = .86, NM = 26;     // shell centre, half width, half length, dome height, where the flange starts, marginal scutes
  const NECK = [[0, 1.48, 1.55], [0, 1.58, 2.12], [0, 1.86, 2.62], [0, 2.25, 2.88], [0, 2.58, 2.88]], HP = [0, 2.76, 2.74], HS = 1.2, JH = add(HP, [0, -.1 * HS, .12 * HS]);   // head pivot, head size, jaw hinge
  const TAIL = [[0, 1.3, -2.5], [.08, 1.05, -3.1], [.42, .78, -3.58], [.95, .6, -3.84]], TAILTIP = [1.55, .64, -3.72];
  const LEGS = [['fL', 1, 1, [1.38, 1.32, 1.22], [2.02, .86, 1.58], [2.06, .24, 1.82]], ['fR', -1, 1, [-1.38, 1.32, 1.22], [-2.02, .86, 1.58], [-2.06, .24, 1.82]],
    ['bL', 1, 0, [1.42, 1.28, -1.92], [2.0, .84, -2.12], [1.98, .24, -2.3]], ['bR', -1, 0, [-1.42, 1.28, -1.92], [-2.0, .84, -2.12], [-1.98, .24, -2.3]]];
  const WHISK = s => [[s * .17, -.02, 1.06], [s * .56, .1, 1.24], [s * 1.0, .06, 1.1], [s * 1.36, -.14, .8], [s * 1.5, -.5, .44]].map(p => add(HP, sc(p, HS)));
  const BONES = [['base', null, [0, 0, 0]], ['spin', 'base', [0, 0, 0]], ['body', 'spin', SC], ...NECK.map((p, i) => ['n' + i, i ? 'n' + (i - 1) : 'body', p]), ['head', 'n4', HP], ['jaw', 'head', JH],
    ...[1, -1].flatMap(s => { const P = WHISK(s), n = s > 0 ? 'wL' : 'wR'; return [0, 1, 2, 3].map(i => [n + i, i ? n + (i - 1) : 'head', P[i]]); }),
    ...LEGS.flatMap(([n, , , S, Kn, A]) => [[n + 'u', 'body', S], [n + 'l', n + 'u', Kn], [n + 'f', n + 'l', A]]), ...TAIL.map((p, i) => ['t' + i, i ? 't' + (i - 1) : 'body', p])];
  const BI = {}, BP = {}; BONES.forEach((b, i) => { BI[b[0]] = i; BP[b[0]] = b[2]; });

  /* ---------------- the shell as a function ---------------- */
  const SEEDS = []; for (const z of [.68, .35, 0, -.35, -.68]) SEEDS.push([0, z, 0]); for (const d of [38, 72, 106, 141]) for (const s of [-1, 1]) SEEDS.push([s * .51 * Math.sin(d * PI / 180), .51 * Math.cos(d * PI / 180), 1]);
  for (let k = 0; k < NM; k++) SEEDS.push([1.08 * Math.sin(k / NM * TAU), 1.08 * Math.cos(k / NM * TAU), 2]);
  const NEAR = SEEDS.map((a, i) => SEEDS.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).filter(q => q[1] !== i).sort((p, q) => p[0] - q[0]).slice(0, 9).map(q => q[1]));
  let sE = 0, sI = 0, sK = 0, sD = 0;   // scute lookup results: distance to the edge, which scute, its kind, distance to its centre
  function scute(x, z) {
    const wx = x + (vn(x * 4 + 5, z * 4 + 1) - .5) * .06, wz = z + (vn(x * 4 + 11, z * 4 + 7) - .5) * .06; let d1 = 1e9, i1 = 0;
    for (let i = 0; i < SEEDS.length; i++) { const s = SEEDS[i], d = (wx - s[0]) * (wx - s[0]) + (wz - s[1]) * (wz - s[1]); if (d < d1) { d1 = d; i1 = i; } }
    const a = SEEDS[i1], NB = NEAR[i1]; let e = 1e9; for (let j = 0; j < NB.length; j++) { const s = SEEDS[NB[j]], ex = s[0] - a[0], ez = s[1] - a[1], l = Math.hypot(ex, ez), q = (((s[0] + a[0]) * .5 - wx) * ex + ((s[1] + a[1]) * .5 - wz) * ez) / l; if (q < e) e = q; }
    sE = e; sI = i1; sK = a[2]; sD = Math.sqrt(d1);
  }
  function shellBase(a, t) {   // a: angle from the front (+z) toward +x, t: 0 at the top, 1 at the lip
    const ca = Math.cos(a), sa = Math.sin(a), aa = Math.abs(Math.atan2(sa, ca)); let rho, y;
    if (t < TR) { const ph = t / TR * PI / 2; rho = Math.pow(Math.sin(ph), .84); y = SH * Math.pow(Math.cos(ph), .7) * (1 + .07 * ca * rho); }
    else { const s = (t - TR) / (1 - TR); rho = 1 + .16 * s + s * (.03 * Math.cos(NM * a) + .1 * s * Math.pow(Math.max(0, Math.cos(NM * a)), 3) * ss(1.9, 2.7, aa)); y = -.2 * s + .1 * s * s; }
    const gs = (c, w) => Math.exp(-((aa - c) / w) * ((aa - c) / w)), lift = .36 * gs(0, .4) + .18 * gs(PI, .3) + .12 * (gs(.93, .28) + gs(2.3, .28));
    y += lift * ss(.6, 1, t) * (t < TR ? 1 : 1.0);
    return [SC[0] + RX * rho * sa * (1 - .07 * ca), SC[1] + y, SC[2] + RZ * rho * ca];
  }
  const shellDisp = (x, z) => { scute(x, z); const g = ss(0, .05, sE), m = Math.pow(ss(0, .17, sE), .8); return -.055 * (1 - g) + .1 * m * (sK === 2 ? .4 : 1) + (sK === 0 ? .1 * Math.exp(-(x * x) / .0028) * m : 0); };
  function shellPt(a, t, lift = 0) {  // displaced point and its normal
    const f = (a, t) => { const p = shellBase(a, t), e = .01, n = nrm(cross(sub(shellBase(a, Math.min(1, t + e)), shellBase(a, Math.max(.002, t - e))), sub(shellBase(a + e, Math.max(t, .01)), shellBase(a - e, Math.max(t, .01))))); return [p, n]; };
    const [p, n] = f(a, t), d = shellDisp(t * Math.sin(a), t * Math.cos(a)) + lift; if (n[1] < 0 && t < TR) { n[0] = -n[0]; n[1] = -n[1]; n[2] = -n[2]; } return { p: add(p, sc(n, d)), n };
  }

  /* ---------------- textures ---------------- */
  const REG = { tab: [.515, .02, .735, .62], eye: [.76, .02, .98, .46], roof: [.515, .66, .95, .96] }, NOUV = [.985, .985];
  function makeAtlas(S) {
    const W = S * 2, N = W * S, hg = new Float32Array(N), al = new Uint8Array(N * 4).fill(255), om = new Uint8Array(N * 4).fill(255), nm = new Uint8Array(N * 4), tm = 7 / S;
    const put = (q, c, rough, metal) => { al[q * 4] = c[0]; al[q * 4 + 1] = c[1]; al[q * 4 + 2] = c[2]; om[q * 4 + 1] = rough * 255; om[q * 4 + 2] = metal * 255; };
    const C = { horn: sx3('#8c5224'), hornL: sx3('#d69a42'), hornD: sx3('#2a1a10'), olive: sx3('#5c5c30'), groove: sx3('#0b1512'), algae: sx3('#2f6a4c'), moss: sx3('#3d5f2c'), gold: sx3('#d8ac48'), verd: sx3('#4fa58c'), barn: sx3('#b9b19c'), stone: sx3('#8a9488'), stoneD: sx3('#59635b'), red: sx3('#a82c1c'), tile: sx3('#c79a2c'), tileD: sx3('#7a5a1c'), ink: sx3('#2a2f2a'), e1: sx3('#ffd24a'), e2: sx3('#ff7a12'), e3: sx3('#fff3a0'), e4: sx3('#5a1604'), e5: sx3('#120604'), soot: sx3('#1c1a10') };
    const m3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    // the carapace: left square. The slow fields (scute edges, broad noise) are worked out on a half-size grid and read back smoothly
    const G = S / 2 + 1, gE = new Float32Array(G * G), gI = new Uint8Array(G * G), g1 = new Float32Array(G * G), g3 = new Float32Array(G * G), gC = new Float32Array(G * G), gV = new Float32Array(G * G), gB = new Float32Array(G * G);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = (i / (G - 1) * 2 - 1) * 1.03, z = (j / (G - 1) * 2 - 1) * 1.03, q = i + j * G; if (x * x + z * z > 1.2) continue; scute(x, z); gE[q] = sE; gI[q] = sI; g1[q] = fbm(x * 9 + 3, z * 9, 3); g3[q] = fbm(x * 4 + 20, z * 4 + 9, 3); gC[q] = fbm(x * 14 + 40, z * 14, 2); gV[q] = fbm(x * 6 + 60, z * 6 + 30, 2); gB[q] = fbm(x * 5 + 80, z * 5, 2); }
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = ((i + .5) / S * 2 - 1) * 1.03, z = ((j + .5) / S * 2 - 1) * 1.03, t = Math.hypot(x, z), q = i + j * W; if (t > 1.06) continue;
      const fx = (i + .5) / S * (G - 1), fz = (j + .5) / S * (G - 1), ix = Math.min(G - 2, Math.floor(fx)), iz = Math.min(G - 2, Math.floor(fz)), ax = fx - ix, az = fz - iz, g0 = ix + iz * G, bl = A => (A[g0] * (1 - ax) + A[g0 + 1] * ax) * (1 - az) + (A[g0 + G] * (1 - ax) + A[g0 + G + 1] * ax) * az;
      sI = gI[g0 + (ax > .5 ? 1 : 0) + (az > .5 ? G : 0)]; sK = SEEDS[sI][2];
      const e = bl(gE), rnd = RT[(sI * 977 + 13) & 65535], mar = sK === 2, rw = mar ? .022 : .03, tr = Math.min(e, .2) / rw, fl = Math.floor(tr), ff = tr - fl, n1 = bl(g1), n2 = fbm(x * 38, z * 38 + 5, 2), n3 = bl(g3);
      let h = -.06 * (1 - ss(0, .02, e)) + .016 * (fl + ss(0, .25, ff)) * (mar ? .6 : 1) - .012 * ss(.6, .78, n2) + .004 * (n2 - .5) + (sK === 0 ? .02 * Math.exp(-(x * x) / .0006) : 0);
      const crack = Math.abs(bl(gC) - .5); h -= .014 * (1 - ss(0, .012, crack)) * ss(.45, .6, n3);
      let c = m3(C.hornD, C.horn, ss(.0, .13, e) * (.55 + .45 * n1)); c = m3(c, C.hornL, ss(.09, .2, e) * (.3 + .6 * rnd)); c = m3(c, C.olive, .26 * ss(.45, .7, n3 + rnd * .2)); if (e < .2) c = m3(c, C.hornD, (1 - ss(0, .3, ff)) * .5);
      let rough = .5 + .3 * n2 + (e < .2 ? (1 - ss(0, .3, ff)) * .15 : 0), metal = 0;
      const gd = (ss(.12, .2, e) * ss(.46, .6, n1 + (sK === 0 ? .12 : 0)) + (sK === 0 ? .9 * Math.exp(-(x * x) / .0009) * ss(.36, .5, n1) : 0)) * (mar ? 0 : 1); if (gd > 0) { c = m3(c, C.gold, Math.min(1, gd) * .85); metal = Math.min(1, gd) * .85; rough = lerp(rough, .32, Math.min(1, gd)); }
      const band = ss(.955, .975, t) * ss(.36, .5, n1 + .15); if (band > 0) { c = m3(c, C.gold, band * .85); metal = Math.max(metal, band * .85); rough = lerp(rough, .32, band); }
      const vd = ss(.55, .7, bl(gV)) * Math.max(metal, .12 * ss(.8, 1, t)); c = m3(c, C.verd, vd * .6); metal *= 1 - vd * .7;
      const gr = 1 - ss(0, .03, e); c = m3(c, C.algae, (1 - ss(.012, .06, e)) * .5 * (.4 + n1)); c = m3(c, C.groove, gr * .9); rough = lerp(rough, .85, gr);
      const ms = ss(.6, .72, n3 * .7 + n1 * .3 - z * .06) * (1 - metal); c = m3(c, C.moss, ms * .7); rough = lerp(rough, .95, ms); h += ms * .006 * n2;
      // barnacle scars: pale rings scattered where growth is thick
      const gx = x * 40, gz = z * 40, cx = Math.floor(gx), cz = Math.floor(gz), bx = cx + .25 + .5 * h2(cx, cz), bz = cz + .25 + .5 * h2(cz + 9, cx), bd = Math.hypot(gx - bx, gz - bz), bon = h2(cx + 3, cz + 7) < .32 * ss(.52, .68, bl(gB)) ? 1 : 0;
      if (bon && bd < .3) { const k = ss(.3, .22, bd); c = m3(c, C.barn, k * (.35 + .4 * ss(.06, .14, bd))); h += .012 * k * ss(.05, .14, bd); rough = lerp(rough, .9, k); metal *= 1 - k; }
      const ao = .6 + .4 * ss(-.06, .016, h); hg[q] = h; put(q, [c[0] * ao, c[1] * ao, c[2] * ao], rough, metal);
    }
    // regions of the right half; heights are pre-scaled so one slope scale fits the whole atlas
    const reg = (R, f) => { const i0 = Math.floor(R[0] * W), i1 = Math.ceil(R[2] * W), j0 = Math.floor(R[1] * S), j1 = Math.ceil(R[3] * S); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) f((i + .5 - i0) / (i1 - i0), (j + .5 - j0) / (j1 - j0), i + j * W); };
    // broken stone tablet: 0.72 m wide, 1.5 m tall when whole
    let seed = 7; const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647, strokes = [];
    for (let col = 0; col < 2; col++) for (let row = 0; row < 5; row++) { const ox = .2 + col * .36, oy = .08 + row * .175, w = .24, h = .13, L = (a, b, c, d) => strokes.push([ox + a * w, oy + b * h, ox + c * w, oy + d * h]), n = 4 + Math.floor(rn() * 3);
      for (let k = 0; k < n; k++) { const r = rn(), a = Math.floor(rn() * 3) / 2, b = Math.floor(rn() * 3) / 2; if (r < .34) L(.02, a, .98, a); else if (r < .62) L(a, 0, a, 1); else if (r < .74) { L(.15, .15, .85, .15); L(.85, .15, .85, .7); L(.85, .7, .15, .7); L(.15, .7, .15, .15); } else if (r < .87) L(.5, b * .5, .05, 1); else L(.5, b * .5, .95, 1); } }
    const ti0 = Math.floor(REG.tab[0] * W), ti1 = Math.ceil(REG.tab[2] * W), tj0 = Math.floor(REG.tab[1] * S), tj1 = Math.ceil(REG.tab[3] * S), tw = ti1 - ti0, th = tj1 - tj0, sd = new Float32Array(tw * th).fill(1);
    for (const s of strokes) { const bx = (s[2] - s[0]) * .72, by = (s[3] - s[1]) * 1.5, L = bx * bx + by * by || 1, a0 = Math.max(0, Math.floor((Math.min(s[0], s[2]) - .03) * tw)), a1 = Math.min(tw, Math.ceil((Math.max(s[0], s[2]) + .03) * tw)), b0 = Math.max(0, Math.floor((Math.min(s[1], s[3]) - .015) * th)), b1 = Math.min(th, Math.ceil((Math.max(s[1], s[3]) + .015) * th));
      for (let j = b0; j < b1; j++) for (let i = a0; i < a1; i++) { const ax = ((i + .5) / tw - s[0]) * .72, ay = ((j + .5) / th - s[1]) * 1.5, k = clamp((ax * bx + ay * by) / L, 0, 1), d = Math.hypot(ax - bx * k, ay - by * k); if (d < sd[i + j * tw]) sd[i + j * tw] = d; } }
    reg(REG.tab, (u, v, q) => { const n1 = fbm(u * 9, v * 18, 3), n2 = fbm(u * 50, v * 100, 2), d = sd[Math.min(tw - 1, Math.floor(u * tw)) + Math.min(th - 1, Math.floor(v * th)) * tw];
      const bd = Math.min(u, 1 - u) * .72, edge = Math.abs(bd - .045), cut = Math.max(1 - ss(.007, .014, d), (1 - ss(.004, .009, edge)) * .7), wear = ss(.45, .7, fbm(u * 5 + 3, v * 10, 3));
      const carve = cut * (1 - wear * .6); let c = m3(C.stoneD, C.stone, .3 + n1 * .9); c = m3(c, C.moss, ss(.5, .2, v + n1 * .25) * .7 + ss(.62, .74, n1) * .3); c = m3(c, C.ink, carve * .75); c = m3(c, C.gold, carve * ss(.5, .62, n2) * .55); c = m3(c, C.red, carve * ss(.6, .7, fbm(u * 30, v * 60, 2)) * .35);
      hg[q] = (-.012 * carve - .006 * ss(.6, .75, n2) + .003 * n1) * 2.6; put(q, c, .78 - carve * .1, 0); });
    // an eye: amber iris, slit pupil
    reg(REG.eye, (u, v, q) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x), fib = fbm(a * 9 + 40, r * 3, 3), pup = 1 - ss(.0, .035, Math.abs(x) - .15 * Math.sqrt(Math.max(0, 1 - (y / .78) ** 2)) + (Math.abs(y) > .78 ? 1 : 0));
      let c = m3(C.e1, C.e2, ss(.15, .8, r + (fib - .5) * .4)); c = m3(c, C.e3, ss(.34, .16, r) * .55); c = m3(c, C.e4, ss(.72, .92, r)); c = m3(c, C.e5, ss(.9, 1, r)); c = m3(c, [4, 2, 2], pup); put(q, c, .1, 0); hg[q] = 0; });
    // glazed roof tiles: ridges run down the slope (v)
    reg(REG.roof, (u, v, q) => { const k = fr(u * 9), row = v * 6, rf = fr(row), ridge = Math.pow(Math.abs(Math.sin(k * PI)), .7), n1 = fbm(u * 30, v * 20, 3), n3 = fbm(u * 7 + 9, v * 5, 3), lip = ss(.0, .08, rf) * (1 - ss(.9, 1, rf));
      let c = m3(C.tileD, C.tile, ridge * (.6 + .4 * n1) * (.75 + .25 * lip)); c = m3(c, C.algae, (1 - ridge) * .5 + ss(.5, .68, n3) * .55); c = m3(c, C.soot, (1 - lip) * .5); hg[q] = (.03 * ridge + .012 * (1 - rf) * lip - .006 * ss(.6, .8, n1)) * 2.2; put(q, c, .3 + .5 * ss(.5, .68, n3) + (1 - ridge) * .2, .15 * ridge * (1 - ss(.5, .68, n3))); });
    for (let j = 0; j < S; j++) for (let i = 0; i < W; i++) { const q = i + j * W, dx = (hg[q + (i < W - 1 ? 1 : 0)] - hg[q - (i > 0 ? 1 : 0)]) / (2 * tm), dy = (hg[q + (j < S - 1 ? W : 0)] - hg[q - (j > 0 ? W : 0)]) / (2 * tm), l = Math.hypot(dx, dy, 1); nm[q * 4] = (-dx / l * .5 + .5) * 255; nm[q * 4 + 1] = (-dy / l * .5 + .5) * 255; nm[q * 4 + 2] = (1 / l * .5 + .5) * 255; nm[q * 4 + 3] = 255; }
    const tex = (d, srgb) => { const t = new THREE.DataTexture(d, W, S, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
    return { map: tex(al, 1), nrm: tex(nm), orm: tex(om), raw: { al, nm, om, W, H: S } };
  }
  function makeDetail(S) {   // tiled reptile scales: RG slope, B tone, A cavity
    const n = 12, pts = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pts.push([i + .5 + (h2(i + 3, j) - .5) * .7 + (j % 2) * .5, j + .5 + (h2(j + 8, i) - .5) * .5, h2(i * 3 + 1, j * 7 + 2)]);
    const hg = new Float32Array(S * S), d = new Uint8Array(S * S * 4);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const px = (x + .5) / S * n, py = (y + .5) / S * n, cx = Math.floor(px), cy = Math.floor(py); let d1 = 9, d2 = 9, tone = 0;
      for (let b = -1; b <= 1; b++) for (let a = -2; a <= 1; a++) { const ix = ((cx + a) % n + n) % n, iy = ((cy + b) % n + n) % n, p = pts[ix + iy * n]; let ex = p[0] - px, ey = p[1] - py; ex -= Math.round(ex / n) * n; ey -= Math.round(ey / n) * n; const e = Math.hypot(ex, ey * 1.08); if (e < d1) { d2 = d1; d1 = e; tone = p[2]; } else if (e < d2) d2 = e; }
      const e = d2 - d1, q = x + y * S, dome = 1 - (1 - ss(0, .5, e)) ** 2, nz = fbm(px * 2.5, py * 2.5, 3, n * 2.5); hg[q] = dome * (.75 + .25 * tone) + nz * .12 - .1 * Math.exp(-d1 * d1 * 30) * tone;
      d[q * 4 + 2] = clamp(.5 + (tone - .5) * .55 + (fbm(px * .5, py * .5, 3, n * .5) - .5) * .7, 0, 1) * 255; d[q * 4 + 3] = (.25 + .75 * ss(0, .3, e)) * 255; }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const q = x + y * S, gx = (hg[(x + 1) % S + y * S] - hg[(x + S - 1) % S + y * S]) * S / 64, gy = (hg[x + ((y + 1) % S) * S] - hg[x + ((y + S - 1) % S) * S]) * S / 64; d[q * 4] = clamp(gx * .5 + .5, 0, 1) * 255; d[q * 4 + 1] = clamp(gy * .5 + .5, 0, 1) * 255; }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
  }

  /* ---------------- mesh building ---------------- */
  let O, UVs, DT;   // output buffers while a build runs
  function addV(r, n) {
    O.P.push(r.p[0], r.p[1], r.p[2]); O.N.push(n[0], n[1], n[2]); const c = r.c || K.white, m = r.m || [0, .5, 0]; O.C.push(c[0], c[1], c[2]); O.M.push(m[0], m[1], m[2] || 0); O.F.push(0, 0, 0); DT.push(r.d ?? 1, 0); const uv = r.uv || NOUV; UVs.push(uv[0], uv[1]);
    const w = typeof r.w === 'string' ? [[r.w, 1]] : r.w, acc = new Map(); for (const [b, x] of w) if (x > .001) acc.set(BI[b], (acc.get(BI[b]) || 0) + x); pushWeights(O, acc);
  }
  function tri(a, b, c) {
    const P = O.P, N = O.N, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-14) return; const s = nx * (N[a * 3] + N[b * 3] + N[c * 3]) + ny * (N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1]) + nz * (N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]); if (s >= 0) O.I.push(a, b, c); else O.I.push(a, c, b);
  }
  /* a sheet: fn(u, v) -> { p, c, m: [metal, rough, glow], d: detail strength, w: bone or [[bone, weight]], uv, o: a point the surface faces away from, n } */
  function surf(nu, nv, fn, o = {}) {
    nu = Math.max(3, Math.round(nu)); nv = Math.max(1, Math.round(nv)); const base = O.P.length / 3, cols = nu + 1, R = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) R.push(fn(i / nu, j / nv, i, j));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const r = R[i + j * cols]; let i0 = i - 1, i1 = i + 1; if (o.wrap) { if (i0 < 0) i0 = nu - 1; if (i1 > nu) i1 = 1; } else { i0 = Math.max(0, i0); i1 = Math.min(nu, i1); }
      let n = cross(sub(R[i1 + j * cols].p, R[i0 + j * cols].p), sub(R[i + Math.min(nv, j + 1) * cols].p, R[i + Math.max(0, j - 1) * cols].p)); const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-9) n = r.o ? nrm(sub(r.p, r.o)) : [0, 1, 0]; else n = sc(n, 1 / l); if (r.o) { if (dot(n, sub(r.p, r.o)) < 0) n = sc(n, -1); } else if (o.flip) n = sc(n, -1); if (r.n) n = r.n; addV(r, n);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + i + j * cols; tri(a, a + 1, a + cols + 1); tri(a, a + cols + 1, a + cols); }
  }
  const path = (P, side, R, o = {}) => v => { const c = crom(P, v), T = nrm(sub(crom(P, v + .01), crom(P, v - .01))); let U = o.up ? sub(o.up, sc(T, dot(T, o.up))) : cross(T, side); if (dot(U, U) < .04) U = cross(T, [side[1], side[2], side[0]]); U = nrm(U); const X = cross(U, T); return { c, T, U, X, r: typeof R === 'function' ? R(v) : lin(R, v), sx: o.sx || 1, sy: o.sy || 1 }; };
  function tube(nu, nv, at, skin, o = {}) {
    nv = Math.max(2, Math.round(nv)); const a0 = o.cap0 ? 1 : 0, a1 = o.cap1 ? 1 : 0;
    surf(nu, nv + a0 + a1, (u, vv, i, j) => { const jj = j - a0, cap = jj < 0 ? -1 : jj > nv ? 1 : 0, v = clamp(jj / nv, 0, 1), f = at(v), th = u * TAU, cs = Math.cos(th), sn = Math.sin(th), s = skin(u, v, th, f) || {}, r = cap ? 0 : f.r * (1 + (s.dr || 0));
      s.p = [0, 1, 2].map(k => f.c[k] + (f.U[k] * cs * f.sy + f.X[k] * sn * f.sx) * r + (s.off ? s.off[k] : 0)); if (o.fix) o.fix(s.p); s.o = f.c; if (cap) s.n = sc(f.T, cap); if (!s.w) s.w = o.w ? (typeof o.w === 'function' ? o.w(v) : o.w) : o.bone; return s; }, { wrap: 1 });
  }
  const chainW = names => k => { const i = clamp(Math.floor(k), 0, names.length - 1), f = k - i, t = names[i], a = names[Math.max(0, i - 1)], b = names[Math.min(names.length - 1, i + 1)]; return f < .5 ? [[a, .5 - f], [t, .5 + f]] : [[t, 1.5 - f], [b, f - .5]]; };
  /* a curved, tapering spike: claws, teeth, antler tines, fin spines */
  function horn(P, r0, r1, nu, nv, o) {
    const at = path(P, o.side || [1, 0, .01], v => lerp(r0, r1, Math.pow(v, o.pow || 1)), { sx: o.flat || 1 });
    tube(nu, nv, at, (u, v, th) => { const c = typeof o.c === 'function' ? o.c(v, th) : mixc(o.c, o.c2 || o.c, v); return { c, m: o.m || [0, .4, 0], d: o.d ?? .3, dr: o.dr ? o.dr(v, th) : 0 }; }, { bone: o.bone, w: o.w, cap1: 1, cap0: o.cap0 });
  }
  /* a webbed fin: ribs fan out from b around direction d, spreading toward s; the edge dips between the ribs */
  function fan(b, d, s, a0, a1, L, ribs, thick, bone, flip) {
    s = nrm(sub(s, sc(d, dot(s, d)))); const n = cross(s, d), nu = (ribs - 1) * 4;
    surf(nu * 2, 5, (u, v) => { const side = u < .5 ? 1 : -1, uu = side > 0 ? u * 2 : (1 - u) * 2, a = lerp(a0, a1, uu), r = Math.abs(fr(uu * (ribs - 1) + .5) - .5) * 2, len = L(uu) * (.68 + .32 * Math.pow(r, 1.6)) * v, th = thick * (1 - v * .85) * (.35 + .65 * Math.pow(r, 3));
      const c = mixc(mixc(K.redD, K.coralO, ss(.1, 1, v) * .8), mixc(K.red, K.gold, ss(.3, 1, v)), Math.pow(r, 4)); return { p: [0, 1, 2].map(k => b[k] + (d[k] * Math.cos(a) + s[k] * Math.sin(a)) * len + n[k] * side * th), c: mul(c, .5 + .5 * ss(0, .3, v)), m: [0, .38, .06 * v], d: .2, w: bone }; }, { wrap: 1, flip });
  }
  function ball(c, r, nu, nv, f) { surf(nu, nv, (u, v) => { const a = u * TAU, b = v * PI, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], s = f(n, u, v); s.p = [c[0] + n[0] * r * (s.sx || 1), c[1] + n[1] * r * (s.sy || 1), c[2] + n[2] * r * (s.sz || 1)]; s.o = c; return s; }, { wrap: 1 }); }
  /* a flat-faced block from a local frame: o = origin, X, Y, Z axes; size w, h, t; front face may carry uv; top edge can be broken */
  function slab(o, X, Y, Z, w, h, t, f) {
    const P = (x, y, z) => [0, 1, 2].map(k => o[k] + X[k] * x + Y[k] * y + Z[k] * z), top = f.top || (() => h), nx = f.nx || 6, ny = f.ny || 6;
    for (const s of [1, -1]) surf(nx, ny, (u, v) => { const x = (u - .5) * w, y = v * top(u); return Object.assign(f.face(u, v * top(u) / h, s), { p: P(x, y, s * t / 2), n: sc(Z, s) }); });
    surf(nx * 2 + ny * 2, 1, (u, v, i) => { let x, y, n; const k = i % (nx * 2 + ny * 2); if (k < ny) { x = -w / 2; y = top(0) * (1 - k / ny); n = sc(X, -1); } else if (k < ny + nx) { x = -w / 2 + w * (k - ny) / nx; y = 0; n = sc(Y, -1); } else if (k < ny * 2 + nx) { x = w / 2; y = top(1) * (k - ny - nx) / ny; n = X; } else { const q = 1 - (k - ny * 2 - nx) / nx; x = (q - .5) * w; y = top(q); n = Y; }
      return Object.assign(f.edge(k), { p: P(x, y, (v - .5) * t), n }); }, { wrap: 1 });
  }

  function buildGeo(low) {
    const q = low ? .55 : 1, SQ0 = SQ; O = new MeshOut(); UVs = []; DT = [];
    const W = {}; for (const b of BONES) W[b[0]] = new THREE.Matrix4().makeTranslation(b[2][0], b[2][1], b[2][2]);

    /* ---- carapace ---- */
    const shellUV = (x, z) => [(.5 + x / 1.03 * .5) * .5, .5 + z / 1.03 * .5];
    surf(108 * q, 40 * q, (u, v) => { const a = u * TAU - PI, t = Math.max(v, .0005), x = t * Math.sin(a), z = t * Math.cos(a), p = shellBase(a, t), e = .012, n = nrm(cross(sub(shellBase(a, Math.min(1, t + e)), shellBase(a, Math.max(.0004, t - e))), sub(shellBase(a + e, Math.max(t, .02)), shellBase(a - e, Math.max(t, .02))))); if (n[1] < 0 && t < TR) for (let k = 0; k < 3; k++) n[k] = -n[k]; if (t < .02) { n[0] = 0; n[1] = 1; n[2] = 0; }
      const d = shellDisp(x, z); return { p: add(p, sc(n, d)), c: mul(K.white, .8 + .2 * ss(-.06, .04, d)), m: [1, 1, 0], d: .22, w: 'body', uv: shellUV(x, z), o: [SC[0], SC[1] - 2.5, SC[2]] }; }, { wrap: 1 });
    /* ---- underside: lip, skin bridge, plastron ---- */
    const RHO = [1.16, 1.16, 1.02, .93, .86, .79, .72, .6, .45, .3, .15, 0], NR = RHO.length - 1;
    surf(60 * q, NR * (low ? 1 : 1.5), (u, v) => { const a = u * TAU - PI, k = v * NR, i = Math.min(NR - 1, Math.floor(k)), f = k - i, lip = shellBase(a, 1), rim = shellBase(a, TR), ca = Math.cos(a), sa = Math.sin(a), ctr = [SC[0], SC[1], SC[2]];
      const at = n => { const rho = RHO[n]; if (n === 0) return lip; if (n === 1) return [lip[0], lip[1] - .1, lip[2]]; const s = rho / 1.16, y = rho > 1 ? lip[1] - .1 : lerp(-.7 - .07 * (1 - (rho / .72) ** 2), rim[1] - SC[1] - .12, ss(.72, 1, rho)) + (rho > 1 ? 0 : SC[1]); return [lerp(ctr[0], lip[0], s), rho > 1 ? y : y, lerp(ctr[2], lip[2], s)]; };
      const A = at(i), Bq = at(i + 1), p = [lerp(A[0], Bq[0], f), lerp(A[1], Bq[1], f), lerp(A[2], Bq[2], f)], rho = lerp(RHO[i], RHO[i + 1], f), lx = (p[0] - SC[0]) / RX, lz = (p[2] - SC[2]) / RZ;
      const pl = ss(.74, .66, rho), seam = Math.min(Math.abs(lx) * RX, Math.abs(fr(lz * 2.6 + .5 + Math.abs(lx) * .5) - .5) * 1.05), g = ss(0, .07, seam); if (pl > .5) p[1] -= .035 * g * pl;
      let c = mixc(mul(K.deep, .6), mixc(K.bellyD, K.belly, g * (.6 + .4 * fbm(lx * 6, lz * 6, 3))), pl); c = mixc(c, mul(K.hornD, .5), ss(.98, 1.1, rho)); c = mul(c, .55 + .45 * ss(1.0, .3, rho) * 1 + (rho > 1 ? .3 : 0));
      return { p, c, m: [0, lerp(.55, .4, pl), 0], d: lerp(.9, .45, pl), w: 'body', o: [SC[0], SC[1] + .9, SC[2]] }; }, { wrap: 1 });

    /* ---- neck ---- */
    const NP = [[0, 1.4, .85], ...NECK, HP, add(HP, [0, .03, .22])], neckAt = path(NP, [1, 0, 0], [.64, .6, .55, .47, .41, .37, .35, .3], { sx: 1.08 }), nW = chainW(['body', 'n0', 'n1', 'n2', 'n3', 'n4', 'head', 'head']);
    tube(30 * q, 55 * q, neckAt, (u, v, th) => { const ven = ss(.3, .75, -Math.cos(th)), k = v * 11 + .3, f = fr(k), pl = Math.pow(1 - f, .7) * ss(0, .22, f), wr = Math.sin(v * 64 + Math.sin(th * 3) * 1.4 + Math.sin(th * 7) * .5), roll = Math.sin(v * 30) * ss(.42, .1, v), n1 = fbm(th * 2.2, v * 16, 3), sp = fbm(th * 4 + 9, v * 30, 2);
      const dr = ven * (.13 * pl - .03) + (1 - ven) * (.018 * wr * (1 - v * .5) + .05 * roll);
      let c = mixc(K.deep, K.teal, ss(-.2, .8, -Math.cos(th) + (n1 - .5))); c = mixc(c, K.sea, ss(.55, .75, sp) * .5 * (1 - ven)); c = mixc(c, mul(K.deep, .5), (1 - ven) * ss(.3, -.6, wr) * .5); const plate = mixc(K.bellyD, K.belly, ss(.0, .6, 1 - f) * (.7 + .3 * n1)); c = mixc(c, mixc(plate, mul(K.bellyD, .3), 1 - ss(0, .2, f)), ss(.45, .7, ven));
      return { dr, c: mul(c, .45 + .55 * ss(.08, .3, v)), m: [0, lerp(.34, .42, ven), 0], d: lerp(1, .35, ss(.45, .7, ven)) }; }, { w: v => nW(v * 7) });
    // spines down the nape
    const spineCol = (v) => mixc(K.redD, mixc(K.red, K.gold, ss(.5, 1, v)), ss(0, .35, v));
    for (let i = 0, n = low ? 8 : 12; i < n; i++) { const v = .34 + i / n * .6, f = neckAt(v), h = .34 - .15 * Math.abs(i / n - .45) + (i % 2) * .05, b = add(f.c, sc(f.U, f.r * .86)), d = nrm(add(f.U, sc(f.T, -.55))); horn([b, add(b, sc(d, h * .55)), add(add(b, sc(d, h)), sc(f.T, -.08))], .1, .012, 6, 4, { flat: .28, side: f.T, c: spineCol, m: [0, .4, 0], d: .4, w: nW(v * 7), pow: .8 }); }

    /* ---- head (sculpted) ---- */
    W.head.scale(new V3(HS, HS, HS)); W.jaw.scale(new V3(HS, HS, HS)); const hl = (x, y, z) => [(x - HP[0]) / HS, (y - HP[1]) / HS, (z - HP[2]) / HS], hcell = (low ? .086 : .047) / SQ0;
    const headCol = (X, Y, Z, nx, ny, nz) => { const [x, y, z] = hl(X, Y, Z), ax = Math.abs(x), n1 = noise3(X * 7, Y * 7, Z * 7), n2 = noise3(X * 19, Y * 19, Z * 19);
      let c = mixc(K.teal, K.deep, ss(.02, .24, y + (n1 - .5) * .12)); c = mixc(c, K.sea, ss(.5, .8, n2) * .4); const under = ss(.1, -.5, ny) * ss(-.02, -.12, y); c = mixc(c, K.belly, under * .8); c = mixc(c, mul(K.deep, .55), ss(-.04, -.085, y) * ss(.3, .36, z) * (1 - under) * .65);
      const de = Math.hypot(ax - .275, y - .13, z - .5); c = mixc(c, K.red, bump(de, .09, .1, .118, .15) * .75); c = mixc(c, K.deep, ss(.2, .27, y) * ss(.08, .16, ax) * .6); c = mixc(c, K.gold, ss(.31, .35, y) * ss(.12, .2, ax) * bump(z, .04, .16, .5, .62) * (.2 + .4 * n2)); c = mixc(c, K.gold, ss(.1, .04, ax) * ss(.1, .15, y) * bump(z, .32, .45, .98, 1.05) * (.35 + .45 * n2)); c = mixc(c, K.redD, ss(1.02, 1.12, z) * ss(.05, .1, y) * ss(.03, .08, ax) * .45);
      const beak = ss(1.03, 1.12, z) * ss(.01, -.05, y); c = mixc(c, mixc(K.beakD, K.beak, ss(-.25, -.1, y) * (.7 + .3 * n1)), beak);
      if (ny < -.35 && y < -.085 && ax < .17 && z > .16 && z < 1.1) c = mixc(K.mouth, mul(K.mouth, .35), ss(.6, .2, z)); if (Math.hypot(ax - .27, y - .13, z - .5) < .1) c = mul(K.deep, .35); if (Math.hypot(ax - .125, y - .115, z - 1.19) < .05) c = mul(K.redD, .3); return c; };
    const HEAD = sdf(mirror([E('head', [0, .06, .22], [.33, .25, .36]), E('head', [0, -.03, -.06], [.34, .31, .26]), B('head', [0, .0, .66], [.185, .105, .34], .085), C('head', [0, .125, .36], [0, .1, 1.06], .085, .065), E('head', [0, .035, 1.1], [.19, .105, .13]),
      E('headR', [-.105, .1, 1.13], [.08, .06, .09], { s: .03 }), E('headR', [-.125, .115, 1.2], [.036, .026, .042], { neg: 1, s: .015 }), C('head', [0, -.04, 1.17], [0, -.165, 1.2], .075, .028, { s: .04 }),
      C('headR', [-.2, -.075, .32], [-.15, -.085, 1.08], .06, .05), C('headR', [-.085, .185, .74], [-.3, .275, .4], .045, .075, { s: .05 }), C('headR', [-.3, .275, .4], [-.37, .23, .08], .075, .055, { s: .05 }), E('headR', [-.292, .208, .5], [.09, .036, .1], { rot: [0, 0, .32], s: .02 }), E('headR', [-.3, .0, .3], [.12, .14, .2]),
      C('headR', [-.31, .33, .34], [-.4, .43, .2], .04, .012, { s: .02 }), C('headR', [-.35, .27, .16], [-.46, .34, .0], .036, .01, { s: .02 }),
      E('headR', [-.275, .13, .5], [.092, .074, .1], { neg: 1, s: .02 }), C('headR', [-.16, .26, .1], [-.185, .4, 0], .085, .07), E('headR', [-.26, -.12, .1], [.1, .14, .14]), E('headR', [-.22, .2, -.08], [.1, .08, .12]), E('headR', [-.3, -.04, .56], [.05, .07, .16], { s: .03 }),
      ...[0, 1, 2, 3, 4].map(i => E('head', [0, .22 - i * .012, .46 + i * .125], [.036, .04 - i * .003, .05], { s: .022 })), B('head', [0, -.155, .68], [.14, .045, .38], .03, { neg: 1, s: .03 })].map(p => { p.b = 'head'; return p; })), M(headCol, .36), { k: .055 * HS, cell: hcell });
    const h0 = O.P.length / 3; meshLayer(HEAD, W, BI, O);
    const jl = (x, y, z) => [(x - JH[0]) / HS, (y - JH[1]) / HS, (z - JH[2]) / HS];
    const jawCol = (X, Y, Z, nx, ny, nz) => { const [x, y, z] = jl(X, Y, Z), ax = Math.abs(x), n1 = noise3(X * 7, Y * 7, Z * 7); let c = mixc(K.belly, K.bellyD, ss(-.1, -.24, y) * .6 + (n1 - .5) * .4); c = mixc(c, mixc(K.teal, K.deep, n1), ss(.25, .7, Math.abs(nx)) * ss(-.17, -.1, y) * .9);
      const beak = ss(.86, .96, z); c = mixc(c, mixc(K.beak, K.beakD, ss(-.07, .02, y)), beak); if (ny > .3 && y > -.075 && ax < .15 && z > .05 && z < .95) { c = mixc(K.mouth, K.tongue, ss(.09, .05, ax) * ss(.1, .2, z) * ss(.86, .7, z)); c = mul(c, .5 + .5 * ss(.1, .5, z)); } return c; };
    const JAW = sdf(mirror([B('jaw', [0, -.09, .52], [.165, .05, .42], .06), C('jaw', [0, -.07, .96], [0, .03, 1.045], .085, .028, { s: .04 }), C('jawR', [-.2, -.05, -.02], [-.14, -.1, .7], .08, .05), E('jaw', [0, -.17, .28], [.16, .1, .3]), E('jaw', [0, -.2, .02], [.2, .12, .2]),
      E('jaw', [0, -.035, .5], [.09, .04, .3], { s: .02 }), B('jaw', [0, -.01, .5], [.125, .028, .38], .02, { neg: 1, s: .02 })].map(p => { p.b = 'jaw'; return p; })), M(jawCol, .36), { k: .05 * HS, cell: hcell });
    const h1v = O.P.length / 3; meshLayer(JAW, W, BI, O); const h2v = O.P.length / 3;
    for (let i = h0; i < h2v; i++) {   // creases, wetness and detail strength for the sculpted head
      const x = O.P[i * 3], y = O.P[i * 3 + 1], z = O.P[i * 3 + 2], a = O.N[i * 3], b = O.N[i * 3 + 1], c = O.N[i * 3 + 2]; let o = 0;
      for (const [h, w] of [[.05, 7], [.15, 2.6]]) { const d = Math.min(HEAD.f(x + a * h, y + b * h, z + c * h), JAW.f(x + a * h, y + b * h, z + c * h)); o += Math.max(0, h - Math.max(d, 0)) * w; }
      const red0 = O.C[i * 3] > O.C[i * 3 + 2] * 3 && O.C[i * 3 + 1] < O.C[i * 3] * .5, s = 1 - clamp(o, 0, 1) * (red0 ? .4 : .72), red = O.C[i * 3] > O.C[i * 3 + 2] * 3 && O.C[i * 3 + 1] < O.C[i * 3] * .5, hz = (z - HP[2]) / HS, hy = (y - HP[1]) / HS; for (let k = 0; k < 3; k++) O.C[i * 3 + k] *= s;
      const beak = ss(1.0, 1.1, hz) * ss(.02, -.06, hy); O.M[i * 3 + 1] = red ? .2 : lerp(.36, .28, beak); DT.push(red ? .15 : lerp(.6, .2, beak), .9); UVs.push(NOUV[0], NOUV[1]);
    }
    const HB = (p) => add(HP, sc(p, HS)), JB = (p) => add(JH, sc(p, HS));
    // eyes
    for (const s of [1, -1]) { const c = HB([s * .262, .132, .5]), ax = nrm([s * .86, .1, .5]), ex = nrm(cross([0, 1, 0], ax)), ey = cross(ax, ex), R = REG.eye;
      surf(16 * q + 4, 8 * q + 3, (u, v) => { const a = u * TAU, b = v * 1.9, n = [0, 1, 2].map(k => ax[k] * Math.cos(b) + (ex[k] * Math.cos(a) + ey[k] * Math.sin(a)) * Math.sin(b)), r = Math.min(1, b / 1.25) * .96;
        return { p: add(c, sc(n, .082 * HS)), o: c, c: K.white, m: [0, .08, 1.15], d: 0, w: 'head', uv: [lerp(R[0], R[2], .5 + Math.cos(a) * r * .5), lerp(R[1], R[3], .5 + Math.sin(a) * r * .5)] }; }, { wrap: 1 }); }
    // teeth
    const tooth = (b, tip, r, bone) => horn([b, lerp3(b, tip, .55), tip], r * HS, r * HS * .12, 5, 2, { c: mul(K.horn, .8), c2: K.horn, m: [0, .22, 0], d: .1, bone, cap0: 0 });
    function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
    for (const s of [1, -1]) { const nt = low ? 4 : 8; for (let i = 0; i < nt; i++) { const f = i / (nt - 1), z = lerp(.36, 1.0, f), x = s * lerp(.185, .12, f * f), big = i === nt - 2 ? 1.8 : i === 2 ? 1.4 : 1, L = (.09 + .035 * (i % 2)) * big; tooth(HB([x, -.09, z]), HB([x * 1.04, -.09 - L, z + .02]), .034 * (big > 1 ? 1.25 : 1), 'head'); }
      for (let i = 0; i < nt - 2; i++) { const f = i / (nt - 3), z = lerp(.3, .8, f), x = s * lerp(.135, .11, f), L = .06 + .025 * ((i + 1) % 2); tooth(JB([x, -.035, z]), JB([x, -.035 + L, z - .01]), .024, 'jaw'); } }
    // antlers: ivory at the root, coral-red at the tips
    const antC = (v) => mixc(mixc(K.hornD, K.horn, ss(0, .25, v)), K.coral, ss(.55, 1, v) * .85), AN = { c: antC, m: [0, .42, 0], d: .12, bone: 'head', dr: (v, th) => .08 * Math.sin(v * 40 + th * 2) * (1 - v) };
    for (const s of [1, -1]) { const A = (...p) => p.map(a => HB([a[0] * s, a[1], a[2]])), na = low ? 5 : 8;
      horn(A([.17, .3, .06], [.24, .54, -.05], [.35, .76, -.24], [.43, .92, -.52], [.4, 1.0, -.82], [.33, 1.1, -1.02]), .1, .018, na, 14 * q, AN);
      horn(A([.22, .47, -.02], [.31, .68, .14], [.33, .88, .22]), .06, .014, na - 2, 6 * q + 1, AN); horn(A([.35, .76, -.24], [.54, .92, -.2], [.63, 1.1, -.24]), .058, .014, na - 2, 6 * q + 1, AN); horn(A([.43, .92, -.52], [.52, 1.08, -.58], [.5, 1.18, -.72]), .048, .012, na - 2, 5 * q + 1, AN); }
    // cheek fins (webbed) and chin barbels
    for (const s of [1, -1]) { fan(HB([s * .3, .02, .06]), nrm([s * .62, .3, -.72]), [0, 1, .15], -1.0, .85, u => (.62 + .2 * Math.sin(u * PI)) * HS, 5, .03, 'head', s < 0);
      for (let i = 0; i < 3; i++) { const b = JB([s * (.05 + i * .055), -.2, .55 + i * .14]); horn([b, add(b, [s * .03, -.12, -.03]), add(b, [s * .05, -.2 - i * .02, -.12])], .028, .006, 5, 3, { c: K.bellyD, c2: K.red, m: [0, .4, 0], d: .3, bone: 'jaw' }); } }
    // whiskers
    for (const s of [1, -1]) { const P = WHISK(s), n = s > 0 ? 'wL' : 'wR', w = chainW([n + 0, n + 1, n + 2, n + 3, n + 3]); horn(P, .03, .005, low ? 5 : 6, 22 * q, { c: v => mixc(K.red, mixc(K.gold, K.horn, ss(.4, 1, v)), ss(.0, .3, v)), m: [0, .35, 0], d: .2, w: v => w(v * 4), side: [0, 1, 0], pow: .7 }); }

    /* ---- legs ---- */
    for (const [name, s, front, S, Kn, A] of LEGS) {
      const P = [add(S, [-s * .5, .22, front ? -.2 : .2]), S, Kn, A, [A[0], .1, A[2] + .04], [A[0], .0, A[2] + .05]], w = chainW(['body', name + 'u', name + 'l', name + 'f', name + 'f', name + 'f']), R = [.5, .5, .43, .4, .5, .46];
      const at0 = path(P, [1, 0, 0], R), at = v => { const f = at0(v), ft = ss(.55, .85, v), fl = ss(.6, .82, v); f.sy = 1 + .28 * ft; f.c = add(f.c, [0, 0, .1 * ft]); f.T = nrm(mixc(f.T, [0, -1, 0], fl)); f.U = nrm(mixc(f.U, [0, 0, 1], fl)); f.X = nrm(mixc(f.X, [1, 0, 0], fl)); return f; };
      tube(22 * q, 26 * q, at, (u, v, th) => { const out = ss(-.5, .7, Math.cos(th) * .7 + Math.sin(th) * s * .7), row = v * 8, r0 = Math.floor(row), cu = fr(th / TAU * 6 + (r0 % 2) * .5) - .5, cv = fr(row) - .5, sh = Math.max(0, 1 - (cu * cu * 4.2 + (cv + .1) * (cv + .1) * 3.4)), b = Math.pow(sh, .5), fold = Math.sin(v * 44 + th * 2) * bump(v, .3, .42, .5, .64), n1 = fbm(th * 2, v * 9, 3);
        const toeband = ss(.86, .93, v), dr = (.1 * b * (.3 + .7 * out) + .02 * fold * (1 - out)) * (1 - toeband * .6) - .05 * ss(.03, .0, v);
        let c = mixc(K.deep, K.teal, .25 + .5 * n1 + .3 * out); c = mixc(c, K.sea, b * out * .55); c = mixc(c, mul(K.deep, .4), (1 - ss(.0, .35, sh)) * .7); c = mixc(c, K.bellyD, ss(.2, -.5, Math.cos(th) * .7 + Math.sin(th) * s * .7) * .45); c = mixc(c, mul(K.hornD, .6), toeband * .5);
        return { dr, c: mul(c, (.4 + .6 * ss(.1, .3, v)) * (1 - .35 * ss(.9, 1, v))), m: [0, .36, 0], d: .9 }; }, { w: v => w(v * 5), cap1: 1, fix: p => { if (p[1] < .004) p[1] = .004; } });
      const nc = front && !low ? 5 : 4; for (let i = 0; i < nc; i++) { const a = (i - (nc - 1) / 2) * .46 + s * .12, d = [Math.sin(a), 0, Math.cos(a)], b = [A[0] + d[0] * .43, .17, A[2] + .1 + d[2] * .5]; horn([b, add(b, [d[0] * .2, .02, d[2] * .2]), add(b, [d[0] * .36, -.14, d[2] * .36])], .095, .014, low ? 5 : 6, low ? 3 : 4, { c: mul(K.hornD, .7), c2: K.horn, m: [0, .3, 0], d: .35, bone: name + 'f', side: [d[2], 0, -d[0]], pow: .75 }); }
    }

    /* ---- tail ---- */
    const TP = [[0, 1.3, -1.9], ...TAIL, TAILTIP], tailAt = path(TP, [1, 0, 0], [.52, .46, .36, .26, .17, .07], { up: [0, 1, 0] }), tW = chainW(['body', 't0', 't1', 't2', 't3', 't3']);
    tube(16 * q, 30 * q, tailAt, (u, v, th) => { const ven = ss(.3, .75, -Math.cos(th)), f = fr(v * 8), n1 = fbm(th * 2, v * 12, 3), wr = Math.sin(v * 50 + Math.sin(th * 3)); let c = mixc(K.deep, K.teal, .3 + .5 * n1); c = mixc(c, mixc(K.bellyD, K.belly, 1 - f), ss(.45, .7, ven));
      return { dr: ven * (.1 * Math.pow(1 - f, .7) * ss(0, .25, f) - .02) + (1 - ven) * .02 * wr, c: mul(c, .45 + .55 * ss(.06, .22, v)), m: [0, .36, 0], d: lerp(1, .4, ven) }; }, { w: v => tW(v * 5), cap1: 1 });
    for (let i = 0, n = low ? 5 : 8; i < n; i++) { const v = .2 + i / n * .7, f = tailAt(v), h = .3 - i * .022, b = add(f.c, sc(f.U, f.r * .85)), d = nrm(add(f.U, sc(f.T, .6))); horn([b, add(b, sc(d, h * .55)), add(add(b, sc(d, h)), sc(f.T, .08))], .085, .012, 6, 3, { flat: .28, side: f.T, c: spineCol, m: [0, .4, 0], d: .4, w: tW(v * 5), pow: .8 }); }
    { const f = tailAt(.985); fan(add(f.c, sc(f.T, -.12)), f.T, f.U, -1.05, 1.05, u => .78 + .25 * Math.sin(u * PI), 6, .035, 't3', false); }

    /* ---- what grew on the shell ---- */
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const frame = (n, up = 0) => { const Y = nrm(add(sc(n, 1 - up), [0, up, 0])), X = nrm(cross(Y, [.3, 0, 1])), Z = cross(X, Y); return [X, Y, Z]; };
    const barnacle = (p, n, r) => { const [X, Y, Z] = frame(n), prof = [[1, -.25], [.8, .45], [.42, 1], [.3, .72], [.12, .45]], tone = .75 + rnd() * .3, pink = rnd() * .3;
      surf(low ? 5 : 6, prof.length - 1, (u, v, i, j) => { const a = u * TAU, R = prof[j][0] * r * (1 + .12 * Math.sin(a * 3 + r * 90)), h = prof[j][1] * r * 1.05; return { p: [0, 1, 2].map(k => p[k] + (X[k] * Math.cos(a) + Z[k] * Math.sin(a)) * R + Y[k] * h), o: add(p, sc(Y, j > 2 ? r * 2 : r * .2)), c: j > 2 ? mul(K.hornD, .25) : mul(mixc(K.barn, K.coral, pink), tone * (.5 + .5 * j / 2) * (1 + .12 * Math.sin(a * 9))), m: [0, .7, 0], d: .5, w: 'body' }; }, { wrap: 1 }); };
    const cluster = (a, t, n, r) => { n = Math.round(n); for (let i = 0; i < n; i++) { const g = i * 2.4, k = Math.sqrt(i) * r * .2, s = shellPt(a + Math.cos(g) * k / (t + .2), clamp(t + Math.sin(g) * k * .32, .05, .99)); barnacle(s.p, s.n, r * (1 - i / n * .55) * (.8 + rnd() * .4)); } };
    const corals = (a, t, kind, size, col) => { const s = shellPt(a, t), [X, Y, Z] = frame(s.n, .6), tips = mixc(col, K.white, .45); const grow = (b, d, L, r, depth) => { const bend = nrm(add(d, [(rnd() - .5) * .5, .25, (rnd() - .5) * .5])), e = add(b, sc(nrm(add(d, bend)), L)); const mid = add(add(b, sc(d, L * .5)), [0, 0, 0]);
        horn([b, mid, e], r, depth ? r * .62 : r * .5, depth && !low ? 5 : 4, depth ? 3 : 2, { c: v => mixc(mul(col, .4 + .15 * (3 - depth)), depth ? col : tips, depth ? v : ss(0, .8, v)), m: [0, .55, 0], d: .5, bone: 'body', cap0: 0, pow: depth ? 1 : .6 });
        if (depth > 0) { const nb = depth > 1 ? 2 : (kind ? 3 : 2); for (let i = 0; i < nb; i++) { const g = rnd() * TAU, sp = kind ? .9 : .6, nd = nrm(add(bend, sc(add(sc(X, Math.cos(g)), sc(Z, Math.sin(g) * (kind ? .25 : 1))), sp))); grow(e, nd, L * .72, r * .62, depth - 1); } } };
      grow(add(s.p, sc(Y, -.08)), Y, size * .4, size * .085, low ? 2 : 3); };
    const cn = low ? .6 : 1; cluster(.5, .78, 6 * cn, .16); cluster(-1.25, .7, 6 * cn, .15); cluster(2.1, .8, 6 * cn, .17); cluster(-2.7, .62, 5 * cn, .14); cluster(1.35, .4, 4 * cn, .12); cluster(-.35, .5, 4 * cn, .11); cluster(3.0, .86, 5 * cn, .14); cluster(-1.9, .9, 4 * cn, .13); if (!low) { cluster(.9, .93, 4, .11); cluster(-.75, .9, 4, .11); cluster(2.6, .35, 3, .1); }
    corals(-2.35, .52, 0, 1.25, K.coral); corals(1.75, .62, 1, 1.05, K.coralO); corals(2.75, .7, 0, .62, K.coral); if (!low) { corals(-1.55, .8, 0, .7, K.coralP); corals(.95, .72, 0, .5, K.coralO); }

    // the broken tablet, leaning on the front left of the shell
    { const s = shellPt(.62, .47), Y = nrm([.16, 1, .1]), Z = nrm(cross(nrm([1, 0, -.42]), Y)), X = cross(Y, Z), w = .72, R = REG.tab, top = u => 1.02 + .3 * u + .05 * Math.sin(u * 23) + .04 * Math.sin(u * 61 + 1) - .12 * ss(.55, .75, u) * ss(1, .8, u);
      slab(add(s.p, sc(Y, -.22)), X, Y, Z, w, 1.5, .17, { top, nx: low ? 6 : 10, ny: low ? 4 : 8, face: (u, vy, sd) => ({ c: mul(K.white, sd > 0 ? 1 : .8), m: [1, 1, 0], d: .5, w: 'body', uv: [lerp(R[0], R[2], sd > 0 ? u : 1 - u), lerp(R[1], R[3], vy)] }), edge: () => ({ c: mul(K.stone, .75), m: [0, .8, 0], d: .2, w: 'body' }) });
      cluster(.62, .56, 4 * cn, .11); cluster(.42, .42, 3 * cn, .09); }
    // the sunken shrine and its pearl
    const SHR = {}; { const s = shellPt(PI - .12, .5), Y = nrm([-.07, 1, -.13]), X = nrm(cross(Y, [0, 0, 1])), Z = cross(X, Y), o = add(s.p, sc(Y, -.24)), P = (x, y, z) => [0, 1, 2].map(k => o[k] + X[k] * x + Y[k] * y + Z[k] * z), stone = (k = 1) => ({ c: mul(mixc(K.stone, K.sea, .2), k), m: [0, .75, 0], d: .9, w: 'body' }), cen = P(0, .62, 0); SHR.pearl = cen;
      const box = (cx, cy, cz, hx_, hy, hz, f) => { for (const [ax, sg] of [[0, 1], [0, -1], [1, 1], [2, 1], [2, -1]]) surf(1, 1, (u, v) => { const a = (u - .5) * 2, b = (v - .5) * 2, q = ax === 0 ? [sg * hx_, a * hy, b * hz] : ax === 1 ? [a * hx_, sg * hy, b * hz] : [a * hx_, b * hy, sg * hz], n = ax === 0 ? sc(X, sg) : ax === 1 ? sc(Y, sg) : sc(Z, sg); return Object.assign(f(q), { p: P(cx + q[0], cy + q[1], cz + q[2]), n }); }); };
      box(0, .12, 0, .56, .12, .56, () => stone(.85)); box(0, .29, 0, .46, .05, .46, () => stone(1));
      for (const [sx_, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tube(low ? 6 : 8, 3, path([P(sx_ * .36, .32, sz * .36), P(sx_ * .36, .6, sz * .36), P(sx_ * .36, .9, sz * .36)], X, [.058, .05, .055]), (u, v, th, f) => { const inn = ss(-.2, .8, -dot(nrm(sub(f.c, cen)), [0, 1, 2].map(k => f.U[k] * Math.cos(th) + f.X[k] * Math.sin(th)))); return { c: mixc(mul(K.lac, .8), K.pearl, inn * .35), m: [0, .45, inn * .7], d: .4 }; }, { bone: 'body' });
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) box(a * .36, .93, b * .36, a ? .04 : .42, .045, b ? .04 : .42, () => ({ c: mul(K.lac, .7), m: [0, .5, 0], d: .4, w: 'body' }));
      // four curved roof faces with upturned corners
      const R = REG.roof, eave = .78, rise = .46, roofP = (k, u, v) => { const a = k * PI / 2, c = Math.cos(a), sn = Math.sin(a), e = v, w = (u - .5) * 2 * e * eave, corner = Math.abs(u - .5) * 2, y = .98 + rise * (1 - Math.pow(e, .62)) + .2 * e * e * e * corner ** 2.2 + .05 * e * e; return P(c * e * eave - sn * w, y, sn * e * eave + c * w); };
      for (let k = 0; k < 4; k++) { surf(low ? 6 : 10, low ? 4 : 6, (u, v) => ({ p: roofP(k, u, Math.max(v, .04)), o: P(0, .6, 0), c: K.white, m: [1, 1, 0], d: .3, w: 'body', uv: [lerp(R[0], R[2], .02 + u * .96), lerp(R[1], R[3], .04 + v * .92)] }));
        surf(low ? 4 : 6, low ? 2 : 3, (u, v) => ({ p: add(roofP(k, u, Math.max(v, .04)), sc(Y, -.035)), n: sc(Y, -1), c: mixc(mul(K.lac, .5), K.pearl, .3 * (1 - v)), m: [0, .6, .9 * (1 - v * .7)], d: .4, w: 'body' }));
        horn([roofP(k, 1, .06), roofP(k, 1, .5), roofP(k, 1, .9), add(roofP(k, 1, 1.06), sc(Y, .07))], .05, .028, 5, 5, { c: mul(K.gold, .5), c2: K.gold, m: [.7, .4, 0], d: .3, bone: 'body', cap0: 1, pow: 1 }); }
      ball(P(0, 1.5, 0), .1, 8, 5, () => ({ c: K.gold, m: [.8, .35, 0], d: .2, w: 'body', sy: 1.25 })); horn([P(0, 1.56, 0), P(0, 1.72, 0), P(0, 1.86, 0)], .045, .008, 5, 2, { c: K.gold, m: [.8, .35, 0], d: .2, bone: 'body' });
      ball(cen, .17, low ? 10 : 16, low ? 6 : 10, (n) => ({ c: mixc(K.pearl, hx('#8fe8ff'), ss(.2, -.8, n[1])), m: [0, .15, 2.4], d: 0, w: 'body' }));
      cluster(PI - .12, .64, 4 * cn, .1); cluster(PI + .22, .46, 3 * cn, .09); cluster(PI - .46, .44, 3 * cn, .09); }

    const g = new THREE.BufferGeometry(), A = (n, a, s, T = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), s)); A('position', O.P, 3); A('normal', O.N, 3); A('color', O.C, 3); A('mre', O.M, 3); A('fuv', O.F, 3); A('dtl', DT, 2); A('uv', UVs, 2); A('skinIndex', O.SI, 4, Uint16Array); A('skinWeight', O.SW, 4);
    g.setIndex(new THREE.BufferAttribute(O.P.length / 3 > 65535 ? new Uint32Array(O.I) : new Uint16Array(O.I), 1)); g.computeBoundingSphere(); const out = { geo: g, pearl: SHR.pearl }; O = UVs = DT = null; return out;
  }

  /* ---------------- material ---------------- */
  function makeMat(T) {
    const m = heroMaterial({ rim: '#aef0ff', rimS: .42 }), hero = m.onBeforeCompile, U = m.userData.U; U.dtTex = { value: T.det }; U.dtK = { value: 2.1 }; U.dtS = { value: .85 }; U.dtGlow = { value: 1 };
    m.map = T.map; m.normalMap = T.nrm; m.roughnessMap = T.orm; m.metalnessMap = T.orm; m.normalScale.set(1.15, 1.15); m.envMapIntensity = 1.05;
    m.onBeforeCompile = (s, r) => { hero(s, r);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 dtl; varying vec3 vDtP,vDtN; varying vec2 vDtl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDtP=position; vDtN=normal; vDtl=dtl;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D dtTex; uniform float dtK,dtS,dtGlow; varying vec3 vDtP,vDtN; varying vec2 vDtl; vec3 dtG; float dtC;')
        .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 bn=normalize(vDtN), w=pow(abs(bn),vec3(4.)); w/=(w.x+w.y+w.z); vec3 q=vDtP*dtK*(1.+vDtl.y); vec4 a=texture2D(dtTex,q.zy), b=texture2D(dtTex,q.xz), c=texture2D(dtTex,q.xy);
        dtG=(vec3(0.,a.g-.5,a.r-.5)*w.x+vec3(b.r-.5,0.,b.g-.5)*w.y+vec3(c.r-.5,c.g-.5,0.)*w.z)*2.*vDtl.x; float tone=a.b*w.x+b.b*w.y+c.b*w.z; dtC=mix(1.,a.a*w.x+b.a*w.y+c.a*w.z,vDtl.x);
        diffuseColor.rgb*=mix(1.,(.66+.68*tone)*(.5+.5*dtC),vDtl.x); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 bn=normalize(vDtN), sg=dtG-bn*dot(dtG,bn), px=dFdx(vDtP), py=dFdy(vDtP), r1=cross(py,bn), r2=cross(bn,px); float det=dot(px,r1);
        if(abs(det)>1e-14){ vec3 d=(dot(sg,r1)*dFdx(-vViewPosition)+dot(sg,r2)*dFdy(-vViewPosition))/det; normal=normalize(normal-d*dtS*(gl_FrontFacing?1.:-1.)); } }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.roughness=clamp(material.roughness*(1.32-.42*dtC),.06,1.);')
        .replace('diffuseColor.rgb*vMre.z', 'diffuseColor.rgb*vMre.z*dtGlow');
    }; m.customProgramCacheKey = () => 'hero-dragon-turtle'; return m;
  }

  const CACHE = {};
  function build(low) {
    const key = low ? 'low' : 'hi', G = CACHE[key] || (CACHE[key] = Object.assign(buildGeo(!!low), { tex: Object.assign(makeAtlas(low ? 256 : 512), { det: makeDetail(low ? 128 : 256) }) }));
    const root = new THREE.Group(), B = {}, list = []; for (const [n, p, pos] of BONES) { const b = new THREE.Bone(); b.name = n; const q = p ? sub(pos, BP[p]) : pos; b.position.set(q[0], q[1], q[2]); b.userData.rest = q; B[n] = b; list.push(b); if (p) B[p].add(b); }
    const mat = makeMat(G.tex), mesh = new THREE.SkinnedMesh(G.geo, mat); mesh.add(B.base); root.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
    // the pearl's light: a soft halo that fills the shrine
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1, low ? 12 : 20, low ? 8 : 12), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, c: { value: new THREE.Color('#9feaff') } },
      vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,v;uniform vec3 c;uniform float k;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*pow(f,3.2)*.85*k,1.);}' }));
    halo.position.set(G.pearl[0] - SC[0], G.pearl[1] - SC[1], G.pearl[2] - SC[2]); halo.scale.setScalar(.52); halo.renderOrder = 3; B.body.add(halo);

    /* ---------------- motion ---------------- */
    const S = { t: 0, ph: 0, wk: 0, dead: 0, hv: new V3(), hp: new V3(), has: false }, rest = n => B[n].userData.rest, bodyRest = new V3(...SC);
    const legs = LEGS.map(([n, s, front, Sh, Kn, A]) => { const Sv = new V3(...sub(Sh, SC)), d1 = new V3(...sub(Kn, Sh)), d2 = new V3(...sub(A, Kn)); return { n, s, front, S: Sv, l1: d1.length(), l2: d2.length(), d1: d1.clone().normalize(), d2: d2.clone().normalize(), pole: new V3(s, .35, front ? .45 : -.25).normalize(), A: new V3(...A), tuck: Sv.clone().add(new V3(-s * .3, -.36, front ? -.2 : .2)), hang: new V3(...sub(A, SC)).add(new V3(-s * .1, .12, front ? .38 : 0)), up: B[n + 'u'], lo: B[n + 'l'], ft: B[n + 'f'], off: front ? (s > 0 ? 0 : .5) : (s > 0 ? .58 : .08) }; });
    const m4 = new THREE.Matrix4(), inv = new THREE.Matrix4(), qB = new Q4(), q1 = new Q4(), q2 = new Q4(), qt = new Q4(), qS = new Q4(), v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), eu = new THREE.Euler(), YA = new V3(0, 1, 0), NCH = ['n0', 'n1', 'n2', 'n3', 'n4', 'head'];
    function update(dt, u) {
      dt = clamp(dt || 0, 0, .1); S.t += dt; const t = S.t, mv = (u && u.mv) || 0; if (dt > 0) S.wk += (clamp(mv / 2, 0, 1) - S.wk) * (1 - Math.exp(-dt * 7)); S.ph += dt * mv / 2.3; S.dead = u && u.dead ? Math.min(2.2, S.dead + dt) : 0;
      const A = u && u.act && !u.dead ? u.act : null, an = A ? A.n : '', p = A ? clamp(A.t / Math.max(A.d, .01), 0, 1) : 0, at = A ? A.t : 0, live = 1 - ss(0, .5, S.dead), wk = S.wk * live * (A ? .35 : 1);
      let bx = 0, by = 0, bz = 0, pitch = 0, roll = 0, yaw = 0, spin = 0, piv = 0, hp = 0, hy = 0, hr = 0, jaw = 0, nlen = 1, nback = 0, hsc = 1, tuck = 0, glow = 1, stream = 0, tcurl = 0, tlift = 0, legSc = 1; const np = [0, 0, 0, 0, 0], ny = [0, 0, 0, 0, 0], F = legs.map(() => ({ x: 0, y: 0, z: 0, sq: 0, hang: 0, flat: 1 }));
      // idle: slow breath, a wandering gaze, weight rolling from side to side
      const look = (Math.sin(t * .33) + Math.sin(t * .21 + 1.3)) * .5 * live * (A ? 1 - bump(p, 0, .15, .85, 1) : 1); by += .028 * Math.sin(t * 1.15) * live; roll += .012 * Math.sin(t * .57) * live; bx += .035 * Math.sin(t * .57) * live; for (let i = 0; i < 5; i++) ny[i] += look * .07; hy += look * .14; np[1] += Math.sin(t * 1.15 - .6) * .018 * live; np[3] += Math.sin(t * .5 + .4) * .03 * live; hp += Math.sin(t * .5 + 1.9) * .04 * live; hr += Math.sin(t * .27) * .04 * live; jaw += Math.max(0, Math.sin(t * .4 + 2)) * .035 * live;
      // walk: a heavy diagonal gait; each foot spreads as it takes the weight
      if (wk > .001) { const st = 1.55; legs.forEach((L, i) => { const q = fr(S.ph + L.off), f = F[i]; if (q < .62) { const s = q / .62; f.z += (.5 - s) * st * wk; f.sq += bump(s, 0, .1, .2, .6) * wk; f.y -= .03 * bump(s, 0, .12, .3, .7) * wk; } else { const s = (q - .62) / .38; f.z += (ss(0, 1, s) - .5) * st * wk; f.y += Math.pow(Math.sin(PI * s), .8) * .44 * wk; f.flat = 1 - .5 * wk * Math.sin(PI * s); } });
        const c = S.ph * TAU; by += wk * (-.07 + .06 * Math.cos(c * 2 + .5)); roll += wk * .05 * Math.sin(c + .5); yaw += wk * .055 * Math.sin(c); pitch += wk * .022 * Math.sin(c * 2 + 1); bx += wk * .08 * Math.sin(c + .5); np[1] += wk * .05 * Math.sin(c * 2 + .8); np[3] -= wk * .04 * Math.sin(c * 2 + .8); hp += wk * .03 * Math.sin(c * 2); for (let i = 0; i < 5; i++) ny[i] -= wk * .012 * Math.sin(c); }
      if (an === 'atk') {  // coil the neck back, then snap it out and shut
        const w = bump(p, 0, .4, .45, .52), k = bump(p, .45, .54, .64, .97), o = [-.2, -.3, -.22, .28, .3], s = [.3, .3, .2, -.02, -.18]; for (let i = 0; i < 5; i++) np[i] += o[i] * w + s[i] * k; hp += .16 * w - .3 * k; nlen += -.12 * w + .3 * k; jaw += .3 * w + .7 * bump(p, .4, .47, .535, .565) + .1 * bump(p, .6, .7, .8, .95);
        bz += -.28 * w + .5 * k; by += .05 * w - .14 * k; pitch += -.05 * w + .08 * k; hr += .1 * w; stream += k * .8; tlift += .3 * w; F[0].sq += k * .5; F[1].sq += k * .5;
      } else if (an === 'slam') {  // rear up on the hind legs, then drop the front feet
        const w = bump(p, 0, .42, .47, .55), hit = bump(p, .53, .56, .62, .9), sh = bump(p, .55, .58, .6, 1) * Math.sin((p - .55) * 60) * Math.exp(-(p - .55) * 9); piv = 1; pitch += -.56 * w + .07 * hit + .02 * sh; by += -.2 * hit; const o = [.3, .28, .18, .06, .0]; for (let i = 0; i < 5; i++) np[i] += o[i] * w + .1 * hit; hp += .22 * w + .12 * hit; jaw += .28 * w + .12 * hit; tlift -= .25 * w; tcurl += .2 * w;
        for (const i of [0, 1]) { F[i].hang = w; F[i].sq += hit * 1.3; F[i].flat = 1 - w * .6; F[i].y -= .05 * hit; } F[2].sq += w * .6 + hit * .4; F[3].sq += w * .6 + hit * .4; stream += w * .3;
      } else if (an === 'special') {  // draw everything into the shell, then spin once
        const w = bump(p, .02, .4, .84, .99), sp = ss(.44, .82, p), e = sp * sp * (3 - 2 * sp); tuck = w; spin = TAU * (e + (sp - e) * .35); by += -.74 * ss(.1, 1, w) + .1 * bump(p, .4, .48, .78, .86); const wob = bump(p, .42, .5, .78, .86); pitch += .07 * wob * Math.sin(spin * 1.5); roll += .07 * wob * Math.cos(spin * 1.5);
        nlen -= .74 * w; nback = w; hp += .75 * w; np[0] += .22 * w; np[1] += .1 * w; hsc = 1 - .18 * w; jaw += .0; tcurl += 1.1 * w; legSc = 1 - .25 * w; glow += 1.6 * bump(p, .36, .5, .76, .9); stream += wob * .5;
      } else if (an === 'roar') {  // neck stretched high, jaws wide, whiskers streaming
        const inh = bump(p, 0, .2, .24, .32), w = bump(p, .24, .36, .84, 1), tr = w * (.6 + .4 * Math.sin(at * 5.3)), o = [-.16, -.2, -.14, .04, .12], c = [.1, .2, .2, .2, .1]; for (let i = 0; i < 5; i++) { np[i] += o[i] * w + c[i] * inh; ny[i] += .03 * Math.sin(at * 3.1) * w; }
        hp += -.62 * w + .3 * inh + .02 * tr * Math.sin(at * 37); hy += .03 * tr * Math.sin(at * 29); hr += .035 * tr * Math.sin(at * 41); jaw += .92 * w + .05 * tr * Math.sin(at * 31) - .03 * inh; nlen += .16 * w - .08 * inh; by += -.1 * inh + .06 * w; bz += -.12 * w; pitch += -.09 * w + .04 * inh; stream += w; glow += .9 * w; tlift += .5 * w; tcurl -= .25 * w * Math.sin(at * 9); F[0].sq += w * .5; F[1].sq += w * .5;
      }
      if (S.dead > 0) {  // the legs give way, the shell settles, the neck spills forward
        const d = S.dead, k = ss(0, .75, d), k2 = ss(.25, 1.5, d), bn = Math.exp(-Math.max(0, d - .7) * 5) * Math.sin(Math.max(0, d - .7) * 14) * .05 * ss(.7, .75, d); by += -.7 * k * k + bn; roll += .11 * ss(.3, 1.4, d); pitch += .05 * k2; const o = [.5, .5, .42, .2, -.1]; for (let i = 0; i < 5; i++) { np[i] += o[i] * k2; ny[i] += .13 * k2; } hp += .28 * k2; hr += .55 * ss(.8, 1.7, d); hy += .2 * k2; jaw += .32 * ss(.5, 1.6, d); glow = 1 - ss(.2, 1.8, d); tcurl += .3 * k2; tlift -= .3 * k2;
        legs.forEach((L, i) => { F[i].x += L.s * .55 * k; F[i].z += (L.front ? .45 : -.4) * k; F[i].flat = 1 - .6 * k; });
      }
      // body
      B.spin.rotation.y = spin; eu.set(pitch, yaw, roll, 'YXZ'); B.body.quaternion.setFromEuler(eu);
      if (piv) { const py = SC[1] - .3, pz = SC[2] + 2.1, c = Math.cos(pitch), s = Math.sin(pitch); B.body.position.set(SC[0] + bx, .3 + py * c - pz * s + by, -2.1 + py * s + pz * c + bz); } else B.body.position.set(SC[0] + bx, SC[1] + by, SC[2] + bz);
      // neck, head, jaw
      for (let i = 0; i < 5; i++) { const b = B['n' + i], r = b.userData.rest, k = i ? nlen : 1; b.position.set(r[0] * k, r[1] * k - (i ? 0 : nback * .06), r[2] * k - (i ? 0 : nback * .62)); b.rotation.set(np[i], ny[i], 0, 'YXZ'); }
      { const r = B.head.userData.rest; B.head.position.set(r[0] * nlen, r[1] * nlen, r[2] * nlen); B.head.rotation.set(hp, hy, hr, 'YXZ'); B.head.scale.setScalar(hsc); B.jaw.rotation.x = jaw; }
      B.spin.updateMatrix(); B.body.updateMatrix(); m4.multiplyMatrices(B.spin.matrix, B.body.matrix);
      for (let it = 0; it < 5; it++) {  // keep the chin off the floor
        inv.copy(m4); for (const n of NCH) { B[n].updateMatrix(); inv.multiply(B[n].matrix); } const lo = Math.min(v1.set(0, -.24, 1.3).applyMatrix4(inv).y, v2.set(0, -.3, .24).applyMatrix4(inv).y, v3.set(0, -.12 - Math.sin(jaw) * 1.1, .14 + Math.cos(jaw) * 1.1).applyMatrix4(inv).y), pen = .1 - lo; if (pen <= 0) break;
        for (const i of [1, 2, 3]) { np[i] -= pen * .16; B['n' + i].rotation.x = np[i]; } hp -= pen * .1; B.head.rotation.x = hp; }
      // legs: plant each ankle with two-bone IK, knees turned outward
      inv.copy(m4).invert(); qS.setFromAxisAngle(YA, spin); qB.copy(qS).multiply(B.body.quaternion);
      legs.forEach((L, i) => { const f = F[i]; v1.set(L.A.x + f.x, L.A.y + f.y, L.A.z + f.z).applyMatrix4(inv); if (f.hang > 0) v1.lerp(L.hang, f.hang); if (tuck > 0) v1.lerp(L.tuck, tuck);
        v2.subVectors(v1, L.S); const len = v2.length() || 1, d = clamp(len, Math.abs(L.l1 - L.l2) + .03, (L.l1 + L.l2) * legSc - .01), l1 = L.l1 * legSc, l2 = L.l2 * legSc; v2.multiplyScalar(1 / len); const a = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
        v3.copy(L.pole).addScaledVector(v2, -L.pole.dot(v2)).normalize(); v4.copy(v2).multiplyScalar(a).addScaledVector(v3, h); const kx = v4.x, ky = v4.y, kz = v4.z; q1.setFromUnitVectors(L.d1, v4.normalize()); v3.copy(v2).multiplyScalar(d); v3.x -= kx; v3.y -= ky; v3.z -= kz; v3.normalize(); qt.copy(q1).invert(); v3.applyQuaternion(qt); q2.setFromUnitVectors(L.d2, v3);
        L.up.quaternion.copy(q1); L.lo.quaternion.copy(q2); L.up.scale.setScalar(legSc); qt.copy(qB).multiply(q1).multiply(q2).invert(); const fl = clamp(f.flat * (1 - tuck), 0, 1); q1.copy(qt).multiply(qS); L.ft.quaternion.identity().slerp(q1, fl); const sq = clamp(f.sq, 0, 1.5); L.ft.scale.set(1 + .13 * sq, 1 - .12 * sq, 1 + .13 * sq); });
      // tail
      B.t0.scale.setScalar(1 - .42 * tuck); for (let i = 0; i < 4; i++) { const b = B['t' + i]; b.rotation.set(-tlift * .22 + .03 * Math.sin(t * .9 - i * .7) * live, (.09 + .1 * wk) * Math.sin(t * .8 - i * .75 + (wk > .01 ? S.ph * TAU : 0)) * live * (.5 + i * .3) + tcurl * (.3 + i * .16), 0, 'YXZ'); }
      // whiskers: drift in the water, trail behind the head, stream back in a roar
      B.head.updateWorldMatrix(true, false); v1.setFromMatrixPosition(B.head.matrixWorld); root.worldToLocal(v1); if (!S.has) { S.hp.copy(v1); S.has = true; } if (dt > 0) { v2.subVectors(v1, S.hp).multiplyScalar(1 / dt); if (v2.length() > 14) v2.setLength(14); S.hv.lerp(v2, 1 - Math.exp(-dt * 7)); S.hp.copy(v1); }
      const lagY = clamp(S.hv.y * .09, -.5, .5), lagZ = clamp((S.hv.z * Math.cos(spin) + S.hv.x * Math.sin(spin)) * .09, -.6, .6), limp = ss(.3, 1.6, S.dead);
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const b = B[(s > 0 ? 'wL' : 'wR') + i], fl = stream * Math.sin(at * 23 - i * 1.5 + s) * .16; b.rotation.set(.07 * Math.sin(t * 1.1 - i * .8 + s) * live + limp * .1, s * (.1 * Math.sin(t * 1.3 - i * .9 + s * .6) * live + stream * (i ? .2 : .55) + fl + lagZ * (i ? .35 : .2) + tuck * .3), -s * (lagY * (i ? .4 : .2) - stream * .08 * (i ? 1 : -1.5) + limp * .22 + tuck * .1), 'YXZ'); }
      U.dtGlow.value = glow * (1 + .06 * Math.sin(t * 2.3) * live); halo.material.uniforms.k.value = glow * (.9 + .1 * Math.sin(t * 2.3)); halo.scale.setScalar(.52 * (.85 + .15 * Math.min(glow, 2)));
    }
    const U = mat.userData.U; update(0, null);
    return { root, mats: [mat], update, bones: B, mesh, halo };
  }
  return { name: 'The Dragon Turtle', h: 4, build, _dev: { makeAtlas, makeDetail } };
})();
