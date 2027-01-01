/* ============================================================
   MODELS — bring your own hero. Reads a .glb with PBR textures,
   fits it to the hero's skeleton and keeps every animation.
   exportGLB(id) writes the built-in hero out as a starting point.
   ============================================================ */
const refPose = (id) => { const S = MODELS[id] ? MODELS[id].ref : getSculpt(id), { B, list } = makeBones(S.spec); bindPose(B); B.hips.updateMatrixWorld(true); return { S, B, list }; };
/* ---- reading ---- */
async function readGLB(buf) {
  const dv = new DataView(buf); if (buf.byteLength < 20 || dv.getUint32(0, true) !== 0x46546c67) throw new Error('This is not a .glb file.'); let o = 12, J = null, bin = null; while (o < buf.byteLength) { const n = dv.getUint32(o, true), t = dv.getUint32(o + 4, true); if (t === 0x4e4f534a) J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o + 8, n))); else if (t === 0x004e4942) bin = o + 8; o += 8 + n; }
  if (!J || !J.meshes) throw new Error('There is no model in this file.'); const need = J.extensionsRequired || []; if (need.some(e => /draco|meshopt/i.test(e))) throw new Error('This file is compressed. Export it again without Draco or Meshopt.'); if (need.some(e => /basisu/i.test(e))) throw new Error('Its textures are in KTX2. Export again with PNG or JPEG textures.');
  const CT = { 5120: [Int8Array, 127], 5121: [Uint8Array, 255], 5122: [Int16Array, 32767], 5123: [Uint16Array, 65535], 5125: [Uint32Array, 1], 5126: [Float32Array, 1] }, SZ = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const acc = (i) => { const a = J.accessors[i], s = SZ[a.type], [T, mx] = CT[a.componentType], out = new Float32Array(a.count * s); if (a.bufferView == null) return { d: out, s, n: a.count }; const v = J.bufferViews[a.bufferView], base = bin + (v.byteOffset || 0) + (a.byteOffset || 0), B = T.BYTES_PER_ELEMENT, st = v.byteStride || s * B, src = new DataView(buf), g = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType]; for (let k = 0; k < a.count; k++) for (let c = 0; c < s; c++) { const q = src[g](base + k * st + c * B, true); out[k * s + c] = a.normalized ? Math.max(-1, q / mx) : q; } return { d: out, s, n: a.count }; };
  const img = {}, tex = async (r, srgb) => { if (!r) return null; const t = J.textures[r.index], k = t.source + (srgb ? 's' : 'l'); if (!img[k]) { const I = J.images[t.source]; let blob; if (I.bufferView != null) { const v = J.bufferViews[I.bufferView]; blob = new Blob([new Uint8Array(buf, bin + (v.byteOffset || 0), v.byteLength)], { type: I.mimeType }); } else if (/^data:/.test(I.uri || '')) blob = await (await fetch(I.uri)).blob(); else throw new Error('Its textures are separate files. Export as .glb so they are packed inside.'); let bm = await createImageBitmap(blob); const cap = LOW ? 1024 : 2048; if (Math.max(bm.width, bm.height) > cap) { const f = cap / Math.max(bm.width, bm.height), c = document.createElement('canvas'); c.width = bm.width * f | 0; c.height = bm.height * f | 0; c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); bm = c; } const q = img[k] = new THREE.Texture(bm); q.flipY = false; q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 4; if (srgb) q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; } return img[k]; };
  const W = [], P = [], local = (n) => { const m = new THREE.Matrix4(); if (n.matrix) return m.fromArray(n.matrix); return m.compose(V3(...(n.translation || [0, 0, 0])), Q4().set(...(n.rotation || [0, 0, 0, 1])), V3(...(n.scale || [1, 1, 1]))); }, walk = (i, m) => { const n = J.nodes[i]; W[i] = m.clone().multiply(local(n)); if (n.mesh != null) P.push(i); for (const c of n.children || []) walk(c, W[i]); }; for (const r of J.scenes[J.scene || 0].nodes) walk(r, new THREE.Matrix4());
  const parts = []; for (const i of P) { const n = J.nodes[i], sk = n.skin != null ? J.skins[n.skin] : null, ib = sk && sk.inverseBindMatrices != null ? acc(sk.inverseBindMatrices).d : null, JM = sk && sk.joints.map((j, k) => { const m = W[j].clone(); return ib ? m.multiply(new THREE.Matrix4().fromArray(ib, k * 16)) : m; });
    for (const p of J.meshes[n.mesh].primitives) { if (p.mode != null && p.mode !== 4) continue; const A = p.attributes, pos = acc(A.POSITION), nor = A.NORMAL != null ? acc(A.NORMAL) : null, uv = A.TEXCOORD_0 != null ? acc(A.TEXCOORD_0) : null, col = A.COLOR_0 != null ? acc(A.COLOR_0) : null, jn = A.JOINTS_0 != null ? acc(A.JOINTS_0) : null, wt = A.WEIGHTS_0 != null ? acc(A.WEIGHTS_0) : null, ix = p.indices != null ? acc(p.indices).d : Float32Array.from({ length: pos.n }, (_, k) => k), v = V3(), q = V3(), m = new THREE.Matrix4(), e = new Float32Array(16);
      for (let k = 0; k < pos.n; k++) { let M = W[i]; if (JM && jn && wt) { e.fill(0); for (let c = 0; c < 4; c++) { const w = wt.d[k * 4 + c]; if (w > 0) { const g = JM[jn.d[k * 4 + c]].elements; for (let z = 0; z < 16; z++) e[z] += g[z] * w; } } M = m.fromArray(e); } v.fromArray(pos.d, k * 3).applyMatrix4(M).toArray(pos.d, k * 3); if (nor) q.fromArray(nor.d, k * 3).transformDirection(M).toArray(nor.d, k * 3); }
      const X = (J.materials || [])[p.material] || {}, b = X.pbrMetallicRoughness || {}; parts.push({ pos: pos.d, nor: nor && nor.d, uv: uv && uv.d, col, jn: jn && jn.d, wt: wt && wt.d, names: sk && sk.joints.map(j => J.nodes[j].name || ''), ix, n: pos.n, metal: b.metallicFactor ?? 1, rough: b.roughnessFactor ?? 1, tint: b.baseColorFactor || [1, 1, 1, 1], glow: X.emissiveFactor || [0, 0, 0], maps: { map: await tex(b.baseColorTexture, 1), normalMap: await tex(X.normalTexture), rm: await tex(b.metallicRoughnessTexture), emissiveMap: await tex(X.emissiveTexture, 1), aoMap: await tex(X.occlusionTexture) } }); } }
  if (!parts.length) throw new Error('There is no model in this file.'); return { parts, ours: !!(J.asset.extras && J.asset.extras.westward || J.extras && J.extras.westward) };
}
/* ---- fitting: size it like the hero, then borrow skin weights from the nearest skin of the original ---- */
function fitModel(id, G) {
  const { S, list } = refPose(id), R = S.geo.attributes, RP = R.position.array, RI = R.skinIndex.array, RW = R.skinWeight.array, RN = R.normal.array, nS = R.normal.itemSize, nR = R.position.count, N = G.parts.reduce((s, p) => s + p.n, 0), tri = G.parts.reduce((s, p) => s + p.ix.length, 0) / 3; if (tri > (LOW ? 150000 : 400000)) throw new Error(`This model has ${Math.round(tri / 1000)}k triangles. Reduce it to about 20k first.`);
  const box = (L) => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const P of L) for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < a[k]) a[k] = P[i]; if (P[i] > b[k]) b[k] = P[i]; } return [a, b]; }, [ra, rb] = box([RP]), [na, nb] = box(G.parts.map(p => p.pos)), k = G.ours ? 1 : (rb[1] - ra[1]) / Math.max(1e-6, nb[1] - na[1]), off = G.ours ? [0, 0, 0] : [0, 1, 2].map(i => i === 1 ? ra[1] - na[1] * k : (ra[i] + rb[i]) / 2 - (na[i] + nb[i]) / 2 * k);
  const C = .07, key = (x, y, z) => (x + 512) + (y + 512) * 1024 + (z + 512) * 1048576, H = new Map(); for (let i = 0; i < nR; i++) { const q = key(Math.floor(RP[i * 3] / C), Math.floor(RP[i * 3 + 1] / C), Math.floor(RP[i * 3 + 2] / C)); let L = H.get(q); if (!L) H.set(q, L = []); L.push(i); }
  const name = {}; list.forEach((b, i) => name[b.name] = i); const P = new Float32Array(N * 3), Nn = new Float32Array(N * 3), U = new Float32Array(N * 2), K = new Float32Array(N * 3), M = new Float32Array(N * 3), SI = new Uint16Array(N * 4), SW = new Float32Array(N * 4), I = [], parts = []; let o = 0, hasN = true;
  for (const p of G.parts) {
    const same = p.names && p.jn && p.wt && p.names.filter(n => n in name).length >= Math.min(12, list.length) && G.ours, i0 = I.length; if (!p.nor) hasN = false;
    for (let i = 0; i < p.n; i++) {
      const v = o + i, x = P[v * 3] = p.pos[i * 3] * k + off[0], y = P[v * 3 + 1] = p.pos[i * 3 + 1] * k + off[1], z = P[v * 3 + 2] = p.pos[i * 3 + 2] * k + off[2]; for (let c = 0; c < 3; c++) { if (p.nor) Nn[v * 3 + c] = p.nor[i * 3 + c]; K[v * 3 + c] = (p.col ? p.col.d[i * p.col.s + c] : 1) * p.tint[c]; } if (p.uv) { U[v * 2] = p.uv[i * 2]; U[v * 2 + 1] = p.uv[i * 2 + 1]; } M[v * 3] = p.metal; M[v * 3 + 1] = p.rough;
      if (same) { for (let c = 0; c < 4; c++) { SI[v * 4 + c] = name[p.names[p.jn[i * 4 + c]]] || 0; SW[v * 4 + c] = p.wt[i * 4 + c]; } continue; }
      const cx = Math.floor(x / C), cy = Math.floor(y / C), cz = Math.floor(z / C), best = []; for (let r = 0; r < 14; r++) { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let d = -r; d <= r; d++) { if (Math.max(Math.abs(a), Math.abs(b), Math.abs(d)) !== r) continue; const L = H.get(key(cx + a, cy + b, cz + d)); if (L) for (const j of L) { const dx = RP[j * 3] - x, dy = RP[j * 3 + 1] - y, dz = RP[j * 3 + 2] - z; let e = dx * dx + dy * dy + dz * dz; if (p.nor && RN[j * nS] * p.nor[i * 3] + RN[j * nS + 1] * p.nor[i * 3 + 1] + RN[j * nS + 2] * p.nor[i * 3 + 2] < 0) e += .0025; if (best.length < 6 || e < best[best.length - 1][0]) { best.push([e, j]); best.sort((a, b) => a[0] - b[0]); if (best.length > 6) best.pop(); } } } if (best.length >= 4 && r >= 1) break; }
      const w = {}; for (const [e, j] of best) { const f = 1 / (e + 1e-5); for (let c = 0; c < 4; c++) { const q = RW[j * 4 + c]; if (q > 0) w[RI[j * 4 + c]] = (w[RI[j * 4 + c]] || 0) + q * f; } } const top = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((a, b) => a + b[1], 0) || 1; top.forEach(([b, q], c) => { SI[v * 4 + c] = +b; SW[v * 4 + c] = q / s; }); if (!top.length) SW[v * 4] = 1;
    }
    for (let i = 0; i < p.ix.length; i++) I.push(p.ix[i] + o); parts.push({ i0, i1: I.length, maps: p.maps, glow: p.glow }); o += p.n;
  }
  const g = new THREE.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(a, s)); A('position', P, 3); A('normal', Nn, 3); A('uv', U, 2); A('color', K, 3); A('mre', M, 3); A('fuv', new Float32Array(N * 3), 3); A('skinIndex', SI, 4); A('skinWeight', SW, 4); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); if (!hasN) g.computeVertexNormals(); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6;
  for (const p of parts) { p.geo = new THREE.BufferGeometry(); for (const n in g.attributes) p.geo.setAttribute(n, g.attributes[n]); p.geo.setIndex(new THREE.BufferAttribute(new Uint32Array(I.slice(p.i0, p.i1)), 1)); p.geo.boundingSphere = g.boundingSphere; }
  return { geo: g, spec: S.spec, def: Object.assign({}, S.def, { face: null, paint: null }), verts: N, tris: tri, parts, ref: S };
}
/* put the textures on, one mesh per material, all sharing the hero's flash and dissolve controls */
function dressRig(rig) {
  const S = rig.S, set = (m, p) => { const T = p.maps; m.map = T.map; m.normalMap = T.normalMap; m.roughnessMap = m.metalnessMap = T.rm; if (T.aoMap) { m.aoMap = T.aoMap; } m.emissiveMap = T.emissiveMap; if (p.glow.some(v => v > 0)) m.emissive = new THREE.Color(...p.glow); return m; }, M = rig.mesh.material; rig.mesh.geometry = S.parts[0].geo; if (M.transparent) { rig.mesh.geometry = S.geo; return; } set(M, S.parts[0]);
  for (const p of S.parts.slice(1)) { const m = set(heroMaterial({ U: M.userData.U }), p), q = new THREE.SkinnedMesh(p.geo, m); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; q.bind(rig.mesh.skeleton, rig.mesh.bindMatrix); rig.mesh.add(q); }
}
/* ---- the eight heroes, sculpted by Codex: one light mesh for battle, one close-up mesh for the menu, three shared textures ---- */
const Pack = {
  p: {}, tex: null,
  textures() { if (!this.tex) { const L = new THREE.TextureLoader(), g = (n, srgb) => { const t = L.load('models/' + n + '.png'); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = LOW ? 2 : 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }; this.tex = { map: g('damask', 1), relief: g('relief'), orm: g('orm') }; } return this.tex; },
  async read(file) {
    const app = globalThis.WI_APP, r = await fetch('models/' + file + (app ? '.glb' : '.json')); if (!r.ok) throw new Error('missing'); let buf; if (app) buf = await r.arrayBuffer(); else { const b = atob((await r.json()).glb), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); buf = u.buffer; } /* on the web a .glb is wrapped in JSON: some hosts will not serve .glb to a page */ const n = new DataView(buf).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, n))), X = J.extras.westward, at = J.meshes[0].primitives[0].attributes, view = (i, T, s, norm) => { const a = J.accessors[i], v = J.bufferViews[a.bufferView]; return new THREE.BufferAttribute(new T(buf, 28 + n + v.byteOffset, a.count * s), s, norm); };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', view(at.POSITION, Float32Array, 3)); g.setAttribute('normal', view(at.NORMAL, Int8Array, 4, true)); g.setAttribute('uv', view(at.TEXCOORD_0, Uint16Array, 2, true)); g.setAttribute('color', view(at.COLOR_0, Uint8Array, 4, true)); g.setAttribute('mre', view(at._MRE, Uint8Array, 4, true)); g.setAttribute('skinIndex', view(at.JOINTS_0, Uint8Array, 4)); g.setAttribute('skinWeight', view(at.WEIGHTS_0, Uint8Array, 4, true)); g.setIndex(view(J.meshes[0].primitives[0].indices, Uint16Array, 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6; if (at._FACE != null) g.setAttribute('fuv', view(at._FACE, Uint16Array, 4, true)); if (X.shadow != null) g.userData.dark = view(X.shadow, Uint16Array, 1); loosen(file.split('-')[0], g, X.spec); return { g, X };
  },
  /* the painted face of a hero, in the poster's hand: colour, and in alpha where it is */
  faces: {}, face(id) { return this.faces[id] ||= (() => { const t = new THREE.TextureLoader().load('models/face-' + id + '.webp'); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LOW ? 2 : 8; return t; })(); },
  /* cloth cut from the same poster: folds, thread and flowers, laid over whatever is cloth */
  silks: {}, silk(id) { return this.silks[id] ||= (() => { const t = new THREE.TextureLoader().load('models/cloth-' + id + '.webp'); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LOW ? 2 : 4; return t; })(); },
  /* the coarse twin of a hero's mesh: the same vertices with far fewer triangles, only ever used to draw the shadow */
  twin(g) { if (!g.userData.dark) return null; let t = g.userData.twin; if (!t) { t = g.userData.twin = new THREE.BufferGeometry(); for (const k of ['position', 'skinIndex', 'skinWeight', 'normal', 'uv']) t.setAttribute(k, g.attributes[k]); t.setIndex(g.userData.dark); t.boundingSphere = g.boundingSphere; } return t; },
  /* shadows are drawn just before the picture: every hero wears the twin for that moment */
  shadows(gl) { const S = gl.shadowMap, go = S.render, on = []; S.render = (...a) => { for (const v of views.values()) { const m = v.rig && v.rig.mesh, t = m && Pack.twin(m.geometry); if (t) { on.push(m, m.geometry); m.geometry = t; } } go.apply(S, a); for (let i = 0; i < on.length; i += 2) on[i].geometry = on[i + 1]; on.length = 0; }; },
  /* make sure these heroes are ready; a hero that fails to load falls back to the built-in sculpt */
  need(ids) { return Promise.all(ids.filter(h => HEROES[h]).map(h => this.p[h] || (this.p[h] = this.again(LOW ? h + '-light' : h).then(({ g, X }) => { this.textures(); SCULPT_CACHE[h] = { geo: g, spec: X.spec, def: { style: X.style, ink: 1 }, verts: g.attributes.position.count, pack: 1 }; }).catch(() => { this.bad = 1; this.p[h] = null; getSculpt(h); })))); },
  async again(h) { for (let i = 0; ; i++) try { return await this.read(h); } catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 500 * 2 ** i)); } }, // a phone connection can drop a file: ask again before giving up
  tally() { const n = HERO_IDS.filter(h => SCULPT_CACHE[h] && SCULPT_CACHE[h].pack).length; return n === 8 ? 'Codex heroes: all 8 loaded.' : this.bad ? `Codex heroes: ${n} of 8 loaded. The rest didn't download. Close the game and open it again.` : `Codex heroes: ${n} of 8 loaded so far.`; },
  async close(id) { const S = SCULPT_CACHE[id]; if (LOW || !S || !S.pack) return null; if (!S.close) S.close = this.read(id + '-close').then(q => q.g).catch(() => null); return S.close; },
};
/* silk, brocade and jade: woven threads, grain and packed roughness maps on top of the usual rim, flash and dissolve */
function brocade(base) {
  const T = Pack.textures(), U = base.userData.U; U.uThr ||= { value: new THREE.Color(1, .57, .14) }; U.uGlow ||= { value: new THREE.Vector4(0, 0, 1, 10) }; U.uGlowC ||= { value: new THREE.Color(1, 1, 1) }; U.uHeadB ||= { value: -1 }; U.uPaint ||= { value: BLANK }; U.uSilk ||= { value: BLANK }; U.uSilkA ||= { value: 0 }; U.uEyeG ||= { value: 0 }; U.uSilkC ||= { value: .62 }; const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, map: T.map, roughnessMap: T.orm, metalnessMap: T.orm, aoMap: T.orm, aoMapIntensity: .48, normalMap: LOW ? null : T.relief }); m.normalScale.setScalar(.5); m.envMapIntensity = .8; m.userData.U = U;
  m.onBeforeCompile = (s) => {
    LIT(s); s.uniforms.nzT = NZ; s.uniforms.uSunD = SH.sunD; s.uniforms.uSunC = SH.sunC; s.uniforms.uT = SH.t; Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mre,fuv;varying vec4 vMre;varying vec3 vBind;varying vec4 vF;' + HEADV).replace('#include <begin_vertex>', '#include <begin_vertex>\nvMre=vec4(mre.xy,4.*mre.z,mre.w);vBind=position;vF=fuv;' + HEADS);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${LOW ? '' : 'uniform sampler2D nzT;'}varying vec4 vMre;varying vec3 vBind;varying vec4 vF;varying float vHd;uniform sampler2D uPaint,uSilk;uniform float uSilkA,uSilkC,uEyeG;uniform vec3 uRim,uTint,uSunD,uSunC,uThr;uniform float uRimS,uFlash,uTintA,uDis,uMark;${GLOWU}
      float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float holes(){return ${LOW ? 'hh(floor(vBind*25.))' : 'nn(vBind*9.)*.75+nn(vBind*30.)*.25'};}${GLOWF}`)
      .replace('#include <lights_physical_pars_fragment>', () => TOON(THREE.ShaderChunk.lights_physical_pars_fragment))
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uDis>0.&&holes()<uDis)discard;vec3 orm=texture2D(roughnessMap,vRoughnessMapUv).rgb;if(vF.w>.02)diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*.82,.75*vF.w);diffuseColor.rgb=mix(diffuseColor.rgb,uThr,.57*vMre.w*orm.b*(1.-.65*vF.w));
      float gr=${LOW ? '.5' : '(texture2D(nzT,vBind.xy*2.1+vBind.z*1.7).r*.6+texture2D(nzT,vBind.zy*5.7+vBind.x*3.3).r*.4-.47)*1.9+.5'};diffuseColor.rgb*=.86+.28*gr;if(vF.w>.02&&uSilkA>0.){vec3 bn=abs(normalize(cross(dFdx(vBind),dFdy(vBind))));float kx=smoothstep(.35,.65,bn.x/(bn.x+bn.z+.001));vec3 a=texture2D(uSilk,vBind.xy*2.3+vec2(.31,0.)).rgb,b=texture2D(uSilk,vBind.zy*2.3+.37).rgb,q=mix(a,b,kx);float l=dot(q,vec3(.2126,.7152,.0722)),d=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));vec3 own=diffuseColor.rgb*clamp(pow(l/.13,.8),.45,2.),pic=q*clamp(pow(d/.12,.8),.4,3.4);diffuseColor.rgb=mix(diffuseColor.rgb,mix(own,pic,uSilkC),vF.w*uSilkA);}
      float pf=0.;vec4 q=vec4(0.);if(vF.z>.004){q=texture2D(uPaint,vF.xy);pf=q.a*vF.z;diffuseColor.rgb=mix(diffuseColor.rgb,q.rgb,pf);}diffuseColor.rgb=mix(diffuseColor.rgb,uTint,uTintA);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(.64*vMre.y+.36*orm.g+(gr-.5)*.1,.08,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(.65*vMre.x+.35*orm.b,0.,1.);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*vMre.z*gBreath(vBind);if(uEyeG>0.)totalEmissiveRadiance+=q.rgb*pf*uEyeG*smoothstep(.25,.5,q.r-max(q.g,q.b)*1.6)*(.85+.25*sin(uT*2.3));
#ifdef USE_COLOR_ALPHA
{float pm=(1.-vColor.a)*uGlow.y;if(pm>.004)totalEmissiveRadiance+=uGlowC*gPat(vBind)*pm;}
#endif`)
      .replace('#include <opaque_fragment>', `${RIM}
      if(uDis>0.)outgoingLight+=uTint*smoothstep(.1,0.,holes()-uDis)*2.;
      #include <opaque_fragment>
      gl_FragColor.a=uMark;`);
  }; m.customProgramCacheKey = () => 'brocade5' + (LOW ? 'l' : ''); base.dispose(); return m;
}
/* A troop uses the same packed GLB layout as the heroes, with one colour atlas per side.
   Never hold up a wave for a download. Keep the procedural rig until both parts are ready. */
const TroopPack = {
  ready: {}, pending: {}, atlases: {},
  need(id) {
    if (this.pending[id]) return this.pending[id];
    const army = id.replace(/[BC]$/, '');
    const atlas = this.atlases[army] ||= new THREE.TextureLoader().loadAsync('models/troop-' + army + '.png').then(t => {
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LOW ? 2 : 4;
      return t;
    });
    return this.pending[id] = Promise.all([Pack.read('troop-' + id), atlas]).then(([{g, X}, texture]) => {
      const base = TROOPS[id.replace(/C$/, '')](2), spec = rigSpec(base.rig);
      // The slot order must also work on skeletons that were bound before the GLB arrived.
      const bones = X.spec.bones;
      if (X.id !== id || X.style !== base.style || spec.bones.length !== bones.length ||
          spec.bones.some(([name, parent], i) => bones[i][0] !== name || bones[i][1] !== parent))
        throw new Error('incompatible rig');
      const def = { style: base.style, troop: 1, ink: 0, headR: base.headR };
      const model = {
        geo: g, spec, def, texture, verts: g.attributes.position.count,
        rigged(rig) {
          // Keep the skeleton, pose and View's material and hit uniforms, even on a late swap.
          rig.S = this;
          rig.mesh.scale.setScalar(TROOP_SIZE);
          rig.mesh.geometry = g;
          rig.mesh.onBeforeRender = THREE.Object3D.prototype.onBeforeRender;
          rig.far = false;
          TroopPack.shade(rig.mesh.material, texture);
        }
      };
      this.ready[id] = model;
      this.retireFallback(army);
      return model;
    }).catch(err => { console.warn('Using built-in troop', id, err); return null; });
  },
  retireFallback(army) {
    // The fallback captains share melee geometry. Keep it and the canvas atlas on any failure.
    const roles = [army, army + 'B', army + 'C'];
    if (!roles.every(id => this.ready[id])) return;
    if (typeof FACE_CACHE !== 'undefined') FACE_CACHE[army]?.dispose();
    for (const id of roles) {
      const old = SCULPT_CACHE[id];
      if (old) { old.geo.dispose(); old.far.dispose(); }
      SCULPT_CACHE[id] = this.ready[id];
      if (typeof FACE_CACHE !== 'undefined') FACE_CACHE[id] = null;
    }
  },
  shade(m, texture) {
    m.userData.U.uFace.value = BLANK;
    m.map = texture;
    m.onBeforeCompile = s => {
      LIT(s); s.uniforms.uSunD = SH.sunD; s.uniforms.uSunC = SH.sunC; Object.assign(s.uniforms, m.userData.U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mre; varying vec3 vMre, vBind;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMre=vec3(mre.xy,4.*mre.z); vBind=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vMre,vBind; const float vHd=0.; uniform vec3 uRim,uTint,uSunD,uSunC; uniform float uRimS,uFlash,uTintA,uDis,uMark;
        float holes(){vec3 p=fract(floor(vBind*32.)*.3183099+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`)
        .replace('#include <lights_physical_pars_fragment>', () => TOON(THREE.ShaderChunk.lights_physical_pars_fragment))
        .replace('#include <color_fragment>', `#include <color_fragment>
          if(uDis>0.&&holes()<uDis)discard;
          diffuseColor.rgb=mix(diffuseColor.rgb,uTint,uTintA*.42);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMre.y,.08,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMre.x;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vMre.z;')
        .replace('#include <opaque_fragment>', `${RIM}
          if(uDis>0.)outgoingLight+=uTint*(1.-smoothstep(0.,.1,holes()-uDis))*2.;
          #include <opaque_fragment>
          gl_FragColor.a=uMark;`);
    };
    m.customProgramCacheKey = () => 'troop';
    m.needsUpdate = true;
  }
};
const Own = {
  async use(id, buf) { await Pack.need([id]); const G = await readGLB(buf); return MODELS[id] = fitModel(id, G); },
  async save(id, buf) { try { await Snd.db('readwrite', s => buf ? s.put(buf, 'glb:' + id) : s.delete('glb:' + id)); } catch { } },
  async boot() { for (const id of HERO_IDS) { try { const b = await Snd.db('readonly', s => s.get('glb:' + id)); if (b) await this.use(id, b); } catch { delete MODELS[id]; } } },
};
/* ---- writing: skeleton, skin, colours, painted face and cloth, all standard glTF 2.0 ---- */
async function exportGLB(id) {
  const { S, list } = refPose(id), g = S.geo.attributes, F = g.fuv.array, n = g.position.count, IX = S.geo.index.array, views = [], accs = [], chunks = []; let off = 0; const add = (a, target) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), pad = (4 - u.length % 4) % 4; views.push({ buffer: 0, byteOffset: off, byteLength: u.length, ...(target ? { target } : {}) }); chunks.push(u, new Uint8Array(pad)); off += u.length + pad; return views.length - 1; }, acc = (a, type, ct, target, mm) => { const s = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[type], q = { bufferView: add(a, target), componentType: ct, count: a.length / s, type }; if (mm) { q.min = [1e9, 1e9, 1e9]; q.max = [-1e9, -1e9, -1e9]; for (let i = 0; i < a.length; i++) { const k = i % 3; q.min[k] = Math.min(q.min[k], a[i]); q.max[k] = Math.max(q.max[k], a[i]); } } accs.push(q); return accs.length - 1; };
  const nor = Float32Array.from(g.normal.array); for (let i = 0; i < n; i++) { const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) nor[i * 3 + c] /= l; } const sw = Float32Array.from(g.skinWeight.array), si = Uint16Array.from(g.skinIndex.array); for (let i = 0; i < n; i++) { const s = sw[i * 4] + sw[i * 4 + 1] + sw[i * 4 + 2] + sw[i * 4 + 3] || 1; for (let c = 0; c < 4; c++) { sw[i * 4 + c] /= s; if (sw[i * 4 + c] === 0) si[i * 4 + c] = 0; } }
  const pos = acc(Float32Array.from(g.position.array), 'VEC3', 5126, 34962, 1), no = acc(nor, 'VEC3', 5126, 34962), jo = acc(si, 'VEC4', 5123, 34962), we = acc(sw, 'VEC4', 5126, 34962), col = Float32Array.from(g.color.array, v => clamp(v, 0, 1)), co = acc(col, 'VEC3', 5126, 34962);
  // sort triangles into plain skin, painted cloth and face
  const body = [], cloth = [], face = [], inF = i => F[i * 3 + 2] > 1.52 && F[i * 3 + 2] <= 2.5 && F[i * 3] > -.02 && F[i * 3] < 1.02 && F[i * 3 + 1] > -.02 && F[i * 3 + 1] < 1.02, inC = i => F[i * 3 + 2] > 2.5, T = faceTex(id, S.def); for (let t = 0; t < IX.length; t += 3) { const a = IX[t], b = IX[t + 1], c = IX[t + 2]; (T && inC(a) && inC(b) && inC(c) ? cloth : T && S.def.face && inF(a) && inF(b) && inF(c) ? face : body).push(a, b, c); }
  const mats = [{ name: 'body', pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: .6 }, doubleSided: true }], prims = [{ attributes: { POSITION: pos, NORMAL: no, COLOR_0: co, JOINTS_0: jo, WEIGHTS_0: we }, indices: acc(new Uint32Array(body), 'SCALAR', 5125, 34963), material: 0 }], images = [], texs = [], png = async (c) => { const b = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()); images.push({ bufferView: add(b), mimeType: 'image/png', name: 'paint' + images.length }); texs.push({ source: images.length - 1, sampler: 0 }); return texs.length - 1; }, crop = (sx, sy, bg) => { const s = T.image.width / 2, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, s, s); x.drawImage(T.image, sx * s, sy * s, s, s, 0, 0, s, s); return c; };
  if (cloth.length) { const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) if (inC(i)) { uv[i * 2] = F[i * 3]; uv[i * 2 + 1] = F[i * 3 + 1]; } mats.push({ name: 'cloth', pbrMetallicRoughness: { baseColorTexture: { index: await png(crop(1, 1, '#fff')) }, metallicFactor: 0, roughnessFactor: .8 }, doubleSided: true }); prims.push({ attributes: { POSITION: pos, NORMAL: no, COLOR_0: co, TEXCOORD_0: acc(uv, 'VEC2', 5126, 34962), JOINTS_0: jo, WEIGHTS_0: we }, indices: acc(new Uint32Array(cloth), 'SCALAR', 5125, 34963), material: mats.length - 1 }); }
  if (face.length) { const uv = new Float32Array(n * 2), m = [0, 0, 0]; let k = 0; for (const i of face) { for (let c = 0; c < 3; c++) m[c] += col[i * 3 + c]; k++; } for (let i = 0; i < n; i++) if (inF(i)) { uv[i * 2] = clamp(F[i * 3], 0, 1); uv[i * 2 + 1] = clamp(1 - F[i * 3 + 1], 0, 1); } mats.push({ name: 'face', pbrMetallicRoughness: { baseColorTexture: { index: await png(crop(0, 0, '#' + new THREE.Color(m[0] / k, m[1] / k, m[2] / k).getHexString())) }, metallicFactor: 0, roughnessFactor: .6 }, doubleSided: true }); prims.push({ attributes: { POSITION: pos, NORMAL: no, TEXCOORD_0: acc(uv, 'VEC2', 5126, 34962), JOINTS_0: jo, WEIGHTS_0: we }, indices: acc(new Uint32Array(face), 'SCALAR', 5125, 34963), material: mats.length - 1 }); }
  const ib = new Float32Array(list.length * 16); list.forEach((b, i) => new THREE.Matrix4().copy(b.matrixWorld).invert().toArray(ib, i * 16)); for (let i = 0; i < list.length; i++) { ib[i * 16 + 3] = ib[i * 16 + 7] = ib[i * 16 + 11] = 0; ib[i * 16 + 15] = 1; } const ibm = acc(ib, 'MAT4', 5126), at = {}; list.forEach((b, i) => at[b.name] = i + 1);
  const nodes = [{ name: HEROES[id].name, mesh: 0, skin: 0 }, ...list.map(b => { const c = b.children.filter(q => q.isBone).map(q => at[q.name]), q = b.quaternion.clone().normalize(); return { name: b.name, translation: b.position.toArray(), rotation: q.toArray(), scale: b.scale.toArray(), ...(c.length ? { children: c } : {}) }; })];
  const J = { asset: { version: '2.0', generator: 'Westward Immortals', extras: { westward: id } }, scene: 0, scenes: [{ nodes: [0, 1] }], nodes, meshes: [{ name: id, primitives: prims }], skins: [{ joints: list.map((_, i) => i + 1), inverseBindMatrices: ibm, skeleton: 1 }], materials: mats, ...(images.length ? { images, textures: texs, samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }] } : {}), accessors: accs, bufferViews: views, buffers: [{ byteLength: off }] };
  let js = new TextEncoder().encode(JSON.stringify(J)); const jp = (4 - js.length % 4) % 4, tot = 12 + 8 + js.length + jp + 8 + off, out = new Uint8Array(tot), dv = new DataView(out.buffer); dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, tot, true); dv.setUint32(12, js.length + jp, true); dv.setUint32(16, 0x4e4f534a, true); out.fill(32, 20 + js.length, 20 + js.length + jp); out.set(js, 20); let p = 20 + js.length + jp; dv.setUint32(p, off, true); dv.setUint32(p + 4, 0x004e4942, true); p += 8; for (const c of chunks) { out.set(c, p); p += c.length; } return out.buffer;
}
