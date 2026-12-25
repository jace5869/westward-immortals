/* Court of the Ten Kings: rules data (see MAPS.md). The River of Forgetting cuts the arena in two.
   Troops cross the great bridge; Ox-Head guards the island downstream; a causeway crosses upstream. */
defMap('hell', {
  name: 'Court of the Ten Kings', short: 'Hell', d: 'The fallen leave their souls behind. Take an enemy soul for health and speed. Touch a friend\u2019s to bring them back sooner.', gim: 'souls', sym: 'mirror',
  ground: [
    ['circle', 0, 52, 14], ['line', [[0, 52], [6, 38], [2, 26]], 8.5], ['cap', -19, 21, 20, 21, 9.5], // the near bank
    ['box', -5, 0, 6, 14, 0, .5], // the great bridge
    ['circle', 23, 0, 10.5], ['cap', 21, 15, 23, 6, 3.4], ['cap', -2, 0, 14, 0, 2.8], // Ox-Head's island
    ['cap', -26, 18, -26, 0, 3.2], ['circle', -26, 0, 5.5], // the causeway
  ],
  holes: [], solids: [['circle', -11, 26.5, 1.3, { h: 6, look: 'king\u2019s tablet' }], ['circle', 16, 26, 1.3, { h: 6, look: 'king\u2019s tablet' }]],
  core: 52, spawn: [0, 59.5], towers: [[2.5, 18.5], [0, 36]],
  paths: [[[0, 47], [5, 38], [2, 27], [-5, 15], [-5, 0]]],
  peaches: [[-26, 2.4]], shrines: [[-22.5, 22, 3.2]],
  boss: { at: [24, 0], r: 9.8, name: 'Ox-Head', special: { kind: 'line', len: 13, w: 2.6, look: 'chain', o: { pull: 1, slow: .4, slowT: 1.5 } } },
});
