/* Cloud Terrace: an old pilgrim road along a mountain top at the last hour of sun, over a sea of clouds. */
ARENAS.terrace = {
  look: { fog: ['#e2b98c', 60, 300], sky: ['#27578c', '#86aebb', '#f6c088'], sunDir: [-.42, .2, -.88], sunC: '#ff9c50', disc: 900, discK: 1, stars: 0, sun: ['#ffc48a', 4.6], hemi: ['#8fb2e6', '#7a5a40', .62], at: [-22, 19, -11],
    clouds: { cover: .52, tall: 1.25, scale: .9, sharp: 3.6, seed: 4, amount: .95, lit: '#ffd9ae', shade: '#7f8cab' }, band: .6,
    haze: { color: '#dfb88f', sun: '#ff9a4c', sunK: .5, density: .0056, start: 14, fall: .035, floor: -6, max: .94, tight: 5 },
    ground: { base: 'grass', tint: '#5f6e33', second: 'moss', secondTint: '#6d7434', secondK: .5, wear: 'dirt', wearTint: '#8a6f4e', road: 'slabs', roadTint: '#ab9b83', joint: .75, jointTint: '#5c6a30', slope: 'rock', slopeTint: '#8a7966', wet: 0, team: .14, bounce: '#6f6038', edge: { kind: 'cliff', verge: 3.2, drop: 34, lip: .5, steep: 6, gap: 22 } },
    below: { kind: 'sea', y: -15, amp: 9, lit: '#ffdcb4', shade: '#8f8fb0' }, cover: { tex: 'moss', tint: '#66702f', k: .34, soft: .4 }, grime: { tint: '#4a4a2a', k: .5 }, wind: [.8, .5, 1], far: false,
    rock: ['#5a5042', '#8d8068'], deep: [['#8f8fb0', '#ffdcb4'], ['#8c4d4d', '#ffa880']], lamp: '#ffae5a', grade: [[.97, .99, 1.05], [1.03, 1, .96], 1], high: 1.05, post: { ev: 1.02, contrast: 1.05, sat: 1.04, bloom: .75, shafts: .6, ao: 1, vignette: .8 } },
  props() {
    const rnd = this.rnd, low = this.low, E = MAP.end, stone = '#c2b69e', tri = KIT.mat({ tri: 1 }), away = (x, z, d) => ends.some(p => Math.hypot(p[0] - x, p[1] - z) < d);
    // two ways off the mountain: a stone bridge to the pilgrims' pavilion, a rope bridge from the crane's eyrie to the bell pagoda
    const g1 = this.rim(-12, 0, -1, 0), g2 = this.rim(25, 3, 1, .15), ends = [g1, g2], open = (x, z) => away(x, z, 2.6);
    this.fence({ kind: 'stone', col: stone, off: .5, h: 1, skip: open });
    this.place(KIT.island({ r: 7.5, h: 17, seed: 3, tint: '#93826e', top: '#66723a' }), g1[0] - 21.5, g1[1], { mat: tri, y: -.35 }); this.place(KIT.bridge({ w: 3.2, l: 15.5, rise: 1.5, foot: -2.4, col: stone, detail: 2 }), g1[0] - 7.2, g1[1], { y: -.35, turn: Math.PI / 2, shade: .01 });
    this.place(KIT.pavilion({ r: 2.9, n: 6, h: 3.1, style: 'red', detail: 2 }), g1[0] - 22.5, g1[1] - .5, { turn: Math.PI / 2, y: -.15 }); this.trees('pine', [[g1[0] - 26, -.2, g1[1] + 4.2, 1, .8], [g1[0] - 19, -.2, g1[1] - 5, 3, .7]], { h: 6, lean: .22, seed: 5 });
    this.place(KIT.island({ r: 9, h: 21, seed: 8, tint: '#93826e', top: '#66723a' }), g2[0] + 25, g2[1] - 1, { mat: tri, y: .3 }); this.place(KIT.bridge({ kind: 'plank', w: 1.9, l: 17, sag: 1.1 }), g2[0] + 8.6, g2[1], { y: .25, turn: Math.PI / 2, shade: .01 }); this.place(KIT.tower({ r: 2.7, n: 6, floors: 5, h: 2.5, style: 'wood', detail: low ? 0 : 1 }), g2[0] + 26, g2[1] - 2, { turn: -1.5, y: .3 }); this.trees('maple', [[g2[0] + 19.5, .2, g2[1] - 6, 1, .8]], { h: 5 });
    // the great gate and temple beyond the far pagoda, the mountain gate behind ours
    this.place(KIT.gate({ h: 9, w: 14, style: 'red', detail: low ? 1 : 2 }), 0, -E - 2, { y: -.05 }); this.later(() => { this.place(KIT.terrace({ r: [17, 13.5], h: 1.5, stairs: 1, col: '#b5a992', detail: low ? 0 : 1 }), 0, -E - 24, { y: -.3, shade: .01 }); this.place(KIT.hall({ w: 17, d: 10, h: 5, eaves: 2, style: 'red', base: 1.2, detail: low ? 0 : 1, rails: false }), 0, -E - 26, { y: 2.6, shade: .01 }); this.place(KIT.island({ r: 25, h: 34, seed: 11, tint: '#93826e', top: '#66723a' }), 0, -E - 24, { mat: tri, y: -.6 }); });
    this.place(KIT.gate({ h: 8, w: 13, style: 'red' }), 0, E + 2, { turn: Math.PI });
    // the cliff itself, and boulders that rolled to its lip
    this.crags({ off: 5.2, step: 6, w: 8, h: 15, d: 6.5, tint: '#94836e', y: -1, sink: 3.2, skip: (x, z) => away(x, z, 3.4) || gapAt(x, z) }); this.crags({ off: 8.6, step: 11, w: 9, h: 22, d: 8, tint: '#8c7c69', y: -7, sink: 6, seed: 7, skip: (x, z) => gapAt(x, z) });
    this.boulders({ n: low ? 26 : 44, d0: .9, d1: 3.6, gap: 1.5, min: .3, max: 1.15, tint: '#978873', size: [1.1, .8, 1] }); this.boulders({ min: .2, max: .5, tint: '#978873', seed: 9 }, this.inner(low ? 10 : 20, 2).map(p => { p[4] = .16 + rnd() * .3; return p; }));
    // wind-bent pines on the lip, blossom where it is sheltered
    const S = this.spots(low ? 14 : 22, 1.2, 3.4, 5.2, { skip: (x, z) => away(x, z, 6) || Math.abs(x) < 9 && Math.abs(z) > E - 4 }); this.trees('pine', S.filter((_, i) => i % 5 < 3), { h: 6.4, lean: .16, seed: 2, dense: 1.1 }); this.trees('peach', S.filter((_, i) => i % 5 > 2), { h: 4.6, spread: 1.15, seed: 4, cols: ['#f3b3c2', '#e98ba6', '#ffdfe4', '#e2708f'] }); this.trees('peach', this.inner(low ? 4 : 7, 8).map(p => { p[4] = .52; return p; }), { h: 4.2, seed: 9, cols: ['#f3b3c2', '#e98ba6', '#ffdfe4', '#e2708f'] });
    this.grass({ n: 15000, h: .4, cols: ['#2e3816', '#8d9440', '#c9a658'], where: (x, z, d, rd) => rd > .12 || this.kept(x, z, -.4) ? 0 : smooth((noise3(x * .2, 5, z * .2) - .2) * 3.4) * (d > 3.4 ? .2 : 1), d1: 4.4 }); this.grass({ n: 1500, h: .8, wide: .024, cols: ['#3c3a1c', '#a89a4c', '#dcb870'], where: (x, z, d, rd) => d > -.8 && d < 3 && rd < .1 ? smooth((noise3(x * .3, 9, z * .3) - .5) * 6) : 0, d1: 3.4 });
    // lamps along the road, lit early
    const A = this.lampSpots(); this.put(KIT.stoneLamp({ tint: '#a2967f', glow: 3.4 }), KIT.mat(), A, { shade: .6 }); for (const p of A) this.glow(p[0], p[2], '#ff9a40', 4.6, .9);
    const F = MAP.core - 1, W = (s) => [[-10.5, 0, s * F, Math.PI, 1], [10.5, 0, s * F, 0, 1]]; this.banners(W(1), { text: '雲臺', col: '#1c6a68', trim: '#e6c070', h: 2.9, pole: 5.8 }); this.banners(W(-1), { text: '妖王', col: '#8e1f18', trim: '#e0a848', h: 2.9, pole: 5.8 });
    // peaks standing out of the clouds, one with a monastery on it, and falling water
    this.later(() => { this.peaks3({ list: [{ x: -58, z: -86, h: 78, r: 12, seed: 3, slim: .7 }, { x: 52, z: -104, h: 92, r: 15, seed: 5, slim: .6 }, { x: 78, z: -30, h: 66, r: 13, seed: 8 }, { x: -82, z: -12, h: 60, r: 12, seed: 12, slim: .8 }], foot: -36, tint: '#97877a', green: '#5c6a34' }); });
    this.later(() => { this.peaks3({ n: 24, near: 75, far: 250, foot: -40, h: 74, r: 13, slim: .7, tint: '#97877a', green: '#626e3a', seed: 3, skip: (x, z) => Math.abs(x) < 30 && z > -230 }); });
    this.place(KIT.pavilion({ r: 3, h: 3, style: 'dark', detail: 0 }), 78, -30, { far: true, y: 28.4, scale: 1.2 }); this.waterfall(g1[0] - 27.5, -.8, g1[1] - 2, 2.6, 15, -Math.PI / 2, { out: 1.6 }); this.waterfall(24, -1.4, -E - 24, 4.2, 24, 1.2, { out: 2.4 });
    { const L = []; for (const c of this.contour(9, 14)) for (const [x, z] of c) if (!gapAt(x, z)) L.push([x + (rnd() - .5) * 6, -9 - rnd() * 4, z + (rnd() - .5) * 6, 7.5 + rnd() * 4]); this.puffs(L, { lit: '#ffdcb0', shade: '#a493a8', k: .8 }); }
  },
  air(fx, at, x, z, r, P) { if (r() < .55) fx.nor.spawn(x, 4 + r() * 3, z, 1.2 + r(), -.6 - r() * .4, .5, 5, .13, .11, fx.col(r() < .5 ? '#f3b3c2' : '#ffe0e6'), .95, 2, 0, .1, 3); else fx.add.spawn(x, .5 + r() * 3.5, z, .4 + r() * .5, (r() - .5) * .15, .2, 5, .05, .04, fx.col('#ffd9a0', 1.3), .7, 0, 0, 0, .3); },
};
