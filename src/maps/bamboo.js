/* Bamboo Moon: rules data (see MAPS.md). The forest path bends left round a moonlit pond; a quiet
   trail goes round the other bank past the tiger's den. */
defMap('bamboo', {
  name: 'Bamboo Moon', short: 'Bamboo', d: 'A night forest. Stand in the thickets and enemies lose sight of you.', gim: 'brush', sym: 'mirror',
  ground: [
    ['circle', 0, 52, 14], ['line', [[0, 52], [7, 39], [1, 26], [-10, 14], [-13, 0]], 8.2], // the forest path
    ['circle', 2, 0, 22.5], ['circle', 29, 0, 9.5], // the pond's banks and the den
    ['line', [[9, 41], [22, 34], [26, 20], [20, 9]], 3.6], // the far trail
    ['line', [[-3, 28], [-18, 31], [-28, 20], [-20, 8]], 3.6], ['circle', -27.5, 20.5, 6], // the shrine trail
  ],
  holes: [['line', [[4, 6], [6, 0], [4, -6]], 8.4, { look: 'pond' }]],
  solids: [['circle', 8, 0, 2.2, { h: 6, look: 'hermit pavilion' }], // on its island in the pond: nobody walks there, but it stops shots
    ['circle', -12.5, 21.5, 1.5, { h: 9, look: 'bamboo clump' }], ['circle', -17, 7, 1.5, { h: 9, look: 'bamboo clump' }], ['circle', 11.5, 31, 1.5, { h: 3, look: 'mossy boulder' }], ['circle', 19, 15.5, 1.5, { h: 9, look: 'bamboo clump' }]],
  core: 52, spawn: [0, 59.5], towers: [[-5.5, 13], [0, 34]],
  paths: [[[0, 47], [6, 39], [2, 27], [-9, 14.5], [-12, 0]]],
  peaches: [[24.5, 26]], shrines: [[-27.5, 20.5, 3.2]],
  brush: [[-18.6, 0, 2.5], [-20, 28.5, 2.4], [2.5, 20, 2.3], [21, 6, 2.5], [14.5, 38.5, 2.3]],
  boss: { at: [30, 0], r: 9, name: 'Tiger Vanguard', special: { kind: 'leap', r: 3.4, look: 'claw', o: { stun: .5 } } },
});
