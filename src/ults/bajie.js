/* F = FX, e = the event from sim.js, rig = the caster, x z = origin, d = heading, S K = sin and cos of d,
   c(hex, brightness) = colour, at(ahead, sideways) = a spot in front of the caster */
ULTS.bajie = (F, e, rig, { x, z, d, S, K, c, at }) => ({
  belly() { F.impact(x, z, e.r, '#ffd0b0', '#ff6a5a', { shake: 1.1, rocks: 44 }); F.wait(.09, () => F.ring(x, z, e.r * 1.9, c('#fff0e0', 1.4), c('#ff9a7a', .8), .8)); F.dome(x, 0, z, e.r, c('#ffd8c0', 1.4), c('#ff7a5a', .8), .4, .8); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = e.r * .8; F.pillar(x + Math.cos(a) * r, z + Math.sin(a) * r, .7, 3.4, c('#e8d0a8', .9), c('#8a6a48', .7), .6, { mode: 'fire', top: .5, add: false, delay: .04 }); } F.flash(x, 2, z, '#ffb090', 130, .6, 22); },
});
