/* Flaming Mountains: rules data (see MAPS.md). A lava gorge that bows to the right round a lake of
   fire. Red Boy's crater is an island of rock in the lake; ledges on both walls lead round. */
defMap('flame', {
  name: 'Flaming Mountains', short: 'Flame', d: 'The ground cracks open. Step off the glowing rings before they erupt.', gim: 'vents', sym: 'mirror',
  ground: [
    ['circle', 0, 52, 14], ['line', [[0, 52], [-8, 39], [-5, 25], [7, 13], [11, 0]], 8.8], // the floor of the gorge
    ['line', [[-12, 42], [-23, 32], [-27, 18], [-24, 8]], 3.8], ['circle', -21, 0, 10.5], // the left-hand ledge and the crater
    ['cap', 4, 0, -14, 0, 3.2], // the rock bridge over the lake
    ['line', [[3, 27], [19, 29], [27, 19], [24, 8], [14, 2]], 3.6], ['circle', 26.5, 20, 6.2], // the right-hand ledge
  ],
  holes: [['circle', 1.8, 24.5, 1.7, { look: 'lava' }]], solids: [['circle', 14, 8.5, 1.6, { h: 7, look: 'furnace brick' }], ['circle', -11.5, 27, 1.6, { h: 7, look: 'furnace brick' }]],
  core: 52, spawn: [0, 59.5], towers: [[1, 13], [-12, 34.5]],
  paths: [[[0, 47], [-6.5, 39], [-6.5, 26], [6, 13], [10, 0]]],
  peaches: [[-26, 22]], shrines: [[26.5, 20, 3.2]],
  boss: { at: [-22, 0], r: 9.5, name: 'Red Boy, the Fire Child', special: { kind: 'cone', len: 11, half: .5, look: 'fire', o: { burn: 26, burnT: 3 } } },
});
