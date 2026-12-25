/* Frozen Pass: rules data (see MAPS.md). A narrow pass on each side opens on to one wide frozen
   lake with an iceberg locked in the middle. Goat tracks climb round the pass. */
defMap('snow', {
  name: 'Frozen Pass', short: 'Snow', d: 'The pass opens on to a frozen lake. You slide on it, and so does everyone else.', gim: 'ice', sym: 'mirror',
  ground: [
    ['circle', 0, 51, 14], ['line', [[0, 46], [-4, 37], [2, 28], [4, 16]], 5.8], // the pass
    ['cap', 8, 0, -8, 0, 19.8], ['circle', -33, 0, 9.5], // the lake and the rhinoceros's cave
    ['line', [[9, 45], [23, 38], [29, 25], [20, 11]], 3.5], ['circle', 28, 26, 6], // goat track to the shrine
    ['line', [[-9, 45], [-22, 38], [-27, 25], [-18, 12]], 3.5], // goat track on the other side
  ],
  holes: [], solids: [['circle', -3, 0, 3.8, { h: 3.2, look: 'iceberg' }], ['circle', -15, 9.5, 1.9, { h: 5, look: 'ice shard' }], ['circle', 20, 7, 1.9, { h: 5, look: 'ice shard' }], ['circle', -6.5, 18.6, 1.8, { h: 5, look: 'snowy rock' }]],
  zone: [['cap', 6, 0, -9, 0, 12.5]],
  core: 51, spawn: [0, 58.5], towers: [[8, 16.5], [1.5, 41]],
  paths: [[[0, 46], [-3.5, 37], [1.5, 28], [4, 17], [6, 0]]],
  peaches: [[-25, 30]], shrines: [[28, 26, 3.2]],
  boss: { at: [-33.5, 0], r: 9, name: 'Rhinoceros King', special: { kind: 'charge', len: 13, w: 3.2, look: 'ice', o: { kb: 3, stun: .4 } } },
});
