/* Court of the Jade Emperor: rules data (see MAPS.md). Jade platforms above the clouds joined by
   bridges: the avenue of the court in the middle, a shrine walk on the left, the god's drum
   platform on the right. Cloud pads throw you from the pagoda across the gaps. */
defMap('court', {
  name: 'Court of the Jade Emperor', short: 'Heaven', d: 'Jade platforms above the clouds. Cloud pads throw you across the gaps.', gim: 'pads', sym: 'mirror',
  ground: [
    ['box', 0, 52, 18, 12.5, 0, 4], ['box', 0, 25, 16, 8, 0, 2], ['box', 0, 0, 13, 10.5, 0, 2], // pagoda, gate and throne platforms
    ['box', 0, 36.5, 5.2, 5, 0, .5], ['box', 0, 13.5, 5.2, 5, 0, .5], // the avenue's bridges
    ['box', -28, 14, 7.5, 7.5, 0, 2], ['cap', -14, 24, -24, 16, 3], ['box', -28, 0, 3, 9, 0, .5], ['box', -19, 0, 8, 2.8, 0, .5], // the shrine walk
    ['circle', 28, 0, 11.5], ['cap', 13, 23, 22, 8, 3], ['box', 15, 0, 5, 2.8, 0, .5], // the drum platform
  ],
  holes: [], solids: [['circle', 10.5, 8, 1.1, { h: 9, look: 'dragon column' }], ['circle', -10.5, 8, 1.1, { h: 9, look: 'dragon column' }], ['circle', 13.2, 30, 1.1, { h: 9, look: 'dragon column' }], ['circle', -13.2, 30, 1.1, { h: 9, look: 'dragon column' }]],
  core: 52, spawn: [0, 59.5], towers: [[4.8, 21.5], [-5, 43.5]],
  paths: [[[0, 47], [0, 24], [0, 0]]],
  peaches: [[-12.5, 20]], shrines: [[-28, 14, 3.3]],
  pads: [{ x: -13.5, z: 44, r: 1.5, to: [-26, 17] }, { x: 13.5, z: 44, r: 1.5, to: [12, 27] }, { x: 12.8, z: 19.4, r: 1.5, to: [22.5, 4.5] }],
  boss: { at: [29, 0], r: 10, name: 'Mighty Miracle God', special: { kind: 'fan', n: 3, spread: .5, len: 12, w: 2.4, look: 'quake', o: { air: .5 } } },
});
