/* ============================================================
   KIT / LIGHT — what every surface in the game shares:
   haze that follows distance, height and the sun; one shadow picture of
   the whole arena, taken once; lantern light painted into a small map.
   ============================================================ */
const KIT = {};
/* uniforms shared by reference: change a value here and every material follows */
const SH = {
  mA: { value: null }, mN: { value: null }, nzT: NZ, t: { value: 0 },
  glT: { value: null }, glB: { value: new THREE.Vector4(-60, -60, 1 / 120, 1 / 120) }, // painted lamp light (rgb) and contact shade (a), and the box it covers
  farT: { value: null }, farM: { value: new THREE.Matrix4() }, farS: { value: 0 },      // the arena's still shadow
  sunD: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color(1, 1, 1) }, ambK: { value: .7 },
  cov: { value: new THREE.Vector4(0, 0, .5, 0) }, covC: { value: new THREE.Color(1, 1, 1) }, // what settles on upward faces: layer, amount, softness
  gri: { value: new THREE.Vector4(.1, .08, .06, .5) },                                  // grime rising from the ground: colour, amount
  push: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, wind: { value: new THREE.Vector4(.8, .6, 1, 0) },
};
/* haze, one 4x4 block: [colour, density] [sun glow colour, tightness] [sun direction, height falloff] [start, most, floor, 0] */
const HZ = new Float32Array(16);
const HAZE_GLSL = `vec4 hazeV(vec3 w){vec3 v=w-cameraPosition;float d=length(v);vec3 r=v/max(d,1e-3);float k=hzM[2].w,a=min(3.,-(cameraPosition.y-hzM[3].z)*k),b=min(3.,-(w.y-hzM[3].z)*k);float m=abs(a-b)<.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.-exp(-hzM[0].w*max(0.,d-hzM[3].x)*m))*hzM[3].y;float s=pow(max(dot(r,hzM[2].xyz),0.),hzM[1].w);return vec4(hzM[0].rgb+hzM[1].rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}`; // worked out at the corners of each triangle: rgb = haze colour, a = how much
/* the sky's soft light as six colours (+x +y +z, -x -y -z), measured once per arena: replaces the costly filtered map on everything that is not shiny */
const AMBP = new Float32Array(9), AMBN = new Float32Array(9);
const AMB_GLSL = 'uniform mat3 ambP,ambN;vec3 ambCube(vec3 n){vec3 q=n*n;return q.x*(n.x>0.?ambP[0]:ambN[0])+q.y*(n.y>0.?ambP[1]:ambN[1])+q.z*(n.z>0.?ambP[2]:ambN[2]);}\n';
const LITE = typeof location !== 'undefined' && (new URLSearchParams(location.search).has('low') || matchMedia('(pointer:coarse)').matches); // the same test as LOW in main.js, which does not exist yet when this runs
{ const S = THREE.ShaderChunk, L = THREE.ShaderLib;
  for (const k in L) if (L[k].uniforms && L[k].uniforms.fogColor) L[k].uniforms.hzM = { value: HZ }; for (const k of ['standard', 'physical']) { L[k].uniforms.ambP = { value: AMBP }; L[k].uniforms.ambN = { value: AMBN }; }
  S.fog_pars_vertex = `#ifdef USE_FOG\n varying vec3 vHz;varying vec4 vHc;uniform mat4 hzM;\n ${HAZE_GLSL}\n#endif`; S.fog_vertex = '#ifdef USE_FOG\n vHz=cameraPosition+mvPosition.xyz*mat3(viewMatrix);vHc=hazeV(vHz);\n#endif';
  S.fog_pars_fragment = '#ifdef USE_FOG\n varying vec3 vHz;varying vec4 vHc;\n#endif'; S.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,vHc.rgb,vHc.a);\n#endif';
  // only the sun makes highlights, and only on what is smooth enough to show them; other lights just brighten, and cost nothing while they are out
  const cut = (k, a, b) => { if (S[k].includes(b)) return; if (!S[k].includes(a)) throw new Error('shader text changed: ' + k); S[k] = S[k].replace(a, b); }, RD = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', soft = 'reflectedLight.directDiffuse+=saturate(dot(geometryNormal,directLight.direction))*directLight.color*BRDF_Lambert(material.diffuseColor);';
  if (!S.lights_fragment_begin.includes('pointLight.color.r+')) { const p = S.lights_fragment_begin, a = p.indexOf('getPointLightInfo( pointLight'), b = p.indexOf(RD, a), c = p.indexOf('getDirectionalLightInfo( directionalLight'), d = p.indexOf(RD, c); if (a < 0 || b < 0 || c < 0 || d < 0) throw new Error('shader text changed: lights'); S.lights_fragment_begin = p.slice(0, a) + 'if(pointLight.color.r+pointLight.color.g+pointLight.color.b>0.){' + p.slice(a, b) + soft + '}' + p.slice(b + RD.length, d) + '#if UNROLLED_LOOP_INDEX == 0\n' + RD + '\n#else\n' + soft + '\n#endif\n' + p.slice(d + RD.length); }
  cut('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `if(material.roughness<${LITE ? '.74' : '.88'}&&dotNL>0.)reflectedLight.directSpecular+=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material);`);
  cut('envmap_physical_pars_fragment', '#ifdef USE_ENVMAP', '#ifdef USE_ENVMAP\n' + AMB_GLSL); cut('lights_fragment_maps', 'iblIrradiance += getIBLIrradiance( geometryNormal );', 'iblIrradiance+=ambCube(inverseTransformDirection(geometryNormal,viewMatrix))*envMapIntensity;');
  cut('lights_fragment_maps', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', `{float ek=smoothstep(${LITE ? '.34,.46' : '.46,.6'},material.roughness);if(ek<1.)radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*(1.-ek);if(ek>0.)radiance+=ambCube(inverseTransformDirection(normalize(mix(reflect(-geometryViewDir,geometryNormal),geometryNormal,material.roughness*material.roughness)),viewMatrix))*envMapIntensity*RECIPROCAL_PI*ek;}`);
  // no single sample may outshine the sun: thin metal and grazing edges used to give lone, endlessly bright pixels that bloomed into white blobs
  S.opaque_fragment = '{float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));outgoingLight=mx<1e4?outgoingLight*(mx>5.?(5.+7.*(1.-exp(-(mx-5.)*.12)))/mx:1.):diffuseColor.rgb*.4;}\n' + S.opaque_fragment;
  // and shine spreads where the surface turns quickly inside one pixel
  S.lights_physical_fragment = S.lights_physical_fragment.replace('material.roughness = min( material.roughness, 1.0 );', '{vec3 wx=dFdx(normal),wy=dFdy(normal);float wv=min(.32,(dot(wx,wx)+dot(wy,wy))*.55);material.roughness=min(sqrt(material.roughness*material.roughness+wv),1.);}');
  // heroes' own shadow: four reads, and five more only along its soft edge
  const p = S.shadowmap_pars_fragment, i = p.indexOf('vec2 texelSize', p.indexOf('SHADOWMAP_TYPE_PCF_SOFT')), j = p.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
  S.shadowmap_pars_fragment = p.slice(0, i) + `vec2 q=shadowCoord.xy*shadowMapSize-.5,b=floor(q+.5),f=q-b;vec2 o=1./shadowMapSize,c=(b+.5)*o;float z=shadowCoord.z,s0=texture2DCompare(shadowMap,c-o,z),s1=texture2DCompare(shadowMap,c+vec2(o.x,-o.y),z),s2=texture2DCompare(shadowMap,c+vec2(-o.x,o.y),z),s3=texture2DCompare(shadowMap,c+o,z),sm=s0+s1+s2+s3;
      if(sm<.5||sm>3.5)shadow=sm*.25;else{vec3 X=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),Y=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));shadow=Y.x*(X.x*s0+X.y*texture2DCompare(shadowMap,c+vec2(0.,-o.y),z)+X.z*s1)+Y.y*(X.x*texture2DCompare(shadowMap,c+vec2(-o.x,0.),z)+X.y*texture2DCompare(shadowMap,c,z)+X.z*texture2DCompare(shadowMap,c+vec2(o.x,0.),z))+Y.z*(X.x*s2+X.y*texture2DCompare(shadowMap,c+vec2(0.,o.y),z)+X.z*s3);}\n\t\t` + p.slice(j);
}
/* soft reads of the arena's still shadow: the texture unit compares and blends four depths at a time */
const FAR_GLSL = `uniform highp sampler2DShadow farT;uniform mat4 farM;uniform float farS;
float farShadow(vec3 w){if(farS<=0.)return 1.;vec3 c=(farM*vec4(w,1.)).xyz;if(c.x<=.002||c.x>=.998||c.y<=.002||c.y>=.998||c.z>=1.)return 1.;vec2 q=c.xy*farS,b=floor(q+.5),s=q+.5-b;b-=.5;float o=1./farS;vec2 X=vec2(3.-2.*s.x,1.+2.*s.x),Y=vec2(3.-2.*s.y,1.+2.*s.y),u=vec2((2.-s.x)/X.x-1.,s.x/X.y+1.),v=vec2((2.-s.y)/Y.x-1.,s.y/Y.y+1.);return (Y.x*(X.x*texture(farT,vec3((b+vec2(u.x,v.x))*o,c.z))+X.y*texture(farT,vec3((b+vec2(u.y,v.x))*o,c.z)))+Y.y*(X.x*texture(farT,vec3((b+vec2(u.x,v.y))*o,c.z))+X.y*texture(farT,vec3((b+vec2(u.y,v.y))*o,c.z))))/16.;}`;
/* lamp light and the still shadow, added to any standard material: call it first in onBeforeCompile */
const WP = '((-vViewPosition)*mat3(viewMatrix)+cameraPosition)';
const WPD = (n) => `\n#ifdef USE_FOG\nvec3 ${n}=vHz;\n#else\nvec3 ${n}=${WP};\n#endif\n`; // world position, already worked out for the haze
function LIT(s) {
  if (!s.fragmentShader.includes('#include <lights_fragment_begin>')) return s; const lam = s.fragmentShader.includes('#define LAMBERT'); if (lam) { s.uniforms.ambP = { value: AMBP }; s.uniforms.ambN = { value: AMBN }; s.uniforms.ambK = SH.ambK; } for (const k of ['glT', 'glB', 'farT', 'farM', 'farS']) s.uniforms[k] = SH[k];
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D glT;uniform vec4 glB;\n${FAR_GLSL}\n${lam ? AMB_GLSL + 'uniform float ambK;' : ''}`)
    .replace('#include <lights_fragment_begin>', () => `${WPD('liP_')}vec4 liG_=texture2D(glT,(liP_.xz-glB.xy)*glB.zw);
#ifdef FLAT_SHADED
float liF_=farShadow(liP_);
#else
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(gl_FrontFacing?.07:-.07));
#endif
` + THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n directLight.color*=liF_;\n#endif'))
    .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n irradiance+=liG_.rgb*liG_.rgb*(22./(1.+max(liP_.y-1.,0.)*(.5+.12*liP_.y)));${lam ? 'irradiance+=ambCube(inverseTransformDirection(geometryNormal,viewMatrix))*ambK;' : ''}`);
  return s;
}
THREE.Material.prototype.onBeforeCompile = function (s) { if (this.isMeshStandardMaterial || this.isMeshLambertMaterial) LIT(s); };

/* distance to the edge of the floor, negative on it. Solids do not count: ask walkDist (sim.js) where a hero can really stand */
const walkD = (x, z) => { const A = ARENAS[MAP.id]; return A.dist ? A.dist(x, z) : edgeDist(x, z); };

Object.assign(World.prototype, {
  light(o) {
    const K = this.K, L = K.light || {}, at = V3(...K.at); this.sun = new THREE.DirectionalLight(K.sun[0], K.sun[1]); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = -24; c.right = 24; c.top = 24; c.bottom = -24; c.near = 1; c.far = 110;
    this.sun.shadow.mapSize.setScalar(o.low ? 1024 : 2048); this.sun.shadow.normalBias = .035; this.sun.shadow.bias = -.0004; this.G.add(this.sun, this.sun.target); this.sunV = at.normalize(); SH.sunD.value.copy(this.sunV);
    this.fill = new THREE.DirectionalLight(L.fill || '#fff0dc', .35); this.fill.position.set(-3, 5, 12); this.G.add(this.fill); this.fillK = L.fillK ?? 1; this.hemi = new THREE.HemisphereLight(K.hemi[0], K.hemi[1], K.hemi[2]); this.G.add(this.hemi);
    this.hazeSet();
  },
  /* haze: look.haze = { color, sun, density, start, max, floor, fall, tight }; without it, look.fog = [colour, near, far] as before */
  hazeSet() {
    const K = this.K, h = K.haze || {}, near = this.scene.fog.near, far = this.scene.fog.far, c = _c.set(this.scene.fog.color), k = h.density ? h.density * (K.fog[2] / far) : 2.2 / (far - near) * 1.15, sd = this.skyD;
    HZ.set([c.r, c.g, c.b, k], 0); _c.set(h.sun || K.sunC); const a = h.sunK ?? .35; HZ.set([_c.r * a, _c.g * a, _c.b * a, h.tight ?? 6], 4); HZ.set([sd.x, sd.y, sd.z, h.fall ?? .012], 8); HZ.set([(h.start ?? near * .55) * Math.min(1, far / K.fog[2]), h.max ?? .96, h.floor ?? 0, 0], 12);
  },
  /* keep the moving-shadow box on what the camera looks at */
  focus(x, z) {
    const s = this.sun, q = (v) => Math.round(v / .5) * .5, d = tv3K.set(0, 0, -1); if (typeof cam !== 'undefined') cam.getWorldDirection(d); d.y = 0; d.normalize(); const X = q(x + d.x * 8), Z = q(z + d.z * 8);
    s.target.position.set(X, 0, Z); s.position.set(X + this.sunV.x * 45, this.sunV.y * 45, Z + this.sunV.z * 45); this.skyMesh.position.set(x * .8, 0, z * .8);
    if (!(typeof intro !== 'undefined' && intro) && typeof state !== 'undefined' && state !== 'menu') this.fill.position.set(-d.x * 10 + d.z * 4, 5, -d.z * 10 - d.x * 4); // a little light from behind the camera, so backs are never black
  },
  /* one shadow picture of everything that stands still. Runs once per arena; set this.stale = true if scenery changes */
  bake(r) {
    this.stale = false; const L = [], sz = this.low ? 2048 : 4096, B = this.B, box = [B.x0 - 14, B.x1 + 14, B.z0 - 14, B.z1 + 14];
    this.G.traverse(o => { if (o.isMesh && (o.userData.cs || o.castShadow && !o.userData.dyn)) { o.userData.cs = 1; o.castShadow = false; L.push(o); } });
    const c = this.farCam ||= new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400), d = this.sunV; c.position.set((B.x0 + B.x1) / 2 + d.x * 160, d.y * 160, (B.z0 + B.z1) / 2 + d.z * 160); c.lookAt((B.x0 + B.x1) / 2, 0, (B.z0 + B.z1) / 2); c.updateMatrixWorld(true);
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const x of [box[0], box[1]]) for (const z of [box[2], box[3]]) for (const y of [-3, 16]) { const p = tv3K.set(x, y, z).applyMatrix4(c.matrixWorldInverse); [p.x, p.y, p.z].forEach((v, i) => { a[i] = Math.min(a[i], v); b[i] = Math.max(b[i], v); }); }
    c.left = a[0]; c.right = b[0]; c.bottom = a[1]; c.top = b[1]; c.near = Math.max(.5, -b[2] - 30); c.far = -a[2] + 5; c.updateProjectionMatrix();
    const R = (() => { const q = new THREE.WebGLRenderTarget(sz, sz, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), D = q.depthTexture = new THREE.DepthTexture(sz, sz, THREE.UnsignedShortType); D.minFilter = D.magFilter = THREE.LinearFilter; D.compareFunction = THREE.LessEqualCompare; return q; })();
    const plain = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 3 }), mats = [plain], solid = plain.defines = { WI_SOLID: '' } /* the lens window of view.js reads depth as the main camera's: here it would cut nearly every shadow away */, keep = L.map(o => { const m = o.material; o.layers.enable(9); if ([].concat(m)[0].alphaTest > 0 && m.map) { const q = plain.clone(); q.defines = solid; q.map = m.map; q.alphaTest = m.alphaTest; mats.push(q); o.material = q; } else o.material = plain; return m; });
    c.layers.set(9); const au = r.shadowMap.autoUpdate, nu = r.shadowMap.needsUpdate, was = r.getRenderTarget(); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; r.setRenderTarget(R); r.clear(); r.render(this.scene, c); r.setRenderTarget(was); r.shadowMap.autoUpdate = au; r.shadowMap.needsUpdate = nu; const D = R.depthTexture; R.depthTexture = null; R.dispose(); this.farD?.dispose(); this.farD = D; // keep the depths, free the unused colours
    L.forEach((o, i) => { o.material = keep[i]; o.layers.disable(9); }); mats.forEach(m => m.dispose());
    SH.farT.value = D; SH.farS.value = sz; SH.farM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  },
  /* lamp light and contact shade: painted while the arena is built, sent to the GPU once */
  lightMap() {
    const B = this.B, n = this.low ? 128 : 256; this.LM = { n, d: new Float32Array(n * n * 4).fill(0), w: B.x1 - B.x0 + 40, h: B.z1 - B.z0 + 40, x: B.x0 - 20, z: B.z0 - 20 }; for (let i = 3; i < n * n * 4; i += 4) this.LM.d[i] = 1; SH.glB.value.set(this.LM.x, this.LM.z, 1 / this.LM.w, 1 / this.LM.h);
  },
  /* coloured light around a lamp on ground, walls and heroes. Costs nothing per frame */
  glow(x, z, col, r = 5, k = 1) { const M = this.LM, n = M.n, c = new THREE.Color(col), cx = (x - M.x) / M.w * n, cz = (z - M.z) / M.h * n, rx = r * 1.6 / M.w * n, rz = r * 1.6 / M.h * n; for (let j = Math.max(0, cz - rz | 0); j <= Math.min(n - 1, cz + rz); j++) for (let i = Math.max(0, cx - rx | 0); i <= Math.min(n - 1, cx + rx); i++) { const d = Math.hypot((i + .5 - cx) / rx, (j + .5 - cz) / rz); if (d >= 1) continue; const f = Math.pow(1 - d * d, 2) / (1 + d * d * 6) * k, q = (i + j * n) * 4; M.d[q] += c.r * f; M.d[q + 1] += c.g * f; M.d[q + 2] += c.b * f; } this.lmDirty = 1; },
  /* soft dark patch where something meets the ground */
  shade(x, z, r = 1, k = .6) { const M = this.LM, n = M.n, cx = (x - M.x) / M.w * n, cz = (z - M.z) / M.h * n, rx = Math.max(1, r * 1.5 / M.w * n), rz = Math.max(1, r * 1.5 / M.h * n); for (let j = Math.max(0, Math.floor(cz - rz)); j <= Math.min(n - 1, cz + rz); j++) for (let i = Math.max(0, Math.floor(cx - rx)); i <= Math.min(n - 1, cx + rx); i++) { const d = Math.hypot((i + .5 - cx) / rx, (j + .5 - cz) / rz); if (d >= 1) continue; M.d[(i + j * n) * 4 + 3] *= 1 - k * (1 - d * d) * (1 - d * .4); } this.lmDirty = 1; },
  lightSend() { const M = this.LM, o = M.u8 ||= new Uint8Array(M.d.length); for (let i = 0; i < o.length; i++) o[i] = i % 4 === 3 ? M.d[i] * 255 : Math.min(255, Math.sqrt(M.d[i] / 6) * 255); if (!M.tex) { M.tex = new THREE.DataTexture(o, M.n, M.n); M.tex.magFilter = M.tex.minFilter = THREE.LinearFilter; } M.tex.needsUpdate = true; SH.glT.value = M.tex; this.lmDirty = 0; },
});
const tv3K = new THREE.Vector3();
{ const D = SH.farT0 = SH.farT.value = new THREE.DepthTexture(1, 1, THREE.UnsignedShortType); D.compareFunction = THREE.LessEqualCompare; D.needsUpdate = true; const t = SH.glT.value = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; }
