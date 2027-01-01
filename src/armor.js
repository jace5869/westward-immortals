/* ============================================================
   ARMOUR — the two highest outfits of every hero. Each is a repaint
   (wear.js) whose plates carry light of their own, shoulder guards that
   ride on the upper arms, something on the back, and an air about it.
   A look says: glow [kind, strength, speed, fineness, colour] (kinds in
   sculpt.js: 1 cracks, 2 seams between scales, 3 veins, 4 stars) and
   aura { c, sh, n, vy, s, l, r }: what drifts off the one who wears it.
   Shoulder pieces are drawn for the right arm, in the arm's own space:
   the arm runs down -y, and out-and-up from the shoulder is -x.
   ============================================================ */
const aGlow = (c, e = 2.2, r = .3) => wM(c, r, .2, e), aGrad = (a, b, e0 = 1.6, e1 = .6) => { const A = H('#' + a), B = H('#' + b); return M((u, v) => [...mix(A, B, smooth(v * 1.15)), lerp(e0, e1, v)], .5); };
/* three lames over the shoulder. P: a plate, b trim, g glow (hex), r rough, m metal */
function aPaul(P, orn) {
  const A = H('#' + P.a), B = H('#' + P.b), G = H('#' + P.g), pl = (x0, seam) => M((x, y, z) => { const rim = smooth((x - x0) / .016), s = seam ? Math.exp(-Math.pow((x - seam) / .006, 2)) : 0, fl = Math.pow(Math.abs(Math.sin(Math.atan2(z, y + .04) * 5)), 24) * (1 - rim) * smooth((x + .15) * 30), k = Math.max(s, fl * .55); return [...mix(mix(mix(A, B, rim), mix(A, [0, 0, 0], .45), fl * .6), G, k), k * (P.e ?? 2.4)]; }, P.r ?? .3, P.m ?? 1);
  const L = [sdf([E(WB, [-.04, .0, 0], [.118, .088, .128]), E(WB, [.075, -.03, 0], [.13, .17, .2], { neg: 1, s: .012 })], pl(-.012, -.05), { k: .012, cell: .0125 }),
    sdf([E(WB, [-.045, -.085, 0], [.1, .075, .112]), E(WB, [.065, -.1, 0], [.12, .15, .18], { neg: 1, s: .012 })], pl(-.016, -.058), { k: .012, cell: .0125 }),
    sdf([E(WB, [-.04, -.16, 0], [.084, .066, .096]), E(WB, [.06, -.17, 0], [.11, .13, .16], { neg: 1, s: .012 })], pl(-.014, 0), { k: .012, cell: .0125 })];
  const up = [-.75, .66, 0], gm = aGlow(P.g, P.e ?? 2.4);
  if (orn === 'spike') L.push(sdf([C(WB, [-.13, .0, 0], [-.31, .1, 0], .03, .002), C(WB, [-.12, -.01, .07], [-.24, .05, .14], .02, .002), C(WB, [-.12, -.01, -.07], [-.24, .05, -.14], .02, .002)], pl(-.2, -.2), { cell: .011 }), sdf([E(WB, [-.145, .0, 0], [.022, .028, .028])], gm, { cell: .009 }));
  if (orn === 'horn') L.push(sdf(strand(WB, [[-.12, .01, 0], [-.23, .07, -.01], [-.3, .18, -.02], [-.31, .31, -.01], [-.27, .42, .02]], .042, .004), M((x, y) => [...mix(A, G, smooth((y - .2) * 4.5)), smooth((y - .26) * 5) * 2.2], .3, .6), { cell: .011 }), sdf([T(WB, [-.135, .015, 0], .046, .01, { rot: [0, 0, 1.05] })], wM(P.b, .25, 1), { cell: .009 }));
  if (orn === 'flame') for (let i = 0; i < 7; i++) { const z = (i - 3) * .034, j = hash3(i, 3, 1); L.push(blade([-.1 - .02 * Math.cos(z * 14), .02, z], [up[0] - .1, up[1] + .5, z * 2.2], [0, 0, 1], .2 + .12 * j, .075, aGrad(P.hot || 'fff0a0', P.g, 2.6, 1), { curl: .2 * Math.sin(i * 2.1) })); }
  if (orn === 'fin') for (let i = 0; i < 4; i++) L.push(blade([-.12, .0 - i * .055, -.02], [-.8, .45 - i * .3, -.5], [0, .3, 1], .26 - i * .035, .11, M((u, v) => [...mix(A, G, smooth(v * 1.1)), smooth((v - .45) * 2.4) * 1.8], .3, .7), { curl: .25, nv: 6 }));
  if (orn === 'feather') for (let i = 0; i < 6; i++) L.push(blade([-.11, .03 - i * .03, .02 - i * .02], [-.75 - i * .05, .62 - i * .2, -.55], [.2, .3, 1], .3 - i * .03, .08, M((u, v) => [...mix(mix(A, B, .5), G, smooth((v - .3) * 1.6)), smooth((v - .5) * 2.2) * 1.6], .35, .6), { curl: .18, nv: 6 }));
  if (orn === 'skull') L.push(sdf([E(WB, [-.15, .02, 0], [.062, .07, .066]), E(WB, [-.128, -.05, 0], [.04, .034, .046]), E(WB, [-.2, .01, .032], [.02, .022, .02], { neg: 1 }), E(WB, [-.2, .01, -.032], [.02, .022, .02], { neg: 1 })], wM(P.bone || 'e8e0cc', .6), { k: .014, cell: .009 }), sdf([E(WB, [-.186, .01, .032], .017), E(WB, [-.186, .01, -.032], .017)], gm, { cell: .007 }));
  if (orn === 'crystal') for (const [x, y, z, dx, dy, dz, l, r] of [[-.12, .02, 0, -.7, .7, 0, .3, .04], [-.12, .0, .06, -.6, .5, .5, .2, .03], [-.12, .0, -.06, -.6, .5, -.5, .22, .03], [-.1, -.06, .04, -.9, .1, .3, .16, .026], [-.1, -.06, -.05, -.9, .15, -.35, .15, .026]]) L.push(sdf([C(WB, [x, y, z], [x + dx * l * .45, y + dy * l * .45, z + dz * l * .45], r * .7, r), C(WB, [x + dx * l * .45, y + dy * l * .45, z + dz * l * .45], [x + dx * l, y + dy * l, z + dz * l], r, .002)], M((px, py) => { const t = clamp((Math.hypot(px - x, py - y)) / l, 0, 1); return [...mix(A, G, t), .5 + t * 2]; }, .12, .3), { k: .004, cell: .009 }));
  if (orn === 'petal') for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; L.push(blade([-.06, -.02 + Math.sin(a) * .0, Math.sin(a) * .1], [-.75 * Math.cos(a) - .2, .55, Math.sin(a) * .9], [-.3, -.4, Math.sin(a)], .2, .11, M((u, v) => [...mix(B, G, smooth((v - .35) * 1.7)), smooth((v - .55) * 2.4) * 1.5], .35, .3), { cup: .6, curl: -.2, nv: 6 })); }
  if (orn === 'cloud') L.push(sdf([E(WB, [-.15, .03, 0], [.05, .045, .06]), E(WB, [-.13, .07, .05], [.04, .036, .04]), E(WB, [-.13, .07, -.05], [.04, .036, .04]), E(WB, [-.19, .08, 0], [.036, .034, .04]), T(WB, [-.16, .05, 0], .07, .012, { rot: [0, 0, 1.2] })], M((x, y, z) => { const s = Math.sin(Math.atan2(z, y - .05) * 3 + Math.hypot(z, y - .05) * 60); return [...mix(B, G, smooth(s * 2)), smooth(s * 2) * 1.2]; }, .3, .7), { k: .02, cell: .01 }));
  if (orn === 'drum') L.push(sdf([T(WB, [-.15, .02, 0], .058, .022, { rot: [0, 0, 1.2] })], wM(P.b, .3, 1), { cell: .01 }), sdf([E(WB, [-.155, .022, 0], [.022, .056, .056], { rot: [0, 0, -.37] })], M((x, y, z) => { const a = Math.atan2(z, y - .02), r = Math.hypot(z, y - .02), s = Math.sin(a * 3 + r * 70); return [...mix(A, G, smooth(s * 3)), smooth(s * 3) * 2.2]; }, .4), { cell: .009 }));
  if (orn === 'leaf') for (let i = 0; i < 5; i++) L.push(blade([-.1, .02 - i * .03, (i - 2) * .03], [-.8, .55 - i * .25, (i - 2) * .35], [.2, .4, 1], .26 - Math.abs(i - 2) * .03, .12, M((u, v) => { const vein = Math.exp(-Math.pow((u - .5) / .06, 2)) + .6 * Math.exp(-Math.pow(Math.sin((v * 7 - Math.abs(u - .5) * 9) * Math.PI) / .22, 2)) * (v > .12 ? 1 : 0); return [...mix(A, G, clamp(vein, 0, 1)), clamp(vein, 0, 1) * 1.8]; }, .45, .2), { nu: 6, nv: 9, cup: .4, curl: .15 }));
  return L;
}
/* ---- on the back (chest space: the back is at z -.2, the shoulders at y .19) ---- */
/* the four flags of a stage general */
function aFlags(P) {
  const L = [], A = H('#' + P.a), B = H('#' + P.b), G = H('#' + P.g);
  for (const k of [-1, 1]) for (const i of [0, 1]) { const p0 = [k * (.06 + i * .05), .07, -.21], d = V3(k * (.3 + i * .5), 1 - .22 * i, -.3).normalize(), len = .8 - i * .12, at = t => [p0[0] + d.x * len * t, p0[1] + d.y * len * t, p0[2] + d.z * len * t], side = V3(k, -.12 - .3 * i, -.1).normalize();
    L.push(sdf([C(WB, p0, at(1), .012, .008)], wM(P.b, .25, 1), { cell: .011 }), sdf([E(WB, at(1.03), [.016, .03, .016])], aGlow(P.g, 2.6), { cell: .008 }));
    L.push(grid(WB, 7, 10, (u, v) => { const q = at(lerp(lerp(.4, .97, v), .52, u)), w = (.3 - i * .04) * u, c = .045 * Math.sin(u * 3.2 + v * 3 + i * 2); return [q[0] + side.x * w, q[1] + side.y * w, q[2] + side.z * w - c * u]; }, M((u, v) => { const e = Math.min(v, 1 - v) * (1 - u), edge = clamp(smooth((.085 - e) * 18) + smooth((.05 - u) * 30), 0, 1), em = Math.hypot((u - .3) * 1.5, (v - .5) * (1 + u)) < .17 ? 1 : 0; return [...mix(mix(A, G, em), B, edge * (1 - em)), em * 2.2 + edge * .35]; }, .55, .1))); }
  L.push(sdf([B_(WB, [0, .1, -.22], [.09, .07, .02], .015)], wM(P.b, .3, 1), { cell: .012 })); return L;
}
const B_ = B;
/* a great wheel of light behind the shoulders. kind: star, lotus, fire, pearl. Drawn round its own middle, so it can turn */
function aWheel(P, kind) {
  const L = [], A = H('#' + P.a), Bc = H('#' + P.b), G = H('#' + P.g), R = kind === 'pearl' ? .43 : .47, n = { star: 12, lotus: 14, fire: 16, pearl: 9 }[kind];
  L.push(sdf([T(WB, [0, 0, 0], R, .016, { rot: [Math.PI / 2, 0, 0] })], wM(P.b, .22, 1, .05), { cell: .014 }));
  L.push(grid(WB, 48, 2, (u, v) => { const a = u * TAU, r = lerp(R - .075, R - .028, v); return [Math.sin(a) * r, Math.cos(a) * r, .004]; }, M((u, v) => { const s = .5 + .5 * Math.sin(u * TAU * n * 2); return [...mix(A, G, s), .5 + 1.9 * s]; }, .4, .3), { wrap: 1 }));
  for (let i = 0; i < n; i++) { const a = i / n * TAU, s = Math.sin(a), c = Math.cos(a), odd = i % 2;
    if (kind === 'star') { L.push(blade([s * R, c * R, 0], [s, c, 0], [0, 0, 1], odd ? .13 : .3, odd ? .05 : .07, M((u, v) => [...mix(Bc, G, smooth(v * 1.4)), .5 + v * 2.2], .3, .7), { nu: 2, nv: 5, shape: v => 1 - v })); if (!odd) L.push(sdf([E(WB, [s * (R + .34), c * (R + .34), 0], .02)], aGlow(P.g, 3), { cell: .009 })); }
    if (kind === 'lotus') L.push(blade([s * (R - .01), c * (R - .01), -.005], [s, c, .18], [0, 0, 1], odd ? .17 : .23, .15, M((u, v) => [...mix(mix(A, Bc, .35), G, smooth((v - .25) * 1.5)), smooth((v - .4) * 1.9) * 1.7], .4, .2), { cup: .5, nv: 6 }));
    if (kind === 'fire') L.push(blade([s * (R - .01), c * (R - .01), 0], [s - c * .55, c + s * .55, 0], [0, 0, 1], .2 + .14 * hash3(i, 5, 2), .12, aGrad(P.hot || 'fff0a0', P.g, 2.8, 1.1), { curl: .1, nv: 6 }));
    if (kind === 'pearl') L.push(sdf([E(WB, [s * R, c * R, 0], odd ? .034 : .05)], M((x, y, z, nx, ny, nz) => [...mix(G, [1, 1, 1], clamp(.3 + nz * .5 + ny * .3, 0, 1)), 1.5], .1, .3), { cell: .011 })); }
  return L;
}
/* wings. cicada: four amber panes with lit veins. bone: struts with ghost fire between them */
function aWings(P, kind) {
  const L = [], A = H('#' + P.a), Bc = H('#' + P.b), G = H('#' + P.g);
  for (const k of [-1, 1]) {
    if (kind === 'cicada') for (const [l, w, dy, dz, e] of [[.95, .3, .5, -.38, 0], [.62, .24, -.12, -.3, 1]]) L.push(grid(WB, 10, 18, (u, v) => { const x = Math.pow(Math.max(0, 1 - Math.pow(2 * v - 1, 2)), .42) * (.4 + .6 * smooth(v * 2.4)) * w * (u - .5) * 1.25, q = v * l; return [k * (.07 + q * .78 + x * .25), .12 + q * dy + x * .9 - (e ? .05 : 0), -.22 + q * dz + .05 * Math.sin(v * 3)]; }, M((u, v) => { const vn = Math.exp(-Math.pow((u - .5) / .05, 2)) + Math.exp(-Math.pow(Math.sin((v * 9 + Math.abs(u - .5) * 7) * Math.PI) / .2, 2)) * .8 + smooth((Math.abs(u - .5) - .43) * 30), g = clamp(vn, 0, 1); return [...mix(A, G, g), .25 + g * 2]; }, .16, .35)));
    if (kind === 'bone') { const J = [[k * .07, .1, -.23], [k * .3, .42, -.34], [k * .62, .58, -.38]]; L.push(sdf(strand(WB, J, .034, .018), wM(P.bone || 'e8e0cc', .55), { cell: .012 })); for (let i = 0; i < 4; i++) { const t = i / 3, tip = [k * (.95 - t * .5), .5 - t * .62, -.4 + t * .08], f = [J[2], [k * (.8 - t * .32), .56 - t * .3, -.41], tip]; L.push(sdf(strand(WB, f, .02, .004), wM(P.bone || 'e8e0cc', .55), { cell: .01 })); if (i < 3) { const t2 = (i + 1) / 3, tip2 = [k * (.95 - t2 * .5), .5 - t2 * .62, -.4 + t2 * .08]; L.push(grid(WB, 5, 6, (u, v) => { const a = lerp(tip[0], tip2[0], u), b = lerp(tip[1], tip2[1], u), c = lerp(tip[2], tip2[2], u), s = 1 - .22 * Math.sin(u * Math.PI); return [lerp(J[2][0], a, v * s), lerp(J[2][1], b, v * s), lerp(J[2][2], c, v * s) + .02 * Math.sin(u * Math.PI)]; }, M((u, v) => [...mix(A, G, smooth(v * 1.2)), .25 + 1.6 * smooth(v * 1.3) * (.6 + .4 * Math.sin(u * 9))], .5))); } } }
  }
  return L;
}
/* a horned moon behind the head, with a few stars */
function aMoon(P, k = 1) {
  const G = H('#' + P.g), L = [sdf([E(WB, [0, 0, 0], [.4 * k, .4 * k, .028]), E(WB, [0, .13 * k, 0], [.33 * k, .33 * k, .12], { neg: 1, s: .006 })], M((x, y) => { const t = clamp((y / k + .4) / .5, 0, 1); return [...mix(G, [1, 1, 1], .35 + .4 * t), 1.5 + t * .9]; }, .25, .2), { k: .004, cell: .0125 })];
  for (const [x, y, r] of [[-.3, .28, .02], [.26, .34, .026], [0, .42, .018], [-.14, .5, .014], [.4, .16, .016]]) L.push(sdf([E(WB, [x * k, y * k, .01], r)], aGlow(P.b, 3), { cell: .008 })); return L;
}
/* long crystals that hang in the air behind the shoulders */
function aShards(P) {
  const L = [], A = H('#' + P.a), G = H('#' + P.g);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .36, s = Math.sin(a), c = Math.cos(a), l = .34 - Math.abs(i - 3) * .035, r = .034 - Math.abs(i - 3) * .003, b = [s * .34, .14 + c * .34, -.02 * Math.abs(i - 3)], m = [s * (.34 + l * .4), .14 + c * (.34 + l * .4), b[2]], t = [s * (.34 + l), .14 + c * (.34 + l), b[2]], q = [s * .26, .14 + c * .26, b[2]];
    L.push(sdf([C(WB, q, b, .003, r), C(WB, b, m, r, r * .92), C(WB, m, t, r * .92, .002)], M((x, y) => { const k = clamp((Math.hypot(x, y - .14) - .26) / (l + .08), 0, 1); return [...mix(A, G, k), .45 + 2.1 * k]; }, .1, .35), { k: .003, cell: .0095 })); }
  return L;
}
/* the drums of the thunder god, on an arc */
function aDrums(P) {
  const L = [], A = H('#' + P.a), G = H('#' + P.g), R = .5, pts = []; for (let i = 0; i <= 12; i++) { const a = lerp(-2.05, 2.05, i / 12); pts.push([Math.sin(a) * R, Math.cos(a) * R, 0]); }
  L.push(sdf(strand(WB, pts, .014, .014), wM(P.b, .25, 1), { cell: .012 }));
  for (let i = 0; i < 7; i++) { const a = lerp(-1.9, 1.9, i / 6), x = Math.sin(a) * R, y = Math.cos(a) * R; L.push(sdf([E(WB, [x, y, 0], [.078, .078, .05])], M((px, py, pz, nx, ny, nz) => { if (Math.abs(nz) < .6) return [...H('#' + P.b), 0]; const dx = px - x, dy = py - y, r = Math.hypot(dx, dy), s = Math.sin(Math.atan2(dx, dy) * 3 + r * 75 + i); return [...mix(A, G, smooth(s * 3)), smooth(s * 3) * 2.3 * smooth((.07 - r) * 40)]; }, .35, .4), { cell: .0105 })); }
  return L;
}
/* fins down the spine, the tallest between the shoulders */
function aSpine(P, wk = 1) {
  const L = [], A = H('#' + P.a), G = H('#' + P.g);
  for (let i = 0; i < 6; i++) { const y = .34 - i * .11, l = [.3, .42, .36, .28, .21, .15][i]; L.push(blade([0, y, -.2 - (i < 2 ? .02 * (2 - i) : 0)], [0, .55 - i * .08, -1], [1, 0, 0], l, .17 - i * .012, M((u, v) => { const r = Math.exp(-Math.pow(Math.sin((u * 5) * Math.PI) / .3, 2)) * v; return [...mix(A, G, clamp(smooth(v * 1.2) * .6 + r * .5, 0, 1)), .2 + 1.9 * smooth((v - .3) * 1.6) + r * .5]; }, .3, .6), { nu: 6, nv: 7, curl: .12, shape: v => Math.sin(Math.PI * Math.pow(clamp(v * .9 + .1, 0, 1), .55)) })); }
  for (const k of [-1, 1]) L.push(sdf(strand(WB, [[k * .08, .28, -.22], [k * .22, .46, -.36], [k * .42, .52, -.5], [k * .62, .42, -.6], [k * .74, .22, -.62]].slice(0, wk < 1 ? 3 : 5), .022, .004), M((x, y, z) => { const t = clamp(Math.abs(x) / .74, 0, 1); return [...mix(A, G, t), .3 + 2 * t]; }, .3, .5), { cell: .011 }));
  return L;
}
/* a fan of great leaves, or of blades, spread behind */
function aFan(P, kind) {
  const L = [], A = H('#' + P.a), Bc = H('#' + P.b), G = H('#' + P.g), n = kind === 'blade' ? 6 : 9;
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (kind === 'blade' ? .5 : .33), s = Math.sin(a), c = Math.cos(a), p = [s * .12, .12 + c * .12, -.26 - .012 * Math.abs(i - (n - 1) / 2)];
    if (kind === 'blade') { const tip = [s * .86, .12 + c * .86, p[2] - .06], g0 = [s * .3, .12 + c * .3, p[2]], side = [c, -s, 0]; L.push(grid(WB, 4, 10, (u, v) => { const w = (u - .5) * .066 * (v < .9 ? 1 - v * .25 : (1 - v) / .1 * .775), q = [lerp(g0[0], tip[0], v), lerp(g0[1], tip[1], v), lerp(g0[2], tip[2], v)]; return [q[0] + side[0] * w, q[1] + side[1] * w, q[2] + .014 * (1 - Math.abs(u - .5) * 2)]; }, M((u, v) => { const e = Math.max(smooth((Math.abs(u - .5) - .32) * 9), Math.exp(-Math.pow((u - .5) / .05, 2)) * .8); return [...mix(A, G, e), e * 2.2 + .1]; }, .18, 1)), sdf([B_(WB, g0, [.07, .014, .014], .008, { rot: [0, 0, -a] }), C(WB, p, g0, .014, .014), E(WB, p, .024)], wM(P.b, .25, 1), { cell: .009 })); }
    else L.push(blade(p, [s, c, -.22], [0, 0, 1], .62 - Math.abs(i - 4) * .05, .2, M((u, v) => { const vein = Math.exp(-Math.pow((u - .5) / .05, 2)) + .7 * Math.exp(-Math.pow(Math.sin((v * 8 - Math.abs(u - .5) * 8) * Math.PI) / .2, 2)) * smooth(v * 6); return [...mix(mix(A, Bc, v * .5), G, clamp(vein, 0, 1)), clamp(vein, 0, 1) * 1.9 + .08]; }, .45, .15), { nu: 8, nv: 12, cup: .35, curl: -.1 })); }
  return L;
}
/* ---- the sixteen ---- sh: [ornament, colours] for the shoulders; back: [maker, colours, where its middle is, how it moves] */
const ARMORS = {
  wukong: [
    { not: /^weapon/, n: 'Dragon King\u2019s Gold Mail', d: 'The Dragon Kings of the four seas handed over this golden mail to be rid of him.', th: 'ffe08a', dye: 'red c41a1a|scarf e8301c g.3|dark 2a0d10|trim fff0b0 g1.6|gold ffd35e m1 r.18 p.9|goldD d99a2e m1 r.22 p.9|iron b87a1e m1 r.25 p.8|bronze c8922e m1 r.25 p.8|gem ff3a2a g3|jade fff2a0 g3', glow: [2, 1.5, 1, 30, 'fff0b0'], aura: { c: ['ffe9a0', 'ffb52e'], sh: 'star', n: 5, vy: 1.1, s: .22, l: .9 },
      sh: ['feather', { a: 'c8922e', b: 'ffe08a', g: 'ffc23a' }], back: [() => aFlags({ a: 'b3141c', b: 'ffd777', g: 'ffd23a' }), null, ['sway', .03, 1.3]] },
    { n: 'Star-Forged Sage', d: 'He was struck from a stone that had drunk starlight since the world began.', th: 'cfe0ff', dye: 'fur d9dbe8|furL ffffff|furD 8c90a8|red 1a1c4a p.5|scarf 4a5cff g.7|dark 0c0d24 p.6|trim ffe9a0 g1.4|gold e6ecff m1 r.2|goldD 8f9ad6 m1 r.25|iron 14163a m1 r.3 p.9|bronze 23286a m1 r.3 p.9|gem 8fb4ff g3.2|jade fff0a0 g3', glow: [4, 2.4, 1, 22, 'cfe0ff'], aura: { c: ['ffffff', '8fb4ff', 'ffe9a0'], sh: 'star', n: 6, vy: .5, s: .2, l: 1.3 },
      sh: ['cloud', { a: '23286a', b: 'e6ecff', g: '8fb4ff' }], back: [() => aWheel({ a: '14163a', b: 'e6ecff', g: 'cfe0ff' }, 'star'), [0, .3, -.36], ['spin', .22]] }],
  tang: [
    { n: 'Cassock of Nine Jewels', d: 'Guanyin\u2019s gift. Who wears it is safe from wolves, tigers and the wheel of rebirth.', th: 'fff0c0', dye: 'silk fff4d6|silkD f0d9a0|cream ffffff|red ffd35e p.6|redD d99a2e p.6|orange ffe9a0|ochre e6b84a|boot c8a25a|bead ff3a5a g2.5|black 5a3a14|gold ffe08a m1 r.18 g.25|jade 7ff0ff g3', glow: [4, 2.6, .8, 16, 'ffd9f2'], aura: { c: ['fff6d8', 'ffd9f2', '7ff0ff'], sh: 'star', n: 5, vy: .8, s: .2, l: 1.2 },
      sh: ['petal', { a: 'fff4d6', b: 'ffe08a', g: 'ffb8de' }], back: [() => aWheel({ a: 'fff4d6', b: 'ffe08a', g: 'ffc8e6' }, 'lotus'), [0, .3, -.36], ['spin', .12]] },
    { n: 'Golden Cicada', d: 'Before this life he was the Buddha\u2019s second disciple, the Golden Cicada.', th: 'ffe07a', dye: 'silk c9861a|silkD 9a5f10|cream ffe9b0|red 1f6a4a p.7|redD 134a34 p.7|orange e6a82a|ochre 8a5a14|boot 2a1c0c|bead ffd23a g2|black 1a1208|gold ffcf4a m1 r.2 g.3|jade b6ff5a g3', glow: [3, 1.7, .8, 9, 'ffe07a'], aura: { c: ['ffe07a', 'b6ff5a'], sh: 'glow', n: 4, vy: .9, s: .16, l: 1.1 },
      sh: ['leaf', { a: '8a5a14', b: 'ffcf4a', g: 'ffe07a' }], back: [() => aWings({ a: 'b8791e', b: 'ffcf4a', g: 'fff0a0' }, 'cicada'), null, ['flap', .05, 2.4]] }],
  sha: [
    { n: 'Nine-Skull Reaver', d: 'Nine pilgrims tried to cross his river before the tenth. He kept their skulls.', th: '6dffc8', dye: 'cloth 14181f p.7|legs 0c0e12|leather 1a1c22|bone f2ecd8 g.25|foam 6dffc8 g2.4|black 08090c|trim 6dffc8 g1.4|gold 8a96a0 m1 r.3|goldD 4a545e m1 r.35|plate 1c2228 m1 r.3 p.9|silver cfe6e0 m1 r.2|bronze 3a444c m1 r.35 p.8|sash 1f6a5a', glow: [1, 2.1, .7, 13, '5dffc0'], aura: { c: ['6dffc8', 'd6fff0'], sh: 'smoke', n: 3, vy: .7, s: .5, l: 1.1, a: .35 },
      sh: ['skull', { a: '1c2228', b: '8a96a0', g: '6dffc8' }], back: [() => aFan({ a: 'cfe6e0', b: '8a96a0', g: '6dffc8' }, 'blade'), null, ['sway', .025, 1.1]] },
    { n: 'Keeper of the Crystal Cup', d: 'One dropped cup at the Peach Banquet cost him heaven. He has not dropped anything since.', th: 'e8f6ff', dye: 'hair e8f4ff|leather 7fa8d0|cloth d6ecff p.5|legs 9cc4ea|bone ffffff g.4|foam a8f0ff g2.4|black 2a4466|trim ffffff g1.2|gold e8f6ff m1 r.12|goldD a8c8e8 m1 r.15|plate bfe2ff m.9 r.1 p.8|silver ffffff m1 r.1|bronze 8fb4dc m1 r.15 p.7|sash c8e6ff', glow: [4, 2.6, 1.2, 18, 'ffffff'], aura: { c: ['ffffff', 'a8f0ff'], sh: 'shard', n: 4, vy: .6, s: .2, l: 1.2 },
      sh: ['crystal', { a: '8fb4dc', b: 'e8f6ff', g: 'c8f4ff', r: .12 }], back: [() => aShards({ a: '6f9fd0', b: 'e8f6ff', g: 'd6f6ff' }), null, ['bob', .03, 1.2]] }],
  bajie: [
    { n: 'Thunder-Drum Marshal', d: 'Eighty thousand sailors of the River of Heaven rowed to the beat of these drums.', th: 'fff0a0', dye: 'legs 1a1208|plum 3a2408 p.7|rose 6a3c0c|pink c8780c|hat 1c1408|wrap 2a1a08|trim fff0a0 g1.6|tan d9a23a|white fff6d8|gold ffcf4a m1 r.2|goldD b8791e m1 r.25|plate 4a2c0a m1 r.3 p.9|steel ffe9a0 m1 r.15 g.4', glow: [1, 2.8, 2.2, 10, 'fff6b0'], aura: { c: ['fff6b0', 'ffffff'], sh: 'shard', n: 4, vy: 1.6, s: .16, l: .45 },
      sh: ['drum', { a: '4a2c0a', b: 'ffcf4a', g: 'fff6b0' }], back: [() => aDrums({ a: '3a2408', b: 'ffcf4a', g: 'fff6b0' }), [0, .3, -.36], ['sway', .12, .7]] },
    { n: 'Moonstruck Marshal', d: 'He lost his rank for loving the lady in the moon, and would do it again.', th: 'e6eeff', dye: 'legs 1c2440|plum 2a3566 p.6|rose 4a5c9c|pink b8c8ff|hat 141a33|wrap 39457a|trim ffffff g1.3|tan cfd8f0|white ffffff|gold eef2ff m1 r.15|goldD a8b4e0 m1 r.2|plate 5a6cb0 m1 r.22 p.8|steel ffffff m1 r.12 g.3', glow: [4, 2.3, .8, 20, 'e6eeff'], aura: { c: ['ffffff', 'b8c8ff'], sh: 'star', n: 4, vy: .4, s: .2, l: 1.4 },
      sh: ['cloud', { a: '2a3566', b: 'eef2ff', g: 'cfdcff' }], back: [() => aMoon({ a: '5a6cb0', b: 'ffffff', g: 'dfe8ff' }, 1.12), [0, .47, -.4], ['bob', .025, .9]] }],
  dragon: [
    { n: 'Jade Scale of the Western Sea', d: 'Every scale was cut from the sea-king\u2019s own jade and still remembers the tide.', th: '9dffe0', dye: 'robeD 0f5a48|robe 17806a p.4|robeG 0a4034|blueD 0c3a30|blue 2fd0a0 g.4|navy 06221c|trim ffe9a0 g1|horn ffd35e m1 r.2|plate 1f9a7a m1 r.22 p.9|pearl eafff4 m.6 r.1 g.8|gold ffd35e m1 r.2|azure 5dffc8 g2.6 m.4 r.2|steel 2a7a66 m1 r.28 p.8|navyM 0c4a3c m1 r.3 p.8', glow: [2, 1.9, 1, 34, '9dffe0'], aura: { c: ['9dffe0', 'eafff4'], sh: 'glow', n: 4, vy: 1, s: .15, l: 1 },
      sh: ['fin', { a: '0f5a48', b: 'ffd35e', g: '5dffc8' }], back: [() => aWheel({ a: '0f5a48', b: 'ffd35e', g: 'bffff0' }, 'pearl'), [0, .3, -.36], ['spin', .5]] },
    { n: 'Stormborn', d: 'He burned his father\u2019s pearl in a rage. The storm that followed has not let go of him.', th: 'e0e8ff', dye: 'hair 3a4066|hairD 15182a|robeD 1a1f3a|robe 232a52 p.4|robeG 11142a|blueD 2a2f66|blue 8fa0ff g.6|navy 0a0c1c|trim e6ecff g.8|horn cfe0ff m.6 r.2 g.6|plate 2f3878 m1 r.25 p.9|pearl ffffff g.8 m.4 r.15|gold c8d4ff m1 r.18|azure b8c8ff g3 m.4 r.2|steel 3a4490 m1 r.28 p.8|navyM 1a2050 m1 r.3 p.8', glow: [1, 2.9, 2.4, 11, 'e0e8ff'], aura: { c: ['e0e8ff', '8fa0ff'], sh: 'shard', n: 5, vy: 1.8, s: .15, l: .4 },
      sh: ['horn', { a: '2f3878', b: 'c8d4ff', g: 'e0e8ff' }], back: [() => aSpine({ a: '232a52', b: 'c8d4ff', g: 'cfdcff' }), null, null] }],
  fan: [
    { n: 'Gale Empress', d: 'One wave of her fan sends a man eighty-four thousand miles. This is what she wears to do it.', th: 'a8fff0', dye: 'green e6f6f2 p.5|greenD a8d6cc p.5|cream ffffff|leaf 7ff0e0 g.5|mint d6fff6|red 1f8a8a|redD 136060|trim ffffff g1.2|pink a8fff0 g.6|gold eafff8 m1 r.15|jade 5dffe6 g3', glow: [3, 1.6, 1.4, 7, 'a8fff0'], aura: { c: ['d6fff6', 'ffffff'], sh: 'petal', n: 4, vy: .8, s: .22, l: 1 },
      sh: ['feather', { a: 'a8d6cc', b: 'ffffff', g: '7ff0e0' }], back: [() => aFan({ a: '1f8a8a', b: 'd6fff6', g: 'a8fff0' }, 'leaf'), null, ['sway', .04, 1.2]] },
    { n: 'Lady of the Flame Mountain', d: 'The mountain burns for eight hundred miles, and only she can put it out. Or not.', th: 'ffb84a', dye: 'green 2a0a0c p.8|greenD 14060a p.8|cream ffd9a0|leaf ff6a1a g1.2|mint ff9c4a g.3|red ff4a14 g.4|redD c22a0a|trim ffb84a g1.5|pink ff8a3a g.8|gold 3a2a2c m1 r.3 p.6|jade ffb52e g3', glow: [1, 2.5, .8, 12, 'ff7a1a'], aura: { c: ['ffb84a', 'ff4a14'], sh: 'glow', n: 6, vy: 1.6, s: .14, l: .9 },
      sh: ['flame', { a: '2a0a0c', b: 'ffb84a', g: 'ff4a14' }], back: [() => aWheel({ a: '2a0a0c', b: 'ffb84a', g: 'ff5a14' }, 'fire'), [0, .3, -.36], ['spin', -.5]] }],
  bull: [
    { n: 'Molten King', d: 'Forged in the cave under the Flame Mountain, and never quite allowed to cool.', th: 'ff8a2a', dye: 'fur 1a1012|mane 0c0708|legs 100a0c|black 08050a|red 3a0c06 p.6|lava ffa02a g2.4|lavaD ff5a0a g1.8|bone ffe0b0 g.3|plate 14101a m1 r.35 p1|gold 5a3a2a m1 r.3 p.6|goldL ffb84a m1 r.25 g.6|goldD 3a2218 m1 r.35 p.8|bronze 2a1a18 m1 r.4 p.9|gem ffd23a g3.4|ochre 6a3a14 m1 r.3', glow: [1, 2.9, .6, 9, 'ff6a14'], aura: { c: ['ffa02a', 'ff4a0a'], sh: 'glow', n: 7, vy: 1.8, s: .15, l: .9 },
      sh: ['spike', { a: '14101a', b: '6a3a14', g: 'ff7a1a' }], back: [() => aSpine({ a: '1a1012', b: '6a3a14', g: 'ff8a2a' }, .5), null, null] },
    { n: 'Sage Who Pacifies Heaven', d: 'The eldest of the seven sworn brothers took this title before Wukong took his.', th: 'ffe08a', dye: 'fur 16131c|mane 0b0a10|legs 14121a|black 0b0a10|red 4a1a8a p.5|lava ffe08a g2.2|lavaD ffc23a g1.6|bone fff6e0|plate f2e6c4 m1 r.18 p.6|gold ffd35e m1 r.15|goldL fff0b0 m1 r.12 g.4|goldD d9a23a m1 r.2|bronze e6d2a0 m1 r.2 p.6|gem c88aff g3.2|ochre ffcf5a m1 r.2', glow: [4, 2.3, .8, 18, 'e6c8ff'], aura: { c: ['ffe08a', 'c88aff'], sh: 'star', n: 5, vy: .7, s: .24, l: 1.2 },
      sh: ['horn', { a: 'f2e6c4', b: 'ffd35e', g: 'e6c8ff' }], back: [() => aFlags({ a: '4a1a8a', b: 'ffd35e', g: 'e6c8ff' }), null, ['sway', .03, 1.1]] }],
  bone: [
    { n: 'Lantern of the Barrow', d: 'Travellers follow the pretty green lights off the road. That is what they are for.', th: '7dffd0', dye: 'cloth 0c1c1a p.7|clothD 061210 p.7|lilac cfeee4|lilacD 8fd0bc|lav 2a6a5c|purple 0f3a32|violet 1c5a4c|glow 7dffd0 g2.6|black 040807|ash 3a4a46|silver e6fff6 m1 r.2|gem 7dffd0 g3.2', glow: [3, 1.8, .9, 8, '7dffd0'], aura: { c: ['7dffd0', 'e6fff6'], sh: 'smoke', n: 3, vy: .8, s: .45, l: 1.2, a: .4 },
      sh: ['skull', { a: '0c1c1a', b: 'e6fff6', g: '7dffd0' }], back: [() => aWings({ a: '0c2a24', b: 'e6fff6', g: '7dffd0' }, 'bone'), null, ['flap', .04, 1.6]] },
    { n: 'Empress of the Pale Moon', d: 'Struck down three times, and each time the moonlight put her back together.', th: 'e6ccff', dye: 'hair f4f0ff|cloth ece6f6 p.4|clothD c0b4dc p.4|lilac ffffff|lilacD d9ccf2|lav 8a6fd0|purple 3a2470|violet 6a44c0|glow d9b8ff g1.5|black 1a1030|ash 9a8ab8|silver ffffff m1 r.12|gem e0b8ff g3.4', glow: [4, 2.3, .9, 20, 'e6ccff'], aura: { c: ['ffffff', 'd9b8ff'], sh: 'star', n: 5, vy: .5, s: .2, l: 1.4 },
      sh: ['crystal', { a: '8a6fd0', b: 'ffffff', g: 'e6ccff', r: .14 }], back: [() => aMoon({ a: '8a6fd0', b: 'ffffff', g: 'ead9ff' }), [0, .36, -.34], ['bob', .025, .9]] }],
};
/* the jewels of the first look glow too, now that light can bloom */
const JEWELS = { wukong: 'gem af241f g2.4|jade 5bb89e g2.2', tang: 'jade 32a890 g2.4', dragon: 'azure 5ba0cf g2.2 m.5', fan: 'jade 28c399 g2.4', bull: 'gem fd5b27 g2.6', bone: 'gem ac5ffc g2.6' };
const AMOVE = { spin: (m, t, a) => { m.rotation.z = t * a; }, sway: (m, t, a, b) => { m.rotation.z = a * Math.sin(t * b); }, bob: (m, t, a, b, at) => { m.position.y = (at ? at[1] : 0) + a * Math.sin(t * b); }, flap: (m, t, a, b) => { m.scale.x = 1 + a * Math.sin(t * b); m.rotation.x = a * .5 * Math.sin(t * b + .6); } };
for (const h in ARMORS) { if (JEWELS[h]) { if (!LOOKS[h][0].dye) { LOOKS[h][0].dye = JEWELS[h]; LOOKS[h][0].not = /^(weapon|hand|arm)/; } } ARMORS[h].forEach((A, i) => { const k = h + 'A' + i; GEARS[k + 's'] = { bone: 'arm', pair: 1, make: () => aPaul(A.sh[1], A.sh[0]) }; const [mk, at, an] = A.back; GEARS[k + 'b'] = { bone: 'chest', wide: 1, at, an, make: mk, anim: an ? (t, m) => AMOVE[an[0]](m, t, an[1], an[2], at) : null }; LOOKS[h].push({ n: A.n, d: A.d, th: A.th, dye: A.dye, not: A.not, glow: A.glow, aura: { ...A.aura, c: A.aura.c.map(c => '#' + c) }, armor: i + 1, add: [k + 's', k + 'b'], i: 3 + i, need: i ? 0 : 6 }); }); }
/* how big a hero's shoulder is, measured on the hero: the guards are drawn for an upper arm .085 thick */
const AFIT = {};
function armFit(rig) { const id = rig.id; if (AFIT[id]) return AFIT[id]; const g = rig.bare || rig.mesh.geometry, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, sk = rig.mesh.skeleton, bi = sk.bones.indexOf(rig.B.armUR), pad = sk.bones.indexOf(rig.B.padR), inv = sk.boneInverses[bi], v = V3(), d = [];
  for (let i = 0; i < P.count; i++) { let b = 0; for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, b)) b = c; const q = J.getComponent(i, b); if (q !== bi && q !== pad) continue; v.fromBufferAttribute(P, i).applyMatrix4(inv); if (v.y > -.17 && v.y < .03) d.push(Math.hypot(v.x, v.z)); } d.sort((a, b) => a - b); const r = d.length ? d[Math.floor(d.length * .8)] : .085; return AFIT[id] = +clamp(r / .085, .8, 1.75).toFixed(3); }
/* what drifts off an armour: a few sparks a second, never enough to hide a fight */
function auraLive(rig, x, y, z, dt, k = 1) { const a = rig.aura; if (!a) return; rig.auT = (rig.auT || 0) + dt * a.n * k; while (rig.auT > 1) { rig.auT -= 1; const sm = a.sh === 'smoke'; fx.burst({ x, z, y: y + .35 + Math.random() * 1.5, r: .55, n: 1, c: a.c, k: a.k || 2, sh: a.sh, sp: .5, vy: a.vy, l: a.l, s: a.s, a: a.a ?? 1, nor: sm ? 1 : 0, grow: sm ? 1.3 : .2 }); } }
