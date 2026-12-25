/* Dragon King's Palace: rules data (see MAPS.md). A great ring of sea floor round a walled hall.
   Troops take turns to go left and right round the ring. The Dragon Turtle sleeps in the hall,
   whose two gates face the shrine alcoves. */
defMap('palace', {
  name: 'Dragon King\u2019s Palace', short: 'Palace', d: 'Under the East Sea. Currents along the outer wall carry you 30% faster.', gim: 'current', sym: 'point',
  ground: [['circle', 0, 0, 27.5], ['circle', 33, 0, 7], ['circle', 0, 53, 14], ['box', 0, 36, 10.5, 14, 0, 3]],
  holes: [], solids: [['line', arcPts(0, 0, 12, -70, 70, 16), 1, { h: 8, look: 'hall wall' }], ['circle', 10.4, 9.8, 1.5, { h: 9, look: 'coral column' }], ['circle', -10.4, 9.8, 1.5, { h: 9, look: 'coral column' }]],
  core: 53, spawn: [0, 60.5], towers: [[0, 26], [-5, 41]],
  paths: [[[0, 48], [0, 35], [-6, 27], ...arcPts(0, 0, 20, -40, -140, 8), [-6, -27], [0, -35], [0, -48]]],
  zone: [['ring', 0, 0, 24.8, 2]],
  peaches: [[14.5, 22]], shrines: [[33, 0, 3.4]],
  boss: { at: [0, 0], r: 9.5, name: 'Dragon Turtle', special: { kind: 'rings', r: [4.2, 9.4], look: 'water', o: { slow: .5, slowT: 1.4 } } },
});
