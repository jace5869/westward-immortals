ARENAS.terrace = {
  /* sky, light, ground and colours */
  look: { fog: ['#d8d3c0', 44, 190], sky: ['#2f7fb8', '#93d0d8', '#ffd2a0'], sunDir: [-.45, .33, -.83], sunC: '#ffb070', disc: 900, stars: 0, cloud: ['#fff0dc', .75], sun: ['#ffdcae', 2.7], hemi: ['#9accf0', '#6a5a48', 1.0], at: [16, 34, 14],
    grass: ['#6f9440', ['#8cb04a', '#4f7a34', '#a3a855', '#5f8a3c'], ['#a5c856', '#4c7a2e', '#c2d870', '#66923c']], flowers: ['#ffd3df', '#fff3c9', '#ffb7c9'], slab: [188, 172, 144], slabTint: [.66, .64, .66], rock: ['#5a5042', '#a3947a'], deep: [['#9fbfc4', '#fff2de'], ['#8c4d4d', '#ffa880']], peak: ['#7d8f84', '#4a6058', '#6f9a4c', '#d8e4da'], lamp: '#ffae5a', lampI: .5, line: 1, grade: [[.96, 1, 1.06], [1.05, 1, .94], 1.16] },
  /* scenery: runs once with this = World */
  props() {
    const bark = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), [pt, pl] = this.tree('peach'), [nt, nl] = this.tree('pine'), L1 = this.spots(this.low ? 16 : 24, 1.6, 7), L2 = this.spots(this.low ? 12 : 20, 2.5, 8.5); for (const s of [-1, 1]) L1.push([s * (MAP.peach + 3.6), 0, .9 * s, 1, 1.35]);
    this.inst(pt, bark, L1, 1); this.inst(pl, this.leafM(this.card(['#ffb3c9', '#ff8fb0', '#ffd6e2', '#ff9fbc'], 1)), L1, 1); this.inst(nt, bark, L2, 1); this.inst(nl, this.leafM(this.card(['#4f8a46', '#33663a', '#73ae55', '#245030'])), L2, 1);
    this.rocks('#a39a86', 40); { const S = L => L.map(p => { p[4] *= .52; return p; }), A = S(this.inner(12, 5)); this.inst(pt, bark, A, 1); this.inst(pl, this.leafM(this.card(['#ffb3c9', '#ff8fb0', '#ffd6e2', '#ff9fbc'], 1)), A, 1); } this.tufts(['#a5c856', '#76a044', '#c2d870', '#5a8434'], this.low ? 600 : 1400); this.rail('#b8ad98', [[0, 0], [.2, 0], [.2, .12], [.13, .18], [.12, .62], [.19, .67], [.19, .76], [.1, .8], [.16, .92], [.12, 1.06], [0, 1.12]]); this.lamps('silk'); this.flagsAt(['#0f7f7a', '#a8181c']);
  },
  /* one drifting particle: x, z near the camera, r = random, P = another random spot */
  air(fx, at, x, z, r, P) { fx.nor.spawn(x, 5 + r() * 3, z, 1.2 + r(), -.7 - r() * .4, .6, 5, .17, .15, fx.col(r() < .5 ? '#ffb7cf' : '#ffdce8'), .95, 2, 0, .1, 3); },
};
