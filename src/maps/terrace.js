/* Cloud Terrace: rules data (see MAPS.md). Stepped cliff terraces that zigzag up to the clouds,
   with a cliff path past the shrines on the left and the crane's eyrie hanging out on the right. */
defMap('terrace', {
  name: 'Cloud Terrace', short: 'Terrace', d: 'Stepped terraces above the clouds. No tricks, just the fight.', sym: 'mirror',
  ground: [
    ['box', 0, 52, 15, 12, 0, 5], // pagoda terrace
    ['box', -9, 31, 14.5, 7.5, 6, 3], ['box', -4, 40, 6, 6, 0, 2], // second terrace and the stairs up to it
    ['box', 9, 14.5, 14.5, 6.8, -4, 3], ['box', 0, 23, 6.5, 5, 0, 2], // third terrace and its stairs
    ['box', -8, 0, 14.5, 8, 0, 3], ['box', 0, 7.5, 6.5, 4, 0, 2], // the middle terrace
    ['circle', 25, 0, 10], ['cap', 18, 12, 23, 6, 3.6], // the eyrie
    ['circle', -26, 19, 6.2], ['cap', -20, 28, -26, 20, 3.2], ['cap', -26, 18, -19, 5, 3.2], // the cliff path
  ],
  holes: [], solids: [['circle', -1, 31.5, 1.3, { h: 6, look: 'stone lantern' }], ['circle', -17, 5, 1.5, { h: 5, look: 'old pine' }], ['circle', 16, 17.5, 1.4, { h: 5, look: 'old pine' }]],
  core: 52, spawn: [0, 59.5], towers: [[10, 12.5], [-11.5, 33.5]],
  paths: [[[0, 47], [-3, 40], [-7, 31.5], [0, 23], [5.5, 15], [0, 7], [-5, 0]]],
  peaches: [[20, 15.5]], shrines: [[-26, 19, 3.2]],
  boss: { at: [26, 0], r: 9, name: 'Cloud Crane Elder', special: { kind: 'rain', n: 5, r: 2.3, look: 'feather', o: { slow: .35, slowT: 1.5 } } },
});
