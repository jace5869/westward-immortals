/* ============================================================
   CAVE OF SILKEN WEBS. One vast limestone cave. Rock and the Spider
   Queen's lair lie to the west, water to the east: still pools beside the
   lane, then the hot spring where the seven sisters bathe, lit from below.
   Over the spring hangs the queen's palace, spun of silk, and one shaft of
   day falls past it onto the middle of the fight.
   ============================================================ */
const WEBS = {
  FOOT: [11, 1], PAL: [33, 0], ROOF: 40, // where the shaft of day lands, where the palace hangs, how high the cave is
  /* rooms cut into the rock: [x, z, radius, height of their floor] */
  NOOK: [[23, 36.5, 3.1, .5], [23, -36.5, 3.1, .5], [-1.9, 34.1, 1.7, .3], [-22, 16.6, 2.2, .5], [-22, -16.6, 2.2, .5]],
  warn: 0,
};
/* light that belongs to this cave: the glowing spring, the lit palace above it, and day thrown back from the floor.
   wbIn = inside the shaft of day. Every rock, web and floor stone asks these, so all colour comes from somewhere */
WEBS.glsl = `
const vec3 wbS=vec3(.4497,.7995,-.3967),wbF=vec3(11.,0.,1.),wbLake=vec3(.36,4.3,4.1),wbWarm=vec3(6.6,3.7,1.5),wbDay=vec3(2.6,3.1,3.4);
float wbIn(vec3 P){vec3 q=P-wbF;q-=wbS*dot(q,wbS);return smoothstep(6.6,5.2,length(q));}
vec3 wbGlow(vec3 P,vec3 N,float s){
  float zz=clamp((P.x-18.)*.8,3.,20.);vec3 a=vec3(clamp(P.x,24.,57.),-.6,clamp(P.z,-zz,zz))-P;float q=dot(a,a)+.05;a*=inversesqrt(q);
  vec3 c=wbLake*(.13+.87*max(0.,-a.y))*max(0.,dot(N,a)*(1.-s)+s)/(1.+q*.0042);
  a=vec3(33.,13.,0.)-P;q=dot(a,a)+.05;a*=inversesqrt(q);c+=wbWarm*max(0.,dot(N,a)*(1.-s)+s)/(1.+q*.0125);
  a=vec3(11.5,.6,1.)-P;q=dot(a,a)+.05;a*=inversesqrt(q);return c+wbDay*max(0.,dot(N,a)*(1.-s)+s)*(.25+.75*max(0.,.25-a.y))/(1.+q*.012);}
vec3 wbShine(vec3 P,vec3 R,float g){ // the same three, seen in something wet
  float n=mix(5.,90.,g*g);vec3 a=vec3(clamp(P.x+R.x*9.,24.,57.),1.,clamp(P.z+R.z*9.,-14.,14.))-P;float q=dot(a,a)+.05;a*=inversesqrt(q);
  vec3 c=wbLake*.12*pow(max(dot(R,a),0.),n*.5)/(1.+q*.004);a=vec3(33.,13.,0.)-P;q=dot(a,a);a*=inversesqrt(q);c+=wbWarm*.55*pow(max(dot(R,a),0.),n)/(1.+q*.0012);
  a=normalize(wbF+wbS*9.-P);return c+wbDay*.5*pow(max(dot(R,a),0.),n*.8);}`;
WEBS.swap = (q, a, b) => { if (!q.includes(a)) { WEBS.warn++; console.warn('webs: shader line not found:', a.slice(0, 50)); } return q.replace(a, () => b); };
/* teach a kit material this light: lamps get a direction (from the slope of the painted light) and wet stone a sheen */
WEBS.teach = (m, key, more) => {
  const f = m.onBeforeCompile, k = m.customProgramCacheKey.call(m), two = !LOW, shine = two || key === 'wbG'; m.onBeforeCompile = (s, r) => {
    f.call(m, s, r); let q = s.fragmentShader; if (!q.includes('float farShadow(vec3 w){')) return; q = WEBS.swap(q, 'float farShadow(vec3 w){', WEBS.glsl + '\nfloat farShadow(vec3 w){'); q = WEBS.swap(q, 'directLight.color*=liF_;', 'directLight.color*=liF_*wbB;'); q = WEBS.swap(q, 'float liF_=farShadow(liP_);', 'float wbB=wbIn(liP_),liF_=wbB>0.?farShadow(liP_):0.;'); q = WEBS.swap(q, 'float liF_=farShadow(liP_+', 'float wbB=wbIn(liP_),liF_=wbB<=0.?0.:farShadow(liP_+');
    q = WEBS.swap(q, 'irradiance+=liG_.rgb*liG_.rgb*22.*exp(-max(liP_.y-1.,0.)*.42);', `vec3 wbN=inverseTransformDirection(normal,viewMatrix);vec2 wbU=(liP_.xz-glB.xy)*glB.zw,wbE=1.8*glB.zw;
      vec2 wbD=vec2(0.);if(dot(liG_.rgb,vec3(1.))>.03)wbD=vec2(dot(texture2D(glT,wbU+vec2(wbE.x,0.)).rgb-texture2D(glT,wbU-vec2(wbE.x,0.)).rgb,vec3(1.)),dot(texture2D(glT,wbU+vec2(0.,wbE.y)).rgb-texture2D(glT,wbU-vec2(0.,wbE.y)).rgb,vec3(1.)));
      vec3 wbL=normalize(vec3(wbD.x,.16*clamp(2.6-liP_.y,-1.5,1.),wbD.y)+vec3(0.,1e-4,0.)),wbG=liG_.rgb*liG_.rgb*22.*exp(-max(liP_.y-2.,0.)*.3)*mix(1.,clamp(dot(wbN,wbL)*1.15+.4,.05,1.6),smoothstep(.02,.16,length(wbD)));
      irradiance+=wbG+wbGlow(liP_,wbN,.22);`);
    if (shine) q = WEBS.swap(q, '#include <aomap_fragment>', `{vec3 wN=inverseTransformDirection(normal,viewMatrix),wV=normalize(cameraPosition-liP_),wR=reflect(-wV,wN);float wg=clamp(1.-material.roughness,0.,1.),wF=(.04+.5*pow(1.-max(dot(wN,wV),0.),4.))*wg*(1.+wg);
      vec3 wS=wbShine(liP_,wR,wg);${two ? 'vec2 wU=(liP_.xz-glB.xy)*glB.zw+wR.xz*2.2*glB.zw;vec3 wT=texture2D(glT,wU).rgb;wS+=wT*wT*3.*smoothstep(.0,.5,wR.y)*exp(-max(liP_.y-2.,0.)*.3);' : ''}reflectedLight.directSpecular+=min(wS*wF*1.7,vec3(1.1));}\n#include <aomap_fragment>`);
    s.fragmentShader = more ? more(q, s) : q;
  }; m.customProgramCacheKey = () => k + key; return m;
};
/* flowstone: cream calcite over ochre and grey, streaked by the water that laid it down */
WEBS.stoneM = (tri, far) => {
  const b = KIT.mat({ tri }), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); m.onBeforeCompile = b.onBeforeCompile; const k = b.customProgramCacheKey(); m.customProgramCacheKey = () => k; m.envMapIntensity = .8; if (far) (m.defines ||= {}).WI_SOLID = ''; // always behind the fight: no need for the window round the hero
 
  return WEBS.teach(m, tri ? 'wbR' : 'wbK', tri && ((q) => {
    q = WEBS.swap(q, 'float gr=smoothstep(1.6,0.,kP.y', `vec2 wh=abs(kN.xz)/(abs(kN.x)+abs(kN.z)+.01);float up=1.-abs(kN.y),${LOW ? 'sq=wh.x>.5?kP.z:kP.x+7.,s1=texture2D(nzT,vec2(sq*.27,kP.y*.02)).r,s2=texture2D(nzT,vec2(sq*.95,kP.y*.06)).r' : 's1=texture2D(nzT,vec2(kP.z*.27,kP.y*.02)).r*wh.x+texture2D(nzT,vec2(kP.x*.27,kP.y*.02+.4)).r*wh.y,s2=texture2D(nzT,vec2(kP.z*.95,kP.y*.06)).r*wh.x+texture2D(nzT,vec2(kP.x*.95,kP.y*.06+.4)).r*wh.y'},bd=texture2D(nzT,vec2(kP.y*.37+s1*.4,.3)).r,run=smoothstep(.56,.70,s2)*up;
      diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.74,.69,.63),vec3(1.13,1.10,1.05),smoothstep(.3,.66,s1)),up*.8)*(.82+.32*bd)*(1.-.34*run);tN.b*=mix(1.1,.84,run);${LOW ? '' : 'float near_=smoothstep(26.,9.,length(vViewPosition));vec3 gk=vec3((wh.x>.5?kP.zy:kP.xy)*.55,4.);if(abs(kN.y)>.7)gk.xy=kP.xz*.55;vec4 gc=texture(mA,gk),gn=texture(mN,gk);diffuseColor.rgb*=mix(vec3(1.),gc.rgb*gc.rgb*2.3+.12,.62*near_);tN.b=mix(tN.b,max(tN.b,gn.b*.9),near_);'}
      float gr=smoothstep(1.6,0.,kP.y`);
    return LOW ? q : WEBS.swap(q, 'normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*1.15);}', `normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*1.1);
      float far_=length(vViewPosition),bk=smoothstep(42.,14.,far_);if(bk>0.){bool zy=wh.x>.5;vec2 c=zy?kP.zy:kP.xy;float e=.035+far_*.0022,ld=log2(max(1.,far_*.17));
        #define WBH(p) (textureLod(nzT,(p)*vec2(.40,.045),ld).r*.20+textureLod(nzT,(p)*vec2(1.25,.8)+.3,ld+1.4).r*.05)
        float h0=WBH(c),h1=WBH(c+vec2(e,0.)),h2=WBH(c+vec2(0.,e));vec3 gr=vec3(zy?0.:h1-h0,h2-h0,zy?h1-h0:0.)/e*(.2+.8*up)*bk;if(near_>0.){vec2 gq=(gn.xy*2.-1.)*near_*.55;gr-=abs(kN.y)>.7?vec3(gq.x,0.,gq.y):zy?vec3(0.,gq.y,gq.x):vec3(gq,0.);}normal=normalize(normal-(viewMatrix*vec4(gr-kN*dot(kN,gr),0.)).xyz*1.25);}}`); }));
};
WEBS.skin = (G, p, nu, nv, uk, ao) => { const b = G.n; skin(G, p, nu, nv, uk, ao, WEBS.paint); for (let i = 0; i < p.length; i++) if (p[i][3] != null) G.C[(b + i) * 4 + 3] *= p[i][3]; };
{ const A = H('#aea48d'), B = H('#8d7451'), Cc = H('#6f706c'), W = H('#d8d0bd'); WEBS.paint = (q) => { const n = noise3(q[0] * .09 + 5, q[1] * .13, q[2] * .09), m = noise3(q[0] * .55, q[1] * .12, q[2] * .55); let c = mix(Cc, A, smooth(n * 2.2 - .5)); c = mix(c, B, smooth(m * 2 - 1.05) * .5); return q[4] ? mix(c, W, q[4]) : c; }; }
/* a round thing built up by dripping water: curtains hang from each shelf and break into pipes.
   o: { h, R(v, y) radius, seed, nu, nv, tiers, pipes, lobes, y0, bend } */
WEBS.stone = (o) => {
  const { h, R, seed = 1, nu = 28, nv = 36, tiers = 4, pipes = 9, lobes = .16, y0 = 0, bend = 0 } = o, G = new Geo(), p = [], s = seed * 3.7; G.mat('plaster', '#ffffff', { rough: .62 });
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = j / nv, y = v * h, a = -(i % nu) / nu * TAU, c = Math.cos(a), S = Math.sin(a), n = noise3(c * 1.6 + s, y * .22, S * 1.6), q = v * tiers + (noise3(c * 1.3 + s, 7, S * 1.3) - .5) * 1.1 + s, k = Math.floor(q), f = q - k, lip = smooth(f / .7) * (1 - smooth((f - .8) / .2)), w = (i % nu) / nu * pipes + hash3(k, seed, 1), u = (w - Math.floor(w)) * 2 - 1, pipe = Math.sqrt(Math.max(0, 1 - u * u));
    const r = R(v, y) * (1 + (n - .5) * .34 + lobes * lip + (.05 + lobes * .7 * lip) * pipe - lobes * .5); p.push([c * r + Math.sin(v * 2.4 + s) * bend, y0 + y, S * r + Math.cos(v * 1.9 + s) * bend * .7, .5 + .5 * pipe * (.6 + .4 * lip)]);
  }
  WEBS.skin(G, p, nu, nv, 1 / 2.6, (v, ny) => clamp(.78 + ny * .4, .3, 1)); return G.build();
};
/* metres to the nearest water, remembered on a one-metre grid: the outline has many corners and everything here asks */
WEBS.wet = (x, z) => {
  if (x < -11) return 12; const T = WEBS.tab ||= new Float32Array(100 * 120).fill(NaN), X = clamp(x + 11, 0, 98.9), Z = clamp(z + 59, 0, 118.9), i = X | 0, j = Z | 0, u = X - i, v = Z - j, g = (a, b) => { const k = a + b * 100; return T[k] === T[k] ? T[k] : T[k] = holeDist(a - 11, b - 59); }; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v);
};
/* height of the rock where it meets the floor: low along the water, open in the nooks */
WEBS.top = (x, z) => {
  let h = 2.75 + noise3(x * .055 + 3, 1, z * .055) * 2.7 + (noise3(x * .33, 5, z * .33) - .5) * .8; const hd = WEBS.wet(x, z); h = lerp(.3, h, smooth((hd - .9) / 3.4)); for (const [a, b, r, y] of WEBS.NOOK) h = lerp(y, h, smooth((Math.hypot(x - a, z - b) - r) / 1.3)); return h;
};
/* the land behind the first bank, climbing in shelves to the outer wall */
WEBS.land = (x, z, d, n, m) => {
  const hd = WEBS.wet(x, z), far = 1 - smooth((x - 45) / 7), up = d > 4 ? (5.5 * smooth((d - 4) / 10) + 13 * smooth((d - 13) / 20) + (n - .4) * 4.5 * smooth((d - 4) / 5) + (m - .5) * .8) * smooth((hd - 1.5) / 13) * far : 0;
  return lerp(-.32 * smooth((d - .3) / .6), WEBS.top(x, z) + up - (1 - far) * 4, smooth((d - 2.7) / 1.1) * smooth((hd - .3) / 1.5));
};
/* how high the roof is */
WEBS.roof = (x, z) => { const r = Math.hypot((x - 10) / 70, z / 100); return WEBS.ROOF * Math.sqrt(Math.max(0, 1 - r * r * r)); };
/* distance from the shaft of day */
WEBS.ray = (x, y, z) => { const a = x - 11, c = z - 1, t = a * .4497 + y * .7995 - c * .3967; return Math.hypot(a - .4497 * t, y - .7995 * t, c + .3967 * t); };

/* ---------- silk ---------- */
/* strands: thin bars gathered into one mesh. uv = (thickness, metres along) */
class WebsThread {
  constructor() { this.P = []; this.N = []; this.U = []; this.I = []; }
  line(p, r = .03, sd = 4) {
    const n = p.length, b = this.P.length / 3; let L = 0; for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], c = p[Math.min(n - 1, i + 1)], q = p[i]; let x = c[0] - a[0], y = c[1] - a[1], z = c[2] - a[2]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; let sx, sy, sz; if (Math.abs(y) > .9) { sx = 0; sy = -z; sz = y; } else { sx = z; sy = 0; sz = -x; } const m = Math.hypot(sx, sy, sz) || 1; sx /= m; sy /= m; sz /= m; const tx = y * sz - z * sy, ty = z * sx - x * sz, tz = x * sy - y * sx, rr = r.length ? lerp(r[0], r[1], i / (n - 1)) : r; if (i) L += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1], q[2] - p[i - 1][2]);
      for (let k = 0; k <= sd; k++) { const e = k / sd * TAU, C = Math.cos(e), S = Math.sin(e), nx = sx * C + tx * S, ny = sy * C + ty * S, nz = sz * C + tz * S; this.P.push(q[0] + nx * rr, q[1] + ny * rr, q[2] + nz * rr); this.N.push(nx, ny, nz); this.U.push(rr, L); }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sd; k++) { const q = b + i * (sd + 1) + k, e = q + sd + 1; this.I.push(q, e, q + 1, q + 1, e, e + 1); } return this;
  }
  /* a strand that sags between two points. sag = share of its length */
  hang(a, b, sag = .07, r = .03, n = 7, sd = 4) { const l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return this.line(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * l * 4 * t * (1 - t), lerp(a[2], b[2], t)]; }), r, sd); }
  build() { const g = new THREE.BufferGeometry(), n = this.P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.I), 1) : new THREE.BufferAttribute(new Uint16Array(this.I), 1)); return g; }
}
/* sheets of silk: f(u, v) => [x, y, z], uv from q(u, v), fade(u, v) 0..1 thins it out */
class WebsSheet extends WebsThread {
  grid(nu, nv, f, q = (u, v) => [u, v], fade) {
    const b = this.P.length / 3, A = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) A.push(f(i / nu, j / nv)); const at = (i, j) => A[clamp(i, 0, nu) + clamp(j, 0, nv) * (nu + 1)];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = at(i - 1, j), c = at(i + 1, j), d = at(i, j - 1), e = at(i, j + 1), ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = e[0] - d[0], vy = e[1] - d[1], vz = e[2] - d[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1, p = at(i, j), w = q(i / nu, j / nv); if (fade) { const k = Math.max(.004, fade(i / nu, j / nv)); x *= k; y *= k; z *= k; } this.P.push(p[0], p[1], p[2]); this.N.push(x / l, y / l, z / l); this.U.push(w[0], w[1]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = b + i + j * (nu + 1), e = k + nu + 1; this.I.push(k, k + 1, e, k + 1, e + 1, e); } return this;
  }
  /* a round web: centre, radius, the way it faces (turn about y, tilt from upright), billow */
  orb(c, R, turn, tilt = 0, billow = .1, n = 6) { const S = Math.sin(turn), C = Math.cos(turn), s = Math.sin(tilt), k = Math.cos(tilt); return this.grid(n, n, (u, v) => { const x = (u * 2 - 1) * R, y = (v * 2 - 1) * R, o = billow * R * Math.max(0, 1 - (x * x + y * y) / (R * R)), Y = y * k + o * s, Z = -y * s + o * k; return [c[0] + x * C + Z * S, c[1] + Y, c[2] - x * S + Z * C]; }); }
}
/* pictures the sheets wear. Red: strands, green: film between them, blue: dew */
WEBS.tex = (kind, S) => canvasTex(S, S, g => {
  const r = rng(kind === 'orb' ? 41 : kind === 'net' ? 97 : 7), k = S / 512; g.scale(k, k); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const ln = (c, w, P) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => i ? p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
  if (kind === 'silk') { // combed curtain: a film of fine fibres, torn along its foot
    for (let i = 0; i < 26; i++) { const x = r() * 512, w = 20 + r() * 60, G = g.createLinearGradient(x - w, 0, x + w, 0), a = .05 + r() * .13; G.addColorStop(0, 'rgba(0,255,0,0)'); G.addColorStop(.5, `rgba(0,255,0,${a})`); G.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = G; for (const o of [-512, 0, 512]) { g.setTransform(k, 0, 0, k, o * k, 0); g.fillRect(x - w, 0, w * 2, 512); } } g.setTransform(k, 0, 0, k, 0, 0);
    for (let i = 0; i < 190; i++) { const x = r() * 512, a = (r() - .5) * 34, b = (r() - .5) * 26, y1 = r() < .45 ? 512 : 230 + r() * 280, c = `rgba(255,0,0,${.16 + r() * .55})`, w = .7 + Math.pow(r(), 5) * 3.4; for (const o of [-512, 0, 512]) ln(c, w, [[x + o, -4], [x + a + o, y1 * .3, x + b + o, y1 * .62], [x + b * 1.6 + o, y1 * .85, x + (a + b) * .5 + o, y1]]); }
    for (let i = 0; i < 80; i++) { const x = r() * 512, y = Math.pow(r(), 1.3) * 430, l = 14 + r() * 60; for (const o of [-512, 0]) ln(`rgba(255,0,0,${.12 + r() * .3})`, .8, [[x + o, y], [x + l * .5 + o, y + 6 + r() * 14, x + l + o, y + (r() - .5) * 12]]); }
    g.globalCompositeOperation = 'multiply'; const G = g.createLinearGradient(0, 300, 0, 512); G.addColorStop(0, '#fff'); G.addColorStop(.75, '#c08080'); G.addColorStop(1, '#600000'); g.fillStyle = G; g.fillRect(0, 300, 512, 212); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(0,0,255,${.4 + r() * .6})`; g.beginPath(); g.arc(r() * 512, r() * 470, .8 + r() * 1.5, 0, 7); g.fill(); }
  } else { // a round web. 'net' is the heavy one that lies on the floor
    const net = kind === 'net', n = net ? 13 : 23, m = net ? 9 : 25, A = Array.from({ length: n }, (_, i) => (i + (i ? (r() - .5) * .5 : 0)) / n * TAU), W = net ? 5.4 : 1.6; g.translate(256, 256); { const G = g.createRadialGradient(0, 0, 0, 0, 0, 236); G.addColorStop(0, net ? 'rgba(0,255,0,.42)' : 'rgba(0,255,0,.2)'); G.addColorStop(.55, net ? 'rgba(0,255,0,.24)' : 'rgba(0,255,0,.07)'); G.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.fill(); }
    A.forEach((a, i) => ln(`rgba(255,0,0,${net ? 1 : .8})`, W * (i % 3 ? .8 : 1.25), [[0, 0], [Math.cos(a) * 128 - Math.sin(a) * 3, Math.sin(a) * 128 + Math.cos(a) * 3, Math.cos(a) * 253, Math.sin(a) * 253]]));
    for (let j = 1; j <= m; j++) for (let i = 0; i < n; i++) { const a = A[i], b = i + 1 < n ? A[i + 1] : A[0] + TAU, q = (e) => (j + e / n + (hash3(j, i, 3) - .5) * (net ? .2 : .35)) / (m + 1.4) * 236 + 6; if (!net && hash3(j, i >> 1, 8) < .07 + .12 * (j > 19)) continue; const r0 = q(i), r1 = (j + (i + 1) / n + (hash3(j + (i + 1 === n ? 1 : 0), (i + 1) % n, 3) - .5) * (net ? .2 : .35)) / (m + 1.4) * 236 + 6, c = (a + b) / 2, d = (r0 + r1) / 2 * (net ? .82 : .9); ln(`rgba(255,0,0,${net ? .85 : .42 + r() * .4})`, W * (net ? .62 : .62), [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(c) * d, Math.sin(c) * d, Math.cos(b) * r1, Math.sin(b) * r1]]); if (r() < (net ? .7 : .5)) { const t = r(), e = lerp(a, b, t), l = lerp(r0, r1, t) * (1 - .4 * t * (1 - t)); g.fillStyle = 'rgba(0,0,255,1)'; g.beginPath(); g.arc(Math.cos(e) * l, Math.sin(e) * l, (net ? 2.4 : 1) + r() * 1.7, 0, 7); g.fill(); } }
    ln('rgba(255,0,0,.9)', W * 2.4, [[-5, 0], [0, 6], [6, 0], [0, -6], [-5, 0]]);
  }
}, true, false);
/* silk in this cave's light. o: { tex, body: strand strength, film, alpha, lift: its own paleness, lit: [r, g, b] a lamp behind it, sway } */
WEBS.silk = (o = {}) => new THREE.ShaderMaterial({
  transparent: !!o.tex, depthWrite: !o.tex, side: o.tex ? THREE.DoubleSide : THREE.FrontSide, defines: Object.assign(o.tex ? { SHEET: '' } : {}, o.floor ? { FLOOR: '' } : {}, o.lit ? { LIT: '' } : {}, LOW ? { SMALL: '' } : {}),
  uniforms: { tx: { value: o.tex || null }, nzT: NZ, glT: SH.glT, glB: SH.glB, t: SH.t, hzM: { value: HZ }, k: { value: new THREE.Vector4(o.body ?? 1.5, o.film ?? 1, o.alpha ?? 1, o.lift ?? .16) }, lit: { value: new THREE.Vector3(...(o.lit || [0, 0, 0])) }, sw: { value: o.sway ?? .05 } },
  vertexShader: `varying vec2 u;varying vec3 w,n;varying float dp,fd;uniform float t,sw;void main(){u=uv;vec4 p=vec4(position,1.);vec3 m=normal;fd=clamp(length(normal),0.,1.);
#ifdef USE_INSTANCING
 p=instanceMatrix*p;m=mat3(instanceMatrix)*m;
#endif
 p=modelMatrix*p;n=normalize(mat3(modelMatrix)*m+vec3(0.,1e-4,0.));p.xyz+=vec3(sin(t*.7+p.y*.35+p.z*.21),0.,cos(t*.55+p.x*.3+p.y*.2))*sw;vec4 q=viewMatrix*p;
#ifndef SHEET
 float px=-q.z*(uv.x<.022?.0004:.00062);if(px>uv.x){p.xyz+=n*(px-uv.x);q=viewMatrix*p;}
#endif
 w=p.xyz;dp=-q.z;gl_Position=projectionMatrix*q;}`,
  fragmentShader: `varying vec2 u;varying vec3 w,n;varying float dp,fd;uniform sampler2D tx,glT;uniform vec4 glB,k;uniform vec3 lit;uniform mat4 hzM;uniform float t;${NOISE_GLSL}${WEBS.glsl}${HAZE_GLSL}void main(){
  vec3 N=normalize(n+vec3(0.,1e-3,0.)),V=normalize(cameraPosition-w);float a=1.,s=1.,d=0.;
#ifdef SHEET
  vec3 T=texture2D(tx,u).rgb;s=clamp(T.r*k.x,0.,1.);a=clamp(s+T.g*k.y,0.,1.)*k.z*smoothstep(.5,2.6,dp)*smoothstep(0.,.9,fd);if(a<.02)discard;d=T.b;N*=gl_FrontFacing?1.:-1.;
#else
  if(dp<2.4&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.5,2.4,dp))discard;d=smoothstep(.9,1.,sin(u.y*8.+sin(u.y*2.7)*2.))*step(u.x,.09);
#endif
  vec3 L=k.w*vec3(.82,.95,1.)*3.1+wbGlow(w,N,.52)*.72;vec4 g=texture2D(glT,(w.xz-glB.xy)*glB.zw);L+=g.rgb*g.rgb*15.*exp(-max(w.y-2.5,0.)*.22);
  float b=wbIn(w);if(b>0.)L+=b*vec3(2.,2.15,2.1)*(.3+.7*abs(dot(N,wbS)))*(1.+1.3*pow(max(dot(-V,wbS),0.),3.));
  vec3 c=vec3(.86,.84,.78)*L*(.17+.15*s);
#ifdef LIT
  // three latticed windows to a bay; in some of them somebody sits and sews
  float pw=u.x*3.,px=fract(pw)-.5,vy=(u.y-.05)*2.,ha=h2(vec2(floor(pw),floor(w.y*.19)+3.)),wn=smoothstep(.41,.37,abs(px)+.10*smoothstep(.30,.12,vy)*smoothstep(.1,.4,abs(px)))*smoothstep(.12,.16,vy)*smoothstep(.90,.86,vy),lt=smoothstep(.36,.45,max(abs(fract(px*6.)-.5),abs(fract(vy*6.)-.5)));
  float sd=min(length(vec2(px*1.05-.06,(vy-.50)*.8))-.085,length(vec2(px*.75,(vy-.86)*.72))-.19);c=c*.55+lit*(.10+wn*(1.5-.7*vy)*(1.-.62*lt)*(1.-.75*smoothstep(.02,-.02,sd)*step(.70,ha))*(.75+.5*ha));
#else
#ifndef SHEET
  if(u.x<.022)c*=.6;
#endif
#endif
#ifndef SMALL
  float tw=texture2D(nzT,vec2(dot(w,vec3(1.3,.7,-.9)),dot(w,vec3(-.6,1.1,.8)))*.9+V.xz*1.6).r;c+=d*L*(.25+2.6*smoothstep(.6,.82,tw));
#endif
#ifdef FLOOR
  c=mix(c,vec3(.95,.97,.92)*(.30+.36*s),.7);
#endif
  gl_FragColor=vec4(haze(c,w),a);}`,
});

/* ---------- what the silk holds ---------- */
/* a body wound in silk: rings of [height along, half width, half depth, x, z] swept from foot to head */
WEBS.wrap = (G, P, len = 1, o = {}) => { P = P.map(q => [...q, 0, 0].slice(0, 5)); const n = P.length - 1, at = v => { const q = clamp(v, 0, 1) * n, i = Math.min(n - 1, q | 0), f = smooth(q - i); return P[i].map((a, k) => lerp(a, P[i + 1][k], f)); }, tw = o.twist || 15; G.sheet(o.nu || (LOW ? 9 : 14), o.nv || (LOW ? 18 : 34), (u, v) => { const [y, a, b, x = 0, z = 0] = at(v), e = u * TAU, r = 1 + .075 * Math.abs(Math.sin(v * tw * len + u * 6.283)) + .05 * Math.abs(Math.sin(v * tw * .7 * len - u * 12.566 + 1)); return [x + Math.sin(e) * a * r, y, z + Math.cos(e) * b * r]; }, { wrap: 1, ao: (u, v) => .72 + .28 * Math.abs(Math.sin(v * tw * len + u * 6.283)) }); return G; };
WEBS.traveller = (hat) => {
  const G = new Geo().mat('cloth', '#b9b19f', { scale: .7, rough: .9 }); WEBS.wrap(G, [[.0, .03, .03], [.05, .15, .13, 0, .02], [.3, .15, .12], [.62, .17, .14], [.88, .23, .17], [1.06, .22, .15], [1.28, .29, .17, 0, -.01], [1.4, .24, .15], [1.47, .1, .1, 0, .03], [1.56, .125, .13, 0, .06], [1.66, .13, .14, 0, .07], [1.77, .03, .03, 0, .05]], 1.8);
  G.mat('cloth', '#d8d0bd', { scale: .7 }); for (const [y, r, t] of [[.45, .18, .3], [.95, .25, -.25], [1.2, .28, .35], [1.33, .27, -.2]]) G.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [Math.sin(a) * r, y + Math.sin(a + 1) * t * .3, Math.cos(a) * r * .68]; }), .018, .018, 4, 1);
  if (hat) G.mat('paper', '#a8875a', { rough: 1.1 }).lathe([[.33, 1.62], [.34, 1.64], [.18, 1.76], [.03, 1.85], [0, 1.86]], LOW ? 9 : 14, { z: .05 }).mat('wood', '#5c4630').tube([[.27, .1, .1], [.25, 1.1, .17], [.24, 2.05, .13]], .022, .02, 5, 1); return G;
};
WEBS.horse = () => { // slung in a cradle of silk, legs gathered, head hanging
  const G = new Geo().mat('cloth', '#b3ab99', { scale: .8, rough: .9 }), B = (P, x, y, z, rx, s) => G.at(x, y, z, 0, 1, g => WEBS.wrap(g, P, s, { nv: LOW ? 14 : 26 }), rx); // body along z
  B([[-.9, .04, .04], [-.82, .24, .28], [-.45, .33, .37], [0, .31, .36], [.45, .31, .38], [.75, .24, .32], [.92, .06, .1]], 0, 1.5, 0, Math.PI / 2, 1.8); B([[0, .2, .26], [.3, .15, .21], [.62, .11, .15], [.85, .04, .05]], 0, 1.62, .72, .75, .9); B([[0, .05, .05], [.1, .12, .15], [.34, .1, .12], [.56, .075, .085], [.64, .02, .02]], 0, 2.02, 1.42, 2.55, .8);
  for (const [z, k] of [[.62, 1], [.52, -1], [-.62, 1], [-.72, -1]]) B([[0, .1, .13], [.36, .075, .09], [.42, .085, .1], [.8, .05, .055], [.95, .06, .07], [1.0, .02, .02]], k * .13, 1.3, z, Math.PI + (z > 0 ? -.35 : .35), .9); G.mat('cloth', '#d8d0bd', { scale: .7 }); for (const z of [-.45, .4]) G.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * TAU; return [Math.sin(a) * .37, 1.5 + Math.cos(a) * .42, z + Math.sin(a * 2) * .06]; }), .016, .016, 4, 1); G.tube([[-.1, .42, .2], [.12, .4, .05], [0, .44, -.25]], .05, .05, 5, 2); return G;
};
/* a court robe on a rod through its wide sleeves, back to us. (0, 0) is the middle of the rod */
WEBS.robe = (G, col, trim, s = 1) => {
  const L = LOW, F = (c, nu, nv, f, k = 1) => { G.mat('cloth', c, { scale: k, rough: .8 }); G.sheet(nu, nv, (u, v) => { const p = f(u, v); return [p[0] * s, p[1] * s, p[2] * s]; }); }, fold = (x, v, a) => Math.sin(x * 21 + 1) * a * (.25 + v) + Math.sin(x * 47) * a * .3 * v, dark = '#' + new THREE.Color(col).multiplyScalar(.55).getHexString();
  F(dark, L ? 5 : 12, 2, (u, v) => { const x = (u - .5) * lerp(.96, 1.06, v); return [x, -1.38 - v * .24, fold(x, 1, .035) - .01]; }); F(col, L ? 6 : 14, L ? 4 : 8, (u, v) => { const x = (u - .5) * lerp(.56, 1.02, Math.pow(v, .8)) * (1 - .16 * Math.exp(-Math.pow((v - .42) * 7, 2))); return [x, -v * 1.42, fold(x, v, .04) + .02]; }, 1.2);
  for (const k of [-1, 1]) { F(col, L ? 4 : 9, L ? 3 : 6, (u, v) => { const x = lerp(.27, .98, u); return [k * x, -v * lerp(.5, .98, Math.pow(u, .7)), fold(x * 1.3, v, .045)]; }, 1.2); F(trim, 1, L ? 2 : 5, (u, v) => { const x = lerp(.985, 1.05, u); return [k * x, -v * .99, fold(x * 1.3, v, .045)]; }); F(trim, 1, 4, (u, v) => [k * lerp(.17, .035, v) + (u - .5) * .075, -v * .56, .055]); }
  F(trim, 6, 1, (u, v) => { const x = (u - .5) * .54; return [x, -.56 - v * .13, .075 + .02 * Math.cos(x * 5)]; }, .8); for (const k of [-.05, .06]) F(trim, 1, L ? 3 : 7, (u, v) => [k * (1 + v) + (u - .5) * .06, -.62 - v * .72, .09 + Math.sin(v * 7 + k * 30) * .03]); return G;
};
/* a paper lantern the spiders have been at: { col, glow, r } */
WEBS.lantern = (o = {}) => { const G = new Geo(), r = o.r || .34, h = r * 1.8, P = [], n = LOW ? 9 : 14; for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * 2.6; P.push([r * Math.pow(Math.cos(a), .6), i / 8 * h - h / 2]); } G.mat('paper', o.col || '#ff9a3c', { glow: o.glow ?? 2.4, scale: .9 }).lathe(P, n).mat('wood', '#3c2418').lathe([[0, -h / 2 - .06], [r * .55, -h / 2 - .05], [r * .5, -h / 2 + .04]], n).lathe([[r * .5, h / 2 - .04], [r * .55, h / 2 + .05], [0, h / 2 + .06]], n).mat('cloth', '#d9d2c2', { scale: .6 }); for (const [a, q, y] of LOW ? [[.3, .5, 0]] : [[.3, .5, 0], [1.7, -.4, .06], [2.6, .25, -.08]]) G.tube(Array.from({ length: 11 }, (_, i) => { const e = i / 10 * TAU, k = Math.cos(Math.sin(e + a) * q * 1.4); return [Math.sin(e) * r * 1.03 * k, y + Math.sin(e + a) * q * r * 1.5, Math.cos(e) * r * 1.03 * k]; }), .016, .016, 4, 1); G.mat('cloth', o.tassel || '#a8301e').cyl(.03, .045, r, 0, -h / 2 - r - .04, 0, 6); return G.build(); };

/* ---------- the queen's palace: a pagoda of silk above, a chandelier below ---------- */
WEBS.palace = (w) => {
  const T = new WebsThread(), Q = new WebsSheet(), Li = new WebsSheet(), low = w.low, [cx, cz] = WEBS.PAL, n = 8, L = [], C8 = Math.cos(Math.PI / 8), dn = low ? 3 : 6;
  // a point on an eight-sided ring; `up` lifts and stretches its corners
  const at = (a, r, y, up = 0) => { const f = a / TAU * n - Math.floor(a / TAU * n + 1e-6), e = Math.abs(f - .5) * 2, k = C8 / Math.cos((f - .5) * TAU / n) * (1 + .1 * up * e * e * e); return [cx + Math.sin(a) * r * k, y + 1.5 * up * Math.pow(e, 4), cz + Math.cos(a) * r * k]; };
  const ring = (r, y, th, up = 0) => T.line(Array.from({ length: n * dn + 1 }, (_, i) => at(i / (n * dn) * TAU, r, y, up)), th, low ? 3 : 5), A = i => i / n * TAU;
  // three roofs: combed silk between ribs, corners swept up
  for (const [ro, ye, ri, yt, k] of [[10.8, 12.3, 5.6, 15.6, 1], [8, 16.6, 4, 19.3, .85], [5.3, 20.2, .35, 25.2, .7]]) {
    const F = (a, v) => at(a, lerp(ro, ri, v), ye + (yt - ye) * Math.pow(v, 1.55), k * (1 - v) * (1 - v)); Q.grid(n * dn, low ? 5 : 8, (u, v) => F(u * TAU, v), (u, v) => [u * 10, .02 + (1 - v) * .62]); ring(ro, ye, .13, k); ring(ro * .985, ye - .22, .06, k); ring(ri, yt, .1);
    for (let i = 0; i < n * 3; i++) { const a = i / (n * 3) * TAU, c = i % 3 === 0; T.line([0, .15, .35, .6, .8, 1].map(v => { const p = F(a, v); p[1] += c ? .1 : .03; return p; }), c ? .13 : .05, 4); if (c) { const p = F(a, 0), o = at(a, ro + 1.1, ye + 2.5 * k, 0); T.line([p, [lerp(p[0], o[0], .6), p[1] + .28, lerp(p[2], o[2], .6)], o], [.11, .02], 4); L.push([p[0], p[1] - 1.15, p[2], 1.55]); T.line([p, [p[0], p[1] - .75, p[2]]], .03, 3); } }
    for (const v of [.18, .38, .58, .78]) for (let i = 0; i < n * 3; i++) { const a = i / (n * 3) * TAU, b = (i + 1) / (n * 3) * TAU, m = F((a + b) / 2, v - .05); T.line([F(a, v), m, F(b, v)], .032, 3); }
    Q.grid(n * dn, 2, (u, v) => { const p = at(u * TAU, ro * .99, ye - .1, k); return [p[0], p[1] - v * (.8 + .3 * Math.sin(u * 50)), p[2]]; }, (u, v) => [u * 14, .55 + v * .43]);
  }
  // lit halls between the roofs, with lattice windows
  for (const [r, y0, y1] of [[6.7, 9.6, 13.4], [4.9, 15.1, 17.7], [3.2, 19, 21.2]]) { Li.grid(n * 2, 1, (u, v) => at(u * TAU, r - .12, lerp(y1, y0, v)), (u, v) => [u * 8, .05 + v * .5]); for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1), P = at(a, r, 0), R = at(b - 1e-4, r, 0), X = (t, y) => [lerp(P[0], R[0], t), y, lerp(P[2], R[2], t)]; T.line([[P[0], y0, P[2]], [P[0], y1, P[2]]], .16, 5); for (let j = 1; j < 3; j++) T.line([X(j / 3, y0), X(j / 3, y1)], .07, 4); T.line([X(0, y0 + .3), X(1, y0 + .3)], .06, 3); } ring(r, y0, .14); }
  // the gallery, then rings and swags narrowing to the heart lamp
  const Y = [[9.2, 9.5], [7.4, 7.9], [5.4, 6.5], [3.4, 5.4], [1.5, 4.5]]; Q.grid(n * dn, 1, (u, v) => at(u * TAU, lerp(9.2, 5, v), 9.5 + v * .1), (u, v) => [u * 10, .05 + v * .4]);
  Y.forEach(([r, y], j) => { ring(r, y, j ? .1 : .16); const m = low ? n : n * 2, q = Y[j + 1]; for (let i = 0; i < m; i++) { const a = i / m * TAU, b = (i + 1) / m * TAU, P = at(a, r, y), R = at(b, r, y); if (q) T.hang(P, at(a, q[0], q[1]), .1, .05, 4, 3); T.hang(P, R, .3 - j * .02, .06, 6, 4); if (!low) T.hang([P[0], P[1] - .06, P[2]], [R[0], R[1] - .06, R[2]], .46 - j * .03, .035, 6, 3); if (i % 2 === (low ? 0 : j % 2)) { const c = at((a + b) / 2, r, y); L.push([c[0], y - (R[0] - P[0]) * 0 - (1.2 - j * .16), c[2], 1.35 - j * .12]); T.line([[c[0], y - .2, c[2]], [c[0], y - .8, c[2]]], .025, 3); } } if (!j) for (let i = 0; i < n * 2; i++) { const p = at(i / (n * 2) * TAU, r, y); T.line([p, [p[0], y + 1.1, p[2]]], .05, 3); } if (!j) ring(r, y + 1.1, .07); if (q) Q.grid(n * dn, 2, (u, v) => { const p = at(u * TAU, lerp(r, q[0], v), lerp(y, q[1], v) - Math.sin(v * Math.PI) * .5); return p; }, (u, v) => [u * 9, .08 + v * .45]); });
  // everything hangs from the roof of the cave, and the cords carry a web forty metres wide
  const M = low ? 12 : 20, far = Array.from({ length: M }, (_, i) => { const a = (i + .3) / M * TAU, R = 27 + 7 * hash3(i, 3, 5), x = cx + Math.sin(a) * R * .95, z = cz + Math.cos(a) * R * 1.15; return [at(a, 8, 17), [x, Math.min(33, WEBS.roof(x, z) + .5) - 3 * hash3(i, 9, 1), z]]; }), cord = (i, t) => { const [p, q] = far[((i % M) + M) % M], k = .09 * 4 * t * (1 - t) * 26; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t) - k, lerp(p[2], q[2], t)]; };
  for (let i = 0; i < M; i++) { T.line(Array.from({ length: 9 }, (_, j) => cord(i, j / 8)), .085, 4); for (let j = 1; j < (low ? 7 : 13); j++) { const t = .16 + .8 * j / 13 * (low ? 1.8 : 1); if (t > 1 || hash3(i, j, 2) < .12) continue; T.hang(cord(i, t), cord(i + 1, t + .025), .1, .04, 4, 3); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; T.line([[cx, 25.4, cz], [cx + Math.sin(a) * 2, 32, cz + Math.cos(a) * 2], [cx + Math.sin(a) * 7, 41, cz + Math.cos(a) * 7]], [.16, .3], 5); } T.line([[cx, 24, cz], [cx, 27.4, cz]], [.3, .05], 6);
  WEBS.mesh(w, T.build(), WEBS.M.strand); WEBS.mesh(w, Q.build(), WEBS.M.curtain, 3); WEBS.mesh(w, Li.build(), WEBS.M.lit, 2);
  w.put(WEBS.lantern({ col: '#ffa040', glow: 3.4 }), KIT.mat(), L.map(([x, y, z, s], i) => [x, y, z, i, s]), { shadow: false, cell: 400 }); w.put(WEBS.lantern({ col: '#ffb860', glow: 4.4, r: .85 }), KIT.mat(), [[cx, 3.3, cz, 0, 1]], { shadow: false });
};
WEBS.mesh = (w, g, m, order = 0) => { const q = new THREE.Mesh(g, m); q.renderOrder = order; w.G.add(q); return q; };

/* ---------- rock ---------- */
/* the bank that rises where the floor ends, all the way round: curtains of stone with real folds */
WEBS.walls = (w) => {
  const low = w.low, step = low ? .62 : .29, nf = low ? 8 : 13, nt = low ? 2 : 4, nv = nf + nt, G = new Geo().mat('plaster', '#ffffff', { rough: .7 }), out = WEBS.loops = [];
  for (let c of w.contour(.1, step)) {
    const n = c.length, e = .45; let N = c.map(([x, z]) => { const a = walkD(x + e, z) - walkD(x - e, z), b = walkD(x, z + e) - walkD(x, z - e), l = Math.hypot(a, b) || 1; return [a / l, b / l]; }); const wid = low ? 1 : 3; N = N.map((_, i) => { let a = 0, b = 0; for (let k = -wid; k <= wid; k++) { const q = N[(i + k + n) % n]; a += q[0]; b += q[1]; } const l = Math.hypot(a, b) || 1; return [a / l, b / l]; });
    let turn = 0; for (let i = 0; i < n; i++) { const a = c[(i + 1) % n], b = c[i]; turn += (a[1] - b[1]) * N[i][0] - (a[0] - b[0]) * N[i][1]; } if (turn < 0) { c = c.slice().reverse(); N.reverse(); }
    let D = c.map(([x, z], i) => { let t = .4; for (; t < 3.5; t += .25) if (walkD(x + N[i][0] * t, z + N[i][1] * t) < t * .74) break; return t; }), sh = c.map(([x, z], i) => 1 - smooth((WEBS.wet(x + N[i][0] * 1.3, z + N[i][1] * 1.3) - .15) / 2)); const soft = (A, r, lo) => A.map((_, i) => { let s = 0, m = 9; for (let k = -r; k <= r; k++) { const v = A[(i + k + n) % n]; s += v; m = Math.min(m, v); } return lo ? lerp(s / (2 * r + 1), m, .5) : s / (2 * r + 1); }); D = soft(D, low ? 2 : 4, 1); sh = soft(sh, low ? 1 : 3);
    const top = c.map(([x, z], i) => WEBS.top(x + N[i][0], z + N[i][1])), len = n * step, np = Math.max(3, Math.round(len / 1.15)), p = []; out.push({ c, N, D, sh, top, step: len / n });
    for (let j = 0; j <= nv; j++) for (let q = 0; q <= n; q++) {
      const i = q % n, [x, z] = c[i], [nx, nz] = N[i], h0 = top[i], T = D[i], s = sh[i], k = Math.min(1, j / nf), sc = Math.min(1, T / 1.5) * Math.min(1, h0 / 1.6) * (1 - s); let y = h0 * k, st = k * 2.3 + (noise3(x * .28, 3, z * .28) - .5) * 1.3 + 4, si = Math.floor(st), f = st - si, lip = smooth(f / .75) * (1 - smooth((f - .82) / .18)), u = i / n * np + hash3(si, 2, 4) + (noise3(x * .4, si * 7, z * .4) - .5) * 1.4; u = (u - Math.floor(u)) * 2 - 1; const pipe = Math.sqrt(Math.max(0, 1 - u * u)), n1 = noise3(x * 1.1, y * .9, z * 1.1);
      let o = .12 + Math.min(T * .5, .95) * Math.pow(k, 1.35) - sc * (.36 * lip + (.09 + .2 * lip) * pipe + (n1 - .5) * .22) - .16 * Math.exp(-y * 3.4) * (1 - s), ao = lerp(1, (.42 + .58 * pipe * (.55 + .45 * lip)) * (.62 + .38 * smooth(y / .9)), sc);
      if (j > nf) { const t = (j - nf) / nt, far = Math.min(T + .3, 3.6); o = lerp(o, far, Math.pow(t, .9)); y = WEBS.top(x + nx * o, z + nz * o) + (noise3((x + nx * o) * .8, 2, (z + nz * o) * .8) - .35) * .7 * Math.min(1, T / 2.5) * Math.sin(t * Math.PI * .6) - (j === nv && T > 3.1 ? 1.5 : 0); ao = 1; }
      if (s > .001) { const t = j / nv, rh = .1 + .42 * noise3(x * .55, 8, z * .55) + .12 * noise3(x * 2.1, 8, z * 2.1), Y = t < .35 ? smooth(t / .35) * rh : lerp(rh, -1.3, Math.pow((t - .35) / .65, 1.4)); o = lerp(o, .02 + t * .8 + (noise3(x * .9, 1, z * .9) - .5) * .5 + (noise3(x * 3, 1, z * 3) - .5) * .22 * Math.sin(t * 3.1), s); y = lerp(y, Y, s); }
      p.push([x + nx * o, y - (j ? 0 : .12), z + nz * o, ao, .55 * s]);
    }
    WEBS.skin(G, p, n, nv, 1 / 2.6, (v, ny) => clamp(.72 + ny * .45, .25, 1));
  }
  w.split(G, { mat: WEBS.M.rock, shadow: false, cell: 27 });
};
/* outer wall and roof, seen from inside only */
WEBS.shell = (w) => {
  const low = w.low, nu = low ? 96 : 190, nv = low ? 24 : 46, G = new Geo().mat('rock', '#ffffff', { rough: .8 }), p = [], hx = 32.5, hz = -18; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = (i % nu) / nu * TAU, f = j / nv * Math.PI / 2 * .999, r = Math.pow(Math.cos(f), .667), C = Math.cos(a), S = Math.sin(a), X = 10 + 70 * r * C, Z = 100 * r * S, Y = lerp(-6, WEBS.ROOF, Math.sin(f)), u = i / nu * 78 + (noise3(X * .06, 4, Z * .06) - .5) * 4, q = (u - Math.floor(u)) * 2 - 1, pipe = Math.sqrt(1 - q * q), st = Y * .11 + noise3(X * .05, 1, Z * .05) * 2, l = st - Math.floor(st), lip = smooth(l / .7) * (1 - smooth((l - .8) / .2)), wall = 1 - smooth((f - .9) / .4);
    const d = 12 * (noise3(X * .042 + 9, Y * .06, Z * .042) - .4) + 4 * (noise3(X * .15, Y * .13, Z * .15) - .5) + wall * (lip * 2.6 + pipe * (1 + 1.4 * lip)), L = Math.hypot(X - 10, (Y - 10) * 1.4, Z) || 1; p.push([X - (X - 10) / L * d, Y - (Y - 10) / L * d, Z - Z / L * d, .5 + .5 * pipe * lerp(1, .6 + .4 * lip, wall)]);
  }
  skin(G, p, nu, nv, 1 / 9, () => 1, q => { const c = WEBS.paint(q); return c.map(v => v * .62); }); for (let i = 0; i < p.length; i++) G.C[i * 4 + 3] *= p[i][3]; G.I = G.I.filter((_, i, I) => { const b = i - i % 3; let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { const q = I[b + k] * 3; x += G.P[q] / 3; y += G.P[q + 1] / 3; z += G.P[q + 2] / 3; } return !(y > 26 && Math.hypot(x - hx, z - hz) < 7.2); });
  WEBS.mesh(w, G.build(), WEBS.M.shell); WEBS.mesh(w, new THREE.CircleGeometry(16, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 3.1, 3.3), fog: false })).position.set(hx + 6, WEBS.ROOF + 11, hz - 5);
  // roots and ferns round the hole
  const V = new Geo(), rnd = w.rnd; for (let i = 0; i < (low ? 16 : 34); i++) { const a = rnd() * TAU, r = 6.6 + rnd() * 1.6, x = hx + Math.sin(a) * r, z = hz + Math.cos(a) * r, y = WEBS.ROOF - 2 + rnd() * 2, l = 3 + rnd() * 9; V.mat('bark', '#4a4030').tube([[x, y + 2, z], [x + rnd() - .5, y - l * .5, z + rnd() - .5], [x + rnd() * 2 - 1, y - l, z + rnd() * 2 - 1]], .09, .02, 4, 2); if (i % 2) V.mat('moss', '#5f8038', { scale: 2 }).lathe([[.2, -1.1], [1.2, -.4], [.9, .5], [0, 1]], 6, { x, y, z, hard: 1, phase: rnd() }); } WEBS.mesh(w, V.build(), WEBS.M.shell);
};
/* great columns, hanging stone and standing stone */
WEBS.pillars = (w) => {
  const low = w.low, rnd = w.rnd, m = WEBS.M.rock, B = w.B, h = 40, col = [1, 2, 3].map(s => WEBS.stone({ h, seed: s, nu: low ? 18 : 40, nv: low ? 26 : 74, tiers: 6 + s, pipes: 9 + s * 2, lobes: .115, bend: .3, R: (v, y) => (.72 + .5 * Math.abs(v - .42)) * (1 + 1.25 * Math.exp(-y / 2.2) + 1.9 * Math.exp((y - h) / 4)) }));
  const C = [[-9.6, 34.2, 2.5], [-9.6, -33.6, 2.7], [-9.2, 5.6, 1], [-9.2, -5.6, 1.1], [-42, 14, 3.2], [-41, -17, 3.4], [-26, 44.5, 2.5], [-23, -46, 3], [21, 49.5, 2.7], [24.5, -46, 3.1], [45.5, 32.5, 2.3], [44, -34, 3], [52, 11.5, 1.6], [47, -14.5, 1.9], [-17, -71, 3.2], [16, -72.5, 3.6], [36, -60, 3.4], [-40, -52, 3.6], [-37, 46, 3.2], [66, 26, 3.4], [64, -24, 3.8]].slice(0, low ? 18 : 21);
  for (let v = 0; v < 3; v++) w.put(col[v], m, C.filter((_, i) => i % 3 === v).map(([x, z, r], i) => [x, -.8, z, i * 2 + v, [r, (WEBS.roof(x, z) + 3.5) / h, r]]), { shadow: false, cell: 60, shade: 2.6, shadeK: .5 }); WEBS.cols = C;
  // stalactites: long ones over the water and the rock, short ones above the lane
  const tite = [1, 2, 3].map(s => WEBS.stone({ h: 10, y0: -10, seed: s + 5, nu: low ? 8 : 14, nv: low ? 12 : 26, tiers: 4, pipes: 5 + s, lobes: .07, bend: .15, R: v => Math.pow(v, 1.15) * (.9 + .9 * Math.pow(v, 7)) + .03 })), T = [[], [], []]; let k = 0, c = 0; const want = low ? 90 : 210; while (c < want && k++ < 4000) { const x = lerp(-54, 74, rnd()), z = lerp(-92, 72, rnd()), y = WEBS.roof(x, z); if (y < 17) continue; const e = edgeDist(x, z), big = rnd() ** 2.2; let l = lerp(4, 25, big); l = Math.min(l, y - (e > 3 ? 11 : 20)); if (l < 3 || Math.hypot(x - 33, z) < 15 && l > 9 || Math.hypot(x - 33, z) < 9 || [0, .5, 1].some(q => WEBS.ray(x, y - l * q, z) < 7.5)) continue; const r = (.3 + l * .075) * (.8 + rnd() * .6); T[c++ % 3].push([x, y + 5, z, rnd() * 6, [r * 1.2, (l + 5) / 10, r * 1.2]]); } T.forEach((L, v) => w.put(tite[v], m, L, { shadow: false, cell: 70 }));
  // stalagmites on the banks and in the shallows
  const mite = [1, 2, 3].map(s => WEBS.stone({ h: 3, seed: s + 9, nu: low ? 10 : 18, nv: low ? 10 : 22, tiers: 2 + s, pipes: 5 + s, lobes: .055, bend: .1, R: (v, y) => .5 * Math.pow(1 - v, .5) * (1 - .22 * v) * (1 + .9 * Math.exp(-y * 3.2)) + .015 })), S = [[], [], []], A = w.spots(low ? 46 : 110, 3.3, 13, 2.1); A.forEach((p, i) => { if (Math.hypot(p[0] - 33, p[2]) < 9 || WEBS.NOOK.some(n => Math.hypot(p[0] - n[0], p[2] - n[1]) < n[2] + 1)) return; const s = .55 + rnd() ** 2 * 1.9; S[i % 3].push([p[0], p[1] - .15, p[2], p[3], [s, s * (.8 + rnd() * .9), s]]); });
  WEBS.loops.forEach((L, q) => { for (let i = 0; i < L.c.length; i += Math.round((low ? 6 : 3.1) / L.step)) { const T0 = L.D[i], s = L.sh[i]; if (T0 < 1.3 || s > .3 || rnd() < .35 || WEBS.NOOK.some(n => Math.hypot(L.c[i][0] - n[0], L.c[i][1] - n[1]) < n[2] + 1)) continue; const o = 1.1 + rnd() * (Math.min(T0, 3) - 1.1), x = L.c[i][0] + L.N[i][0] * o, z = L.c[i][1] + L.N[i][1] * o, k = .3 + rnd() ** 2 * .75; S[(i + q) % 3].push([x, WEBS.top(x, z) - .1, z, rnd() * 6, [k, k * (.8 + rnd()), k]]); } }); S.forEach((L, v) => w.put(mite[v], m, L, { shadow: false, cell: 40, shade: .8 }));
  w.solids({ stalagmite: (x, z, r, H0) => { w.put(WEBS.stone({ h: H0, seed: 21 + (x > 0), nu: low ? 20 : 44, nv: low ? 24 : 60, tiers: 5, pipes: 11, lobes: .09, bend: .14, R: (v, y) => r * (.86 * Math.pow(1 - v, .46) * (1 - .3 * v) * (1 + .22 * Math.exp(-y * 1.4)) + .02) }), m, [[x, -.1, z, z, 1]], { shadow: true }); return true; }, 'silk pillar': (x, z, r, H0) => { w.put(WEBS.stone({ h: H0 + 2, seed: 33, nu: low ? 20 : 40, nv: low ? 24 : 50, tiers: 6, pipes: 9, lobes: .16, R: v => r * (.71 - .42 * v) }), m, [[x, -.1, z, 0, 1]]); return true; } });
};
/* hill of brimming basins at the far end of the spring. Its water is the spring's own */
WEBS.hill = (w, water) => {
  const low = w.low, st = low ? .95 : .5, x0 = 46, x1 = 86, z0 = -46, z1 = 46, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), F = new Float32Array((nx + 1) * (nz + 1)), G = new Geo().mat('plaster', '#ffffff', { rough: .5 }), p = [], I = [];
  const cell = (x, z, q) => { let a = 9, b = 9; const X = Math.floor(x / q), Z = Math.floor(z / q); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const d = Math.hypot((X + i + .15 + .7 * hash3(X + i, Z + j, 4)) * q - x, (Z + j + .15 + .7 * hash3(X + i, Z + j, 9)) * q - z) / q; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return a; }; // scallops: each basin bulges round its own middle
  const f = (x, z) => { const d = WEBS.wet(x, z); return (d > 0 ? d : d * 2) / 4.6 + ((cell(x, z, 6.5) - .42) * 1.9 + (cell(x, z, 2.3) - .4) * .42 + (noise3(x * .06, 2, z * .06) - .5) * 1.6) * smooth(d / 1.5); }, up = [.4, .75, 1.1, 1.5, 2, 2.7, 3.7, 5, 6.7, 8.8, 11, 13.5], lv = k => up[clamp(k, 0, 11)], y = (v) => { if (v < 0) return lerp(-1.4, -2.6, Math.min(1, -v * 3)); const k = Math.floor(v), q = v - k, a = lv(k), b = a - .34; return q < .08 ? a : q > .9 ? lerp(b, lv(k + 1), smooth((q - .9) / .1)) : lerp(a, b, smooth((q - .08) / .1)); };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, v = F[i + j * (nx + 1)] = f(x, z), q = v - Math.floor(v); p.push([x, y(v), z, q > .85 ? .7 : 1, v < 0 ? .2 : .75]); }
  const b = G.n; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const P = (a, c) => p[clamp(a, 0, nx) + clamp(c, 0, nz) * (nx + 1)], a = P(i - 1, j), c = P(i + 1, j), d = P(i, j - 1), e = P(i, j + 1), q = p[i + j * (nx + 1)]; const n = G.v(q[0], q[1], q[2], a[1] - c[1], st * 2, d[1] - e[1], 1 / 2.6, 0, q[3]), k = WEBS.paint(q); for (let r = 0; r < 3; r++) G.C[n * 4 + r] = k[r]; }
  const wp = [], wd = [], wi = [], id = new Map(); const vw = (i, j, k) => { const h = (i + j * (nx + 1)) * 40 + k; if (!id.has(h)) { id.set(h, wd.length); wp.push(x0 + i * st, lv(k) - .1, z0 + j * st); const q = F[i + j * (nx + 1)] - k; wd.push(clamp(Math.min(q - .1, .97 - q) * 6, 0, 1.2)); } return id.get(h); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = i + j * (nx + 1), v = [F[a], F[a + 1], F[a + nx + 1], F[a + nx + 2]], q = b + a; if (WEBS.roof(x0 + i * st, z0 + j * st) < 9) continue; if (Math.max(...v) > -.6) G.I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); const k0 = Math.floor(Math.min(...v)), k1 = Math.floor(Math.max(...v)); for (let k = Math.max(0, k0); k <= Math.min(k1, 7); k++) { const A = vw(i, j, k), B = vw(i + 1, j, k), C = vw(i, j + 1, k), D = vw(i + 1, j + 1, k); wi.push(A, C, B, B, C, D); } }
  WEBS.mesh(w, G.build(), WEBS.M.hill); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(wp.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('dep', new THREE.Float32BufferAttribute(wd, 1)); g.setIndex(wi); WEBS.mesh(w, g, water, -3);
};
/* low dams of calcite inside the pools */
WEBS.dams = (w) => {
  const G = new Geo().mat('plaster', '#ffffff', { rough: .5 }), st = w.low ? .8 : .42, W = H('#cfc3a8'); G.s.c = W; for (const [x0, z0, x1, z1, F] of [[0, 8, 24, 27, 0], [0, -27, 24, -8, 0], [19, -13, 40, 13, 1], [36, 14, 50, 31, 1], [36, -31, 50, -14, 1]]) {
    const f = (x, z) => { const d = -WEBS.wet(x, z); if (d < -.4) return -9; return (d + (Math.abs(noise3(x * .3, F + 2, z * .3) - .5) * 5 - 1.1)) / (F ? 2.6 : 3.2); }, nx = Math.ceil((x1 - x0) / st), nz = Math.ceil((z1 - z0) / st), V = new Float32Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) V[i + j * (nx + 1)] = f(x0 + i * st, z0 + j * st);
    const g = (x, z) => { const e = .3, a = f(x + e, z) - f(x - e, z), b = f(x, z + e) - f(x, z - e), l = Math.hypot(a, b) || 1; return [a / l, b / l]; }; for (const lv of F ? [.55, 1.35] : [.62]) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const q = i + j * (nx + 1), c = [[V[q], V[q + 1], 0, 0, 1, 0], [V[q + 1], V[q + nx + 2], 1, 0, 1, 1], [V[q + nx + 1], V[q + nx + 2], 0, 1, 1, 1], [V[q], V[q + nx + 1], 0, 0, 0, 1]].filter(e => (e[0] < lv) !== (e[1] < lv) && Math.min(e[0], e[1]) > -5).map(e => { const t = (lv - e[0]) / (e[1] - e[0]); return [x0 + (i + lerp(e[2], e[4], t)) * st, z0 + (j + lerp(e[3], e[5], t)) * st]; }); if (c.length !== 2) continue; const [A, B] = c, a = g(...A), b = g(...B), y = p => -.2 + (noise3(p[0] * .7, 1, p[1] * .7) - .5) * .12;
      for (const s of [-1, 1]) { const P = [A, B].map((p, k) => { const n = k ? b : a; return [[p[0], y(p), p[1]], [p[0] + n[0] * s * .13, y(p) - .05, p[1] + n[1] * s * .13], [p[0] + n[0] * s * .34, -.62, p[1] + n[1] * s * .34], n]; }), ix = P.map(e => [G.v(...e[0], 0, 1, 0, 1 / 2.6, 0), G.v(...e[1], e[3][0] * s * .7, .7, e[3][1] * s * .7, 1 / 2.6, 0), G.v(...e[2], e[3][0] * s, .15, e[3][1] * s, 1 / 2.6, 0, .6)]), d = (B[0] - A[0]) * a[1] - (B[1] - A[1]) * a[0] > 0 === s > 0; for (let r = 0; r < 2; r++) d ? G.I.push(ix[0][r], ix[0][r + 1], ix[1][r], ix[1][r], ix[0][r + 1], ix[1][r + 1]) : G.I.push(ix[0][r], ix[1][r], ix[0][r + 1], ix[1][r], ix[1][r + 1], ix[0][r + 1]); }
    }
  } w.split(G, { mat: WEBS.M.rock, shadow: false, cell: 60 });
};
/* turquoise water, lit from below, with the palace in it */
WEBS.spring = (w) => {
  const q = w.water({ y: -.34, box: [-1, -32, 62, 32], holes: 1, deep: '#04505a', shallow: '#4fb8ac', foam: '#efe6d2', clear: 1.1, wave: .55, speed: .7 }), m = q.material, f = m.onBeforeCompile, k = m.customProgramCacheKey(); w.filled = 1; q.userData.dyn = 1;
  m.onBeforeCompile = (s, r) => { f(s, r); let c = s.fragmentShader; c = WEBS.swap(c, 'float farShadow(vec3 w){', WEBS.glsl + '\nfloat farShadow(vec3 w){'); c = WEBS.swap(c, 'directLight.color*=liF_;', 'directLight.color*=liF_*wbIn(liP_);'); c = WEBS.swap(c, '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    {float b1=texture2D(nzT,kP*.031+.2).r,c1=texture2D(nzT,kP*.21+t*.011).r,c2=texture2D(nzT,kP*.18-t*.009+.5).r,ca=pow(max(0.,1.-abs(c1-c2)*2.3),11.),lamp=smoothstep(.36,.68,b1);vec3 em=mix(vec3(.002,.055,.08),vec3(.012,.42,.40),lamp)+ca*vec3(.07,.50,.44)*(.2+lamp)+vec3(.05,.30,.27)*smoothstep(1.1,.0,vD);
    float fr=.03+.97*pow(1.-max(dot(wn,vv),0.),5.);em*=(1.-fr*.85)*(1.-fo*.6);vec3 rr=reflect(-vv,normalize(mix(vec3(0.,1.,0.),wn,.42))),pq=vec3(33.,14.,0.)-gW;float ps=dot(pq,rr),pd=length((pq-rr*ps)*vec3(1.,.62,1.));
    vec3 rf=wbWarm*vec3(1.,.72,.35)*.36*exp(-pd*pd*.035)*step(0.,ps)*(.2+1.7*smoothstep(.42,.72,texture2D(nzT,kP*.31+vec2(t*.015,-t*.02)).r));vec3 bq=wbF-gW;vec3 bn=cross(rr,wbS);float bd=abs(dot(bq,bn))/max(length(bn),.01);rf+=wbDay*.13*exp(-bd*bd*.08);
    totalEmissiveRadiance+=em*1.15+rf*fr*1.5;}`); s.fragmentShader = c; }; m.customProgramCacheKey = () => k + 'wb'; return m;
};
/* the shaft of day: light caught on damp air, thicker where the ray through it is longer */
WEBS.shaft = (w) => {
  const S = V3(.4497, .7995, -.3967), g = new THREE.CylinderGeometry(6.7, 6.7, 60, LOW ? 20 : 32, 1, true), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { nzT: NZ, t: SH.t }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float t;uniform sampler2D nzT;const vec3 S=vec3(.4497,.7995,-.3967),F=vec3(11.,0.,1.),X=vec3(.6616,0.,.7499),Y=vec3(.5995,-.5996,-.5290);void main(){vec3 o=cameraPosition,r=normalize(w-o);vec3 q=o-F;vec2 a=vec2(dot(q,X),dot(q,Y)),b=vec2(dot(r,X),dot(r,Y));float A=dot(b,b),B=dot(a,b),C=dot(a,a)-44.;float D=B*B-A*C;if(D<=0.)discard;D=sqrt(D);float t0=max(0.,(-B-D)/A),t1=(-B+D)/A;if(r.y<0.)t1=min(t1,-o.y/r.y);if(t1<=t0)discard;float s=0.;const float n=${LOW ? '3.' : '6.'};for(float i=0.;i<n;i++){vec2 c=(a+b*mix(t0,t1,(i+.5)/n))/6.63;float l=length(c),e=texture2D(nzT,c*.33+.31).r*.65+texture2D(nzT,c*1.1).r*.35;s+=smoothstep(1.,.5,l+(e-.5)*.5)*(.25+1.6*smoothstep(.42,.72,e));}
    float y=(o+r*mix(t0,t1,.5)).y;s*=(t1-t0)/n;float k=(1.-exp(-s*.055))*smoothstep(38.,24.,y)*smoothstep(6.,10.5,length(a))*exp(-t0*.007);k*=.86+.28*texture2D(nzT,vec2(y*.03-t*.006,t*.004+dot(r,X))).r;gl_FragColor=vec4(vec3(.62,.80,.86)*k,1.);}` }), q = WEBS.mesh(w, g, m, 6); q.position.set(11, 0, 1).addScaledVector(S, 26); q.quaternion.setFromUnitVectors(V3(0, 1, 0), S); q.frustumCulled = false;
  // what keeps the day out everywhere else: a lid with a ragged hole. It is only in the shadow picture (layer 8), never on screen
  const P = [], I = [], n = 72, hy = 21, c = [11 + .5625 * hy, 1 - .4962 * hy]; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 6.3 + (noise3(Math.sin(a) * 2.1 + 3, 1, Math.cos(a) * 2.1) - .5) * 2 + (hash3(i, 1, 1) - .5) * .75, x = Math.sin(a), z = Math.cos(a), k = 1 + .22 * Math.pow(x * .75 - z * .66, 2); P.push(c[0] + x * r * k, hy, c[1] + z * r * k, c[0] + x * 260, hy, c[1] + z * 260); const j = (i + 1) % n; I.push(i * 2, i * 2 + 1, j * 2, j * 2, i * 2 + 1, j * 2 + 1); } const lid = new THREE.BufferGeometry(); lid.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lid.setIndex(I); lid.computeVertexNormals(); const L = WEBS.mesh(w, lid, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); L.castShadow = true; L.frustumCulled = false; L.layers.set(8);
};
/* steam off the hot water: soft upright puffs that always face you */
WEBS.steam = (w) => {
  const L = [[25, -4, 7, 7], [31, 7, 8, 8], [37, -6, 9, 8], [44, 9, 11, 9], [52, -9, 12, 10], [9, 17, 7, 3], [9, -17, 7, 3], [50, 22, 11, 8]].slice(0, w.low ? 4 : 8), g = new THREE.PlaneGeometry(1, 1, 1, 1), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { nzT: NZ, t: SH.t, hzM: { value: HZ } }, vertexShader: 'varying vec2 u;varying vec3 w,c;varying float dp;void main(){u=uv;c=instanceMatrix[3].xyz;vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),0.),r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);w=c+r*position.x*s.x+vec3(0.,(position.y+.5)*s.y,0.);vec4 q=viewMatrix*vec4(w,1.);dp=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec2 u;varying vec3 w,c;varying float dp;uniform float t;uniform mat4 hzM;${NOISE_GLSL}${WEBS.glsl}${HAZE_GLSL}void main(){vec2 p=vec2(u.x*.55+c.x*.13,u.y*.5+c.z*.17);float a=texture2D(nzT,p*.55+vec2(.02*sin(t*.1+c.x),-t*.022)).r,b=texture2D(nzT,p*1.4+vec2(a*.2,-t*.041)).r;float e=smoothstep(.0,.42,u.x)*smoothstep(1.,.58,u.x)*smoothstep(0.,.12,u.y)*pow(max(0.,1.-u.y),1.3);float k=smoothstep(.36,.78,a*.62+b*.38)*e*.62*smoothstep(1.5,6.,dp);if(k<.004)discard;vec3 L=mix(vec3(.10,.34,.33),vec3(.17,.22,.22),smoothstep(0.,.6,u.y))+wbIn(w)*vec3(.42,.5,.52);gl_FragColor=vec4(haze(L,w),k);}` });
  const I = new THREE.InstancedMesh(g, m, L.length), M = new THREE.Matrix4(); L.forEach(([x, z, a, h], i) => I.setMatrixAt(i, M.makeScale(a, h, 1).setPosition(x, -.3, z))); I.frustumCulled = false; I.renderOrder = 5; w.G.add(I);
};
/* small eyes in the dark. They go out where you look */
WEBS.eyes = (w) => {
  const rnd = w.rnd, P = [], K = [], n = w.low ? 190 : 620, add = (x, y, z, s) => { const h = rnd(), t = rnd() * 6; for (const [a, b, r] of [[-.5, 0, 1], [.5, 0, 1], [-1.15, .35, .6], [1.15, .35, .6], [-.35, .75, .5], [.35, .75, .5]].slice(0, w.low ? 2 : 6)) { P.push(x + Math.cos(t) * a * s, y + b * s, z + Math.sin(t) * a * s); K.push(r * s, h); } }; for (const p of w.spots(n * .6 | 0, 2.4, 20, .8)) if (!(p[0] > 18 && Math.abs(p[2]) < 34)) add(p[0], p[1] + .5 + rnd() * 2.6, p[2], .06 + rnd() * .1); for (let i = 0; i < n * .4; i++) { const c = WEBS.cols[i * 7 % WEBS.cols.length], a = rnd() * TAU, y = 3 + rnd() * 17; add(c[0] + Math.sin(a) * c[2] * 1.15, y, c[1] + Math.cos(a) * c[2] * 1.15, .07 + rnd() * .1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 2)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: SH.t }, vertexShader: 'attribute vec2 k;uniform float t;varying float a;void main(){vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;vec2 c=gl_Position.xy/gl_Position.w;float s=470.*k.x/-q.z;gl_PointSize=clamp(s,1.5,7.);a=smoothstep(.22,.62,length(c*vec2(1.,.8)-vec2(0.,.1)))*step(.06,fract(t*.21+k.y*7.))*smoothstep(.0,.25,sin(t*.3+k.y*60.)+.75)*min(1.,s/1.6)*exp(q.z*.016);}', fragmentShader: 'varying float a;void main(){vec2 c=gl_PointCoord*2.-1.;float d=dot(c,c);if(d>1.||a<.01)discard;gl_FragColor=vec4(vec3(1.7,1.0,.32)*(1.-d)*a,1.);}' }), q = new THREE.Points(g, m); q.frustumCulled = false; q.renderOrder = 4; w.G.add(q);
};
/* silk hung all through the cave, thicker towards the lair and the enemy's side */
WEBS.weave = (w) => {
  const low = w.low, rnd = w.rnd, T = new WebsThread(), Q = new WebsSheet(), O = new WebsSheet(), C = WEBS.cols, on = (i, y, a) => { const c = C[i], r = c[2] * .95; return [c[0] + Math.sin(a) * r, y, c[1] + Math.cos(a) * r]; }, face = (i, j) => Math.atan2(C[j][0] - C[i][0], C[j][1] - C[i][1]);
  // hammocks slung from column to column, high over the lane, each with its cords
  for (const [i, j, y, wd] of [[0, 8, 16.5, 3], [2, 0, 15.5, 2.4], [3, 1, 15.5, 2.6], [1, 9, 17, 3.4], [5, 1, 16, 3], [4, 2, 15, 2.2], [9, 11, 15, 3], [8, 10, 15.5, 2.6]].slice(0, low ? 5 : 8)) { const a = on(i, y, face(i, j)), b = on(j, y + 1, face(j, i)), l = Math.hypot(a[0] - b[0], a[2] - b[2]), nx = (b[2] - a[2]) / l, nz = -(b[0] - a[0]) / l, sag = l * .11, F = (t, s) => { const k = wd * (.35 + .65 * Math.sin(t * Math.PI)) * s / 2; return [lerp(a[0], b[0], t) + nx * k, Math.max(14.2, lerp(a[1], b[1], t) - sag * 4 * t * (1 - t)) - (1 - s * s) * .7 * Math.sin(t * Math.PI) + .4, lerp(a[2], b[2], t) + nz * k]; }; Q.grid(low ? 8 : 14, 4, (u, v) => F(u, v * 2 - 1), (u, v) => [v * 1.2, .04 + u * .56]); for (const s of [-1, 1]) T.line(Array.from({ length: 11 }, (_, k) => F(k / 10, s)), .07, 4); for (let k = 1; k < 9; k++) T.line([-1, -.5, 0, .5, 1].map(s => F(k / 9 + (hash3(k, i, 2) - .5) * .05, s)), .03, 3); }
  // great round webs: behind the queen, across the far end, between columns
  const big = (c, R, turn, tilt, b = .08) => { O.orb(c, R, turn, tilt, b, low ? 4 : 7); const S = Math.sin(turn), K = Math.cos(turn); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, x = Math.cos(a) * R, y = Math.sin(a) * R, e = 1.5 + hash3(i, R, 1) * .6; T.hang([c[0] + x * K * .5, c[1] + y * .5, c[2] - x * S * .5], [c[0] + x * K * e, c[1] + y * e, c[2] - x * S * e], .03, .05, 4, 3); } };
  big([-41, 10.5, 0], 11.5, Math.PI / 2 - .05, -.12); big([4, 17, -74], 14, .1, .1); big([-31, 13, -24], 7.5, .9, -.1); big([33, 12, -44], 8, -.7, -.12); big([-26, 9.5, 15.5], 5, 1.2, -.1); big([19, 8.5, 45.5], 5, -1.9, -.1); big([-14, 11, -44.5], 6, .5, -.1); if (!low) { big([-33, 13, 38], 7, 2.3, -.1); big([50, 12, 26], 7, -2.4, -.15); big([49, 12, -24], 8, -.9, -.15); }
  // veils on the rock
  const veil = (L, i0, m, drop) => { const n = L.c.length, P = (u) => { const q = i0 + u * m, i = Math.floor(q), f = q - i, a = L.c[((i % n) + n) % n], b = L.c[(((i + 1) % n) + n) % n], N = L.N[((i % n) + n) % n]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), N[0], N[1], L.top[((i % n) + n) % n]]; }; const k3 = 2 + Math.round(m * L.step / 1.5); Q.grid(low ? 8 : 16, low ? 4 : 7, (a, v) => { const u = .5 + (a - .5) * (1 - .38 * Math.pow(v, .7)), [x, z, nx, nz, h] = P(u), t0 = h + .25 + .55 * Math.pow(Math.abs(Math.cos(a * Math.PI * k3)), .6), y = lerp(t0, h * (drop + .16 * Math.sin(a * 11 + i0)), v), o = lerp(.85, -.34, smooth(v * 1.7)) - .16 * Math.sin(v * Math.PI) + .1 * Math.sin(a * 15 + v * 3) * (.3 + v); return [x + nx * o, y, z + nz * o]; }, (u, v) => [u * m * L.step / 3 + i0 * .1, .02 + v * .96], (u, v) => smooth(Math.min(u, 1 - u) * 6) * (.35 + .65 * smooth(v * 3))); };
  WEBS.loops.forEach((L, q) => { const n = L.c.length; let i = 0; while (i < n) { const [x, z] = L.c[i], m = Math.round((2 + rnd() * 2.6) / L.step), near = 1 - clamp((Math.hypot(x + 24, z) - 10) / 12, 0, 1), p = .1 + .34 * smooth((6 - z) / 40) + .5 * near; if (rnd() < p * (low ? .7 : 1) && [0, .5, 1].every(e => { const k = Math.floor(i + m * e) % n; return L.sh[k] < .05 && L.top[k] > 2.3; })) veil(L, i, m, .02 + rnd() * .5); i += m + Math.round((.6 + rnd() * 2.4) / L.step); } });
  // cords from the palace to the shore, the silk pillar and the columns about
  const [px, pz] = WEBS.PAL, r8 = (a, r, y) => [px + Math.sin(a) * r, y, pz + Math.cos(a) * r]; for (const [a, b] of [[r8(-1.5, 9, 9.5), [13.6, 9.6, .1]], [r8(-1.7, 9, 9.5), [13.4, 9.3, -.2]], [r8(.5, 9, 9.5), on(10, 8, 3.6)], [r8(2.6, 9, 9.5), on(11, 8, -.4)], [r8(1.4, 9, 9.5), on(12, 10, -1)], [r8(1.9, 9, 9.5), on(13, 10, -1)], [r8(-.7, 9, 9.5), [18.6, 6.4, 28.5]], [r8(-2.5, 9, 9.5), [18.6, 6.4, -28.5]]]) { T.hang(a, b, .08, .06, 9, 4); for (let i = 1; i < 5; i++) { const t = i / 5, p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - .08 * 4 * t * (1 - t) * Math.hypot(a[0] - b[0], a[2] - b[2]), lerp(a[2], b[2], t)]; T.line([p, [p[0], p[1] - .5 - hash3(i, a[0], 1) * 1.4, p[2]]], [.03, .012], 3); } }
  // the pillar in the light, wound from foot to crown
  { const x = 13.5, z = 0, h = 9.6; Q.grid(low ? 14 : 26, low ? 5 : 10, (u, v) => { const a = u * TAU, r = 1.68 - .62 * Math.pow(1 - v, .8) + .1 * Math.sin(a * 5 + v * 4) + .7 * Math.pow(1 - v, 7) + .22 * Math.pow(v, 9); return [x + Math.sin(a) * r, h * (1 - v) + .05, z + Math.cos(a) * r]; }, (u, v) => [u * 3, .02 + v * .72]); for (let i = 0; i < (low ? 9 : 20); i++) { const a = i * 2.4, t = .2 + .75 * hash3(i, 4, 4); T.line(Array.from({ length: 13 }, (_, k) => { const e = a + k * .42, v = t + (k / 12 - .5) * .24 * (i % 2 ? 1 : -1), r = 1.76 - .62 * Math.pow(v, .8); return [x + Math.sin(e) * r, v * h, z + Math.cos(e) * r]; }), .034, 4); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, R = 5 + 4 * hash3(i, 2, 2); T.hang([x + Math.sin(a) * .7, 9.4, z + Math.cos(a) * .7], [x + Math.sin(a) * R, 21 + 6 * hash3(i, 5, 1), z + Math.cos(a) * R], .04, .06, 6, 4); } }
  WEBS.T = T; WEBS.Q = Q; WEBS.O = O;
};
/* things that were here before you: travellers, horses, a sewing room, washing on the line */
WEBS.life = (w) => {
  const low = w.low, rnd = w.rnd, T = WEBS.T, Q = WEBS.Q, m = WEBS.M.kit, up = (x, y, z, h = 9, r = .02) => T.line([[x, y, z], [x + (hash3(x, z, 1) - .5) * .4, y + h, z + (hash3(z, x, 2) - .5) * .4]], r, 3), A = [], B = [], K = [];
  // travellers on their feet against the rock, or hanging by them. [x, y, z, turn, scale, tilt]
  const man = (hat, x, y, z, turn, s = 1.06, rx = 0, rz = 0) => (hat ? B : A).push([x, y, z, turn, s, rx, rz]);
  for (const s of [1, -1]) { man(1, -21.1, .45, 17.6 * s, 1.5, 1.08, -.06); man(0, -21.9, .45, 16.4 * s, 1.4, 1, -.08, .06); man(0, -21.2, .45, 15.3 * s, 1.65, 1.12, -.05, -.05); } K.push([-23.8, 1.2, 17.4, 2.2, 1.1, 0, .06]); up(-23.8, 3.2, 17.4); T.hang([-23.4, 3.1, 17.9], [-23.8, 5.6, 17.4], .02, .03, 3); T.hang([-24.2, 3.1, 16.9], [-23.8, 5.6, 17.4], .02, .03, 3);
  K.push([22.6, .9, -35.3, -1.9, 1.15, 0, -.05], [24.4, 1.4, -38.2, -1.2, 1.05, .05, 0]); up(22.6, 3, -35.3); up(24.4, 3.4, -38.2); for (const [x, z, h, t] of [[21.3, -37.9, 1.2, -1.7], [21.6, -33.7, 1.5, -1.2], [23, -40.2, 1.3, -.7]]) { man(x > 22, x, h, z, t, 1.06); up(x, h + 1.8, z); }
  for (const [x, z, h] of [[-13, -30, 6.4], [-6.2, -31.4, 7.4], [-11.6, 30.4, 7], [-32, -6.5, 5.6], [-33.4, 4.4, 6.2], [-31, 8.6, 5], [-29.5, -10.4, 6.6], [21.5, 30, 6.2], [21.6, -30.4, 5.4], [-20.8, -34.4, 5.2], [15.6, -47.4, 5.8], [-15.2, -52, 5.4]]) { rnd() < .5 ? man(rnd() < .4, x, h, z, rnd() * 6, 1.1) : A.push([x, h + 1.9, z, rnd() * 6, 1.1, Math.PI, 0]); up(x, h + 1.8, z, 14); } // well above heads, over the rock
  man(0, 14.75, 2.4, 1.1, .9, 1.02, .1); man(1, 12.55, 3.7, 1.2, -.6, 1, .12); man(0, 14.1, 4.6, -1.35, 2.8, 1.02, .1); // three on the pillar, in the light
  w.put(WEBS.traveller(0).build(), m, A, { shade: .5, cell: 60 }); w.put(WEBS.traveller(1).build(), m, B, { shade: .5, cell: 60 }); w.put(WEBS.horse().build(), m, K, { shade: .9, cell: 90 });
  // seven robes drying beside the water, and more by the shrines' bank
  const R = new Geo(), cl = ['#8c332f', '#ad6236', '#b3944c', '#577d62', '#417882', '#4a5f8c', '#7b5b80'], line = (a, b, cs, h = 2.05) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = Math.atan2(-dz, dx); R.mat('wood', '#7a6a3e', { rough: .8 }); for (const p of [a, b]) R.tube([[p[0], -1, p[1]], [p[0] + .03, h * .6, p[1]], [p[0], h + .35, p[1] + .04]], .045, .035, 6, 1).tube([[p[0] - .2, h + .5, p[1]], [p[0] + .1, h - .1, p[1]]], .025, .02, 5, 1); R.tube([[a[0], h, a[1]], [(a[0] + b[0]) / 2, h - .07, (a[1] + b[1]) / 2], [b[0], h, b[1]]], .03, .03, 5, 3); cs.forEach((c, i) => { const f = (i + .5 + (hash3(c, l, 1) - .5) * .3) / cs.length; R.at(lerp(a[0], b[0], f), h - .06 * Math.sin(f * Math.PI), lerp(a[1], b[1], f), t, 1, g => WEBS.robe(g, cl[c], c % 2 ? '#d8c89a' : '#e8e0cc', .98)); }); };
  line([6.2, 22.4], [11.6, 22.5], [0, 2]); line([11.6, 22.5], [16.2, 24], [4]); line([20.9, 4.6], [24.2, 7.5], [3]); line([38, 13.6], [39.8, 18.6], [5, 1]); line([21, -4.8], [24.2, -7.6], [6]); const rm = KIT.mat({ side: 1, sway: .05 }); w.split(R, { mat: rm, shadow: false, cell: 60 });
  // the sewing room: frames, stools, baskets of silk, a ball the sisters play with
  const F = new Geo(), wood = '#6a4426', fr = [[21.9, 38.4, -1.9], [23.6, 35.2, -1.35], [22.2, 33.9, -1.0]]; fr.forEach(([x, z, t], i) => F.at(x, .5, z, t, 1, g => { g.mat('wood', wood); for (const s of [-1, 1]) { g.box(.07, 1.5, .07, s * .72, 0, 0); g.box(.08, .07, .7, s * .72, 0, 0); g.box(.05, .5, .05, s * .72, .05, .2); } g.box(1.6, .08, .06, 0, .55, 0).box(1.6, .08, .06, 0, 1.42, 0); g.mat('cloth', '#d8cbb0', { scale: .5 }); for (let k = 0; k < 9; k++) g.tube([[-.68 + k * .17, .6, .04], [-.68 + k * .17, 1.42, .04]], .006, .006, 3, 1); g.mat('wood', '#7a5230').lathe([[.2, 0], [.17, .1], [.17, .36], [.21, .42], [0, .44]], 8, { z: .75, x: (i - 1) * .2 }); }));
  for (const [x, z, c] of [[22.9, 37.3, '#b8402e'], [22.4, 36.7, '#3f7f8a'], [22.7, 36, '#c99a3a'], [21.4, 35.3, '#d9d2c0']]) F.mat('paper', '#8a6a3c', { scale: .4 }).lathe([[.2, .5], [.26, .75], [.24, .77], [.18, .6]], 10, { x, z }).mat('cloth', c, { scale: .3 }).lathe([[.21, .68], [.16, .82], [0, .86]], 9, { x, z }); F.mat('cloth', '#a8382c', { scale: .4 }).lathe([[0, 0], [.1, .02], [.16, .11], [.1, .2], [0, .22]], 10, { x: 21, y: .5, z: 37.5 });
  // buckets, combs and seven pairs of shoes on the bath's edge
  for (const [x, z] of [[20.9, 3.4], [21.3, 3.9], [20.8, -3.2], [36.4, 13.6]]) F.mat('planks', '#8a6238', { scale: .5 }).lathe([[.19, .02], [.24, .36], [.215, .36], [.17, .08]], 10, { x, z, y: .2 }).mat('metal', '#6a5a3a').lathe([[.215, .3], [.225, .34]], 10, { x, z, y: .1 }); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) F.at(20.55 + i * .06, .26, -1.6 + i * .5, 1.57, 1, g => g.mat('cloth', cl[i], { scale: .3 }).lathe([[.045, 0], [.05, .03], [.02, .05]], 7, { x: s * .07, sz: 2.4 }));
  // the stone that names the place
  F.at(-1.65, .4, 34.1, .75, 1, g => { g.mat('marble', '#7d776b', { rough: 3 }).box(1.7, .4, .8, 0, 0, 0, { bev: .08 }).box(1.25, 2.3, .3, 0, .4, 0, { bev: .06 }).lathe([[.62, 0], [.62, .3]], 20, { sz: .01 }).at(0, 2.7, -.15, 0, 1, q => q.add(new THREE.CylinderGeometry(.625, .625, .3, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0, .15))); }); w.split(F, { mat: m, cell: 60 });
  const tx = canvasTex(128, 320, g => { g.fillStyle = '#5a554b'; g.fillRect(0, 0, 128, 320); g.font = '900 88px "Yuji Boku","Noto Serif SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; '盤絲洞'.split('').forEach((c, i) => { g.fillStyle = '#26221c'; g.fillText(c, 62, 62 + i * 98); g.fillStyle = '#b8341f'; g.fillText(c, 65, 65 + i * 98); }); }), s = WEBS.mesh(w, new THREE.PlaneGeometry(.82, 2.05), WEBS.teach(new THREE.MeshStandardMaterial({ map: tx, roughness: .8 }), 'wbS')); s.position.set(-1.65 + Math.sin(.75) * .165, 1.97, 34.1 + Math.cos(.75) * .165); s.rotation.y = .75;
  const em = canvasTex(256, 160, g => { g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, 256, 160); const r = rng(5); for (const [x, y, k, c] of [[84, 84, 1, '#b8324a'], [150, 62, .75, '#d8687a'], [186, 108, .6, '#b8324a']]) for (let i = 0; i < 34; i++) { const a = r() * 6.3, q = r() * 26 * k; g.fillStyle = shadeHex(c, .6 + r() * .7); g.beginPath(); g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q, 11 * k, 7 * k, a, 0, 7); g.fill(); } g.strokeStyle = '#3f6a4a'; g.lineWidth = 3; for (const [a, b, c, d] of [[84, 100, 60, 156], [150, 74, 120, 156], [186, 116, 150, 156]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a, d, c, d); g.stroke(); } g.strokeStyle = '#2f5f9a'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(214 - i * 9, 34 + i * 3, 9, 3.4, 6); g.stroke(); } }); w.put(new THREE.PlaneGeometry(1.36, .76), WEBS.teach(new THREE.MeshStandardMaterial({ map: em, roughness: .9, side: THREE.DoubleSide }), 'wbS'), fr.map(([x, z, t]) => [x + Math.sin(t) * .045, 1.52, z + Math.cos(t) * .045, t, 1]), { shadow: false, cell: 90 });
  // sacs of eggs round the lair, faintly alive
  const E0 = [], eg = new Geo().mat('cloth', '#cbb99a', { glow: .05, scale: .5, rough: .7 }).lathe([[0, -.5], [.3, -.42], [.47, -.15], [.5, .1], [.38, .38], [.14, .54], [0, .57]], low ? 9 : 14).mat('cloth', '#d9d0bc', { scale: .5 }); for (const q of [.4, -.5]) eg.tube(Array.from({ length: 11 }, (_, i) => { const e = i / 10 * TAU; return [Math.sin(e) * .5 * Math.cos(Math.sin(e) * q), Math.sin(e) * q * .5 + .05, Math.cos(e) * .5]; }), .018, .018, 3, 1); for (const [x, z] of [[-33.8, 7.4], [-35.6, 3], [-35.4, -3.6], [-33.4, -7.8], [-27, 11.9], [-27.4, -11.8]]) for (let i = 0; i < (low ? 5 : 13); i++) { const a = rnd() * TAU, r = rnd() * 1.4; E0.push([x + Math.sin(a) * r, WEBS.top(x, z) * .8 + rnd() * 1.6, z + Math.cos(a) * r, rnd() * 6, .3 + rnd() ** 2 * .85, rnd() - .5, rnd() - .5]); } w.put(eg.build(), m, E0, { shadow: false, cell: 60 });
};
/* the rule of this cave: webs on the floor. Pale, raised and heavy, so nobody walks into one unseen */
WEBS.traps = (w) => {
  const S = new WebsSheet(), P = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], uv = (a, r) => [.5 + Math.cos(a) * r * .493, .5 + Math.sin(a) * r * .493]; S.grid(26, 5, (u, v) => P(Math.PI / 2 - u * TAU, v * 1.16, .05 + .1 * Math.pow(1 - v, 2)), (u, v) => uv(u * TAU, v)); S.grid(26, 5, (u, v) => { const r = v * .86, k = 1 - v; return P(Math.PI / 2 - u * TAU, r, .06 + .26 * k * k + .03 * Math.sin(u * TAU * 5) * v); }, (u, v) => uv(u * TAU + 1.1, v * .8));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; for (const s of [0, 1]) S.grid(4, 1, (u, v) => { const p = P(a, lerp(.04, 1.12, u), lerp(.42, .03, Math.pow(u, .6)) + (s ? 0 : (v - .5) * .035)); if (s) { p[0] += Math.cos(a) * (v - .5) * .035; p[2] -= Math.sin(a) * (v - .5) * .035; } return p; }, (u, v) => [.5 + u * .45, .5 + (v - .5) * .006]); }
  const g = S.build(), m = WEBS.silk({ tex: WEBS.tex('net', w.low ? 256 : 512), body: 1.6, film: .85, alpha: .97, lift: .5, sway: 0, floor: 1 }); m.addEventListener('dispose', () => m.uniforms.tx.value.dispose()); w.webM = MAP.webs.map((q, i) => { const G = new THREE.Group(), k = new THREE.Mesh(g, m); k.scale.set(q.r, 1.15, q.r); k.renderOrder = 2; G.add(k); G.position.set(q.x, 0, q.z); G.rotation.y = i * 1.3; w.G.add(G); w.shade(q.x, q.z, q.r * .8, .55); return G; });
};
/* lamps, and the colour they and the water throw on floor and heroes */
WEBS.lamps = (w) => {
  const T = WEBS.T, L = [[], []]; for (const p of w.lampSpots({ every: 7, off: 5.6 })) { if (Math.hypot(p[0] - 11, p[2] - 1) < 9.5) continue; const e = p[2] < 0 ? 1 : 0, y = 3.05 + hash3(p[0], p[2], 1) * .5; L[e].push([p[0], y, p[2], p[3], 1]); T.line([[p[0], y + .34, p[2]], [p[0] + .1, y + 7, p[2]], [p[0], 27, p[2] + .2]], .016, 3); w.glow(p[0], p[2], e ? '#ff7a46' : '#ffae66', 5.4, 1.25); }
  for (const [x, y, z, e] of [[21.6, 2.9, 36.6, 0], [21.6, 3, -36.2, 1], [-3, 3.1, 36.2, 0], [34.4, 3.3, 23.6, 0], [34.4, 3.3, -23.6, 1], [-26, 3.1, 33.6, 0], [-26, 3.1, -33.6, 1], [-20.6, 3.3, 16.6, 0], [-20.6, 3.3, -16.6, 1], [12.4, 3.2, 52, 0], [-12.4, 3.2, 52.5, 0], [2, 3.5, 63.4, 0], [12.4, 3.2, -52, 1], [-12.4, 3.2, -52.5, 1]]) { L[e].push([x, y, z, x, 1.05]); T.line([[x, y + .34, z], [x + .1, y + 7, z], [x, 26, z]], .016, 3); w.glow(x, z, e ? '#ff7a46' : '#ffae66', 5.6, 1.3); }
  for (const [x, y, k] of [[-15, 9, 3.4], [-8, 13.5, 2.6], [-2.5, 7, 3], [4.5, 11.5, 3.6], [11, 7.5, 2.8], [17, 12.5, 3]]) { L[1].push([x, y, -77 - Math.abs(x) * .1, x, k]); T.line([[x, y + .34 * k, -77], [x, 34, -77]], .05, 3); } // the queen's store of light, behind the enemy's gate
  w.put(WEBS.lantern({ col: '#ff9a3c', glow: 2.7 }), KIT.mat(), L[0], { shadow: false, cell: 45 }); w.put(WEBS.lantern({ col: '#ff5a2a', glow: 2.5, tassel: '#4a1a18' }), KIT.mat(), L[1], { shadow: false, cell: 45 });
  for (const q of WEBS.loops) for (let i = 0; i < q.c.length; i += Math.round(2.6 / q.step)) { const [x, z] = q.c[i], [a, b] = q.N[i]; if (q.sh[i] > .3) w.glow(x + a * 2, z + b * 2, '#1fc8bc', 4.4, .34 * q.sh[i]); else w.shade(x, z, 1.15, .5); }
  w.glow(11, 1, '#c8e0ea', 9, .25); for (const [x, z] of [[-33, 6], [-34.6, 0], [-33, -6]]) w.glow(x, z, '#d8702a', 6, .5); w.glow(-24, 0, '#a8b4c0', 9, .12);
};

ARENAS.webs = {
  ownSolids: true,
  /* sky, light, ground and colours. The sky is only what wet stone reflects: nobody sees it */
  look: {
    fog: ['#14323a', 30, 150], sky: ['#0b1a1e', '#0f282d', '#143c41'], sunDir: [.5, .34, -.8], sunC: '#a8d4d8', disc: 0, discK: 0, stars: 0, cloud: ['#20343a', 0], clouds: { cover: 0, amount: 0 }, sun: ['#eef5f2', 3.4], at: [.45, .8, -.397], hemi: ['#86a8b0', '#315a54', .62], light: { fill: '#cfe0dc' }, softbox: 2.2,
    haze: { color: '#12303a', sun: '#6fb0b4', sunK: .3, density: .0098, start: 12, fall: .01, floor: 0, max: .92, tight: 5 }, below: { kind: 'none' }, grime: { tint: '#26352c', k: .4 }, wind: [.3, .2, .5], far: false, rock: ['#1c2a2a', '#6f675a'], lamp: '#ffb060',
    high: 1.8, post: { ev: 1.2, contrast: 1.06, sat: 1.05, bloom: .85, shafts: 0, ao: 1, vignette: 1 }, grade: [[.95, 1.01, 1.05], [1.03, 1, .97], 1],
    ground: { base: 'plaster', tint: '#77726a', scale: 1.7, second: 'rock', secondTint: '#665f54', secondK: .4, wear: 'dirt', wearTint: '#524e47', road: 'slabs', roadTint: '#59564f', roadScale: 1.5, roadRough: 1, joint: .5, jointTint: '#4a5148', slope: 'plaster', slopeTint: '#8e8878', slopeScale: 1.2, wet: .16, team: .06, hole: 2.4, pathW: 7.4, bounce: '#2f5a58', edge: { kind: 'flat', margin: 25, reach: 23, h: (x, z, d, n, m) => WEBS.land(x, z, d, n, m) } },
  },
  /* scenery: runs once with this = World */
  props() {
    const low = this.low; WEBS.M = { rock: WEBS.stoneM(1), shell: WEBS.stoneM(1, 1), hill: WEBS.stoneM(1, 1), kit: WEBS.stoneM(0), strand: WEBS.silk({ lift: .2, sway: .03 }), curtain: WEBS.silk({ tex: WEBS.tex('silk', low ? 256 : 512), body: 1.5, film: 1.1, lift: .13 }), orb: WEBS.silk({ tex: WEBS.tex('orb', low ? 512 : 1024), body: 1.7, film: .8, lift: .2 }) }; for (const k of ['curtain', 'orb']) { const q = WEBS.M[k]; q.addEventListener('dispose', () => q.uniforms.tx.value.dispose()); } WEBS.M.curtain.uniforms.tx.value.wrapS = THREE.RepeatWrapping; WEBS.M.lit = WEBS.silk({ tex: WEBS.M.curtain.uniforms.tx.value, body: 1.6, film: 4, alpha: .96, lift: .1, lit: [1.25, .62, .22] });
    // the floor learns the cave's light, and grows rings of calcite where nobody walks
    WEBS.teach(this.floor.material, 'wbG', q => WEBS.swap(q, 'gSp=C.a;', `{float rdw=smoothstep(.25,.75,C.r);gN.xy=mix(gN.xy,vec2(.5),.5*rdw);lay(rdw*smoothstep(.41,.60,n3*.55+n1*.45),gL.x,gS.x,c0*.6,.25);float kk=1.-smoothstep(.15,.75,C.r);if(kk>.02){float rk=texture2D(nzT,kP*.024+.13).r*8.+texture2D(nzT,kP*.13+.4).r*1.2,rf=fract(rk);float dam=smoothstep(.80,.93,rf)*smoothstep(1.,.97,rf)*kk;gA.rgb=mix(gA.rgb,vec3(.34,.30,.235)*(.7+.6*n2),dam*.8);C.b=max(C.b,smoothstep(.3,.9,rf)*kk*.58*(1.-dam));gN.b=mix(gN.b,.45,dam);${low ? '' : 'float r2=texture2D(nzT,(kP+vec2(.12,0.))*.024+.13).r*8.+texture2D(nzT,(kP+vec2(.12,0.))*.13+.4).r*1.2,r3=texture2D(nzT,(kP+vec2(0.,.12))*.024+.13).r*8.+texture2D(nzT,(kP+vec2(0.,.12))*.13+.4).r*1.2;gG+=vec3(rk-r2,0.,rk-r3)*4.*smoothstep(.72,.86,rf)*kk;'}}}gSp=C.a;`));
    WEBS.walls(this); WEBS.pillars(this); let water; const add = () => { WEBS.mesh(this, WEBS.T.build(), WEBS.M.strand); WEBS.mesh(this, WEBS.Q.build(), WEBS.M.curtain, 3); WEBS.mesh(this, WEBS.O.build(), WEBS.M.orb, 3); WEBS.T = WEBS.Q = WEBS.O = WEBS.tab = null; }; this.filled = 1; this.poolL = [];
    // the rest is built one piece a frame, so the page never stands still for long
    for (const f of [() => WEBS.shell(this), () => { water = WEBS.spring(this); WEBS.shaft(this); }, () => WEBS.palace(this), () => { WEBS.weave(this); WEBS.lamps(this); WEBS.traps(this); }, () => { WEBS.life(this); add(); }, () => WEBS.hill(this, water), () => { WEBS.dams(this); WEBS.eyes(this); WEBS.steam(this); WEBS.tab = WEBS.loops = WEBS.cols = null; }]) this.later(f);
  },
  /* one drifting particle: x, z near the camera, r = random, P = another random spot */
  air(fx, at, x, z, r, P) {
    const y = r() * 8, s = y / .7995, a = r() * 6.3, q = Math.sqrt(r()) * 5.4; if (r() < .5 && Math.hypot(at.x - 11, at.z - 1) < 27) return fx.add.spawn(11 + .4497 * s + Math.cos(a) * q, y + .2, 1 - .3967 * s + Math.sin(a) * q, .12, -.1 - r() * .12, .08, 5, .05, .04, fx.col('#e4efe8', 1.5), .75, 0, 0, .12);
    if (r() < .3) fx.nor.spawn(x, 2.5 + r() * 4, z, (r() - .5) * .3, -.22, (r() - .5) * .3, 7, .13, .11, fx.col('#d8d4c6'), .42, 4, 0, .12, .8); else fx.add.spawn(x, r() * 3, z, (r() - .5) * .3, .06 + r() * .1, (r() - .5) * .3, 5, .05, .03, fx.col(r() < .5 ? '#9fe0d4' : '#ffcf94', 1.2), .5, 0, 0, .25);
  },
};
