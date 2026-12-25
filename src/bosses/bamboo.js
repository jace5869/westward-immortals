/* ============================================================
   THE TIGER VANGUARD — boss of Bamboo Moon.
   A 4.5 m tiger general: sculpted body (the SDF kit in sculpt.js on
   his own skeleton), lamellar armour as stepped sheets, a torn cloak,
   twin sabres, an empty pelt on the belt, and a coat of comb-cut fur
   cards so every edge reads as fur. One skinned mesh, one material.
   Authored about 1.75 units tall, then scaled to 4.5 m.
   ============================================================ */
BOSSES.bamboo = (() => {
  const HEIGHT = 4.5, JAW = .5, HS = 1.14, CACHE = {};
  const V = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const pw = (T, t) => { for (let i = 1; i < T.length; i++) if (t <= T[i][0]) { const k = (t - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return lerp(T[i - 1][1], T[i][1], smooth(k)); } return T[T.length - 1][1]; };

  /* ---------- skeleton: every bone is unrotated in the bind pose, so local offsets are world offsets ---------- */
  const SKEL = [['root', null, [0, 0, 0]], ['hips', 'root', [0, .8, 0]], ['spine', 'hips', [0, .1, 0]], ['chest', 'spine', [0, .16, .01]], ['neck', 'chest', [0, .27, .04]], ['head', 'neck', [0, .09, .07]], ['jaw', 'head', [0, .02, .02]],
    ['earR', 'head', [-.092, .172, -.012]], ['earL', 'head', [.092, .172, -.012]], ['pauldR', 'chest', [-.27, .2, 0]], ['pauldL', 'chest', [.27, .2, 0]],
    ['armUR', 'chest', [-.3, .17, 0]], ['armLR', 'armUR', [-.1, -.32, 0]], ['handR', 'armLR', [-.06, -.3, .06]], ['wpnR', 'handR', [-.01, -.07, 0]],
    ['armUL', 'chest', [.3, .17, 0]], ['armLL', 'armUL', [.1, -.32, 0]], ['handL', 'armLL', [.06, -.3, .06]], ['wpnL', 'handL', [.01, -.07, 0]],
    ['legUR', 'hips', [-.15, -.04, 0]], ['legLR', 'legUR', [-.02, -.3, .1]], ['footR', 'legLR', [0, -.27, -.15]], ['toeR', 'footR', [0, -.15, .07]],
    ['legUL', 'hips', [.15, -.04, 0]], ['legLL', 'legUL', [.02, -.3, .1]], ['footL', 'legLL', [0, -.27, -.15]], ['toeL', 'footL', [0, -.15, .07]],
    ...Array.from({ length: 7 }, (_, i) => ['tail' + i, i ? 'tail' + (i - 1) : 'hips', i ? [0, -.1, -.11] : [0, .0, -.15]]),
    ...Array.from({ length: 5 }, (_, i) => ['cl' + i, i ? 'cl' + (i - 1) : 'chest', i ? [0, -.215, -.03] : [0, .24, -.16]]),
    ...Array.from({ length: 3 }, (_, i) => ['pe' + i, i ? 'pe' + (i - 1) : 'hips', i ? [0, -.22, 0] : [.235, .06, -.02]])];
  const skeleton = () => { const Bn = {}, list = []; for (const [n, p, pos] of SKEL) { const b = new THREE.Bone(); b.name = n; b.position.set(...pos); b.userData.rest = pos; if (n === 'head') b.scale.setScalar(HS); Bn[n] = b; list.push(b); if (p) Bn[p].add(b); } return { Bn, list }; };
  const AB = {}; for (const [n, p, pos] of SKEL) AB[n] = p ? V(AB[p], pos) : pos.slice();   // where each joint is in the bind pose

  /* ---------- colours (linear) ---------- */
  const OR = H('#e27a22'), ORD = H('#a9481a'), ORL = H('#f4aa54'), WH = H('#f3e9d6'), BLK = H('#15100e'), NOSE = H('#8a3c46'), MOUTH = H('#6a1620'), IRON = H('#20242e'), BRONZE = H('#b8863a'), CORD = H('#2f9a5c'), LEATH = H('#3a2418'), IVORY = H('#ece2c4');
  const mx3 = (a, b, t) => mix(a, b, clamp(t, 0, 1));

  function make(low) {
    const { Bn, list } = skeleton(); Bn.root.updateMatrixWorld(true); const W = {}, idx = {}; list.forEach((b, i) => { W[b.name] = b.matrixWorld.clone(); idx[b.name] = i; });
    const out = new MeshOut(), AUX = [], SD = [], FUR = [], G = low ? .67 : 1;
    const fill = (from, fn) => { for (let i = from; i < out.n; i++) { const a = fn(out.P[i * 3], out.P[i * 3 + 1], out.P[i * 3 + 2], out.N[i * 3], out.N[i * 3 + 1], out.N[i * 3 + 2], i); AUX.push(a[0], a[1], a[2], a[3]); } };
    /* a sculpted layer; fur = { len(x,y,z,nx,ny,nz), flow(x,y,z), den } grows fur cards on it afterwards */
    const S = (prims, m, o, aux, fur) => { const L = sdf(prims, m, o), b = out.n, i0 = out.I.length; meshLayer(L, W, idx, out); fill(b, aux || (() => [0, 0, 0, 0])); SD.push(L); if (fur) FUR.push(Object.assign({ i0, i1: out.I.length }, fur)); return L; };
    /* a sheet; outv = which way its front should face (fixes winding), aux(u,v,x,y,z) */
    const Gd = (nu, nv, fn, m, w, outv, aux, o, fur) => {
      nu = Math.max(3, Math.round(nu * G)); const L = grid('root', nu, nv, fn, m, Object.assign({ w }, o)), b = out.n, i0 = out.I.length; meshGrid(L, W, idx, out);
      const mid = b + (nu >> 1) + (nv >> 1) * (nu + 1), ov = typeof outv === 'function' ? outv(out.P[mid * 3], out.P[mid * 3 + 1], out.P[mid * 3 + 2]) : outv;
      if (out.N[mid * 3] * ov[0] + out.N[mid * 3 + 1] * ov[1] + out.N[mid * 3 + 2] * ov[2] < 0) { for (let i = b * 3; i < out.n * 3; i++) out.N[i] = -out.N[i]; for (let i = i0; i < out.I.length; i += 3) { const t = out.I[i + 1]; out.I[i + 1] = out.I[i + 2]; out.I[i + 2] = t; } }
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = b + i + j * (nu + 1), a = aux ? aux(i / nu, j / nv, out.P[q * 3], out.P[q * 3 + 1], out.P[q * 3 + 2]) : [0, 0, 0, 0]; AUX.push(a[0], a[1], a[2], a[3]); }
      if (fur) FUR.push(Object.assign({ i0, i1: out.I.length }, fur));
    };
    SQ = low ? 2 : 1;

    /* ================= fur colours ================= */
    const DOWN = [0, -1, 0];
    const bodyCol = (x, y, z, nx, ny, nz) => { let c = mx3(OR, ORD, smooth((-nz - .1) / .7) * .9 + smooth((ny - .3) / .6) * .3); c = mx3(c, ORL, smooth((.6 - Math.abs(nz)) / .6) * .25); const w = smooth((nz - .25) / .5) * smooth((.34 - Math.abs(x)) / .1); return mx3(c, WH, w); };
    const limbCol = (inner) => (x, y, z, nx, ny, nz) => { const sg = x < 0 ? 1 : -1; let c = mx3(OR, ORD, smooth((-nz - .2) / .7) * .8); c = mx3(c, ORL, smooth((nz - .1) / .6) * .35); return mx3(c, WH, smooth((nx * sg - .45) / .45) * inner); };
    const furAux = (str) => (x, y, z, nx, ny, nz) => [1 + .9 * clamp(typeof str === 'function' ? str(x, y, z, nx, ny, nz) : str, 0, .999), 0, 0, y * 15 - Math.abs(x) * 2.5];

    /* ================= torso ================= */
    S([E('hips', [0, 0, 0], [.2, .145, .15]), E('spine', [0, .04, .02], [.21, .14, .16]), E('chest', [0, .1, .02], [.275, .2, .185]),
      ...mirror([E('chest', [-.2, .2, -.02], [.14, .1, .13])]), C('chest', [0, .16, 0], [0, .27, .04], .15, .125), C('neck', [0, 0, 0], [0, .09, .06], .125, .118)],
      M(bodyCol, .85), { k: .06, cell: .045 }, furAux((x, y, z, nx, ny, nz) => .95 - .3 * smooth((nz - .3) / .4)),
      { den: 1, flow: () => [0, -1, -.25], len: (x, y, z) => y > 1.27 ? .06 : y < .83 ? .04 : 0 });
    /* neck ruff: heavy locks spilling over the collar, white bib in front, dark mane behind */
    const ruff = []; for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + .28, sx = Math.sin(a), cz = Math.cos(a), f = cz > 0 ? 1 : .8, r = .12; ruff.push(...lock('chest', [[sx * r, .33, .03 + cz * r * .95], [sx * (r + .075), .27 - .01 * f, .03 + cz * (r + .07)], [sx * (r + .095), .15 + (i % 2) * .03, .035 + cz * (r + .085)]], .052 + (i % 3) * .006)); }
    S(ruff, M((x, y, z, nx, ny, nz) => mx3(mx3(OR, ORD, smooth((-z - .02) / .12)), WH, smooth((z - .08) / .08)), .85), { k: .03, cell: .028 }, furAux(.8), { den: 1.2, flow: (x, y, z) => nrm([x * 1.2, -1, (z - .04) * 1.2]), len: () => .055 });

    /* ================= arms ================= */
    S(mirror([E('armUR', [-.02, -.02, 0], [.1, .115, .105]), C('armUR', [0, 0, 0], [-.1, -.32, 0], .092, .076), E('armUR', [-.045, -.15, .03], [.07, .1, .07]),
      C('armLR', [0, 0, 0], [-.035, -.17, .035], .072, .084), C('armLR', [-.035, -.17, .035], [-.06, -.3, .06], .084, .06),
      ...lock('armLR', [[-.01, -.01, -.055], [-.02, .03, -.12], [-.03, .09, -.15]], .038), ...lock('armLR', [[-.03, -.1, -.06], [-.045, -.1, -.12], [-.06, -.13, -.16]], .032)]),
      M(limbCol(1), .85), { k: .04, cell: .033 }, furAux(.95),
      { den: 1, flow: (x, y, z) => nrm([x < 0 ? -.25 : .25, -1, -.35]), len: (x, y, z, nx, ny, nz) => { const lo = y < AB.armLR[1] - .04 && y > AB.handR[1] + .09; return lo ? 0 : y > AB.armUR[1] - .1 ? 0 : z < -.03 ? .055 : .038; } });
    /* paws closed on the grips */
    const handP = mirror([E('handR', [-.01, -.065, 0], [.06, .066, .062]), ...[0, 1, 2, 3].map(i => E('handR', [-.056, -.082, .05 - i * .033], [.03, .036, .021])), E('handR', [.034, -.058, .042], [.026, .03, .03]), E('handR', [-.01, -.005, 0], [.058, .04, .056])]);
    S(handP, M((x, y, z, nx, ny, nz) => mx3(mx3(OR, ORL, .4), WH, smooth((-ny - .1) / .6) * .7), .85), { k: .018, cell: .022 }, furAux(.35), { den: 1.1, flow: () => [0, -1, .2], len: () => .018, wid: .011 });
    S(mirror([0, 1, 2, 3].map(i => C('handR', [-.074, -.094, .05 - i * .033], [-.07, -.135, .056 - i * .033], .011, .002))), M(IVORY, .3), { k: .004, cell: .011, noAO: 1 });

    /* ================= legs ================= */
    S(mirror([C('legUR', [0, 0, 0], [-.02, -.3, .1], .128, .092), E('legUR', [-.01, -.1, -.03], [.11, .16, .12]), C('legLR', [0, 0, 0], [0, -.27, -.15], .082, .05), E('legLR', [0, -.09, -.075], [.062, .1, .066]),
      C('footR', [0, 0, 0], [0, -.15, .07], .05, .052), ...lock('footR', [[0, .01, -.03], [0, -.03, -.085], [0, -.1, -.1]], .034)]),
      M(limbCol(.9), .85), { k: .045, cell: .035 }, furAux(.95),
      { den: 1, flow: () => [0, -1, -.4], len: (x, y, z, nx, ny, nz) => y > .5 && (nz > -.2 || Math.abs(x) > .2) ? .012 : z < -.02 ? .055 : .04 });
    S(mirror([E('toeR', [0, .002, .04], [.074, .047, .09]), ...[0, 1, 2, 3].map(i => E('toeR', [-.05 + i * .033, -.012, .122 - Math.abs(i - 1.5) * .014], [.022, .027, .038]))]),
      M((x, y, z, nx, ny, nz) => mx3(mx3(OR, ORL, .5), WH, smooth((z - .08) / .08) * .7), .85), { k: .02, cell: .024 }, furAux(.3), { den: 1.1, flow: () => [0, -.35, 1], len: () => .02, wid: .012 });
    S(mirror([0, 1, 2, 3].map(i => C('toeR', [-.05 + i * .033, -.008, .15 - Math.abs(i - 1.5) * .014], [-.05 + i * .033, -.036, .188 - Math.abs(i - 1.5) * .014], .0105, .002))), M(IVORY, .3), { k: .004, cell: .011, noAO: 1 });
    /* green cord bound under each knee and at each wrist */
    S(mirror([T('handR', [-.004, .012, -.002], .062, .013)]), M(CORD, .9), { k: .004, cell: .019 });

    /* ================= tail ================= */
    const TD = nrm([0, -.1, -.11]);
    S([...Array.from({ length: 7 }, (_, i) => C('tail' + i, [0, 0, 0], i < 6 ? [0, -.1, -.11] : [0, -.08, -.09], .04 - i * .0018, .0382 - i * .0018)), E('tail6', [0, -.085, -.095], [.036, .04, .04])],
      M((x, y, z, nx, ny, nz) => mx3(mx3(OR, WH, smooth((nz + ny * .6 - .1) / .6) * .7), BLK, smooth((AB.tail6[1] + .02 - y) / .05)), .85), { k: .03, cell: .025, sig: .05 },
      (x, y, z) => [1 + .9 * .98, 0, 0, dt3([x, y, z], TD) * 13], { den: 1, flow: () => TD, len: (x, y) => y < AB.tail6[1] ? .05 : .03, wid: .013 });

    /* ================= head ================= */
    const HP = AB.head, JP = V(HP, [0, .02, .02], HS), EY = HP[1] + .172 * HS, eyeC = (sg) => [sg * .057, .094, .132];
    const SC0 = [-.098, .168], SCD = nrm([.118, -.14, 0]), SCP = [SCD[1], -SCD[0]], SCSP = .03;   // three parallel claw scars across the right brow and muzzle
    const headCol = (X, Y, Z, nx, ny, nz) => {
      const x = (X - HP[0]) / HS, y = (Y - HP[1]) / HS, z = (Z - HP[2]) / HS, ax = Math.abs(x);
      let c = mx3(mx3(OR, ORD, smooth((.02 - z) / .12) * .7), ORL, smooth((z - .08) / .1) * .5);
      let w = smooth((z - .17) / .035) * smooth((.074 - y) / .028);                                   // muzzle pads and lips
      w = Math.max(w, smooth((.03 - y) / .05) * smooth((z - .0) / .07) * .95);                        // jawline and lower cheeks
      w = Math.max(w, 1 - smooth((Math.hypot((ax - .062) / .034, (y - .139) / .019) - .55) / .5));    // pale spots over the eyes
      w = Math.max(w, smooth((ax - .075) / .05) * smooth((.07 - y) / .06) * smooth((z + .02) / .06) * .9);
      c = mx3(c, WH, w);
      const e = eyeC(x < 0 ? -1 : 1), ed = Math.hypot(x - e[0], (y - e[1]) * 1.15, (z - e[2]) * .5); c = mx3(c, BLK, 1 - smooth((ed - .027) / .011));
      c = mx3(c, BLK, (1 - smooth((Math.abs(y - .083 - (ax - .03) * .5) - .004) / .006)) * smooth((ax - .012) / .01) * smooth((.045 - ax) / .01) * smooth((z - .12) / .02) * .8);   // tear line to the nose
      const nd = Math.hypot(x / 1.35, (y - .06) * 1.1, (z - .268) * .8); c = mx3(c, NOSE, (1 - smooth((nd - .021) / .006)) * smooth((z - .238) / .012)); c = mx3(c, BLK, (1 - smooth((nd - .0245) / .004)) * smooth((nd - .019) / .004) * smooth((z - .235) / .012) * .8);
      c = mx3(c, BLK, (1 - smooth((ax - .003) / .004)) * smooth((.048 - y) / .008) * smooth((z - .22) / .02) * .85);   // split lip
      c = mx3(c, BLK, smooth((-.004 - y) / .008) * smooth((z - .1) / .03) * smooth((-ny - .1) / .3) * (1 - smooth((ax - .06) / .02)) * .9);   // lip edge
      if (ny < -.45 && y < .004 && z > .03 && ax < .058) c = mx3(MOUTH, BLK, smooth((.1 - z) / .08) * .7);  // palate
      return c;
    };
    const headAux = (X, Y, Z, nx, ny, nz) => {
      const x = (X - HP[0]) / HS, y = (Y - HP[1]) / HS, z = (Z - HP[2]) / HS, R = Math.hypot(x * .95, y - .088, (z - .15) * .55);
      const e0 = eyeC(x < 0 ? -1 : 1), ed = Math.hypot(x - e0[0], y - e0[1] - .012); let st = smooth((ed - .03) / .018) * (1 - smooth((z - .15) / .03) * smooth((.085 - y) / .03)) * (1 - .5 * smooth((.03 - y) / .05)) * (1 - .85 * (1 - smooth((Math.abs(x) - .022) / .02)) * smooth((.135 - y) / .02)); if (ny < -.45 && y < .004) st = 0;
      const dx = x - SC0[0], dy = y - SC0[1], al = dx * SCD[0] + dy * SCD[1], q = (dx * SCP[0] + dy * SCP[1]) / SCSP, li = clamp(Math.round(q), 0, 2), len = [.16, .185, .13][li], a0 = [.012, 0, .03][li];
      const mask = smooth((z - .075) / .03) * smooth((al - a0) / .012) * smooth((a0 + len - al) / .02) * smooth((q + .45) / .1) * smooth((2.45 - q) / .1);
      return [1 + .9 * clamp(st, 0, .999), q, mask, R * 17.5 + .35];
    };
    const headFlow = (x, y, z) => nrm([(x - HP[0]) * 1.4, (y - HP[1] - .1 * HS) * .9 - .25, z - HP[2] - .26 * HS]);
    const headLen = (X, Y, Z, nx, ny, nz) => { const x = (X - HP[0]) / HS, y = (Y - HP[1]) / HS, z = (Z - HP[2]) / HS, ax = Math.abs(x); if (ny < -.45 && y < .01 && z > 0) return 0; const face = smooth((z - .085) / .05) * (1 - smooth((ax - .085) / .03)); return lerp(.026 + .05 * smooth((ax - .08) / .05) * smooth((.1 - y) / .08), .0, face); };
    S([E('head', [0, .085, .02], [.126, .1, .125]), E('head', [0, .05, -.05], [.112, .1, .095]), E('head', [0, .102, .098], [.096, .058, .07]),
      ...mirror([E('head', [-.086, .045, .07], [.055, .056, .076]), E('head', [-.06, .119, .127], [.05, .021, .036], { rot: [0, 0, -.42], s: .018 }), E('head', [-.039, .024, .214], [.046, .037, .05], { s: .02 }),
        ...lock('head', [[-.1, .075, .02], [-.168, .045, -.01], [-.212, -.02, -.04]], .04), ...lock('head', [[-.105, .03, .045], [-.166, -.02, .02], [-.196, -.1, .0]], .044), ...lock('head', [[-.088, -.012, .06], [-.13, -.07, .045], [-.142, -.145, .03]], .04), ...lock('head', [[-.09, .11, -.03], [-.158, .1, -.075], [-.2, .055, -.11]], .036),
        E('head', eyeC(-1).map((v, i) => v + [0, -.002, .016][i]), [.0265, .0158, .026], { neg: 1, s: .006, rot: [0, 0, -.32] })]),
      C('head', [0, .078, .13], [0, .052, .236], .056, .041), E('head', [0, .06, .262], [.027, .0185, .016], { s: .012 }),
      E('head', [0, -.035, .15], [.052, .04, .1], { neg: 1, s: .012 })],
      M(headCol, .82), { k: .034, cell: low ? .0125 : .0178, sig: .03 }, headAux, { den: 2, flow: headFlow, len: headLen, wid: .0095 });
    /* ears: round, black-backed with the white spot every tiger carries; the left one is torn */
    S(mirror([E('earR', [-.012, .034, 0], [.05, .058, .021], { rot: [0, .42, 0] }), E('earR', [-.004, .036, .024], [.035, .042, .02], { rot: [0, .42, 0], neg: 1, s: .012 })]).concat([E('earL', [.052, .078, .0], [.022, .02, .04], { neg: 1, s: .006 })]),
      M((X, Y, Z, nx, ny, nz) => { const y = (Y - EY) / HS, ax = Math.abs(X - HP[0]) / HS - .092; return nz > .15 ? mx3(H('#d8b494'), OR, smooth((Math.hypot(ax - .012, y - .036) - .022) / .02)) : mx3(BLK, WH, 1 - smooth((Math.hypot(ax - .014, y - .044) - .011) / .009)); }, .85), { k: .012, cell: .0155 },
      () => [1, 9, 0, 0], { den: 1.4, flow: () => [0, 1, -.3], len: (x, y, z, nx, ny, nz) => nz > .2 ? .02 : .009, wid: .008 });
    /* lower jaw, sculpted open by JAW radians and closed again by the jaw bone */
    const jr = (p) => { const y = p[1] - .02, z = p[2] - .02, c = Math.cos(JAW), s = Math.sin(JAW); return [p[0], y * c - z * s, y * s + z * c]; }, unj = (X, Y, Z) => { const y = (Y - JP[1]) / HS, z = (Z - JP[2]) / HS, c = Math.cos(JAW), s = Math.sin(JAW); return [(X - JP[0]) / HS, y * c + z * s + .02, -y * s + z * c + .02]; };
    const J = (p) => { const q = Object.assign({}, p, { b: 'jaw' }); for (const k of ['a', 'e', 'c']) if (q[k]) q[k] = jr(q[k]); if (q.k !== 'c') q.rot = [JAW + (p.rot ? p.rot[0] : 0), p.rot ? p.rot[1] : 0, p.rot ? p.rot[2] : 0]; return q; };
    S([...mirror([C('head', [-.07, .0, .035], [-.03, -.034, .185], .027, .024)]), E('head', [0, -.042, .197], [.046, .027, .04]), E('head', [0, -.044, .11], [.058, .026, .09]), ...lock('head', [[0, -.06, .18], [0, -.105, .178], [0, -.15, .16]], .034), ...mirror(lock('head', [[-.035, -.056, .14], [-.05, -.1, .13], [-.055, -.14, .11]], .028)),
      E('head', [0, -.012, .135], [.034, .018, .075], { neg: 1, s: .01 })].map(J),
      M((X, Y, Z, nx, ny, nz) => { const [x, y, z] = unj(X, Y, Z); const inside = smooth((y + .036) / .008) * (1 - smooth((Math.abs(x) - .036) / .008)) * smooth((.215 - z) / .01); return mx3(mx3(WH, BLK, smooth((y + .034) / .01) * .9), MOUTH, inside); }, .8), { k: .02, cell: low ? .013 : .0172 },
      (X, Y, Z) => { const [x, y, z] = unj(X, Y, Z); return [1.001, 9, 0, 0]; }, { den: 1.4, flow: () => [0, -1, -.2], len: (X, Y, Z) => { const [x, y, z] = unj(X, Y, Z); return y > -.045 ? 0 : .04; }, wid: .012 });
    /* tongue, teeth */
    S([E('head', [0, -.022, .12], [.03, .012, .075]), E('head', [0, -.018, .185], [.024, .009, .028])].map(J), M(H('#c8525e'), .32), { k: .02, cell: .014 });
    const TE = M(IVORY, .28);
    S([...mirror([C('head', [-.035, .006, .228], [-.037, -.052, .218], .0118, .0024), ...[0, 1, 2].map(i => E('head', [-.007 - i * .0105, -.006, .258 - i * .005], [.0055, .0095, .0055])), ...[0, 1].map(i => E('head', [-.05, -.008, .172 - i * .034], [.007, .013, .014]))]),
      ...mirror([C('head', [-.026, -.034, .214], [-.0275, .012, .224], .0095, .002), ...[0, 1].map(i => E('head', [-.006 - i * .01, -.028, .232 - i * .004], [.0048, .008, .0048])), ...[0, 1].map(i => E('head', [-.04, -.026, .165 - i * .034], [.006, .011, .013]))]).map(J)], TE, { k: .003, cell: low ? .0065 : .0088, noAO: 1 });
    /* eyes: the shader paints iris and pupil from aux */
    S(mirror([E('head', eyeC(-1), .0205)]), M([1, 1, 1], .1), { k: .001, cell: low ? .006 : .009, noAO: 1 }, (X, Y, Z) => { const sg = X < 0 ? -1 : 1, e = eyeC(sg), g = nrm([sg * .2, -.1, 1]), ex = nrm(crs([0, 1, 0], g)), ey = crs(g, ex), l = [(X - HP[0]) / HS - e[0], (Y - HP[1]) / HS - e[1], (Z - HP[2]) / HS - e[2]]; return [6, dt3(l, ex) / .0205, dt3(l, ey) / .0205, dt3(l, g)]; });

    /* ================= belt, buckle, hilt fittings ================= */
    S([T('hips', [0, .05, 0], .228, .038, { sq: 1.26 })], M((x, y, z) => mx3(LEATH, H('#1c120c'), noise3(x * 30, y * 60, z * 30)), .6), { cell: .03 });
    S([T('hips', [0, .05, 0], .252, .016, { sq: 1.26 }), ...lock('hips', [[.04, .05, .2], [.06, -.06, .225], [.05, -.2, .21]], .02), ...lock('hips', [[-.03, .05, .2], [-.06, -.04, .228], [-.075, -.15, .215]], .018)], M(CORD, .9), { k: .006, cell: .026 });
    S([E('hips', [0, .05, .205], [.062, .058, .02]), E('hips', [0, .05, .222], [.03, .028, .014])], M((x, y, z) => mx3(BRONZE, H('#5a3a14'), smooth((Math.hypot(x, y - .85) - .034) / .01) * (1 - smooth((Math.hypot(x, y - .85) - .05) / .006))), .32, .9), { k: .004, cell: .011 });
    for (const sg of [-1, 1]) { const b = sg < 0 ? 'wpnR' : 'wpnL';
      S([C(b, [0, 0, -.11], [0, 0, .105], .0185, .0185)], M((x, y, z) => mx3(CORD, H('#14402a'), (Math.sin((z + y) * 260) * .5 + .5) * .6), .88), { cell: .017, noAO: 1 });
      S([E(b, [0, 0, .118], [.03, .062, .012]), T(b, [0, 0, -.152], .027, .0095, { rot: [0, 0, Math.PI / 2] }), E(b, [0, 0, -.118], [.024, .024, .012])], M(BRONZE, .3, .92), { k: .004, cell: .0145, noAO: 1 });
      S(lock(b, [[0, 0, -.185], [0, -.06, -.2], [0, -.15, -.19]], .02), M(H('#8a1c22'), .85), { k: .004, cell: .017, noAO: 1 }); }

    /* ================= lamellar armour: stepped rows of plates, laced in the shader ================= */
    const ARM = M(IRON, .42, .78), rowOf = (v, rows) => { const j = Math.round(v * rows * 3), r = Math.min(rows - 1, j / 3 | 0), fv = j >= rows * 3 ? 1 : [0, .55, .97][j % 3]; return [r, fv]; };
    const lam = (nu, rows, Pf, w, plates, outv, step = .017) => Gd(nu, rows * 3, (u, v) => { const [r, fv] = rowOf(v, rows), [p, o] = Pf(u, (r + fv) / rows); return V(p, o, .004 + step * fv); }, ARM, w, outv, (u, v) => { const [r, fv] = rowOf(v, rows); return [5, u * plates, r + fv, 0]; });
    const RX = [[0, .15], [.18, .265], [.4, .312], [.72, .272], [1, .242]], RZ = [[0, .145], [.18, .2], [.4, .232], [.72, .205], [1, .19]];
    lam(36, 9, (u, t) => { const a = u * TAU, y = 1.305 - .455 * t; return [[Math.sin(a) * pw(RX, t), y, .028 + Math.cos(a) * pw(RZ, t)], [Math.sin(a), 0, Math.cos(a)]]; }, (u, v) => { const c = 1 - smooth((v - .4) / .3), h = smooth((v - .8) / .2); return [['chest', c], ['spine', (1 - c) * (1 - h)], ['hips', (1 - c) * h]]; }, 26, (x, y, z) => [x, 0, z - .03], .016);
    for (const sg of [-1, 1]) {
      /* pauldron */
      lam(14, 5, (u, t) => { const a = lerp(-1.8, 1.8, u), r = .1 + .095 * t; return [[sg * (.225 + .14 * t + Math.cos(a) * r * .9), 1.36 - .27 * t - .05 * (1 - Math.cos(a)), Math.sin(a) * r * 1.2], nrm([sg * Math.cos(a), .5, Math.sin(a)])]; }, () => [[sg < 0 ? 'pauldR' : 'pauldL', 1]], 9, [sg, .6, 0], .02);
      /* bracer */
      { const a0 = V(AB[sg < 0 ? 'armLR' : 'armLL'], [sg * .008, -.035, .008]), a1 = V(AB[sg < 0 ? 'armLR' : 'armLL'], [sg * .054, -.265, .054]), ax = nrm(V(a1, a0, -1)), ex = nrm(crs(ax, [0, 0, 1])), ez = crs(ex, ax);
        lam(12, 4, (u, t) => { const a = u * TAU, r = pw([[0, .088], [.5, .098], [1, .078]], t), o = V([ex[0] * Math.cos(a), ex[1] * Math.cos(a), ex[2] * Math.cos(a)], ez, Math.sin(a)); return [V(V(a0, V(a1, a0, -1), t), o, r), o]; }, () => [[sg < 0 ? 'armLR' : 'armLL', 1]], 10, [sg, 0, 0], .011); }
      /* tassets: front, side and back panels */
      for (const [a0, a1, len, bk] of [[.1, .82, .27, 0], [.98, 2.05, .3, 0], [2.2, 3.06, .27, 1]]) lam(6, 5, (u, t) => { const a = sg * lerp(a0, a1, u), fl = 1 + .26 * t; return [[Math.sin(a) * .25 * fl, .835 - len * t, .01 + Math.cos(a) * .2 * fl + (bk ? -.03 * t : .02 * t)], [Math.sin(a), .12, Math.cos(a)]]; }, (u, v) => bk ? [['hips', 1]] : [['hips', 1 - .55 * v], [sg < 0 ? 'legUR' : 'legUL', .55 * v]], 5, [sg * Math.sin((a0 + a1) / 2), 0, Math.cos((a0 + a1) / 2)], .013);
    }

    /* ================= sabres ================= */
    const BL = M(H('#c4cedc'), .24, .9);
    for (const sg of [-1, 1]) { const b = sg < 0 ? 'wpnR' : 'wpnL', O = AB[b];
      Gd(6, 18, (u, v) => { const z = .128 + .95 * v, ys = .034 + .11 * v * v, wd = lerp(.088, .135, smooth(v / .7)), ye = v < .74 ? ys - wd : lerp(ys - .135, ys + .004, Math.pow((v - .74) / .26, 1.7)), th = .0115 * (1 - .6 * v), k = Math.round(u * 6) % 6, q = [[th, ys], [th * .85, lerp(ys, ye, .55)], [0, ye], [0, ye], [-th * .85, lerp(ys, ye, .55)], [-th, ys]][k]; return [O[0] + q[0], O[1] + q[1], O[2] + z]; },
        BL, () => [[b, 1]], [1, 0, 0], (u, v) => { const k = Math.round(u * 6) % 6; return [3, [0, .55, 1, 1, .55, 0][k], v, 0]; }, { wrap: 1 }); }

    /* ================= torn cloak ================= */
    const hem = (s) => 1.0 + .09 * Math.sin(s * 5.3 + 1) - .2 * Math.pow(Math.max(0, Math.sin(s * 9 + 2.2)), 5) - .1 * Math.pow(Math.max(0, Math.sin(s * 17 + .5)), 8);
    Gd(26, 20, (u, v) => { const s = u * 2 - 1, L = hem(s) * v; return [s * (.3 + .16 * v) + .02 * Math.sin(v * 7 + s * 3) * v, 1.315 - .03 * s * s - L, -.165 - .06 * (1 - s * s) * (1 - .4 * v) - .3 * Math.pow(v, .75) * (.55 + .45 * (1 - s * s)) + .11 * s * s * (1 - v) + (.03 * Math.sin(s * 8.5 + 1) + .016 * Math.sin(s * 19)) * v]; },
      M((u, v) => mx3(H('#1d4a44'), H('#0f2a2c'), .3 + .5 * noise3(u * 9, v * 5, 2)), .92), (u, v) => { const k = v * 5 - .5, i = clamp(Math.floor(k), 0, 4), f = clamp(k - i, 0, 1), j = Math.min(4, i + 1); return k < 0 ? [['chest', -k * 2], ['cl0', 1 + k * 2]] : [['cl' + i, 1 - f], ['cl' + j, f]]; }, [0, 0, -1], (u, v) => [4, u, v, 0]);

    /* ================= the empty pelt on his belt ================= */
    { const A0 = [.234, .875, .117], o = nrm([.867, 0, .497]), wv = nrm([.497, 0, -.867]), PWd = (d) => { const k = d / .22 - .3, i = clamp(Math.floor(k), 0, 2), f = clamp(k - i, 0, 1), j = Math.min(2, i + 1); return k < 0 ? [['hips', 1]] : [['pe' + i, 1 - f], ['pe' + j, f]]; };
      const pcol = (edge) => (u, v) => mx3(mx3(H('#c08a52'), H('#8f5a34'), (1 - Math.abs(u * 2 - 1)) * .6), H('#e6dcc6'), smooth((Math.abs(u * 2 - 1) - .55) / .4) * edge), pf = { den: 1.3, flow: () => DOWN, len: () => .022, wid: .012 }, pa = (k) => (u, v) => [7 + .9 * .95, 0, 0, v * k];
      const pt = (s, d, off) => { off += .03 + .12 * smooth(d / .3); return [A0[0] + wv[0] * s + o[0] * off, A0[1] - d, A0[2] + wv[2] * s + o[2] * off]; }, hw = (v) => pw([[0, .05], [.15, .1], [.32, .078], [.7, .082], [.86, .1], [1, .034]], v), LEN = .45;
      Gd(10, 16, (u, v) => { const s = (u * 2 - 1) * hw(v); return pt(s, v * LEN, .012 + .03 * Math.sin(v * 3.1) + .012 * Math.cos(u * 6.3)); }, M(pcol(1), .88), (u, v) => PWd(v * LEN), o, pa(8), {}, pf);
      /* the flattened head folded over the belt, eye holes empty */
      Gd(12, 12, (u, v) => { const a = Math.abs(u * 2 - 1), s = (u * 2 - 1) * pw([[0, .05], [.12, .088], [.3, .084], [.6, .07], [.82, .05], [1, .03]], v), ear = .04 * smooth((a - .5) / .3) * smooth((.3 - v) / .2); return pt(s, -.03 + v * .19 - ear, .034 + .022 * Math.sin(v * 3) - .02 * smooth((v - .7) / .3)); },
        M((u, v) => { const a = Math.abs(u * 2 - 1), ex = Math.hypot((a - .45) / .24, (v - .5) / .12); return mx3(mx3(mx3(pcol(.6)(u, v), WH, Math.max(smooth((v - .66) / .12), (1 - smooth((Math.hypot((a - .45) / .3, (v - .34) / .04) - .6) / .4)) * .4)), BLK, Math.max(1 - smooth((ex - .65) / .3), 1 - smooth((Math.hypot((u - .5) / .12, (v - .95) / .05) - .7) / .3))), BLK, (1 - smooth((a - .78) / .1)) * 0); }, .88), (u, v) => PWd(v * .1), o, (u, v) => [7 + .9 * .9 * smooth((.6 - v) / .1) * (1 - smooth((.25 - Math.hypot((Math.abs(u * 2 - 1) - .45) / 1.4, v - .45)) / .1)), 0, 0, Math.hypot(u * 2 - 1, (v - .55) * 2.2) * 4.2], {}, pf);
      /* limp legs and tail */
      for (const [sv, sd, len, wd] of [[.15, -1, .2, .03], [.15, 1, .2, .03], [.86, -1, .21, .032], [.86, 1, .21, .032], [1, 0, .27, .016]]) { const s0 = sd * hw(sv) * .8, dir = nrm([sd * .8, 1, 0]);
        Gd(3, 7, (u, v) => { const w = wd * (sd ? pw([[0, 1.2], [.7, .8], [.9, 1.25], [1, .7]], v) : 1 - .5 * v); return pt(s0 + dir[0] * v * len + (u * 2 - 1) * w * dir[1], sv * LEN + dir[1] * v * len - (u * 2 - 1) * w * dir[0] * .6 - .02, .02 + .03 * Math.sin(v * 3)); }, M((u, v) => mx3(pcol(.5)(u, v), sd ? WH : BLK, smooth((v - .78) / .15) * .8), .88), (u, v) => PWd(sv * LEN + dir[1] * v * len), o, pa(6), {}, pf); }
      /* the cord that ties it on */
      S([T('hips', [.234, .07, .117], .034, .01, { rot: [.5, 0, .9] })], M(CORD, .9), { cell: .015, noAO: 1 }); }

    /* ---------- creases: darken where other sculpted surfaces crowd in ---------- */
    const F = SD.filter(L => L.f && !L.noAO), nS = out.n; for (let i = 0; i < nS; i++) { const x = out.P[i * 3], y = out.P[i * 3 + 1], z = out.P[i * 3 + 2], a = out.N[i * 3], b = out.N[i * 3 + 1], c = out.N[i * 3 + 2]; let o = 0; for (const [h, w] of [[.035, 9], [.1, 3.6]]) { let d = h; const X = x + a * h, Y = y + b * h, Z = z + c * h; for (const L of F) { const q = L.box; if (X < q[0] - d || Y < q[1] - d || Z < q[2] - d || X > q[3] + d || Y > q[4] + d || Z > q[5] + d) continue; const e = L.f(X, Y, Z); if (e < d) d = e; } o += Math.max(0, h - Math.max(d, 0)) * w; } const s = clamp(o, 0, 1) * .72, mxc = Math.max(out.C[i * 3], out.C[i * 3 + 1], out.C[i * 3 + 2], .001); for (let k = 0; k < 3; k++) { const v = out.C[i * 3 + k]; out.C[i * 3 + k] = lerp(v, v * (.16 + .3 * v / mxc), s); } }

    /* ---------- fur cards: thousands of comb-cut blades lying along the coat, lifted at the tips ---------- */
    const triS = out.I.length / 3;
    const DEN = low ? 760 : 2600, WM = low ? 1.6 : 1, P = out.P, N = out.N, Cc = out.C, I = out.I;
    for (const Fl of FUR) for (let t = Fl.i0; t < Fl.i1; t += 3) {
      const a = I[t], b = I[t + 1], c = I[t + 2], e1 = [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]], e2 = [P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]], cr = crs(e1, e2), area = Math.hypot(...cr) / 2, cnt = Math.floor(area * DEN * Fl.den + hash3(t * .37, 1.7, 4.1));
      for (let k = 0; k < cnt; k++) {
        let r1 = hash3(t * .11, k + .5, 2.3), r2 = hash3(t * .13, k + 1.5, 7.7); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; } const w0 = 1 - r1 - r2, bl = (A, s, o) => A[a * s + o] * w0 + A[b * s + o] * r1 + A[c * s + o] * r2;
        const p = [bl(P, 3, 0), bl(P, 3, 1), bl(P, 3, 2)], n = nrm([bl(N, 3, 0), bl(N, 3, 1), bl(N, 3, 2)]), L = Fl.len(p[0], p[1], p[2], n[0], n[1], n[2]) * (.7 + .6 * hash3(t * .17, k, 9.1)); if (!(L > .006)) continue;
        const f = nrm(Fl.flow(p[0], p[1], p[2])), fn = dt3(f, n); let tg = V(f, n, -fn); const tl = Math.hypot(...tg); tg = tl < .15 ? nrm(crs(n, [n[2], n[0], n[1]])) : [tg[0] / tl, tg[1] / tl, tg[2] / tl];
        const lift = .2 + .24 * hash3(t * .19, k, 3.3) + (fn > 0 ? fn * .7 : 0), dir = nrm(V(V([0, 0, 0], tg, Math.cos(lift)), n, Math.sin(lift))), sd = crs(n, tg), wd = (Fl.wid || .02) * WM * (.8 + .4 * hash3(t * .23, k, 5.9)), v0 = out.n, dom = w0 >= r1 && w0 >= r2 ? a : r1 >= r2 ? b : c, jit = .86 + .28 * hash3(t * .29, k, 1.1);
        const st = Math.max(AUX[a * 4] % 1, AUX[b * 4] % 1, AUX[c * 4] % 1) / .9, sw = bl(AUX, 4, 3), kind = AUX[a * 4] >= 7 ? 2 : 2;
        const rid = hash3(t * .31, k, 6.7);
        for (const [u, vv] of [[-1, 0], [1, 0], [0, 1]]) { const q = V(V(V(p, sd, u * wd), dir, vv * L), n, vv ? 0 : -.006), nn2 = vv ? nrm(V(n, dir, .35)) : n; out.P.push(q[0], q[1], q[2]); out.N.push(nn2[0], nn2[1], nn2[2]); out.C.push(bl(Cc, 3, 0) * jit, bl(Cc, 3, 1) * jit, bl(Cc, 3, 2) * jit); out.M.push(0, .85, rid); AUX.push(kind + .9 * clamp(st, 0, .999), u, vv, sw); for (let s = 0; s < 4; s++) { out.SI.push(out.SI[dom * 4 + s]); out.SW.push(out.SW[dom * 4 + s]); } }
        out.I.push(v0, v0 + 1, v0 + 2);
      }
    }
    /* whiskers */
    for (const sg of [-1, 1]) for (let j = 0; j < 7; j++) { const p0 = V(HP, [sg * (.05 + .006 * (j % 4)), .022 + .009 * (j % 3), .236 - .009 * j], HS), d = nrm([sg, -.1 + .13 * (j % 3), .28 - .05 * j]), L = .13 + .02 * (j % 2), up = [0, 1, 0], v0 = out.n, hi = idx.head;
      for (let s = 0; s <= 3; s++) { const k = s / 3, c = V(V(p0, d, L * k), up, -.03 * k * k), w = .0034 * (1 - k * .85); for (const e of [-1, 1]) { out.P.push(c[0], c[1] + e * w, c[2]); out.N.push(d[0] * .3, .2, .9); out.C.push(.95, .93, .86); out.M.push(0, .5, .12); AUX.push(0, 0, 0, 0); out.SI.push(hi, 0, 0, 0); out.SW.push(1, 0, 0, 0); } if (s) out.I.push(v0 + s * 2 - 2, v0 + s * 2 - 1, v0 + s * 2, v0 + s * 2 - 1, v0 + s * 2 + 1, v0 + s * 2); } }
    SQ = 1;

    /* ---------- stand on the ground, 4.5 m to the ear tips ---------- */
    let lo = 1e9, hi = -1e9; for (let i = 0; i < nS; i++) { const y = out.P[i * 3 + 1]; if (y < lo) lo = y; if (y > hi) hi = y; }
    const g = new THREE.BufferGeometry(), At = (n, a, s, Ty = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new Ty(a), s)); At('position', out.P, 3); At('normal', out.N, 3); At('color', out.C, 3); At('mre', out.M, 3); At('aux', AUX, 4); At('skinIndex', out.SI, 4, Uint16Array); At('skinWeight', out.SW, 4);
    g.setIndex(new THREE.BufferAttribute(out.n > 65535 ? new Uint32Array(out.I) : new Uint16Array(out.I), 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 2;
    return { geo: g, lo, hi, scale: HEIGHT / (hi - lo), stats: { solid: triS, fur: out.I.length / 3 - triS, verts: out.n } };
  }

  /* ---------- one material for all of him: fur, plates, cloth, steel and eyes chosen per vertex ---------- */
  function material(low) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.envMapIntensity = .9;
    const U = m.userData.U = { uRim: { value: new THREE.Color('#a9c6ff') }, uRimS: { value: 1 }, uFlash: { value: 0 }, uTint: { value: new THREE.Color('#ffd76a') }, uTintA: { value: 0 }, uFade: { value: 1 }, uDis: { value: 0 }, uBristle: { value: 0 }, uTime: { value: 0 }, uEye: { value: 1 } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mre; attribute vec4 aux; varying vec3 vMre,vBind; varying vec4 vAux; uniform float uBristle,uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMre=mre; vBind=position; vAux=aux;
        if(aux.x>=2.&&aux.x<3.){ float w=aux.z*aux.z; transformed+=objectNormal*(w*uBristle*.045)+vec3(sin(uTime*1.7+position.y*9.+position.x*7.),0.,cos(uTime*1.3+position.z*8.))*(w*.0035)+vec3(sin(uTime*47.+position.y*40.),0.,cos(uTime*43.+position.x*40.))*(w*.004*uBristle); }
        if(aux.x>=4.&&aux.x<5.){ transformed.z+=sin(uTime*2.1+position.x*7.+position.y*3.)*.012*aux.z*aux.z; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vMre,vBind; varying vec4 vAux; uniform vec3 uRim,uTint; uniform float uRimS,uFlash,uTintA,uFade,uDis,uEye;
        float gR,gM,gE,gH,gFur; vec3 gEm;
        float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
        vec3 bumpN(vec3 N,float h){ vec3 d1=dFdx(-vViewPosition),d2=dFdy(-vViewPosition); float h1=dFdx(h),h2=dFdy(h); vec3 r1=cross(d2,N),r2=cross(N,d1); float det=dot(d1,r1); vec3 g=sign(det)*(h1*r1+h2*r2); return normalize(abs(det)*N-g); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float kd=floor(vAux.x+.0005),ks=fract(vAux.x+.0005)/.9; gR=vMre.y; gM=vMre.x; gE=vMre.z; gH=0.; gFur=0.; gEm=vec3(0.); vec3 c=diffuseColor.rgb;
        if(uDis>0.&&nn(vBind*9.)*.75+nn(vBind*30.)*.25<uDis) discard;
        if(kd==1.||kd==2.||kd==7.){
          float n1=nn(vBind*8.5),n2=nn(vBind*23.+3.1),w=vAux.w+(n1-.5)*1.55,band=abs(fract(w)-.5)*2.,wid=.3+(n2-.5)*.66;
          float st=(1.-smoothstep(wid-.07,wid+.07,band))*ks, fz=${low ? 'hh(floor(vBind*vec3(150.,40.,150.)))' : 'nn(vBind*vec3(150.,40.,150.))*.6+nn(vBind*vec3(330.,90.,330.))*.4'};
          c=mix(c*(.74+.5*fz),vec3(.03,.023,.022)*(.6+.8*fz),st); gH=fz*.0035; gFur=1.; gR=mix(.86,.58,st);
          if(kd==2.){ float v=vAux.z,uu=vAux.y/max(1.-v,.03),sid=floor(uu*1.5+1.5),k=abs(fract(uu*1.5+.5)-.5)*2.,sl=.55+.45*hh(vec3(sid,floor(vMre.z*97.),1.)),q=v/sl; if(q>1.||k>1.-q*q*q*.9-.04) discard; c*=mix(.74,1.04,v)*(.9+.2*hh(vec3(sid,floor(vMre.z*53.),2.))); gH=0.; gE=0.; }
          if(kd==1.&&vAux.z>.01){ float d=abs(vAux.y-floor(vAux.y+.5))*.03, sc=(1.-smoothstep(.0028,.0058,d+(1.-vAux.z)*.006))*step(vAux.y,2.5)*step(-.5,vAux.y); c=mix(c,vec3(.56,.3,.29)*(.8+.4*fz),sc); gH=mix(gH,-.004*(1.-d/.006),sc); gR=mix(gR,.42,sc); gFur*=1.-sc; }
          if(kd==7.&&!gl_FrontFacing){ c=vec3(.5,.37,.27)*(.75+.4*fz); gFur=0.; gR=.7; }
        } else if(kd==5.){
          float row=floor(vAux.z+.001),fv=vAux.z-row,uu=vAux.y+.5*mod(row,2.),fu=fract(uu),pid=floor(uu)+row*17.;
          float gap=smoothstep(.0,.07,fu)*smoothstep(1.,.93,fu), wear=nn(vBind*46.)*.6+hh(vec3(pid,1.,2.))*.4;
          vec3 iron=mix(vec3(.02,.024,.034),vec3(.055,.065,.085),wear); iron=mix(iron,vec3(.34,.37,.42),smoothstep(.84,1.,fv+wear*.12)*.65+smoothstep(.8,1.,wear)*.25); iron*=.35+.65*gap;
          float lx=min(abs(fu-.3),abs(fu-.7)), lace=max((1.-smoothstep(.055,.085,lx))*step(.07,fv)*smoothstep(.36,.32,fv), smoothstep(.075,.05,fv)), tw=.75+.25*sin((fv*60.+fu*40.));
          c=mix(iron,vec3(.035,.3,.13)*tw*1.25,lace); gM=mix(.82,0.,lace); gR=mix(.3+.3*wear,.9,lace); gH=gap*(.004+.004*sin(fu*3.1416))+lace*.0035-fv*.002;
        } else if(kd==3.){
          float e=vAux.y, br=nn(vec3(vBind.x*30.,vBind.y*420.,vBind.z*14.)), ham=smoothstep(.0,.05,e-.62-.07*nn(vec3(vAux.z*26.,1.,2.)));
          c=mix(vec3(.3,.33,.39),vec3(.78,.82,.88),ham)*(.8+.3*br); c=mix(c,vec3(1.),smoothstep(.93,1.,e)); gR=mix(.4,.2,ham)+br*.08; gM=.82; gH=-smoothstep(.12,.0,abs(e-.3))*.002;
        } else if(kd==4.){
          float u=vAux.y,v=vAux.z, tn=nn(vec3(u*7.,v*3.,1.7)), fr=nn(vec3(u*60.,v*4.,3.));
          if(v>.42&&tn>1.34-v*.86) discard; if(v>.965-.05*fr) discard; float sx=u*5.3+.25*sin(u*31.), sl=abs(fract(sx)-.5), s0=.5+.35*hh(vec3(floor(sx),1.,1.)); if(v>s0&&sl<.006+.07*(v-s0)) discard;
          float bd=smoothstep(.014,.008,abs(v-.8))+smoothstep(.006,.003,abs(v-.765))+smoothstep(.006,.003,abs(v-.835)); c=mix(c,vec3(.04,.26,.12),bd*(.35+.5*fr)); c=mix(c,vec3(.12,.13,.13),smoothstep(.55,1.,v)*.35);
          float wv=sin(vBind.x*900.)*sin(vBind.y*900.)*.5+.5; c*=.78+.3*wv; c=mix(c,c*vec3(1.5,1.5,1.3)+.02,smoothstep(.7,1.,v)*fr*.5);
          if(!gl_FrontFacing) c=vec3(.2,.035,.03)*(.7+.4*wv); gH=wv*.0012; gR=.93;
        } else if(kd==6.){
          float r=length(vAux.yz), a=atan(vAux.z,vAux.y), ir=smoothstep(.72,.66,r), pu=smoothstep(.36,.31,length(vAux.yz*vec2(1.08,.96))), lid=smoothstep(.1,.55,vAux.z);
          vec3 iris=mix(vec3(1.,.66,.14),vec3(.78,.24,.02),smoothstep(.3,.66,r))*(.7+.5*nn(vec3(a*9.,r*8.,1.))); iris=mix(iris,vec3(.1,.03,.0),smoothstep(.56,.7,r));
          c=mix(vec3(.3,.22,.14),iris,ir); c=mix(c,vec3(.005),pu)*(1.-.75*lid); gEm=iris*ir*(1.-pu)*(1.-.8*lid)*.85*uEye+vec3(1.,.95,.85)*smoothstep(.11,.07,length(vAux.yz-vec2(-.26,.2)))*.9; gR=.1; gM=0.;
        } else if(gM>.5){ float br=nn(vBind*60.); c*=.82+.36*br; gR=clamp(gR+(br-.5)*.25,.1,1.); }
        diffuseColor.rgb=mix(c,uTint,uTintA); diffuseColor.a*=uFade;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.08,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gH!=0.) normal=bumpN(normal,gH);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*gE+gEm;')
        .replace('#include <opaque_fragment>', `float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),fr=pow(1.-nv,3.);
        outgoingLight+=uRim*(diffuseColor.rgb*1.6+.12)*fr*uRimS*mix(.55,1.35,gFur)*(.3+.7*clamp(normal.y*.6+.55,0.,1.))*(1.-gM*.6);
        outgoingLight+=diffuseColor.rgb*(1.-gM)*vec3(1.,.8,.6)*(.05+.17*nv);
        outgoingLight=mix(outgoingLight,vec3(1.,.93,.8)*1.6,uFlash);
        if(uDis>0.) outgoingLight+=uTint*smoothstep(.1,0.,nn(vBind*9.)*.75+nn(vBind*30.)*.25-uDis)*2.;
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'tigerVanguard' + (low ? 'l' : ''); return m;
  }

  /* ================= motion ================= */
  /* poses list only what differs from the idle; values are bone rotations [x, y, z] and $ channels */
  const Z3 = [0, 0, 0];
  const KEYS = {
    atk: [[.42, { hips: [-.04, -.2, 0], spine: [-.06, -.3, 0], chest: [-.12, -.5, -.05], neck: [.05, .4, 0], head: [.2, .35, 0], armUR: [-2.75, 0, -.55], armLR: [-1.15, 0, 0], handR: [.35, 0, 0], armUL: [-.85, 0, .25], armLL: [-.95, 0, 0], handL: [.7, .5, 0], $crouch: .2, $jaw: .25, $ear: .6 }, 'io'],
      [.57, { hips: [.22, .28, 0], spine: [.2, .36, 0], chest: [.3, .55, .1], neck: [-.1, -.45, 0], head: [.05, -.4, 0], armUR: [-1.0, 0, .95], armLR: [-.3, 0, 0], handR: [1.3, .2, 0], armUL: [.4, 0, .4], armLL: [-.45, 0, 0], handL: [1.0, .7, 0], $crouch: .55, $jaw: .7, $ear: 1 }, 'in'],
      [.72, { hips: [.26, .32, 0], spine: [.22, .4, 0], chest: [.32, .6, .1], neck: [-.1, -.45, 0], head: [.05, -.4, 0], armUR: [-.8, 0, 1.05], armLR: [-.25, 0, 0], handR: [1.4, .25, 0], armUL: [.45, 0, .42], armLL: [-.4, 0, 0], handL: [1.05, .7, 0], $crouch: .6, $jaw: .5, $ear: 1 }, 'out']],
    slam: [[.2, { hips: [.1, 0, 0], chest: [.12, 0, 0], armUR: [-.9, 0, -.3], armLR: [-1.3, 0, 0], armUL: [-.9, 0, .3], armLL: [-1.3, 0, 0], $crouch: .35 }, 'io'],
      [.45, { hips: [-.16, 0, 0], spine: [-.16, 0, 0], chest: [-.26, 0, 0], neck: [.1, 0, 0], head: [.3, 0, 0], armUR: [-3.0, 0, -.35], armLR: [-.75, 0, 0], handR: [-.25, .25, 0], armUL: [-3.0, 0, .35], armLL: [-.75, 0, 0], handL: [-.25, -.25, 0], $crouch: -.1, $jaw: .35, $ear: .7, $tail: .6 }, 'io'],
      [.56, { hips: [.5, 0, 0], spine: [.32, 0, 0], chest: [.32, 0, 0], neck: [-.3, 0, 0], head: [-.25, 0, 0], armUR: [-.85, 0, -.12], armLR: [-.3, 0, 0], handR: [1.05, .1, 0], armUL: [-.85, 0, .12], armLL: [-.3, 0, 0], handL: [1.05, -.1, 0], $crouch: 1, $jaw: .8, $ear: 1 }, 'in'],
      [.8, { hips: [.54, 0, 0], spine: [.34, 0, 0], chest: [.34, 0, 0], neck: [-.3, 0, 0], head: [-.3, 0, 0], armUR: [-.8, 0, -.12], armLR: [-.3, 0, 0], handR: [1.1, .1, 0], armUL: [-.8, 0, .12], armLL: [-.3, 0, 0], handL: [1.1, -.1, 0], $crouch: 1.05, $jaw: .5, $ear: 1 }, 'out']],
    special: [[.22, { hips: [1.05, 0, 0], spine: [.12, 0, 0], chest: [.05, 0, 0], neck: [-.45, 0, 0], head: [-.5, 0, 0], armUR: [-1.25, 0, -.12], armLR: [-.3, 0, 0], handR: [.3, -1.25, 0], armUL: [-1.25, 0, .12], armLL: [-.3, 0, 0], handL: [.3, 1.25, 0], $crouch: .75, $hands: 1, $legs: -1.05, $ear: .8, $tail: .5 }, 'io'],
      [.44, { hips: [.95, 0, 0], spine: [.16, 0, 0], chest: [.1, 0, 0], neck: [-.4, 0, 0], head: [-.42, 0, 0], armUR: [-1.0, 0, -.2], armLR: [-.75, 0, 0], handR: [.45, -1.3, 0], armUL: [-1.0, 0, .2], armLL: [-.75, 0, 0], handL: [.45, 1.3, 0], $crouch: 1.25, $hands: 1, $legs: -.95, $z: -.16, $jaw: .2, $ear: 1, $tail: 1, $bristle: .5 }, 'io'],
      [.56, { hips: [.75, 0, 0], spine: [-.05, 0, 0], chest: [-.1, 0, 0], neck: [-.3, 0, 0], head: [-.35, 0, 0], armUR: [-2.45, 0, -.3], armLR: [-.25, 0, 0], handR: [1.0, -.45, 0], armUL: [-2.45, 0, .3], armLL: [-.25, 0, 0], handL: [1.0, .45, 0], legUR: [.75, 0, 0], legLR: [-.35, 0, 0], footR: [.5, 0, 0], toeR: [.7, 0, 0], legUL: [.6, 0, 0], legLL: [-.3, 0, 0], footL: [.45, 0, 0], toeL: [.7, 0, 0], $lock: 0, $y: .5, $z: .14, $jaw: 1, $ear: 1, $tail: .2, $bristle: .8 }, 'in'],
      [.68, { hips: [.95, 0, 0], spine: [.1, 0, 0], chest: [.1, 0, 0], neck: [-.4, 0, 0], head: [-.4, 0, 0], armUR: [-1.9, 0, -.25], armLR: [-.35, 0, 0], handR: [.9, -.5, 0], armUL: [-1.9, 0, .25], armLL: [-.35, 0, 0], handL: [.9, .5, 0], legUR: [-.2, 0, 0], legLR: [.3, 0, 0], legUL: [-.35, 0, 0], legLL: [.3, 0, 0], $lock: 0, $y: .34, $z: .2, $jaw: 1, $ear: 1, $tail: .2, $bristle: .8 }, 'io'],
      [.76, { hips: [1.12, 0, 0], spine: [.2, 0, 0], chest: [.12, 0, 0], neck: [-.5, 0, 0], head: [-.5, 0, 0], armUR: [-1.05, 0, -.3], armLR: [-.85, 0, 0], handR: [.45, -1.2, 0], armUL: [-1.05, 0, .3], armLL: [-.85, 0, 0], handL: [.45, 1.2, 0], $crouch: 1.2, $hands: 1, $legs: -1.0, $z: .1, $jaw: .6, $ear: 1, $tail: .7 }, 'in'],
      [.88, { hips: [.8, 0, 0], spine: [.15, 0, 0], neck: [-.35, 0, 0], head: [-.3, 0, 0], armUR: [-1.0, 0, -.2], armLR: [-.5, 0, 0], handR: [.6, -.9, 0], armUL: [-1.0, 0, .2], armLL: [-.5, 0, 0], handL: [.6, .9, 0], $crouch: .9, $legs: -.75, $jaw: .3, $ear: .5 }, 'io']],
    roar: [[.28, { hips: [.2, 0, 0], spine: [.18, 0, 0], chest: [.25, 0, 0], neck: [.15, 0, 0], head: [.4, 0, 0], armUR: [-.3, 0, .1], armLR: [-1.5, 0, 0], handR: [.5, .2, 0], armUL: [-.3, 0, -.1], armLL: [-1.5, 0, 0], handL: [.5, -.2, 0], $crouch: .5, $ear: .5 }, 'io'],
      [.42, { hips: [-.1, 0, 0], spine: [-.14, 0, 0], chest: [-.24, 0, 0], neck: [.18, 0, 0], head: [.12, 0, 0], armUR: [.15, 0, -1.25], armLR: [-.55, 0, 0], handR: [.75, -.75, 0], armUL: [.15, 0, 1.25], armLL: [-.55, 0, 0], handL: [.75, .75, 0], $crouch: .12, $jaw: 1.6, $ear: 1, $bristle: 1, $tail: 1, $shake: 1 }, 'in'],
      [.84, { hips: [-.06, 0, 0], spine: [-.12, 0, 0], chest: [-.2, 0, 0], neck: [.18, 0, 0], head: [.14, 0, 0], armUR: [.2, 0, -1.3], armLR: [-.5, 0, 0], handR: [.8, -.8, 0], armUL: [.2, 0, 1.3], armLL: [-.5, 0, 0], handL: [.8, .8, 0], $crouch: .18, $jaw: 1.5, $ear: 1, $bristle: 1, $tail: 1, $shake: 1 }, 'io']],
    dead: [[.3, { hips: [.3, .15, 0], spine: [.25, 0, 0], chest: [.3, 0, .1], neck: [.3, 0, 0], head: [.5, .3, 0], armUR: [-.2, 0, -.1], armLR: [-.2, 0, 0], handR: [.9, 0, 0], armUL: [-.1, 0, .2], armLL: [-.15, 0, 0], handL: [.9, 0, 0], $crouch: .9, $jaw: .5, $ear: 1 }, 'io'],
      [.62, { hips: [.75, .2, 0], spine: [.3, 0, 0], chest: [.3, 0, .15], neck: [.2, 0, 0], head: [.4, .4, 0], armUR: [-.9, 0, -.2], armLR: [-.3, 0, 0], handR: [.6, -.6, 0], armUL: [-.7, 0, .3], armLL: [-.3, 0, 0], handL: [.6, .6, 0], $crouch: 1.3, $legs: -.6, $jaw: .4, $ear: 1 }, 'in'],
      [1, { hips: [1.5, .25, .12], spine: [.06, 0, 0], chest: [.02, .1, .1], neck: [-.2, 0, 0], head: [-.15, .75, .2], armUR: [-2.3, 0, -.6], armLR: [-.5, 0, 0], handR: [1.45, -.3, 0], armUL: [-1.3, 0, .9], armLL: [-.7, 0, 0], handL: [1.45, .3, 0], legUR: [-.1, 0, -.12], legLR: [-.2, 0, 0], footR: [.3, 0, 0], toeR: [.6, 0, 0], legUL: [-.35, 0, .2], legLL: [.2, 0, 0], footL: [.2, 0, 0], toeL: [.6, 0, 0], $lock: 0, $y: -.585, $jaw: .3, $ear: .3, $still: 1 }, 'in']],
  };

  function build(low) {
    const key = low ? 'l' : 'h', S = CACHE[key] || (CACHE[key] = make(!!low)), mat = material(!!low), { Bn, list } = skeleton();
    const mesh = new THREE.SkinnedMesh(S.geo, mat); mesh.add(Bn.root); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
    D.stats = S.stats; const root = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(S.scale); inner.position.y = -S.lo * S.scale; inner.add(mesh); root.add(inner);
    const U = mat.userData.U, st = { t: 0, ph: 0, w: 0, dead: 0, cur: null, yaw: 0, yawV: 0, lastAct: null }, v3 = new THREE.Vector3(), inv = new THREE.Matrix4(), REST = AB.hips[1];
    const localY = (b) => { v3.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv); return v3; };
    const sample = (K, p, I) => { let A = I, tA = 0, B = I, tB = 1, e = 'io'; for (const k of K) { if (p < k[0]) { B = k[1]; tB = k[0]; e = k[2]; break; } A = k[1]; tA = k[0]; B = I; tB = 1; e = 'io'; } let k = tB > tA ? clamp((p - tA) / (tB - tA), 0, 1) : 0; k = e === 'in' ? k * k * (.4 + .6 * k) : e === 'out' ? 1 - (1 - k) * (1 - k) : smooth(k);
      const o = {}; for (const n in I) o[n] = I[n]; for (const n of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[n] ?? I[n] ?? (n[0] === '$' ? 0 : Z3), b = B[n] ?? I[n] ?? (n[0] === '$' ? 0 : Z3); o[n] = typeof a === 'number' ? lerp(a, b, k) : [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } return o; };
    const pose = (Pz) => {
      for (const b of list) { const r = Pz[b.name]; if (r) b.rotation.set(r[0], r[1], r[2]); else b.rotation.set(0, 0, 0); }
      /* legs: fold by $crouch, swing by $legs to stay under a pitched body */
      const c = Pz.$crouch || 0, lg = Pz.$legs || 0; for (const s of ['R', 'L']) { Bn['legU' + s].rotation.x += -c * .62 + lg; Bn['legL' + s].rotation.x += c * 1.15; Bn['foot' + s].rotation.x += -c * .78; Bn['toe' + s].rotation.x += c * .25 - lg; }
    };
    function update(dt, u) {
      const k = dt > 0 ? 1 - Math.exp(-dt * 26) : 0, dead = !!(u && u.dead), act = !dead && u && u.act;
      if (!dead || !st.still) st.t += dt; const t = st.t; st.w += (clamp(((u && u.mv) || 0) / 3, 0, 1) - st.w) * (dt > 0 ? 1 - Math.exp(-dt * 6) : 0); st.ph += dt * (1.2 + (((u && u.mv) || 0)) * 1.25) * (st.w > .02 ? 1 : 0); const w = act ? st.w * .25 : st.w, ph = st.ph;
      st.dead = dead ? Math.min(1, st.dead + dt / 1.5) : 0;
      /* idle: slow breath, weight rolling from paw to paw, a hunter's slow scan, then the walk on top */
      const br = Math.sin(t * 1.5), sh = Math.sin(t * .55), s1 = Math.sin(ph), c1 = Math.cos(ph);
      const I = { hips: [.05 + .03 * w, sh * .05 + s1 * .1 * w, sh * .025 + c1 * .045 * w], spine: [.06 + br * .012, -sh * .03 - s1 * .08 * w, -sh * .02], chest: [.07 + br * .022 + .06 * w, -s1 * .1 * w, -c1 * .03 * w], neck: [.08, Math.sin(t * .37) * .1, 0], head: [.2 - br * .015, Math.sin(t * .37 + .6) * .16, Math.sin(t * .23) * .04], jaw: Z3,
        armUR: [-.25 + br * .015 + s1 * .22 * w, 0, -.24 - br * .012], armLR: [-.55 + c1 * .1 * w, 0, 0], handR: [1.1, -.6, 0], armUL: [-.08 + br * .015 - s1 * .22 * w, 0, .2 + br * .012], armLL: [-.36 - c1 * .1 * w, 0, 0], handL: [.9, .6, 0],
        legUR: [-s1 * .5 * w, 0, -.13], legLR: [Math.max(0, c1) * .62 * w, 0, 0], footR: [-Math.max(0, c1) * .5 * w, 0, 0], toeR: [Math.max(0, -s1) * .3 * w, 0, 0], legUL: [s1 * .5 * w, 0, .13], legLL: [Math.max(0, -c1) * .62 * w, 0, 0], footL: [-Math.max(0, -c1) * .5 * w, 0, 0], toeL: [Math.max(0, s1) * .3 * w, 0, 0],
        pauldR: Z3, pauldL: Z3, $crouch: .3 + .08 * w + br * .012, $legs: 0, $lock: 1, $y: 0, $z: 0, $jaw: .1 + br * .03, $ear: 0, $bristle: 0, $tail: 0, $hands: 0, $shake: 0, $still: 0 };
      let Tg = I; if (dead) Tg = sample(KEYS.dead, st.dead, I); else if (act && KEYS[act.n]) Tg = sample(KEYS[act.n], clamp(act.t / (act.d || 1), 0, 1), I);
      if (!st.cur) st.cur = Tg; else if (k > 0) { const Cp = st.cur; for (const n in Tg) { const a = Cp[n], b = Tg[n]; Cp[n] = a === undefined ? b : typeof b === 'number' ? a + (b - a) * k : [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } }
      const Pz = st.cur; st.still = Pz.$still > .97; pose(Pz);
      const sk = Pz.$shake * Math.sin(t * 41); Bn.head.rotation.z += sk * .035; Bn.head.rotation.x += Pz.$shake * Math.sin(t * 33) * .02; Bn.chest.rotation.y += sk * .012;
      Bn.jaw.rotation.x = JAW * (Pz.$jaw - 1); const er = Pz.$ear + Math.max(0, Math.sin(t * .9 + 1) - .93) * 6; Bn.earR.rotation.set(-er * .5, 0, -er * .55); Bn.earL.rotation.set(-er * .5, 0, er * .55 + Math.max(0, Math.sin(t * .7) - .95) * 5);
      Bn.pauldR.rotation.z = Math.min(0, Bn.armUR.rotation.z) * .55 + Math.min(0, Bn.armUR.rotation.x + 1.2) * -.0; Bn.pauldR.rotation.x = clamp(Bn.armUR.rotation.x, -1.6, .3) * .45; Bn.pauldL.rotation.z = Math.max(0, Bn.armUL.rotation.z) * .55; Bn.pauldL.rotation.x = clamp(Bn.armUL.rotation.x, -1.6, .3) * .45;
      /* tail, cloak and pelt: hang from the world, not from the body, and trail behind the motion */
      const pitch = Bn.hips.rotation.x + Bn.spine.rotation.x + Bn.chest.rotation.x, yaw = Bn.hips.rotation.y + Bn.spine.rotation.y + Bn.chest.rotation.y; if (dt > 0) { st.yawV += ((yaw - st.yaw) / dt - st.yawV) * (1 - Math.exp(-dt * 8)); st.yaw = yaw; } const sw = clamp(st.yawV * .09, -.6, .6), run = w * .16 + Math.abs(sw) * .2, live = Pz.$still > .5 ? 0 : 1;
      for (let i = 0; i < 7; i++) { const b = Bn['tail' + i], up = Pz.$tail; b.rotation.set((i === 0 ? -.35 - Bn.hips.rotation.x * .7 : i < 3 ? -.34 : -.2) * (1 - up) + up * (i === 0 ? .9 - Bn.hips.rotation.x : i < 4 ? .12 : -.3), 0, (Math.sin(t * 1.5 - i * .75) * (.1 + .035 * i) + (i === 0 ? .32 : .05)) * live * (1 - up * .6) + sw * .3); }
      const Pc = clamp(pitch, -.7, 1.5), a0 = (Pc < 0 ? -Pc * .9 : -Math.min(Pc, .15)) + .05 + run, fw = Math.max(0, Pc);
      for (let i = 0; i < 5; i++) Bn['cl' + i].rotation.set([a0, -a0 * .25 + run * .4, -a0 * .25 - fw * .12, -a0 * .2 - fw * .5, -fw * .35][i] + Math.sin(t * 1.3 - i * .9) * .025 * (1 + 3 * w) * live + Pz.$bristle * .06 * Math.sin(t * 9 - i), 0, -sw * .35 + Math.sin(t * .8 - i * .7) * .012 * live);
      for (let i = 0; i < 3; i++) Bn['pe' + i].rotation.set((i === 0 ? clamp(-Bn.hips.rotation.x * .85, -1.2, .3) : 0) + run * .6 + Math.sin(t * 1.7 - i * .8 + 1) * (.03 + .1 * w) * live, 0, (i === 0 ? -Bn.hips.rotation.z + .04 : 0) + sw * .3 + Math.cos(ph - i * .6) * .07 * w);
      /* stand on the ground: put the lower paw on it, and on all fours bring the fists down too */
      const hip = Bn.hips; hip.position.set(0, REST + Pz.$y, Pz.$z); inner.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert();
      const feet = () => Math.min(localY(Bn.toeR).y, localY(Bn.toeL).y) - .046, hands = () => Math.min(localY(Bn.handR).y, localY(Bn.handL).y) - .14;
      if (Pz.$lock > .001) { hip.position.y -= feet() * Pz.$lock; if (Pz.$hands > .01) for (let it = 0; it < 2; it++) { hip.updateMatrixWorld(true); const h0 = hands(); hip.rotation.x += .04; hip.updateMatrixWorld(true); const g = (hands() - h0) / .04; hip.rotation.x += -.04 + clamp(-h0 / (g || -1), -.35, .35) * Pz.$hands; hip.updateMatrixWorld(true); hip.position.y -= feet() * Pz.$lock; } }
      U.uBristle.value = Pz.$bristle; U.uTime.value = t; U.uEye.value = dead ? 1 - st.dead * .85 : 1 + Pz.$bristle * .8;
    }
    update(0, null);
    return { root, mats: [mat], update, bones: Bn };
  }
  const D = { name: 'Tiger Vanguard', h: HEIGHT, build, stats: null }; return D;
})();
