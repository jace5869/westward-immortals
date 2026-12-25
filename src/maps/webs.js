/* Cave of Silken Webs: rules data (see MAPS.md). Round chambers strung on a winding tunnel, with
   small burrows between them and the Spider Queen's lair off the middle chamber. The hot spring lies east
   of the middle; both shrines stand on its banks, and still pools fill the two hollows beside the lane. */
defMap('webs', {
  name: 'Cave of Silken Webs', short: 'Webs', d: 'Webs cling to your legs and slow you badly. Attack next to one to cut it down.', gim: 'webs', sym: 'mirror', walls: true,
  ground: [
    ['circle', 0, 51, 13.5], ['circle', 10, 34, 10], ['circle', -9, 18, 10], ['circle', 8, 0, 11.5], // the great chambers
    ['cap', 0, 46, 10, 34, 5.4], ['cap', 10, 34, -9, 18, 5.2], ['cap', -9, 18, 8, 0, 5.4], // the winding tunnel
    ['circle', -23, 0, 11], ['cap', -14, 13, -21, 5, 3.4], ['cap', -2, 0, -14, 0, 3], // the lair
    ['circle', 30, 19, 7], ['cap', 17, 31, 30, 20, 3.2], ['cap', 30, 17, 15, 3, 3.2], // the shrine burrow
    ['circle', -26, 29, 6.8], ['cap', -15, 21, -26, 29, 3.2], ['cap', -25, 32, -8, 48, 3.2], // the peach burrow
  ],
  holes: [ // open water: shots and the camera cross it, feet do not. Every bank stays outside the floor
    ['poly', [[16, 8.9], [13.5, 10.6], [11, 11.6], [8.5, 11.9], [5, 11.7], [1.4, 15.5], [1.3, 16], [1.6, 19.5], [7, 24], [9, 23.6], [10.8, 23.6], [12.5, 23.9], [14, 24.3], [15.5, 25.1], [17, 26.2], [22.6, 21.5], [22.8, 21], [22.6, 18.5], [23.2, 16], [23, 15.5]]], // the still pools
    ['poly', [[20, 0], [19.8, 2.5], [29.5, 11.5], [31, 11.6], [32.5, 12], [34, 12.7], [35, 13.5], [36, 14.6], [36.8, 16], [37.3, 17.5], [37.5, 19], [37.3, 20.5], [36.8, 22], [41, 27], [48, 30], [55, 27], [59, 18], [60, 0], [59, -18], [55, -27], [48, -30], [41, -27], [36.8, -22], [37.3, -20.5], [37.5, -19], [37.3, -17.5], [36.8, -16], [36, -14.6], [35, -13.5], [34, -12.7], [32.5, -12], [31, -11.6], [29.5, -11.5], [19.8, -2.5]]], // the spring where the sisters bathe
  ],
  solids: [['circle', 14.5, 38, 1.4, { h: 7, look: 'stalagmite' }], ['circle', -14.5, 12.5, 1.5, { h: 7, look: 'stalagmite' }], ['circle', 13.5, 0, 1.8, { h: 8, look: 'silk pillar' }]],
  core: 51, spawn: [0, 58.5], towers: [[-10.5, 20.5], [-.6, 41]],
  paths: [[[0, 46], [7.5, 34], [-5.5, 18.5], [5, 0]]],
  peaches: [[-26, 29.5]], shrines: [[30, 19, 3.2]],
  webs: [[3, 28.8, 2.1], [-2, 8, 2.1], [22.5, 25, 2], [22, 9.8, 2], [-18, 9, 2], [-20, 25, 2], [-8, 0, 2]],
  boss: { at: [-24, 0], r: 10, name: 'Spider Queen', special: { kind: 'rain', n: 4, r: 2.8, look: 'web', o: { root: 1.1 } } },
});
