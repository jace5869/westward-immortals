/* F = FX, e = the event from sim.js, rig = the caster, x z = origin, d = heading, S K = sin and cos of d,
   c(hex, brightness) = colour, at(ahead, sideways) = a spot in front of the caster */
ULTS.bull = (F, e, rig, { x, z, d, S, K, c, at }) => ({
  volcano() { F.volcano(x, z, e.r); },
});
FX.prototype.volcano = function (x, z, r) {
  const F = this, g = geo('mtn', () => { const G = new THREE.CylinderGeometry(.24, 1, 1, 34, 14, true), P = G.attributes.position; G.translate(0, .5, 0); for (let i = 0; i < P.count; i++) { const X = P.getX(i), y = P.getY(i), Z = P.getZ(i), a = Math.atan2(Z, X), R = Math.hypot(X, Z), k = (.24 + .76 * Math.pow(1 - y, 1.7)) * (1 + .22 * Math.sin(a * 5 + y * 3) + .3 * (noise3(Math.cos(a) * 2 + 5, y * 3, Math.sin(a) * 2) - .5)); P.setXYZ(i, Math.cos(a) * k, y, Math.sin(a) * k); } G.computeVertexNormals(); return G; }), m = F.mesh(g, eMat('lava', F.col('#ff6a1a', 2.6), F.col('#ff2a0a'), { add: false }), x, 0, z); m.material.depthWrite = true; m.castShadow = true;
  F.run(m, 4.5, p => { const t = p * 4.5, up = t < .22 ? 1 - Math.pow(1 - t / .22, 3) : t > 3.9 ? Math.max(.01, 1 - (t - 3.9) / .6) : 1; m.scale.set(r * .78, 7.2 * up, r * .78); m.material.uniforms.p.value = Math.min(.9, p); m.position.x = x + (t < .4 ? (Math.random() - .5) * .15 : 0); });
  F.impact(x, z, r, '#ffb04a', '#ff2a0a', { shake: 1.1, rocks: 40 }); F.wait(.2, () => { const m = F.pillar(x, z, 1.1, 9, F.col('#ffd06a', 2.4), F.col('#ff3a0a', 1.8), 1.3, { mode: 'fire', top: 1.7 }); m.position.y = 6.6; }); F.flash(x, 5, z, '#ff6a2a', 200, 1.2, 28);
  for (let k = 0; k < 14; k++) F.wait(k * .26, () => { F.burst({ x, z, y: 6.9, n: 12, c: ['#ffd06a', '#ff5a1a', '#ff2a0a'], k: 2.6, sp: 10, up: 1.25, l: 1.4, s: .42, g: 13, dr: .4 }); F.burst({ x, z, y: 7.1, n: 3, c: ['#2a1c1a', '#4a3430'], nor: 1, sh: 'smoke', sp: 2, up: 1.3, vy: 3, l: 1.8, s: 1.5, grow: 2.6, a: .65 }); if (k % 3 === 0) { F.kick(.22); F.flash(x, 4, z, '#ff6a2a', 60, .5, 20); } });
};
