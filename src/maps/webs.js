/* Cave of Silken Webs: rules data (see MAPS.md). Round chambers strung on a winding tunnel, with
   small burrows between them and the Spider Queen's lair off the middle chamber. */
defMap('webs', {
  name: 'Cave of Silken Webs', short: 'Webs', d: 'Webs cling to your legs and slow you badly. Attack next to one to cut it down.', gim: 'webs', sym: 'mirror', walls: true,
  ground: [
    ['circle', 0, 51, 13.5], ['circle', 10, 34, 10], ['circle', -9, 18, 10], ['circle', 8, 0, 11.5], // the great chambers
    ['cap', 0, 46, 10, 34, 5.4], ['cap', 10, 34, -9, 18, 5.2], ['cap', -9, 18, 8, 0, 5.4], // the winding tunnel
    ['circle', -23, 0, 11], ['cap', -14, 13, -21, 5, 3.4], ['cap', -2, 0, -14, 0, 3], // the lair
    ['circle', 30, 19, 7], ['cap', 17, 31, 30, 20, 3.2], ['cap', 30, 17, 15, 3, 3.2], // the shrine burrow
    ['circle', -26, 29, 6.8], ['cap', -15, 21, -26, 29, 3.2], ['cap', -25, 32, -8, 48, 3.2], // the peach burrow
  ],
  holes: [], solids: [['circle', 14.5, 38, 1.4, { h: 7, look: 'stalagmite' }], ['circle', -14.5, 12.5, 1.5, { h: 7, look: 'stalagmite' }], ['circle', 13.5, 0, 1.8, { h: 8, look: 'silk pillar' }]],
  core: 51, spawn: [0, 58.5], towers: [[-10.5, 20.5], [-.6, 41]],
  paths: [[[0, 46], [7.5, 34], [-5.5, 18.5], [5, 0]]],
  peaches: [[-26, 29.5]], shrines: [[30, 19, 3.2]],
  webs: [[3, 28.8, 2.1], [-2, 8, 2.1], [22.5, 25, 2], [22, 9.8, 2], [-18, 9, 2], [-20, 25, 2], [-8, 0, 2]],
  boss: { at: [-24, 0], r: 10, name: 'Spider Queen', special: { kind: 'rain', n: 4, r: 2.8, look: 'web', o: { root: 1.1 } } },
});
