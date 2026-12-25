/* ============================================================
   OX-HEAD, gaoler of the underworld: boss of the Court of the Ten Kings.
   A gaunt ash-grey giant with an ox's head: broad chipped horns hung with
   paper talismans, a magistrate's half-robe off one shoulder, rusted chain
   and plate, a ledger of names and a ring of keys, a great steel trident,
   and pale green fire in the eye sockets and behind the ribs.
   One skinned mesh (sculpted at hero scale, shown at SC) plus two small
   flame meshes. Everything is posed from the unit: two-bone IK for the
   limbs, so the trident butt, the hooves and the hands land where the
   move says they land.
   ============================================================ */
BOSSES.hell = (() => {
  const SC = 2.8, RG = { hip: .94, sp: .13, ch: .25, nk: .2, hd: .07, sh: .36, shY: .15, au: .37, al: .34, hx: .16, lu: .43, ll: .41, head: 1 };
  const HY = RG.hip + RG.sp + RG.ch + RG.nk + RG.hd, CY = RG.hip + RG.sp + RG.ch, FS = 2.4, GX = .02, GY = -.07 * FS, NCH = 10, CSEG = .22, TBUTT = 1.0, TTIP = 1.61;
  const CAV = [-.02, CY - .15, .15];                       // the furnace behind the ribs (bind space)
  const UV = { skirt: [.004, .004, .996, .496], flap: [.004, .504, .496, .996], tal: [.504, .504, .676, .996], label: [.704, .504, .996, .756] };

  /* ---------- colour ---------- */
  const h0 = H('#1f1d23'), h1 = H('#5d5a57'), h2 = H('#96918a'), hm = H('#34313a'), pale = H('#b3a892'), dark = H('#141213'), soot = H('#0d1512'), glow = H('#6dffae');
  const hideAt = (x, y, z, ny) => { const t = clamp(ny * .5 + .5, 0, 1), n = noise3(x * 6.5, y * 6.5, z * 6.5), f = noise3(x * 36, y * 36, z * 36); let c = t < .5 ? mix(h0, h1, smooth(t * 2)) : mix(h1, h2, smooth(t * 2 - 1)); c = mix(c, hm, smooth((n - .46) / .2) * .7); const k = .8 + f * .4; return [c[0] * k, c[1] * k, c[2] * k]; };
  const bodyC = (x, y, z, nx, ny, nz) => { let c = hideAt(x, y, z, ny); const d = Math.hypot(x - CAV[0], (y - CAV[1]) * 1.05, z - CAV[2]), s = smooth((.21 - d) / .08), g = smooth((.15 - d) / .05); c = mix(c, soot, s * .85); c = mix(c, glow, g * .5); return [c[0], c[1], c[2], g * 1.1]; };
  const headC = (x, y, z, nx, ny, nz) => {
    const ly = y - HY, lz = z - .012; let c = hideAt(x, y, z, ny);
    c = mix(c, pale, smooth((lz - .17) / .13) * smooth((.12 - ly) / .1) * .6);                                            // pale muzzle
    c = mix(c, dark, smooth((lz - .345) / .03) * smooth((ly + .1) / .03) * smooth((.085 - Math.abs(x)) / .03) * .92);       // wet nose
    const ed = Math.hypot(Math.abs(x) - .095, (ly - .112) * 1.3, lz - .118), so = smooth((.056 - ed) / .026); c = mix(c, soot, so);   // eye sockets
    const mo = smooth((-.04 - ly) / .02) * smooth((-ny - .25) / .4) * smooth((.085 - Math.abs(x)) / .02) * smooth((lz - .04) / .05) * smooth((.36 - lz) / .03); c = mix(c, [.1, .015, .02], mo);
    const ear = smooth((Math.abs(x) - .2) / .04) * smooth((nz - .2) / .5); c = mix(c, [.2, .1, .1], ear * .6);
    return [c[0], c[1], c[2], so * .9];
  };
  const jawC = (x, y, z, nx, ny, nz) => { const ly = y - HY - .02, lz = z - .042; let c = hideAt(x, y, z, ny); c = mix(c, pale, smooth((lz - .12) / .12) * .5); const mo = smooth((ny - .45) / .3) * smooth((.07 - Math.abs(x)) / .02) * smooth((lz - .0) / .05) * smooth((ly + .1) / .04); return mix(c, [.11, .02, .025], mo); };
  const HIDE = M(bodyC, .76), HEADM = M(headC, .74), JAWM = M(jawC, .74);
  const i0 = H('#1d1e24'), i1 = H('#5a5f6b'), r0 = H('#3d2012'), r1 = H('#7c4826');
  const ironC = (x, y, z, nx, ny) => { const n = noise3(x * 13, y * 13, z * 13) * .62 + noise3(x * 41, y * 41, z * 41) * .38, c = mix(i0, i1, smooth(ny * .6 + .45)), r = mix(r0, r1, noise3(x * 27 + 9, y * 27, z * 27)); return mix(c, r, smooth((n - .5) / .2) * .6); };
  const IRONM = M(ironC, .5, .3), IRONG = M((u, v, x, y, z) => ironC(x, y, z, 0, .2), .5, .3);   // metal stays at .3: above that the hero material lights small parts from behind and they glitter
  const s0 = H('#4f5866'), s1 = H('#aab6c4'), s2 = H('#e9f1f6');
  const STEELM = M((x, y, z, nx, ny, nz) => { const n = noise3(x * 19, y * 19, z * 19), e = smooth(Math.abs(nx) * 1.5 - .5); let c = mix(s0, s1, smooth(n * 1.3 - .1)); c = mix(c, s2, e * .6); return mix(c, r0, smooth((noise3(x * 9, y * 9 + 3, z * 9) - .62) / .12) * .5); }, .3, .3);
  const c0 = H('#2c0b0f'), c1 = H('#6c2222'), c2 = H('#93503f'), trim = H('#6a5430');
  const robeC = (x, y, z, nx, ny, nz) => { const n = noise3(x * 5, y * 5, z * 5), f = noise3(x * 50, y * 14, z * 50); let c = mix(c0, c1, smooth(ny * .5 + .62)); c = mix(c, c2, smooth((n - .45) / .3) * .6); const k = .82 + f * .3; return [c[0] * k, c[1] * k, c[2] * k]; };
  const ROBEM = M(robeC, .88), CLOTH = (lo) => M((u, v) => { const k = lerp(1, lo, smooth(v * 1.6 - .5)); return [k, k * .97, k * .95]; }, .9);
  const hr0 = H('#15110f'), hr1 = H('#4b4034'), hr2 = H('#c9bd9e');
  const HORNM = M((x, y, z) => { const a = Math.abs(x), t = smooth((a - .2) / .45), k = .82 + .18 * Math.sin(a * 120 + noise3(x * 8, y * 8, z * 8) * 5) + (noise3(x * 30, y * 30, z * 30) - .5) * .3, c = t < .5 ? mix(hr0, hr1, t * 2) : mix(hr1, hr2, t * 2 - 1); return [c[0] * k, c[1] * k, c[2] * k]; }, .42, .05);
  const HAIRM = M(hairC('#09080b', '#26232a', '#77767e'), .6), BEARD = M(hairC('#4d4a48', '#aaa497', '#e6e0d0'), .7), HOOF = S('#0c0b0d', '#2a2729', '#57524f', .38);
  const LEATHER = S('#150f0c', '#3a281d', '#6b4c33', .7), WOOD = M((u, v, x, y, z) => { const k = .7 + noise3(x * 60, y * 6, z * 60) * .5; return [.085 * k, .05 * k, .035 * k]; }, .62, .05);
  const EMBER = M((x, y, z) => { const n = noise3(x * 22, y * 22, z * 22), g = smooth((n - .42) / .2); const c = mix(soot, glow, g * .8); return [c[0], c[1], c[2], .3 + g * 1.6]; }, .8);
  const PAPER = M('#ffffff', .92), BLACK2 = S('#07070a', '#17161c', '#3b3a46', .42), JADE = M('#5fae8a', .22, .05, .35);

  /* ---------- geometry helpers ---------- */
  // a chain link: an oval ring whose long axis is t and whose width runs along w
  const link = (b, c, t, w, R1, R2, r, o = {}) => { const n = [t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]]; return grid(b, o.nu || 10, o.nv || 5, (u, v) => { const a = u * TAU, q = v * TAU, ca = Math.cos(a), sa = Math.sin(a), cq = Math.cos(q), sq = Math.sin(q), P = typeof c === 'function' ? c() : { c, t, w, n }, k = 1 + r * cq / Math.hypot(R1 * ca, R2 * sa) * 0; return [0, 1, 2].map(i => P.c[i] + P.t[i] * ca * (R1 + r * cq) + P.w[i] * sa * (R2 + r * cq) + P.n[i] * r * sq * k); }, o.m || IRONG, { wrap: 1, w: o.w }); };
  const quad = (b, f, uv, nu, nv, m = PAPER) => grid(b, nu, nv, f, m, { uv });

  function def(low) {
    const D = low ? .6 : 1, L = [], gn = (n) => Math.max(3, Math.round(n * D));
    /* --- flesh --- */
    const body = sdf([
      E('hips', [0, .02, -.01], [.21, .14, .16]), ...mirror([E('hips', [-.1, -.03, -.09], [.11, .12, .1])]),
      C('spine', [0, -.03, -.03], [0, .15, -.04], .13, .15), E('spine', [0, .02, .055], [.125, .13, .07]),
      E('chest', [0, 0, -.02], [.3, .22, .2]), E('chest', [0, .22, -.13], [.24, .15, .18]),
      ...mirror([E('chest', [-.15, .1, .12], [.16, .1, .085], { rot: [0, 0, -.15] }), C('chest', [-.1, .2, -.06], [-.3, .17, -.03], .1, .09), E('chest', [-.25, -.03, -.08], [.09, .2, .12]), E('chest', [-.17, .05, -.17], [.1, .13, .05], { rot: [0, .3, .25] })]),
      C('neck', [0, -.1, -.05], [0, .14, 0], .165, .13), E('neck', [0, -.04, .1], [.055, .14, .07]),
      ...mirror([C('neck', [-.07, -.12, .03], [-.05, .1, .07], .04, .032)]),
      E('chest', CAV.map((v, i) => v - [0, CY, 0][i]), [.13, .125, .13], { neg: 1, s: .03 }),
    ], HIDE, { k: .04, cell: .034 });
    const ribs = [], rib = (i, s) => tube('chest', [[s * .265, -.035 - i * .056, .0], [s * .225, -.06 - i * .058, .12], [s * .125, -.075 - i * .06, .185], [s * (.02 + i * i * .012) - .02 * (1 - Math.abs(s) * 0), -.062 - i * .05, .205 - i * .014]], .025, .02, 2);
    for (let i = 0; i < 4; i++) ribs.push(...rib(i, -1), ...rib(i, 1));
    for (let i = 0; i < 7; i++) ribs.push(E(i < 3 ? 'spine' : 'chest', [0, i < 3 ? -.02 + i * .075 : -.19 + (i - 3) * .08, i < 3 ? -.185 : -.225 - (i - 3) * .02 + (i === 6 ? .02 : 0)], [.03, .034, .03]));
    const ribL = sdf([...ribs, C('chest', [-.012, .03, .2], [-.018, -.075, .212], .036, .026), ...mirror([C('chest', [-.04, .2, .1], [-.26, .2, .06], .022, .018)])], M((x, y, z, nx, ny) => { const c = hideAt(x, y, z, ny); return mix(c, pale, .22); }, .7), { k: .012, cell: .0225 });
    const core = sdf([E('chest', [CAV[0], -.16, .045], [.12, .12, .075])], EMBER, { cell: .04, noAO: 1 });
    const arms = sdf(mirror([
      E('armUR', [-.01, -.03, 0], [.125, .14, .125]), C('armUR', [0, -.05, 0], [0, -.37, 0], .088, .068), E('armUR', [0, -.19, .042], [.072, .12, .072]), E('armUR', [0, -.17, -.046], [.074, .13, .068]),
      E('armLR', [0, 0, -.02], [.064, .06, .07]), C('armLR', [0, -.02, 0], [0, -.13, 0], .07, .09), C('armLR', [0, -.13, 0], [0, -.33, 0], .09, .06), E('armLR', [-.025, -.11, .02], [.06, .1, .06]),
    ]), HIDE, { k: .032, cell: .035 });
    const legsL = sdf(mirror([
      C('legUR', [0, .03, 0], [0, -.2, .02], .135, .125), C('legUR', [0, -.2, .02], [0, -.43, 0], .125, .085), E('legUR', [0, -.16, .058], [.092, .16, .078]), E('legUR', [0, -.2, -.05], [.088, .15, .07]),
      E('legLR', [0, 0, .03], [.07, .066, .06]), C('legLR', [0, 0, 0], [0, -.15, -.025], .08, .087), C('legLR', [0, -.15, -.025], [0, -.38, 0], .087, .052), E('legLR', [0, -.13, -.052], [.064, .12, .064]),
      C('footR', [0, .04, 0], [0, -.005, .03], .056, .07),
    ]), HIDE, { k: .035, cell: .037 });
    const hoof = sdf(mirror([E('footR', [-.05, -.012, .085], [.058, .058, .1]), E('footR', [.05, -.012, .085], [.058, .058, .1]), E('footR', [0, -.016, -.012], [.086, .048, .066]), E('footR', [-.05, .02, -.06], [.02, .03, .02]), E('footR', [.05, .02, -.06], [.02, .03, .02])]), HOOF, { k: .012, cell: .029, noAO: 1, cut: [[0, -1, 0, -.001]] });
    /* --- the head --- */
    const head = sdf([
      E('head', [0, .11, -.03], [.142, .128, .155]), E('head', [0, .2, -.03], [.12, .058, .1]), C('head', [0, .085, .1], [0, .0, .3], .088, .074), C('head', [0, .135, .12], [0, .05, .31], .05, .042), E('head', [0, -.018, .335], [.096, .07, .066]), E('head', [0, -.064, .3], [.082, .04, .064]),
      ...[.19, .225, .26].map((z, i) => C('head', [-.065, .112 - i * .03, z], [.065, .112 - i * .03, z], .017, .017, { s: .012 })),
      ...mirror([C('head', [-.02, .182, .132], [-.165, .146, .06], .05, .04), E('head', [-.118, .058, .06], [.05, .056, .09]), C('head', [-.1, .074, .135], [-.155, .09, -.02], .03, .028), E('head', [-.096, .142, .13], [.046, .017, .034], { rot: [0, 0, -.3] }), E('head', [-.097, .079, .14], [.036, .012, .022]),
        E('head', [-.052, -.004, .38], [.036, .03, .03]), E('head', [-.096, .112, .132], [.033, .023, .034], { neg: 1, s: .016 }), E('head', [-.115, -.008, .2], [.03, .042, .085], { neg: 1, s: .045 }), E('head', [-.14, .13, -.01], [.03, .045, .05], { neg: 1, s: .04 }),
        E('head', [-.046, -.008, .408], [.02, .023, .022], { neg: 1, s: .01 }), E('head', [-.24, .075, -.075], [.12, .032, .062], { rot: [0, .35, .7] }), E('head', [-.258, .062, -.05], [.085, .02, .042], { rot: [0, .35, .7], neg: 1, s: .015 }), E('head', [-.34, .03, -.1], [.03, .03, .05], { neg: 1, s: .01 })]),
    ], HEADM, { k: .036, cell: .0198 });
    const jaw = sdf([C('jaw', [0, -.065, .0], [0, -.105, .235], .072, .056), E('jaw', [0, -.116, .268], [.064, .036, .05]), E('jaw', [0, -.082, .3], [.058, .024, .03]), ...mirror([E('jaw', [-.086, -.03, -.025], [.044, .072, .06])])], JAWM, { k: .035, cell: .025 });
    const teeth = sdf([...[-2.5, -1.5, -.5, .5, 1.5, 2.5].map(i => E('jaw', [i * .017, -.052, .292 - Math.abs(i) * .008], [.0095, .02, .009]))], M('#b8ad8c', .4), { k: .003, cell: .011, noAO: 1 });
    const beard = sdf([...lock('jaw', [[0, -.14, .255], [0, -.26, .25], [.01, -.42, .2]], .036), ...lock('jaw', [[-.03, -.135, .24], [-.045, -.22, .23], [-.04, -.31, .2]], .022), ...lock('jaw', [[.03, -.135, .24], [.05, -.21, .23], [.055, -.29, .205]], .022)], BEARD, { k: .012, cell: .02, noAO: 1 });
    // horns: the right one whole, the left one snapped short
    const hornR = tube('head', [[-.13, .19, -.05], [-.27, .21, -.09], [-.44, .245, -.1], [-.59, .335, -.045], [-.655, .47, .055], [-.61, .61, .15]], .074, .011, 4);
    const hornL = tube('head', [[.13, .19, -.05], [.27, .21, -.09], [.44, .245, -.1], [.555, .31, -.06]], .074, .05, 4);
    const horns = sdf([...hornR, ...hornL, E('head', [.585, .345, -.05], [.05, .04, .06], { neg: 1, s: .006, rot: [0, 0, .5] }), E('head', [.55, .27, -.02], [.03, .03, .03], { neg: 1, s: .004 }), E('head', [-.36, .285, -.06], [.04, .022, .03], { neg: 1, s: .005 }), E('head', [-.52, .25, -.1], [.03, .03, .035], { neg: 1, s: .005 }), E('head', [.33, .18, -.05], [.035, .022, .03], { neg: 1, s: .005 }), E('head', [-.66, .5, .02], [.02, .035, .02], { neg: 1, s: .004 })], HORNM, { k: .012, cell: .026, noAO: 1 });
    const cap = sdf([B('head', [0, .258, -.03], [.07, .034, .082], .026), B('head', [0, .322, -.092], [.064, .056, .036], .02), ...mirror([B('head', [-.14, .3, -.125], [.085, .022, .011], .01, { rot: [0, .25, .12] })])], BLACK2, { k: .01, cell: .021, noAO: 1 });
    const mane = sdf([...[[.36, -.21, .46, -.28], [.3, -.27, .37, -.35], [.21, -.3, .26, -.38], [.11, -.3, .14, -.375], [.01, -.285, .03, -.355]].flatMap(([y, z, y2, z2], i) => lock('chest', [[0, y, z], [(i % 2 ? .02 : -.02), (y + y2) / 2 + .03, (z + z2) / 2 - .02], [0, y2 - .07, z2 - .0]], .034)), ...lock('neck', [[0, .1, -.13], [0, .16, -.2], [0, .08, -.25]], .036), ...lock('head', [[0, .2, -.15], [0, .2, -.22], [0, .12, -.25]], .034)], HAIRM, { k: .012, cell: .028, noAO: 1 });
    const fur = sdf(mirror([...[0, 1, 2].flatMap(i => { const a = i * 2.1 + 1.05, s = Math.sin(a), c = Math.cos(a); return lock('legLR', [[s * .05, -.33, c * .05 - .005], [s * .085, -.385, c * .08 - .01], [s * .08, -.455, c * .075 - .012]], .03); }), ...lock('armLR', [[0, -.02, -.07], [0, -.06, -.12], [0, -.14, -.11]], .028)]), HAIRM, { k: .012, cell: .028, noAO: 1 });
    const tail = sdf([0, 1, 2, 3].map(i => C('tl' + i, [0, 0, 0], [0, -.12, 0], .03 - i * .004, .026 - i * .004)), HIDE, { k: .02, cell: .026, sig: .05, noAO: 1 });
    const tuft = sdf([...lock('tl3', [[0, -.1, 0], [0, -.18, .01], [0, -.3, 0]], .05), ...lock('tl3', [[0, -.1, 0], [.03, -.17, -.02], [.04, -.25, -.02]], .032)], HAIRM, { k: .012, cell: .027, noAO: 1 });
    /* --- robe, half worn: the left side up over the shoulder, the right side fallen at the hip --- */
    const robe = sdf([
      E('chest', [0, 0, -.02], [.322, .242, .222]), E('chest', [.15, .1, .12], [.182, .122, .107], { rot: [0, 0, .15] }), C('chest', [.1, .2, -.06], [.3, .17, -.03], .122, .112), E('chest', [.25, -.03, -.08], [.112, .222, .142]), E('chest', [0, .22, -.13], [.262, .172, .2]),
      C('spine', [0, -.03, -.03], [0, .15, -.04], .158, .176), E('spine', [0, .02, .05], [.152, .15, .1]), E('chest', [.33, .15, 0], [.13, .12, .13]),
      ...tube('chest', [[.24, .27, .06], [.2, .1, .2], [.16, -.1, .2], [.13, -.3, .13]], .024, .02, 3), ...tube('chest', [[.3, .2, .08], [.29, .0, .15], [.25, -.2, .13], [.2, -.33, .1]], .022, .02, 3), ...tube('chest', [[.22, .3, -.1], [.2, .1, -.24], [.17, -.1, -.22], [.14, -.3, -.15]], .024, .02, 3), ...tube('chest', [[.32, .2, -.06], [.32, 0, -.14], [.27, -.2, -.14]], .02, .02, 3),
    ], ROBEM, { k: .03, cell: .036, cut: [[-.98, .2, 0, .142], [0, -1, 0, -1.015]] });
    const SK = cloth({ top: [.225, .18], bot: [.37, .34], len: .66, pow: .72, folds: 6, amp: .065, slit: .34, turn: -.62, y: .06, rag: .1, nu: gn(50), nv: gn(12), uv: UV.skirt, m: CLOTH(.5) });
    const flap = cloth({ top: [.245, .2], bot: [.33, .3], len: .36, pow: .6, folds: 5, amp: .09, slit: 2.2, turn: 1.3, y: .11, rag: .12, nu: gn(22), nv: gn(7), uv: UV.flap, m: CLOTH(.62) });
    const sleeve = grid('armUL', gn(26), gn(8), (u, v) => { const a = u * TAU, pl = 1 + .11 * v * (Math.cos(a * 5) + .4 * Math.cos(a * 11 + 1)), r = lerp(.17, .185, Math.pow(v, 1.3)) * pl * (1 + .05 * smooth((v - .93) / .05)), len = .4 * (1 + .12 * (noise3(u * 22, 5, 2) - .5) * smooth(v * 3 - 2)), dr = .2 * v * v * Math.max(0, -Math.cos(a - .4)); return [Math.sin(a) * r * .95 - .01, .1 - v * len - dr * .3, Math.cos(a) * r - dr * .2]; }, CLOTH(.6), { wrap: 1, uv: UV.flap, flip: 1, w: (u, v) => [['chest', .45 * (1 - smooth(v * 2.5))], ['armUL', 1 - .45 * (1 - smooth(v * 2.5))]] });
    /* --- iron --- */
    const iron = sdf([
      // one pauldron of three lames, right shoulder
      E('armUR', [-.045, .04, 0], [.175, .105, .175], { rot: [0, 0, .5] }), T('armUR', [-.02, -.0, 0], .158, .014, { rot: [0, 0, .5], s: .004 }), E('armUR', [-.05, -.06, 0], [.15, .07, .155], { rot: [0, 0, .35], s: .005 }), T('armUR', [-.03, -.092, 0], .136, .013, { rot: [0, 0, .35], s: .004 }), E('armUR', [-.045, -.135, 0], [.128, .06, .135], { rot: [0, 0, .25], s: .005 }), T('armUR', [-.03, -.165, 0], .116, .012, { rot: [0, 0, .25], s: .004 }),
      ...[-1, 0, 1].map(i => E('armUR', [-.15 + Math.abs(i) * .03, .1 - Math.abs(i) * .015, i * .1], .02, { s: .004 })), C('armUR', [-.1, .12, 0], [-.19, .24, 0], .045, .012, { s: .01 }),
      // manacles
      ...mirror([C('armLR', [0, -.25, 0], [0, -.32, 0], .085, .08, { s: .004 }), T('armLR', [0, -.245, 0], .084, .014, { s: .004 }), T('armLR', [0, -.325, 0], .078, .014, { s: .004 }), E('armLR', [-.088, -.285, 0], [.024, .032, .032], { s: .004 })]),
      // the padlock where the chest chain crosses
      B('chest', [-.015, .055, .234], [.044, .05, .02], .012), T('chest', [-.015, .11, .232], .027, .0105, { rot: [1.57, 0, 0], s: .003 }),
      // horn bands
      T('head', [-.29, .213, -.093], .071, .016, { rot: [0, 0, 1.45], s: .004 }), T('head', [-.47, .262, -.092], .058, .014, { rot: [0, 0, 1.15], s: .004 }), T('head', [.33, .22, -.095], .068, .016, { rot: [0, 0, -1.42], s: .004 }),
    ], IRONM, { k: .01, cell: .029, noAO: 1 });
    const iron2 = sdf([
      // belt plates, buckle and the ring it hangs things from
      B('hips', [0, .1, .168], [.075, .068, .02], .014), ...mirror([B('hips', [-.145, .1, .125], [.045, .052, .015], .012, { rot: [0, -.72, 0] }), B('hips', [-.215, .1, 0], [.015, .05, .05], .012), B('hips', [-.13, .1, -.13], [.05, .05, .015], .012, { rot: [0, .6, 0] })]),
      T('hips', [0, .1, .19], .034, .0125, { rot: [1.57, 0, 0], s: .003 }),
      // greaves and ankle irons
      ...mirror([E('legLR', [0, -.19, .05], [.068, .14, .045]), E('legLR', [0, .0, .068], [.062, .062, .036], { s: .006 }), T('legLR', [0, -.3, -.005], .066, .0125, { s: .004 }), T('legLR', [0, -.352, 0], .064, .02, { s: .004 })]),
      // the weight on the end of the chain
      E('ch' + (NCH - 1), [0, -.3, 0], [.07, .09, .07]), ...[0, 1, 2, 3].map(i => C('ch' + (NCH - 1), [Math.sin(i * 1.57) * .05, -.32, Math.cos(i * 1.57) * .05], [Math.sin(i * 1.57) * .13, -.36, Math.cos(i * 1.57) * .13], .028, .006, { s: .006 })), C('ch' + (NCH - 1), [0, -.36, 0], [0, -.45, 0], .032, .006, { s: .006 }),
    ], IRONM, { k: .012, cell: .032, noAO: 1 });
    const rings = sdf([T('nr', [0, -.045, 0], .042, .0105, { rot: [1.57, 0, 0] }), T('keys', [0, -.07, 0], .068, .0125, { rot: [1.57, 0, 0] }),
      ...[-1.5, -.5, .5, 1.5].flatMap((i, j) => { const x = i * .038, y0 = -.145, y1 = -.34 - (j % 2) * .04, z = (j % 2 ? .014 : -.014); return [T('keys', [x, y0 + .012, z], .024, .01, { rot: [1.57, 0, 0], s: .003 }), C('keys', [x, y0 - .012, z], [x, y1, z], .0115, .0115, { s: .003 }), B('keys', [x + .022, y1 + .035, z], [.02, .026, .008], .005, { s: .003 }), B('keys', [x + .018, y1 + .095, z], [.014, .012, .008], .004, { s: .003 })]; }),
      T('tri', [0, 0, .845], .05, .012, { rot: [1.57, 0, 0] })], M((x, y, z, nx, ny) => { const c = ironC(x, y, z, nx, ny); return mix(c, H('#8a7440'), .25); }, .55, .3), { k: .004, cell: .0175, noAO: 1 });
    const belt = sdf([T('hips', [0, .1, 0], .2, .052, { sq: 1.28 }), C('led', [0, 0, 0], [0, -.05, 0], .012, .012), C('keys', [0, .02, 0], [0, -.01, 0], .012, .012), ...mirror([T('armUR', [0, -.3, 0], .078, .012)])], LEATHER, { k: .01, cell: .034, noAO: 1 });
    /* --- ledger of names --- */
    const bk0 = H('#0b0d16'), bk1 = H('#262c46'), pg = H('#b9a77c'), book = sdf([B('led', [0, -.165, 0], [.082, .108, .036], .008)], M((x, y, z, nx, ny, nz) => { const edge = Math.max(nx - .6, Math.abs(ny) - .6) > 0 && Math.abs(nz) < .5; if (edge) { const k = .75 + .25 * Math.sin(z * 700); return [pg[0] * k, pg[1] * k, pg[2] * k]; } return mix(bk0, bk1, smooth(ny * .5 + .6) * (.7 + .3 * noise3(x * 30, y * 30, z * 30))); }, .6), { cell: .026, noAO: 1 });
    const label = quad('led', (u, v) => [lerp(-.05, .05, u), lerp(-.085, -.24, v), .0375], UV.label, 1, 1);
    /* --- trident --- */
    const prong = (s) => [...tube('tri', [[0, 0, 1.0], [s * .14, 0, 1.0], [s * .25, 0, 1.07], [s * .265, 0, 1.22]], .04, .03, 3), E('tri', [s * .265, 0, 1.32], [.046, .017, .16]), C('tri', [s * .265, 0, 1.22], [s * .34, 0, 1.15], .02, .004, { s: .008 })];
    const fork = sdf([C('tri', [0, 0, .86], [0, 0, 1.0], .05, .056), E('tri', [0, 0, 1.0], [.085, .05, .055]), C('tri', [0, 0, 1.0], [0, 0, 1.18], .045, .034), E('tri', [0, 0, 1.37], [.078, .022, .24]), C('tri', [0, 0, 1.2], [0, 0, 1.56], .024, .008, { s: .01 }), ...prong(-1), ...prong(1), E('tri', [0, 0, -.94], [.055, .055, .055]), C('tri', [0, 0, -.96], [0, 0, -1.03], .038, .014)], STEELM, { k: .018, cell: .026, noAO: 1 });
    const shaft = lathe('tri', [[.0, -.9], [.033, -.9], [.033, -.5], [.037, -.2], [.037, .2], [.033, .5], [.033, .86], [0, .86]], WOOD, { rot: [1.5708, 0, 0], seg: gn(10), sub: 1 });
    const bands = lathe('tri', [[.033, -.9], [.046, -.89], [.046, -.84], [.034, -.83], [.034, -.52], [.044, -.51], [.044, -.47], [.034, -.46], [.038, .28], [.046, .29], [.046, .33], [.038, .34], [.034, .7], [.046, .71], [.05, .86], [.033, .87]], IRONG, { rot: [1.5708, 0, 0], seg: gn(10), sub: 1 });
    const fs = fist(HIDE, FS); fs.cell = .03; L.push(body, ribL, core, arms, legsL, hoof, head, jaw, teeth, beard, horns, cap, mane, fur, tail, tuft, robe, SK, flap, sleeve, iron, iron2, rings, belt, book, label, fork, shaft, bands, fs);
    L.push(sdf([E('head', [0, .262, .05], [.03, .03, .012])], JADE, { cell: .012, noAO: 1 }));
    // paper talismans under the horns and one tied below the trident head
    const tal = (b, w, len, ph) => quad(b, (u, v) => [(u - .5) * w * (1 - .1 * v), -v * len, Math.sin(v * 3.3 + ph) * .014 + (u - .5) * (u - .5) * .06 - .004], UV.tal, 2, gn(6));
    L.push(tal('tal0', .085, .3, 0), tal('tal1', .075, .25, 1.7), tal('tal2', .085, .28, 3.1), tal('tal3', .07, .22, 4.4), tal('tas', .08, .34, 2.2));
    // the chain he swings: two links to a bone
    const cn = low ? 6 : 8, cv = low ? 3 : 4;
    for (let i = 0; i < NCH; i++) for (let j = 0; j < 2; j++) L.push(link('ch' + i, [0, -(j + .5) * CSEG / 2, 0], [0, 1, 0], j ? [1, 0, 0] : [0, 0, 1], .066, .04, .0135, { nu: cn, nv: cv }));
    // wraps of chain round the left forearm
    for (let i = 0; i < 3; i++) L.push(link('armLL', [0, -.07 - i * .055, 0], [Math.cos(.35), Math.sin(.35) * (i % 2 ? 1 : -1) * .5, 0].map((v, k, a) => v / Math.hypot(...a)), [0, 0, 1], .102 - i * .006, .1 - i * .006, .014, { nu: low ? 10 : 14, nv: cv }));
    // the chain across the chest, laid on the sculpted surface
    const NL = low ? 18 : 26; let path = null, F = null; const f = (x, y, z) => { F = F || [body, ribL, robe].map(l => l.f); return Math.min(F[0](x, y, z), F[1](x, y, z), F[2](x, y, z)); }, e = .006, gr = (p) => { const g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)], l = Math.hypot(...g) || 1; return g.map(v => v / l); }, snapTo = (p, off) => { for (let k = 0; k < 4; k++) { const g = gr(p), d = f(p[0], p[1], p[2]) - off; p = p.map((v, i) => v - g[i] * d); } return p; };
    const lay = () => {
      if (path) return path; const K = [[-.27, 1.56, 0], [-.16, 1.47, .19], [-.01, 1.385, .22], [.16, 1.28, .2], [.26, 1.14, .09], [.22, 1.06, -.1], [.04, 1.17, -.2], [-.15, 1.4, -.2]], n = K.length, cr = (s) => { const i = Math.floor(s), t = s - i, a = K[(i - 1 + n) % n], b = K[i % n], c = K[(i + 1) % n], d = K[(i + 2) % n], t2 = t * t, t3 = t2 * t; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)); };
      const snap = (p) => snapTo(p, .014);
      const raw = []; for (let i = 0; i <= 240; i++) raw.push(snap(cr(i / 240 * n))); const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1], raw[i][2] - raw[i - 1][2]));
      const at = (s) => { s = ((s % 1) + 1) % 1 * len[240]; let i = 1; while (i < 240 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1); return raw[i - 1].map((v, k) => lerp(v, raw[i][k], t)); };
      path = []; for (let i = 0; i < NL; i++) { const c = at(i / NL), a = at((i - .4) / NL), b = at((i + .4) / NL), t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], tl = Math.hypot(...t), nn = gr(c); t.forEach((v, k) => t[k] = v / tl); const bi = [t[1] * nn[2] - t[2] * nn[1], t[2] * nn[0] - t[0] * nn[2], t[0] * nn[1] - t[1] * nn[0]], w = i % 2 ? nn : bi, off = i % 2 ? .012 : .002; path.push({ c: [c[0] + nn[0] * off, c[1] + nn[1] * off - RG.hip, c[2] + nn[2] * off], t, w, n: [t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]], hl: len[240] / NL }); } return path;
    };
    for (let i = 0; i < NL; i++) { let wc = null; L.push(link('hips', () => lay()[i], 0, 0, low ? .072 : .052, low ? .04 : .031, low ? .013 : .0105, { nu: 6, nv: low ? 3 : 4, w: () => { if (!wc) { const y = lay()[i].c[1] + RG.hip, k = smooth((y - 1.12) / .16); wc = [['chest', k], ['spine', 1 - k]]; } return wc; } })); }
    { let cl = null; const K = [[.062, 1.03, .17], [.08, 1.1, .18], [.1, 1.2, .22], [.118, 1.3, .24], [.137, 1.4, .21], [.152, 1.5, .1], [.165, 1.575, -.03], [.165, 1.56, -.2], [.15, 1.46, -.31], [.122, 1.3, -.27], [.093, 1.15, -.21], [.068, 1.03, -.19]], n = K.length - 1, nv = low ? 22 : 33;
      const col = () => { if (cl) return cl; cl = []; for (let j = 0; j <= nv; j++) { const s = j / nv * n, i = Math.min(n - 1, Math.floor(s)), t = s - i, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n, i + 2)], t2 = t * t, t3 = t2 * t; cl.push(snapTo([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)), .012)); } return cl; };
      L.push(grid('hips', 6, nv, (u, v) => { const P = col(), j = Math.round(v * nv), c = P[j], a = P[Math.max(0, j - 1)], b = P[Math.min(nv, j + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], tl = Math.hypot(...t), nn = gr(c), bi = [(t[1] * nn[2] - t[2] * nn[1]) / tl, (t[2] * nn[0] - t[0] * nn[2]) / tl, (t[0] * nn[1] - t[1] * nn[0]) / tl], q = u * TAU, cq = Math.cos(q), sq = Math.sin(q), r = .024 * (1 - .5 * Math.pow(Math.abs(v * 2 - 1), 6)); return [c[0] + (nn[0] * cq * .5 + bi[0] * sq * 1.5) * r, c[1] + (nn[1] * cq * .5 + bi[1] * sq * 1.5) * r - RG.hip, c[2] + (nn[2] * cq * .5 + bi[2] * sq * 1.5) * r]; }, M((u, v) => { const k = .45 + .4 * smooth(Math.sin(v * 190) * 2 + .6); return [trim[0] * k, trim[1] * k * .9, trim[2] * k * .8]; }, .8, .1), { wrap: 1, w: (u, v, x) => { const y = col()[Math.round(v * nv)][1], k = smooth((y - 1.12) / .16); return [['chest', k], ['spine', 1 - k]]; } })); }
    // the phone version: coarser everywhere, least of all on the face, the ribs and the limbs
    if (low) { const keep = new Map([[head, 1.5], [jaw, 1.55], [ribL, 1.6], [body, 1.7], [arms, 1.7], [legsL, 1.7], [iron, 1.7]]); for (const l of L) if (!l.grid) l.cell *= keep.get(l) || 1.85; }
    return {
      rig: Object.assign({}, RG, { extra: [['jaw', 'head', [0, .02, .03]], ['tri', 'handR', [GX, GY, 0]], ...chainBones('ch', 'handL', [-GX, GY, 0], NCH, CSEG), ['tal0', 'head', [-.37, .165, -.095]], ['tal1', 'head', [-.535, .235, -.07]], ['tal2', 'head', [.26, .15, -.09]], ['tal3', 'head', [.41, .185, -.1]], ['nr', 'head', [0, -.04, .392]], ['keys', 'hips', [-.19, .045, .17]], ['led', 'hips', [.2, .05, .165]], ['tas', 'tri', [0, -.05, .845]], ...chainBones('tl', 'hips', [0, .0, -.17], 4, .12)] }),
      layers: L,
    };
  }

  /* ---------- painted cloth and paper (the lower right quarter of the sheet, as the hero material reads it) ---------- */
  function paint(low) {
    const Q = low ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = Q * 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, Q * 2, Q * 2); g.translate(Q, Q); g.lineCap = g.lineJoin = 'round';
    let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647, reg = (R, f) => { g.save(); g.beginPath(); g.rect(R[0] * Q - 2, R[1] * Q - 2, (R[2] - R[0]) * Q + 4, (R[3] - R[1]) * Q + 4); g.clip(); g.translate(R[0] * Q, R[1] * Q); f((R[2] - R[0]) * Q, (R[3] - R[1]) * Q); g.restore(); };
    const fill = (w, h, cs) => { const q = g.createLinearGradient(0, 0, 0, h); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); g.fillStyle = q; g.fillRect(-2, -2, w + 4, h + 4); };
    const worn = (w, h, n) => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, R = (.04 + r() * .1) * w, q = g.createRadialGradient(x, y, 0, x, y, R), d = r() < .45; q.addColorStop(0, d ? 'rgba(20,6,8,.3)' : 'rgba(214,160,132,.2)'); q.addColorStop(1, d ? 'rgba(20,6,8,0)' : 'rgba(214,160,132,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } for (let i = 0; i < n * 3; i++) { g.strokeStyle = r() < .5 ? 'rgba(30,8,10,.16)' : 'rgba(230,180,150,.1)'; g.lineWidth = 1 + r() * 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y + h * (.1 + r() * .3)); g.stroke(); } };
    const fret = (w, y, u, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; for (let x = u * .5; x < w + u; x += u * 1.25) { g.strokeRect(x - u * .5, y - u * .5, u, u); g.strokeRect(x - u * .22, y - u * .22, u * .44, u * .44); } g.beginPath(); g.moveTo(0, y - u * .8); g.lineTo(w, y - u * .8); g.moveTo(0, y + u * .8); g.lineTo(w, y + u * .8); g.stroke(); };
    reg(UV.skirt, (w, h) => { fill(w, h, ['#a04a3c', '#8a3330', '#6c2428', '#451519']); worn(w, h, 46); fret(w, h * .74, h * .075, 'rgba(196,160,92,.62)', Q / 170); g.strokeStyle = 'rgba(196,160,92,.4)'; g.lineWidth = Q / 200; for (let x = 0; x < w; x += w / 24) { g.beginPath(); g.arc(x, h * .3, h * .05, 0, 7); g.stroke(); g.beginPath(); g.arc(x, h * .3, h * .02, 0, 7); g.stroke(); } const q = g.createLinearGradient(0, h * .6, 0, h); q.addColorStop(0, 'rgba(12,8,10,0)'); q.addColorStop(1, 'rgba(12,8,10,.72)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    reg(UV.flap, (w, h) => { fill(w, h, ['#93382f', '#7c2a2a', '#5a1c20']); worn(w, h, 26); fret(w, h * .86, h * .05, 'rgba(196,160,92,.6)', Q / 170); const q = g.createLinearGradient(0, h * .5, 0, h); q.addColorStop(0, 'rgba(12,8,10,0)'); q.addColorStop(1, 'rgba(12,8,10,.5)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    reg(UV.tal, (w, h) => { fill(w, h, ['#e2cf93', '#d4bd7c', '#b3965a']); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(90,60,20,${.05 + r() * .1})`; g.beginPath(); g.arc(r() * w, r() * h, w * (.04 + r() * .14), 0, 7); g.fill(); } g.strokeStyle = 'rgba(60,36,12,.6)'; g.lineWidth = w * .05; g.strokeRect(0, 0, w, h);
      g.strokeStyle = '#b3261c'; g.lineWidth = w * .085; g.beginPath(); g.arc(w * .5, h * .1, w * .2, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * .5, h * .16); g.lineTo(w * .5, h * .86); g.stroke(); for (let i = 0; i < 4; i++) { const y = h * (.24 + i * .14); g.beginPath(); g.moveTo(w * .18, y); g.lineTo(w * .8, y + h * .015); g.lineTo(w * .24, y + h * .06); g.lineTo(w * .82, y + h * .085); g.stroke(); } g.beginPath(); g.moveTo(w * .2, h * .84); g.quadraticCurveTo(w * .5, h * .98, w * .84, h * .8); g.stroke(); g.fillStyle = '#b3261c'; g.beginPath(); g.arc(w * .5, h * .1, w * .07, 0, 7); g.fill(); });
    reg(UV.label, (w, h) => { fill(w, h, ['#d9cba0', '#c2b184']); g.strokeStyle = 'rgba(40,24,10,.7)'; g.lineWidth = w * .02; g.strokeRect(w * .05, h * .05, w * .9, h * .9); g.strokeStyle = '#17120e'; g.lineWidth = w * .028; for (let cx = 0; cx < 4; cx++) for (let i = 0; i < 9; i++) { if (cx === 3 && i > 5) continue; const x = w * (.2 + cx * .2), y = h * (.14 + i * .083); g.beginPath(); g.moveTo(x - w * (.03 + r() * .04), y); g.lineTo(x + w * (.03 + r() * .04), y + (r() - .5) * h * .03); g.stroke(); } g.fillStyle = '#b3261c'; g.fillRect(w * .7, h * .7, w * .18, w * .18); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  /* ---------- green fire: glow bodies in the sockets, the mouth and the ribcage, and tongues that lick out of them ---------- */
  function flameGeo(items) {
    const P = [], N = [], U = [], Bs = [], Dd = [], ico = new THREE.IcosahedronGeometry(1, 1), ip = ico.attributes.position;
    for (const it of items) {
      if (it.blob) { for (let i = 0; i < ip.count; i++) { const x = ip.getX(i), y = ip.getY(i), z = ip.getZ(i); P.push(it.c[0] + x * it.r[0], it.c[1] + y * it.r[1], it.c[2] + z * it.r[2]); N.push(x, y, z); U.push(x * 2, y * 2); Bs.push(...it.c); Dd.push(it.g, it.s || 0, 1); } }
      else { const n = it.n || 6, ax = it.ax, up = it.up, cv = it.cv || [0, 0, 0], row = (t) => { const c = [0, 1, 2].map(k => it.c[k] + up[k] * t + cv[k] * t * t), w = it.w * (1 - .55 * t); return [[c[0] - ax[0] * w, c[1] - ax[1] * w, c[2] - ax[2] * w], [c[0] + ax[0] * w, c[1] + ax[1] * w, c[2] + ax[2] * w]]; };
        for (let j = 0; j < n; j++) { const a = row(j / n), b = row((j + 1) / n), t0 = j / n, t1 = (j + 1) / n; for (const [p, u, v] of [[a[0], -1, t0], [a[1], 1, t0], [b[0], -1, t1], [a[1], 1, t0], [b[1], 1, t1], [b[0], -1, t1]]) { P.push(...p); N.push(0, 0, 0); U.push(u, v); Bs.push(...it.c); Dd.push(it.g, it.s || 0, 0); } } }
    }
    const g = new THREE.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); A('position', P, 3); A('normal', N, 3); A('uv', U, 2); A('aB', Bs, 3); A('aD', Dd, 3); return g;
  }
  function flameMat() {
    const U = { uT: { value: 0 }, uP: { value: new THREE.Vector3(1, 1, 0) }, uFade: { value: 1 }, uFlash: { value: 0 }, uDis: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 aB,aD; uniform float uT; uniform vec3 uP; varying vec2 vU; varying vec3 vD; varying float vR,vP;
        void main(){ float pw=aD.x<.5?uP.x:aD.x<1.5?uP.y:uP.z; vec3 p=aB+(position-aB)*(aD.z>.5?.82+.18*min(pw,2.):.45+.55*pw);
          if(aD.z<.5){ float t=uv.y; p.x+=sin(uT*5.2+t*6.+aD.y*9.)*.022*t*(.6+.4*pw); p.z+=cos(uT*4.1+t*5.+aD.y*5.)*.016*t; p.y+=sin(uT*7.+aD.y*3.)*.012*t; }
          vec4 mv=modelViewMatrix*vec4(p,1.); vR=aD.z>.5?abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz))):1.; vU=uv; vD=aD; vP=pw; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float uT,uFade; varying vec2 vU; varying vec3 vD; varying float vR,vP;
        float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
        void main(){ float a,core;
          if(vD.z>.5){ float n=n2(vU*3.+vec2(vD.y*9.,-uT*1.4)); a=pow(clamp(vR,0.,1.),1.4)*(.55+.6*n); core=a*(vD.x>.5?.5:.95); if(vD.x<.5) a*=1.5; }
          else{ float n=n2(vec2(vU.x*1.6+vD.y*13.,vU.y*3.2-uT*2.3))*.65+n2(vec2(vU.x*3.1+vD.y*5.,vU.y*7.-uT*3.7))*.35; float w=1.-vU.x*vU.x; a=w*smoothstep(1.,.12,vU.y+(n-.5)*.9)*smoothstep(0.,.1,vU.y)*(.45+n*1.3); core=a*(1.-vU.y); }
          a=clamp(a*min(vP,1.6),0.,1.4); if(a<.004) discard; vec3 c=mix(vec3(.08,.7,.36),vec3(.62,1.,.76),clamp(core*1.2,0.,1.))*(1.+1.5*core)*(.75+.25*vP);
          gl_FragColor=vec4(c*a*uFade,a*.35*uFade); }` });
    m.userData.U = U; return m;
  }

  /* ---------- poses: numbers in model space (hero scale), +z ahead, +x his left ---------- */
  const IDLE = { hp: [0, -.035, 0], hr: [0, 0, 0], sp: [.1, 0, 0], ch: [.17, 0, 0], nk: [.3, 0, 0], hd: [.04, 0, 0], jaw: 0,
    rh: [-.56, 1.0, .3], rd: [-.03, 1, -.05], rp: [-.7, -.5, -.5], lh: [.52, .8, .16], lp: [.6, -.1, -.8], lr: [0, 0, 0], ls: .5, lw: 0,
    fr: [-.21, .06, -.05, 0, -.28], fl: [.21, .06, .09, 0, .3], cs: [0, 2.3, .1, 0], fire: [1, 1, 0] };
  const mk = (o, base = IDLE) => { const p = {}; for (const k in base) { const v = o[k] !== undefined ? o[k] : base[k]; p[k] = typeof v === 'number' ? v : v.slice(); } return p; };
  const blend = (a, b, t, o) => { for (const k in a) { const x = a[k], y = b[k]; if (typeof x === 'number') o[k] = x + (y - x) * t; else { const q = o[k] || (o[k] = []); for (let i = 0; i < x.length; i++) q[i] = x[i] + (y[i] - x[i]) * t; } } return o; };
  const A1 = mk({ hp: [0, -.1, -.14], hr: [0, -.55, 0], sp: [.12, -.1, 0], ch: [.15, -.25, 0], nk: [.25, .5, 0], hd: [0, .25, 0], rh: [-.38, .86, -.4], rd: [.2, .1, 1], rp: [-.6, .2, -.8], lw: 1, ls: .6, fr: [-.25, .06, -.3, 0, -.6], fl: [.2, .06, .22, 0, .1], jaw: .15 });
  const A2 = mk({ hp: [0, -.15, .3], hr: [.1, .3, 0], sp: [.2, .1, 0], ch: [.3, .2, 0], nk: [.1, -.3, 0], hd: [-.2, -.15, 0], rh: [-.18, 1.03, 1.0], rd: [.05, -.03, 1], rp: [-.8, .1, -.5], lw: 0, lh: [.62, 1.05, -.15], lp: [.5, -.2, -.9], fl: [.22, .06, .62, 0, .1], fr: [-.24, .1, -.38, .5, -.5], jaw: .55 });
  const S1 = mk({ hp: [.05, .02, -.05], hr: [-.08, .1, .04], sp: [-.1, 0, 0], ch: [-.12, 0, 0], nk: [.12, 0, 0], hd: [-.1, 0, 0], rh: [-.5, 1.5, .3], rd: [0, 1, 0], rp: [-.8, -.2, -.3], lh: [.75, 1.25, .2], lp: [.6, -.5, -.6], fr: [-.24, .46, .18, .7, -.1], fl: [.2, .06, .02, 0, .3], jaw: .25 });
  const S2 = mk({ hp: [-.04, -.2, .08], hr: [.12, -.05, -.03], sp: [.25, 0, 0], ch: [.3, 0, 0], nk: [.4, 0, 0], hd: [.1, 0, 0], rh: [-.5, .99, .42], rd: [0, 1, -.02], fr: [-.26, .06, .24, 0, -.2], fl: [.2, .06, -.02, 0, .3], lh: [.6, .7, .3], jaw: .1 });
  const C0 = mk({ hr: [0, .35, 0], ch: [.1, .3, 0], nk: [.3, -.4, 0], lh: [.8, 1.15, -.25], lp: [.8, -.4, -.5], cs: [.7, 2.5, .06, .5], rh: [-.56, 1.02, .25] });
  const C1 = mk({ hp: [.04, -.1, -.08], hr: [0, .7, 0], sp: [.05, .15, 0], ch: [.1, .35, 0], nk: [.25, -.7, 0], hd: [0, -.3, 0], lh: [.75, 1.3, -.5], lp: [.9, -.3, -.2], cs: [1, 3.0, .05, .9], fl: [.25, .06, -.12, 0, .6], fr: [-.2, .06, .1, 0, -.1], jaw: .2 });
  const C2 = mk({ hp: [0, -.14, .08], hr: [0, -.1, 0], ch: [.2, -.15, 0], nk: [.25, .1, 0], lh: [.45, 1.0, .7], lp: [.8, -.4, -.3], cs: [1, .3, .12, .35], jaw: .5 });
  const C3 = mk({ hp: [-.04, -.12, .1], hr: [0, -.75, 0], sp: [.1, -.15, 0], ch: [.2, -.4, 0], nk: [.2, .7, 0], lh: [-.35, 1.05, .45], lp: [.3, -.6, -.6], cs: [1, -2.3, .14, .25], fl: [.24, .06, .1, 0, -.1], rh: [-.5, 1.0, .1], jaw: .4 });
  const C4 = mk({ hp: [-.02, -.08, .05], hr: [0, -.4, 0], ch: [.2, -.2, 0], nk: [.25, .35, 0], lh: [-.05, .85, .42], cs: [.25, -2.6, .1, 0], rh: [-.54, 1.0, .2] });
  const R1 = mk({ hp: [0, -.18, -.04], sp: [.3, 0, 0], ch: [.35, 0, 0], nk: [.55, 0, 0], hd: [.35, 0, 0], rh: [-.48, .95, .36], lh: [.4, .75, .35], lp: [.8, -.2, -.5], fire: [.4, .35, 0], fr: [-.26, .06, -.05, 0, -.4], fl: [.26, .06, .08, 0, .4] });
  const R2 = mk({ hp: [0, .0, .03], hr: [-.12, 0, 0], sp: [-.2, 0, 0], ch: [-.3, 0, 0], nk: [-.3, 0, 0], hd: [-.45, 0, 0], jaw: 1, rh: [-.8, 1.3, .05], rd: [-.3, 1, -.05], rp: [-.5, -.6, -.6], lh: [.85, .95, -.1], lp: [.3, -.3, -.9], fire: [2.4, 2.6, 1.7], cs: [.25, 2.2, .05, .3], fr: [-.26, .06, -.05, 0, -.4], fl: [.26, .06, .08, 0, .4] });
  const D1 = mk({ hp: [0, -.42, .05], sp: [.2, 0, 0], ch: [.25, 0, 0], nk: [.45, 0, 0], hd: [.2, 0, 0], fr: [-.22, .16, -.2, 1.0, -.1], fl: [.22, .16, -.2, 1.0, .1], rh: [-.56, .9, .36], rd: [-.1, 1, -.05], lh: [.5, .4, .22], fire: [.5, .5, 0] });
  const D2 = mk({ hp: [.03, -.5, -.06], hr: [.15, 0, .06], sp: [.5, 0, .05], ch: [.55, 0, .05], nk: [.6, 0, .1], hd: [.35, 0, .15], jaw: .25, rh: [-.62, .17, .5], rd: [-.35, .0, 1], rp: [-.9, -.2, -.2], lh: [.5, .14, .42], lp: [.9, 0, -.4], fr: [-.24, .16, -.26, 1.0, -.15], fl: [.24, .16, -.24, 1.0, .15], fire: [0, 0, 0] });
  const D3 = mk({ hp: [.03, -.47, -.06], sp: [.46, 0, .05] }, D2);
  const KEYS = {
    atk: [[0, IDLE], [.2, mk({ hr: [0, -.3, 0], rh: [-.48, .95, -.1], rd: [.1, .6, .7], lw: .6, ls: .6 }, blend(IDLE, A1, .5, {}))], [.43, A1], [.53, A2], [.7, mk({ hp: [0, -.13, .27] }, A2)], [1, IDLE]],
    slam: [[0, IDLE], [.3, S1], [.44, mk({ hp: [.05, .05, -.06], rh: [-.5, 1.56, .3] }, S1)], [.53, S2], [.6, mk({ hp: [-.04, -.15, .08] }, S2)], [.78, S2], [1, IDLE]],
    special: [[0, IDLE], [.2, C0], [.45, C1], [.56, C2], [.66, C3], [.84, C4], [1, mk({ cs: [0, -2.6, .1, 0] })]],
    roar: [[0, IDLE], [.26, R1], [.44, mk({ hp: [0, -.2, -.05] }, R1)], [.54, R2], [.86, mk({ hd: [-.5, 0, 0], sp: [-.22, 0, 0] }, R2)], [1, IDLE]],
    dead: [[0, IDLE], [.42, D1], [1.15, D2], [1.4, D3], [1.65, D2]],
  };
  const sample = (K, p, o) => { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return blend(a[1], b[1], smooth((p - a[0]) / (b[0] - a[0])), o); };

  const GEO = {}, TEX = {};
  function build(low) {
    const k = low ? 1 : 0; if (!GEO[k]) { const q = SQ; SQ = 1; GEO[k] = sculpt(def(low)); SQ = q; }
    const S = GEO[k], { B: Bn, list } = makeBones(S.spec); bindPose(Bn);
    const mat = heroMaterial({ rim: '#9fe8cc', rimS: .3 }); mat.envMapIntensity = .3; if (typeof document !== 'undefined') mat.userData.U.uFace.value = TEX[k] || (TEX[k] = paint(low));
    const mesh = new THREE.SkinnedMesh(S.geo, mat); mesh.add(Bn.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
    const root = new THREE.Group(), G = new THREE.Group(); G.scale.setScalar(SC); G.add(mesh); root.add(G);
    // fire
    const fm = flameMat(), eye = (s) => [{ blob: 1, c: [s * .095, .112, .118], r: [.04, .027, .032], g: 0, s: s }, { c: [s * .1, .11, .125], up: [s * .06, .09, -.04], cv: [s * .04, .04, -.06], ax: [.75, 0, .66 * s], w: .055, g: 0, s: .3 + s }, { c: [s * .1, .11, .125], up: [s * .07, .075, -.07], cv: [0, .05, -.04], ax: [.4 * s, .3, -.86], w: .05, g: 0, s: .7 + s }];
    const fh = new THREE.Mesh(flameGeo([...eye(-1), ...eye(1), { blob: 1, c: [0, -.062, .2], r: [.05, .026, .1], g: 2, s: 3 }, { c: [0, -.05, .25], up: [0, .1, .22], cv: [0, .12, 0], ax: [1, 0, 0], w: .055, g: 2, s: 5 }, { c: [0, -.05, .22], up: [0, .16, .16], cv: [0, .1, 0], ax: [0, .5, -.5], w: .05, g: 2, s: 6 }]), fm);
    const rf = [{ blob: 1, c: [CAV[0], -.16, .07], r: [.115, .115, .075], g: 1, s: 1 }]; for (let i = 0; i < 7; i++) { const x = CAV[0] - .1 + i * .033, o = (i * 37 % 7) / 7; rf.push({ c: [x, -.26 + o * .1, .1], up: [(x - CAV[0]) * .5, .25 + o * .08, .12], cv: [0, .1, .06 - o * .05], ax: i % 3 === 2 ? [.6, 0, .7] : [1, 0, i % 2 ? .2 : -.2], w: .045, g: 1, s: i * 1.7, n: 7 }); }
    const fc = new THREE.Mesh(flameGeo(rf), fm); fh.frustumCulled = fc.frustumCulled = false; fh.renderOrder = fc.renderOrder = 4; Bn.head.add(fh); Bn.chest.add(fc);

    /* ---- solving ---- */
    const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), ws = {}; list.forEach(b => ws[b.name] = { p: V(), q: Qn() });
    const fk = (b) => { const o = ws[b.name], par = b.parent; if (par && par.isBone) { const P = fk(par); o.p.copy(b.position).applyQuaternion(P.q).add(P.p); o.q.copy(P.q).multiply(b.quaternion); } else { o.p.copy(b.position); o.q.copy(b.quaternion); } return o; };
    const setQ = (b, q) => { b.quaternion.copy(fk(b.parent).q).invert().multiply(q); };
    const X = V(), Y = V(), Z = V(), Dv = V(), PP = V(), EL = V(), TT = V(), SS = V(), G1 = V(), G2 = V(), W1 = V(), W2 = V(), t1 = V(), t2 = V(), DOWN = new THREE.Vector3(0, -1, 0), mx = new THREE.Matrix4(), QU = Qn(), QL = Qn(), QH = Qn(), QH2 = Qn(), q1 = Qn(), q2 = Qn(), eu = new THREE.Euler();
    const basis = (o) => { X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); mx.makeBasis(X, Y, Z); return o.setFromRotationMatrix(mx); };
    // two-bone reach: upper and lower bone point down their own -y; sg is which way the joint folds
    const limb = (up, lo, T, pole, sg, a, b) => {
      SS.copy(fk(up).p); Dv.subVectors(T, SS); let d = Dv.length(); d = clamp(d, Math.abs(a - b) + .02, (a + b) * .998); Dv.normalize(); const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
      PP.copy(pole).addScaledVector(Dv, -pole.dot(Dv)); if (PP.lengthSq() < 1e-6) PP.set(0, 0, sg); PP.normalize(); EL.copy(SS).addScaledVector(Dv, x).addScaledVector(PP, h); TT.copy(SS).addScaledVector(Dv, d);
      Y.subVectors(SS, EL).normalize(); Z.copy(PP).multiplyScalar(sg).addScaledVector(Y, -sg * PP.dot(Y)).normalize(); basis(QU); Y.subVectors(EL, TT).normalize(); Z.copy(PP).multiplyScalar(sg).addScaledVector(Y, -sg * PP.dot(Y)).normalize(); basis(QL);
      setQ(up, QU); lo.quaternion.copy(QU).invert().multiply(QL);
    };
    // a fist closed round a shaft through point g along d: gives the wrist to reach for and the hand's turn
    const grip = (g, d, sh, pole, sx, W, Qo) => { Z.copy(d).normalize(); Y.copy(sh).addScaledVector(pole, .35).sub(g); Y.addScaledVector(Z, -Y.dot(Z)); if (Y.lengthSq() < 1e-6) Y.set(0, 1, 0); Y.normalize(); basis(Qo); W.set(sx * GX, GY, 0).applyQuaternion(Qo).multiplyScalar(-1).add(g); };
    const pends = [['tal0', .3, 46, 2.2], ['tal1', .25, 52, 2.4], ['tal2', .28, 48, 2.2], ['tal3', .22, 56, 2.5], ['nr', .09, 90, 3], ['keys', .3, 70, 3.2], ['led', .2, 110, 5], ['tas', .34, 44, 2.4]].map(([n, len, stiff, damp]) => ({ b: Bn[n], len, stiff, damp, tip: V(), vel: V(), init: 0 }));
    const swing = (o, dt, bz) => {
      const par = fk(o.b.parent), A = fk(o.b).p; t1.set(0, -1, bz).normalize().multiplyScalar(o.len).add(A); if (!o.init) { o.tip.copy(t1); o.vel.set(0, 0, 0); o.init = 1; }
      const n = Math.min(6, Math.ceil(dt / .0167)), h = n ? dt / n : 0; for (let i = 0; i < n; i++) { o.vel.addScaledVector(t2.subVectors(t1, o.tip), o.stiff * h).multiplyScalar(Math.exp(-o.damp * h)); o.tip.addScaledVector(o.vel, h); t2.subVectors(o.tip, A).setLength(o.len); o.tip.copy(A).add(t2); }
      t2.subVectors(o.tip, A).normalize(); Y.copy(DOWN).applyQuaternion(par.q); q1.setFromUnitVectors(Y, t2); q2.copy(par.q).invert(); o.b.quaternion.copy(q2).multiply(q1).multiply(par.q);
    };
    const st = { t: 0, w: 0, ph: 0, dead: 0, phi: 2.3, live: 1 }, P = mk({}), PW = mk({}), PA = mk({}), PL = blend(IDLE, IDLE, 0, {}), DK = [[0, PL], ...KEYS.dead.slice(1)], cp = V(), cq = Qn(), cd = V(), ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const wr = [Bn.armUR, Bn.armLR, Bn.handR], wl = [Bn.armUL, Bn.armLL, Bn.handL];

    function update(dt, u) {
      dt = Math.min(Math.max(dt || 0, 0), .1); const mv = u && u.mv || 0, act = u && u.act, dead = !!(u && u.dead);
      if (dead) st.dead += dt; else st.dead = 0; if (st.dead > 2.6) return;                                  // fallen and still
      st.t += dt; st.w += (clamp(mv / 2.2, 0, 1) - st.w) * (1 - Math.exp(-dt * 7)); st.ph += dt * mv / (4 * .27 * SC) * TAU; const t = st.t, w = dead ? 0 : st.w, ph = st.ph;
      /* the pose */
      blend(IDLE, IDLE, 0, P);
      if (w > .001) {
        const s = Math.sin(ph), c = Math.cos(ph), foot = (o, sd, f) => { const sw = Math.max(0, sd ? -s : s); o[0] = f * .2; o[1] = .06 + sw * .17; o[2] = (sd ? c : -c) * .27 + .02; o[3] = sw * .55 * ((sd ? -c : c) > 0 ? .4 : 1.2); o[4] = f * .12; };
        blend(IDLE, IDLE, 0, PW); foot(PW.fr, 0, -1); foot(PW.fl, 1, 1);
        PW.hp[0] = -s * .035; PW.hp[1] = -.05 - Math.cos(ph * 2) * .028; PW.hp[2] = .03; PW.hr[1] = -c * .1; PW.hr[2] = -s * .035; PW.sp[0] = .15; PW.sp[2] = s * .03; PW.ch[0] = .2; PW.ch[1] = c * .16; PW.nk[1] = -c * .06; PW.hd[0] = .04 + Math.cos(ph * 2 + .6) * .04;
        PW.rh[0] = -.56; PW.rh[1] = 1.1 - Math.cos(ph * 2) * .025; PW.rh[2] = .36 - c * .06; PW.rd[0] = -.05; PW.rd[2] = .13 - c * .07; PW.lh[0] = .54; PW.lh[1] = .8 + Math.abs(c) * .03; PW.lh[2] = .14 - c * .2;
        blend(P, PW, w, P);
      }
      let wa = 0;
      if (act && !dead && KEYS[act.n]) { const p = clamp(act.t / (act.d || 1), 0, 1); sample(KEYS[act.n], p, PA); wa = smooth(act.t / .12) * (1 - smooth((p - .9) / .1)); blend(P, PA, wa, P); if (act.n === 'roar' && p > .5 && p < .9) { const k = Math.sin(act.t * 47) * smooth((p - .5) / .05) * smooth((.9 - p) / .1); P.hd[2] += k * .03; P.jaw += k * .06; P.rh[0] += k * .012; P.lh[1] += k * .012; P.fire[0] += k * .25; } }
      if (dead) sample(DK, Math.min(st.dead, 1.65), P); else blend(P, P, 0, PL);
      const live = dead ? Math.max(0, 1 - st.dead * 2.5) : 1 - wa * .6, br = Math.sin(t * 1.45) * live, sh = Math.sin(t * .43) * live * (1 - w);
      P.hp[1] += br * .007; P.sp[0] += br * .008; P.ch[0] -= br * .024; P.lh[1] += br * .012; P.hp[0] += sh * .028; P.hr[2] -= sh * .022; P.sp[2] += sh * .02; P.nk[1] += Math.sin(t * .31) * .09 * live * (1 - w); P.hd[2] += Math.sin(t * .23 + 1) * .035 * live; P.hd[0] += Math.sin(t * .37) * .03 * live; P.jaw += Math.max(0, br) * .05;
      /* trunk */
      Bn.hips.position.set(P.hp[0], RG.hip + P.hp[1], P.hp[2]); Bn.hips.rotation.set(P.hr[0], P.hr[1], P.hr[2]); Bn.spine.rotation.set(P.sp[0], P.sp[1], P.sp[2]); Bn.chest.rotation.set(P.ch[0], P.ch[1], P.ch[2]); Bn.neck.rotation.set(P.nk[0], P.nk[1], P.nk[2]); Bn.head.rotation.set(P.hd[0], P.hd[1], P.hd[2]); Bn.jaw.rotation.set(clamp(P.jaw, 0, 1.2) * .5, 0, 0);
      /* legs */
      for (const [s, f, up, lo, ft] of [[-1, P.fr, Bn.legUR, Bn.legLR, Bn.footR], [1, P.fl, Bn.legUL, Bn.legLL, Bn.footL]]) { t1.set(f[0], f[1], f[2]); t2.set(Math.sin(f[4]) * .5 + s * .12, 0, 1); limb(up, lo, t1, t2, 1, RG.lu, RG.ll); q1.setFromEuler(eu.set(f[3], f[4], 0, 'YXZ')); setQ(ft, q1); }
      /* right hand and the trident */
      G1.set(P.rh[0], P.rh[1], P.rh[2]); cd.set(P.rd[0], P.rd[1], P.rd[2]).normalize(); if (!dead || st.dead < .4) { const low = G1.y - cd.y * TBUTT; if (low < .0 && cd.y > .3) G1.y -= low; }
      t2.set(P.rp[0], P.rp[1], P.rp[2]); grip(G1, cd, fk(wr[0]).p, t2, 1, W1, QH); limb(wr[0], wr[1], W1, t2, -1, RG.au, RG.al); setQ(wr[2], QH);
      /* left hand: free, or closed on the shaft */
      t2.set(P.lp[0], P.lp[1], P.lp[2]); W2.set(P.lh[0], P.lh[1], P.lh[2]);
      if (P.lw > .001) { G2.copy(G1).addScaledVector(cd, P.ls); grip(G2, cd, fk(wl[0]).p, t2, -1, t1, QH2); W2.lerp(t1, P.lw); }
      limb(wl[0], wl[1], W2, t2, -1, RG.au, RG.al); q1.copy(QL).multiply(q2.setFromEuler(eu.set(P.lr[0], P.lr[1], P.lr[2], 'XYZ'))); if (P.lw > .001) q1.slerp(QH2, P.lw); setQ(wl[2], q1);
      /* the chain: hangs from the fist and trails on the ground, or flies */
      { const cs = P.cs, sw = clamp(cs[0], 0, 1), tgt = sw > .5 ? cs[1] : lerp(2.3, 3.05, w); if (sw > .5) st.phi = ang(cs[1]); else { const d = ang(tgt - st.phi), r = (1.1 + w * 2.5) * dt; st.phi += clamp(d, -r, r); }
        const A = fk(Bn.ch0); cp.copy(A.p); cq.copy(fk(Bn.handL).q); let gi = 0; const curl = lerp(.13, .03, w);
        for (let i = 0; i < NCH; i++) { const k = clamp((cp.y - .06) / .28, 0, 1), ga = st.phi + curl * gi, hz = Math.sqrt(1 - k * k * .98); if (k < .5) gi++; const th = cs[1] + cs[2] * i, el = lerp(-.5, .03, cs[3]) - .012 * i, c = Math.sqrt(1 - el * el);
          t1.set(Math.sin(ga) * hz + Math.sin(t * 1.1 + i) * .03 * k, -k, Math.cos(ga) * hz); t2.set(Math.sin(th) * c, el, Math.cos(th) * c); t1.lerp(t2, sw).normalize(); Y.copy(cp).addScaledVector(t1, CSEG); if (Y.y < .04) { Y.y = .04; t1.subVectors(Y, cp).normalize(); }
          q1.setFromUnitVectors(DOWN, t1); Bn['ch' + i].quaternion.copy(cq).invert().multiply(q1); cq.copy(q1); cp.addScaledVector(t1, CSEG); } }
      /* things that hang */
      if (st.dead < 2.2) for (const o of pends) swing(o, dt, -w * .25);
      for (let i = 0; i < 4; i++) Bn['tl' + i].rotation.set(i ? -.38 + (i === 3 ? -.5 : 0) + Math.sin(t * 1.3 - i * .7) * .06 * live : 1.05 + P.hp[1] * 1.2, 0, Math.sin(t * 1.1 - i * .8) * (.1 + i * .05) * live + Math.sin(ph - i * .5) * .12 * w);
      /* fire */
      const hpk = u && u.max ? 1 - clamp(u.hp / u.max, 0, 1) : 0, fl = .9 + Math.sin(t * 9.1) * .05 + Math.sin(t * 13.7) * .04 + hpk * .25, U = fm.uniforms; U.uT.value = t; U.uP.value.set(Math.max(0, P.fire[0]) * fl, Math.max(0, P.fire[1]) * fl, Math.max(0, P.fire[2] + clamp(P.jaw - .3, 0, 1) * .5 * Math.min(1, P.fire[0])));
    }
    update(0, null);
    return { root, mats: [mat, fm], update, bones: Bn, mesh };
  }
  return { name: 'Ox-Head', h: 5.5, build, def };
})();
