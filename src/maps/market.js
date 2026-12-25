/* Lantern Night Market: rules data (see MAPS.md). City blocks and crossing streets: the avenue the
   troops march down, a back alley on the left, and on the right, across the canal, the square where the lion dances. */
defMap('market', {
  name: 'Lantern Night Market', short: 'Market', d: 'Strike a powder keg to light the fuse. It only hurts the other team.', gim: 'kegs', sym: 'mirror', walls: true,
  ground: [
    ['box', 0, 51, 16, 12.5, 0, 2], ['box', 0, 37, 7, 5, 0, .5], // pagoda square and the street gate
    ['box', 0, 28, 31, 5.8, 0, 1], // the cross street
    ['box', -8, 0, 6.5, 30, 0, .5], ['box', -28, 0, 3, 30, 0, .5], ['box', 20, 0, 4.5, 30, 0, .5], // the avenue, the alley and the lantern street
    ['box', 17, 0, 13.5, 11.5, 0, 1], ['box', -18, 0, 12, 4, 0, .5], ['box', 0, 0, 10, 3.6, 0, .5], // the square and the middle streets
  ],
  holes: [['box', 7, 16.85, 8.5, 5.35], ['box', 1, 7.55, 2.5, 4.05]], // the canal, with the lantern tower standing in the enemy half of it: shots cross water, feet do not
  solids: [['circle', -14, 28, 1.2, { h: 5, look: 'lantern post' }], ['circle', 9, 28, 1.2, { h: 5, look: 'lantern post' }]],
  core: 51, spawn: [0, 58.5], towers: [[-12.5, 15], [5.2, 41.5]],
  paths: [[[0, 46], [0, 34], [-4, 28], [-8, 22], [-8, 0]]],
  peaches: [[-28, 13]], shrines: [[26.5, 28, 3.2]],
  kegs: [[-3.4, 9, .6], [-12.4, 22, .6], [3.5, 31.5, .6], [20, 16.5, .6], [-19, 2.4, .6]],
  boss: { at: [20, 0], r: 10.5, name: 'Lantern Lion', special: { kind: 'cone', len: 10, half: .62, look: 'fire', o: { burn: 18, burnT: 2.5, kb: 1.2 } } },
});
