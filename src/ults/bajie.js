/* ============================================================
   HEAVEN DROPS A PIG. Zhu Bajie was a marshal of heaven until he was thrown out. Now he does it again on purpose.
     mark, 0 s     he leaps out of sight; the clouds open on golden roofs; a shadow spreads on the ground
     0.3 to 0.9    he comes back down the size of a hill, belly first, burning like a falling star
     belly, 0.9 s  the ground dents like a mattress, a wave of earth and paving rolls out, everybody bounces, his belly ripples
     after         he shrinks back to himself; a crater in the exact shape of a pig steams, and his belongings follow him down
   sim.js decides when and where: `mark` (t = .9) and `belly`. Everything here is only a picture.
   The crater is real geometry in the arena's own ground material. It is drawn first; a lid that only writes depth then keeps
   the flat floor from covering it. Whoever stands near is drawn before the lid too, and set down to the crater's floor.
   ============================================================ */
/* F = FX, e = the event from sim.js, rig = the caster, x z = origin, d = heading, S K = sin and cos of d,
   c(hex, brightness) = colour, at(ahead, sideways) = a spot in front of the caster */
ULTS.bajie = (F, e, rig, { x, z, d, S, K, c, at }) => ({
  belly() { const s = PIG.live.find(q => q.rig === rig && q.hit < 0 && F.L.includes(q.it)) || F.pigShow(e, rig, true); if (s) s.land(x, z); },
});
{ // the wind-up is announced by the shared `mark`: his alone lasts .9 s and is aimed at foes
  const play = FX.prototype.play, update = FX.prototype.update; FX.prototype.play = function (e, rig) { play.call(this, e, rig); if (e.n === 'mark' && e.foe && e.t === .9 && rig && rig.id === 'bajie') this.pigShow(e, rig, false); };
  FX.prototype.update = function (dt, cam, h) { update.call(this, dt, cam, h); if (!PIG.ready && sim && SCULPT_CACHE.bajie && (PIG.idle += dt) > .3 && sim.units.some(u => u.hid === 'bajie')) { PIG.idle = 0; PIG.warm(); } }; // if a match begins before the title screen got round to it: one part at a time, during the opening flight
}

/* what falls after him: half a cloud (the other half is the same one, turned) and a peach. The bun is the one he eats from */
PIECES.pigCloud = () => { const b = 'hips', W = M((x, y, z, nx, ny) => nx < -.82 && x < .05 ? [1, .78, .4, .9] : [...mix(H('#b9c4e4'), H('#fffaf0'), smooth(ny * .5 + .62)), .1], .75); return { rig: { hip: 0 }, layers: [sdf([E(b, [.1, .04, 0], [.24, .2, .22]), E(b, [.02, .17, .02], [.17, .16, .17]), E(b, [.34, 0, .04], [.17, .14, .17]), E(b, [.26, .15, -.03], [.13, .12, .13]), E(b, [.5, -.04, .02], [.1, .085, .1]), E(b, [.2, -.06, .17], [.15, .1, .1]), E(b, [.18, -.05, -.17], [.16, .1, .1]), T(b, [.36, .03, .2], .062, .026, { rot: [1.57, 0, 0] })], W, { k: .045, cell: .032, cut: [[-1, .12, .1, 0]] })] }; };
PIECES.pigPeach = () => ({ rig: { hip: 0 }, layers: [sdf([E('hips', [-.08, 0, 0], [.25, .28, .27]), E('hips', [.08, 0, 0], [.25, .28, .27]), C('hips', [0, .12, 0], [.02, .33, 0], .12, .02)], M((x, y, z) => [...mix(H('#ffc27e'), H('#ff4f7c'), smooth(y * 2.2 + .5 + noise3(x * 5, y * 5, z * 5) * .5)), .12], .55), { k: .05, cell: .03 }), ...[-1, 1].map(k => grid('hips', 6, 10, (u, v) => { const w = .1 * Math.sin(v * Math.PI); return [k * (.04 + v * .36), -.24 + .1 * Math.sin(v * 3) + Math.abs(u - .5) * .06, (u - .5) * 2 * w]; }, M('#4f9e34', .6, 0, .1)))] });
PIECES.pigWarm = () => { setTimeout(() => { while (state !== 'play' && state !== 'busy' && SCULPT_CACHE.bajie && !PIG.ready) PIG.warm(); }, 400); return PIECES.bun(); }; // the title screen makes every piece in its spare time, after all heroes have loaded

const PIG_NN = `float hh3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh3(i),hh3(i+vec3(1,0,0)),f.x),mix(hh3(i+vec3(0,1,0)),hh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh3(i+vec3(0,0,1)),hh3(i+vec3(1,0,1)),f.x),mix(hh3(i+vec3(0,1,1)),hh3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* like eMat in fx.js, everything see-through fades at the lens and thins out in front of the hero */
const PIG_WIN = `uniform vec4 wiF;float win(float z){float a=smoothstep(.6,3.4,z);if(wiF.w>0.&&z<wiF.w)a*=1.-.62*(1.-smoothstep(.55,1.25,length((gl_FragCoord.xy-wiF.xy)/wiF.z)));return a;}`;
const PIG_V = `varying vec2 vUv;varying vec3 vN,vV,vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(viewMatrix)*(mat3(modelMatrix)*normal));vec4 m=viewMatrix*w;vV=-m.xyz;gl_Position=projectionMatrix*m;}`;
const PIG_H = `varying vec2 vUv;varying vec3 vN,vV,vW;uniform float uT,p,a;uniform vec3 c1,c2;${NOISE_GLSL}${PIG_WIN}\n`;
const PIG_BLEND = () => ({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });

const PIG = {
  T: .9, idle: 0, DEPTH: .95, live: [], pool: [], free: {}, q: Q4(), v: V3(), m4: new THREE.Matrix4(),
  /* poses, in the terms of anim.js. splat = flat on his belly, everything flung out: also the shape of the crater */
  POSE: {
    fall: { hp: [0, 0, 0], sp: [-.2, 0, 0], ch: [-.2, 0, 0], hd: [-.25, 0, 0], R: [-.72, .34, .2], L: [.72, .34, .2], W: [0, 0, 0], g: 0, lR: [-.45, -.62], kR: .75, fR: .5, lL: [-.25, .62], kL: .6, fL: .5, y: 0, pz: 0, ws: 1 },
    splat: { hp: [0, 0, 0], sp: [-.08, 0, 0], ch: [-.06, 0, 0], hd: [-.42, 0, 0], R: [-.8, .26, .1], L: [.8, .26, .1], W: [0, 0, 0], g: 0, lR: [-.08, -.66], kR: .22, fR: .9, lL: [-.08, .66], kL: .22, fL: .9, y: 0, pz: 0, ws: 1 },
  },
  FAT: .19, swell(v) { const x = v.x, z = v.z - .04, l = Math.hypot(x, z), y = (v.y - .98) / .31, k = PIG.FAT * Math.exp(-y * y) * smooth((l - .02) / .18) * smooth((.56 - Math.abs(x)) / .18) / Math.max(l, .001); v.x += x * k; v.z += z * k; return v; }, // the belly blows up as he grows: the same in the shader and in the print
  UP: 1.0, // height of the middle of his belly in the model: everything turns about it
  /* the turn that points the belly along b and the head along h */
  quat(o, b, h) { const X = V3(), Z = b.clone().normalize(), Y = h.clone().addScaledVector(Z, -h.dot(Z)).normalize(); X.crossVectors(Y, Z); return o.setFromRotationMatrix(PIG.m4.makeBasis(X, Y, Z)); },

  /* a second Bajie to be the hill, with fire on whatever faces the wind and ripples in his belly */
  rig() {
    const old = PIG.pool.pop(); if (old) return old; const r = new Rig('bajie', heroMaterial({ rim: '#ffb070', rimS: .9 })); r.H = { uRip: { value: new THREE.Vector4(0, 0, 24, PIG.FAT) }, uHot: { value: new THREE.Vector4() }, uVel: { value: V3(0, -1, 0) }, wiF: { value: new Float32Array(4) } };
    r.mesh.traverse(q => {
      const m = q.material; if (!m || !m.isMeshStandardMaterial) return; const f = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s) => {
        f.call(m, s); Object.assign(s.uniforms, r.H); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uRip;')
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 pq=position-vec3(0.,1.,.10);float pd=length(pq*vec3(1.,1.,.7)),pe=smoothstep(.98,.18,pd),ph=pd*uRip.z-uRip.y;{vec3 t=normalize(pq+vec3(1e-4));objectNormal=normalize(objectNormal-(t-objectNormal*dot(t,objectNormal))*cos(ph)*uRip.x*uRip.z*pe);}')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=normal*(sin(ph)*uRip.x*pe);{vec2 q=vec2(position.x,position.z-.04);float l=length(q),y=(position.y-.98)/.31;transformed.xz+=q/max(l,.001)*uRip.w*exp(-y*y)*smoothstep(.02,.2,l)*smoothstep(.56,.38,abs(position.x));}');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec4 uHot;uniform vec3 uVel;${PIG_NN}`).replace('#include <opaque_fragment>', `if(uHot.x>0.){float fn=dot(normal,(viewMatrix*vec4(uVel,0.)).xyz),hf=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.5),hn=nn3(vBind*vec3(9.,5.,9.)+vec3(0.,-uHot.y*7.,0.))*.65+nn3(vBind*vec3(24.,13.,24.)+vec3(0.,-uHot.y*15.,0.))*.35;
          float he=uHot.x*(smoothstep(-.2,.95,fn)*(.05+hf*1.55)+hf*.40)*smoothstep(.15,.75,hn+hf*.25);outgoingLight=mix(outgoingLight,outgoingLight*vec3(.62,.36,.26),clamp(he*1.1,0.,1.))+mix(vec3(1.5,.16,.015),vec3(2.6,1.35,.42),smoothstep(.35,1.05,he))*he*1.35;}\n#include <opaque_fragment>`);
      }; m.customProgramCacheKey = () => key + 'pig';
    });
    r.body = new THREE.Group(); r.turn = new THREE.Group(); r.body.add(r.turn); r.turn.add(r.root); for (const [n, a, b] of [['head', 1.5, 1.5], ['earR0', 1.4, 1.4], ['earL0', 1.4, 1.4], ['legUR', 1.3, .86], ['legUL', 1.3, .86], ['armUR', 1.2, .92], ['armUL', 1.2, .92], ['handR', 1.25, 1.25], ['handL', 1.25, 1.25]]) if (r.B[n]) r.B[n].scale.set(a, b, a); return r;
  },
  /* take the pose at once; the rake stays in heaven */
  pose(r, P, dt) { r.cur.set(P); r.ry = 0; r.flip = 0; r.apply(dt); r.B.weapon.scale.setScalar(1e-4); },
  /* throw an ear outwards */
  fling(d, head, k) { head.getWorldQuaternion(PIG.q); PIG.v.set(d.b.name[3] === 'R' ? -.8 : .8, .62 - d.i * .1, -.1).applyQuaternion(PIG.q); d.vel.addScaledVector(PIG.v, k * d.len); },

  /* the print: his own body, laid on its belly and pressed into a grid. d = depth 0 to 1, w = the outline blurred. Grid x = his left, z = his head. Made once */
  N: 128, HALF: 1.22,
  print() {
    if (PIG.pr) return PIG.pr; const n = PIG.N, h = PIG.HALF, r = PIG.rig(), P = packPose(PIG.POSE.splat, r.idle), lo = new Float32Array(n * n).fill(9), v = V3();
    r.body.position.set(0, 0, 0); r.body.scale.setScalar(1); r.turn.quaternion.setFromAxisAngle(V3(1, 0, 0), Math.PI / 2); r.root.scale.setScalar(1); r.root.position.set(0, -PIG.UP, 0); r.body.updateMatrixWorld(true); for (const d of r.dyn) d.init = false; for (let i = 0; i < 24; i++) { for (const d of r.dyn) if (d.init && d.b.name[0] === 'e') PIG.fling(d, r.B.head, 36); PIG.pose(r, P, .03); }
    r.body.updateMatrixWorld(true); const p = r.S.geo.attributes.position, I = r.S.geo.index, Q = new Float32Array(p.count * 3), W = r.mesh.matrixWorld; r.mesh.skeleton.update(); for (let i = 0; i < p.count; i++) { PIG.swell(v.fromBufferAttribute(p, i)); r.mesh.applyBoneTransform(i, v); v.applyMatrix4(W).toArray(Q, i * 3); }
    const c = (a) => (a / h * .5 + .5) * n - .5; for (let t = 0; t < I.count; t += 3) { const a = I.getX(t) * 3, b = I.getX(t + 1) * 3, d = I.getX(t + 2) * 3, X = [Q[a], Q[b], Q[d]].map(c), Z = [Q[a + 2], Q[b + 2], Q[d + 2]].map(c), y = Math.min(Q[a + 1], Q[b + 1], Q[d + 1]); if (y > .16) continue; const x0 = Math.max(0, Math.round(Math.min(...X))), x1 = Math.min(n - 1, Math.round(Math.max(...X))), z0 = Math.max(0, Math.round(Math.min(...Z))), z1 = Math.min(n - 1, Math.round(Math.max(...Z))); if (x1 - x0 > 12 || z1 - z0 > 12) continue; for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) if (y < lo[i + j * n]) lo[i + j * n] = y; }
    let low = 0; for (let i = 0; i < n * n; i++) if (lo[i] < 9) low = Math.min(low, lo[i]); const D = new Float32Array(n * n); for (let i = 0; i < n * n; i++) if (lo[i] < 9) D[i] = .5 + .5 * Math.pow(clamp((.1 - lo[i]) / (.1 - low), 0, 1), .75);
    // what cloth and boots would hide: trotters, the snout, a curl of tail, ears flung wide
    const dot = (x, z, R, k, set) => { const X = c(x), Z = c(z), q = R / h * .5 * n; for (let j = Math.floor(Z - q); j <= Z + q; j++) for (let i = Math.floor(X - q); i <= X + q; i++) if (i >= 0 && j >= 0 && i < n && j < n && Math.hypot(i - X, j - Z) <= q) D[i + j * n] = set ? k : Math.max(D[i + j * n], k); }, w1 = V3(), w2 = V3();
    for (const [a, b, l, g] of [['armLR', 'handR', .15, .062], ['armLL', 'handL', .15, .062], ['legLR', 'footR', .1, .078], ['legLL', 'footL', .1, .078]]) { r.B[a].getWorldPosition(w1); r.B[b].getWorldPosition(w2); let X = w2.x - w1.x, Z = w2.z - w1.z; const m = Math.hypot(X, Z) || 1; X /= m; Z /= m; for (const s of [-1, 1]) for (let k = 0; k < 6; k++) dot(w2.x + X * (l * k / 5) - Z * s * (g * .72 + .012 * k), w2.z + Z * (l * k / 5) + X * s * (g * .72 + .012 * k), g * (1 - k * .07), .74); }
    r.B.head.getWorldPosition(w1); { const Z = w1.z + .13; dot(w1.x, Z, .155, .42, 1); dot(w1.x, Z, .118, 1, 1); for (const s of [-1, 1]) dot(w1.x + s * .042, Z + .004, .027, .45, 1); }
    for (let k = 0; k < 90; k++) { const s = k / 89, a = 2.6 - s * 9.4, R = .035 + .085 * s; dot(.03 + Math.sin(a) * R, -.74 + Math.cos(a) * R, .027, .62); }
    for (const s of [-1, 1]) for (let k = 0; k < 26; k++) { const q = k / 25; dot(w1.x + s * (.13 + .40 * q + .05 * q * q), w1.z + .20 + .12 * Math.sin(q * 2.6) - .30 * q * q * q, .012 + .098 * Math.pow(Math.sin(Math.min(1, .25 + q * .82) * Math.PI), .8), .60 + .1 * (1 - q)); }
    const blur = (A, R, m) => { let B = A; for (let q = 0; q < m; q++) for (const st of [1, n]) { const o2 = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = i + j * n, l = st === 1 ? i : j; let s = 0, w = 0; for (let k = -R; k <= R; k++) if (l + k >= 0 && l + k < n) { s += B[o + k * st]; w++; } o2[o] = s / w; } B = o2; } return B; };
    const d = blur(D, 1, 1), M0 = D.map(q => q > 0 ? 1 : 0), w = blur(M0, 5, 2), far = blur(M0, 11, 2), T8 = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { T8[i * 4] = d[i] * 255; T8[i * 4 + 1] = w[i] * 255; T8[i * 4 + 2] = far[i] * 255; T8[i * 4 + 3] = 255; }
    const tex = new THREE.DataTexture(T8, n, n); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true; for (const q of r.dyn) q.init = false; PIG.pool.push(r); return PIG.pr = { d, w, tex, low };
  },
  /* read a print at (x, z), in model metres */
  at(A, x, z) { const n = PIG.N, h = PIG.HALF; if (Math.abs(x) > h || Math.abs(z) > h) return 0; const X = clamp((x / h * .5 + .5) * n - .5, 0, n - 1.001), Z = clamp((z / h * .5 + .5) * n - .5, 0, n - 1.001), i = X | 0, j = Z | 0, f = X - i, g = Z - j, o = i + j * n; return (A[o] * (1 - f) + A[o + 1] * f) * (1 - g) + (A[o + n] * (1 - f) + A[o + n + 1] * f) * g; },

  /* ---- materials: kept for the next cast, so their programs are compiled once ---- */
  sm(key, frag, U = {}, o = {}) { const old = (PIG.free[key] ||= []).pop(); if (old) { for (const k in U) old.uniforms[k].value = U[k].value; return old; } const m = new THREE.ShaderMaterial(Object.assign(PIG_BLEND(), { vertexShader: PIG_V, fragmentShader: PIG_H + frag }, o)); m.uniforms = Object.assign({ nzT: NZ, uT: FXT, wiF: { value: WF }, p: { value: 0 }, a: { value: 1 }, c1: { value: V3(1, 1, 1) }, c2: { value: V3(1, 1, 1) } }, U); m.userData.key = key; return m; },
  give(m) { const k = m.userData.key; if (k) (PIG.free[k] ||= []).push(m); else m.dispose(); },
  /* the coat of fire: streaks that run back from the nose of a teardrop, brightest where its wall is seen edge on */
  comet: () => PIG.sm('comet', `void main(){float v=vUv.y,x=vUv.x;float n=fbm(vec2(x*24.+sin(v*5.)*.6,v*2.2-uT*8.)),m=fbm(vec2(x*72.,v*3.2-uT*15.)),s=smoothstep(.37,.60,n*.58+m*.42);float f=1.-abs(dot(normalize(vN),normalize(vV)));float e=pow(f,1.3)*smoothstep(1.,.52,f);float k=smoothstep(v*.86+.22,v*.86+.62,s);float al=k*(.05+1.75*e)*smoothstep(0.,.14,v)*smoothstep(1.,.72,v)*a*win(vV.z);float h=clamp(s*(1.12-v*1.1)+e*.25,0.,1.2);vec3 c=mix(vec3(1.,.055,.006),vec3(1.9,.46,.05),smoothstep(.10,.5,h));c=mix(c,vec3(2.3,1.45,.55),smoothstep(.62,1.05,h));al=clamp(al,0.,.92);if(al<.004)discard;gl_FragColor=vec4(c*al,al*.6);}`, {}, { vertexShader: `uniform sampler2D nzT;uniform float uT;varying vec2 vUv;varying vec3 vN,vV,vW;void main(){vUv=uv;float v=uv.y,k=smoothstep(.05,.5,v),n=texture2D(nzT,vec2(uv.x,v*.3-uT*.8)).r-.47,m=texture2D(nzT,vec2(uv.x*2.+.3,v*.7-uT*1.5)).r-.47;vec3 q=position;q.xz*=1.+(n*1.5+m*.9)*k;q.y+=n*2.6*k*k;vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;vN=normalize(mat3(viewMatrix)*(mat3(modelMatrix)*normal));vec4 g=viewMatrix*w;vV=-g.xyz;gl_Position=projectionMatrix*g;}` }),
  /* light let down through the hole */
  beam: () => PIG.sm('beam', `void main(){float f=abs(dot(normalize(vN),normalize(vV))),n=fbm(vec2(vUv.x*24.,vUv.y*.7-uT*.25)),m=fbm(vec2(vUv.x*56.+3.,uT*.2));float al=pow(f,1.6)*(.25+.9*smoothstep(.3,.7,n*.7+m*.3))*smoothstep(0.,.3,vUv.y)*smoothstep(1.,.86,vUv.y)*a*win(vV.z);gl_FragColor=vec4(mix(c2,c1,vUv.y)*al,al*.25);}`),
  /* his shadow: the print itself, blurred less and less as he nears */
  shadow: (tex) => PIG.sm('shadow', `uniform sampler2D tx;void main(){vec3 t=texture2D(tx,vUv).rgb;float s=mix(smoothstep(.0,.75,t.b),smoothstep(.1,.8,t.g),p);gl_FragColor=vec4(vec3(.012,.008,.02)*s*a,s*a)*win(vV.z);}`, { tx: { value: tex } }),
  /* the blow itself: spikes of light along the ground */
  blow: () => PIG.sm('blow', `void main(){vec2 q=vUv*2.-1.;float r=length(q),g=atan(q.y,q.x)/6.2831853;float n=fbm(vec2(g*64.,2.)),m=fbm(vec2(g*24.+9.,5.));float h=1.-pow(1.-p,3.),len=h*(.42+.62*n),st=smoothstep(.40,.62,m*.6+n*.5)*smoothstep(len,len-.3,r)*smoothstep(h*.55-.1,h*.55+.14,r);float al=clamp(st*(1.-p)*1.5,0.,1.)*win(vV.z);if(al<.004)discard;gl_FragColor=vec4(mix(c2,c1,smoothstep(.75,.25,r))*al,al*.6);}`),
  /* broken earth and embers, on the same mesh as the crater. vQ = depth of the print, its rim, metres from the middle, angle; t = seconds since the blow */
  scorch: () => PIG.sm('scorch', `varying vec4 vQ;uniform float t,f;void main(){float D=vQ.x,rim=vQ.y,r=vQ.z,n=fbm(vW.xz*1.3),m=fbm(vW.xz*5.1);
      float fl=smoothstep(.30,.52,D+(m-.5)*.12),wall=smoothstep(.05,.30,D+(m-.5)*.1)*(1.-fl);vec2 q=normalize(vN.xz+1e-4);float g=(atan(q.x,q.y)/6.2831853+.5)*22.+(fbm(vec2(r*.9,q.x*2.+q.y))-.5)*1.5,id=floor(g),hs=h2(vec2(mod(id,22.),7.)),reach=mix(6.,13.,hs)*smoothstep(0.,.35,t);float cw=abs(fract(g)-.5)/3.5014*r,w=.17*smoothstep(reach,reach*.45,r)*(.55+.9*m),cr=smoothstep(w,w*.35,cw)*step(.18,hs)*smoothstep(3.4,5.,r)*(1.-smoothstep(.02,.2,D))*step(.006,w);
      float hot=exp(-t*1.05),ember=smoothstep(.46,.74,m*.6+n*.5);vec3 soil=mix(vec3(.020,.011,.008),vec3(.085,.046,.026),m*.8+n*.3);float al=max(max(fl*(.93-.16*smoothstep(.5,.75,m)),wall*.95),max(cr*.94,rim*.42*smoothstep(.35,.7,n+m*.4)));
      vec3 glow=vec3(2.6,.62,.07)*hot*(wall*(.30+ember*1.35)*smoothstep(.0,.5,wall)+fl*ember*ember*.5+cr*smoothstep(.5,.1,cw/max(w,.001))*smoothstep(11.,4.,r)*1.2);al*=f;gl_FragColor=vec4(soil*al+glow*f*(.6+.4*sin(uT*9.+m*30.)),al);}`, { t: { value: 0 }, f: { value: 1 } }, { transparent: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, side: THREE.FrontSide, vertexShader: `attribute vec4 aq;varying vec4 vQ;varying vec2 vUv;varying vec3 vN,vV,vW;void main(){vQ=aq;vUv=vec2(0.);vN=position;vec4 mvPosition=vec4(position,1.);vW=(modelMatrix*mvPosition).xyz;mvPosition=modelViewMatrix*mvPosition;vV=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;}` }),
  /* heaven, seen only through the hole: every pixel asks whether its line of sight passes inside the ring. It is drawn at the depth of the ring, so mountains behind it do not cut into it */
  heavenM: () => PIG.sm('heaven', `varying vec4 vC,vT;varying vec3 vG;uniform vec3 hC,hN;uniform float hR;void main(){vec3 E=cameraPosition,D=vW-E;float k=dot(hC-E,hN)/dot(D,hN);vec3 h=E+D*k-hC;float g=atan(h.y,h.x+h.z*.7),r=length(h),e=hR*(.90+.16*fbm(vec2(g*2.5465,uT*.1)));if(k<0.||k>1.02||r>e)discard;
      float far=clamp(length(vW-hC)/44.,0.,1.);vec3 N=normalize(vG),c;if(vT.w>.95){vec2 q=vUv-vec2(.5,.60);float a2=atan(q.y,q.x),d=length(q);c=mix(vec3(1.5,1.02,.44),vec3(.95,.52,.18),smoothstep(.0,.5,d));c+=vec3(.8,.55,.22)*smoothstep(.55,.9,fbm(vec2(a2*7.6394,3.+uT*.05))*.8+fbm(vec2(a2*17.8254,7.))*.4)*smoothstep(.55,.05,d);}
      else{vec3 b=vC.rgb*vC.rgb;float l=max(0.,dot(N,normalize(vec3(-.35,.75,.55)))),up=N.y*.5+.5,st=vT.x>11.5&&vT.x<12.5?.62+.5*smoothstep(.08,.3,abs(fract(vUv.x*4.)-.5)):1.;c=b*st*vec3(1.05,.86,.60)*(vec3(1.5,1.12,.66)*l*1.5+mix(vec3(.85,.42,.16),vec3(.95,.86,.72),up)*.62);vec3 R=reflect(vec3(0.,0.,-1.),N);c+=vec3(1.9,1.25,.5)*pow(max(0.,dot(R,normalize(vec3(-.2,.6,.75)))),14.)*st*vT.z;c=mix(c,vec3(1.2,.74,.29),smoothstep(.30,1.1,far)*.72);}
      c=mix(c,vec3(1.8,1.05,.34),smoothstep(e*.76,e,r)*.7);gl_FragColor=vec4(c,1.);}`, { hC: { value: V3() }, hN: { value: V3() }, hR: { value: 0 } }, { transparent: false, depthWrite: true, blending: THREE.NormalBlending, vertexShader: `attribute vec4 color,mt;uniform vec3 hC,hN;varying vec4 vC,vT;varying vec2 vUv;varying vec3 vN,vV,vW,vG;void main(){vC=color;vT=vec4(floor(mt.x*255.+.5),mt.y*2.,mt.z,mt.w);vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vG=vN=normal;vec4 m=viewMatrix*w;vV=-m.xyz;gl_Position=projectionMatrix*m;float k=clamp(dot(hC-cameraPosition,hN)/dot(vW-cameraPosition,hN),0.,1.);vec4 q=projectionMatrix*vec4(m.xyz*(k+(1.-k)*.04),1.);gl_Position.z=q.z/q.w*gl_Position.w;}` }),

  /* ---- shapes ---- */
  /* golden halls on a floor of cloud, front to +z, the hole at the origin. one = build only the next hall */
  heaven(low, one) {
    if (PIG.hv) return PIG.hv; const wk = PIG.hw ||= { G: new Geo(), n: 0 }, G = wk.G, sph = new THREE.SphereGeometry(1, low ? 8 : 12, low ? 5 : 8), st = { style: 'gold', detail: 0, steps: 0, lift: .9 }, HA = { w: 11, d: 7, h: 3, over: 2.2, roof: 4 }, HB = { w: 8, d: 6, h: 2.6, over: 2, roof: 3.2 };
    const L = [[HA, 2, .6, -7.6, -14, -.12, .62], [HB, 1, -6.4, -8.4, -11, .42, .56], [HB, 1, 7.2, -7.4, -13, -.5, .56], [HB, 2, -5.2, -4.6, -23, .25, .72], [HB, 1, 9.5, -4.4, -23, -.35, .72], [HA, 2, 3.6, -2.6, -34, -.1, 1.02]].slice(0, low ? 3 : 6); while (wk.n < L.length) { const [o, eaves, x, y, z, t, k] = L[wk.n++], g = KIT.hall(Object.assign({ eaves }, st, o)); G.at(x, y, z, t, k, q => q.add(g)); g.dispose(); if (one) return null; }
    G.mat('plaster', '#fff2da'); for (let i = 0; i < (low ? 12 : 26); i++) { const a = hash3(i, 1, 4), b = hash3(i, 2, 4), c = hash3(i, 3, 4), z = -8 - (i % 3) * 8 - b * 3; G.at((a - .5) * (18 - z * .9), -9.4 + (i % 3) * 2.4 + c * 1.1, z, 0, [2.6 + 2 * b, 1 + c * .8, 2.2], g => g.add(sph)); }
    G.mat('paper', '#ffffff', { glow: 8 }).quad([-60, -44, -44], [60, -44, -44], [60, 52, -44], [-60, 52, -44]); sph.dispose(); const g = G.build(), u = g.attributes.uv; for (let k = 0, i = u.count - 4; k < 4; k++) u.setXY(i + k, k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0); PIG.hw = null; return PIG.hv = g;
  },
  teardrop: () => geo('pigdrop', () => { const nu = 44, nv = 22, P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, r = Math.pow(Math.sin(Math.min(1, v * 3.4 + .02) * Math.PI / 2), .62) * lerp(1.16, .5, smooth((v - .22) / .78)), a = u * TAU; P.push(Math.cos(a) * r, -.62 + Math.pow(v, 1.5) * 4.3, Math.sin(a) * r * .92); U.push(u, v); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = i + j * (nu + 1); I.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }),
  square: () => geo('pigsq', () => { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(Math.PI / 2); return g; }), // u runs along +x, v along +z, as in the print
  shaft: () => geo('pigbeam', () => { const g = new THREE.CylinderGeometry(.72, 1, 1, 40, 1, true); g.translate(0, .5, 0); return g; }),
  disc: () => geo('piglid', () => { const q = new THREE.CircleGeometry(1, 48); q.rotateX(-Math.PI / 2); return q; }),

  /* build and compile ahead of time, a part with each call, so the first cast does not stutter */
  warm() {
    if (!PIG.pr) return PIG.print(); if (!PIG.hv) return PIG.heaven(LOW, true); PIG.ready = true; if (!gl.compile) return; const G = new THREE.Group(), r = PIG.rig(), L = [PIG.heavenM(), PIG.comet(), PIG.beam(), PIG.shadow(PIG.pr.tex), PIG.blow(), PIG.scorch()], q = new PigPuffs(1, LOW), t = gl.getRenderTarget(); G.add(r.body, q.o); for (const m of L) G.add(new THREE.Mesh(flat(), m));
    try { gl.setRenderTarget(Post.main); gl.compile(G, cam, scene); } catch { } gl.setRenderTarget(t); q.kill(); L.forEach(PIG.give); G.clear(); PIG.pool.push(r);
  },
};

/* ---- puffs: dust, steam and cloud as lumpy lit shapes with soft edges, many in one draw, sorted far to near ---- */
class PigPuffs {
  constructor(n, low, o = {}) {
    this.n = n; this.L = []; const s = geo('pigball', () => new THREE.SphereGeometry(1, low ? 12 : 15, low ? 8 : 10)), g = this.g = new THREE.InstancedBufferGeometry(); g.index = s.index; g.setAttribute('position', s.attributes.position); this.A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.A.setUsage(THREE.DynamicDrawUsage); this.B.setUsage(THREE.DynamicDrawUsage); g.setAttribute('pa', this.A); g.setAttribute('pb', this.B); g.instanceCount = 0;
    let m = (PIG.free.puff ||= []).pop(); if (!m) {
      m = new THREE.ShaderMaterial(Object.assign(PIG_BLEND(), { side: THREE.FrontSide,
        vertexShader: `attribute vec4 pa,pb;uniform float fq;varying vec3 vN,vW;varying vec4 vB;varying vec2 vZ;${PIG_NN}
        float rb(float x){x=x*2.-1.;return sqrt(x*x+.035);}float lump(vec3 n){vec3 q=n*fq+pb.x*vec3(13.1,7.7,19.3);return rb(nn3(q))*.36+rb(nn3(q*2.1+4.))*.10;}
        void main(){vec3 n=normalize(position),u=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t=normalize(cross(u,n)),b=cross(n,t),n1=normalize(n+t*.14),n2=normalize(n+b*.14);float h=lump(n);vec3 P=n*(.74+h),A=n1*(.74+lump(n1)),B=n2*(.74+lump(n2)),N=normalize(cross(A-P,B-P));if(dot(N,n)<0.)N=-N;vN=normalize(mix(n,N,.62));vec4 w=vec4(pa.xyz+P*pa.w*vec3(1.,.84,1.),1.);vW=w.xyz;vB=pb;vec4 m=viewMatrix*w;vZ=vec2(-m.z,h);gl_Position=projectionMatrix*m;}`,
        fragmentShader: `uniform vec3 lit,shade,sunD,gP,gC;uniform float gR,soft;varying vec3 vN,vW;varying vec4 vB;varying vec2 vZ;${PIG_NN}${PIG_WIN}
        void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float f=max(dot(N,V),0.),w=smoothstep(-.45,.9,dot(N,sunD));vec3 c=mix(shade,lit,w)*mix(.74,1.04,smoothstep(.09,.34,vZ.y))*mix(.74,1.05,N.y*.5+.5);c+=lit*pow(1.-f,2.5)*max(0.,.35+.65*dot(-V,sunD))*.4;vec3 g=gP-vW;float l=length(g);c+=gC*pow(max(0.,dot(N,g/l)*.7+.3),1.4)/(1.+l*l/(gR*gR))*vB.z;
        float n=nn3(vW*.8+vB.x*9.)*.6+nn3(vW*2.4+vB.x*5.)*.4,al=smoothstep(.02,.58,f-max(0.,n-.38)*.75)*vB.w*smoothstep(vB.y*1.28-.28,vB.y*1.28,n)*smoothstep(-.05,soft,vW.y)*win(vZ.x);if(al<.006)discard;gl_FragColor=vec4(c*al,al);}` })); m.uniforms = { wiF: { value: WF }, lit: { value: new THREE.Color() }, shade: { value: new THREE.Color() }, sunD: SH.sunD, gP: { value: V3() }, gC: { value: V3() }, gR: { value: 6 }, soft: { value: .5 }, fq: { value: 1.9 } }; m.userData.key = 'puff';
    }
    this.m = m; const U = this.U = m.uniforms; U.soft.value = o.soft ?? .5; U.fq.value = o.fq ?? 1.9; U.gC.value.set(0, 0, 0); const q = this.o = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 5;
  }
  /* o: born, life, x y z, vx vy vz, dr (drag), g (weight), up (steady rise), r0 r1, a, glow, hold: how long it stays whole (0 to 1). fix: 1 = the owner sets X Y Z R D himself */
  add(o) { o = Object.assign({ vx: 0, vy: 0, vz: 0, dr: 2, g: 0, up: 0, a: 1, glow: 0, hold: .25, s: Math.random(), D: 0 }, o); if (this.L.length < this.n) this.L.push(o); return o; }
  update(t, c) {
    const V = []; for (let i = this.L.length - 1; i >= 0; i--) {
      const o = this.L[i]; if (!o.fix) { const q = t - o.born, k = q / o.life; if (q < 0) continue; if (k >= 1) { this.L.splice(i, 1); continue; } const e = o.dr > 0 ? (1 - Math.exp(-o.dr * q)) / o.dr : q; o.X = o.x + o.vx * e; o.Y = Math.max(.1, o.y + o.vy * e + o.up * q - o.g * q * q); o.Z = o.z + o.vz * e; o.R = lerp(o.r0, o.r1, 1 - (1 - k) * (1 - k)) * Math.min(1, .35 + q * 14); o.D = smooth((k - o.hold) / (1 - o.hold)); }
      if (o.D >= 1 || o.R < .02) continue; o.d = (o.X - c.x) ** 2 + (o.Y - c.y) ** 2 + (o.Z - c.z) ** 2; V.push(o);
    }
    V.sort((a, b) => b.d - a.d); V.forEach((o, i) => { this.A.setXYZW(i, o.X, o.Y, o.Z, o.R); this.B.setXYZW(i, o.s, o.D, o.glow, o.a); }); this.A.needsUpdate = this.B.needsUpdate = true; this.g.instanceCount = V.length; this.o.visible = V.length > 0;
  }
  kill() { this.g.index = null; this.g.deleteAttribute('position'); this.g.dispose(); PIG.give(this.m); }
}

/* ---- the show ---- */
FX.prototype.pigShow = function (e, rig, late) {
  const F = this, low = F.low, W0 = world, S0 = sim, u = S0 && S0.units.find(q => q.id === e.u), own = !!u && u === S0.player, R = e.r, Q = R / 5.6, K = 6.4 * Q, T = PIG.T, rnd = Math.random;
  let x = e.x, z = e.z; if (!late && u && u.dash) { const h = u.dash, l = h.spd * (h.dur - h.t); x = u.x + h.sx * l; z = u.z + h.sz * l; } // where he will really come down
  if (Math.hypot(x - camP.x, z - camP.z) > 70) return null; const pr = PIG.print();
  // built for the one who watches: he falls out of the sky beyond, towards the lens, and lies with his head to the left. (vx, vz) = away from the lens, (rx, rz) = to its right
  let vx = x - cam.position.x, vz = z - cam.position.z; { const l = Math.hypot(vx, vz); if (!shoulder()) { vx = 0; vz = -1; } else if (l < 2) { vx = Math.sin(eye.yaw); vz = Math.cos(eye.yaw); } else { vx /= l; vz /= l; } } const rx = -vz, rz = vx;
  const G = new THREE.Group(), C = V3(x + vx * 20, own ? 13.6 : clamp(cam.position.y + 6.6, 10, 13.6), z + vz * 20), hn = V3(-vx * .88, -.36, -vz * .88).normalize(), tall = cam.aspect < 1, head = V3(-rx * (tall ? .5 : .93) - vx * (tall ? .86 : .37), 0, -rz * (tall ? .5 : .93) - vz * (tall ? .86 : .37)).normalize(), yaw = Math.atan2(head.x, head.z), cs = Math.cos(yaw), sn = Math.sin(yaw);
  const toP = (X, Z) => [(X * cs - Z * sn) / K, (X * sn + Z * cs) / K]; // metres from the middle -> the print's own metres
  const S = { rig, hit: late ? 0 : -1, x, z, R, tEnd: 5.2, down: null, age: 0 }, mesh = (g, m, ro = 4) => { const q = new THREE.Mesh(g, m); q.renderOrder = ro; q.frustumCulled = false; G.add(q); return q; }; F.scene.add(G);
  for (const q of PIG.live) if (q.hit >= 0 && Math.hypot(q.x - x, q.z - z) < 15) q.tEnd = Math.min(q.tEnd, q.age - q.hit + .75); PIG.live.push(S); // an older crater here closes first

  /* the colours of this arena */
  const sun = W0.sun, he = W0.hemi, gr = W0.GR || {}, hex = (q) => typeof q === 'string' ? H(q) : q || [.5, .4, .3], pale = gr.base === 'snow' || gr.base === 'sand', da = mix(hex(pale ? gr.tint : gr.wearTint), pale ? [.8, .8, .8] : [.55, .47, .37], .5), gry = (c, q, w) => lerp(c[q], (c.r + c.g + c.b) / 3, w), kL = (a, k, h, w = 0) => ['r', 'g', 'b'].map((q, i) => a[i] * (gry(sun.color, q, w) * sun.intensity * k + gry(he.color, q, w) * he.intensity * h)); // w = how white the light is made: heaven brings its own clouds
  const dust = new PigPuffs(low ? 46 : 96, low, { soft: .7 }), cloud = new PigPuffs(low ? 24 : 54, low, { soft: .1, fq: 1.7 }), bits = new PigPuffs(low ? 6 : 14, low, { soft: .3 }); G.add(dust.o, cloud.o, bits.o); dust.U.lit.value.setRGB(...kL(da, .3, .3)); dust.U.shade.value.setRGB(...kL(da, .035, .32)); for (const q of [cloud, bits]) { q.U.lit.value.setRGB(...kL([.97, .93, .88], .27, .34, .55)); q.U.shade.value.setRGB(...kL([.88, .85, .86], .17, .42, .6)); }
  cloud.U.gP.value.copy(C).addScaledVector(hn, -2.5); dust.U.gR.value = 5; dust.U.gP.value.set(x, 1.2, z);

  /* the hole in the sky */
  const hm = PIG.heavenM(), hv = mesh(PIG.heaven(low), hm, -1), HR = own ? 5.6 : 5, ax = V3(1, 0, 0), ay = V3(0, 1, 0); hv.position.copy(C); hv.quaternion.setFromRotationMatrix(PIG.m4.lookAt(hn, V3(0, 0, 0), V3(0, 1, 0))); ax.applyQuaternion(hv.quaternion); ay.applyQuaternion(hv.quaternion); hm.uniforms.hC.value.copy(C); hm.uniforms.hN.value.copy(hn);
  const ring = Array.from({ length: cloud.n }, (_, i) => { const k = i % 3, a = (i + rnd() * .6) / cloud.n * TAU; return cloud.add({ fix: 1, a: [1, .96, .66][k], th: a * 1, rr: [1.0, 1.24, 1.62][k] + rnd() * .16, w: [1.75, 2.5, 3.1][k] * (.75 + rnd() * .5) * (low ? 1.35 : 1), out: (k - .4) * -.7 + rnd() * .8, sp: .12 + rnd() * .2, al: [1, .96, .66][k], glow: [1, .5, .15][k], d0: [0, .12, .42][k] }); });
  const beam = mesh(PIG.shaft(), PIG.beam(), 3); { const U = beam.material.uniforms, d = V3(C.x - x, C.y, C.z - z), l = d.length(); U.c1.value.set(1.5, 1.05, .5); U.c2.value.set(1.1, .7, .3); beam.position.set(x, 0, z); beam.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); beam.scale.set(R * .92, l, R * .92); }
  const open = (t, L) => { // it opens in a quarter of a second and shuts when the last bun is out
    const o = smooth((t - .05) / .26), shut = smooth((L - 1.5) / .55), gone = smooth((L - 1.9) / .9), k = o * (1 - shut) * (1 + .1 * Math.sin(clamp((t - .05) / .5, 0, 1) * Math.PI)), w = .3 + .7 * smooth((t - .02) / .3); hv.visible = k > .02; hm.uniforms.hR.value = HR * k; beam.visible = o > .05 && L < .3; beam.material.uniforms.a.value = .42 * o * (L > 0 ? Math.max(0, 1 - L / .3) : 1); cloud.U.gC.value.set(1.9, 1.05, .32).multiplyScalar(k);
    for (const q of ring) { const a = q.th + t * q.sp, r = HR * lerp(q.rr * .2, q.rr, k) * (1 + gone * .5), X = Math.cos(a) * r, Y = Math.sin(a) * r; q.X = C.x + ax.x * X + ay.x * Y + hn.x * q.out; q.Y = C.y + ax.y * X + ay.y * Y + hn.y * q.out; q.Z = C.z + ax.z * X + ay.z * Y + hn.z * q.out; q.R = q.w * w * (1 + gone * .3); q.a = q.al * smooth(t / .16); q.D = Math.max(gone, q.d0); }
  };

  /* the hill */
  const hill = PIG.rig(), pF = packPose(PIG.POSE.fall, hill.idle), pS = packPose(PIG.POSE.splat, hill.idle), pose = pF.slice(), qa = Q4(), qb = Q4(), q0 = Q4(), P = V3(), P0 = V3(), vel = V3(0, -1, 0), tmp = V3(), H1 = hill.H, HU = hill.mesh.material.userData.U, t0 = .3, sink = -pr.low; // sink = how far his belly reaches below his middle, for a model of natural size
  G.add(hill.body); hill.body.visible = false; HU.uDis.value = HU.uFlash.value = HU.uTintA.value = 0; HU.uTint.value.set('#ffd0a0'); hill.mesh.castShadow = true; for (const d of hill.dyn) d.init = false;
  PIG.quat(q0, V3(-vx * .8, -.6, -vz * .8), V3(-rx * .34 - vx * .3, .9, -rz * .34 - vz * .3)); PIG.quat(qb, V3(0, -1, 0), head);
  const fires = [1.04].map((s) => { const m = mesh(PIG.teardrop(), PIG.comet(), 5); m.userData.s = s; m.visible = false; return m; });
  const sh = mesh(PIG.square(), PIG.shadow(pr.tex), 3); sh.position.set(x, .07, z); sh.rotation.y = yaw; sh.visible = false;
  const path = (s, o) => { const h = Math.pow(s, 1.45), v = Math.pow(s, 2.15); return o.set(lerp(C.x, x, h), lerp(C.y, K * sink * .9, v), lerp(C.z, z, h)); };

  /* the ground: a round patch in the arena's own material */
  const D = PIG.DEPTH * Q, nr = low ? 34 : 60, na = low ? 84 : 150, R2 = 16.5; let gm = null, sc = null, lid = null, stones = null, slab = null;
  const dish = (L) => .26 + 1.15 * Math.exp(-7.5 * L) * Math.cos(15 * L), front = (L) => 4.6 + 13.5 * (1 - Math.exp(-1.7 * L)), when = (r) => r < 4.7 ? 0 : r > 17.6 ? 2 : -Math.log(1 - (r - 4.6) / 13.5) / 1.7; // front = how far the wave has come, when = the moment it passes
  const wave = (r, L, n) => { const f = r - front(L), a = 3.1 * Q * Math.exp(-2.3 * L) * smooth((R2 - r) / 4) * (.72 + .56 * n); return a * ((f > 0 ? Math.exp(-f * f / .5) : Math.exp(-f * f / 3.4)) + .3 * Math.exp(-((f + 4.2) ** 2) / 1.6)); };
  const bowl = (r) => { const q = clamp(1 - r / (R * 1.28), 0, 1); return q * q * (3 - 2 * q); };
  const build = () => {
    const g = new THREE.BufferGeometry(), n = (nr + 1) * na + 1, O = new Float32Array(n * 3), N = new Float32Array(n * 3), gd = new Float32Array(n), aq = new Float32Array(n * 4), base = new Float32Array(n), nz = new Float32Array(n), I = [], rad = (i) => { const q = i / (nr + .5); return R2 * (q * .62 + q * q * .38); };
    const set = (i, r, a) => { const X = Math.sin(a) * r, Z = Math.cos(a) * r, [px, pz] = toP(X, Z), wd = walkD(x + X, z + Z), d = PIG.at(pr.d, px, pz), w = PIG.at(pr.w, px, pz); O[i * 3] = X; O[i * 3 + 2] = Z; gd[i] = wd; base[i] = wd > .3 ? groundH(x + X, z + Z) - .06 - .7 * smooth((wd - .3) / 1.5) : -.02; aq.set([d * smooth(-wd / .6 + .5), clamp((w - d) * 1.5, 0, 1) * smooth((R * 1.5 - r) / 2), r, a], i * 4); nz[i] = noise3(Math.sin(a) * 2.1 + 5, 3, Math.cos(a) * 2.1 + 5); N[i * 3 + 1] = 1; };
    set(0, 0, 0); for (let i = 0; i <= nr; i++) for (let j = 0; j < na; j++) set(1 + i * na + j, rad(i + .5), j / na * TAU); for (let j = 0; j < na; j++) I.push(0, 1 + j, 1 + (j + 1) % na); for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = 1 + i * na + j, b = 1 + i * na + (j + 1) % na; if (Math.min(gd[a], gd[b], gd[a + na], gd[b + na]) > 1.6) continue; I.push(a, a + na, b, b, a + na, b + na); }
    g.setAttribute('position', new THREE.BufferAttribute(O, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('gd', new THREE.BufferAttribute(gd, 1)); g.setAttribute('aq', new THREE.BufferAttribute(aq, 4)); g.setIndex(I); g.userData = { base, nz, gd, aq };
    gm = mesh(g, W0.floor.material, -5); gm.position.set(x, 0, z); gm.receiveShadow = true; sc = mesh(g, PIG.scorch(), -4); sc.position.copy(gm.position);
    if (!PIG.lidM) { PIG.lidM = new THREE.MeshBasicMaterial({ colorWrite: false, fog: false }); PIG.lidM.defines = { WI_SOLID: '' }; } lid = mesh(PIG.disc(), PIG.lidM, -2); lid.position.set(x, .03, z); lid.scale.setScalar(R * 1.34);
    // paving, or clods where there is none: thrown up by the wave and left lying where they fell
    const rd = W0.road ? [[0, 0], [rx, rz], [-rx, -rz], [vx, vz], [-vx, -vz]].reduce((s, [a, b]) => s + W0.road.at(x + a * 6, z + b * 6) / 5, 0) : 1, m = low ? 34 : 88, top = rd > .3; slab = new Geo().mat(top ? 'plaster' : gr.base || 'dirt', top ? gr.roadTint || '#a89c88' : gr.tint || '#7a6a50', { scale: 2 }).box(1, .2, .78, 0, -.1, 0, { bev: .05, under: true }).mat('dirt', gr.wearTint || '#7a6248').box(.8, .16, .6, .02, -.24, .01, { bev: .06, under: true }).build();
    stones = new THREE.InstancedMesh(slab, KIT.mat(), m); stones.frustumCulled = false; stones.castShadow = !low; stones.receiveShadow = true; stones.renderOrder = -3; G.add(stones); stones.userData.L = Array.from({ length: m }, (_, i) => { const a = i * 2.39996 + rnd() * .5, r = R * (.98 + 1.42 * Math.sqrt((i + .5) / m)) + rnd() * .5, near1 = 1 - clamp((r - R) / (R * 1.6), 0, 1); return { a, r, t: when(r + .4), v: 5.2 + 6 * near1 * (.5 + rnd() * .9), o: 1.5 + rnd() * 3.4 * near1, s: (.7 + rnd() * .85) * (.8 + .4 * near1), ry: rnd() * TAU, w: (rnd() - .5) * 7, tx: (rnd() - .5) * .8, tz: (rnd() - .5) * .8, y: .02 + rnd() * .1, no: walkD(x + Math.sin(a) * (r + 1), z + Math.cos(a) * (r + 1)) > -.3 }; });
  };
  const shape = (L, heal) => {
    const g = gm.geometry, { base, nz, gd, aq } = g.userData, O = g.attributes.position.array, N = g.attributes.normal.array, n = base.length, di = dish(L), live = L < 1.6, k = 1 - heal; for (let i = 0; i < n; i++) { const r = aq[i * 4 + 2]; let h = (-aq[i * 4] * D - bowl(r) * di * Q + aq[i * 4 + 1] * .46 * Q * Math.min(1, L * 9)) * k; if (live) h += wave(r, L, nz[i]); O[i * 3 + 1] = base[i] + h * (gd[i] < .3 ? 1 : Math.max(0, 1 - (gd[i] - .3) / 1.2)); }
    const at = (i, j) => (1 + i * na + (j + na) % na) * 3; for (let i = 0; i <= nr; i++) for (let j = 0; j < na; j++) { const o = at(i, j), a = at(Math.min(nr, i + 1), j), b = i ? at(i - 1, j) : 0, c = at(i, j + 1), d = at(i, j - 1), ux = O[a] - O[b], uy = O[a + 1] - O[b + 1], uz = O[a + 2] - O[b + 2], wx = O[c] - O[d], wy = O[c + 1] - O[d + 1], wz = O[c + 2] - O[d + 2], X = uy * wz - uz * wy, Y = uz * wx - ux * wz, Z = ux * wy - uy * wx, l = (Math.hypot(X, Y, Z) || 1) * (Y < 0 ? -1 : 1); N[o] = X / l; N[o + 1] = Y / l; N[o + 2] = Z / l; } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  const ob = new THREE.Object3D(), rubble = (L, heal) => { stones.userData.L.forEach((q, i) => { const s = L - q.t; ob.scale.setScalar(0); if (s > 0 && !q.no) { const air = q.v / 10.5, a = Math.min(s, air), hop = s - air, b = hop > 0 && hop < .22 ? .022 * q.v * Math.sin(hop / .22 * Math.PI) : 0, r = q.r + q.o * a, half = Math.round(q.w * air / Math.PI) * Math.PI, k = a / air; ob.position.set(x + Math.sin(q.a) * r, q.v * a - 10.5 * a * a + b + q.y - heal * .5, z + Math.cos(q.a) * r); ob.rotation.set(q.tx * .5 + half * k, q.ry, q.tz * .5 * k); ob.scale.setScalar(q.s * Q * Math.min(1, s * 9)); } ob.updateMatrix(); stones.setMatrixAt(i, ob.matrix); }); stones.instanceMatrix.needsUpdate = true; };
  /* how high the crater's floor is under somebody (below nought) */
  const floorAt = (X, Z, L, heal) => { const [px, pz] = toP(X, Z); return (-PIG.at(pr.d, px, pz) * D - bowl(Math.hypot(X, Z)) * dish(L) * Q) * (1 - heal); };
  /* everyone nearby trembles as the shadow grows, is squashed under him or thrown up by the wave, and then stands in the crater. Only the picture moves: the views are put back in their places every frame */
  const low0 = new Set(), order = (v, n) => v.rig.root.traverse(q => { if (q.isMesh) q.renderOrder = n; }), crowd = (t, L, heal) => { for (const v of views.values()) {
    const q = v.rig && v.rig.root, o = q || v.M && v.root; if (v.b || !o || !o.visible) continue; const X = o.position.x - x, Z = o.position.z - z, r = Math.hypot(X, Z), me = v.rig === rig; if (r > R2) continue;
    if (L < 0) { if (q && !me && r < R * 1.2 && t > .5) { const k = (t - .5) * .09; o.position.x += Math.sin(t * 95 + v.x * 9) * k; o.position.z += Math.cos(t * 83 + v.z * 9) * k; } continue; }
    if (q && r < R * 1.3 && heal < 1) { if (!low0.has(v)) { low0.add(v); order(v, -3); } if (me || !(v.u.dash && v.u.dash.h)) o.position.y += floorAt(X, Z, L, heal); } if (me) continue;
    const under = r < R * .8, s = L - (under ? S.down === null ? 99 : S.down - S.hit : when(r)), hi = (under ? .8 : lerp(2.3, .4, clamp((r - R * .8) / 10, 0, 1))) * (q ? 1 : .3), air = .3 + hi * .16; if (under && q && s < .8) o.scale.y *= s < 0 ? .3 : 1 - .7 * Math.exp(-7 * s) * Math.cos(15 * s); // flat as a pancake, then up again
    if (s > 0 && s < air) { const k = s / air, l = Math.max(.3, r); o.position.y += 4 * hi * k * (1 - k); if (q) o.rotateOnWorldAxis(PIG.v.set(Z / l, 0, -X / l), Math.sin(k * Math.PI) * .17 * hi); } else if (s >= air && s < air + .2) o.position.y += .16 * hi * Math.sin((s - air) / .2 * Math.PI);
  } };

  /* his belongings: a cloud that breaks in two, a peach, one bun. t0 = leaves heaven, t1 = lands, hops = [seconds, height] */
  const gifts = [], pack = () => {
    const mk = (id, rim) => { const m = new THREE.Mesh(piece(id), heroMaterial({ rim, rimS: 1 })); m.castShadow = !low; m.visible = false; m.renderOrder = -3; m.frustumCulled = false; G.add(m); return m; }, put = (id, rim, a, b, o) => gifts.push(Object.assign({ id, m: mk(id, rim), x: x + rx * a * Q + vx * b * Q, z: z + rz * a * Q + vz * b * Q, mx: 0, mz: 0 }, o));
    for (const k of [0, 1]) put('pigCloud', '#ffe9b8', 4.4, 2.2, { t0: .42, t1: .95, y: .28, ry: Math.atan2(vx, vz) + k * Math.PI + .5, half: k, hops: [[.26, .5]], k: .3 }); put('pigPeach', '#ffd9a0', -3.4, 1.9, { t0: .8, t1: 1.4, y: .3, hops: [[.42, 1.7], [.3, .7], [.2, .25]], mx: -vx * 1.6 + rx * 1.1, mz: -vz * 1.6 + rz * 1.1, k: .12 }); put('bun', '#fff4e0', .35, -.5, { t0: 1.42, t1: 2.05, y: .22, hops: [[.44, 1.1], [.26, .35]], mx: -vx * 2.1 - rx * .5, mz: -vz * 2.1 - rz * .5, k: .06 });
  };
  const drop = (L, heal, t) => { for (const q of gifts) {
    const m = q.m, bun = q.id === 'bun'; if (L < q.t0) continue; m.visible = heal < 1; let X, Y, Z, tum, sq = 1; const s0 = L - q.t1; if (s0 < 0) {
      const s = 1 + s0 / (q.t1 - q.t0); if (bun && !q.on && s > .6) { q.on = 1; const h = rig && rig.root; if (h && Math.hypot(h.position.x - x, h.position.z - z) < 2.4) { q.head = 1.95 * h.scale.y; q.x = h.position.x; q.z = h.position.z; } } // it finds his head
      X = lerp(C.x, q.x, s); Z = lerp(C.z, q.z, s); Y = lerp(C.y - 1, floorAt(q.x - x, q.z - z, L, 0) + (q.head || 0) + q.y, s * s); tum = (1 - s) * -9;
    } else {
      if (!q.hit) { q.hit = 1; F.kick(q.k * +near(x, z)); if (q.id !== 'pigCloud') F.burst({ x: q.x, z: q.z, y: q.head || .2, n: 7, c: bun ? ['#ffffff', '#fff0d8'] : ['#ffd0dc', '#ff8fb0'], nor: 1, sh: bun ? 'smoke' : 'petal', sp: 2.6, l: .5, s: .3, grow: 1.4, a: .7, g: 3 }); else if (!q.half) { Snd.play('puff', near(x, z)); for (let i = 0; i < bits.n; i++) { const a = rnd() * TAU; bits.add({ born: t, life: .8 + rnd() * .7, x: q.x, y: .5, z: q.z, vx: Math.cos(a) * 5, vy: 1.4 + rnd() * 2, vz: Math.sin(a) * 5, dr: 3, r0: .35, r1: .9 + rnd() * .5, a: .85, hold: .1 }); } } }
      let s = s0, i = 0, tot = 0; for (const h of q.hops) tot += h[0]; while (i < q.hops.length && s > q.hops[i][0]) s -= q.hops[i++][0]; const k = clamp(s0 / tot, 0, 1), mv = 1 - (1 - k) * (1 - k), hop = q.hops[i], w = hop ? s / hop[0] : 1; X = q.x + q.mx * mv; Z = q.z + q.mz * mv; Y = floorAt(X - x, Z - z, L, heal) + q.y + (hop ? 4 * hop[1] * w * (1 - w) : 0) + (q.head && !i ? q.head * (1 - w * w) : 0); tum = mv * (q.mx ? 5.2 : 0); sq = hop ? 1 - .22 * Math.exp(-s * 26) : 1;
    }
    if (q.id === 'pigCloud') { const b = Math.max(0, s0), o = smooth(b / .4) * .6, U = m.material.userData.U, g = 2.5 * Q; X += Math.cos(q.ry) * o; Z -= Math.sin(q.ry) * o; m.rotation.set(0, q.ry, q.hit ? -.26 * smooth(b / .3) : .3 * Math.sin(L * 9) * (q.half ? -1 : 1)); m.scale.set(g, g * (q.hit ? 1 - .35 * Math.exp(-b * 9) * Math.cos(b * 22) : 1.06), g); U.uDis.value = smooth((L - 2.6) / 1.1); U.uTint.value.set('#ffe6b0'); if (U.uDis.value >= 1) m.visible = false; }
    else { const flatOn = bun && s0 > .44 ? 0 : 1, g = (bun ? 2.7 : 1.35) * (1 - heal); m.rotation.set(tum * .7 * flatOn, tum * .4, (tum * .5 + (bun ? 0 : .9)) * flatOn); m.scale.set(g / Math.sqrt(sq), g * sq, g / Math.sqrt(sq)); if (bun && !flatOn && !heal && rnd() < .25) F.nor.spawn(X, Y + .25, Z, (rnd() - .5) * .2, .8, (rnd() - .5) * .2, 1.1, .25, .8, F.col('#ffffff'), .28, 1, 0, .5, 1); }
    m.position.set(X, Y, Z);
  } };

  /* the landing, called by the `belly` event */
  const blow = mesh(flat(), PIG.blow(), 5); blow.material.uniforms.c1.value.set(1.7, 1.15, .55); blow.material.uniforms.c2.value.set(1.7, .5, .09); blow.position.set(x, .32, z); blow.scale.setScalar(R * 2.5); blow.visible = false;
  S.land = (X, Z) => {
    S.hit = S.age; if (Math.hypot(X - x, Z - z) > .05) { x = S.x = X; z = S.z = Z; sh.position.set(x, .07, z); blow.position.set(x, .32, z); dust.U.gP.value.set(x, 1.2, z); } build(); pack(); const n = +near(x, z), cd = Math.atan2(-vx, -vz);
    F.kick(1.7 * Math.min(1, n * 1.4)); if (n > .3) { slowT = Math.max(slowT, .1); slowK = .14; hitFx = 1; } F.flash(x, 4.5, z, '#ff9a4a', 95, .5, 34);
    F.ring(x, z, R * 2.7, F.col('#ffe0b8', 1.1), F.col('#ff8a3a', .8), .5, { y: .5 }); F.burst({ x, z, y: .8, r: R * .8, n: 60, c: ['#ffd9a0', '#ff8a3a', '#ff4a1a'], k: 2.4, sp: 19, up: .75, l: 1.2, s: .34, g: 15, dr: .9 }); F.burst({ x, z, y: .6, r: R * .7, n: 24, c: ['#fff0d8', '#ffc070'], k: 2.2, sp: 22, up: .3, l: .45, s: .5, sh: 'star' }); F.debris(x, z, 12, 12);
    // dust: a wall that chases the wave and a crown thrown up behind it, both thin on the side the player looks from
    const m = low ? 20 : 44, m2 = low ? 10 : 26; for (let i = 0; i < m; i++) { const a = (i + rnd() * .7) / m * TAU, f = (1 - Math.cos(a - cd)) / 2, k = lerp(.42, 1, f), sp = 13 + rnd() * 6; dust.add({ born: S.hit + rnd() * .05, life: .85 + rnd() * .75, x: x + Math.sin(a) * R * .92, y: .35 + rnd() * .4, z: z + Math.cos(a) * R * .92, vx: Math.sin(a) * sp, vy: 1 + rnd() * 2.4 * k, vz: Math.cos(a) * sp, dr: 1.8, up: .35, r0: .8 * Q, r1: (1.5 + rnd() * 1.5) * k * Q, a: lerp(.5, .92, f), glow: 1, hold: .08 }); }
    for (let i = 0; i < m2; i++) { const a = (i + rnd()) / m2 * TAU, f = (1 - Math.cos(a - cd)) / 2, sp = 3 + rnd() * 3; if (f > .3) dust.add({ born: S.hit + rnd() * .06, life: .8 + rnd() * .8, x: x + Math.sin(a) * R * .8, y: .4, z: z + Math.cos(a) * R * .8, vx: Math.sin(a) * sp, vy: 7 + rnd() * 8 * f, vz: Math.cos(a) * sp, dr: 1.5, g: 4.2, r0: .55 * Q, r1: (1.1 + rnd() * .9) * Q, a: .9, glow: 1.3, hold: .1 }); }
  };
  const steam = (t) => { for (let i = 0, n = low ? 6 : 14; i < n; i++) { const a = rnd() * TAU, r = R * .72 * Math.sqrt(rnd()); dust.add({ born: t + i * .2 + rnd() * .2, life: 1.5 + rnd() * .8, x: x + Math.sin(a) * r, y: 0, z: z + Math.cos(a) * r, vx: (rnd() - .5) * .5, vz: (rnd() - .5) * .5, up: 1.5 + rnd() * .8, dr: 0, r0: .25, r1: .85 + rnd() * .5, a: .3, hold: 0 }); } };

  const hide = () => { rig.root.visible = false; const v = views.get(e.u); if (v && v.trail) v.trail.m.visible = false; if (v && v.dome) { bubble = v.dome; bubble.visible = false; } }, unhide = () => { if (bubble) bubble.visible = true; bubble = null; }; let bubble = null; // the hero himself, while the hill plays his part

  /* one clock for all of it */
  const done = () => { G.visible = false; unhide(); for (const v of low0) if (v.rig) order(v, 0); const i = PIG.live.indexOf(S); if (i >= 0) PIG.live.splice(i, 1); PIG.pool.push(hill); for (const q of [dust, cloud, bits]) q.kill(); for (const m of [hm, beam.material, sh.material, blow.material, ...fires.map(q => q.material)]) PIG.give(m); if (gm) { gm.geometry.dispose(); PIG.give(sc.material); slab.dispose(); stones.dispose(); } for (const q of gifts) q.m.material.dispose(); G.clear(); };
  const hold = own || Math.hypot(cam.position.x - x, cam.position.z - z) > 17 ? .5 : .32; // he does not sit on the player's view for long
  let it = null, still = false, puffed = false, gone = false, popped = false, steamed = false, again = false, trail = 0; const LAST = 20;
  it = F.run(G, LAST, (p, _, dt) => {
    if (S.over) return; const t = S.age = p * LAST, L = S.hit < 0 ? -1 : t - S.hit, c = cam.position, heal = L < 0 ? 0 : smooth((L - S.tEnd) / .8); dt = dt || 0;
    if (world !== W0 || sim !== S0 || L > S.tEnd + .9 || L < 0 && t > T + .5) { S.over = true; done(); if (it) it.t = it.d; return; }

    // up and out of sight
    if (rig && !late) {
      const q = rig.root.position; if (!puffed) { puffed = true; const n = low ? 7 : 16; for (let i = 0; i < n; i++) { const a = i / n * TAU; dust.add({ born: 0, life: .5 + rnd() * .4, x: q.x, y: .3, z: q.z, vx: Math.sin(a) * 9, vy: .8 + rnd(), vz: Math.cos(a) * 9, dr: 3.6, r0: .4, r1: .9 + rnd() * .6, a: .8, hold: .05 }); } F.decal('crack', q.x, q.z, 2.6, F.col('#ffd9a8', 1.6), F.col('#ff7a3a', 1), 1.1, { add: false, y: .04 }); F.ring(q.x, q.z, 4.4, F.col('#fff4e0', 1.5), F.col('#ff9a6a', .9), .4); F.debris(q.x, q.z, 6, 7); F.kick(.5 * +near(q.x, q.z)); }
      if (t > .26 && !gone) { gone = true; F.burst({ x: q.x, y: q.y + 2, z: q.z, n: 14, c: ['#fff6dc', '#ffcf6a'], k: 2.4, sp: 9, l: .4, s: .5, sh: 'star' }); F.add.spawn(q.x, q.y + 2.4, q.z, 0, 0, 0, .3, 1, 5, F.col('#fff0c8', 2.2), 1, 3, 0, 1, 2); } if (gone && L < 0 && t < T + .2) hide();
    }
    open(t, L); cloud.update(t, c); H1.wiF.value.set(WF); if (own && hill.body.position.distanceTo(c) > K * 1.1) H1.wiF.value[3] = 0; // his own player sees all of him; anybody else keeps the window round their hero

    if (L < 0) { // down he comes
      const s = clamp((t - t0) / (T - t0), 0, 1), g1 = smooth((t - .1) / (T - .1)), k = K * PIG.HALF * lerp(.3, 1.02, g1 * g1); sh.visible = t > .1; sh.scale.set(k, 1, k); sh.material.uniforms.p.value = g1; sh.material.uniforms.a.value = .2 + .62 * g1;
      if (t > T + .06) HU.uDis.value = clamp((t - T - .06) / .35, 0, 1); // he fell before he landed: no blow comes
      if (hill.body.visible = t > t0) {
        path(Math.max(0, s - .02), P0); path(s, P); vel.copy(P).sub(P0); if (vel.lengthSq() < 1e-6) vel.copy(hn); vel.normalize(); const g = K * lerp(.26, 1, smooth(s / .72)), roll = smooth((s - .5) / .5), wild = 1 - roll * .7; hill.body.position.copy(P); hill.body.scale.setScalar(1); hill.turn.quaternion.copy(q0).slerp(qb, roll); hill.turn.rotateX(Math.sin(t * 17) * .1 * (1 - roll)); hill.root.scale.setScalar(g); hill.root.position.set(0, -PIG.UP * g, 0); hill.body.updateMatrixWorld(true);
        for (let i = 0; i < PN; i++) pose[i] = lerp(pF[i], pS[i], roll * .6); pose[PO.R + 1] += Math.sin(t * 31) * .3 * wild; pose[PO.L + 1] += Math.sin(t * 31 + 2) * .3 * wild; pose[PO.lR] += Math.sin(t * 27) * .45 * wild; pose[PO.lL] += Math.sin(t * 27 + 3) * .45 * wild; for (const d of hill.dyn) if (d.init) d.vel.addScaledVector(vel, -420 * dt * d.len * g); PIG.pose(hill, pose, dt);
        H1.uVel.value.copy(vel); H1.uHot.value.set(smooth((s - .12) / .3) * 1.05, t, 0, 0); H1.uRip.value.set(.012, t * 40, 24, 0); if (HU.uMood) HU.uMood.value = 2; fires.forEach((m, i) => { const q = m.userData.s, a = smooth((s - .1) / .3); m.visible = a > 0; m.position.copy(P); m.quaternion.setFromUnitVectors(PIG.v.set(0, -1, 0), vel); m.rotateY(i * 2 + t * 2); m.scale.set(g * q, g * q * lerp(.5, 1.15, a), g * q); m.material.uniforms.a.value = a * (i ? .7 : 1); });
        if (dt) { F.kick((.1 + .42 * s * s) * +near(x, z)); for (let i = 0, n = low ? 2 : 5; i < n; i++) { const a = rnd() * TAU, q = g * .8; F.add.spawn(P.x - vel.x * q + Math.cos(a) * q * .8, P.y - vel.y * q + (rnd() - .5) * q, P.z - vel.z * q + Math.sin(a) * q * .8, -vel.x * 6 + (rnd() - .5) * 5, -vel.y * 6 + (rnd() - .5) * 5, -vel.z * 6 + (rnd() - .5) * 5, .5 + rnd() * .5, .5, .06, F.col(i % 2 ? '#ff9a3a' : '#ffd890', 2.2), 1, 0, 2, 1); } if ((trail += dt) > (low ? .08 : .04)) { trail = 0; dust.add({ born: t, life: .7, x: P.x - vel.x * g, y: P.y - vel.y * g, z: P.z - vel.z * g, dr: 0, up: .6, r0: g * .3, r1: g * .55, a: .4, glow: 1.6, hold: 0 }); } dust.U.gP.value.copy(P); dust.U.gC.value.set(2.4, .9, .2); }
      }
    } else { // the blow
      if (!again) { sh.visible = false; if (!S.down) hill.body.visible = true; again = L > .37; if (again) { F.kick(.55 * +near(x, z)); F.dust(x, z, R * .8, 12); } }
      const m0 = rig ? Math.hypot(rig.root.position.x - x, rig.root.position.z - z) : 0; if (S.down === null && (L > hold || L > .12 && m0 > 1.1)) S.down = t; const m = S.down === null ? 0 : clamp((t - S.down) / .2, 0, 1), sq = 1 - .5 * Math.exp(-5.6 * L) * Math.cos(15.5 * L), up = L > .1 && L < .36 ? Math.sin((L - .1) / .26 * Math.PI) * Q : 0; if (rig && m < .75) hide(); else unhide();
      if (m >= 1) hill.body.visible = false; else { // squashed, thrown up a little, down again; then he lets the air out and is himself
        const hs = rig ? rig.root.scale.x : 1.24, g = lerp(K, hs, smooth(m)), wd = 1 + (1 - sq) * .42, flop = Math.exp(-4 * L); hill.body.scale.set(lerp(wd, 1, m), lerp(sq, 1, m), lerp(wd, 1, m)); P.set(x, -D - dish(L) * Q + K * sink * sq * .97 + up, z); if (m > 0 && rig) P.lerp(tmp.copy(rig.root.position).setY(PIG.UP * hs - .4), smooth(m)); hill.body.position.copy(P); hill.turn.quaternion.copy(qb); if (m > 0) hill.turn.quaternion.slerp(qa.setFromAxisAngle(PIG.v.set(0, 1, 0), rig ? rig.root.rotation.y : 0), smooth(m)); hill.root.scale.setScalar(g); hill.root.position.set(0, -PIG.UP * g, 0); hill.body.updateMatrixWorld(true);
        for (let i = 0; i < PN; i++) pose[i] = lerp(pose[i], pS[i], Math.min(1, dt * 30)); pose[PO.R + 2] = pS[PO.R + 2] - .55 * flop * Math.sin(L * 19); pose[PO.L + 2] = pS[PO.L + 2] - .55 * flop * Math.sin(L * 19 + .5); pose[PO.lR] = pS[PO.lR] + .7 * flop * Math.sin(L * 17); pose[PO.lL] = pS[PO.lL] + .7 * flop * Math.sin(L * 17 + .6); pose[PO.hd] = pS[PO.hd] + .5 * flop * Math.sin(L * 16); for (const d of hill.dyn) if (d.init && d.b.name[0] === 'e' && L < .3) PIG.fling(d, hill.B.head, g * dt * 900); PIG.pose(hill, pose, dt);
        H1.uVel.value.set(0, -1, 0); H1.uHot.value.set(Math.max(0, 1.05 - L * 3.2), t, 0, 0); H1.uRip.value.set(.052 * Math.exp(-3.2 * L), L * 44, 24, 0); HU.uDis.value = m > .55 ? (m - .55) / .45 : 0; if (HU.uMood) HU.uMood.value = 1;
      }
      fires.forEach((q) => { const k = L / .11; if (!(q.visible = k < 1)) return; q.position.set(x, .4, z); q.quaternion.identity(); q.scale.set(K * (1.05 + k * 1.1), K * .5 * (1 - k * .75), K * (1.05 + k * 1.1)); q.material.uniforms.a.value = 1 - k; }); blow.visible = L < .34; blow.material.uniforms.p.value = clamp(L / .34, 0, 1);
      if (m > 0 && !popped) { popped = true; for (let i = 0, n = low ? 6 : 14; i < n; i++) { const a = rnd() * TAU, r = R * .55 * Math.sqrt(rnd()); dust.add({ born: t, life: .5 + rnd() * .4, x: x + Math.sin(a) * r, y: .7 + rnd() * 1.5, z: z + Math.cos(a) * r, vx: Math.sin(a) * 3, vz: Math.cos(a) * 3, vy: 1.5, r0: .5, r1: 1.2, a: .6, hold: 0 }); } F.kick(.25 * +near(x, z)); } if (!steamed && L > .7) { steamed = true; steam(t); }
      dust.U.gP.value.set(x, 1.2, z); dust.U.gC.value.set(3.4, 1.3, .3).multiplyScalar(Math.exp(-L * 3.4));
      if (gm) { if (L < 1.65 || heal > 0 || !still) { shape(L, heal); still = L >= 1.65; } if (L < 2.9 || heal > 0) rubble(L, heal); sc.material.uniforms.t.value = L; sc.material.uniforms.f.value = 1 - smooth((L - S.tEnd + .5) / 1.1); }
      drop(L, heal, t); bits.update(t, c);
    }
    crowd(t, L, heal); dust.update(t, c);
  }); S.it = it; return S;
};
