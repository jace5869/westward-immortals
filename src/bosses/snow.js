/* ============================================================
   THE RHINOCEROS KING — boss of the Frozen Pass (BOSSES.snow).
   An upright woolly rhinoceros, about five metres to the horn tip:
   shaggy winter coat with snow in it, an ermine-collared crimson
   mantle, hammered black iron rimed with frost, and a great axe
   with a blade of blue ice. One skinned mesh, sculpted at 1/2.75
   scale with the hero sculpting kit, plus one small point cloud
   for the snow he shakes off. Everything lives inside this closure.
   Right side of the body is -x, front is +z.
   ============================================================ */
BOSSES.snow = (() => {
  const SC = 2.75, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const hs = (i, j = 0, k = 0) => hash3(i * 1.37 + .11, j * 2.71 + .37, k * 3.13 + .73);
  /* skeleton, in sculpt units (x SC = metres) */
  const AU = .33, AL = .33, LU = .34, LL = .32, HIP = .78, CS = .25, CN = 5, GRIP = .16, BUTT = .95, BZ = .56, HS = 1.15, HY = HIP + .13 + .26 + .2 + .12, HZ = .012, skw = (x, y, z) => [HS * x, HY + HS * (y + .02), HZ + HS * (z - .12)];
  const RIG = { hip: HIP, sp: .13, ch: .26, nk: .2, hd: .12, sh: .36, shY: .10, au: AU, al: AL, hx: .17, lu: LU, ll: LL, head: HS, extra: [
    ['axe', 'handR', [0, -GRIP, 0]], ['skull', 'head', [0, .02, -.12]], ['jaw', 'skull', [0, -.15, .28]], ['earR', 'skull', [-.13, .1, .2]], ['earL', 'skull', [.13, .1, .2]],
    ['pauR', 'chest', [-.36, .12, 0]], ['pauL', 'chest', [.36, .12, 0]], ['tail0', 'hips', [0, .04, -.27]], ['tail1', 'tail0', [0, -.16, 0]],
    ['cape0', 'chest', [0, .33, -.38]], ...[1, 2, 3, 4].map(i => ['cape' + i, 'cape' + (i - 1), [0, -CS, 0]]), ['tab0', 'hips', [0, .05, .35]], ['tab1', 'tab0', [0, -.2, 0]]] };
  const ANK = HIP - .04 - (LU + LL) * Math.cos(.07);

  /* ---------------- colours ---------------- */
  const F0 = H('#170d08'), F1 = H('#4a2c19'), F2 = H('#8f5f38'), F3 = H('#b98a58'), SNOW = H('#eef5fd'), SNOWB = H('#b9d0ee');
  const HD0 = H('#2b2421'), HD1 = H('#6e5f55'), HD2 = H('#a3917f'), FROSTW = H('#c3d3e6');
  const IR0 = H('#1d2026'), IR1 = H('#565c6a'), RUST = H('#4a3226'), FROST = H('#d3e5f8');
  const GD0 = H('#8a5a14'), GD1 = H('#ffbe46'), CR0 = H('#2a050b'), CR1 = H('#7c0f1c'), CR2 = H('#b02430');
  const ER0 = H('#4f463c'), ER1 = H('#cbbda2'), ERB = H('#1a1614'), HN0 = H('#1c1512'), HN1 = H('#6f5c48'), HN2 = H('#d6c8ac');
  const IC0 = H('#1f6fb6'), IC1 = H('#8fdcff'), IC2 = H('#f4fdff'), WD0 = H('#2a1a10'), WD1 = H('#5a3a22'), LT0 = H('#1c120c'), LT1 = H('#4a2e1c');

  const MUZ = skw(0, -.17, .74), EYE = skw(.125, -.012, .505), HB = skw(0, -.04, .66)[1], HT = skw(0, .62, .67)[1];
  const furC = (x, y, z, nx, ny) => {
    const n = noise3(x * 7, y * 3, z * 7), n2 = noise3(x * 23 + 9, y * 9, z * 23);
    let c = mix(F0, F1, clamp(n * 1.4 - .15 + ny * .3, 0, 1)); c = mix(c, F2, clamp(n2 * 1.5 - .7, 0, 1) * .7);
    const s = clamp((ny - .8 + (n2 - .5) * .5) * 4, 0, 1); return mix(c, mix(SNOWB, SNOW, n), s * .9);
  };
  const hideC = (x, y, z, nx, ny) => {
    const n = noise3(x * 9, y * 9, z * 9), n2 = noise3(x * 31, y * 31 + 4, z * 31);
    let c = mix(HD0, HD1, clamp(.38 + ny * .32 + (n - .5) * .9, 0, 1)); c = mix(c, HD2, clamp(ny * .7 - .2 + (n2 - .5) * .5, 0, 1) * .55);
    const d = Math.hypot(x, (y - MUZ[1]) * 1.15, z - MUZ[2]), f = clamp((.16 - d) / .09 + (n2 - .5) * 1.8 + (n - .5) * 1.2, 0, 1); c = mix(c, FROSTW, f * .6);          // breath frost on the muzzle
    const e = Math.hypot(Math.abs(x) - EYE[0], y - EYE[1], z - EYE[2]); c = mix(c, HD0, clamp((.075 - e) / .05, 0, 1) * .75);                              // dark round the eyes
    if (y < .12) c = mix(c, SNOW, clamp((.06 - y) / .06 + (n - .6) * .8, 0, 1) * .6); return c;                                                     // snow on the feet
  };
  const ironC = (x, y, z, nx, ny) => {
    const n = noise3(x * 13, y * 13, z * 13), n2 = noise3(x * 37 + 5, y * 37, z * 37);
    let c = mix(IR0, IR1, clamp(.32 + ny * .3 + (n - .5) * .9, 0, 1)); c = mix(c, RUST, clamp((n2 - .6) * 3, 0, 1) * .4);
    const f = clamp((ny - .7) * 3 + (n - .5) * 1.5, 0, 1); return mix(c, FROST, f * f * .85);
  };
  const goldC = (x, y, z, nx, ny) => { const n = noise3(x * 30, y * 30, z * 30); return mix(mix(GD0, GD1, clamp(.45 + ny * .4 + (n - .5) * .5, 0, 1)), FROST, clamp((ny - .7) * 3 + (n - .5), 0, 1) * .5); };
  const hornC = (x, y, z, nx, ny, nz) => {
    const t = clamp((y - HB) / (HT - HB), 0, 1), n = noise3(x * 26, y * 26, z * 26), band = .5 + .5 * Math.sin(y * 70 + n * 3);
    let c = t < .55 ? mix(HN0, HN1, smooth(t / .55) * .8) : mix(mix(HN0, HN1, .8), HN2, smooth((t - .55) / .45)); c = mix(c, HN0, band * .35 * (1 - t));
    const f = clamp((ny * .5 + nz * .6 - .6) * 2.4 + (n - .5) * 2.2, 0, 1) * (.3 + .7 * t); c = mix(c, mix(IC1, IC2, .4 + n * .6), f * .8); return [c[0], c[1], c[2], f * .06];
  };
  const nailC = (x, y, z, nx, ny) => { const n = noise3(x * 30, y * 30, z * 30); return mix(mix(HN0, HN1, clamp(.05 + n * .4 + ny * .25, 0, 1)), SNOW, y < .1 ? clamp((.05 - y) / .05 + n - .7, 0, 1) * .6 : 0); };
  const ermC = (x, y, z, nx, ny) => { const n = noise3(x * 9, y * 9, z * 9), sp = noise3(x * 17 + 3, y * 17, z * 17); let c = mix(ER0, ER1, clamp(.55 + ny * .45 + (n - .5) * .5, 0, 1)); c = mix(c, ERB, clamp((sp - .74) * 9, 0, 1) * .85); return mix(c, SNOW, clamp((ny - .85) * 5 + (n - .5), 0, 1) * .7); };
  const woodC = (x, y, z) => { const n = noise3(x * 60, y * 60, z * 5); return mix(WD0, WD1, n); };
  const leatherC = (x, y, z, nx, ny) => { const n = noise3(x * 22, y * 22, z * 22); return mix(LT0, LT1, clamp(.3 + ny * .3 + (n - .5), 0, 1)); };
  const snowC = (x, y, z, nx, ny) => { const n = noise3(x * 15, y * 15, z * 15); return mix(SNOWB, SNOW, clamp(.45 + ny * .6 + (n - .5) * .4, 0, 1)); };

  const FUR = M(furC, .97), HIDE = M(hideC, .8), IRON = M(ironC, .46, .9), GOLDM = M(goldC, .4, 1), HORN = M(hornC, .42), NAIL = M(nailC, .45), ERM = M(ermC, .96), WOOD = M(woodC, .72), LEATHER = M(leatherC, .64), SNOWM = M(snowC, .88);

  /* ---------------- shapes ---------------- */
  const rx = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* one clump of the coat: a flattened, curved cone lying on the body */
  let NU = 5, NV = 3;
  const tuft = (b, p, n, d, len, w, seed, snow) => {
    const side = nrm(crs(n, d)), tint = hs(seed, 3), col = (u, v) => {
      let c = mix(mix(F0, F1, .35 + tint * .4), mix(F1, F2, .15 + tint * .45), smooth(v * 1.2)); c = mix(c, F3, smooth((v - .75) / .25) * .22 * tint);
      if (snow > 0) c = mix(c, mix(SNOWB, SNOW, tint), smooth((Math.sin(u * TAU) * .5 + .5 - .45) / .35) * (1 - v * .7) * snow); return c;
    };
    return grid(b, NU, NV, (u, v) => {
      const a = u * TAU, k = len * (.6 * v * (1 - v) + .08 * v), q = len * Math.pow(v, 1.2), wd = w * Math.pow(1 - Math.pow(v, 1.7), .75) * (v < .01 ? .8 : 1), cs = Math.cos(a) * wd, sn = Math.sin(a) * wd * .68;
      return [p[0] - n[0] * .035 + n[0] * (k + sn) + d[0] * q + side[0] * cs, p[1] - n[1] * .035 + n[1] * (k + sn) + d[1] * q + side[1] * cs, p[2] - n[2] * .035 + n[2] * (k + sn) + d[2] * q + side[2] * cs];
    }, M(col, .97), { wrap: 1, flow: [22, len * 3, hs(seed, 8) * 50] });
  };
  /* rows of clumps over an ellipsoid, top to bottom, each row overlapping the next like thatch */
  const shagE = (b, c, r, rows, per, o = {}) => { const L = []; for (let j = 0; j < rows; j++) { const th = lerp(o.t0 ?? .5, o.t1 ?? 2.3, (j + .5) / rows), n = Math.max(3, Math.round(per * (.45 + .55 * Math.sin(th)))); for (let i = 0; i < n; i++) {
    const ph = (i + .5 * (j & 1) + .4 * hs(i, j, per)) / n * TAU, d = [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)], p = [c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]]; if (o.skip && o.skip(p, d)) continue;
    const nn = nrm([d[0] / r[0], d[1] / r[1], d[2] / r[2]]), h = hs(i, j, 7 + per); L.push(tuft(b, p, nn, nrm([(h - .5) * .5 + nn[0] * .15, -1, (hs(i, j, 9) - .5) * .4 + nn[2] * .15]), (o.len || .2) * (.75 + .6 * h), (o.w || .07) * (.8 + .5 * h), i * 13 + j * 71 + per, nn[1] > .5 && h > .5 ? clamp(nn[1] * 1.3, 0, 1) : 0)); } } return L; };
  const shagC = (b, y0, y1, R, rows, per, o = {}) => { const L = []; for (let j = 0; j < rows; j++) { const y = lerp(y0, y1, j / Math.max(1, rows - 1)); for (let i = 0; i < per; i++) {
    const a = (i + .5 * (j & 1) + .4 * hs(i, j, per)) / per * TAU, n = [Math.sin(a), 0, Math.cos(a)], h = hs(i, j, 3 + per); if (o.skip && o.skip(n)) continue;
    L.push(tuft(b, [n[0] * R, y, n[2] * R], n, nrm([(h - .5) * .3, -1, (hs(i, j, 5) - .5) * .3]), (o.len || .17) * (.75 + .6 * h), (o.w || .06) * (.8 + .5 * h), i * 17 + j * 53 + per, o.snow && j === 0 && h > .4 && o.snow(n) ? .9 : 0)); } } return L; };

  /* mantle: a sheet on the cape bones, in cape0's space */
  const capeP = (u, v, off = 0) => {
    const x = (u - .5) * 2, L = CN * CS * v, w = lerp(.27, .52, smooth(v * 1.5)), wr = 1 - Math.cos(x * 1.4), rag = v > .86 ? (noise3(u * 11, 2, 5) - .4) * .11 * smooth((v - .86) / .14) : 0;
    const pl = Math.sin(x * 11 + Math.sin(v * 4) * .7) * .036 * smooth(v * 3) + Math.sin(x * 23 + 1) * .01 * v;
    return [x * w, .03 - L * (1 + rag) - Math.abs(x) * .04 * (1 - v), wr * lerp(.3, .17, smooth(v * 1.6)) - .04 * Math.sin(PI * Math.min(1, v * 2.2)) + pl + off];
  };
  const capeW = (u, v) => { const k = v * CN - .5, i = clamp(Math.floor(k), 0, CN - 1), f = clamp(k - i, 0, 1), j = Math.min(CN - 1, i + 1); return k < 0 ? [['cape0', 1]] : [['cape' + i, 1 - f], ['cape' + j, f]]; };
  const capeC = (u, v) => { const x = Math.abs(u - .5) * 2, n = noise3(u * 9, v * 14, 3), f = .5 + .5 * Math.sin((u - .5) * 16 + v * 3); const f2 = .5 + .5 * Math.sin((u - .5) * 22 + Math.sin(v * 4) * .7 + 1.2); let c = mix(CR0, CR1, clamp(.1 + f2 * .7 + (n - .5) * .5, 0, 1)); c = mix(c, CR2, clamp(f2 * 1.6 - 1.2, 0, 1) * .35);
    if ((x > .82 && x < .87) || (v > .86 && v < .885) || (x > .7 && x < .72) || (v > .82 && v < .832)) c = mix(GD0, GD1, .25 + n * .6); if (v > .93) c = mix(c, SNOW, clamp((v - .93) / .07 + n - .6, 0, 1) * .7); return c; };
  const capeIn = (u, v) => { const n = noise3(u * 11, v * 17, 8); return mix(mix(ER0, ER1, .3 + n * .5), ERB, clamp((noise3(u * 23, v * 37, 1) - .76) * 9, 0, 1) * .8); };
  const trimC = (u, v) => { const n = noise3(u * 40, v * 9, 2); return mix(mix(ER0, ER1, clamp(.35 + n * .8, 0, 1)), ERB, clamp((noise3(u * 60, v * 14, 4) - .76) * 9, 0, 1) * .85); };
  const trim = (edge, nu, nv) => grid('cape0', nu, nv, (u, t) => { const a = u * TAU, r = .042 * (.8 + .5 * noise3(t * 30, edge, 1)) * (edge < 2 ? smooth(t * 5) : 1), c = edge === 2 ? capeP(t, 1) : capeP(edge, t);
    return edge === 2 ? [c[0], c[1] + Math.cos(a) * r, c[2] + Math.sin(a) * r] : [c[0] + Math.cos(a) * r * (edge ? 1 : -1), c[1], c[2] + Math.sin(a) * r]; }, M(trimC, .96), { wrap: 1, flow: [16, 30, edge * 9], flip: edge === 0 ? 1 : 0, w: (u, t) => capeW(0, edge === 2 ? 1 : t) });

  /* the ice blade: a crescent in the axe's y-z plane, edge towards -y */
  const SK = [0, .32, .62, .76, .9, 1], bladeS = u => { const i = Math.round(u * 10) % 10; return i <= 5 ? SK[i] : SK[10 - i]; };
  const bladeC = (u, v) => { const s = bladeS(u), k = Math.abs(v - .5) * 2, n = noise3(v * 22, s * 7, u < .5 ? 1 : 5), e = smooth((s - .68) / .3);
    let c = mix(IC0, IC1, clamp(.15 + s * .7 + (n - .5) * .6, 0, 1)); c = mix(c, IC2, clamp(e + (n - .55) * .5 + k * k * .4, 0, 1)); const vein = clamp(1 - Math.abs(s - .4 - .12 * Math.sin(v * 19)) * 16, 0, 1); c = mix(c, IC2, vein * .6); return [c[0], c[1], c[2], .12 + e * .5 + vein * .35]; };
  const blade = (nv) => grid('axe', 10, nv, (u, v) => { const i = Math.round(u * 10) % 10, s = bladeS(u), sd = i > 0 && i < 5 ? 1 : i > 5 ? -1 : 0, th = lerp(-1.32, 1.32, v), k = Math.abs(th) / 1.32, Ro = .46 + .12 * k * k, Ri = lerp(.05, Ro - .015, Math.pow(k, 1.6)), r = lerp(Ri, Ro, s), h = .036 * (1 - k * k * .75) * (s < .62 ? 1 - .3 * s / .62 : .7 * (1 - (s - .62) / .38));
    return [sd * h, -Math.cos(th) * r, BZ + Math.sin(th) * r]; }, M(bladeC, .16, .55), { wrap: 1 });
  const eye = (sg, low) => { const R = .021, pts = Array.from({ length: 8 }, (_, k) => [R * Math.sin(PI * k / 7), R * Math.cos(PI * k / 7)]), A = H('#f2a53a'), Bk = H('#050303'), Sc = H('#5a1c12');
    return lathe('skull', pts, M((u, v) => v < .1 ? [.01, .01, .01, 0] : v < .3 ? [A[0], A[1], A[2], .55] : v < .37 ? [Bk[0], Bk[1], Bk[2], 0] : [Sc[0], Sc[1], Sc[2], .02], .16), { c: [sg * .119, -.016, .503], rot: [PI / 2 - .12, 0, -sg * .95], seg: low ? 6 : 10, sub: low ? 1 : 2, flip: 1 }); };

  /* a curved round tube from a few points: used for locks of fur, horns, spikes and icicles. col gets (x,y,z, nx,ny,nz, u,v) */
  const ctube = (b, pts, rf, m, o = {}) => {
    const P = pts.length > 2 ? curve(pts, o.m || 2) : pts, nv = P.length - 1, nu = o.nu || 5, F = P.map((p, j) => { const a = P[Math.max(0, j - 1)], c = P[Math.min(nv, j + 1)], t = nrm([c[0] - a[0], c[1] - a[1], c[2] - a[2]]), n1 = nrm(crs(Math.abs(t[1]) > .92 ? [1, 0, 0] : [0, 1, 0], t)); return [p, n1, crs(t, n1), rf(j / nv)]; });
    const dir = (u, j) => { const f = F[j], a = u * TAU, c = Math.cos(a), s = Math.sin(a); return [f[1][0] * c + f[2][0] * s, f[1][1] * c + f[2][1] * s, f[1][2] * c + f[2][2] * s]; }, col = m.col;
    const mm = typeof col === 'function' ? Object.assign({}, m, { col: (u, v, x, y, z) => { const d = dir(u, Math.round(v * nv)); return col(x, y, z, d[0], d[1], d[2], u, v); } }) : m;
    return grid(b, nu, nv, (u, v) => { const j = Math.round(v * nv), f = F[j], d = dir(u, j), r = f[3]; return [f[0][0] + d[0] * r, f[0][1] + d[1] * r, f[0][2] + d[2] * r]; }, mm, { wrap: 1, flow: o.flow });
  };
  const spike = (b, p0, p1, r, m, nu = 4) => ctube(b, [p0, p1], t => t ? .003 : r, m, { nu });
  const lockR = (r) => t => r * (t < .25 ? lerp(.62, 1, smooth(t / .25)) : lerp(1, .06, Math.pow((t - .25) / .75, 1.15)));
  const upOf = b => /^(armUR|armLR|handR|axe)$/.test(b) ? [-.75, .66, 0] : /^(armUL|armLL|handL)$/.test(b) ? [.75, .66, 0] : [0, 1, 0];
  let LNU = 5, LM = 2, LOCKS = [];
  const flock = (b, pts, r, erm) => { const tint = hs(LOCKS.length, 5), up = upOf(b);
    LOCKS.push(ctube(b, pts, lockR(r), M(erm ? (x, y, z, nx, ny, nz, u, v) => { const n = noise3(x * 17 + 3, y * 17, z * 17); let c = mix(ER0, ER1, clamp(.35 + ny * .45 + v * .3 + (tint - .5) * .3, 0, 1)); c = mix(c, ERB, clamp((n - .72) * 9, 0, 1) * .85); return v > .8 ? mix(c, ERB, smooth((v - .8) / .2) * (tint > .5 ? .8 : .2)) : c; }
      : (x, y, z, nx, ny, nz, u, v) => { let c = mix(mix(F0, F1, .35 + tint * .4), mix(F1, F2, .15 + tint * .5), smooth(v * 1.2)); c = mix(c, F3, smooth((v - .75) / .25) * .25 * tint); const s = clamp((nx * up[0] + ny * up[1] - .55) * 3, 0, 1) * (1 - v * .5) * (tint > .45 ? 1 : 0); return mix(c, mix(SNOWB, SNOW, tint), s * .92); }, erm ? .96 : .97), { nu: LNU, m: LM, flow: [18, 1.2, tint * 50] })); return []; };
  const lk = (b, pts, r) => flock(b, pts, r, 0), lke = (b, pts, r) => flock(b, pts, r, 1);
  const lkm = (b, pts, r) => { flock(b, pts, r, 0); flock(b.replace(/R$/, 'L'), pts.map(p => [-p[0], p[1], p[2]]), r, 0); return []; };
  /* a ring of hanging locks round a limb that runs down its own -y (both sides of the body) */
  const fringe = (b, y, R, n, len, r, o = {}) => { for (let i = 0; i < n; i++) {
    const a = (i + .5 * hs(i, y * 9, n)) / n * TAU, h = hs(i, n, y * 7), c = Math.sin(a), s = Math.cos(a), f = o.flare ?? .07;
    lkm(b, [[c * R * .75, y, s * R * .75], [c * (R + f), y - len * .5, s * (R + f)], [c * (R + f * .7), y - len * (.9 + .3 * h), s * (R + f * .7)]], r * (.8 + .45 * h)); } };
  const G = (f, ny0 = .3) => (u, v, x, y, z) => f(x, y, z, 0, ny0 + .5 * (noise3(x * 6 + 1, y * 6, z * 6) - .5), 0);   // sdf colour used on a plain sheet

  function def(low) {
    NU = low ? 4 : 6; NV = low ? 2 : 4; LNU = low ? 4 : 6; LM = low ? 1 : 2; LOCKS = []; const q = low ? .6 : 1, n = v => Math.max(2, Math.round(v * q)), RX = [PI / 2, 0, 0];
    const IRONT = M(ironC, .5, .9), IRONG = M(G(ironC, .28), .5, .9), GOLDG = M(G(goldC, .5), .4, 1), GOLDT = M(goldC, .4, 1), ICET = M((x, y, z, nx, ny, nz, u, v) => { const c = mix(IC1, IC2, v * .7 + .15); return [c[0], c[1], c[2], .3]; }, .14, .3);
    /* --- coat: the big masses are sculpted, the hanging clumps are separate locks --- */
    const fur = [
      E('hips', [0, -.02, 0], [.33, .22, .29]), E('spine', [0, .04, .05], [.37, .27, .33]), E('chest', [0, 0, .03], [.43, .3, .33]), E('chest', [0, .2, -.13], [.33, .22, .26]),
      C('neck', [0, -.08, 0], [0, .13, .05], .28, .2),
      ...mirror([E('armUR', [0, 0, 0], [.2, .2, .2]), C('armUR', [0, 0, 0], [0, -.3, 0], .17, .145), C('legUR', [0, .04, 0], [0, -.27, 0], .2, .165)])];
    fringe('armUR', -.15, .13, n(7), .32, .058); fringe('legUR', -.16, .15, n(7), .3, .058); fringe('legLR', -.17, .115, n(7), .17, .052, { flare: .06 });
    lkm('armLR', [[0, .02, -.1], [0, -.07, -.21], [.01, -.2, -.2]], .058); lkm('armLR', [[-.06, .0, -.08], [-.1, -.1, -.17], [-.09, -.2, -.15]], .048);
    lkm('skull', [[-.14, -.1, .3], [-.21, -.2, .28], [-.2, -.33, .22]], .052); lkm('skull', [[-.12, -.14, .24], [-.17, -.26, .2], [-.15, -.38, .16]], .047);
    [-.26, -.13, 0, .13, .26].forEach((x, i) => lk('chest', [[x, .13, .25], [x * 1.1, .02 - .02 * (i & 1), .4], [x * 1.15, -.15 - .05 * hs(i, 4), .4]], .066));
    [-.1, 0, .1].forEach((x) => lk('neck', [[x, .2, -.02], [x * 1.3, .24, -.17], [x * 1.6, .1, -.3]], .068)); [-.07, .07].forEach((x) => lk('chest', [[x, .36, -.08], [x * 1.4, .47, -.2], [x * 1.6, .43, -.34]], .062));
    for (let i = 0; i < 13; i++) { const a = (i + .5) / 13 * TAU, s = Math.sin(a), c = Math.cos(a), h = hs(i, 21); if (c > .8 || c < -.45) continue; lk('hips', [[s * .29, -.05, c * .25], [s * .38, -.2, c * .33], [s * .37, -.38 - .1 * h, c * .32]], .068 * (.8 + .4 * h)); }
    [-.045, 0, .045].forEach((x, i) => lk('jaw', [[x, -.13, .22], [x * 1.2, -.22, .25], [x * 1.4, -.33 + .03 * (i & 1), .2]], .038));
    /* --- head --- */
    const head = [
      E('skull', [0, -.02, .3], [.17, .165, .19]), C('skull', [0, -.06, .4], [0, -.14, .64], .138, .118), E('skull', [0, -.07, .63], [.105, .085, .11]), E('skull', [0, -.2, .705], [.118, .07, .075]),
      ...mirror([E('skull', [-.075, -.145, .72], [.05, .045, .05]), E('skull', [-.115, -.12, .38], [.075, .11, .13]), E('skull', [-.104, .04, .475], [.08, .04, .092], { rot: [.3, 0, -.5], s: .018 }), E('skull', [-.118, -.068, .5], [.032, .022, .055], { s: .02 }),
        E('skull', [-.134, -.016, .507], [.026, .022, .032], { neg: 1 }), E('skull', [-.072, -.145, .778], [.021, .015, .03], { neg: 1, rot: [0, -.5, 0] }),
        E('earR', [0, 0, 0], [.04, .035, .04]), E('jaw', [-.1, .0, .05], [.06, .09, .1])]),
      T('skull', [0, -.1, .53], .128, .014, { rot: [1.33, 0, 0] }), T('skull', [0, -.085, .47], .135, .013, { rot: [1.33, 0, 0] }), T('skull', [0, -.03, .2], .175, .022, { rot: [1.5, 0, 0] }), T('skull', [0, .0, .7], .1, .02, { rot: [.9, 0, 0] }),
      C('jaw', [0, -.06, .02], [0, -.15, .37], .1, .07, { s: .012 }), E('jaw', [0, -.15, .4], [.095, .04, .055], { s: .012 }),
    ];
    const HP = [[0, -.04, .66], [0, .1, .81], [0, .3, .88], [0, .5, .82], [0, .62, .67]], hornPts = curve(HP, 4), hn = hornPts.length - 1, hr = t => .009 + .098 * Math.pow(1 - t, 1.12);
    /* --- bare hide: forearms, shins, feet; fists apart so they can be finer --- */
    const hide = mirror([C('armLR', [0, .02, 0], [0, -.15, 0], .125, .15), C('armLR', [0, -.15, 0], [0, -.33, 0], .15, .11), C('legLR', [0, .02, 0], [0, -.26, 0], .13, .12), E('footR', [0, -.01, .06], [.15, .11, .19]), E('footR', [0, .0, -.06], [.12, .1, .1])]);
    const fists = mirror([E('handR', [0, -.105, 0], [.085, .115, .118]), ...[-1, 0, 1].flatMap(i => [C('handR', [-.014, -.19, .08 * i], [.08, -.19, .08 * i], .05, .05, { s: .012 }), C('handR', [.08, -.19, .08 * i], [.105, -.125, .08 * i], .048, .046, { s: .012 })]), C('handR', [.03, -.08, .105], [.1, -.15, .085], .048, .044, { s: .012 })]);
    const nails = mirror([...[-1, 0, 1].map(i => E('handR', [.11, -.115, .08 * i], [.03, .034, .04])), E('handR', [.105, -.16, .085], [.028, .03, .034]),
      ...[-1, 0, 1].map(i => E('footR', [.1 * i, -.03, .215 + (i ? 0 : .035)], [.062, .07, .07]))]);
    /* --- iron --- */
    const iron = [
      ...mirror([B('legUR', [-.03, -.1, .155], [.115, .13, .022], .03, { rot: [-.1, -.3, 0] }), ]),
      E('axe', [0, .06, BZ], [.05, .07, .1]), B('axe', [0, -.06, BZ], [.022, .08, .13], .015)];
    const bracer = [[.12, -.29], [.15, -.285], [.152, -.262], [.142, -.25], [.162, -.17], [.168, -.1], [.18, -.088], [.18, -.064], [.13, -.058]], greave = [[.11, -.25], [.152, -.243], [.154, -.222], [.142, -.21], [.147, -.06], [.158, -.048], [.156, -.028], [.12, -.02]];
    /* armour plate lying on an ellipsoid: sunk edge, raised lip, optional keel down the middle */
    const rmp = (t, n, d1, d2) => { const i = Math.round(t * n); return i === 0 ? 0 : i === 1 ? d1 : i === 2 ? d2 : i === n ? 1 : i === n - 1 ? 1 - d1 : i === n - 2 ? 1 - d2 : lerp(d2, 1 - d2, (i - 2) / (n - 4)); };
    const plate = (b, c, r, a0, a1, y0, y1, nu, nv, o = {}) => { const eu = (a1 - a0) * r[0], ev = y1 - y0, U = u => rmp(u, nu, .022 / eu, .055 / eu), W = v => rmp(v, nv, .022 / ev, .055 / ev), edge = (u, v) => Math.min(Math.min(u, 1 - u) * eu, Math.min(v, 1 - v) * ev);
      return grid(b, nu, nv, (u, v) => { u = U(u); v = W(v); const a = lerp(a0, a1, u), y = lerp(y0, y1, v), s = Math.sqrt(Math.max(.05, 1 - (y / r[1]) * (y / r[1]))), ed = edge(u, v), lip = ed < .02 ? lerp(-.04, .036, ed / .02) : lerp(.036, .018, smooth((ed - .02) / .035)), t = lip + (o.t || 0) + (o.keel || 0) * Math.exp(-Math.pow(a / .14, 2)) * smooth(ed / .08);
        const d = nrm([Math.sin(a) * s / r[0], y / r[1] / r[1], Math.cos(a) * s / r[2]]); return [c[0] + Math.sin(a) * r[0] * s + d[0] * t, c[1] + y + d[1] * t, c[2] + Math.cos(a) * r[2] * s + d[2] * t]; },
        M((u, v, x, y, z) => { const ed = edge(U(u), W(v)); return ed < .045 ? mix(BR0, BR1, .15 + .6 * noise3(x * 25, y * 25, z * 25)) : ironC(x, y, z, 0, .1 + .5 * v + (o.fr || 0)); }, .5, .9)); };
    const BR0 = H('#4a3210'), BR1 = H('#b88630'), domeC = (u, v, x, y, z) => v < .3 ? mix(BR0, BR1, .2 + .7 * noise3(x * 25, y * 25, z * 25)) : ironC(x, y, z, 0, .15 + .8 * smooth((v - .4) / .6));
    const dome = (b, c, R, hgt, rot, seg) => lathe(b, [[R * .97, -.02], [R * 1.035, -.012], [R * 1.035, .006], [R * .985, .014], [R * .95, hgt * .3], [R * .8, hgt * .62], [R * .5, hgt * .9], [R * .2, hgt * .99], [.002, hgt]], M(domeC, .5, .9), { c, rot, seg, sz: .95 });
    const hard = [
      plate('chest', [0, 0, .03], [.44, .31, .345], -1.12, 1.12, -.2, .2, low ? 12 : 18, low ? 7 : 10, { keel: .03, fr: .2 }),
      ...[0, 1, 2].map(i => plate('spine', [0, .04, .05], [.38, .28, .34], -1.02 + i * .04, 1.02 - i * .04, -.2 + (2 - i) * .1, -.07 + (2 - i) * .1, low ? 10 : 14, 5, { t: .012 + (2 - i) * .012, keel: .015 })),
      ...[-1, 1].map(sg => grid(sg < 0 ? 'earR' : 'earL', 6, 6, (u, v) => { const x = (u - .5) * 2, d = nrm([sg * .55, 1, -.2]), nr = nrm([sg * .55, -.25, .8]), wd = nrm(crs(d, nr)), w = .062 * Math.pow(Math.sin(PI * Math.pow(v, .62)), .8) + .003, L = .21 * v, k = x * x * w * .8 - w * .35;
        return [d[0] * L + wd[0] * x * w * sg + nr[0] * k, d[1] * L + wd[1] * x * w * sg + nr[1] * k - .01, d[2] * L + wd[2] * x * w * sg + nr[2] * k]; }, M((u, v, x, y, z) => mix(HD0, HD1, .35 + .5 * noise3(x * 20, y * 20, z * 20)), .8), {})),
      ...[-1, 1].flatMap(sg => { const b = sg < 0 ? 'pauR' : 'pauL'; return [dome(b, [sg * .2, -.04, 0], .215, .12, [0, 0, -sg * .85], low ? 10 : 14), dome(b, [sg * .05, .08, 0], .275, .17, [0, 0, -sg * .35], low ? 11 : 16),
        dome(sg < 0 ? 'legLR' : 'legLL', [0, .02, .1], .105, .075, RX, low ? 8 : 10), spike(sg < 0 ? 'legLR' : 'legLL', [0, .02, .16], [0, .04, .25], .03, IRONT)]; }),
      ...['armLR', 'armLL'].map(b => lathe(b, bracer, IRONG, { seg: low ? 9 : 12 })), ...['legLR', 'legLL'].map(b => lathe(b, greave, IRONG, { seg: low ? 9 : 12, c: [0, 0, .025] })),
      ...[-1, 0, 1].flatMap(i => [spike('armLR', [-.05 * i, -.17, -.15], [-.07 * i, -.19, -.27], .032, IRONT), spike('armLL', [.05 * i, -.17, -.15], [.07 * i, -.19, -.27], .032, IRONT)]),
      ctube('pauL', [[.06, .2, 0], [.2, .34, -.01], [.26, .54, -.06]], t => .07 * (1 - t) + .004, IRONT, { nu: 7, m: 3 }), spike('pauL', [.0, .22, .13], [.13, .42, .22], .045, IRONT, 5), spike('pauL', [.0, .22, -.13], [.13, .42, -.22], .045, IRONT, 5), spike('pauR', [-.08, .22, 0], [-.22, .37, 0], .05, IRONT, 5),
      /* the axe: haft, bindings, socket and spikes are turned on a lathe along its z */
      lathe('axe', [[.004, -BUTT], [.036, -BUTT + .11], [.05, -BUTT + .115], [.05, -BUTT + .2], [.04, -BUTT + .21]], IRONG, { rot: RX, seg: 8 }),
      lathe('axe', [[.04, -BUTT + .21], [.036, -BUTT + .24], [.036, -.36], ...Array.from({ length: low ? 6 : 12 }, (_, i, A_) => { const z = -.34 + i * (low ? .12 : .06); return [[.043, z], [.043, z + (low ? .08 : .035)], [.037, z + (low ? .1 : .05)]]; }).flat(), [.034, BZ - .14]],
        M((u, v, x, y, z) => { const n = noise3(x * 50, y * 50, z * 6 + u * 3); return z > -.36 && z < .38 ? mix(LT0, LT1, n * .8 + .1 * Math.sin(z * 105)) : mix(WD0, WD1, n); }, .7), { rot: RX, seg: 8 }),
      lathe('axe', [[.034, .47], [.066, .48], [.068, .52], [.06, .53], [.058, .76], [.066, .77], [.066, .81], [.046, .82], [.03, .9], [.004, 1.04]].map(p => [p[0], p[1] + BZ - .64]), IRONG, { rot: RX, seg: 9 }),
      lathe('axe', [[.04, -.47], [.052, -.465], [.052, -.435], [.04, -.43]], GOLDG, { rot: RX, seg: 8 }), lathe('axe', [[.066, .535], [.074, .54], [.074, .57], [.066, .575]].map(p => [p[0], p[1] + BZ - .64]), GOLDG, { rot: RX, seg: 9 }),
      ctube('axe', [[0, .06, BZ], [0, .22, BZ + .04], [0, .36, BZ + .12]], t => .06 * (1 - t) + .004, IRONT, { nu: 6, m: 2 }),
      /* horns */
      ctube('skull', HP, hr, HORN, { nu: low ? 8 : 11, m: low ? 3 : 5 }), ctube('skull', [[0, .05, .5], [0, .17, .485], [0, .27, .45]], t => .064 * (1 - t) + .008, HORN, { nu: 8, m: 2 }),
      /* crown points */
      ...[-2, -1, 0, 1, 2].map(i => { const a = i * .5, s = Math.sin(a) * .15, c = Math.cos(a) * .15, p = add([0, .11, .3], rx([s, 0, c], -.25)); return spike('skull', add(p, [0, -.01, 0]), add(p, [s * .25, .15 - Math.abs(i) * .03, c * .25]), .03, GOLDT, 4); }),
      /* ice: rime spikes on the horn, icicles under the pauldrons, axe and beard */
      ...[.28, .47, .63, .78].map((t, i) => { const p = hornPts[Math.round(t * hn)], r = hr(t) * .75; return spike('skull', [(i & 1 ? .02 : -.02), p[1], p[2] + r], [(i & 1 ? .04 : -.035), p[1] + .04, p[2] + r + .05 + .012 * i], .014, ICET); }),
      ...[[-.3, .02, .1], [-.38, .0, -.06], [.33, .02, .08], [.38, .0, -.1]].map((p, i) => spike(i < 2 ? 'pauR' : 'pauL', [p[0], p[1] - .1, p[2]], [p[0], p[1] - .24 - .04 * (i & 1), p[2]], .022, ICET)),
      spike('axe', [0, .2, BZ + .04], [0, .2, BZ - .12], .018, ICET), spike('axe', [0, .28, BZ + .08], [0, .28, BZ - .02], .014, ICET), spike('jaw', [.02, -.31, .2], [.02, -.42, .2], .016, ICET),
    ];
    const gold = [T('skull', [0, .11, .3], .15, .026, { rot: [-.25, 0, 0] }), E('hips', [0, .1, .345], [.105, .095, .04]), E('hips', [0, .1, .375], [.045, .045, .03]),
      ...mirror([E('chest', [-.2, .15, .345], [.062, .062, .032])]), ...tube('chest', [[-.2, .14, .36], [-.1, .06, .42], [0, .03, .44], [.1, .06, .42], [.2, .14, .36]], .02, .02, 2)];
    const belt = [T('hips', [0, .1, 0], .345, .058, { sq: 1.13 })];
    /* --- ermine collar --- */
    const cp = (a, R, dy = 0, dr = 0) => add([0, .27, 0], rx([Math.sin(a) * (R + dr), dy, Math.cos(a) * (R + dr) / .95], .3));
    const collar = [T('chest', [0, .27, 0], .3, .105, { rot: [.3, 0, 0], sq: .95 })];
    for (let i = 0, N = n(15); i < N; i++) { const a = (i + .5) / N * TAU, h = hs(i, 31), front = Math.cos(a) > .55, L = front ? .3 : .16; lke('chest', [cp(a, .3, -.02, .02), cp(a, .3, -.1 - L * .3, .12), cp(a, .3, -.14 - L * (.8 + .4 * h), .1)], .066 * (.8 + .4 * h)); }
    const snow = [E('chest', [.06, .425, -.14], [.15, .035, .12]), E('chest', [-.12, .4, -.2], [.08, .03, .07]), E('pauR', [-.07, .275, .02], [.14, .03, .13], { rot: [0, 0, .3] }), E('pauL', [.02, .275, -.04], [.12, .028, .12], { rot: [0, 0, -.3] }),
      E('skull', [0, .145, .2], [.07, .02, .06])];
    const cov = (p) => p[2] < -.1 && Math.abs(p[0]) < .34;   // under the mantle
    const tufts = [
      ...shagE('chest', [0, 0, .03], [.43, .3, .33], n(3), n(11), { t0: .8, t1: 2.2, len: .4, w: .13, skip: (p) => p[2] > .1 || (Math.abs(p[0]) > .3 && p[1] > .1) || cov(p) }),
      ...shagE('chest', [0, .2, -.13], [.33, .22, .26], n(2), n(8), { t0: .3, t1: 1.2, len: .3, w: .12, skip: (p) => p[2] > -.02 || p[2] < -.2 }),
      ...shagE('spine', [0, .04, .05], [.37, .27, .33], n(3), n(11), { t0: 1.15, t1: 2.1, len: .4, w: .13, skip: (p) => (p[2] > .12 && Math.abs(p[0]) < .3) || cov(p) }),
      ...shagE('hips', [0, -.02, 0], [.33, .22, .29], n(2), n(11), { t0: 1.5, t1: 2.1, len: .4, w: .13, skip: (p) => (p[2] > .2 && Math.abs(p[0]) < .12) || cov(p) }),
      ...shagC('armUR', -.02, -.18, .165, n(2), n(6), { len: .34, w: .115, snow: nn => nn[0] < -.2 }), ...shagC('armUL', -.02, -.18, .165, n(2), n(6), { len: .34, w: .115, snow: nn => nn[0] > .2 }), ...shagC('legUR', -.0, -.14, .19, n(2), n(7), { len: .36, w: .12, skip: nn => nn[2] < -.55 }), ...shagC('legUL', -.0, -.14, .19, n(2), n(7), { len: .36, w: .12, skip: nn => nn[2] < -.55 }),
      ...shagE('neck', [0, .03, .03], [.27, .22, .24], n(2), n(8), { t0: .8, t1: 1.7, len: .28, w: .11, skip: (p) => p[2] > .12 || cov(p) }),
    ];
    const layers = [
      sdf(fur, FUR, { k: .06, cell: .044 }), sdf(head, HIDE, { k: .035, cell: .02 }), sdf(hide, HIDE, { k: .035, cell: .045, cut: [[0, -1, 0, 0]] }), sdf(fists, HIDE, { k: .03, cell: .027 }), sdf(nails, NAIL, { k: .008, cell: .033, cut: [[0, -1, 0, 0]] }),
      sdf(iron, IRON, { k: .014, cell: .04 }),
      sdf(gold, GOLDM, { k: .008, cell: .027 }), sdf(belt, LEATHER, { k: .008, cell: .04 }), sdf(collar, ERM, { k: .04, cell: .05 }), sdf(snow, SNOWM, { k: .05, cell: .038 }),
      grid('cape0', low ? 20 : 30, low ? 18 : 26, (u, v) => capeP(u, v), M(capeC, .9), { w: capeW }), grid('cape0', low ? 14 : 20, low ? 12 : 18, (u, v) => capeP(u, v, .022), M(capeIn, .96), { w: capeW, flip: 1 }),
      trim(0, 6, low ? 12 : 20), trim(1, 6, low ? 12 : 20), trim(2, 6, low ? 14 : 24),
      grid('tab0', 8, 8, (u, v) => { const x = (u - .5) * 2; return [x * lerp(.085, .1, v), -.4 * v - (v > .9 ? .03 * (1 - Math.abs(x)) : 0), .02 + .02 * Math.cos(x * 1.5) + Math.sin(x * 5) * .008 * v]; }, M((u, v) => { const x = Math.abs(u - .5) * 2; return (x > .74 && x < .9) || (v > .84 && v < .92) ? mix(GD0, GD1, .2 + .5 * noise3(u * 30, v * 30, 1)) : mix(CR0, CR1, .15 + .45 * noise3(u * 9, v * 9, 2)); }, .9), { flip: 1, w: (u, v) => [['tab0', 1 - smooth(v * 2 - .5)], ['tab1', smooth(v * 2 - .5)]] }),
      blade(low ? 16 : 28), eye(-1, low), eye(1, low), ...hard, ...LOCKS, ...tufts,
    ];
    return { rig: RIG, layers };
  }

  /* ---------------- geometry cache ---------------- */
  const cache = {};
  function geo(low) {
    if (cache[low]) return cache[low]; const s = SQ; SQ = low ? 1.76 : 1;
    try { const D = def(low), S = sculpt(D), n = S.verts, F = new Float32Array(n * 3), G = D.layers.filter(L => L.grid); let q = n - G.reduce((a, L) => a + (L.nu + 1) * (L.nv + 1), 0);
      for (const L of G) { for (let j = 0; j <= L.nv; j++) for (let i = 0; i <= L.nu; i++, q++) if (L.flow) { F[q * 3] = i / L.nu * L.flow[0] + L.flow[2]; F[q * 3 + 1] = j / L.nv * L.flow[1]; F[q * 3 + 2] = 1 + L.flow[2]; } }
      S.geo.setAttribute('rkm', S.geo.getAttribute('mre')); S.geo.setAttribute('rkf', new THREE.BufferAttribute(F, 3)); cache[low] = S; } finally { SQ = s; } return cache[low];
  }

  /* ---------------- material: the hero material plus fine fur, hammered iron and frost ---------------- */
  function material(low) {
    const m = heroMaterial({ rim: '#cfe4ff', rimS: .13 }), base = m.onBeforeCompile; m.envMapIntensity = 1;
    m.onBeforeCompile = (s, r) => {
      base(s, r);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rkm, rkf; varying vec3 vRkB, vRkM, vRkF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRkB = position; vRkM = rkm; vRkF = rkf;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRkB, vRkM, vRkF;
      float rkH(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float rkN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(rkH(i), rkH(i + vec3(1,0,0)), f.x), mix(rkH(i + vec3(0,1,0)), rkH(i + vec3(1,1,0)), f.x), f.y), mix(mix(rkH(i + vec3(0,0,1)), rkH(i + vec3(1,0,1)), f.x), mix(rkH(i + vec3(0,1,1)), rkH(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 rp = vRkB; float rg = vRkM.y, rm = vRkM.x, rh = 0., lum = dot(diffuseColor.rgb, vec3(.3, .6, .1));
        float furK = smoothstep(.94, .955, rg);
        if (furK > 0.) { vec3 fq = vRkF.z > 0. ? vec3(vRkF.x, vRkF.y, vRkF.z) : rp * vec3(46., 4., 46.); float a = rkN(fq), b = rkN(fq * vec3(2.3, 1.3, 1.) + 7.), st = smoothstep(.2, .8, a * .6 + b * .4), sn = smoothstep(.3, .6, lum);
          diffuseColor.rgb *= mix(.5 + 1.05 * st, .86 + .2 * st, sn); rh = st * mix(.006, .003, sn); roughnessFactor = mix(.8 + .2 * st, .55 + .3 * b, sn); }
        else if (rm > .2) { float a = rkN(rp * 30.), b = rkN(rp * 71. + 3.), st = a * .65 + b * .35, ir = step(.4, rg) * step(rg, .55), fr = ir * smoothstep(.3, .55, lum) * step(diffuseColor.r, diffuseColor.b + .02), br = smoothstep(.02, .1, diffuseColor.r - diffuseColor.b);
          rh = st * mix(.0015, .009, ir) * (1. - br * .7); diffuseColor.rgb *= mix(.9 + .2 * st, .72 + .6 * st, ir); roughnessFactor = clamp(roughnessFactor + (st - .5) * mix(.12, .4, ir), mix(.1, .34, ir), 1.);
          metalnessFactor *= 1. - fr; roughnessFactor = mix(roughnessFactor, .8 + .2 * b, fr); rh += fr * b * .004; }
        else { float a = rkN(rp * 38.), b = rkN(rp * 105. + 2.), st = a * .6 + b * .4, sk = step(.75, rg) * step(rg, .85); diffuseColor.rgb *= .8 + .4 * st; rh = st * mix(.0018, .0055, sk); roughnessFactor = clamp(roughnessFactor + (b - .5) * .25, .08, 1.); }
        vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float hx = dFdx(rh) * ${(SC * (low ? .7 : 1)).toFixed(2)}, hy = dFdy(rh) * ${(SC * (low ? .7 : 1)).toFixed(2)};
        vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
        vec3 gr = sign(det) * (hx * r1 + hy * r2); float gl = length(gr); if (abs(det) > 1e-10 && gl > 0.) normal = normalize(abs(det) * normal - gr * min(1., abs(det) * 1.1 / gl)); }`);
    };
    m.customProgramCacheKey = () => 'bossSnow' + (low ? 1 : 0); return m;
  }

  /* ---------------- poses ---------------- */
  const CHN = { pos: 3, hp: 3, sp: 3, ch: 3, nk: 3, hd: 3, jaw: 1, R: 3, L: 3, eR: 3, eL: 3, W: 3, wr: 1, ws: 1, pl: 1, g: 1, gz: 1, fR: 3, fL: 3, tR: 1, tL: 1, kR: 1, kL: 1, cp: 1, shk: 1, stp: 1, paw: 1, rx: 1, ry: 1, rz: 1, ly: 1, brh: 1 }, OFF = {}; let PN = 0; for (const k in CHN) { OFF[k] = PN; PN += CHN[k]; }
  const pack = (o, base) => { const a = base ? base.slice() : new Float32Array(PN); for (const k in o) { const v = o[k], i = OFF[k]; if (i === undefined) throw new Error('pose ' + k); if (typeof v === 'number') a[i] = v; else for (let j = 0; j < v.length; j++) a[i + j] = v[j]; } return a; };
  const IDLE = pack({ pos: [.02, -.045, 0], hp: [.04, -.1, 0], sp: [.12, -.04, 0], ch: [.12, -.04, 0], nk: [-.07, .08, 0], hd: [.13, .1, 0], jaw: .03, wr: -1.2, R: [-.5, -.04, .42], L: [.6, -.47, .2], eR: [-.8, -.35, -.5], eL: [.8, -.2, -.6],
    W: [-.07, 1, .07], pl: 1, gz: .36, fR: [-.26, 0, -.08], fL: [.25, 0, .12], kR: .4, kL: .4, brh: 1 });
  const key = (K) => K.map(([t, o, e]) => [t, pack(o, IDLE), e || 0]);
  const ACTS = {
    /* horn hook: sinks and draws the head down to the right, then rips it up and through */
    atk: key([[0, {}], [.4, { pos: [-.04, -.2, -.14], hp: [.3, -.3, 0], sp: [.35, -.15, 0], ch: [.3, -.2, .1], nk: [.35, -.2, 0], hd: [.5, -.25, .2], jaw: .12, R: [-.55, -.2, .2], W: [-.15, .95, -.2], pl: 0, ws: .1, L: [.62, -.3, -.2], fR: [-.3, 0, -.24], fL: [.26, 0, .02], cp: .1 }, 'd'],
      [.52, { pos: [.03, .0, .22], hp: [-.05, .25, 0], sp: [-.12, .12, 0], ch: [-.22, .15, -.05], nk: [-.4, .1, 0], hd: [-.62, .1, -.1], jaw: .3, R: [-.6, -.3, -.1], W: [-.3, .9, -.3], pl: 0, ws: .1, L: [.7, -.25, -.3], fR: [-.3, 0, -.3], fL: [.27, 0, .4], tR: .35, cp: .5 }, 'a'],
      [.68, { pos: [.03, -.02, .2], hp: [-.02, .25, 0], sp: [-.1, .1, 0], ch: [-.16, .12, -.05], nk: [-.3, .08, 0], hd: [-.45, .1, -.08], jaw: .2, R: [-.6, -.3, -.05], W: [-.3, .9, -.25], pl: 0, ws: .1, L: [.7, -.3, -.2], fR: [-.3, 0, -.28], fL: [.27, 0, .4], tR: .3, cp: .2 }], [1, {}]]),
    /* axe slam: both hands haul the axe up behind the head, then bury it in the ground in front */
    slam: key([[0, {}], [.2, { pos: [0, -.1, -.04], ch: [.1, -.25, 0], R: [-.4, .1, .3], W: [-.1, .9, -.4], pl: 0, wr: -.5, ws: .35, g: 1, gz: .4, eL: [.6, -.5, .3] }],
      [.43, { pos: [0, .02, -.08], hp: [-.1, 0, 0], sp: [-.14, 0, 0], ch: [-.28, 0, 0], nk: [-.1, 0, 0], hd: [-.05, 0, 0], jaw: .25, R: [-.16, .42, .1], W: [0, .5, -.87], pl: 0, wr: 0, ws: .5, g: 1, gz: .42, eR: [-.8, .2, .5], eL: [.8, .2, .5], fR: [-.28, 0, -.1], fL: [.27, 0, .14], cp: .1 }, 'd'],
      [.56, { pos: [0, -.2, .12], hp: [.3, 0, 0], sp: [.3, 0, 0], ch: [.3, 0, 0], nk: [-.2, 0, 0], hd: [-.2, 0, 0], jaw: .35, R: [-.14, -.44, .42], W: [0, -.2, .98], pl: 0, wr: 0, ws: .5, g: 1, gz: .42, eR: [-.9, .1, -.3], eL: [.9, .1, -.3], fR: [-.3, 0, -.16], fL: [.29, 0, .2], cp: .6, shk: .5 }, 'a'],
      [.76, { pos: [0, -.19, .11], hp: [.29, 0, 0], sp: [.29, 0, 0], ch: [.28, 0, 0], nk: [-.15, 0, 0], hd: [-.12, 0, 0], jaw: .12, R: [-.14, -.43, .42], W: [0, -.2, .98], pl: 0, wr: 0, ws: .5, g: 1, gz: .42, eR: [-.9, .1, -.3], eL: [.9, .1, -.3], fR: [-.3, 0, -.16], fL: [.29, 0, .2] }],
      [.9, { pos: [0, -.1, .02], ch: [.2, -.1, 0], R: [-.4, -.1, .4], W: [-.05, .8, .5], pl: 0, wr: -.4, ws: .3, g: 0 }], [1, {}]]),
    /* charge in place: paws the snow, drops the horn level and drives the hooves */
    special: key([[0, {}], [.14, { pos: [0, -.1, -.08], hp: [.2, 0, 0], sp: [.25, 0, 0], ch: [.2, 0, 0], nk: [.2, 0, 0], hd: [.3, 0, 0], R: [-.62, -.25, .0], W: [-.2, .75, -.6], pl: 0, ws: .15, L: [.66, -.3, .1], paw: 1 }],
      [.4, { pos: [0, -.17, -.12], hp: [.34, 0, 0], sp: [.36, 0, 0], ch: [.3, 0, 0], nk: [.26, 0, 0], hd: [.42, 0, 0], jaw: .1, R: [-.64, -.3, -.2], W: [-.25, .45, -.86], pl: 0, ws: .2, L: [.68, -.25, -.1], paw: 1, fR: [-.27, 0, -.12], fL: [.27, 0, .0] }],
      [.48, { pos: [0, -.15, .1], hp: [.42, 0, 0], sp: [.4, 0, 0], ch: [.3, 0, 0], nk: [.12, 0, 0], hd: [.2, 0, 0], jaw: .28, R: [-.62, -.34, -.32], W: [-.3, .3, -.9], pl: 0, ws: .2, L: [.66, -.32, -.34], eL: [.8, .2, -.6], stp: 1, cp: 1, fR: [-.27, 0, -.1], fL: [.27, 0, .06] }, 'a'],
      [.88, { pos: [0, -.15, .12], hp: [.42, 0, 0], sp: [.4, 0, 0], ch: [.3, 0, 0], nk: [.12, 0, 0], hd: [.2, 0, 0], jaw: .28, R: [-.62, -.34, -.32], W: [-.3, .3, -.9], pl: 0, ws: .2, L: [.66, -.32, -.34], eL: [.8, .2, -.6], stp: 1, cp: 1, fR: [-.27, 0, -.1], fL: [.27, 0, .06] }], [1, {}]]),
    /* roar: gathers, then throws head up and arms back and shakes the snow out of his coat */
    roar: key([[0, {}], [.28, { pos: [0, -.14, -.04], hp: [.15, 0, 0], sp: [.28, 0, 0], ch: [.25, 0, 0], nk: [.2, 0, 0], hd: [.3, 0, 0], R: [-.42, -.2, .4], W: [-.1, .98, .1], pl: 0, ws: .05, L: [.42, -.3, .36] }, 'd'],
      [.4, { pos: [0, .01, .04], hp: [-.08, 0, 0], sp: [-.16, 0, 0], ch: [-.24, 0, 0], nk: [-.32, 0, 0], hd: [-.5, 0, 0], jaw: .62, R: [-.76, -.02, -.2], W: [-.55, .8, -.2], pl: 0, ws: .1, L: [.76, -.12, -.24], eR: [-.6, -.2, -.8], eL: [.6, -.3, -.8], fR: [-.31, 0, -.08], fL: [.31, 0, .1], shk: 1, cp: .5 }, 'a'],
      [.82, { pos: [0, .0, .03], hp: [-.07, 0, 0], sp: [-.14, 0, 0], ch: [-.22, 0, 0], nk: [-.3, 0, 0], hd: [-.46, 0, 0], jaw: .56, R: [-.76, -.04, -.2], W: [-.55, .8, -.2], pl: 0, ws: .1, L: [.76, -.14, -.24], eR: [-.6, -.2, -.8], eL: [.6, -.3, -.8], fR: [-.31, 0, -.08], fL: [.31, 0, .1], shk: 1, cp: .3 }], [1, {}]]),
  };
  /* death: reels, drops to his knees, and goes down on his side */
  const DEAD = key([[0, {}], [.16, { pos: [0, -.02, -.1], sp: [-.1, 0, 0], ch: [-.2, 0, .1], nk: [-.3, 0, 0], hd: [-.4, .2, 0], jaw: .5, R: [-.6, -.2, .1], W: [-.3, .9, .2], pl: 0, L: [.7, -.2, -.1], brh: 0 }, 'd'],
    [.42, { pos: [0, -.36, .0], hp: [.1, 0, 0], sp: [.2, 0, .05], ch: [.2, 0, .1], nk: [.2, 0, 0], hd: [.3, .2, 0], jaw: .3, R: [-.6, -.4, .3], W: [-.5, .5, .7], pl: 0, L: [.6, -.5, .3], fR: [-.26, .0, -.3], fL: [.25, 0, -.2], tR: .9, tL: .9, brh: 0, rx: .1 }, 'a'],
    [.64, { pos: [0, -.36, .0], hp: [.2, 0, 0], sp: [.25, 0, .1], ch: [.25, 0, .1], nk: [.1, 0, 0], hd: [.1, .4, 0], jaw: .2, R: [-.5, -.1, .55], W: [-.6, .1, .8], pl: 0, L: [.4, -.1, .6], fR: [-.26, .05, -.34], fL: [.25, .05, -.3], tR: 1.2, tL: 1.2, brh: 0, rx: 1.22, rz: -.3, ly: .2 }, 'a'],
    [.72, { pos: [0, -.36, .0], hp: [.2, 0, 0], sp: [.2, 0, .1], ch: [.22, 0, .1], nk: [.0, 0, 0], hd: [-.05, .5, 0], jaw: .12, R: [-.5, -.1, .55], W: [-.6, .1, .8], pl: 0, L: [.4, -.1, .6], fR: [-.26, .05, -.34], fL: [.25, .08, -.26], tR: 1.2, tL: 1.2, brh: 0, rx: 1.15, rz: -.3, ly: .22 }, 'd'],
    [.84, { pos: [0, -.36, .0], hp: [.2, 0, 0], sp: [.22, 0, .1], ch: [.25, 0, .1], nk: [.04, 0, 0], hd: [.0, .5, 0], jaw: .1, R: [-.5, -.1, .55], W: [-.6, .1, .8], pl: 0, L: [.4, -.1, .6], fR: [-.26, .05, -.34], fL: [.25, .08, -.26], tR: 1.2, tL: 1.2, brh: 0, rx: 1.22, rz: -.3, ly: .2 }, 'a'], [1, { }]]);
  { const last = DEAD[DEAD.length - 2][1]; DEAD[DEAD.length - 1][1] = last; }
  const sample = (K, p, out) => { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; let f = clamp((p - a[0]) / (b[0] - a[0]), 0, 1); f = b[2] === 'a' ? Math.pow(f, 2.4) : b[2] === 'd' ? 1 - Math.pow(1 - f, 2.4) : smooth(f); for (let k = 0; k < PN; k++) out[k] = a[1][k] + (b[1][k] - a[1][k]) * f; };
  const blend = (a, b, w) => { if (w <= 0) return; for (let k = 0; k < PN; k++) a[k] += (b[k] - a[k]) * w; };

  /* ---------------- snow shaken out of the coat ---------------- */
  function flurry(low) {
    const N = low ? 90 : 220, P = new Float32Array(N * 3), Vl = new Float32Array(N * 3), A = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { const a = hs(i, 1) * TAU, y = .55 + hs(i, 2) * 1.0, r = .3 + hs(i, 3) * .22; P.set([Math.sin(a) * r * (y > 1.2 ? 1.1 : 1), y, Math.cos(a) * r * .85 - .03], i * 3); Vl.set([Math.sin(a) * (.5 + hs(i, 4) * 1.1), .2 + hs(i, 5) * 1.3, Math.cos(a) * (.5 + hs(i, 6) * 1.1)], i * 3); A.set([hs(i, 7), .5 + hs(i, 8)], i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('vel', new THREE.BufferAttribute(Vl, 3)); g.setAttribute('ab', new THREE.BufferAttribute(A, 2));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: -1 }, uS: { value: 1 }, uK: { value: 1 } },
      vertexShader: `attribute vec3 vel; attribute vec2 ab; uniform float uT, uS, uK; varying float vA;
        void main(){ float t = uT - ab.x * uK; float life = 1.1 + ab.y * .5, k = clamp(t / life, 0., 1.); vec3 p = position + vel * (1. - exp(-t * 2.2)) * .5 + vec3(0., -1.5 * t * t * .5, 0.); p.y = max(p.y, .02);
          vA = (t > 0. && uT >= 0.) ? (1. - k * k) * smoothstep(0., .06, t) : 0.; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uS * ab.y * (1. - k * .5) / max(.5, -mv.z); }`,
      fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d, d) * 4.; if (r > 1. || vA <= 0.) discard; gl_FragColor = vec4(vec3(.93, .96, 1.) * (1.15 - r * .25), vA * (1. - r) * .85); }` });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 3; return pts;
  }

  /* ---------------- the living model ---------------- */
  function build(low) {
    low = low ? 1 : 0; const S = geo(low), { B, list } = makeBones(S.spec); bindPose(B);
    const mat = material(low), mesh = new THREE.SkinnedMesh(S.geo, mat); mesh.add(B.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
    const root = new THREE.Group(), body = new THREE.Group(), fl = flurry(low); body.scale.setScalar(SC); body.add(mesh); root.add(body); body.add(fl); mesh.position.z = fl.position.z = -.17;   // the head reaches far forward, so the body stands a little behind the origin
    const D = {}, D0 = { wp: V(0, 0, 0), wq: new THREE.Quaternion() }; for (const b of list) D[b.name] = { wp: V(0, 0, 0), wq: new THREE.Quaternion(), rest: V(...b.userData.rest) };
    const par = n => D[B[n].parent.name] || D0;
    const fk = n => { const b = B[n], d = D[n], p = par(n); d.wp.copy(b.position).applyQuaternion(p.wq).add(p.wp); d.wq.multiplyQuaternions(p.wq, b.quaternion); return d; };
    const tq = new THREE.Quaternion(), tq2 = new THREE.Quaternion(), tm = new THREE.Matrix4(), te = new THREE.Euler();
    const setW = (n, q) => { const b = B[n], d = D[n], p = par(n); d.wp.copy(b.position).applyQuaternion(p.wq).add(p.wp); d.wq.copy(q); b.quaternion.copy(p.wq).invert().multiply(q); return d; };
    const eul = (n, x, y, z) => { B[n].rotation.set(x, y, z); return fk(n); };
    const ax = V(), ay = V(), az = V();
    /* orientation whose -y runs along dir and whose +z leans to zh */
    const limbQ = (dir, zh, out) => { ay.copy(dir).normalize().negate(); az.copy(zh).addScaledVector(ay, -zh.dot(ay)); if (az.lengthSq() < 1e-8) az.set(1, 0, 0).addScaledVector(ay, -ay.x); az.normalize(); ax.crossVectors(ay, az); tm.makeBasis(ax, ay, az); return out.setFromRotationMatrix(tm); };
    const gripQ = (w, f, out) => { az.copy(w).normalize(); ay.copy(f).negate().addScaledVector(az, f.dot(az)); if (ay.lengthSq() < 1e-8) ay.set(0, 1, 0); ay.normalize(); ax.crossVectors(ay, az); tm.makeBasis(ax, ay, az); return out.setFromRotationMatrix(tm); };
    const el = V(), tg = V(), nn = V(), pp = V(), pole = V(), sh = V(), fo = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), wv = V(), A = V(), G = V(), yh = V(), t1 = V(), t2 = V();
    /* two-bone reach: from s to t with lengths a and b, bending towards pole; leaves the joint in el and the reached point in tg */
    const ik = (s, t, a, b, pl) => { nn.copy(t).sub(s); let L = nn.length(); nn.multiplyScalar(1 / (L || 1)); L = clamp(L, Math.abs(a - b) + .01, a + b - .004); const c = (a * a + L * L - b * b) / (2 * a * L), sn = Math.sqrt(Math.max(0, 1 - c * c)); pp.copy(pl).addScaledVector(nn, -pl.dot(nn)); if (pp.lengthSq() < 1e-8) pp.set(0, 0, 1); pp.normalize(); el.copy(s).addScaledVector(nn, a * c).addScaledVector(pp, a * sn); tg.copy(s).addScaledVector(nn, L); };
    const arm = (s, target, e) => { const ch = D.chest; sh.copy(D['armU' + s].rest).applyQuaternion(ch.wq).add(ch.wp); pole.copy(e).applyQuaternion(ch.wq); ik(sh, target, AU, AL, pole); t1.copy(pp).negate(); fo.copy(el).sub(sh); setW('armU' + s, limbQ(fo, t1, q1)); fo.copy(tg).sub(el); t1.copy(pp).negate(); setW('armL' + s, limbQ(fo, t1, q1)); fo.normalize(); };
    const leg = (s, sg, f, pitch, k) => { const hp = D.hips; sh.copy(D['legU' + s].rest).applyQuaternion(hp.wq).add(hp.wp); t2.set(f[0], ANK + f[1], f[2]); pole.set(sg * k, 0, 1); ik(sh, t2, LU, LL, pole); t1.copy(pp); fo.copy(el).sub(sh); setW('legU' + s, limbQ(fo, t1, q1)); fo.copy(tg).sub(el); t1.copy(pp); setW('legL' + s, limbQ(fo, t1, q1)); te.set(pitch, sg * .24, 0, 'YXZ'); setW('foot' + s, q1.setFromEuler(te)); };
    /* hanging chains (mantle, loincloth): each link falls under gravity, lags, and is pushed off the body */
    const balls = []; const ball = (n, o, r) => balls.push({ n, o: V(...o), r, c: V() });
    ball('hips', [0, -.02, 0], .33); ball('spine', [0, .04, .05], .36); ball('chest', [0, 0, .03], .37); ball('chest', [0, .2, -.13], .29); ball('legUR', [0, -.14, 0], .23); ball('legUL', [0, -.14, 0], .23); ball('legLR', [0, -.1, 0], .17); ball('legLL', [0, -.1, 0], .17);
    const mkChain = (names, seg, stiff) => ({ names, seg, stiff, dir: names.map(() => V(0, -1, 0)), init: false });
    const cape = mkChain(['cape0', 'cape1', 'cape2', 'cape3', 'cape4'], CS, 9), tab = mkChain(['tab0', 'tab1'], .2, 12), grav = V(), ZH = V(0, -.6, .8);
    const chain = (c, dt, push, t, amp, useBalls) => { for (let i = 0; i < c.names.length; i++) { const n = c.names[i], b = B[n], p = par(n), d = c.dir[i]; A.copy(b.position).applyQuaternion(p.wq).add(p.wp);
      t1.copy(grav).addScaledVector(push, .35 + .3 * i); t1.x += Math.sin(t * 1.7 - i * .8) * amp; t1.z += Math.sin(t * 2.3 - i * 1.1) * amp * .8; t1.normalize();
      if (!c.init) d.copy(t1); else d.lerp(t1, 1 - Math.exp(-dt * (c.stiff - i))).normalize();
      if (useBalls) { t2.copy(A).addScaledVector(d, c.seg); for (const q of balls) { const dd = t2.distanceTo(q.c); if (dd < q.r) t2.sub(q.c).multiplyScalar(q.r / (dd || 1)).add(q.c); } d.copy(t2).sub(A).normalize(); }
      setW(n, limbQ(d, ZH, q1)); } c.init = true; };

    const cur = new Float32Array(PN), tmp = new Float32Array(PN), tmpA = pack({}, IDLE), tmpD = new Float32Array(PN), R = V(), Lh = V(), push = V();
    let t = 0, ph = 0, wk = 0, aw = 0, td = 0, wasDead = false, lastAct = null, actT = 0, shakeT = -1, shakeK = 1;
    const c3 = (k, o) => o.set(cur[OFF[k]], cur[OFF[k] + 1], cur[OFF[k] + 2]), c1 = k => cur[OFF[k]];

    function update(dt, u) {
      dt = Math.min(dt || 0, .1); u = u || {}; const dead = !!u.dead, act = !dead && u.act ? u.act : null, mv = dead ? 0 : u.mv || 0;
      if (dead && !wasDead) td = 0; if (!dead && wasDead) { td = 0; cape.init = tab.init = false; } wasDead = dead; if (dead) td += dt;
      const still = dead && td > 1.9; if (!still) t += dt; const live = dead ? clamp(1 - td / .5, 0, 1) : 1, e = (k) => 1 - Math.exp(-dt * k);
      /* base: idle with breath and a slow shift of weight */
      cur.set(IDLE); const br = Math.sin(t * 1.55), br2 = Math.sin(t * 1.55 - .9), sw = Math.sin(t * .47);
      /* walk */
      wk += ((act ? 0 : clamp(mv / 1.0, 0, 1)) - wk) * e(7); const STR = .3; ph += dt * mv * .6 / (2 * STR * SC);
      if (wk > .001) { tmp.set(IDLE); const o = OFF, s1 = Math.sin(ph * TAU), c2 = Math.cos(ph * TAU * 2);
        for (const [s, po, x] of [['R', 0, -.24], ['L', .5, .24]]) { const c = (ph + po) % 1, i = o['f' + s]; if (c < .6) { tmp[i] = x; tmp[i + 1] = 0; tmp[i + 2] = lerp(STR, -STR, c / .6) + .03; tmp[o['t' + s]] = lerp(-.12, .3, Math.pow(c / .6, 2)); } else { const q = (c - .6) / .4; tmp[i] = x; tmp[i + 1] = Math.sin(PI * q) * .17 + .02 * (1 - q); tmp[i + 2] = lerp(-STR, STR, smooth(q)) + .03; tmp[o['t' + s]] = lerp(.3, -.12, smooth(q * 1.3)) + Math.sin(PI * q) * .25; } }
        tmp[o.pos] = -.045 * s1; tmp[o.pos + 1] = -.085 + .035 * c2; tmp[o.pos + 2] = .03; tmp[o.hp] = .1; tmp[o.hp + 1] = -.12 * Math.cos(ph * TAU); tmp[o.hp + 2] = .05 * s1;
        tmp[o.sp] = .2; tmp[o.sp + 2] = -.04 * s1; tmp[o.ch] = .16 + .03 * c2; tmp[o.ch + 1] = .16 * Math.cos(ph * TAU); tmp[o.ch + 2] = -.03 * s1; tmp[o.nk] = .08 - .03 * c2; tmp[o.nk + 1] = 0; tmp[o.hd] = .16 + .04 * Math.cos(ph * TAU * 2 - .6); tmp[o.hd + 1] = -.06 * Math.cos(ph * TAU);
        tmp[o.R] = -.52; tmp[o.R + 1] = -.12 + .02 * c2; tmp[o.R + 2] = .36; tmp[o.W] = -.2; tmp[o.W + 1] = .93; tmp[o.W + 2] = .26 + .05 * c2; tmp[o.pl] = 0; tmp[o.ws] = .12;
        tmp[o.L] = .62; tmp[o.L + 1] = -.44 + .03 * c2; tmp[o.L + 2] = .1 + .24 * Math.cos(ph * TAU); tmp[o.cp] = .35; blend(cur, tmp, wk); }
      /* acts */
      if (act) { if (act !== lastAct && (!lastAct || act.t < actT)) aw = Math.min(aw, .0); lastAct = act; actT = act.t; const K = ACTS[act.n] || ACTS.atk; sample(K, clamp(act.t / (act.d || 1), 0, 1), tmpA); aw += (1 - aw) * e(22); } else { lastAct = null; aw += (0 - aw) * e(9); }
      blend(cur, tmpA, aw); const ta = act ? act.t : t, o = OFF;
      /* stamping hooves and pawing, laid over the special */
      const stp = c1('stp') * aw, paw = c1('paw') * aw;
      if (act && stp > .01) { const s = ta * 6.5, f = s % 1, sd = Math.floor(s) % 2, i = o[sd ? 'fL' : 'fR'], up = Math.pow(Math.sin(PI * Math.min(1, f * 1.25)), 1.4); cur[i + 1] += .2 * up * stp; cur[i + 2] += (.12 - .3 * f) * stp; cur[o[sd ? 'tL' : 'tR']] += .5 * up * stp;
        const hit = Math.exp(-f * 7); cur[o.pos + 1] += (-.035 * hit + .02) * stp; cur[o.pos] += (sd ? -.03 : .03) * stp; cur[o.ch + 2] += (sd ? .06 : -.06) * stp * (1 - f); cur[o.hd] += .07 * hit * stp; cur[o.hd + 2] += Math.sin(ta * 21) * .05 * stp; cur[o.L + 2] += (sd ? .1 : -.1) * stp; cur[o.sp] += .03 * hit * stp; }
      if (act && paw > .01) { const s = ta * 2.6, f = s % 1, i = o.fR; cur[i + 2] += (f < .55 ? lerp(.3, -.28, smooth(f / .55)) : lerp(-.28, .3, smooth((f - .55) / .45))) * paw; cur[i + 1] += (f < .55 ? .01 : Math.sin(PI * (f - .55) / .45) * .14) * paw; cur[o.tR] += (f < .55 ? .25 : -.2) * paw; cur[o.hd + 2] += Math.sin(s * TAU) * .05 * paw; cur[o.pos] += .04 * paw; }
      /* death */
      if (dead) { sample(DEAD, clamp(td / 1.75, 0, 1), tmpD); blend(cur, tmpD, clamp(td / .1, 0, 1)); }
      /* breath, sway, shiver */
      const brh = c1('brh') * live * (1 - wk * .5); cur[o.ch] += -.022 * br * brh; cur[o.sp] += -.012 * br2 * brh; cur[o.pos + 1] += .008 * br * brh; cur[o.hd] += (.02 * br2 + .012 * Math.sin(t * .83)) * brh; cur[o.hd + 1] += .05 * Math.sin(t * .37) * brh; cur[o.pos] += .022 * sw * brh; cur[o.hp + 2] += .015 * sw * brh; cur[o.L + 1] += -.012 * br * brh; cur[o.R + 1] += .008 * br * brh;
      const shk = c1('shk'); if (shk > .01) { const s = Math.sin(ta * 34), s2 = Math.sin(ta * 47 + 1); cur[o.ch + 1] += s * .075 * shk; cur[o.hp + 1] -= s * .05 * shk; cur[o.sp + 1] += s2 * .04 * shk; cur[o.hd + 2] += s2 * .06 * shk; cur[o.hd + 1] += s * .04 * shk; cur[o.jaw] += s2 * .03 * shk; cur[o.L] += s * .02 * shk; cur[o.R] -= s * .02 * shk; }
      /* snort: a short toss of the head every few seconds */
      const sn = (t % 6.3) / .9, snort = sn < 1 ? Math.sin(PI * sn) * Math.sin(PI * sn) * brh * (1 - aw) : 0; cur[o.hd] -= .1 * snort; cur[o.nk] -= .05 * snort; cur[o.jaw] += .06 * snort;

      /* ---- solve ---- */
      body.rotation.set(c1('rx'), c1('ry'), c1('rz')); body.position.set(0, c1('ly') * SC, c1('rx') * .0);
      B.hips.position.set(cur[o.pos], HIP + cur[o.pos + 1], cur[o.pos + 2]); eul('hips', cur[o.hp], cur[o.hp + 1], cur[o.hp + 2]); eul('spine', cur[o.sp], cur[o.sp + 1], cur[o.sp + 2]); eul('chest', cur[o.ch], cur[o.ch + 1], cur[o.ch + 2]); eul('neck', cur[o.nk], cur[o.nk + 1], cur[o.nk + 2]); eul('head', cur[o.hd], cur[o.hd + 1], cur[o.hd + 2]); fk('skull');
      eul('jaw', c1('jaw'), 0, 0); const fl1 = Math.max(0, Math.sin(t * 2.9 + 1) - .86) * 5 * live, fl2 = Math.max(0, Math.sin(t * 2.3) - .9) * 6 * live; eul('earR', -.1 - fl1 * .4 - shk * .3, 0, .15 + fl1 * .5); eul('earL', -.1 - fl2 * .4 - shk * .3, 0, -.15 - fl2 * .5);
      eul('tail0', .5 + .1 * Math.sin(t * 1.3) * live + wk * .2, 0, .25 * Math.sin(t * 2.1) * live); eul('tail1', .2, 0, .35 * Math.sin(t * 2.1 - .9) * live);
      const ch = D.chest;
      /* right arm and the axe */
      c3('R', R).applyQuaternion(ch.wq).add(ch.wp); c3('eR', t2); arm('R', R, t2); c3('W', wv).normalize(); gripQ(wv, fo, q2); const hR = setW('handR', q2);
      A.set(0, -GRIP, 0).applyQuaternion(q2).add(hR.wp); const plant = clamp((BUTT - .02) - A.y / Math.max(.3, wv.y), -.3, .78), slide = lerp(c1('ws'), plant, c1('pl')); B.axe.position.set(0, -GRIP, slide); eul('axe', 0, 0, c1('wr'));
      { const lift = clamp(t1.copy(D.armLR.wp).sub(D.armUR.wp).normalize().applyQuaternion(tq.copy(ch.wq).invert()).y + .6, 0, 1.4); eul('pauR', 0, 0, -lift * .5); }
      /* left arm: free, or on the haft */
      c3('L', Lh).applyQuaternion(ch.wq).add(ch.wp); const g = c1('g'); c3('eL', t2); const eLx = t2.x, eLy = t2.y, eLz = t2.z;
      if (g > .001) { G.copy(A).addScaledVector(wv, c1('gz')); arm('L', G, t2); gripQ(wv, fo, q3); yh.set(0, 1, 0).applyQuaternion(q3); G.addScaledVector(yh, GRIP); Lh.lerp(G, g); t2.set(eLx, eLy, eLz); }
      arm('L', Lh, t2); q3.copy(D.armLL.wq); if (g > .001) { gripQ(wv, fo, tq2); q3.slerp(tq2, g); } setW('handL', q3);
      { const lift = clamp(t1.copy(D.armLL.wp).sub(D.armUL.wp).normalize().applyQuaternion(tq.copy(ch.wq).invert()).y + .6, 0, 1.4); eul('pauL', 0, 0, lift * .5); }
      /* legs */
      leg('R', -1, [cur[o.fR], cur[o.fR + 1], cur[o.fR + 2]], c1('tR'), c1('kR')); leg('L', 1, [cur[o.fL], cur[o.fL + 1], cur[o.fL + 2]], c1('tL'), c1('kL'));
      /* mantle and loincloth */
      for (const q of balls) q.c.copy(q.o).applyQuaternion(D[q.n].wq).add(D[q.n].wp);
      grav.set(0, -1, 0).applyQuaternion(tq.copy(body.quaternion).invert()); const cpv = c1('cp'); push.set(0, .25 * cpv, -1.5 * cpv - .1); chain(cape, still ? 0 : dt, push, t, (.03 + .09 * cpv + .05 * shk) * live, true); push.set(0, 0, .12 * cpv); chain(tab, still ? 0 : dt, push, t + 2, .03 * live, false);
      /* snow from the coat while he roars */
      if (act && act.n === 'roar') { shakeT = act.t - (act.d || 1) * .36; shakeK = .9; } else if (shakeT >= 0) shakeT += dt; if (shakeT > 3.2 || dead) shakeT = -1;
      fl.visible = shakeT >= 0; fl.material.uniforms.uT.value = shakeT; fl.material.uniforms.uK.value = shakeK; fl.material.uniforms.uS.value = (low ? 150 : 190) * SC * .16 * (typeof gl !== 'undefined' && gl.getPixelRatio ? gl.getPixelRatio() : 1);
    }
    update(0, null);
    return { root, mats: [mat], update };
  }
  return { name: 'The Rhinoceros King', h: 5, build };
})();
