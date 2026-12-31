/* ============================================================
   AIR: the painted sky behind a hero on the title and in the wardrobe, in the colours of the poster, and the light that belongs to it.
   While it is up the camera looks at layer 3 only, so the arena is not drawn. It never shows during a match.
   ============================================================ */
const AIRC = { wukong: ['#ffd08a', '#ff5a1a', 1.5], tang: ['#ffe2a0', '#ffc040', 1.6], sha: ['#d2e6ff', '#5fd0ff', 1.6], bajie: ['#ffd9c0', '#ff5a9a', 1.5], dragon: ['#dbe8ff', '#8fd0ff', 1.6], fan: ['#f4ffe8', '#7affc0', 1.4], bull: ['#cbb4ff', '#b46aff', 1.9], bone: ['#d3c8ff', '#b070ff', 1.7] }; // the light, its edge, how strong the edge
const Air = {
  id: null, up: false, lit: [], pic: {}, sky: null, foot: null,
  show(id) {
    this.id = id; if (!this.sky) { this.sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false, depthWrite: false })); this.sky.renderOrder = -9; this.sky.frustumCulled = false; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.45, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); this.foot = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, fog: false, depthWrite: false })); this.foot.rotation.x = -Math.PI / 2; this.foot.position.set(MENU_AT.x, .015, MENU_AT.z); }
    const p = this.pic[id] ||= (() => { const t = new THREE.TextureLoader().load('art/back-' + id + '.webp', () => { t.ok = 1; }, undefined, () => { this.pic[id] = null; }); t.colorSpace = THREE.SRGBColorSpace; return t; })(); this.want = p; this.open = true;
    const q = AIRC[id], m = stage && stage.mesh.material, U = m && m.userData.U; if (q && U) { U.uRim.value.set(q[1]); U.uRimS.value = q[2]; m.envMapIntensity = .4; } if (this.up) this.light();
  },
  light() { const q = AIRC[this.id]; for (const [l] of this.lit) if (l.isHemisphereLight) { l.color.set(q[0]); l.groundColor.set(q[1]); } else if (l.castShadow) l.color.set(q[0]); },
  /* called for every picture of the menu */
  follow() {
    if (!this.open || !this.want) return; const S = this.sky, ok = this.want.ok; if (!ok && !this.up) return; /* while the next sky loads, or if it never comes, the last one stays and the hero is still shown */
    if (ok && S.material.map !== this.want) { const first = !S.material.map; S.material.map = this.want; if (first) S.material.needsUpdate = true; }
    if (!this.up) { this.up = true; scene.add(S, this.foot); this.of = null; } if (this.of !== world) { this.of = world; this.lit.length = 0; scene.traverse(o => { if (o.isLight) this.lit.push([o, o.color.clone(), o.groundColor && o.groundColor.clone()]); }); } this.light(); /* every picture: the arena sets its own sun again each time. Another arena brings lights of its own */
cam.layers.set(3); const on = o => o.layers.enable(3); for (const [l] of this.lit) on(l); if (stage) stage.root.traverse(on); on(S); on(this.foot); for (const k of scene.children) if (k.isPoints || k.renderOrder > 0) on(k); // the camera sees only layer 3: the hero, the sky, the lights and what sparkles
    const d = 14, h = 2 * d * Math.tan(cam.fov * Math.PI / 360) * 1.02, w = Math.max(h * 1.6, h * cam.aspect); S.position.copy(cam.position).add(tv4.set(0, 0, -d).applyQuaternion(cam.quaternion)); S.quaternion.copy(cam.quaternion); S.scale.set(w, w / 1.6, 1);
  },
  /* the arena wakes up: before anything of a match is made ready, so that its graphics programs are warmed with the scene complete */
  hide() { this.open = false; if (!this.up) return; this.up = false; cam.layers.set(0); for (const [l, c, g] of this.lit) { l.color.copy(c); if (g) l.groundColor.copy(g); } this.lit.length = 0; scene.remove(this.sky, this.foot); },
};
