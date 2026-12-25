ARENAS.flame = {
  /* sky, light, ground and colours */
  look: { fog: ['#54202a', 34, 150], sky: ['#1a0a18', '#5a1620', '#ff6a2a'], sunDir: [.3, .12, -.95], sunC: '#ff5a1a', disc: 400, stars: 0, cloud: ['#7a2a24', .85], sun: ['#ffc8a0', 2.7], hemi: ['#a880a8', '#9a4a3a', 1.1], at: [-14, 32, 12],
    grass: ['#3a2c2c', ['#4a3634', '#2a2024', '#5a3c34', '#33282c'], ['#5a4440', '#241c20', '#6a4a3e', '#3a2c2e']], flowers: ['#ff7a2a', '#ffb04a'], slab: [128, 112, 116], slabTint: [.74, .66, .68], rock: ['#231a1e', '#5a4240'], deep: [['#2a0a08', '#ff7a1c'], ['#3a0a04', '#ffa02a']], lava: 1, peak: ['#4a3438', '#211a20', '#7a2c1c', '#8a3020'], lamp: '#ff6a1c', lampI: 1.1, line: 1.2, grade: [[1.03, .96, 1.02], [1.06, 1, .9], 1.18] },
  /* scenery: runs once with this = World */
  props() {
    const rnd = this.rnd, bark = new THREE.MeshStandardMaterial({ color: '#5a4a50', roughness: 1 }), [pt] = this.tree('peach'); this.inst(pt, bark, this.spots(this.low ? 12 : 18, 1.6, 7), 1);
    const sp = this.shape([sdf([...strand('hips', [[0, -1, 0], [.1, 1.4, .1], [-.05, 2.8, .3], [.15, 4.2, .7]], .75, .03), ...strand('hips', [[.5, -1, .2], [.8, .7, .3], [.9, 1.7, .6]], .5, .03), ...strand('hips', [[-.5, -1, -.2], [-.8, 1.0, -.1], [-.7, 2.1, .1]], .5, .03)], M((x, y, z, nx, ny) => mix(mix(H('#ff5a14'), H('#2a1e26'), smooth((y + .2) / 1.1)), H('#6a5460'), smooth(ny * 1.4)), .5), { k: .16, cell: .17, noAO: 1 })]);
    this.inst(sp, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), this.spots(this.low ? 26 : 38, .9, 7, 2.4).map(p => { p[4] *= .55 + rnd() * .6; p[5] = (rnd() - .5) * .4; return p; }).concat(this.inner(16, 4).map(p => { p[4] *= .34; return p; })), 1);
    // open channels of lava beside the road
    this.river(); this.pools = this.poolL;
    this.rocks('#4a3c44', 44); this.tufts(['#7a3a24', '#4a2a24', '#c0602a', '#3a2424'], this.low ? 260 : 520, .42); this.rail('#3a323e', [[0, 0], [.24, 0], [.2, .2], [.12, .3], [.12, .8], [.2, .86], [.1, 1], [0, 1.4]], { metal: .5, rough: .5, rail: '#7a3a1c' }); this.lamps('brazier'); this.flagsAt(['#0f6f6c', '#7a0f12']);
  },
  /* one drifting particle: x, z near the camera, r = random, P = another random spot */
  air(fx, at, x, z, r, P) { fx.add.spawn(x, r() * 1.5, z, (r() - .5) * 1.5, 1.4 + r() * 2, (r() - .5) * 1.5, 2.6, .13, .03, fx.col(r() < .5 ? '#ff8a2a' : '#ffc84a', 2.6), 1, 0, 0, .1); if (r() < .22) fx.nor.spawn(x, 5 + r() * 2, z, .6, -.7, .4, 5, .12, .1, fx.col('#8a7a80'), .6, 0, 0, .1); },
};
