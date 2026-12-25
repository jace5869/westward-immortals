/* ============================================================
   PRINCESS IRON FAN — Forty-Nine Beats of the Fan.
   A leaf from under her tongue opens, rib by rib, into a palm-leaf fan
   taller than a temple, held by a hand and sleeve of wind. Four beats, each
   drawn only when its real blow lands: leaves; dust and stone; a storm
   with lightning; and the one that tears the sky open. Then leaves fall.

   One cast = one FanStage. Two are kept and reused, so nothing is compiled
   or built in the middle of a fight. Space inside a stage: the caster at 0,
   +z down the lane, +y up, +x to her left. T = seconds since the ability
   fired (below 0 while she gathers); damage lands at T = 0, .22, .44, .66.
   ============================================================ */
{
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), BEAT = .22, WIND = .4, YD = V(0, -1, 0), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), ramp = (t, a, b) => smooth((t - a) / (b - a));
  const PLEATS = 17, SPAN = 1.72, LEN = 6.7, FOOT = 1.75; // the blade: folds, half its opening in radians, length, and where it leaves the handle
  const rim = q => LEN * (Math.pow(.5 + .5 * Math.cos(q * 1.32), .72) + .07 * Math.exp(-q * q * 60)); // its outline: how far it reaches in each direction

  /* ---------- sculpted pieces ---------- */
  PIECES.fanhand = () => { // a lady's hand closed round an upright handle, one finger laid along it; the arm leaves towards -z
    const b = 'hips', o = { s: .09 }, fist = [.27, -.05, -.37].flatMap((y, i) => strand(b, [[.5, y, .16], [.35, y - .02, .55], [-.12, y - .04, .56], [-.37, y - .05, .2], [-.3, y - .05, -.14]], .172 - i * .012, .125 - i * .012, o));
    return { rig: { hip: 0 }, layers: [
      sdf([E(b, [.36, .04, -.2], [.27, .6, .46]), E(b, [.33, -.02, -.58], [.27, .48, .42]), C(b, [.28, -.04, -.7], [.1, -.03, -1.35], .37, .31), C(b, [.1, -.03, -1.35], [0, -.04, -3.1], .31, .4), ...fist, ...strand(b, [[.48, .56, .14], [.36, .86, .46], [.17, 1.32, .4], [.08, 1.74, .25]], .165, .095, o), ...strand(b, [[.3, .4, -.5], [-.08, .68, -.4], [-.36, .76, -.08], [-.38, .8, .28]], .2, .125, o)], M([.8, .95, .85], .3), { k: .07, cell: LOW ? .085 : .062, noAO: 1 }),
      sdf([...strand(b, [[.08, 1.7, .26], [.05, 1.98, .19], [.06, 2.3, .16]], .115, .015), ...strand(b, [[-.38, .8, .25], [-.36, .84, .5], [-.28, .88, .74]], .14, .02), T(b, [.09, -.03, -1.38], .43, .075, { rot: [Math.PI / 2, 0, 0] }), T(b, [.08, -.03, -1.56], .44, .05, { rot: [Math.PI / 2, 0, 0] })], M('#ffbe4a', .25, 1), { k: .03, cell: .055, noAO: 1 })] }; };
  PIECES.fandragon = () => { // the head of a dragon of wind, looking along +z, its mane streaming back
    const b = 'hips', mane = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU, x = Math.sin(a), y = Math.cos(a), l = 1 + .35 * Math.sin(i * 5.1); return strand(b, [[x * .3, .08 + y * .27, -.25], [x * .56, .1 + y * .52, -.75], [x * .6, .14 + y * .58, -1.35 * l], [x * .42, .2 + y * .75, -2.05 * l]], .135, .012); }).flat();
    return { rig: { hip: 0 }, layers: [
      sdf([E(b, [0, .13, -.12], [.35, .31, .5]), C(b, [0, .1, .2], [0, .03, .98], .27, .165), E(b, [0, .05, 1.05], [.21, .13, .17]), ...mirror([E(b, [-.12, .16, 1.1], [.08, .07, .09]), C(b, [-.17, .34, .38], [-.36, .43, -.12], .1, .05), E(b, [-.27, -.04, 0], [.16, .2, .3])]), C(b, [0, -.18, -.05], [0, -.47, .82], .2, .1), E(b, [0, -.5, .86], [.12, .06, .1])], M([.8, 1, .85], .3), { k: .1, cell: LOW ? .095 : .07, noAO: 1 }),
      sdf([...mane, ...strand(b, [[0, -.5, .8], [0, -.85, .55], [0, -1.1, .1]], .09, .01)], M([.55, .95, .7], .3), { k: .08, cell: LOW ? .095 : .075, noAO: 1 }),
      sdf(mirror([...strand(b, [[-.15, .38, -.15], [-.32, .74, -.5], [-.28, 1.05, -1], [-.5, 1.3, -1.35]], .085, .015), C(b, [-.32, .74, -.5], [-.64, .95, -.5], .05, .01), C(b, [-.29, 1.0, -.92], [-.05, 1.3, -1.1], .045, .01), ...[0, 1, 2].map(i => C(b, [-.13, -.05, .98 - i * .2], [-.12, -.2, 1 - i * .2], .035, .006))]), M('#ffc65a', .3, 1), { k: .03, cell: .05, noAO: 1 }),
      sdf(mirror([E(b, [-.21, .25, .42], [.06, .05, .08])]), M([1, .85, .3, 3], .3), { cell: .04, noAO: 1 })] }; };

  /* ---------- the blade: worked out point by point each frame, so it folds, bends and throws a true shadow ---------- */
  function makeBlade(low) {
    const nu = PLEATS * (low ? 2 : 4), nv = low ? 12 : 24, S = { open: SPAN, bend: 0, twist: 0, fl: 0, t: 0, hang: V(0, -1, 0) }, P = [], K = [], I = [], parts = [], o = [0, 0, 0];
    const at = (a, v, n) => { // a: direction, v: 0 at the heart to 1 at the edge, n: off the surface
      const q = Math.abs(a), r = v * rim(q), m = S.open, f = 1 - m / SPAN, A = q <= m ? a : Math.sign(a) * (m + (q - m) * .06), tri = 1 - 4 * Math.abs((((a / SPAN * .5 + .5) * PLEATS + .25) % 1) - .5);
      const x0 = Math.sin(A) * r, y0 = Math.cos(A) * r, z0 = tri * r * (.024 + f * .075) + n - .02 * x0 * x0, w = S.twist * y0 / LEN, c = Math.cos(w), s = Math.sin(w), x = x0 * c + z0 * s, z = z0 * c - x0 * s; // folded, then twisted
      let k = S.bend / LEN * (1 + .022 * x * x); if (Math.abs(k) < 1e-4) k = 1e-4; const h = clamp(k * y0, -2.2, 2.2), sh = Math.sin(h), ch = Math.cos(h); // then bent like a bow
      o[0] = x; o[1] = FOOT + sh / k - sh * z; o[2] = (1 - ch) / k + ch * z + Math.sin(a * 6 + S.t * 34) * .09 * v * v * v * S.fl;
    };
    const part = (nu, nv, wrap, f, kf) => { const b = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(0, 0, 0); K.push(...kf(i / nu, j / nv)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = b + i + j * (nu + 1), r = q + nu + 1; I.push(q, q + 1, r, q + 1, r + 1, r); } parts.push({ b, nu, nv, wrap, f }); };
    const ang = u => (u * 2 - 1) * SPAN, pl = u => u * PLEATS + .25;
    part(nu, nv, 0, (u, v) => at(ang(u), 0.03 + v * .93, 0), (u, v) => [0, pl(u), 0.03 + v * .93, 0]);
    const HEM = [[.93, .05], [.975, .085], [1.02, 0], [.975, -.085], [.93, -.05]]; part(nu, 4, 0, (u, v) => { const h = HEM[Math.round(v * 4)]; at(ang(u), h[0], h[1]); }, (u, v) => [1, pl(u), v, 0]);
    part(low ? 5 : 8, low ? 7 : 12, 1, (u, v) => { const a = -u * TAU, r = lerp(.2, .025, Math.pow(v, .7)), y = lerp(-.25, LEN * .93, v), k = S.bend / LEN || 1e-4, h = k * y, sh = Math.sin(h), ch = Math.cos(h), n = Math.sin(a) * r * .8; o[0] = Math.cos(a) * r; o[1] = FOOT + sh / k - sh * n; o[2] = (1 - ch) / k + ch * n; }, (u, v) => [2, u, v, 0]);
    // handle: jade between collars of gold; it never changes shape
    const prof = [[0, -1.78, 4], [.13, -1.76, 4], [.24, -1.62, 4], [.25, -1.5, 4], [.15, -1.42, 4], [.15, -1.42, 3], [.2, -1.25, 3], [.215, -1.0, 3], [.165, -.82, 3], [.17, .55, 3], [.2, .78, 3], [.2, .78, 4], [.27, .84, 4], [.27, .96, 4], [.19, 1.04, 4], [.24, 1.3, 4], [.4, 1.62, 4], [.5, 1.84, 4], [.44, 1.98, 4], [.3, 2.02, 4], [0, 2.04, 4]], pf = v => prof[Math.round(v * (prof.length - 1))];
    part(low ? 9 : 16, prof.length - 1, 1, (u, v) => { const [r, y] = pf(v), a = -u * TAU, fl = y > 1.25 ? 1 + .13 * Math.cos(a * 6) * ramp(y, 1.25, 1.7) : 1; o[0] = Math.cos(a) * r * fl; o[1] = y; o[2] = Math.sin(a) * r * fl * (y > 1.25 ? .62 : 1); }, (u, v) => [pf(v)[2], u, pf(v)[1], 0]); const still = parts.length - 1;
    // tassel: a cord, a bead, a skirt of silk, always hanging towards the ground
    const tz = [[.03, 0], [.03, .5], [.12, .56], [.15, .68], [.1, .8], [.06, .84], [.16, .92], [.2, 1.2], [.25, 1.8], [.3, 2.5]], tf = v => tz[Math.round(v * (tz.length - 1))];
    part(low ? 7 : 12, tz.length - 1, 1, (u, v) => { const [r, s] = tf(v), a = -u * TAU, g = S.hang, w = s > .9 ? 1 + .12 * Math.cos(a * 6) : 1, sw = Math.sin(S.t * 5 + s * 1.4) * .05 * s * s; o[0] = g.x * s + Math.cos(a) * r * w + sw; o[1] = -1.74 + g.y * s; o[2] = g.z * s + Math.sin(a) * r * w; }, (u, v) => { const s = tf(v)[1]; return [s > .55 && s < .82 ? 3 : 5, u, s, 0]; });
    const g = new THREE.BufferGeometry(), p = new Float32Array(P.length), n = new Float32Array(P.length); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I);
    const run = (all) => { parts.forEach(({ b, nu, nv, wrap, f }, e) => { if (e === still && !all) return; const w = nu + 1; for (let j = 0, i3 = b * 3; j <= nv; j++) for (let i = 0; i <= nu; i++, i3 += 3) { f(i / nu, j / nv); p[i3] = o[0]; p[i3 + 1] = o[1]; p[i3 + 2] = o[2]; }
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const i0 = (b + (i ? i - 1 : wrap ? nu - 1 : 0) + j * w) * 3, i1 = (b + (i < nu ? i + 1 : wrap ? 1 : nu) + j * w) * 3, j0 = (b + i + Math.max(0, j - 1) * w) * 3, j1 = (b + i + Math.min(nv, j + 1) * w) * 3, k = (b + i + j * w) * 3, ax = p[i1] - p[i0], ay = p[i1 + 1] - p[i0 + 1], az = p[i1 + 2] - p[i0 + 2], bx = p[j1] - p[j0], by = p[j1 + 1] - p[j0 + 1], bz = p[j1 + 2] - p[j0 + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1; n[k] = x / l; n[k + 1] = y / l; n[k + 2] = z / l; } }); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
    run(true); return { g, S, run, p, leaf: (nu + 1) * (nv + 1) };
  }
  const SUNV = 'vec3 sL=normalize((viewMatrix*vec4(skD,0.)).xyz);';
  function bladeMat() {
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), U = m.userData.U = { uG: { value: 0 }, uDis: { value: 0 } }; m.envMapIntensity = .75;
    m.onBeforeCompile = s => { LIT(s); Object.assign(s.uniforms, U, { nzT: NZ, skD: SH.sunD, skC: SH.sunC });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aK;varying vec4 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vK;uniform sampler2D nzT;uniform vec3 skD,skC;uniform float uG,uDis;').replace('#include <color_fragment>', `float fR=.5,fM=0.,fT=0.;vec3 fE=vec3(0.);{float pt=vK.x,pl=vK.y,v=vK.z;vec3 g;
        if(pt<.5){ // living leaf: a rib on every ridge, long fibres, cross veins, drier towards the edge
          float f=abs(fract(pl)-.5)*2.,a=texture2D(nzT,vec2(pl*.93,v*.16)).r,b=texture2D(nzT,vec2(pl*4.1+.3,v*.4)).r,e=texture2D(nzT,vec2(pl*.055+.2,v*.8)).r;
          g=mix(vec3(.022,.12,.038),vec3(.11,.32,.065),clamp(a*1.7-.35,0.,1.));g*=.72+.75*smoothstep(.38,.62,b);
          float c=abs(fract(v*30.+a*.8-f*.35)-.5);g=mix(g,g*1.7+vec3(.015,.03,.0),smoothstep(.07,.02,c)*.5);
          g=mix(g,vec3(.40,.44,.09),smoothstep(.55,1.,v+(e-.5)*.7)*.7);g=mix(g,vec3(.26,.13,.035),smoothstep(.6,.72,e)*.4);
          g=mix(g,vec3(.55,.62,.24),smoothstep(.17,.05,f));g*=mix(1.,.34,smoothstep(.5,1.,f));
          float s1=smoothstep(.006,.003,abs(v-.86))+smoothstep(.006,.003,abs(v-.882));g=mix(g,vec3(.95,.66,.22),s1);fM=s1*.8;fR=.36+.3*a;fT=1.-s1;fE=vec3(.75,1.,.35)*uG*(smoothstep(.2,.03,f)*.9+.06);
        }else if(pt<1.5){ // silk hem, gold thread through ivory
          float x=abs(v-.5)*2.,y=pl*6.,w=abs(fract(y)-.5)+x*.62,k=max(smoothstep(.07,.03,abs(w-.42)),smoothstep(.12,.2,.34-w)),t=.82+.18*sin(pl*220.)*sin(v*70.);k=max(k,smoothstep(.86,.92,x));g=mix(vec3(.86,.80,.62),vec3(.95,.60,.17),k)*t;fM=k*.85;fR=mix(.5,.3,k);fE=vec3(1.,.8,.4)*uG*.25;
        }else if(pt<2.5){g=mix(vec3(.62,.58,.27),vec3(.30,.42,.10),v)*(.8+.4*texture2D(nzT,vec2(pl*.3,v*2.)).r);fR=.4;fT=.2;}
        else if(pt<3.5){float a=texture2D(nzT,vec2(pl*.4,v*.23)).r;g=mix(vec3(.10,.36,.22),vec3(.62,.82,.66),smoothstep(.3,.68,a));fR=.13;fE=g*.10;fT=.35;}
        else if(pt<4.5){g=vec3(1.,.66,.22);fM=1.;fR=.26;}
        else{float a=.7+.5*sin(pl*75.4);g=mix(vec3(.06,.33,.17),vec3(.95,.70,.28),clamp(smoothstep(2.2,2.35,v)+smoothstep(.98,.9,v)*.8,0.,1.))*a;fR=.6;}
        if(uDis>0.){float z=texture2D(nzT,vec2(pl*.06,v*.55)).r*1.1+(pt<1.5?(1.-v)*.5:pt<2.5?.4:.75);if(z<uDis*1.55)discard;fE+=vec3(.9,1.,.4)*smoothstep(.09,0.,z-uDis*1.55)*2.2;}
        diffuseColor.rgb=g;}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=fR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=fM;')
        .replace('#include <opaque_fragment>', `{${SUNV}outgoingLight+=diffuseColor.rgb*vec3(1.7,1.75,.6)*skC*max(0.,-dot(normal,sL))*fT*.8+fE;}\n#include <opaque_fragment>`); }; // sunlight through the leaf
    m.customProgramCacheKey = () => 'ironfan'; return m;
  }

  /* ---------- wind: one way of writing every see-through layer ---------- */
  const LENSF = 'uniform vec4 wiF;float lens(float z){float k=smoothstep(.6,3.4,z);if(wiF.w>0.&&z<wiF.w)k*=1.-.62*(1.-smoothstep(.55,1.25,length((gl_FragCoord.xy-wiF.xy)/wiF.z)));return k;}';
  const airMat = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial(Object.assign({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'uniform float uT;\n' + vs, fragmentShader: `uniform float uT;uniform vec3 skD,skC;${NOISE_GLSL}${LENSF}\n` + fs, uniforms: Object.assign({ nzT: NZ, uT: FXT, wiF: { value: WF }, skD: SH.sunD, skC: SH.sunC }, u) }, o));
  /* carved air, for the hand and the dragons: vF = along, round, metal, glow */
  const GLASS = `varying vec3 vN,vV;varying vec4 vF;varying float vA;uniform float uA,uSc,uK;void main(){vec3 n=normalize(vN),v=normalize(vV);if(!gl_FrontFacing)n=-n;${SUNV}float f=1.-abs(dot(n,v)),r=pow(f,2.8),d=dot(n,sL)*.5+.5;
    float a=fbm(vec2(vF.y*9.,vF.x*.8-uT*2.4)),b=fbm(vec2(vF.y*26.+a*3.,vF.x*1.7-uT*4.2)),s=smoothstep(.38,.7,a*.6+b*.45),l=smoothstep(.035,.0,abs(a-.48))+smoothstep(.03,.0,abs(a-.6))*.6;
    vec3 c=mix(vec3(.004,.085,.052),vec3(.12,.50,.27),d*d);c=mix(c,vec3(1.15,1.3,.95),clamp(r*.85+s*.26*d,0.,1.));c+=vec3(1.,.72,.26)*l*.32;c*=.5+.7*d;
    if(uSc>0.){float q=vF.x*uSc,w=abs(fract(q+.5*step(.5,fract(vF.y*7.)))-.5)*2.;c+=vec3(.75,.85,.5)*smoothstep(.75,1.,w)*.3;}
    float al=uK+.5*r+.2*s+l*.15;if(vF.z>.5){vec3 h=normalize(sL+v);c=vec3(.95,.58,.17)*(.25+.9*d)+vec3(1.4,1.1,.6)*pow(max(dot(n,h),0.),22.)+vec3(1.,.8,.45)*r*.6;al=.96;}c+=vec3(1.,.85,.35)*vF.w;al=max(al,min(1.,vF.w));
    float k=clamp(al,0.,1.)*vA*uA*lens(vV.z);k*=smoothstep(0.,.22,uA*vA*1.25-a*.85+.22);if(k<.004)discard;gl_FragColor=vec4(c*k,k);}`;
  const SOLID = { colorWrite: false, depthWrite: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }, PRE = 'varying vec3 vV;varying float vA;uniform float uA;void main(){if(vA*uA<.3||lens(vV.z)<.5)discard;gl_FragColor=vec4(0.);}'; // drawn into depth first, so only the near side shows
  const handMat = (pre) => airMat(`uniform mat3 uW;varying vec3 vN,vV;varying vec4 vF;varying float vA;attribute vec3 mre;void main(){float w=smoothstep(-.35,-1.15,position.z);vec3 p=mix(position,uW*position,w),n=mix(normal,uW*normal,w);vN=normalize(normalMatrix*n);vF=vec4(position.z+length(position.xy)*.6,atan(position.x-.1,position.y)*.16,mre.x,0.);vA=smoothstep(-3.1,-1.7,position.z);vec4 m=modelViewMatrix*vec4(p,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
    pre ? PRE : GLASS, { uA: { value: 0 }, uW: { value: new THREE.Matrix3() }, uSc: { value: 0 }, uK: { value: .58 } }, pre ? SOLID : {});
  /* the sleeve: cut like a court robe, narrow at the elbow, its mouth hanging far down */
  const sleeveMat = () => airMat(`uniform vec3 uDn;uniform float uSw;varying vec3 vN,vV;varying vec2 vU;
    vec3 S(vec2 u){float a=u.x*6.2831853,s=u.y,c=cos(a),n=sin(a),R=mix(.5,1.02,s),lo=max(0.,-n),D=pow(lo,.75)*(s*s*3.1+.25*s);float f=.09*s*sin(a*8.+s*3.+uT*3.);
      vec3 p=vec3(c*(R*.8+f)*(1.-.35*lo*s),n*(R*.72+f),s*4.9-2.4);p+=uDn*D;float k=D*.5;p.x+=sin(uT*6.+s*4.+D*1.5)*.13*k;p.z+=uSw*k*.8+sin(uT*4.6+c*2.+D)*.1*k-lo*s*.5;return p;}
    void main(){vU=uv;vec3 p=S(uv),q=S(uv+vec2(.01,0.)),r=S(uv+vec2(0.,.01));vN=normalize(normalMatrix*cross(q-p,r-p));vec4 m=modelViewMatrix*vec4(p,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
    `varying vec3 vN,vV;varying vec2 vU;uniform float uA;void main(){vec3 n=normalize(vN),v=normalize(vV);if(!gl_FrontFacing)n=-n;${SUNV}float f=1.-abs(dot(n,v)),r=pow(f,1.7),d=dot(n,sL)*.5+.5,a=fbm(vec2(vU.x*22.,vU.y*3.-uT*1.8)),b=fbm(vec2(vU.x*60.+a*3.,vU.y*5.-uT*3.));
      vec3 c=mix(vec3(.006,.10,.066),vec3(.17,.52,.32),d*d);c=mix(c,vec3(1.1,1.2,.9),r*r*.7+smoothstep(.47,.64,a*.5+b*.5)*.28*d);c*=.55+.6*d;float al=.52+.3*r+.14*smoothstep(.42,.66,a*.55+b*.5);
      float h=smoothstep(.89,.895,vU.y);if(h>0.){float y=(vU.y-.89)/.11,x=vU.x*34.,g=abs(fract(x+step(.5,fract(y*2.))*.5)-.5)+abs(fract(y*2.)-.5),w=smoothstep(.06,.02,abs(g-.36))*.75+smoothstep(.07,.03,abs(y-.05))+smoothstep(.07,.03,abs(y-.95));c=mix(vec3(.012,.15,.085),vec3(1.05,.70,.24),clamp(w,0.,1.))*(.4+.8*d);al=mix(al,.9,h);} // brocade: gold lozenges on green
      float e=smoothstep(.0,.5,vU.y+(a-.5)*.7);float k=clamp(al,0.,1.)*e*uA*lens(vV.z)*smoothstep(0.,.25,uA*1.25-b*.9+.25);if(k<.004)discard;gl_FragColor=vec4(c*k,k);}`, { uA: { value: 0 }, uDn: { value: V(0, -1, 0) }, uSw: { value: 0 } });

  /* ---------- the four fronts of wind. uF[i] = how far, how strong, age, on; uO[i] = where the caster stood ---------- */
  const BEATC = [['#f0ffdc', '#0f8a44'], ['#fff0c4', '#7d7424'], ['#d2fff2', '#0f5a58'], ['#fff6cf', '#b3861f']]; // light and body colour of each beat
  function ribbonGeo(low) { // aR = direction, height, width, seed; aQ = length, size of the curl, its turns, roll; aB = how far behind the front, and which way it curls: 0 forward like a breaker, 1 sideways like a scroll
    return geo('fanwind' + low, () => { const P = [], R = [], Q = [], B = [], I = [], nu = low ? 40 : 72, nv = low ? 2 : 4; let sd = 1, id = 0; const r = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };
      const lay = (b, n, f) => { for (let i = 0; i < n; i++) { const g = 1 + b * .13, u = n > 1 ? (i + .5) / n * 2 - 1 : 0, [th, hi, w, len, cr, tn, ro, back, m] = f(u + r(-.5, .5) / n, i, g), base = P.length / 3, seed = id++ * .618 % 1; for (let j = 0; j <= nu; j++) { const t = j / nu, U = t < .4 ? t / .4 * .62 : .62 + (t - .4) / .6 * .38; for (let k = 0; k <= nv; k++) { P.push(U, k / nv * 2 - 1, b); R.push(th, hi, w, seed); Q.push(len, cr, tn, ro); B.push(back, m); } } for (let j = 0; j < nu; j++) for (let k = 0; k < nv; k++) { const q = base + k + j * (nv + 1); I.push(q, q + nv + 1, q + 1, q + 1, q + nv + 1, q + nv + 2); } } };
      (low ? [[3, 2, 1, 2], [3, 4, 1, 2], [4, 4, 2, 2], [4, 4, 3, 3]] : [[5, 4, 3, 5], [6, 6, 3, 5], [6, 6, 5, 6], [8, 8, 6, 8]]).forEach(([a, c, h, t], b) => {
        lay(b, a, (u, i, g) => [u * .46, r(.08, .25), r(.75, 1.25) * g, r(5, 8), r(.42, .7) * g, r(1.1, 1.5), r(-.15, .15), r(0, 1), 0]); // breakers along the ground
        lay(b, c, (u, i, g) => [(u < 0 ? -1 : 1) * r(.24, .47), r(.5, 1.7), r(.3, .55) * g, r(6, 10), r(.8, 1.35) * g, r(1.35, 1.8), r(.55, .95), r(0, 3.5), 1]); // scrolls opening to both sides: the middle stays clear
        lay(b, h, (u, i, g) => [u * .4, r(2.7, 3.7), r(.32, .55) * g, r(6, 11), r(.6, 1) * g, r(1.2, 1.7), r(.4, .9), r(.5, 4), 1]); // streamers over their heads
        lay(b, t, (u) => [u * .5, r(.3, 3), r(.05, .11), r(5, 11), r(.3, 1), r(1, 2), r(-1, 1), r(0, 4), r() < .5 ? 1 : 0]); }); // threads
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 4)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 2)); g.setIndex(I); return g; });
  }
  const ribbonMat = (U) => airMat(`attribute vec4 aR,aQ;attribute vec2 aB;uniform vec4 uF[4];uniform vec2 uO[4];varying vec3 vN,vV;varying vec4 vF;varying float vB;
    vec3 W(float u,float F){float s=min(u/.62,1.),c=max(0.,(u-.62)/.38),r=aQ.y,m=aB.y,f=F-aB.x,R=f-r*(1.-m)-(1.-s)*min(aQ.x,max(f,0.)*.8),ph=c*aQ.z*6.2831853,q=r*(1.-c*.82),L=m*r*1.4*s*s*s;
      float y=aR.y+sin(u*6.+aR.w*17.-uT*9.)*.12;if(c>0.){float h=q*sin(ph);R+=h*(1.-m)+m*r*.8*c;L+=h*m;y+=r-q*cos(ph);}R=max(R,.5);y+=(1.-smoothstep(.5,8.,R))*3.; // it falls from the fan, runs along the ground, and curls over at the front
      float th=aR.x*(.55+.45*smoothstep(0.,5.,R))+.04*sin(u*5.+aR.w*23.-uT*4.)+c*c*.07*sign(aR.x)*(1.-m),S=sin(th),K=cos(th);L*=aR.x<0.?-1.:1.;return vec3(S*R+K*L,max(y,.1),K*R-S*L);}
    void main(){int b=int(position.z+.5);vec4 f=uF[b];if(f.y<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}float u=position.x,v=position.y,c=max(0.,(u-.62)/.38);
      vec3 p=W(u,f.x),T=normalize(W(u+.006,f.x)-W(u-.006,f.x)+vec3(0.,0.,1e-4)),a=normalize(mix(vec3(cos(aR.x),0.,-sin(aR.x)),vec3(sin(aR.x),0.,cos(aR.x)),aB.y*smoothstep(.5,.74,u))),l=normalize(a-T*dot(a,T)),n=cross(T,l);float ro=aQ.w+sin(u*4.+aR.w*9.+uT*3.)*.3;vec3 B=l*cos(ro)+n*sin(ro),N=cross(T,B);
      float w=aR.z*smoothstep(0.,.4,u)*(1.-.72*c*c);p+=B*v*w+N*(v*v-.4)*w*.34;vF=vec4(u,v,aR.w,f.y*smoothstep(0.,.3,u)*smoothstep(.6,2.4,length(p.xz)));p.xz+=uO[b];vN=normalize(normalMatrix*normalize(N-B*v*.7));vB=position.z;vec4 m=modelViewMatrix*vec4(p,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
    `uniform vec3 cA[4],cB[4];varying vec3 vN,vV;varying vec4 vF;varying float vB;void main(){int b=int(vB+.5);vec3 A=cA[0],B=cB[0];if(b==1){A=cA[1];B=cB[1];}else if(b==2){A=cA[2];B=cB[2];}else if(b==3){A=cA[3];B=cB[3];}vec3 n=normalize(vN),v=normalize(vV);if(!gl_FrontFacing)n=-n;${SUNV}float d=dot(n,sL)*.5+.5,e=abs(vF.y),f=1.-abs(dot(n,v));
      float a=fbm(vec2(vF.y*1.6+vF.z*31.,vF.x*3.-uT*2.8)),k=fbm(vec2(vF.y*13.+vF.z*13.,vF.x*2.6-uT*4.4)),s=smoothstep(.34,.66,a*.5+k*.55),l=smoothstep(.87,.93,e)*smoothstep(1.,.97,e);
      vec3 c=mix(B*(.12+.85*d*d),A*(.42+.75*d),clamp(s*s*.62*d+l*.95+pow(f,4.)*.3,0.,1.));float al=.44+.22*s+.2*f+l*.3;al*=smoothstep(1.,.97,e)*(.72+.5*smoothstep(.5,.75,vF.x));float q=clamp(al,0.,.92)*clamp(vF.w,0.,1.)*lens(vV.z);if(q<.004)discard;gl_FragColor=vec4(c*q,q);}`, Object.assign({ cA: { value: BEATC.map(q => HC(q[0], 1.15)) }, cB: { value: BEATC.map(q => HC(q[1], .8)) } }, U));
  /* what the wind does to the ground: a wall of dust at the front, combed lines behind it. It covers exactly the cone that hurts */
  const sheetMat = (U) => airMat('varying vec3 p;varying float z;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}',
    `varying vec3 p;varying float z;uniform vec4 uF[4];uniform vec2 uO[4],uC;uniform float uW;void main(){float al=0.,wk=0.;vec3 c=vec3(0.);for(int i=0;i<4;i++){vec4 f=uF[i];if(f.w<=0.)continue;vec2 q=p.xz-uO[i];float r=length(q),t=atan(q.x,q.y),fi=float(i),d=f.x-r;float in_=smoothstep(0.,.03,uC.y-abs(t))*smoothstep(uC.x+.3,uC.x-.4,r)*smoothstep(.8,2.,r);
        float n=fbm(vec2(t*34.+fi*5.,r*.42-uT*3.)),m=fbm(vec2(t*90.+fi*3.,r*.9-uT*5.)),g=smoothstep(-.2,.35,d+n*.9-.4),st=smoothstep(.42,.66,n*.6+m*.45);
        float a=(g*exp(-max(d,0.)*.75)*(.25+.5*n)+g*exp(-max(d,0.)*.2)*st*.42)*f.y*in_;float ed=smoothstep(.022,.004,abs(uC.y-.012-abs(t)))*smoothstep(uC.x,uC.x-1.,r)*smoothstep(1.2,3.,r)*g*f.y*.55;vec3 k=mix(vec3(.60,.62,.42),vec3(1.05,1.08,.84),st);if(i==1)k*=vec3(1.05,.9,.62);if(i==2)k*=vec3(.62,.85,.85);k=mix(k,vec3(1.2,1.1,.6),ed);a=max(a,ed);c=mix(c,k,a);al=al+(1.-al)*a;wk=max(wk,in_*step(0.,d));}
      vec2 q=p.xz-uO[0];float t=atan(q.x,q.y),r=length(q),w=smoothstep(.52,.6,fbm(vec2(t*60.,r*.22)))*wk*uW*.24;c=mix(c,vec3(.8,.82,.6),w*(1.-al));al=max(al,w);al*=lens(z);if(al<.004)discard;gl_FragColor=vec4(c*al,al);}`, Object.assign({ uW: { value: 0 }, uC: { value: new THREE.Vector2(16, .62) } }, U));

  /* ---------- the two dragons ---------- */
  function dragonGeo(low) {
    return geo('fandragons' + low, () => { const h = piece('fandragon'), P = [], N = [], F = [], I = [], hp = h.attributes.position, hn = h.attributes.normal, hm = h.attributes.mre, H = 1.75; for (let i = 0; i < hp.count; i++) { P.push(hp.getX(i) * H, hp.getY(i) * H, hp.getZ(i) * H); N.push(hn.getX(i), hn.getY(i), hn.getZ(i)); F.push(Math.atan2(hp.getX(i), hp.getY(i)) / TAU, hm.getX(i), hm.getZ(i) > 1 ? 1.6 : 0); } for (const i of h.index.array) I.push(i);
      const nz = low ? 34 : 72, na = low ? 7 : 12, BL = 14, rad = s => .56 * smooth(s * 9 + .5) * Math.pow(1 - s, .7) + .02, b = P.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= na; i++) { const s = j / nz, a = i / na * TAU, r = rad(s), x = Math.sin(a), y = Math.cos(a); P.push(x * r, y * r + .1, -.2 - s * BL); N.push(x, y, 0); F.push(i / na, 0, 0); } for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const q = b + i + j * (na + 1); I.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); }
      const strip = (c, n) => { for (let j = 0; j < n; j++) { const q = c + j * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }, fin = (x, y, w0) => { const c = P.length / 3; for (let j = 0; j <= nz; j++) { const s = j / nz, r = rad(s), k = w0 * (.35 + .65 * Math.abs(((j / 3) % 1) * 1.6 - .2)) * Math.pow(1 - s, .4) * smooth(s * 14); for (const e of [0, 1]) { P.push(x * (r + e * k), y * (r + e * k) + .08, -.2 - s * BL - e * .4); N.push(y, -x, 0); F.push(e * .3 + .1, 0, e * .12); } } strip(c, nz); }; fin(0, 1, .95); fin(.8, -.6, .4); fin(-.8, -.6, .4);
      for (const s of [-1, 1]) { const c = P.length / 3, n = low ? 12 : 26; for (let j = 0; j <= n; j++) { const q = j / n, x = s * (.26 + Math.sin(q * 2.6) * 1.4), y = .15 + Math.sin(q * 5) * .5, z = 1.8 + Math.sin(q * 1.4) * .5 - q * q * 5; for (const e of [-1, 1]) { P.push(x, y + e * .07 * (1 - q), z); N.push(0, .3, 1); F.push(.2, 1, 0); } } strip(c, n); } // whiskers
      const n0 = P.length / 3, S = new Float32Array(n0 * 2).fill(1, 0, n0).fill(-1, n0), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.concat(P), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N.concat(N), 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F.concat(F), 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); g.setIndex(I.concat(I.map(i => i + n0))); return g; });
  }
  const dragonMat = (pre) => airMat(`attribute vec3 aF;attribute float aS;uniform float uQ;varying vec3 vN,vV;varying vec4 vF;varying float vA;
    vec3 D(float q){q=max(q,-2.);float s=aS,k=max(0.,q-15.),r=1.2+q-k*.35,t=s*(.5+.05*sin(q*.55)),h=1.05*smoothstep(-1.,5.,q),a=q*.5+1.2;
      vec3 p=vec3(sin(t)*r+s*1.6*(1.-smoothstep(0.,7.,q)),2.5+2.6*(1.-smoothstep(-1.,7.,q))+.4*sin(q*.5),cos(t)*r);p.x+=cos(a)*h*s;p.y+=sin(a)*h*.8;p.y+=k*k*.085+k*.2;p.x*=1.-.75*smoothstep(15.,27.,q);p.y=max(p.y,1.);return p;} // down the edge of the cone, coiling, then up into the cloud
    void main(){float q=uQ+position.z;vec3 c=D(q),T=normalize(D(q+.15)-D(q-.15)),X=normalize(cross(vec3(0.,1.,0.),T)),Y=cross(T,X),p=c+X*position.x+Y*position.y,n=X*normal.x+Y*normal.y+T*normal.z;vN=normalize(normalMatrix*n);vF=vec4(position.z,aF.x,aF.y,aF.z);vA=smoothstep(-.3,1.6,q)*(1.-smoothstep(23.,30.,q));vec4 m=modelViewMatrix*vec4(p,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}`, pre ? PRE : GLASS, { uA: { value: 0 }, uQ: { value: -9 }, uSc: { value: 2.1 }, uK: { value: .66 } }, pre ? SOLID : {});

  /* ---------- the storm: a rolling shelf of cloud, lightning, and at last the sun through it ---------- */
  function cloudGeo(low) {
    return geo('fancloud' + low, () => { const n = low ? 13 : 30, P = [], C = [], S = [], b = new THREE.IcosahedronGeometry(1, low ? 2 : 4).attributes.position; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, lay = i % 3, c = [u * .74, [0, 2.2, 4.4][lay] + hash3(i, 1, 2) * 1.4 + u * u * 1.5, [6.3, 7.9, 8.7][lay] + hash3(i, 5, 2) * .9, [1.75, 2.1, 1.7][lay] * (.75 + hash3(i, 3, 9) * .5)]; for (let j = 0; j < b.count; j++) { P.push(b.getX(j), b.getY(j), b.getZ(j)); C.push(...c); S.push(i * .37); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); return g; });
  }
  const cloudMat = () => airMat(`attribute vec4 aC;attribute float aS;uniform float uR,uO,uGr;varying vec3 vN,vV,vP,vW;void main(){vec3 d=normalize(position);float b=sin(d.x*4.+aS*19.+uT*2.6)*sin(d.y*4.6+aS*7.-uT*2.)+.6*sin(d.z*7.+aS*5.+uT*1.6)*sin(d.x*8.-aS)+.35*sin(d.y*13.+aS*3.)*sin(d.z*12.+uT);
      float th=aC.x*(1.+uO*1.5)+uO*.35*sign(aC.x),R=max(1.5,uR-aC.y)+uO*3.;vec3 c=vec3(sin(th)*R,aC.z*(.45+.55*uGr)+uO*3.5,cos(th)*R),p=c+d*vec3(1.45,.78,1.1)*aC.w*uGr*(1.+.17*b)*(1.+uO*.6);vP=p;vW=d;vN=normalize(normalMatrix*(d+.25*vec3(sin(d.z*9.+aS),sin(d.x*9.),sin(d.y*9.+aS))));vec4 m=modelViewMatrix*vec4(p,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
    `varying vec3 vN,vV,vP,vW;uniform float uA,uO;uniform vec4 uL[2];void main(){vec3 n=normalize(vN),v=normalize(vV);float f=dot(n,v);if(f<0.)discard;${SUNV}float a=fbm(vP.xy*.55+vP.z*.3-uT*.25),b=fbm(vP.zy*1.5+vP.x*.8+uT*.4),w=a*.6+b*.45,al=smoothstep(.16,.62,f*(.45+w)-uO*.55);
      float d=clamp(dot(n,sL)*.55+.45,0.,1.),h=vW.y*.5+.5;vec3 c=mix(vec3(.030,.055,.058),vec3(.40,.50,.44),pow(d*.5+h*.5,2.)*(.5+w));c=mix(c,vec3(1.25,1.05,.6),uO*.7*d);for(int i=0;i<2;i++){vec3 q=vP-uL[i].xyz;c+=vec3(.62,1.,.86)*uL[i].w*exp(-dot(q,q)*.10)*(.35+w*1.5);}
      float k=al*uA*.9*lens(vV.z);if(k<.004)discard;gl_FragColor=vec4(c*k,k);}`, { uA: { value: 0 }, uR: { value: 3 }, uO: { value: 0 }, uGr: { value: 0 }, uL: { value: [new THREE.Vector4(), new THREE.Vector4()] } }, { side: THREE.FrontSide });
  const BOLTS = 5, RAYS = 6;
  function boltGeo() { // each bolt: a trunk and three branches from the cloud to the ground; each ray: one long soft bar. All turn to face the lens
    return geo('fanbolt', () => { const P = [], Q = [], B = [], I = [], seg = (a, b, i, w0, w1) => { const c = P.length / 3; for (const [p, q, w, v] of [[a, b, w0, 0], [b, a, w1, 1]]) for (const s of [-1, 1]) { P.push(...p); Q.push(...q); B.push(i + v * .25, v ? -s : s, w, 1 - p[1]); } I.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); }, walk = (i, p, d, n, w) => { for (let j = 0; j < n; j++) { const h = hash3(i * 7, j, w * 31), g = hash3(j, i * 3, w * 17), q = [p[0] + (h - .5) * d[1], Math.max(0, p[1] - d[0] / n), p[2] + (g - .5) * d[1]], w1 = w * (1 - (j + 1) / n * .55); seg(p, q, i, w * (1 - j / n * .55), w1); if (w > .06 && (j === 2 || j === 4 || j === 7)) walk(i, q.slice(), [.32, d[1] * .9], 4, .035); p = q; } };
      for (let i = 0; i < BOLTS; i++) walk(i, [0, 1, 0], [1, .85], 9, .1); for (let i = 0; i < RAYS; i++) seg([0, 1, 0], [0, 0, 0], BOLTS + i, .55, 1.5); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g; });
  }
  const boltMat = () => airMat(`attribute vec3 aQ;attribute vec4 aB;uniform vec4 uB[${BOLTS + RAYS}];uniform vec3 uTo;varying vec4 vF;varying float z;vec3 W(vec3 p,vec4 b){return aB.x>${BOLTS - .5}?mix(b.xyz,uTo+vec3(b.x*.55,0.,floor(aB.x-${BOLTS}.)*.9-2.),1.-p.y):vec3(b.x+p.x,p.y*b.z,b.y+p.z);}
    void main(){int i=int(aB.x+.5);vec4 b=uB[i];if(b.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}bool r=aB.x>${BOLTS - .5};vec4 p=modelViewMatrix*vec4(W(position,b),1.),q=modelViewMatrix*vec4(W(aQ,b),1.);vec3 d=normalize(q.xyz-p.xyz),s=normalize(cross(d,normalize(p.xyz)));p.xyz+=s*aB.y*aB.z*(r?1.:1.7);vF=vec4(aB.y*(fract(aB.x)>.1?-1.:1.),r?1.:0.,aB.w,b.w);z=-p.z;gl_Position=projectionMatrix*p;}`,
    `varying vec4 vF;varying float z;void main(){float e=min(1.,abs(vF.x)),al,k;vec3 c;if(vF.y>.5){al=pow(1.-e,1.6)*vF.w*.30*smoothstep(1.,.65,vF.z)*smoothstep(0.,.08,vF.z);c=vec3(1.35,1.02,.45);k=.4;}else{float o=smoothstep(.5,.3,e);al=(o+pow(1.-e,2.)*.4)*vF.w;c=mix(vec3(.25,.95,.75),vec3(2.4,2.6,2.3),o);k=.5;}al*=lens(z);if(al<.003)discard;gl_FragColor=vec4(c*al,al*k);}`, { uB: { value: Array.from({ length: BOLTS + RAYS }, () => new THREE.Vector4()) }, uTo: { value: V(0, 0, 13) } });
  /* weather over the whole sky: gathers with each beat, and the last beat blows a hole in it */
  const skyMat = () => airMat('varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec3 d;uniform float uS,uH,uW;uniform vec3 uD;uniform vec2 uL;void main(){vec3 v=normalize(d);float y=v.y;if(y<.0)discard;vec2 p=v.xz/(y+.24);p-=uD.xz*uW;float n=fbm(p*.9+7.)*.55+fbm(p*2.3+3.)*.3+fbm(p*6.1)*.17,m=fbm(p*.9+7.+skD.xz*.35)*.55+fbm(p*2.3+3.+skD.xz*.25)*.3+.085;
      float cv=smoothstep(.66-uS*.50,.80-uS*.32,n),al=cv*min(1.,uS*1.15)*smoothstep(0.,.05,y)*(.55+.45*smoothstep(0.,.25,y)),l=clamp((n-m)*4.+.42,0.,1.),a=acos(clamp(dot(v,normalize(uD+vec3(0.,.22,0.))),-1.,1.));vec3 c=mix(vec3(.05,.085,.09),vec3(.46,.55,.48),l*l);
      if(uH>0.){float e=uH*2.1+(n-.5)*.9*smoothstep(0.,.3,uH),o=smoothstep(e,e+.22,a);c+=vec3(1.9,1.25,.5)*smoothstep(e+.42,e+.1,a)*o*(.3+l)*(1.-uH*.6);al*=o*(1.-smoothstep(.55,1.,uH));}
      c+=vec3(.55,.95,.85)*uL.x*smoothstep(.75,.2,a)*(.15+l);if(al<.004)discard;gl_FragColor=vec4(c*al,al);}`, { uS: { value: 0 }, uH: { value: 0 }, uW: { value: 0 }, uD: { value: V(0, 0, -1) }, uL: { value: new THREE.Vector2() } }, { side: THREE.BackSide });

  /* ---------- what it carries: leaves, chips of paving, torn banners ---------- */
  const leafG = () => geo('fanleaf', () => { const g = new THREE.PlaneGeometry(1, 1, 4, 6), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const u = P.getX(i) * 2, v = P.getY(i) + .5, w = Math.pow(Math.sin(Math.PI * Math.min(1, v * .93 + .05)), .8) * .36; P.setXYZ(i, u * w, v - .5, Math.abs(u) * .13 + (v - .5) ** 2 * .5); const k = Math.abs(u) < .1 ? 1.6 : 1 - .25 * Math.abs(u); C.push(k, k, k * .9); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; });
  const chipG = () => geo('fanchip', () => { const g = new THREE.BoxGeometry(1, .26, .8, 2, 1, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), h = hash3(x * 3, y * 7, z * 5) - .5; P.setXYZ(i, x * (1 - .2 * (z > 0)) + h * .22, y + h * .1, z + (hash3(z, x, y) - .5) * .25); } const q = g.toNonIndexed(); q.computeVertexNormals(); return q; });
  const ragG = () => geo('fanrag', () => { const g = new THREE.PlaneGeometry(1, 2.6, 6, 16), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), v = .5 - P.getY(i) / 2.6, torn = v > .82 ? (v - .82) / .18 : 0; P.setXYZ(i, x * (1 - .12 * v), P.getY(i) + torn * .55 * hash3(Math.round(x * 6), 2, 3), 0); C.push(...(Math.abs(x) > .4 || v < .06 ? [.85, .56, .16] : Math.abs(Math.hypot(x, (v - .42) * 2.6) - .25) < .06 ? [.9, .75, .4] : [.46, .055, .04])); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; });
  const ragMat = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .75 }); m.onBeforeCompile = s => { LIT(s); s.uniforms.uT = FXT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float d=.5-position.y/2.6,a=uT*13.+instanceMatrix[3].x*2.;transformed.z+=(sin(a+d*7.+position.x*2.)*.34+sin(a*.6+d*3.)*.3)*(.25+d);transformed.x+=sin(a*.8+d*5.)*.14*d;}'); }; m.customProgramCacheKey = () => 'fanrag'; return m; };
  const LEAFC = ['#5f9a34', '#86b843', '#2f7a34', '#c2b24a', '#d9c46a', '#3f8f3c'].map(h => new THREE.Color(h)), tA = V(), tB = V(), tC = V(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), m4 = new THREE.Matrix4(), eA = new THREE.Euler();
  /* arm and wrist, in radians, at chosen moments: slow back, fast forward */
  const KEYS = (() => { const k = [[-.4, -.1, .8], [-.17, -.14, .74], [-.06, -.68, .04]]; for (let i = 0; i < 4; i++) { const t = i * BEAT, f = 1 + i * .07; k.push([t + .025, .13 * f, .86 * f], [t + .06, .16 * f, .95 * f]); if (i < 3) k.push([t + .16, -.68 - i * .08, .04 - i * .05]); } k.push([1.05, .1, .8], [9, .02, .72]); return k; })();
  const pose = t => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] < t) i++; const a = KEYS[i], b = KEYS[i + 1], q = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), e = b[1] > a[1] + .5 ? q * q * (1.6 - .6 * q) : smooth(q); return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; };

  class FanStage {
    constructor(F) {
      const low = F.low, add = (p, g, m, ro, o = {}) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = ro; Object.assign(q, o); p.add(q); return q; }; this.F = F; this.low = low; this.G = new THREE.Group(); this.G.name = 'ironfan';
      const A = this.A = new THREE.Group(), E = this.E = new THREE.Group(), H = this.H = new THREE.Group(), W = this.W = new THREE.Group(); E.rotation.order = 'YXZ'; H.position.z = 3; E.add(H); A.add(E); this.G.add(A, W); // A: at her feet, E: elbow, H: wrist, W: where the wind was sent from
      this.blade = makeBlade(low); this.bm = bladeMat(); this.B = add(H, this.blade.g, this.bm, 0, { castShadow: true });
      this.hm = handMat(false); this.hands = [add(H, piece('fanhand'), this.hm, 8)]; if (!low) { const p = handMat(true); p.uniforms.uW = this.hm.uniforms.uW; p.uniforms.uA = this.hm.uniforms.uA; this.hands.push(add(H, piece('fanhand'), p, 7.5)); }
      this.sm = sleeveMat(); this.sleeve = add(E, geo('fansleeve' + low, () => new THREE.PlaneGeometry(1, 1, low ? 26 : 60, low ? 14 : 34)), this.sm, 7);
      const U = this.U = { uF: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uO: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) } };
      this.sheet = add(W, sector(.6, 18, .74), sheetMat(U), 2); this.sheet.position.y = .085; this.wind = add(W, ribbonGeo(low), ribbonMat(U), 4.5); this.dm = dragonMat(); this.drag = add(W, dragonGeo(low), this.dm, 4.9); if (!low) { const p = dragonMat(true); p.uniforms.uQ = this.dm.uniforms.uQ; p.uniforms.uA = this.dm.uniforms.uA; this.drag.add(add(W, dragonGeo(low), p, 4.8)); }
      this.cm = cloudMat(); this.cloud = add(W, cloudGeo(low), this.cm, 4.2); this.lm = boltMat(); this.bolt = add(W, boltGeo(), this.lm, 6.5); this.ym = skyMat(); this.sky = add(this.G, geo('fansky', () => new THREE.SphereGeometry(230, 32, 12, 0, TAU, 0, Math.PI * .52)), this.ym, -1);
      const nl = low ? 80 : 210, nc = low ? 16 : 46, nr = low ? 4 : 7, inst = (g, m, n, sh) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.castShadow = !!sh && !low; this.G.add(q); return [q, Array.from({ length: n }, () => ({ l: 0 })), 0]; }, std = o => new THREE.MeshStandardMaterial(o);
      this.bits = [inst(leafG(), std({ vertexColors: true, side: THREE.DoubleSide, roughness: .55, emissive: '#16300c', emissiveIntensity: .5 }), nl), inst(chipG(), std({ color: '#b9ae98', roughness: .9 }), nc, 1), inst(ragG(), ragMat(), nr, 1)];
      for (let i = 0; i < nl; i++) this.bits[0][0].setColorAt(i, LEAFC[0]); for (let i = 0; i < nc; i++) this.bits[1][0].setColorAt(i, tint1.setScalar(.55 + .5 * hash3(i, 1, 1))); this.x = this.z = this.d = 0; this.hide();
    }
    hide() { this.busy = false; this.G.visible = false; for (const [m, L] of this.bits) { L.forEach(p => p.l = 0); m.count = 0; } }
    free() { this.F.scene.remove(this.G); this.blade.g.dispose(); this.G.traverse(q => { if (q.isInstancedMesh) q.dispose(); if (q.material) q.material.dispose(); }); } // shared shapes stay in GEO, as every piece does

    /* she draws the leaf: u is the caster, d the heading, T the moment (-.4 at the very start) */
    begin(u, d, T) {
      const over = OPT.cam === 'over', own = sim.player === u; Object.assign(this, { busy: true, u, d, T, age: 0, fired: false, cancel: 0, end: 0, beats: 0, home: 0, homeDone: 0, bv: 0, S: Math.sin(d), K: Math.cos(d), aL: null, tear: 0, dark: 0, gust: 0, bolts: [], org: null, R: 16, half: .62 }); // from overhead the fan is smaller and stands beside the lane, so it hides nobody
      this.lean = over ? .32 : .7; this.E.position.set(over ? 4.3 : own && HH > W ? 1.7 : 3.4, over ? 2.3 : 3.7, over ? -1.8 : -.9); this.E.scale.setScalar(over ? .58 : 1); this.blade.S.bend = 0; this.bm.userData.U.uDis.value = 0; this.B.castShadow = true; this.B.visible = false;
      for (const f of this.U.uF.value) f.set(0, 0, 0, 0); for (const b of this.lm.uniforms.uB.value) b.w = 0; const D = this.dm.uniforms, C = this.cm.uniforms, Y = this.ym.uniforms; D.uQ.value = -9; D.uA.value = C.uA.value = C.uO.value = Y.uS.value = Y.uH.value = Y.uW.value = this.sheet.material.uniforms.uW.value = 0; for (const l of C.uL.value) l.w = 0; Y.uL.value.set(0, 0); Y.uD.value.set(this.S, 0, this.K);
      for (const [m, L] of this.bits) { L.forEach(p => p.l = 0); m.count = 0; } this.place(1); this.far = clamp(near(this.x, this.z) * 1.8, 0, 1); this.W.position.set(this.x, 0, this.z); this.W.rotation.y = d; this.G.position.y = 0; this.G.visible = true; if (!this.G.parent) this.F.scene.add(this.G);
    }
    place(k) { const v = views.get(this.u.id), P = v || this.u; this.x = lerp(this.x, P.x, k); this.z = lerp(this.z, P.z, k); this.A.position.set(this.x, 0, this.z); this.A.rotation.y = this.d; this.sky.position.set(this.x, -6, this.z); }
    at(l, s = 0) { return [this.x + this.S * l + this.K * s, this.z + this.K * l - this.S * s]; }
    fire(e) { this.fired = true; this.T = Math.max(this.T, 0); if (e.r) this.R = e.r; if (e.half) this.half = e.half; this.sheet.material.uniforms.uC.value.set(this.R, this.half); }

    /* a real blow has just landed: send the front that belongs to it */
    beat(e) {
      const F = this.F, k = clamp(e.k || 0, 0, 3), q = F.q, dx = e.x - this.W.position.x, dz = e.z - this.W.position.z; this.T = Math.max(this.T, k * BEAT); this.beats = Math.max(this.beats, k + 1); this.U.uO.value[k].set(dx * this.K - dz * this.S, dx * this.S + dz * this.K); this.U.uF.value[k].set(1.2, 1, 0, 1);
      const [bx, bz] = this.org = [e.x, e.z], spot = (r, a) => [bx + Math.sin(this.d + a) * r, bz + Math.cos(this.d + a) * r];
      for (let i = 0; i < [34, 30, 26, 44][k] * q; i++) { const a = rnd(-1, 1) * this.half * .95, r = Math.pow(rnd(), .7) * this.R * .85 + .8, [x, z] = spot(r, a); this.put(0, x, rnd(.1, 2.6), z, this.d + a, rnd(6, 16), rnd(1, 4.5), rnd(.32, .62), rnd(3.4, 5.6), r / 48); }
      if (k > 0) for (let i = 0; i < [0, 18, 14, 22][k] * q; i++) { const a = rnd(-1, 1) * this.half * .9, r = rnd(2.5, this.R * .9), [x, z] = spot(r, a); this.put(1, x, .1, z, this.d + a, rnd(6, 13), rnd(3, 7.5), rnd(.26, .7), rnd(1.6, 2.4), r / 48); }
      if (k > 0) for (let i = 0; i < 2; i++) { const a = (i ? 1 : -1) * rnd(.2, .5), r = rnd(3, 7), [x, z] = spot(r, a); this.put(2, x, rnd(1.5, 3), z, this.d + a, rnd(10, 15), rnd(3, 6), rnd(.8, 1.15), rnd(2.4, 3.2), r / 48); }
      if (world && world.fires) for (const f of world.fires) { const X = f[0] - bx, Z = f[2] - bz, r = Math.hypot(X, Z); if (r < 30 && Math.abs(angDiff(Math.atan2(X, Z), this.d)) < 1) for (let i = 0; i < 9 * q; i++) F.wait(r / 60 + i * .022, () => F.add.spawn(f[0], f[1] + rnd(.3), f[2], this.S * rnd(7, 15), rnd(.3, 1.4), this.K * rnd(7, 15), .42, .9, .12, F.col(i % 2 ? '#ff9a2a' : '#ffd070', 1.6), .9, 0, 0, 1.5)); } // flames lie down and stretch
      F.debris(...spot(4 + k * 2, 0), k * 5, 4 + k); F.kick([.38, .5, .7, 1.25][k] * Math.min(1, near(bx, bz))); if (k < 3) { const [x, z] = spot(5, 0); F.flash(x, 2.6, z, ['#d8ffb0', '#ffe2a0', '#a8fff0'][k], 26 + k * 10, .28, 15); }
      if (k === 2) for (let i = 0; i < (this.low ? 3 : BOLTS); i++) this.bolts.push({ i, t: .05 + i * .062, x: [-3.4, 3.1, .3, -5.6, 6][i], z: [9.5, 11.5, 14, 13.5, 8.6][i], on: 0 });
      if (k === 3) { this.tear = 1e-3; const [x, z] = spot(9, 0); F.flash(x, 6, z, '#ffe6a0', 95, .9, 34); }
    }
    /* add a body to the wind: kind 0 leaf, 1 chip, 2 rag */
    put(n, x, y, z, a, v, up, s, l, wait = 0) { const B = this.bits[n], p = B[1][B[2] = (B[2] + 1) % B[1].length]; Object.assign(p, { l: l + wait, L: l, x, y, z, vx: Math.sin(a) * v, vy: up, vz: Math.cos(a) * v, s, a: rnd(TAU), b: rnd(TAU), c: rnd(TAU), w: rnd(5, 13) * (Math.random() < .5 ? -1 : 1), ph: rnd(TAU), wait, still: 0 }); }
    /* each body is pushed by whichever front is passing it; when the wind stops, leaves rock down and lie still */
    carry(dt) {
      const f = this.U.uF.value, [ox, oz] = this.org || [this.x, this.z]; this.bits.forEach(([m, L], n) => { let c = 0; for (const p of L) {
        if (p.l <= 0) continue; p.l -= dt; if (p.wait > 0) { p.wait -= dt; continue; } const X = p.x - ox, Z = p.z - oz, r = Math.hypot(X, Z) || 1; let g = 0; if (Math.abs(angDiff(Math.atan2(X, Z), this.d)) < this.half + .3) for (let i = 0; i < 4; i++) { const q = f[i].x - r; if (f[i].y > 0 && q > -1 && q < 6) g = Math.max(g, f[i].y * (1 - Math.abs(q) / 6) * (1 + i * .15)); }
        const gx = X / r * g * 21, gz = Z / r * g * 21, e = 1 - Math.exp(-(n ? 3 : 3.4) * dt); if (n === 1) { p.vy -= 17 * dt; p.vx += gx * dt * 1.5; p.vz += gz * dt * 1.5; } else if (g > .02) { p.vx += (gx - p.vx) * e * 2; p.vz += (gz - p.vz) * e * 2; p.vy += (2.2 + 3 * Math.sin(p.ph) - p.vy) * e * g * 2; p.still = 0; } else { const sw = Math.sin(p.l * 3.1 + p.ph); p.vx += (sw * .9 * this.K - p.vx) * e * .8; p.vz += (-sw * .9 * this.S - p.vz) * e * .8; p.vy += (-1.15 + Math.abs(sw) * .75 - p.vy) * e * .8; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const fl = n === 1 ? p.s * .13 : .05; if (p.y < fl) { p.y = fl; if (n === 1) { p.vy *= -.3; p.vx *= .55; p.vz *= .55; p.w *= .4; } else { p.vy = 0; p.vx *= .8; p.vz *= .8; p.still = Math.min(1, p.still + dt * 5); } }
        const sp = Math.min(1, Math.hypot(p.vx, p.vy, p.vz) / 7), k = p.still; if (n === 1) { p.a += p.w * dt; p.b += p.w * .6 * dt; eA.set(p.a, p.c, p.b); } else { p.a += p.w * sp * dt * 1.3; p.b += p.w * .5 * sp * dt; const rk = Math.sin(p.l * 3.1 + p.ph); eA.set(lerp(lerp(-Math.PI / 2 + rk * .7, p.a % TAU, sp), -Math.PI / 2, k), 0, lerp(p.c + rk * .5, p.b, sp)); } qA.setFromEuler(eA);
        if (n === 2 && !k) { tA.set(p.vx, p.vy, p.vz).normalize(); qB.setFromUnitVectors(YD, tA); qA.slerp(qB, .75 * sp); } const s = p.s * Math.min(1, (p.L - p.l) * 9 + .15) * Math.min(1, p.l * 2.2); m.setMatrixAt(c, m4.compose(tB.set(p.x, p.y, p.z), qA, tA.setScalar(Math.max(.001, s)))); if (!n) m.setColorAt(c, LEAFC[(p.ph * 7 | 0) % LEAFC.length]); c++; }
        m.count = c; if (c) { m.instanceMatrix.needsUpdate = true; if (!n) m.instanceColor.needsUpdate = true; } });
    }

    step(dt) {
      const T = this.T += dt; this.age += dt; if (this.fired && !this.end) { if (this.beats >= 4) this.end = 1.22; else if (this.u.dead || T > BEAT * 3 + .3) this.end = T; } // she fell before the last beat: let go
      const out = clamp(this.cancel ? (this.cancel += dt) / .3 : this.end ? (T - this.end) / .62 : 0, 0, 1); this.place(1 - Math.exp(-14 * dt)); this.arm(T, dt, out); this.fronts(T, dt); this.weather(T, dt); this.carry(dt);
      if (!this.fired && !this.cancel) this.gather(T); if (this.cancel ? this.cancel > .8 : T > 5.6) this.hide();
    }
    /* the arm, the hand, the fan */
    arm(T, dt, out) {
      const F = this.F, S = this.blade.S, a = pose(T), w = pose(T - .016), sw = Math.sin(this.age * 2.1), E = this.E, H = this.H; E.rotation.set(a[0] + sw * .02, -.13, 0); H.rotation.set(w[1] + sw * .015, 0, this.lean + .05 * Math.sin(this.age * 1.7)); const ph = a[0] + w[1], om = this.aL === null ? 0 : (ph - this.aL) / Math.max(dt, 1e-3); this.aL = ph;
      for (let i = 0, h = dt / 3; i < 3; i++) { this.bv += ((-om * .062 * (om > 0 ? 1 : .7) - S.bend) * 1000 - this.bv * 34) * h; S.bend = clamp(S.bend + this.bv * h, -1.45, 1.1); } // the load bends it, and it springs back
      const st = ramp(T, -.34, -.14) * PLEATS / 2, rib = Math.min(1, (Math.floor(st) + smooth(st % 1)) / (PLEATS / 2)); S.open = SPAN * Math.max(.02, rib) * (this.cancel ? 1 - .9 * out : 1); S.t = this.age; S.fl = .35 + Math.min(1.4, Math.abs(om) * .09); S.twist = .1 * Math.sin(this.age * 3) + S.bend * .1;
      this.B.visible = T > -.36 && out < 1; this.B.scale.setScalar(Math.max(.001, lerp(.05, 1, ramp(T, -.37, -.19)) * (this.cancel ? 1 - out : 1))); E.updateWorldMatrix(true, true); H.getWorldQuaternion(qA).invert(); S.hang.set(-this.S * om * .02, -1, -this.K * om * .02).normalize().applyQuaternion(qA); if (this.B.visible) this.blade.run();
      const U = this.bm.userData.U; U.uDis.value = this.cancel ? 0 : out; U.uG.value = Math.max(.9 * (1 - ramp(T, -.3, .02)), Math.max(0, om) * .012); if (out > .35) this.B.castShadow = false;
      const hA = ramp(T, -.39, -.22) * (1 - ramp(out, .15, 1)), M = this.sm.uniforms; this.hm.uniforms.uA.value = M.uA.value = hA; this.hm.uniforms.uW.value.setFromMatrix4(m4.makeRotationFromQuaternion(qB.copy(H.quaternion).invert())); this.hands.forEach((h, i) => { h.visible = hA > (i ? .75 : .01); }); this.sleeve.visible = hA > .01; M.uDn.value.set(0, -1, 0).applyQuaternion(E.getWorldQuaternion(qA).invert()); M.uSw.value += (clamp(-om * .07, -1, 1) - M.uSw.value) * Math.min(1, dt * 14);
      if (this.cancel) return; if (out > 0 && out < .9) for (let i = 0; i < (this.low ? 1 : 3); i++) { const j = (Math.random() * this.blade.leaf | 0) * 3, p = this.blade.p; tC.set(p[j], p[j + 1], p[j + 2]).applyMatrix4(this.B.matrixWorld); this.put(0, tC.x, tC.y, tC.z, rnd(TAU), rnd(.3, 1.6), rnd(-.2, .8), rnd(.34, .66), rnd(3, 4.4)); } // it goes back to leaves
      if (out > .85 && !this.home && !this.homeDone) this.home = .001; if (this.home) this.back(dt);
    }
    /* one bright leaf returns to her */
    back(dt) { const F = this.F, t = (this.home += dt) / .55, hx = this.x + this.S * .25, hz = this.z + this.K * .25; if (t >= 1 || this.u.dead) { this.home = 0; this.homeDone = 1; if (!this.u.dead) F.burst({ x: hx, z: hz, y: 1.72, n: 6, c: ['#eaffb0', '#ffe08a'], k: 1.8, sh: 'star', sp: 1.4, l: .4, s: .2 }); return; } const q = smooth(t), i = 1 - q, [cx, cz] = this.at(2.6, 1.6), x = lerp(cx, hx, q) + Math.sin(q * 7) * .5 * i, y = lerp(6, 1.72, q), z = lerp(cz, hz, q) + Math.cos(q * 7) * .5 * i; F.add.spawn(x, y, z, 0, .1, 0, .35, .34, .05, F.col('#c8f070', 1.6), .9, 0); F.nor.spawn(x, y, z, 0, 0, 0, .06, .4, .4, F.col('#8fd04a'), 1, 2, 0, 1, 0); }
    /* breath drawn in: a leaf leaves her lips, and the air of the lane is pulled to the hand */
    gather(T) {
      const F = this.F, q = clamp((T + .4) / .12, 0, 1), mx = this.x + this.S * .28, mz = this.z + this.K * .28; this.H.getWorldPosition(tA); if (q < 1) { const s = smooth(q), x = lerp(mx, tA.x, s), z = lerp(mz, tA.z, s), y = lerp(1.74, tA.y, s) + Math.sin(s * Math.PI) * .7; F.add.spawn(x, y, z, 0, 0, 0, .1, .5, .3, F.col('#d8ff8a', 1.7), .9, 0); F.nor.spawn(x, y, z, 0, 0, 0, .05, .3 + s * .5, .3 + s * .5, F.col('#7fd04a'), 1, 2); F.add.spawn(x, y, z, 0, .2, 0, .4, .16, .02, F.col('#ffe08a', 2), 1, 3); }
      for (let i = 0; i < (this.low ? 1 : 3); i++) { const a = this.d + rnd(-1.2, 1.2), r = rnd(3, 9), x = this.x + Math.sin(a) * r, z = this.z + Math.cos(a) * r, y = rnd(.1, 2), l = .28; F.nor.spawn(x, y, z, (tA.x - x) / l, (tA.y + 1 - y) / l, (tA.z - z) / l, l, .3, .12, F.col(i ? '#a8d060' : '#e8f0c0'), .9, i ? 2 : 1, 0, .2, 12); }
    }
    /* move the fronts and the dust they raise, the dragons, the shelf cloud, lightning and sunlight */
    fronts(T, dt) {
      const F = this.F, f = this.U.uF.value; for (let k = 0; k < 4; k++) { const v = f[k]; if (!v.w) continue; const t = v.z += dt, q = clamp(t / .4, 0, 1), R0 = v.x; v.x = 1.2 + (this.R - 1.2) * (1 - Math.pow(1 - q, 1.7)) + Math.max(0, t - .4) * 3; v.y = 1 - ramp(t, .4, [.72, .75, .8, 1.05][k]); if (v.y <= 0) { v.y = 0; if (t > 2.4) v.w = 0; continue; }
        if (q < 1 && k) { const n = [0, 5, 3, 4][k] * F.q, [ox, oz] = this.org; for (let i = 0; i < n; i++) { const a = this.d + rnd(-1, 1) * this.half * .95, r = lerp(R0, v.x, rnd()) - rnd(.6); F.nor.spawn(ox + Math.sin(a) * r, rnd(.15, .7), oz + Math.cos(a) * r, Math.sin(a) * 7, rnd(.6, 2.6), Math.cos(a) * 7, rnd(.55, 1), .7, rnd(1.8, 3), F.col(k === 2 ? (i % 2 ? '#7c8a80' : '#a8b09c') : i % 2 ? '#cdbb98' : '#e6dcc0'), .24, 1, 0, 2.6, .6); } } }
      const on = this.fired, whole = this.beats >= 4 || !this.end, D = this.dm.uniforms, sh = this.sheet.material.uniforms; if (on) { D.uQ.value = T * 23 - 1.5; D.uA.value = ramp(T, 0, .1) * (1 - ramp(T, 1.15, 1.5)) * (whole ? 1 : 1 - ramp(T, this.end, this.end + .25)); sh.uW.value = ramp(T, .2, .6) * (1 - ramp(T, 1.6, 3)); } this.drag.visible = D.uA.value > .01; this.wind.visible = f.some(v => v.y > 0); this.sheet.visible = on && T < 3.1;
      const C = this.cm.uniforms, t2 = this.beats > 1 ? T - BEAT : -1; if (t2 > 0) { C.uGr.value = ramp(t2, 0, .3); C.uR.value = 4 + 11.5 * (1 - Math.pow(1 - clamp(t2 / .55, 0, 1), 1.8)); C.uA.value = ramp(t2, 0, .16) * (1 - ramp(this.tear, .05, .5)) * (whole ? 1 : 1 - ramp(T, this.end, this.end + .4)); C.uO.value = this.tear ? 1 - Math.pow(1 - clamp(this.tear / .5, 0, 1), 2.2) : 0; } this.cloud.visible = t2 > 0 && C.uA.value > .01;
      const B = this.lm.uniforms.uB.value; let live = 0; for (const l of C.uL.value) l.w *= Math.exp(-dt * 13); for (const b of this.bolts) { b.t -= dt; const v = B[b.i]; if (b.t <= 0 && !b.on) { b.on = 1; v.set(b.x, b.z, 7.6, 1); C.uL.value[b.i % 2].set(b.x, 6.8, b.z, 1.5); const X = this.W.position.x + this.S * b.z + this.K * b.x, Z = this.W.position.z + this.K * b.z - this.S * b.x; F.burst({ x: X, z: Z, y: .3, n: 11, c: ['#d8fff0', '#7affd8'], k: 2, sp: 9, up: 1, l: .4, s: .26, sh: 'star', g: 12 }); F.decal('crack', X, Z, 1.5, F.col('#c8ffe8', 2), F.col('#3fd0a0', 1), 1.3, { add: false, y: .06 }); if (b.i < 2) F.flash(X, 2.5, Z, '#a8ffe6', 34, .2, 13); } if (b.on) { const q = -b.t / .17; v.w = q > 1 ? 0 : (q < .35 ? 1 : q < .5 ? .25 : 1.1) * (1 - q * q); } live += v.w; }
      if (this.tear) { this.tear += dt; const q = ramp(this.tear, .06, .4) * (1 - ramp(this.tear, .8, 1.9)); for (let i = 0; i < RAYS; i++) { const s = i / (RAYS - 1) * 2 - 1; B[BOLTS + i].set(s * 7 + Math.sin(i * 9) * 1.2, 17, 25 + Math.cos(i * 5) * 2, q * (.65 + .35 * Math.sin(i * 7 + this.age * 3))); } live += q; } this.bolt.visible = live > .005;
    }
    /* the sky, the daylight and the grass answer. dark = share of sunlight taken, gust = how hard the arena's grass leans; a cast far from the player leaves his sky alone */
    weather(T, dt) {
      const Y = this.ym.uniforms, C = this.cm.uniforms, c = this.cancel || (this.end && this.beats < 4), want = c ? 0 : T < 0 ? .22 * ramp(T, -.4, -.05) : [.36, .62, .9, 1.02][Math.max(0, this.beats - 1)]; Y.uS.value += (want * this.far - Y.uS.value) * (1 - Math.exp(-dt * (c ? 4 : 9))); if (this.tear) Y.uH.value = .16 * ramp(this.tear, 0, .14) + .30 * ramp(this.tear, .1, 1.1) + .54 * ramp(this.tear, .8, 2.2); Y.uW.value += dt * (.05 + this.beats * .22); Y.uL.value.x = Math.max(C.uL.value[0].w, C.uL.value[1].w) * .3; this.sky.visible = Y.uS.value > .01 && Y.uH.value < .999;
      this.dark = this.tear ? .55 * (1 - ramp(this.tear, 0, .3)) - .1 * ramp(this.tear, .1, .4) * (1 - ramp(this.tear, .7, 1.8)) : Y.uS.value * .6; if (this.tear) this.dark *= this.far; let g = 0; for (const v of this.U.uF.value) if (v.w) g = Math.max(g, (v.z < .5 ? 1 : 0) + v.y * .5); this.gust += ((T < 0 ? -.35 * ramp(T, -.4, -.2) : g * this.far * (.7 + this.beats * .12)) - this.gust) * (1 - Math.exp(-dt * (g ? 18 : 2.6)));
    }
  }
  const tint1 = new THREE.Color();

  /* ---------- kept on the FX object: the stages, and what they do to light and grass ---------- */
  const stageNew = F => { const L = F.fanS ||= []; let s = L.find(q => !q.busy); if (!s) L.push(s = new FanStage(F)); return s; }, stageOf = (F, id) => (F.fanS || []).find(s => s.busy && !s.warm && s.u.id === id && s.T < 1.4 && !s.cancel);
  const casting = u => u.hid === 'fan' && !u.dead && u.casting && u.casting.i === 3 && !u.D.ab[3].alt ? u.casting : null;
  /* light and wind belong to the arena, so only a share is added and the same share is taken back: others may do likewise */
  const lend = (F, k, gx, gz) => { let L = F.fanL; if (!L || L.w !== world) L = F.fanL = { w: world, k: 1, x: 0, z: 0 }; if (k !== L.k) { world.sun.intensity *= k / L.k; world.hemi.intensity *= (1 + (k - 1) * .85) / (1 + (L.k - 1) * .85); L.k = k; } const v = SH.wind.value; v.x += gx - L.x; v.y += gz - L.z; L.x = gx; L.z = gz; };
  function fanTick(F, dt) {
    if (F.fanSim !== sim) { F.fanSim = sim; F.fanC = {}; F.fanW = 0; for (const s of F.fanS || []) { s.warm = 0; s.hide(); } if (sim) F.fanW = sim.units.some(u => u.hid === 'fan') && !(F.fanS && F.fanS.length) ? 3 : 0; }
    if (sim) {
      if (F.fanW && !casting(sim.units.find(u => u.hid === 'fan') || {})) { if (--F.fanW === 2) piece('fanhand'); else if (F.fanW) piece('fandragon'); else { const s = stageNew(F); F.scene.add(s.G); s.G.visible = true; s.G.position.y = -80; s.warm = 3; s.busy = true; } } // built and compiled a step at a time while the arena is being shown
      for (const u of sim.units) if (u.hid === 'fan') { const c = casting(u); if (c && !F.fanC[u.id]) stageNew(F).begin(u, c.d ?? u.dir, -Math.min(WIND, c.t)); F.fanC[u.id] = !!c; } }
    const L = F.fanS; if (!L) return; let k = 1, gx = 0, gz = 0; for (let i = L.length - 1; i >= 0; i--) { const s = L[i]; if (s.warm) { if (!--s.warm) s.hide(); continue; } if (!s.busy) { if (L.length > 2) { s.free(); L.splice(i, 1); } else if (s.G.parent) F.scene.remove(s.G); continue; } if (!s.fired && !s.cancel && !casting(s.u)) s.cancel = .001; s.step(dt); if (s.busy) { if (Math.abs(s.dark) > Math.abs(1 - k)) k = 1 - s.dark; gx += s.S * s.gust * 7; gz += s.K * s.gust * 7; } }
    if (world) lend(F, k, gx, gz);
  }
  /* The gathering happens during her wind-up, before this ultimate has sent any event, so the stages watch for it each frame. */
  const update0 = FX.prototype.update; FX.prototype.update = function (dt, cam, h) { fanTick(this, dt); return update0.call(this, dt, cam, h); };

  /* F = FX, e = the event from sim.js */
  ULTS.fan = (F, e) => ({
    tempest() { let s = stageOf(F, e.u); if (!s) { const u = sim.units.find(q => q.id === e.u); if (!u) return; s = stageNew(F); s.begin(u, e.d, -.001); } s.fire(e); },
    fanbeat() { const s = stageOf(F, e.u); if (s) s.beat(e); }, // one front, drawn exactly where and when it hits
  });
}
