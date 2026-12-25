/* ============================================================
   BOSS — Court of the Jade Emperor: the Mighty Miracle God.
   Heaven's vanguard: a six-metre temple guardian in gold and white
   jade, bronze skin, lion-faced shoulder and belly plates, a floating
   celestial sash and a pair of flower-headed axes.
   Sculpted at human scale (right side is -x, front is +z) and scaled up.
   ============================================================ */
BOSSES.court = (() => {
  const HEIGHT = 6, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
  /* material ids, read by the surface detail in the shader */
  const SKIN = 1, GOLD = 2, JADE = 3, CLOTH = 4, SCALE = 5, HAIR = 6, STEEL = 7, WOOD = 8, EYE = 9, LEATHER = 10, SILK = 11, CHASED = 12;
  let IDS = null, MRV = null;
  const mat = (id, col, rough, metal, emi = 0) => ({ col: (...a) => { IDS.push(id); MRV.push(null); return col(...a); }, rough, metal, emi });
  const nz3 = (x, y, z, f) => noise3(x * f + 7.3, y * f + 1.7, z * f + 4.1);
  /* colour that varies over the surface and with the facing: (lo = underside / recess, hi = lit top) */
  const tone = (lo, mid, hi, o = {}) => { const a = H(lo), b = H(mid), c = H(hi), f = o.f || 9, v = o.v ?? .22; return (x, y, z, nx, ny) => { const n = nz3(x, y, z, f) * .65 + nz3(x, y, z, f * 3.1) * .35, t = clamp((ny ?? 0) * .5 + .5 + (n - .5) * v * 2, 0, 1); return t < .5 ? mix(a, b, smooth(t * 2)) : mix(b, c, smooth(t * 2 - 1)); }; };

  /* ---- small shape helpers ---- */
  const crv = (P, m = 3) => { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; O.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } O.push(P[P.length - 1]); return O; };
  const lk = (b, pts, r, o = {}) => { const P = crv(pts, o.m || 2), n = P.length - 1, f = t => r * (t < .3 ? lerp(o.r0 ?? .7, 1, smooth(t / .3)) : lerp(1, o.tip ?? .06, Math.pow((t - .3) / .7, o.pw || 1.1))); return P.slice(1).map((p, i) => C(b, P[i], p, f(i / n), f((i + 1) / n), i ? { s: .002 } : undefined)); };
  const tb = (b, pts, r0, r1 = r0, m = 2) => { const P = crv(pts, m), n = P.length - 1; return P.slice(1).map((p, i) => C(b, P[i], p, lerp(r0, r1, i / n), lerp(r0, r1, (i + 1) / n), i ? { s: .002 } : undefined)); };
  const off = (L, d) => L.map(p => { const o = Object.assign({}, p); for (const k of ['a', 'e', 'c']) if (p[k]) o[k] = [p[k][0] - d[0], p[k][1] - d[1], p[k][2] - d[2]]; return o; });
  /* put a group of shapes on a bone at pos, turned by [yaw, pitch, roll], scaled */
  const place = (prims, bone, pos, ypr, s = 1) => { const q = Q().setFromEuler(new THREE.Euler(ypr[1], ypr[0], ypr[2] || 0, 'YXZ')), v = V(), P = a => { v.set(a[0] * s, a[1] * s, a[2] * s).applyQuaternion(q); return [v.x + pos[0], v.y + pos[1], v.z + pos[2]]; };
    return prims.map(p => { const o = Object.assign({}, p, { b: bone }); if (p.k === 'c') { o.a = P(p.a); o.e = P(p.e); o.ra = p.ra * s; o.rb = p.rb * s; } else { o.c = P(p.c); const e = new THREE.Euler().setFromQuaternion(q.clone().multiply(Q().setFromEuler(new THREE.Euler(...(p.rot || [0, 0, 0])))), 'XYZ'); o.rot = [e.x, e.y, e.z]; if (p.k === 'e') o.r = p.r.map(x => x * s); else if (p.k === 'b') { o.h = p.h.map(x => x * s); o.q = p.q * s; } else { o.R = p.R * s; o.r = p.r * s; } } if (p.s != null) o.s = p.s * s; return o; }); };

  /* ---- a guardian-lion face, looking down +z, about .2 across ---- */
  const lionFace = () => ({
    gold: [E('x', [0, 0, 0], [.102, .096, .044]),
      ...mirror([E('x', [-.048, .05, .046], [.056, .03, .036], { rot: [0, 0, .42], s: .012 }), E('x', [-.032, -.037, .068], [.041, .035, .043], { s: .012 }), E('x', [-.078, -.02, .03], [.03, .044, .03], { s: .02 })]),
      C('x', [0, .042, .056], [0, .002, .094], .021, .027, { s: .014 }), E('x', [0, -.004, .104], [.035, .024, .022], { s: .008 }), E('x', [0, -.088, .04], [.054, .024, .036], { s: .012 }),
      ...mirror([E('x', [-.048, .016, .054], [.026, .018, .02], { neg: 1, s: .006 }), C('x', [0, -.056, .104], [-.054, -.064, .06], .0085, .007, { neg: 1, s: .005 })])],
    jade: [...mirror([E('x', [-.048, .017, .055], [.019, .014, .015]), C('x', [-.021, -.052, .09], [-.022, -.082, .095], .0095, .003), C('x', [-.043, -.06, .072], [-.043, -.078, .076], .007, .003)])],
    curls: [...Array.from({ length: 9 }, (_, i) => { const a = (i + .5) / 9 * TAU; return E('x', [Math.sin(a) * .12, Math.cos(a) * .114 - .004, -.002], [.037, .037, .03]); }), ...mirror([E('x', [-.062, .094, .024], [.026, .024, .022])]), E('x', [0, .1, .03], [.028, .026, .024])],
  });

  /* ---- a fan of petals for the axe head: a closed thin blade in the y-z plane ---- */
  const blade = (bone, sgn, R0, A, lobes, zc, m, nv, th) => grid(bone, 10, nv, (u, v) => {
    const a = (v * 2 - 1) * A, side = u < .5 ? 1 : -1, q = u < .5 ? u * 2 : 2 - u * 2, w = (v * lobes) % 1, pet = Math.pow(Math.abs(Math.sin(PI * (v * lobes))), .55), edge = R0 * (.74 + .26 * pet) * (1 - .1 * (v * 2 - 1) ** 2), r = lerp(.035, edge, Math.pow(q, .9));
    const bev = q < .7 ? 1 - .25 * q / .7 : .75 * (1 - (q - .7) / .3), rib = .35 * Math.exp(-(((w - .5) / .12) ** 2)) * smooth(q * 3) * (1 - q), t = th * (bev + rib) * (1 - Math.pow(Math.abs(v * 2 - 1), 8));
    return [side * t, sgn * -r * Math.cos(a), zc + r * Math.sin(a)]; }, m, { wrap: 1, flip: sgn < 0 ? 1 : 0 });

  /* ---- cheap exact surfaces for the simple parts: rings, balls, slabs ---- */
  const ring = (b, c, R, r, m, o = {}) => { const q = Q().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))), v = V(); return grid(b, o.seg || 24, o.tube || 6, (u, t) => { const th = u * TAU, ph = t * TAU, rr = R + r * Math.cos(ph); v.set(Math.sin(th) * rr, r * Math.sin(ph) * (o.fy || 1), Math.cos(th) * rr / (o.sq || 1)).applyQuaternion(q); return [v.x + c[0], v.y + c[1], v.z + c[2]]; }, m, { wrap: 1 }); };
  const cap = (b, c, r, rot, m, o = {}) => { const n = o.n || 5, p0 = o.p0 ?? -.12; return lathe(b, Array.from({ length: n + 1 }, (_, i) => { const ph = lerp(p0, PI / 2, i / n); return [Math.max(.001, Math.cos(ph)), Math.sin(ph) * r[1]]; }), m, { c, rot, seg: o.seg || 12, sx: r[0], sz: r[2] }); };
  const ball = (b, c, r, m, o = {}) => { const n = o.n || 5; return lathe(b, Array.from({ length: n + 1 }, (_, i) => [Math.max(.001, Math.sin(PI * i / n)), -Math.cos(PI * i / n) * r[1]]), m, Object.assign({ c, seg: 8, sx: r[0], sz: r[2] }, o)); };
  const slab = (b, c, w, h, th, rot, m, o = {}) => { const q = Q().setFromEuler(new THREE.Euler(...rot)), p = V(), sp = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e); return grid(b, o.nu || 12, o.nv || 8, (u, v) => { const a = u * TAU, wf = v < .68 ? 1 : Math.pow(Math.max(0, Math.cos((v - .68) / .32 * PI / 2)), .7), x = sp(Math.sin(a), .35) * wf, tf = Math.min(1, v * 8) * (v < .9 ? 1 : (1 - v) * 10); p.set(x * w, h - 2 * h * v, sp(Math.cos(a), .7) * th * tf + (o.bulge ?? .022) * (1 - x * x)).applyQuaternion(q); return [p.x + c[0], p.y + c[1], p.z + c[2]]; }, m, { wrap: 1, flip: 1 }); };

  function define(low) {
    const R = { sp: .16, ch: .27, nk: .3, hd: .07, sh: .345, shY: .2, au: .38, al: .35, hx: .155, lu: .5, ll: .46, head: 1.2 }; R.hip = .04 + R.lu + R.ll + .095;
    const JP = [0, .085, -.005]; // jaw pivot in the head
    R.extra = [['axeR', 'handR', [0, -.075, 0]], ['axeL', 'handL', [0, -.075, 0]], ['jaw', 'head', JP], ['pauR', 'chest', [-.385, .235, 0]], ['pauL', 'chest', [.385, .235, 0]], ['tasR', 'hips', [-.155, -.02, 0]], ['tasL', 'hips', [.155, -.02, 0]]];
    const HY = R.hip + R.sp + R.ch + R.nk + R.hd, hw = (y) => HY + R.head * y, hz = (z) => .012 + R.head * z; // head-local -> bind space

    /* materials */
    const skinT = tone('#3e1a0a', '#8a4c22', '#c07c44', { f: 7, v: .2 }), mouthC = H('#1c0605'), lipC = H('#6a3020');
    const skin = mat(SKIN, (x, y, z, nx, ny) => { const c = skinT(x, y, z, nx, ny), ex = x / (.036 * R.head), ey = (y - hw(.064)) / (.013 * R.head), ez = (z - hz(.098)) / (.034 * R.head); if (ex * ex + ey * ey + ez * ez < 1 && y > HY) return mouthC; const lx = x / .036, ly = (y - hw(.057)) / .011, lz = (z - hz(.112)) / .02; return lx * lx + ly * ly + lz * lz < 1 ? mix(c, lipC, .6) : c; }, .52, .1);
    const TN = { gold: { id: GOLD, f: tone('#4a2a06', '#b06f16', '#dca23c', { f: 11, v: .16 }), m: .64, r: .42 }, goldD: { id: GOLD, f: tone('#3a2004', '#8a5612', '#c08a30', { f: 11, v: .2 }), m: .6, r: .46 }, goldC: { id: CHASED, f: tone('#3e2305', '#9c6414', '#cf9836', { f: 11, v: .18 }), m: .62, r: .42 }, scale: { id: SCALE, f: tone('#33200a', '#80561c', '#b8893a', { f: 8, v: .2 }), m: .6, r: .46 },
      jade: { id: JADE, f: tone('#456a56', '#7c9483', '#b4c4b6', { f: 6, v: .3 }), m: 0, r: .28 }, jadeG: { id: JADE, f: tone('#15583e', '#3fa47c', '#a4e4c4', { f: 6, v: .3 }), m: 0, r: .18, e: .04 },
      red: { id: CLOTH, f: tone('#3e0708', '#8e1612', '#c83a22', { f: 5, v: .25 }), m: 0, r: .8 }, indigo: { id: CLOTH, f: tone('#0a0c1e', '#181e3e', '#33416e', { f: 5, v: .2 }), m: 0, r: .85 },
      hair: { id: HAIR, f: tone('#050408', '#15121a', '#443f52', { f: 14, v: .3 }), m: .1, r: .42 }, plume: { id: HAIR, f: tone('#4a0606', '#a81c10', '#e8562c', { f: 14, v: .3 }), m: 0, r: .5 },
      leather: { id: LEATHER, f: tone('#140a06', '#33190f', '#5e3a22', { f: 9, v: .3 }), m: 0, r: .6 }, wood: { id: WOOD, f: tone('#240505', '#5a100c', '#92281a', { f: 5, v: .3 }), m: .1, r: .3 }, steel: { id: STEEL, f: tone('#6e7888', '#aab4c2', '#e2e8f0', { f: 9, v: .1 }), m: .9, r: .24 } };
    const sm = (k) => mat(TN[k].id, TN[k].f, TN[k].r, TN[k].m, TN[k].e || 0);
    /* grid material: pick(u, v) names the material of each point */
    const gm = (pick) => ({ col: (u, v, x, y, z) => { const k = TN[typeof pick === 'string' ? pick : pick(u, v)]; IDS.push(k.id); MRV.push(k); const c = k.f(x, y, z, 0, .3); return k.e ? [c[0], c[1], c[2], k.e] : c; }, rough: .5, metal: 0, emi: 0 });
    const gold = sm('gold'), goldD = sm('goldD'), scale = sm('scale'), jadeG = sm('jadeG'), indigo = sm('indigo'), hair = sm('hair'), plume = sm('plume'), leather = sm('leather');
    const eyeW = H('#b3a692'), iris = H('#d8860f'), irisD = H('#4a2204'), pup = H('#120804'), eyeM = mat(EYE, (x, y, z) => { const d = Math.hypot(Math.abs(x) - .0432 * R.head, y - hw(.1316)) / R.head; return d < .0034 ? pup : d < .0086 ? [...mix(iris, irisD, smooth((d - .0048) / .0038)), .14] : mix(eyeW, H('#8a5a38'), smooth((d - .012) / .012)); }, .18, 0);
    const bladeM = (lobes) => gm((u, v) => { const q = u < .5 ? u * 2 : 2 - u * 2, w = (v * lobes) % 1; return q > .72 ? 'steel' : Math.abs(w - .5) < .07 || Math.min(w, 1 - w) < .06 || q > .62 ? 'goldD' : 'gold'; });

    const L = [], cq = low ? 1.14 : 1.1, g = low ? .6 : 1, N = (n) => Math.max(5, Math.round(n * g)), add = (prims, m, o) => L.push(sdf(prims, m, o)), addM = (prims, m, o) => { const P = mirror(prims); add(P.filter((_, i) => !(i & 1)), m, o); add(P.filter((_, i) => i & 1), m, Object.assign({}, o)); };
    /* ---- skin: neck, shoulders, arms, fists ---- */
    add([C('neck', [0, -.13, -.012], [0, .1, .012], .122, .104), ...mirror([C('chest', [-.06, .3, -.04], [-.28, .215, -.02], .082, .076),
      E('armUR', [-.024, -.03, 0], [.132, .15, .136]), C('armUR', [.024, -.08, .036], [.016, -.31, .034], .098, .084), C('armUR', [-.024, -.07, -.038], [-.012, -.32, -.034], .1, .08), E('armUR', [0, -.38, -.014], [.08, .08, .08]),
      C('armLR', [0, -.02, 0], [.004, -.13, .01], .09, .116), C('armLR', [.004, -.13, .01], [0, -.35, 0], .116, .068), C('armLR', [-.036, -.04, -.012], [-.024, -.2, -.004], .068, .062)])], skin, { k: .045, cell: .033 * cq, sig: .055 });
    addM([C('handR', [0, .02, 0], [0, -.02, 0], .064, .06), E('handR', [0, -.062, 0], [.05, .066, .068]), ...[0, 1, 2, 3].map(i => T('handR', [.004, -.08, .051 - i * .034], .039, .0225, { rot: [PI / 2, 0, 0], s: .008 })), C('handR', [.032, -.03, .056], [.053, -.088, .042], .025, .022, { s: .01 })], skin, { k: .02, cell: .0185 * cq, noAO: 1 });
    /* ---- face ---- */
    add([E('head', [0, .15, -.012], [.104, .112, .118]), E('head', [0, .092, .03], [.089, .085, .092]), E('head', [0, .076, .106], [.04, .017, .022], { s: .02 }), E('head', [0, .153, .104], [.023, .019, .017], { s: .014 }),
      C('head', [0, .152, .102], [0, .1, .135], .0125, .0195, { s: .014 }), E('head', [0, .0965, .135], [.022, .017, .02], { s: .01 }),
      ...mirror([E('head', [-.061, .098, .068], [.034, .028, .036]), E('head', [-.072, .056, .02], [.03, .046, .05]), C('head', [-.012, .15, .101], [-.08, .168, .07], .022, .017, { s: .018 }),
        E('head', [-.0225, .0915, .119], [.0145, .012, .015], { s: .008 }), C('head', [-.068, .1455, .086], [-.02, .1405, .1], .0088, .0088, { s: .005 }), C('head', [-.066, .1185, .087], [-.024, .1195, .098], .0072, .0072, { s: .008 }),
        E('head', [-.044, .1318, .106], [.024, .0095, .021], { neg: 1, s: .008 }), E('head', [-.012, .083, .127], [.007, .005, .008], { neg: 1, s: .004 }), C('head', [0, .0665, .13], [-.037, .0595, .104], .0065, .0058, { neg: 1, s: .005 }), C('head', [-.008, .168, .12], [-.0115, .144, .124], .0045, .0035, { neg: 1, s: .006 })]),
      E('head', [0, .064, .098], [.03, .009, .026], { neg: 1, s: .004 }),
      ...off([E('jaw', [0, .03, .075], [.05, .036, .046]), E('jaw', [0, .0555, .11], [.029, .0105, .015], { s: .008 }), E('jaw', [0, .045, .04], [.072, .036, .06])], JP)], skin, { k: .024, cell: .0114 * cq, sig: .02 });
    add(mirror([E('head', [-.0435, .1318, .086], [.0205, .0125, .0125])]), eyeM, { k: .002, cell: .0058 * cq, noAO: 1 });
    /* ---- brows, moustache, beard ---- */
    add([...mirror([...lk('head', [[-.01, .157, .12], [-.045, .171, .11], [-.08, .188, .083], [-.103, .222, .05]], .0145, { r0: .75 }),
      ...lk('head', [[-.003, .083, .13], [-.03, .078, .124], [-.056, .058, .108], [-.072, .015, .1], [-.078, -.05, .098]], .0165, { r0: .85 }), ...lk('head', [[-.094, .11, .03], [-.096, .06, .034], [-.09, .01, .042]], .021, { tip: .5 })]),
      ...off([E('jaw', [0, .022, .062], [.062, .04, .046]), ...lk('jaw', [[0, .04, .09], [0, -.03, .128], [0, -.1, .165], [0, -.178, .198]], .037, { r0: .8 }),
        ...mirror([...lk('jaw', [[-.03, .038, .084], [-.044, -.025, .118], [-.056, -.09, .15], [-.052, -.158, .178]], .033, { r0: .8 }), ...lk('jaw', [[-.058, .05, .062], [-.078, -.005, .09], [-.093, -.07, .118], [-.09, -.132, .14]], .03, { r0: .8 }), ...lk('jaw', [[-.082, .07, .03], [-.096, .02, .05], [-.109, -.04, .072], [-.107, -.097, .086]], .025, { r0: .8 })])], JP)], hair, { k: .012, cell: .0145 * cq, sig: .03 });
    /* ---- helmet ---- */
    const rimY = (z) => .158 + .27 * z, DC = [0, .2, -.02], DR = [.122, .104, .132], rimPhi = (u) => { let ph = -.2; for (let i = 0; i < 4; i++) ph = Math.asin(clamp((rimY(DC[2] + Math.cos(u) * DR[2] * Math.cos(ph)) - DC[1]) / DR[1], -1, 1)); return ph; };
    L.push(grid('head', N(22), N(7), (u, v) => { const a = u * TAU, ph = lerp(rimPhi(a), PI / 2, v); return [Math.sin(a) * Math.cos(ph) * DR[0], DC[1] + Math.sin(ph) * DR[1], DC[2] + Math.cos(a) * Math.cos(ph) * DR[2]]; }, gm((u, v) => Math.abs(((u * 8) % 1) - .5) > .44 || v > .86 ? 'gold' : 'goldC'), { wrap: 1 }));
    L.push(grid('head', N(22), 6, (u, v) => { const a = u * TAU, ph = rimPhi(a), cz = DC[2] + Math.cos(a) * DR[2] * Math.cos(ph), f = v * TAU, r = .016; return [Math.sin(a) * (Math.cos(ph) * DR[0] + Math.cos(f) * r), rimY(cz) + Math.sin(f) * r * 1.3, DC[2] + Math.cos(a) * (Math.cos(ph) * DR[2] + Math.cos(f) * r)]; }, gm('gold'), { wrap: 1 }));
    L.push(lathe('head', [[.06, .283], [.054, .31], [.03, .326], [.02, .39], [.037, .4], [.037, .414], [.018, .424], [.029, .44], [.031, .462], [.021, .486], [.012, .496], [.002, .552]], gm((u, v) => v > .56 && v < .86 ? 'jadeG' : 'gold'), { c: [0, 0, -.02], seg: N(10) }));
    add([E('head', [0, .238, .102], [.05, .066, .022], { s: .012 }), C('head', [0, .26, .108], [0, .35, .084], .03, .005, { s: .01 }), ...mirror([C('head', [-.03, .25, .104], [-.064, .305, .084], .021, .004, { s: .01 }),
      E('head', [-.116, .105, .02], [.02, .068, .058], { rot: [0, .2, 0] }), ...lk('head', [[-.118, .165, .03], [-.16, .2, -.03], [-.19, .285, -.11], [-.186, .38, -.16]], .024, { r0: .9 }), ...lk('head', [[-.12, .15, .0], [-.165, .17, -.07], [-.2, .235, -.15], [-.205, .31, -.2]], .02, { r0: .9 }), ...lk('head', [[-.12, .135, -.03], [-.16, .14, -.1], [-.195, .18, -.18], [-.2, .24, -.23]], .017, { r0: .9 })])], gold, { k: .014, cell: .0175 * cq });
    L.push(ball('head', [0, .228, .123], [.021, .027, .011], gm('jadeG')));
    L.push(ball('head', [0, .075, -.092], [.127, .1, .092], gm('scale'), { seg: N(12), n: 6 }));
    add([...[-2, -1, 0, 1, 2].flatMap(i => lk('head', [[i * .008, .425, -.04], [i * .035, .44, -.11], [i * .07, .36, -.2], [i * .085, .2, -.26 + Math.abs(i) * .02]], .025, { r0: .6 }))], plume, { k: .01, cell: .022 * cq });
    /* ---- cuirass and trim ---- */
    add([E('chest', [0, .07, 0], [.325, .25, .22]), ...mirror([E('chest', [-.145, .11, .135], [.17, .13, .1])]), E('spine', [0, .1, .02], [.29, .2, .22]), E('spine', [0, -.03, .045], [.28, .18, .23]), E('hips', [0, .03, 0], [.275, .13, .215])], scale, { k: .045, cell: .038 * cq, sig: .08 });
    L.push(ring('chest', [0, .256, -.012], .146, .038, gm('gold'), { sq: .98, seg: N(20) }));
    add(mirror([C('chest', [-.12, .262, .07], [-.32, .225, .03], .048, .042), C('chest', [-.12, .262, -.09], [-.32, .225, -.05], .048, .042)]), gold, { k: .012, cell: .03 * cq, sig: .08 });
    L.push(lathe('chest', [[.098, -.012], [.104, .004], [.092, .016], [.078, .012], [.07, .022], [.045, .032], [.001, .036]], gm((u, v) => v > .5 ? 'jade' : 'gold'), { c: [0, .095, .212], rot: [PI / 2, 0, 0], seg: N(18) }));
    for (const [y, r, k] of [[.168, .018, 'gold'], [.12, .04, 'jade'], [.072, .018, 'gold']]) L.push(ring('hips', [0, y, 0], .282 - (k === 'jade' ? .006 : 0), r, gm(k === 'jade' ? (u) => Math.abs(((u * 12 + .5) % 1) - .5) > .42 ? 'gold' : 'jade' : 'gold'), { sq: 1.2, seg: N(24), tube: 5, fy: k === 'jade' ? .8 : 1 }));
    /* ---- lion faces: belly and shoulders ---- */
    const lf = lionFace(), bellyAt = ['spine', [0, -.085, .268], [0, .08, 0], 1.3], shAt = ['pauR', [-.085, .06, .04], [-.85, -.55, 0], 1.15], lo = { k: .016, cell: .0166 * cq }, lj = { k: .003, cell: .0098 * cq, noAO: 1 };
    const curls = (P) => { for (const p of P) L.push(ball(p.b, p.c, p.r, gm('goldD'), { rot: p.rot, seg: low ? 5 : 7, n: low ? 3 : 4 })); };
    add(place(lf.gold, ...bellyAt), gold, Object.assign({}, lo)); addM(place(lf.gold, ...shAt), gold, lo); curls(place(lf.curls, ...bellyAt)); curls(mirror(place(lf.curls, ...shAt)));
    add(place(lf.jade, ...bellyAt), jadeG, Object.assign({}, lj)); addM(place(lf.jade, ...shAt), jadeG, lj);
    /* shoulder lames under the lions, arm bands, bracers */
    for (const s of ['R', 'L']) { const x = s === 'R' ? -1 : 1, lm = gm((u, v) => v < .16 ? 'gold' : v < .24 ? 'goldD' : 'scale');
      L.push(cap('pau' + s, [x * -.006, -.02, 0], [.19, .1, .185], [0, 0, -x * .5], lm, { seg: N(14) })); L.push(cap('pau' + s, [x * .075, -.125, 0], [.158, .1, .18], [0, 0, -x * .95], lm, { seg: N(14) })); L.push(cap('pau' + s, [x * .125, -.2, 0], [.122, .085, .168], [0, 0, -x * 1.2], lm, { seg: N(14) }));
      L.push(lathe('armU' + s, [[.122, -.27], [.142, -.26], [.146, -.235], [.142, -.21], [.122, -.2]], gm((u, v) => v > .3 && v < .7 ? 'goldC' : 'gold'), { seg: N(14), sx: .92 }));
      L.push(lathe('armL' + s, [[.074, -.352], [.088, -.342], [.084, -.325], [.112, -.225], [.123, -.208], [.112, -.19]], gm((u, v) => v > .25 && v < .7 ? 'goldC' : 'gold'), { seg: N(14) }));
      L.push(ball('armU' + s, [x * .13, -.235, .03], [.022, .032, .03], gm('jadeG'))); L.push(ball('armL' + s, [x * .098, -.27, 0], [.02, .036, .028], gm('jadeG')));
      /* waist plates: jade faces in gold frames */
      const pm = gm((u, v) => { const x = Math.abs(Math.sin(u * TAU)); return (x > .9 || v < .09 || v > .86 || Math.cos(u * TAU) < 0) ? 'gold' : Math.hypot(x, (v - .45) * 3) < .34 ? 'jadeG' : 'jade'; });
      L.push(slab('tas' + s, [x * .01, -.27, .3], .12, .185, .02, [-.14, 0, 0], pm, { nu: N(12), nv: N(9) })); L.push(slab('tas' + s, [x * .01, -.1, .283], .136, .075, .024, [-.14, 0, 0], gm('goldC'), { nu: N(10), nv: 5 }));
      L.push(slab('hips', [x * .36, -.2, 0], .115, .18, .018, [-.2, x * PI / 2, 0], pm, { nu: N(12), nv: N(9) }));
      L.push(lathe('legL' + s, [[.082, -.375], [.096, -.365], [.09, -.35], [.11, -.14], [.12, -.118], [.108, -.095]], gm((u, v) => v > .25 && v < .7 ? 'goldC' : 'gold'), { c: [0, 0, .008], seg: N(14) }));
      L.push(ball('legL' + s, [0, .004, .135], [.032, .038, .016], gm('jadeG')));
    }
    L.push(slab('hips', [0, -.22, -.285], .17, .19, .018, [-.16, PI, 0], gm((u, v) => { const x = Math.abs(Math.sin(u * TAU)); return x > .9 || v < .09 || v > .86 || Math.cos(u * TAU) < 0 ? 'gold' : 'jade'; }), { nu: N(12), nv: N(9) }));
    /* ---- legs ---- */
    add([E('hips', [0, -.03, 0], [.24, .12, .17]), ...mirror([C('legUR', [0, .02, 0], [0, -.24, .012], .14, .125), C('legUR', [0, -.24, .012], [0, -.5, 0], .125, .094), C('legLR', [0, 0, 0], [0, -.2, -.012], .094, .09)])], indigo, { k: .04, cell: .045 * cq, sig: .06 });
    addM([E('legLR', [0, .0, .08], [.09, .105, .062]), E('footR', [0, -.03, .16], [.088, .056, .074]), C('footR', [0, -.02, .205], [0, .036, .242], .031, .013, { s: .02 })], gold, { k: .012, cell: .026 * cq });
    addM([E('footR', [0, -.035, .05], [.094, .064, .155]), C('legLR', [0, -.46, 0], [0, -.38, 0], .08, .086), E('footR', [0, -.075, .06], [.102, .022, .188], { s: .008 })], leather, { k: .03, cell: .03 * cq });
    /* skirt */
    L.push(grid('hips', N(44), N(8), (u, v) => { const a = u * TAU, pl = 1 + .045 * Math.pow(v, 1.2) * (Math.cos(a * 11) + .4 * Math.cos(a * 22 + 1)) + .03 * smooth((v - .93) / .06); return [Math.sin(a) * lerp(.278, .375, Math.pow(v, .8)) * pl, .06 - .6 * v, Math.cos(a) * lerp(.228, .325, Math.pow(v, .8)) * pl]; }, gm((u, v) => v > .9 ? 'gold' : 'red'), { wrap: 1, flip: 1, w: (u, v, x) => { const s = smooth(x / .3 + .5), t = clamp(v * 1.25, 0, 1) * .86; return [['hips', 1 - t], ['legUR', t * (1 - s)], ['legUL', t * s]]; } }));
    /* ---- the axes: lacquered haft, lotus collar, petal blades ---- */
    const prof = [[.002, -.43], [.03, -.41], [.04, -.37], [.03, -.33], [.042, -.32], [.042, -.295], [.027, -.285], [.027, .1], [.036, .11], [.036, .14], [.027, .15], [.027, .5], [.036, .51], [.036, .54], [.027, .55], [.027, .79], [.05, .82], [.048, .9], [.042, 1.08], [.024, 1.1], [.04, 1.13], [.046, 1.17], [.032, 1.225], [.013, 1.245], [.002, 1.32]], pk = ['jadeG', 'jadeG', 'jadeG', 'gold', 'gold', 'gold', 'wood', 'wood', 'gold', 'gold', 'wood', 'wood', 'gold', 'gold', 'wood', 'wood', 'gold', 'gold', 'gold', 'gold', 'jadeG', 'jadeG', 'jadeG', 'gold', 'gold'];
    for (const b of ['axeR', 'axeL']) { L.push(lathe(b, prof, gm((u, v) => pk[Math.min(pk.length - 1, Math.round(v * (prof.length - 1)))]), { rot: [PI / 2, 0, 0], seg: N(10) })); L.push(blade(b, -1, .4, 1.12, 5, .97, bladeM(5), N(26), .03)); L.push(blade(b, 1, .2, 1.0, 3, .97, bladeM(3), N(15), .024)); }
    addM(Array.from({ length: 6 }, (_, i) => place([E('x', [0, .064, .045], [.042, .014, .072], { rot: [-.55, 0, 0], s: .006 })], 'axeR', [0, 0, .8], [0, 0, i / 6 * TAU])).flat(), gold, { k: .008, cell: .0205 * cq, noAO: 1 });
    return { rig: R, layers: L };
  }

  const CACHE = {};
  function geometry(low) {
    const k = low ? 1 : 0; if (CACHE[k]) return CACHE[k];
    IDS = []; MRV = []; const sq = SQ; SQ = low ? 1.78 : 1; const S = sculpt(define(low)); SQ = sq;
    S.geo.setAttribute('bid', new THREE.BufferAttribute(new Float32Array(IDS), 1)); const mre = S.geo.attributes.mre; MRV.forEach((k, i) => { if (k) mre.setXY(i, k.m, k.r); }); IDS = MRV = null;
    const p = S.geo.attributes.position; let top = 0; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i)); S.top = top; S.K = HEIGHT / (top + .095);
    return CACHE[k] = S;
  }

  /* ---- poses: hands are placed (from the chest), axes are aimed [yaw, pitch, roll] in body space ---- */
  const PK = { hp: 3, sp: 3, ch: 3, hd: 3, R: 3, L: 3, WR: 3, WL: 3, lR: 2, kR: 1, fR: 1, lL: 2, kL: 1, fL: 1, y: 1, pz: 1, ry: 1, jaw: 1, rx: 1 }, PO = {}; let PN = 0; for (const k in PK) { PO[k] = PN; PN += PK[k]; }
  const pack = (o, base) => { const a = base ? base.slice() : new Float32Array(PN); for (const k in o) { const v = o[k], i = PO[k]; if (typeof v === 'number') a[i] = v; else for (let j = 0; j < v.length; j++) a[i + j] = v[j]; } return a; };
  const IDLE = pack({ hp: [0, -.2, 0], sp: [.02, -.05, 0], ch: [0, -.08, 0], hd: [.05, .33, 0], R: [-.5, -.16, .2], L: [.52, -.3, .12], WR: [-.4, 1.0, 0], WL: [.55, -.42, 0], lR: [.12, -.2], kR: .16, lL: [-.2, .2], kL: .3 });
  const WIDE = { lR: [.1, -.3], kR: .5, lL: [-.3, .3], kL: .62 };
  /* [time 0..1, pose, ease] — ease 1 accelerates into the key (a blow), 2 decelerates */
  const keys = (K) => K.map(([t, o, e]) => [t, pack(o, IDLE), e || 0]);
  const MOVES = {
    atk: keys([[0, {}], [.42, { hp: [0, -.5, 0], sp: [-.1, -.25, 0], ch: [-.2, -.5, 0], hd: [.1, .9, 0], R: [-.42, .6, -.22], WR: [-.5, 2.2, 0], L: [.5, -.2, .3], WL: [.7, .1, 0], ...WIDE }, 2],
      [.56, { hp: [.1, .3, 0], sp: [.25, .25, 0], ch: [.35, .5, 0], hd: [-.3, -.5, 0], R: [.02, -.22, .72], WR: [.15, -.62, 0], L: [.56, -.2, -.15], WL: [.9, .3, 0], pz: .12, lR: [.3, -.3], kR: .5, lL: [-.62, .3], kL: .95 }, 1],
      [.75, { hp: [.1, .32, 0], sp: [.27, .27, 0], ch: [.37, .52, 0], hd: [-.3, -.5, 0], R: [.04, -.25, .7], WR: [.2, -.68, 0], L: [.56, -.2, -.15], WL: [.9, .3, 0], pz: .12, lR: [.3, -.3], kR: .5, lL: [-.62, .3], kL: .95 }], [1, {}]]),
    slam: keys([[0, {}], [.14, { hp: [.1, 0, 0], sp: [.15, 0, 0], ch: [.15, 0, 0], hd: [-.1, .2, 0], R: [-.4, -.3, .3], L: [.4, -.3, .3], WR: [-.3, .2, 0], WL: [.3, .2, 0], ...WIDE, kR: .8, kL: .9 }],
      [.45, { hp: [-.05, .2, 0], sp: [-.1, 0, 0], ch: [-.16, 0, 0], hd: [.3, 0, 0], R: [-.24, .92, .02], L: [.24, .92, .02], WR: [-.25, 2.1, 0], WL: [.25, 2.1, 0], lR: [.05, -.3], kR: .1, lL: [-.1, .3], kL: .1, jaw: .2 }, 2],
      [.57, { hp: [.42, .2, 0], sp: [.45, 0, 0], ch: [.5, 0, 0], hd: [-.6, 0, 0], R: [-.2, -.34, .68], L: [.2, -.34, .68], WR: [-.12, -.5, 0], WL: [.12, -.5, 0], pz: .1, lR: [-.5, -.34], kR: 1.25, lL: [-.75, .34], kL: 1.45, jaw: .35 }, 1],
      [.8, { hp: [.44, .2, 0], sp: [.47, 0, 0], ch: [.5, 0, 0], hd: [-.55, 0, 0], R: [-.2, -.36, .66], L: [.2, -.36, .66], WR: [-.12, -.52, 0], WL: [.12, -.52, 0], pz: .1, lR: [-.5, -.34], kR: 1.25, lL: [-.75, .34], kL: 1.45, jaw: .2 }], [1, {}]]),
    special: keys([[0, {}], [.26, { ry: -.9, hp: [.1, -.3, 0], sp: [.1, -.3, 0], ch: [.1, -.5, 0], hd: [0, 1.1, 0], R: [-.5, .05, -.3], L: [.3, .0, .5], WR: [-2.2, .15, 1.57], WL: [-.6, .15, 1.57], ...WIDE, kR: .9, kL: 1 }, 2],
      [.36, { ry: 1.2, hp: [.06, 0, 0], sp: [.05, 0, 0], ch: [.05, .2, 0], hd: [0, -.2, 0], R: [-.74, .2, .04], L: [.74, .2, .04], WR: [-1.5, .06, 1.57], WL: [1.5, .06, 1.57], ...WIDE, jaw: .3 }, 1],
      [.82, { ry: 12.2, hp: [.06, 0, 0], sp: [.05, 0, 0], ch: [.05, .2, 0], hd: [0, -.2, 0], R: [-.74, .22, .04], L: [.74, .22, .04], WR: [-1.5, .1, 1.57], WL: [1.5, .1, 1.57], ...WIDE, jaw: .3 }, 3],
      [.92, { ry: 12.566, hp: [.05, .1, 0], ch: [.1, .3, 0], R: [-.6, -.05, .3], L: [.6, -.1, .2], WR: [-.9, .0, .8], WL: [1.2, -.1, .8], ...WIDE, kR: .8, kL: .9 }, 2], [1, { ry: 12.566 }]]),
    roar: keys([[0, {}], [.2, { hp: [0, -.1, 0], sp: [.1, 0, 0], ch: [.15, 0, 0], hd: [0, .1, 0], R: [-.3, -.1, .45], L: [.3, -.1, .45], WR: [.6, .5, 0], WL: [-.6, .5, 0], lR: [-.9, -.2], kR: 1.3, lL: [-.1, .16], kL: .3 }],
      [.45, { hp: [-.04, 0, 0], sp: [-.06, 0, 0], ch: [-.1, 0, 0], hd: [.1, 0, 0], R: [-.2, .93, .14], L: [.2, .93, .2], WR: [1.57, .95, 0], WL: [-1.57, .95, 0], lR: [-1.15, -.26], kR: 1.5, lL: [-.05, .16], kL: .2 }, 2],
      [.53, { hp: [-.02, 0, 0], sp: [-.05, 0, 0], ch: [-.1, 0, 0], hd: [-.08, 0, 0], R: [-.21, .95, .12], L: [.21, .95, .18], WR: [1.57, .9, 0], WL: [-1.57, .9, 0], lR: [-.42, -.36], kR: .75, lL: [-.2, .3], kL: .8, jaw: .5 }, 1],
      [.86, { hp: [-.02, 0, 0], sp: [-.06, 0, 0], ch: [-.12, 0, 0], hd: [-.1, 0, 0], R: [-.21, .96, .12], L: [.21, .96, .18], WR: [1.57, .88, 0], WL: [-1.57, .88, 0], lR: [-.42, -.36], kR: .7, lL: [-.2, .3], kL: .75, jaw: .55 }], [1, {}]]),
    dead: keys([[0, {}], [.22, { hp: [-.15, .1, 0], sp: [-.2, 0, 0], ch: [-.25, .2, 0], hd: [-.4, .2, .2], R: [-.6, .1, .1], L: [.6, .0, .2], WR: [-1, .6, 0], WL: [1, .3, 0], lR: [.25, -.2], kR: .3, lL: [.1, .2], kL: .3, jaw: .4 }, 2],
      [.55, { hp: [.1, 0, 0], sp: [.1, 0, 0], ch: [.1, 0, 0], hd: [.2, 0, .1], R: [-.5, -.35, .2], L: [.5, -.35, .2], WR: [-.8, -.3, 0], WL: [.8, -.3, 0], lR: [-.35, -.24], kR: 2.0, fR: .9, lL: [-.35, .24], kL: 2.0, fL: .9, jaw: .2 }, 1],
      [1, { hp: [.5, 0, .06], sp: [.5, 0, 0], ch: [.45, .1, 0], hd: [.6, .1, .1], R: [-.4, -.5, .4], L: [.4, -.5, .4], WR: [-1.2, -.5, 1.2], WL: [1.2, -.5, -1.2], lR: [-.6, -.3], kR: 2.35, fR: 1.2, lL: [-.6, .3], kL: 2.35, fL: 1.2 }, 2]]),
  };
  const ease = (f, e) => e === 1 ? f * f * f : e === 2 ? 1 - (1 - f) ** 3 : e === 3 ? f : smooth(f);
  const sample = (K, p, T) => { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], f = ease(clamp((p - a[0]) / (b[0] - a[0]), 0, 1), b[2]); for (let k = 0; k < PN; k++) T[k] = lerp(a[1][k], b[1][k], f); };

  /* ---- surface detail: fine relief and sheen per material, from the bind position ---- */
  function detail(m) {
    const base = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { base(s, r);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bid; varying float vBid; varying vec3 vBP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBid=bid; vBP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vBid; varying vec3 vBP;
      float bH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float bN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float bF(vec3 p){return bN(p)*.55+bN(p*2.13+3.1)*.3+bN(p*4.7+1.7)*.15;}
      float bIs(float a){return step(abs(vBid-a),.5);}
      /* height of the fine relief, and a mask in y: x = height, y = dirt */
      vec2 bRelief(vec3 p){ float h=0.,d=0.;
        if(bIs(5.)>.5){ float a=atan(p.x,p.z)*8., row=p.y*34., o=floor(row), x=fract(a+o*.5)-.5, y=fract(row), e=y-(1.-sqrt(max(0.,1.-4.*x*x)))*.45, sc=smoothstep(0.,.14,e); h=sc*(1.-.7*y); d=1.-sc; }
        else if(bIs(2.)>.5){ float n=bF(p*42.); h=n*.22+bF(p*13.)*.2; d=smoothstep(.62,.3,bF(p*9.+4.))*.6; }
        else if(bIs(1.)>.5){ h=bF(p*60.)*.12+bF(p*17.)*.1; d=0.; }
        else if(bIs(3.)>.5){ float ln=smoothstep(.1,.02,abs(fract(bF(p*5.5)*7.)-.5)); h=bF(p*8.)*.06-ln*.5; d=ln; }
        else if(bIs(12.)>.5){ float ln=smoothstep(.11,.02,abs(fract(bF(p*6.5+9.)*6.)-.5)); h=bF(p*42.)*.15-ln*.6; d=ln*.85+smoothstep(.62,.3,bF(p*9.+4.))*.3; }
        else if(bIs(4.)>.5){ float w=sin(p.y*520.)*sin((p.x+p.z)*520.); h=w*.1+bF(p*30.)*.1; d=.3*bF(p*7.); }
        else if(bIs(6.)>.5){ float a=atan(p.x,p.z); h=bN(vec3(a*70.,p.y*9.,length(p.xz)*70.))*.5; d=h*.5; }
        else if(bIs(10.)>.5){ h=bF(p*55.)*.3; d=bF(p*12.)*.5; }
        else if(bIs(8.)>.5){ h=bN(vec3(p.x*90.,p.y*90.,p.z*6.))*.12; d=0.; }
        else if(bIs(7.)>.5){ h=bF(p*30.)*.05; d=0.; }
        return vec2(h,d); }
      vec2 gBR;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { gBR=bRelief(vBP); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); float fw=length(fwidth(vBP)); float amp=.011*smoothstep(.02,.004,fw);
        vec3 gr=sign(det)*(dFdx(gBR.x)*r1+dFdy(gBR.x)*r2); vec3 n2=abs(det)*normal-amp*gr; if(dot(n2,n2)>1e-16) normal=normalize(n2); }`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      { vec2 br=bRelief(vBP); roughnessFactor=clamp(roughnessFactor+br.y*.45-(bIs(3.)*.04),.06,1.); diffuseColor.rgb*=1.-br.y*(bIs(5.)*.6+bIs(2.)*.45+bIs(12.)*.55+bIs(4.)*.35+bIs(6.)*.4+bIs(10.)*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.3,.06),br.y*.85*bIs(3.)); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float nv2=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.); totalEmissiveRadiance+=bIs(3.)*diffuseColor.rgb*.1*pow(1.-nv2,2.)+bIs(11.)*diffuseColor.rgb*(.06+.3*pow(1.-nv2,1.5))+bIs(1.)*vec3(.5,.12,.04)*diffuseColor.rgb*pow(1.-nv2,3.)*.5; }`);
    }; m.customProgramCacheKey = () => 'bossCourt'; return m;
  }

  /* ---- the floating sash: a ribbon driven by time, trailing the body ---- */
  const SP = [[1.08, -1.0, .02], [.9, -.68, -.22], [.72, -.18, -.33], [.56, .36, -.36], [.36, .8, -.42], [0, 1.0, -.46], [-.36, .8, -.42], [-.56, .36, -.36], [-.72, -.18, -.33], [-.9, -.68, -.22], [-1.08, -1.0, .02]];
  function makeSash(low) {
    const nv = low ? 40 : 72, nu = low ? 2 : 4, n = (nu + 1) * (nv + 1), g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3), Mm = new Float32Array(n * 3), I = [], ca = H('#3fc9b4'), cb = H('#e9fff4'), cg = H('#ffd27a');
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = (j * (nu + 1) + i) * 3, e = Math.abs(i / nu - .5) * 2, w = Math.abs(j / nv * 2 - 1), c = e > .8 ? cg : mix(ca, cb, .25 + .5 * (Math.sin(j / nv * 40) * .5 + .5) * (1 - w * .5)); Cc.set(c, k); Mm.set([e > .8 ? .8 : 0, e > .8 ? .35 : .55, .12], k); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, r = q + nu + 1; I.push(q, q + 1, r, q + 1, r + 1, r); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('mre', new THREE.BufferAttribute(Mm, 3)); g.setAttribute('fuv', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('bid', new THREE.BufferAttribute(new Float32Array(n).fill(SILK), 1)); g.setIndex(I);
    g.boundingSphere = new THREE.Sphere(V(0, 1.4, 0), 3);
    const line = crv(SP, 6), cum = [0]; for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]));
    return { g, nv, nu, P, N, line, cum, len: cum[cum.length - 1], C: new Float32Array((nv + 1) * 3) };
  }

  function build(low) {
    const S = geometry(low), K = S.K, { B, list } = makeBones(S.spec), R = S.spec.R; bindPose(B);
    const M = detail(heroMaterial({ rim: '#ffe9c0', rimS: .22 })); M.envMapIntensity = .6;
    const mesh = new THREE.SkinnedMesh(S.geo, M); mesh.add(B.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.scale.setScalar(K);
    const root = new THREE.Group(); root.add(mesh);
    const SH = makeSash(low), sash = new THREE.Mesh(SH.g, M); sash.frustumCulled = false; sash.castShadow = true; mesh.add(sash);
    const cur = IDLE.slice(), T = IDLE.slice(), O = PO; let t = 0, ph = 0, deadT = 0, walk = 0, init = false, yawS = 0; const cpS = V(), cp = V();
    const tv = V(), tv2 = V(), tv3 = V(), tv4 = V(), tq = Q(), tq2 = Q(), tq3 = Q(), qI = Q(), te = new THREE.Euler(), tm = new THREE.Matrix4(), tm2 = new THREE.Matrix4();
    const arm = (s, target, sw) => { const U = B['armU' + s], l1 = R.au, l2 = R.al + .075, d0 = tv3.copy(target).sub(U.position), d = clamp(d0.length(), Math.abs(l1 - l2) + .03, (l1 + l2) * .995), cosE = clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1), el = -(PI - Math.acos(cosE)); B['armL' + s].rotation.set(el, 0, 0);
      tv4.set(0, -l1 - l2 * Math.cos(el), -l2 * Math.sin(el)).normalize(); d0.normalize(); tq.setFromUnitVectors(tv4, d0); tq2.setFromAxisAngle(d0, s === 'R' ? sw : -sw); U.quaternion.copy(tq2.multiply(tq)); };
    const aim = (s, k) => { // turn the fist (and, past its limit, the axe) so the axe points where the pose says
      tq.copy(B.hips.quaternion).multiply(B.spine.quaternion).multiply(B.chest.quaternion).multiply(B['armU' + s].quaternion).multiply(B['armL' + s].quaternion).invert(); te.set(-cur[k + 1], cur[k], cur[k + 2], 'YXZ'); tq2.setFromEuler(te); tq.multiply(tq2);
      const hand = B['hand' + s], axe = B['axe' + s], ang = 2 * Math.acos(clamp(Math.abs(tq.w), 0, 1)), lim = 1.25; if (ang <= lim) { hand.quaternion.copy(tq); axe.quaternion.identity(); } else { hand.quaternion.copy(qI).slerp(tq, lim / ang); axe.quaternion.copy(hand.quaternion).invert().multiply(tq); } };
    const footY = (s) => { const a = B['legU' + s], b = B['legL' + s], c = B['foot' + s]; for (const q of [B.hips, a, b, c]) q.updateMatrix(); tm.multiplyMatrices(B.hips.matrix, a.matrix).multiply(b.matrix).multiply(c.matrix); const y1 = tv.set(0, -.095, .2).applyMatrix4(tm).y, y2 = tv.set(0, -.095, -.07).applyMatrix4(tm).y; return Math.min(y1, y2); };
    function apply(dt) {
      const c = cur, e = (b, k) => B[b].rotation.set(c[O[k]], c[O[k] + 1], c[O[k] + 2]); e('hips', 'hp'); e('spine', 'sp'); e('chest', 'ch'); e('head', 'hd'); B.neck.rotation.set(c[O.hd] * .3, c[O.hd + 1] * .3, 0); B.head.rotation.x *= .7; B.head.rotation.y *= .7; B.jaw.rotation.x = c[O.jaw];
      B.legUR.rotation.set(c[O.lR], 0, c[O.lR + 1]); B.legUL.rotation.set(c[O.lL], 0, c[O.lL + 1]); B.legLR.rotation.x = c[O.kR]; B.legLL.rotation.x = c[O.kL]; B.footR.rotation.x = c[O.fR] - (c[O.lR] + c[O.kR] + c[O.hp]) * .92; B.footL.rotation.x = c[O.fL] - (c[O.lL] + c[O.kL] + c[O.hp]) * .92;
      B.tasR.rotation.set(Math.min(0, c[O.lR]) * .85 - c[O.hp] * .5, 0, c[O.lR + 1] * .5); B.tasL.rotation.set(Math.min(0, c[O.lL]) * .85 - c[O.hp] * .5, 0, c[O.lL + 1] * .5);
      B.hips.position.set(0, R.hip, c[O.pz]); B.hips.position.y -= Math.min(footY('R'), footY('L')) - c[O.y]; mesh.rotation.set(c[O.rx], c[O.ry], 0);
      arm('R', tv.set(c[O.R], c[O.R + 1], c[O.R + 2]), .6); arm('L', tv.set(c[O.L], c[O.L + 1], c[O.L + 2]), .6); aim('R', O.WR); aim('L', O.WL);
      for (const s of ['R', 'L']) { tv.set(0, -1, 0).applyQuaternion(B['armU' + s].quaternion); const lift = Math.max(0, Math.asin(clamp(tv.y, -1, 1)) + .72) * .5; B['pau' + s].rotation.set(-tv.z * .35, 0, s === 'R' ? -lift : lift); }
      ribbon(dt);
    }
    function ribbon(dt) {
      // where the chest is, and how it leans, in the mesh's own space
      tq.copy(B.hips.quaternion); cp.copy(B.hips.position).add(tv.set(0, R.sp, 0).applyQuaternion(tq)); tq.multiply(B.spine.quaternion); cp.add(tv.set(0, R.ch, 0).applyQuaternion(tq)); tq.multiply(B.chest.quaternion);
      const ry = cur[O.ry]; if (!init) { cpS.copy(cp); yawS = ry; init = true; } const f = 1 - Math.exp(-3.2 * dt); cpS.lerp(cp, f); yawS += (ry - yawS) * (1 - Math.exp(-5 * dt)); const lag = clamp(ry - yawS, -2.2, 2.2), calm = deadT > 0 ? Math.max(0, 1 - deadT / 1.8) : 1, drop = 1 - calm;
      const { nv, nu, P, N, line, cum, len, C: CL } = SH, n = line.length - 1; let li = 0;
      for (let j = 0; j <= nv; j++) {
        const s = j / nv, w = Math.abs(s * 2 - 1), w2 = w * w, side = s < .5 ? 1 : -1, d = s * len; while (li < n - 1 && cum[li + 1] < d) li++; const lf = (d - cum[li]) / (cum[li + 1] - cum[li]), a = line[li], b = line[li + 1];
        tv.set(lerp(a[0], b[0], lf), lerp(a[1], b[1], lf), lerp(a[2], b[2], lf)); const phs = t * 2.1 - w * 7 + side * .8, amp = (.012 + .12 * w2 * w) * calm;
        tv.x += Math.sin(phs) * amp * .8 + side * Math.sin(t * .8 + side) * .06 * w2 * calm; tv.z += Math.cos(phs * 1.27 + 1) * amp * 1.2 - (walk * .22 + Math.abs(lag) * .12) * w2; tv.y += Math.sin(t * 1.1 + side * 1.3) * .07 * w2 * calm + Math.sin(t * 1.6) * .012 - drop * (.25 + .3 * w2);
        tq2.copy(qI).slerp(tq, 1 - w2 * .8); tv.applyQuaternion(tq2); if (lag) { const an = -lag * w2 * .9, cs = Math.cos(an), sn = Math.sin(an), x = tv.x; tv.x = x * cs + tv.z * sn; tv.z = -x * sn + tv.z * cs; }
        tv.x += lerp(cp.x, cpS.x, w2); tv.y += lerp(cp.y, cpS.y, w2); tv.z += lerp(cp.z, cpS.z, w2); if (tv.y < .04) tv.y = .04; CL[j * 3] = tv.x; CL[j * 3 + 1] = tv.y; CL[j * 3 + 2] = tv.z;
      }
      for (let j = 0; j <= nv; j++) {
        const s = j / nv, w = Math.abs(s * 2 - 1), j0 = Math.max(0, j - 1) * 3, j1 = Math.min(nv, j + 1) * 3; tv2.set(CL[j1] - CL[j0], CL[j1 + 1] - CL[j0 + 1], CL[j1 + 2] - CL[j0 + 2]).normalize();
        tv3.set(0, 0, 1).cross(tv2); if (tv3.lengthSq() < .01) tv3.set(1, 0, 0); tv3.normalize(); const tw = (Math.sin(t * 1.3 - s * 13) * .9 * w + Math.sin(s * 9) * .5) * (.4 + .6 * calm) + 1.1 * (1 - w) * (1 - w); tv3.applyAxisAngle(tv2, tw); tv4.crossVectors(tv2, tv3);
        const wid = .066 * (1 - .5 * w * w * w) * (1 + .25 * Math.sin(s * 23 + t));
        for (let i = 0; i <= nu; i++) { const k = (j * (nu + 1) + i) * 3, x = (i / nu - .5) * 2, cup = (1 - x * x) * .02; P[k] = CL[j * 3] + tv3.x * x * wid + tv4.x * cup; P[k + 1] = CL[j * 3 + 1] + tv3.y * x * wid + tv4.y * cup; P[k + 2] = CL[j * 3 + 2] + tv3.z * x * wid + tv4.z * cup; N[k] = tv4.x - tv3.x * x * .4; N[k + 1] = tv4.y - tv3.y * x * .4; N[k + 2] = tv4.z - tv3.z * x * .4; }
      }
      SH.g.attributes.position.needsUpdate = true; SH.g.attributes.normal.needsUpdate = true;
    }
    function update(dt, u) {
      if (u.dead && deadT >= 2) return; t += dt; let rate = 9; const mv = u.dead ? 0 : (u.mv || 0), a = u.dead ? null : u.act, K = a && MOVES[a.n];
      T.set(IDLE);
      if (u.dead) { deadT = Math.min(2, deadT + dt); sample(MOVES.dead, Math.min(1, deadT / 1.75), T); rate = 30; }
      else {
        deadT = 0; const br = Math.sin(t * 1.5), sw = Math.sin(t * .55);
        if (K) { sample(K, clamp(a.t / a.d, 0, 1), T); rate = 26; }
        else { T[O.ch] += br * .028; T[O.sp] += br * .012; T[O.R + 1] += br * .014; T[O.L + 1] += br * .016; T[O.hd] -= br * .02; T[O.hd + 1] += Math.sin(t * .42) * .16; T[O.hp + 2] += sw * .022; T[O.sp + 2] -= sw * .03; T[O.lR + 1] += sw * .02; T[O.lL + 1] += sw * .02; T[O.WR + 1] += Math.sin(t * .9) * .04; T[O.WL] += Math.sin(t * .7) * .05; }
        if (mv > .2 && (!K || a.n === 'atk')) { // heavy walk: long strides, the trunk counter-swings
          ph += dt * mv * 1.62 / (S.K / 2.5); const A = clamp(mv / 3.2, .25, 1), sn = Math.sin(ph), cs = Math.cos(ph), leg = (q, o) => { const si = Math.sin(ph + o), co = Math.cos(ph + o); T[O['l' + q]] = -si * .5 * A - .1; T[O['k' + q]] = (.18 + Math.max(0, co) * 1.05) * A; T[O['f' + q]] = clamp(si * .35, -.2, .4) * A; }; leg('R', 0); leg('L', PI); T[O.lR + 1] = -.13; T[O.lL + 1] = .13;
          if (!K) { T[O.hp + 1] = sn * .2 * A; T[O.hp + 2] = cs * .04 * A; T[O.hp] = .06; T[O.sp] = .08; T[O.ch] = .08; T[O.ch + 1] = -sn * .34 * A; T[O.hd + 1] = sn * .1 * A; T[O.R + 2] += sn * .16 * A; T[O.L + 2] -= sn * .16 * A; T[O.R + 1] += Math.abs(cs) * .03; T[O.L + 1] += Math.abs(cs) * .03; } rate = 14;
        }
      }
      walk += ((mv > .2 ? Math.min(1, mv / 4) : 0) - walk) * (1 - Math.exp(-4 * dt));
      if (Math.abs(T[O.ry]) < 1e-4 && Math.abs(cur[O.ry]) > PI) { const k = Math.round(cur[O.ry] / TAU) * TAU; cur[O.ry] -= k; yawS -= k; }
      const f = 1 - Math.exp(-rate * dt); for (let i = 0; i < PN; i++) cur[i] += (T[i] - cur[i]) * f; apply(dt);
    }
    apply(0);
    return { root, mats: [M], update };
  }
  return { name: 'Mighty Miracle God', h: HEIGHT, build };
})();
