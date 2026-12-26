/* ============================================================
   KEEP — a graphics program is built once and then kept.
   Three.js throws a program away with the last material that uses it. Effects come and go
   several times a second, so the same few programs were built again hundreds of times a match,
   and on a phone each one can hold the picture still for a moment. Here the first material of
   each kind is never really disposed of: it stays behind, stripped of its textures, and holds
   the program. Arenas are the exception: theirs go when the arena goes.
   prime() builds the common ones while the match loads.
   ============================================================ */
const Keep = {
  held: new Map(), off: 0,
  hold(m) {
    const P = this.off ? null : gl.properties.get(m).programs; if (!P || m.userData.held) return !!m.userData.held; let first = 0; for (const k of P.keys()) if (!this.held.has(k)) { this.held.set(k, m); first = 1; }
    if (!first) return false; m.userData = { held: 1 }; for (const k in m) if (m[k] && m[k].isTexture) m[k] = null; if (m.isShaderMaterial) m.uniforms = {}; return true;
  },
  /* one of every effect the heroes share, compiled without being shown */
  async prime() {
    if (this.primed) return; this.primed = 1; const S = new THREE.Scene(), g = flat(), w = new THREE.Color(1, 1, 1), put = (m, q = g) => { const o = new THREE.Mesh(q, m); o.frustumCulled = false; S.add(o); return o; };
    for (const k of 'beam cone crystal dome fire gale rune shock slash swirl thread trail pillar tele'.split(' ')) put(eMat(k, w, w)); for (const k of 'crack crystal deep fire sand swirl water lava'.split(' ')) put(eMat(k, w, w, { add: false })); put(poolMat());
    put(heroMaterial({}), piece('skull')).castShadow = true; put(heroMaterial({ ghost: 1 }), piece('skull'));
    this.build(S.children); await this.ready(2500); S.traverse(o => o.material && o.material.dispose());
  },
  build(L) { const was = gl.getRenderTarget(); gl.setRenderTarget(Post.main); for (const o of L) gl.compile(o, cam, scene); gl.setRenderTarget(was); },
  async ready(ms) { const t = performance.now(); while (performance.now() - t < ms && !gl.info.programs.every(p => !p.isReady || p.isReady())) await new Promise(r => setTimeout(r, 16)); },
  did: new Set(),
  /* Before a match, behind the loading screen, everyone in it uses each of their abilities once, unseen and unheard. Whatever that
     builds, models or programs, is then there when it is needed. s = the match about to start */
  async rehearse(s, tell) {
    const H = s.units.filter(u => u.kind === 'hero'), id = (u, i) => u.hid + i + (u.D.ab[i].alt ? 'b' : ''), todo = H.map(u => [0, 1, 2, 3].filter(i => !this.did.has(id(u, i)))), used = []; if (!todo.some(q => q.length)) return;
    const T = [0, 1].map(t => H.filter(u => u.team === t)), R = new Sim({ hero: s.player.hid, mode: Math.max(1, T[0].length), diff: 0, map: s.o.map, seed: 7, picks: T.map(L => L.map(u => u.hid)), kits: T.map(L => L.map(u => u.D.ab.map(a => a.alt ? 1 : 0))) }), on = Snd.on, t0 = performance.now(), late = () => performance.now() - t0 > 4500;
    R.think = () => { }; R.waveT = 1e9; Snd.on = false; sim = R; fx.team = 0; eyeHome(); const A = R.units.filter(u => u.kind === 'hero'), P = R.player, d = P.dir, S = Math.sin(d), C = Math.cos(d), n = [0, 0], base = new Set(scene.children), step1 = dt => { for (const v of views.values()) v.update(dt, 1); fx.projs(R.projs, dt); fx.zones(R.zones, dt); fx.update(dt, cam, HH * PR); };
    for (const u of A) { const k = n[u.team]++, a = [0, -2.4, 2.4][k] || 0, f = u.team ? 5 : 0; if (u !== P) { u.x = P.x + S * f + C * a; u.z = P.z + C * f - S * a; u.dir = u.team ? d + Math.PI : d; } u.lvl = 9; R.restat(u); u.hp = u.max *= 50; u.look = {}; views.set(u.id, viewOf(u)); } for (let i = 0; i < 8; i++) camera(.2);
    try {
      let k = 0; const N = 124; for (; k < N && !late(); k++) {
        for (const [q, u] of A.entries()) { const L = todo[q]; u.st.inv = 9; u.hp = u.max; u.res = 100; u.cmd.ax = Math.sin(u.dir); u.cmd.az = Math.cos(u.dir); u.cmd.ad = 5; u.cmd.atk = k > 40; if (L && L.length && !u.casting && (L[0] === 3 ? k >= 26 + q * 3 : (k + q) % 7 === 0)) { u.cds = [0, 0, 0, 0]; const i = L.shift(); R.cast(u, i); used.push([k + (i === 3 ? 64 : 22), id(u, i)]); } }
        R.step(1 / 60); R.step(1 / 60); for (const e of R.ev.splice(0)) if (e.type === 'fx') { const v = views.get(e.u); fx.play(e, v && v.rig); } else if (/^(swing|drain|shoot|hit|zone|dodge)$/.test(e.type)) handle(e); step1(1 / 30);
        if (k % 4 === 3) { this.build(scene.children.filter(o => !base.has(o))); tell(k / N); if (k % 12 === 11) await tick(); }
      }
      for (const [at, q] of used) if (k >= N || k >= at) this.did.add(q); // on a slow phone the time runs out first: what was not shown in full is rehearsed again before the next match
    } catch (e) { console.warn('rehearsal', e); }
    try { for (let i = 0; i < 60 && (fx.L.length || fx.later.length); i++) step1(.3); } catch (e) { console.warn('rehearsal end', e); }
    this.last = { ms: performance.now() - t0 | 0, programs: gl.info.programs.length }; clearMatch(); fx.shake = 0; slowT = hitFx = dmgFlash = 0; Snd.on = on; await this.ready(2500);
  },
};
/* what an arena builds once for itself is not kept */
{ const up = World.prototype.update; World.prototype.update = function (...a) { Keep.off++; try { return up.apply(this, a); } finally { Keep.off--; } }; }
{ const bye = THREE.Material.prototype.dispose; THREE.Material.prototype.dispose = function () { if (!Keep.hold(this)) bye.call(this); }; }
