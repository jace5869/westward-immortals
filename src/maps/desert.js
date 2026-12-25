/* Five Finger Desert: rules data (see MAPS.md). A dune sea with the tips of five stone fingers standing
   across the middle of it; the longest is broken off low, so that the great hand beyond stays in view. Troops take turns to march through the gaps either side of the middle finger. */
defMap('desert', {
  name: 'Five Finger Desert', short: 'Desert', d: 'Sandstorms roll in. While one blows, nobody can hit anything far away.', gim: 'storm', sym: 'mirror',
  ground: [['circle', 0, 52, 14], ['cap', 0, 50, 0, 20, 11, 15], ['cap', -21, 0, 22, 0, 15.8], ['circle', 37, 0, 9.5], ['circle', -24, 19, 7.5]],
  holes: [], solids: [['circle', -25, 0, 3.6, { h: 10, look: 'thumb' }], ['circle', -12, 0, 3, { h: 14, look: 'first finger' }], ['circle', 0, 0, 3.2, { h: 6, look: 'middle finger, broken off' }], ['circle', 12, 0, 3, { h: 13, look: 'ring finger' }], ['circle', 24, 0, 2.6, { h: 10, look: 'little finger' }], ['cap', -10.5, 25, -8, 27.5, 1.2, { h: 3, look: 'buried ruin' }], ['cap', 13, 15, 16.5, 14, 1.2, { h: 3, look: 'buried ruin' }]],
  core: 52, spawn: [0, 59.5], towers: [[0, 18], [5, 36]],
  paths: [[[0, 47], [0, 30], [-5, 18], [-6, 8], [-6, 0]], [[0, 47], [0, 30], [5, 18], [6, 8], [6, 0]]],
  peaches: [[25, 10.5]], shrines: [[-24, 19.5, 3.4]],
  boss: { at: [37, 0], r: 9, name: 'Scorpion Demon', special: { kind: 'line', len: 13, w: 2.8, look: 'venom', o: { burn: 24, burnT: 4, slow: .3, slowT: 2 } } },
});
