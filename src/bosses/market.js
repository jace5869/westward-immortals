/* ============================================================
   THE LANTERN LION — boss of the Lantern Night Market.
   A festival lion costume that woke up with nobody inside: a bamboo-and-paper
   head lit from within like a lantern, a rippling body of scaled silk, four
   fringed legs. One skinned mesh (one draw call) plus one flare sprite.
   Everything is generated here: geometry, the painted head texture, the shader.
   ============================================================ */
BOSSES.market = (() => {
  const D2R = Math.PI / 180, V3 = THREE.Vector3, HC = [0, 3.25, 2.05], EYE = [30, 8], LAMP = [0, -.12, .22];
  const hx = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const RED = hx('#c9271b'), RED2 = hx('#8a1410'), GOLD = hx('#f0b030'), GOLD2 = hx('#b87a18'), TEAL = hx('#0e6a72'), TEAL2 = hx('#0a3f48'), CREAM = hx('#f4e6c6'), WHITE = hx('#fbf3e2'), INK = hx('#1b0b08'), BAMBOO = hx('#5a3a1c');
  const hsh = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };

  /* ---------- the head as a radius around its centre: direction in degrees (az: 0 = front, + = its left; el: + = up) ---------- */
  const dirOf = (az, el) => { const a = az * D2R, e = el * D2R, c = Math.cos(e); return [Math.sin(a) * c, Math.sin(e), Math.cos(a) * c]; };
  const gb = (az, el, a0, e0, sa, se, amp) => { const da = (az - a0) * Math.cos(el * D2R), de = el - e0; return amp * Math.exp(-da * da / (sa * sa) - de * de / (se * se)); };
  const g2 = (az, el, a0, e0, sa, se, amp) => gb(az, el, a0, e0, sa, se, amp) + gb(az, el, -a0, e0, sa, se, amp);
  const baseR = (d) => 1 / Math.sqrt((d[0] / 1.3) ** 2 + (d[1] / 1.12) ** 2 + (d[2] / (d[2] < 0 ? 1.05 : 1.3)) ** 2);
  const headR = (az, el) => baseR(dirOf(az, el)) + gb(az, el, 0, 54, 46, 22, .1) + g2(az, el, 31, 28, 25, 8, .25) + g2(az, el, EYE[0], EYE[1] - 1, 13, 11, -.07) + gb(az, el, 0, 8, 9, 18, .1) + gb(az, el, 0, -13, 13, 10, .3) + g2(az, el, 24, -27, 28, 9, .23) + gb(az, el, 0, -29, 18, 8, .1) + g2(az, el, 64, -12, 20, 16, .14);
  const cut = (az) => { const A = Math.abs(az); return lerp(-37 + 14 * smooth(A / 95), -68, smooth((A - 97) / 22)); };      // the upper lip line: a grin that rises to the corners
  const jawR = (az, el) => { const d = dirOf(az, el), A = Math.abs(az); let r = (baseR(d) + g2(az, el, 26, -45, 34, 7, .15) + gb(az, el, 0, -44, 22, 7, .1) + gb(az, el, 0, -62, 40, 14, .1) + gb(az, el, 0, -13, 13, 10, .3) * .0) * (1 - .05 * smooth((A - 78) / 26)); if (d[1] * r < -1.02) r = -1.02 / d[1]; return r; };
  const hp = (az, el, r) => { const d = dirOf(az, el); return [HC[0] + d[0] * r, HC[1] + d[1] * r, HC[2] + d[2] * r]; };

  /* ---------- the painted paper of the head: colour + how much light each spot lets through (alpha) ---------- */
  function paint(low) {
    const W = low ? 512 : 1024, Hh = W / 2, k = W / 360, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; return c; }, cc = mk(), mc = mk(), g = cc.getContext('2d', { willReadFrequently: true }), m = mc.getContext('2d', { willReadFrequently: true });
    const X = (az) => (az / 360 + .5) * W, Y = (el) => (90 - el) / 180 * Hh, gray = (t) => { const v = Math.round(t * 255); return `rgb(${v},${v},${v})`; };
    const ink = (col, tr, fn, lw, sym = 1) => { for (const [c, st] of [[g, col], [m, gray(tr)]]) for (let s = 0; s <= sym; s++) { c.save(); if (s) { c.translate(W, 0); c.scale(-1, 1); } c.beginPath(); fn(c); if (lw) { c.lineWidth = lw * k; c.strokeStyle = st; c.lineCap = c.lineJoin = 'round'; c.stroke(); } else { c.fillStyle = st; c.fill(); } c.restore(); } };
    const circ = (az, el, r) => (c) => c.arc(X(az), Y(el), r * k, 0, TAU), line = (pts) => (c) => pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])));
    const quad = (a, b, d) => (c) => { c.moveTo(X(a[0]), Y(a[1])); c.quadraticCurveTo(X(b[0]), Y(b[1]), X(d[0]), Y(d[1])); };
    const spiral = (az, el, r, turns, dir = 1, a0 = 0) => (c) => { for (let i = 0; i <= 56; i++) { const t = i / 56, a = a0 + dir * t * turns * TAU, rr = r * (1 - t * .88), x = X(az) + Math.cos(a) * rr * k, y = Y(el) + Math.sin(a) * rr * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } };
    const band = (f0, f1, a0 = -180, a1 = 180) => (c) => { for (let a = a0; a <= a1; a += 2) a === a0 ? c.moveTo(X(a), Y(f0(a))) : c.lineTo(X(a), Y(f0(a))); for (let a = a1; a >= a0; a -= 2) c.lineTo(X(a), Y(f1(a))); c.closePath(); };
    const R = '#cf2a1c', GD = '#f3b62e', TL = '#0e6a72', CR = '#f6e7c2', BK = '#1c0b08', WH = '#fff6e2';
    // ground: vermilion paper, darker towards the crown and the back
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#9c1812'); gr.addColorStop(.3, '#d32f1e'); gr.addColorStop(.72, '#c72618'); gr.addColorStop(1, '#8e1610'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); m.fillStyle = gray(.86); m.fillRect(0, 0, W, Hh);
    // the back of the head: teal with gold scale arcs
    ink(TL, .6, (c) => c.rect(X(112), 0, X(180) - X(112), Hh)); for (let e = 60; e > -70; e -= 11) for (let a = 118 + (Math.round(e / 11) % 2 ? 5 : 0); a < 180; a += 10) ink(GD, .4, (c) => c.arc(X(a), Y(e), 5 * k, .1, Math.PI - .1), .9);
    ink(GD, .45, line([[112, 90], [112, -90]]), 2.2); ink(BK, .15, line([[114.2, 90], [114.2, -90]]), .7);
    // glued paper patches
    let sd = 7; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 90; i++) { const x = rn() * W, y = rn() * Hh, w = (8 + rn() * 26) * k, h = (6 + rn() * 18) * k, d = rn() < .5; g.fillStyle = d ? 'rgba(60,0,0,.07)' : 'rgba(255,220,170,.06)'; g.fillRect(x, y, w, h); m.fillStyle = d ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.1)'; m.fillRect(x, y, w, h); }
    // crown: flame tongues sweeping back from the brows, and gold cloud curls
    for (const [a, b, d, w] of [[[13, 36], [26, 50], [16, 70], 6], [[30, 37], [48, 52], [42, 74], 7], [[50, 34], [70, 44], [72, 66], 6], [[70, 26], [92, 34], [100, 54], 5]]) { ink(BK, .12, quad(a, b, d), w + 2.6); ink(GD, .42, quad(a, b, d), w + 1.2); ink(TL, .62, quad(a, b, d), w - 1); ink('#3fb4b0', .8, quad(a, [b[0] - 1, b[1]], d), w * .22); }
    ink(BK, .12, spiral(0, 52, 14, 2.1, 1, -1.2), 5.4, 0); ink(GD, .45, spiral(0, 52, 14, 2.1, 1, -1.2), 3.6, 0); ink('#ffe69a', .6, spiral(0, 52, 14, 2.1, 1, -1.2), .9, 0);
    for (const [a, e, r, t] of [[20, 76, 6, 1.5], [58, 78, 6, 1.4], [86, 70, 7, 1.5], [95, 20, 7, 1.6], [98, -10, 6, 1.4]]) { ink(BK, .12, spiral(a, e, r, t, 1, 2), 2.6); ink(GD, .45, spiral(a, e, r, t, 1, 2), 1.5); }
    // brows
    ink(BK, .1, quad([5, 22], [30, 38], [62, 21]), 11.5); ink(GD, .42, quad([5, 22], [30, 38], [62, 21]), 9.6); ink(TL, .55, quad([6, 22.5], [30, 38], [61, 21.5]), 7); for (let i = 0; i < 7; i++) { const t = i / 6, a = lerp(9, 58, t), e = lerp(lerp(22.5, 38, t), lerp(38, 21.5, t), t); ink(WH, 1, circ(a, e, 1.25)); }
    // eye surrounds
    ink(BK, .08, circ(EYE[0], EYE[1], 20.5)); ink(GD, .45, circ(EYE[0], EYE[1], 18.8)); ink(R, .8, circ(EYE[0], EYE[1], 16.6)); ink(WH, 1, circ(EYE[0], EYE[1], 15)); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ink(R, .75, line([[EYE[0] + Math.cos(a) * 11.5, EYE[1] + Math.sin(a) * 11.5], [EYE[0] + Math.cos(a) * 14.6, EYE[1] + Math.sin(a) * 14.6]]), 1.1); }
    // cheeks: blush, swirl, a ring of dots
    ink(BK, .1, circ(64, -12, 14.6)); ink(GD, .45, circ(64, -12, 13.6)); ink('#f7a48e', .98, circ(64, -12, 12.2)); ink(TL, .55, spiral(64, -12, 9.5, 1.8, 1, .6), 2.6); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ink(WH, 1, circ(64 + Math.cos(a) * 17.5, -12 + Math.sin(a) * 17.5, .9)); }
    // bridge of the nose and the nose itself
    ink(BK, .1, line([[0, 37], [0, 0]]), 10.6, 0); ink(GD, .45, line([[0, 37], [0, 0]]), 9, 0); for (const e of [30, 21, 12, 3]) ink(R, .8, (c) => { c.moveTo(X(0), Y(e + 3.4)); c.lineTo(X(2.6), Y(e)); c.lineTo(X(0), Y(e - 3.4)); c.lineTo(X(-2.6), Y(e)); c.closePath(); }, 0, 0);
    ink(BK, .1, circ(0, -13, 14.4), 0, 0); ink(GD, .45, circ(0, -13, 13.4), 0, 0); ink(TL, .6, circ(0, -13, 12), 0, 0); ink(GD, .45, spiral(6.2, -16.5, 4.6, 1.5, -1, 3), 1.5); ink('#3fb4b0', .85, circ(0, -8, 3.2), 0, 0);
    // whisker pads
    ink(CR, .95, circ(27, -25, 8.5)); ink(BK, .1, circ(27, -25, 8.5), .8); for (const [a, e] of [[23, -23], [27, -22], [31, -23.5], [25, -27], [29.5, -27.5]]) ink(BK, .1, circ(a, e, .95));
    // lips: cream bands above and below the mouth line, dotted
    ink(CR, .95, band((a) => cut(a) + 8.5, (a) => cut(a) - .5, -100, 100), 0, 0); ink(BK, .1, (c) => { for (let a = -100; a <= 100; a += 2) a === -100 ? c.moveTo(X(a), Y(cut(a) + 8.5)) : c.lineTo(X(a), Y(cut(a) + 8.5)); }, 1.1, 0); for (let a = 5; a < 96; a += 9.5) ink(R, .8, circ(a, cut(a) + 4, 1.5));
    ink(CR, .95, band((a) => cut(a) - .5, (a) => cut(a) - 10, -104, 104), 0, 0); ink(BK, .1, (c) => { for (let a = -104; a <= 104; a += 2) a === -104 ? c.moveTo(X(a), Y(cut(a) - 10)) : c.lineTo(X(a), Y(cut(a) - 10)); }, 1.1, 0); for (let a = 0; a < 100; a += 9.5) ink(TL, .6, circ(a, cut(a) - 5.2, 1.4));
    // chin: gold beard curls, teal underside
    for (const [a, e, r, d] of [[14, -60, 6.5, 1], [38, -56, 6, 1], [62, -48, 6, -1]]) { ink(BK, .12, spiral(a, e, r, 1.6, d, 1), 2.6); ink(GD, .45, spiral(a, e, r, 1.6, d, 1), 1.5); }
    ink(TL, .6, band(() => -74, () => -90), 0, 0); ink(GD, .45, line([[-180, -74], [180, -74]]), 1.6, 0);
    // the bamboo frame behind the paper: it blocks the light, and the paper is stretched over it
    m.globalCompositeOperation = 'multiply'; m.strokeStyle = gray(.34); m.lineCap = 'round'; g.lineCap = 'round';
    const rib = (pts, w) => { m.strokeStyle = gray(.8); m.lineWidth = w * 4.5 * k; m.beginPath(); pts.forEach((p, i) => i ? m.lineTo(X(p[0]), Y(p[1])) : m.moveTo(X(p[0]), Y(p[1]))); m.stroke(); m.strokeStyle = gray(.3); m.lineWidth = w * k; m.beginPath(); pts.forEach((p, i) => i ? m.lineTo(X(p[0]), Y(p[1])) : m.moveTo(X(p[0]), Y(p[1]))); m.stroke(); for (const [st, lw, o] of [['rgba(40,10,4,.26)', w * .75, 0], ['rgba(255,235,200,.13)', w * .3, -.5]]) { g.strokeStyle = st; g.lineWidth = lw * k; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]) + o * k, Y(p[1]) + o * k) : g.moveTo(X(p[0]) + o * k, Y(p[1]) + o * k)); g.stroke(); } };
    for (let a = -170; a < 180; a += 20) rib([[a, 82], [a, -84]], 1.5); for (let e = 66; e >= -70; e -= 22) rib([[-180, e], [180, e]], 1.4); for (let a = -180; a < 180; a += 40) { rib([[a, 44], [a + 20, 22], [a + 40, 44]], .9); rib([[a, -22], [a + 20, 0], [a + 40, -22]], .9); }
    m.globalCompositeOperation = 'source-over';
    const cd = g.getImageData(0, 0, W, Hh), md = m.getImageData(0, 0, W, Hh).data, d = cd.data; for (let i = 0; i < d.length; i += 4) d[i + 3] = md[i];
    const t = new THREE.DataTexture(new Uint8Array(d.buffer), W, Hh, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
  }

  /* ---------- material: lit paper, scaled silk, yarn fringe, bamboo: one shader, chosen per vertex ---------- */
  function material(tex) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7 }); m.envMapIntensity = .9;
    const U = m.userData.U = { uAtlas: { value: tex }, uGlow: { value: 1 }, uLampI: { value: 1.7 }, uT: { value: 0 }, uRip: { value: 1 }, uLag: { value: new V3() }, uLampW: { value: new V3() }, uFlash: { value: 0 }, uFade: { value: 1 }, uDis: { value: 0 }, uTint: { value: new THREE.Color('#ffd76a') }, uTintA: { value: 0 } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lmat; attribute vec2 luv; attribute float lsw; uniform float uT,uRip; uniform vec3 uLag,uLampW; varying vec4 vLm; varying vec2 vLuv; varying vec3 vLb,vLampV;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLm=lmat; vLuv=luv; vLb=position;')
        .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n{ float ph=dot(transformed,vec3(1.3,2.1,2.7)); transformed+=objectNormal*(lsw*uRip*(sin(ph-uT*4.6)*.034+sin(ph*2.3+uT*6.3)*.014))+uLag*(lsw*lsw); vLampV=(viewMatrix*vec4(uLampW,1.)).xyz; }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vLm; varying vec2 vLuv; varying vec3 vLb,vLampV; uniform sampler2D uAtlas; uniform float uGlow,uLampI,uFlash,uFade,uDis,uTintA; uniform vec3 uTint;
      float lMetal,lRough,lH,lPaper,lMd,lNv; vec3 lEmi;
      float lh1(float n){return fract(sin(n*127.1)*43758.5453);} float lh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float lh3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float ln3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(lh3(i),lh3(i+vec3(1,0,0)),f.x),mix(lh3(i+vec3(0,1,0)),lh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(lh3(i+vec3(0,0,1)),lh3(i+vec3(1,0,1)),f.x),mix(lh3(i+vec3(0,1,1)),lh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      vec3 lBand(float u,float z,float h){ float a=abs(u)/2.2+.022*sin(z*5.2); vec3 red=vec3(.56,.022,.012),teal=vec3(.004,.13,.16),gold=vec3(.86,.43,.035),cream=vec3(.86,.72,.5);
        vec3 c=a<.055?gold:a<.37?red:a<.415?gold:a<.68?teal:a<.725?gold:a<.9?red:gold; if(a>.055&&a<.37&&h>.84) c=gold; if(a>.415&&a<.68&&h>.88) c=cream; if(a>.725&&a<.9&&h<.12) c=teal; return c; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
      lMd=floor(vLm.w+.5); lMetal=vLm.x; lRough=vLm.y; lEmi=vec3(0.); lH=0.; lPaper=0.;
      if(uDis>0.&&ln3(vLb*3.)*.75+ln3(vLb*11.)*.25<uDis) discard;
      if(uFade<.995&&lh2(gl_FragCoord.xy)>uFade) discard;
      float gn=ln3(vLb*14.)*.6+ln3(vLb*47.)*.4;
      if(lMd==1.){ vec4 q=texture2D(uAtlas,vLuv); float fib=.88+.24*gn;
        if(gl_FrontFacing){ diffuseColor.rgb*=q.rgb*fib*.62; lEmi=(pow(q.rgb,vec3(1.15))*.82+vec3(.2,.06,.008))*vec3(1.,.74,.42)*(q.a*q.a)*fib*vLm.z*1.7; lPaper=1.; lH=(1.-q.a)*.014+gn*.0012; }
        else { vec3 c=mix(vec3(1.,.74,.42),q.rgb,.28)*(.16+.84*q.a)*fib; diffuseColor.rgb=c*.5; lEmi=c*1.7*vLm.z; lPaper=2.; } }
      else if(lMd==2.||lMd==7.){ vec2 p=vLuv*vec2(6.2,12.4); float R=.64,wd=1.,sh=1.; vec2 wc=vec2(0.),wl=vec2(0.);
        for(int k=-1;k<=2;k++){ float row=floor(p.y)+float(k),off=mod(row,2.)*.5,cx=floor(p.x-off+.5)+off; vec2 l=(p-vec2(cx,row))*vec2(1.,.5); float d=length(l); if(d<R){ wd=d/R; wc=vec2(cx,row); wl=l/R; sh=1.; } else sh=min(sh,d-R); }
        float h=lh2(wc); vec3 base=lMd==7.?lBand(wc.x/6.2,wc.y/12.4,h):diffuseColor.rgb; float rim=smoothstep(.78,.88,wd), seq=smoothstep(.2,.15,length(wl-vec2(0.,-.4)));
        vec3 col=base*(.74+.4*h)*(.5+.5*smoothstep(1.,-.5,wl.y))*(.92+.16*gn); col=mix(col,vec3(.95,.6,.14),rim*.9); col=mix(col,vec3(1.,.88,.62),seq); col*=.4+.6*smoothstep(0.,.16,sh);
        lMetal=mix(lMetal,.9,max(rim*.9,seq)); lRough=mix(lRough,.34,rim); lRough=mix(lRough,.12,seq); lH=(sqrt(max(0.,1.-wd*wd))*.6-wl.y*.5)*.016; diffuseColor.rgb=col; lEmi=col*vLm.z; }
      else if(lMd==3.){ float i=floor(vLuv.x),f=fract(vLuv.x)-.5,h1=lh1(i),len=.62+.38*h1,v=vLuv.y/len; if(v>1.) discard;
        float wob=sin(vLuv.y*7.+h1*40.)*.16*vLuv.y,w=.5*min(1.,(1.-v)*2.4+.1)*(.8+.2*lh1(i+7.3))+.06*(1.-v),e=abs(f+wob)/max(w,.001); if(e>1.) discard;
        diffuseColor.rgb*=(.56+.4*lh1(i+3.1))*(1.-.55*e*e)*(.55+.45*smoothstep(0.,.5,vLuv.y)); lEmi=diffuseColor.rgb*vLm.z; }
      else if(lMd==4.){ float fz=ln3(vLb*150.)*.5+ln3(vLb*70.)*.3+ln3(vLb*31.)*.2; diffuseColor.rgb*=.5+.95*fz*fz*1.6; lH=fz*.012; lEmi=diffuseColor.rgb*vLm.z; }
      else if(lMd==5.){ float kk=abs(fract(vLuv.y*2.7)-.5); diffuseColor.rgb*=(.75+.4*gn)*(1.-.6*smoothstep(.05,.0,kk)); lEmi=diffuseColor.rgb*vLm.z; }
      else { diffuseColor.rgb*=.88+.24*gn; lEmi=diffuseColor.rgb*vLm.z; }
      diffuseColor.rgb=mix(diffuseColor.rgb,uTint,uTintA);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(lRough,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(lMetal,0.,1.);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); float bx=dFdx(lH),by=dFdy(lH); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); vec3 bg=sign(det)*(bx*r1+by*r2); float bl=length(bg); bg*=min(1.,abs(det)*1.4/max(bl,1e-9)); normal=normalize(abs(det)*normal-bg+normal*1e-9); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      lNv=abs(dot(normal,normalize(vViewPosition))); totalEmissiveRadiance+=lEmi*uGlow*(lPaper>.5?(.42+.58*pow(lNv,1.3)):1.);`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 Ld=vLampV+vViewPosition; float d2=dot(Ld,Ld),nl=dot(normal,Ld*inversesqrt(d2+1e-4)); reflectedLight.directDiffuse+=material.diffuseColor*vec3(1.,.5,.17)*(min(uGlow,2.2)*uLampI*(lPaper>.5?.15:lMd==3.?.6:1.)*clamp(nl*.65+.35,0.,1.)/(1.+d2*.28)); }`)
        .replace('#include <opaque_fragment>', `{ float rm=pow(1.-lNv,3.); outgoingLight+=diffuseColor.rgb*vec3(1.,.9,.8)*rm*((lMd==3.||lMd==4.)?.9:.35); outgoingLight=mix(outgoingLight,vec3(1.,.93,.8)*1.6,uFlash); }
      #include <opaque_fragment>`);
    }; m.customProgramCacheKey = () => 'lanternLion'; return m;
  }

  function build(low) {
    const q = low ? .6 : 1, N = (n) => Math.max(3, Math.round(n * q));
    /* ----- skeleton: positions are where each joint sits when the lion stands at rest ----- */
    const ED = dirOf(EYE[0], EYE[1]), er = headR(EYE[0], EYE[1]) - .05, EP = [HC[0] + ED[0] * er, HC[1] + ED[1] * er, HC[2] + ED[2] * er], EA = [72, 40], earP = hp(EA[0], EA[1], headR(EA[0], EA[1]) - .04), mx = (p) => [-p[0], p[1], p[2]];
    const HIPX = .55, FZ = .45, HZ = -2.5, L1 = 1.02, L2 = .92, HIPY = 2.1;
    const BN = [['hips', null, [0, 2.3, -2.45]], ['sp1', 'hips', [0, 2.38, -1.55]], ['sp2', 'sp1', [0, 2.42, -.65]], ['chest', 'sp2', [0, 2.45, .25]], ['neck', 'chest', [0, 2.7, .95]], ['head', 'neck', [0, 2.95, 1.3]],
      ['jaw', 'head', [0, HC[1] - .44, HC[2] - .22]], ['eyeL', 'head', EP], ['eyeR', 'head', mx(EP)], ['lidL', 'head', EP], ['lidR', 'head', mx(EP)], ['earL', 'head', earP], ['earR', 'head', mx(earP)],
      ['tail0', 'hips', [0, 2.55, -3.25]], ['tail1', 'tail0', [0, 3.1, -3.75]], ['tail2', 'tail1', [0, 3.75, -3.92]]];
    const LEGS = []; for (const [nm, par, sx, z] of [['FL', 'chest', 1, FZ], ['FR', 'chest', -1, FZ], ['HL', 'hips', 1, HZ], ['HR', 'hips', -1, HZ]]) { BN.push(['up' + nm, par, [sx * HIPX, HIPY, z]], ['lo' + nm, 'up' + nm, [sx * HIPX, HIPY - L1, z]], ['ft' + nm, 'lo' + nm, [sx * HIPX, HIPY - L1 - L2, z]]); LEGS.push({ nm, sx, z, front: par === 'chest' }); }
    const B = {}, bones = [], BI = {}, BW = {}; for (const [n, p, w] of BN) { const b = new THREE.Bone(); b.name = n; const pw = p ? BW[p] : [0, 0, 0]; b.position.set(w[0] - pw[0], w[1] - pw[1], w[2] - pw[2]); b.userData.rest = b.position.clone(); BW[n] = w; BI[n] = bones.length; B[n] = b; bones.push(b); if (p) B[p].add(b); }

    /* ----- geometry builder ----- */
    const G = { P: [], N: [], C: [], U: [], M: [], S: [], SI: [], SW: [], I: [], n: 0 };
    const vert = (p, n, c, uv, m, sw, w) => { G.P.push(p[0], p[1], p[2]); G.N.push(n[0], n[1], n[2]); G.C.push(c[0], c[1], c[2]); G.U.push(uv[0], uv[1]); G.M.push(m[0], m[1], m[2], m[3]); G.S.push(sw); if (typeof w === 'string') { G.SI.push(BI[w], 0, 0, 0); G.SW.push(1, 0, 0, 0); } else { let s = 0; for (const e of w) s += e[1]; for (let i = 0; i < 4; i++) { G.SI.push(w[i] ? BI[w[i][0]] : 0); G.SW.push(w[i] ? w[i][1] / s : 0); } } return G.n++; };
    const tri = (a, b, c) => { const P = G.P, Nn = G.N, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * nx + ny * ny + nz * nz < 1e-14) return; const s = nx * (Nn[a * 3] + Nn[b * 3] + Nn[c * 3]) + ny * (Nn[a * 3 + 1] + Nn[b * 3 + 1] + Nn[c * 3 + 1]) + nz * (Nn[a * 3 + 2] + Nn[b * 3 + 2] + Nn[c * 3 + 2]); if (s >= 0) G.I.push(a, b, c); else G.I.push(a, c, b); };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    /* a sheet: pos(u,v) -> point; attr(u,v,p) -> { c, uv, m, sw, w }; o.out(p,u,v) -> roughly outward */
    function surf(nu, nv, pos, attr, o = {}) {
      const base = G.n, e = 2e-3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv, p = pos(u, v), du = sub(pos(o.wrap ? u + e : Math.min(1, u + e), v), pos(o.wrap ? u - e : Math.max(0, u - e), v)), dv = sub(pos(u, Math.min(1, v + e)), pos(u, Math.max(0, v - e))); let n = crs(du, dv); const out = o.out ? o.out(p, u, v) : null;
        if (dot(n, n) < 1e-16) n = out || [0, 1, 0]; n = nrm(n); if (out && dot(n, out) < 0) n = [-n[0], -n[1], -n[2]]; const a = attr(u, v, p);
        vert(p, a.n || n, a.c, a.uv || [0, 0], a.m, a.sw || 0, a.w);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + i + j * (nu + 1), b = a + 1, c = a + nu + 1, d = c + 1; tri(a, b, c); tri(b, d, c); }
    }
    /* a tube along path(t) */
    function tube(path, rad, ns, nr, attr, o = {}) {
      const fr = (t) => { const T = nrm(sub(path(Math.min(1, t + .004)), path(Math.max(0, t - .004)))); let R = o.ref ? o.ref(t) : [1, 0, 0]; let n1 = sub(R, [T[0] * dot(T, R), T[1] * dot(T, R), T[2] * dot(T, R)]); if (dot(n1, n1) < 1e-6) n1 = crs(T, [0, 0, 1]); n1 = nrm(n1); return [n1, crs(T, n1)]; };
      surf(nr, ns, (u, v) => { const c = path(v), [a, b] = fr(v), r = rad(v), an = u * TAU; return [c[0] + (a[0] * Math.cos(an) + b[0] * Math.sin(an)) * r, c[1] + (a[1] * Math.cos(an) + b[1] * Math.sin(an)) * r, c[2] + (a[2] * Math.cos(an) + b[2] * Math.sin(an)) * r]; }, (u, v, p) => attr(v, u, p), { wrap: 1, out: (p, u, v) => sub(p, path(v)) });
    }
    /* any Three geometry, placed with a matrix */
    const _p = new V3(), _n = new V3(), _m3 = new THREE.Matrix3();
    function addGeo(geo, M, attr, post) {
      const P = geo.attributes.position, Nn = geo.attributes.normal, base = G.n; _m3.getNormalMatrix(M);
      for (let i = 0; i < P.count; i++) { const l = [P.getX(i), P.getY(i), P.getZ(i)]; _p.set(l[0], l[1], l[2]).applyMatrix4(M); _n.set(Nn.getX(i), Nn.getY(i), Nn.getZ(i)).applyMatrix3(_m3).normalize(); let p = [_p.x, _p.y, _p.z], n = [_n.x, _n.y, _n.z]; if (post) [p, n] = post(p, n, l); const a = attr(l, p); vert(p, n, a.c, a.uv || [0, 0], a.m, a.sw || 0, a.w); }
      if (geo.index) for (let i = 0; i < geo.index.count; i += 3) tri(base + geo.index.getX(i), base + geo.index.getX(i + 1), base + geo.index.getX(i + 2)); else for (let i = 0; i < P.count; i += 3) tri(base + i, base + i + 1, base + i + 2); geo.dispose();
    }
    const TRS = (p, qd, s) => new THREE.Matrix4().compose(new V3(...p), qd || new THREE.Quaternion(), typeof s === 'number' ? new V3(s, s, s) : s ? new V3(...s) : new V3(1, 1, 1)), aim = (from, to) => new THREE.Quaternion().setFromUnitVectors(new V3(...from), new V3(...nrm(to)));
    /* yarn fringe hanging from a line: pt(t) -> { p, out, hang, w } */
    function fringe(n, pt, len, c0, c1, o = {}) {
      const rows = o.rows || 3, dens = o.dens || 26, ks = o.k ?? .45, base = G.n, sw0 = o.sw0 || 0, sw1 = o.sw1 ?? 1, gl = o.glow || 0; let arc = o.u0 || 0, prev = null;
      for (let i = 0; i <= n; i++) { const t = i / n, a = pt(t), L = typeof len === 'function' ? len(t) : len, out = nrm(a.out), hang = nrm(a.hang); if (prev) arc += Math.hypot(a.p[0] - prev[0], a.p[1] - prev[1], a.p[2] - prev[2]); prev = a.p;
        for (let j = 0; j <= rows; j++) { const s = j / rows, ko = ks * (s - s * s * .5), kh = s * s * .55 + s * .45, p = [a.p[0] + L * (out[0] * ko + hang[0] * kh), a.p[1] + L * (out[1] * ko + hang[1] * kh), a.p[2] + L * (out[2] * ko + hang[2] * kh)], nn = nrm([out[0] * (1.2 - s) - hang[0] * .25 * s, out[1] * (1.2 - s) - hang[1] * .25 * s + .15, out[2] * (1.2 - s) - hang[2] * .25 * s]);
          vert(p, nn, mixc(c0, c1, smooth((s - .25) / .6)), [arc * dens, s], [0, .82, gl, 3], sw0 + (sw1 - sw0) * s * s, a.w); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const a = base + i * (rows + 1) + j, b = a + rows + 1; tri(a, b, a + 1); tri(b, b + 1, a + 1); }
      if (!low && !o.under && !o.single) fringe(n, (t) => { const a = pt(t), ot = nrm(a.out); return { p: [a.p[0] - ot[0] * .025, a.p[1] - ot[1] * .025, a.p[2] - ot[2] * .025], out: a.out, hang: a.hang, w: a.w }; }, (t) => (typeof len === 'function' ? len(t) : len) * .78, mixc(c0, [0, 0, 0], .3), mixc(c1, [0, 0, 0], .25), Object.assign({}, o, { under: 1, u0: (o.u0 || 0) + 7.37, k: ks * .7 }));
    }
    const MP = [0, .86, 1, 1], MS = [0, .62, .02, 2], MB = [0, .6, .02, 7], MG = [.9, .34, .03, 0], MPL = [0, .7, .12, 0], MF = [0, .85, .05, 4], MW = [0, .5, 0, 5];

    /* ----- HEAD: one paper shell, the grin cut out of it ----- */
    surf(N(66), N(34), (u, v) => { const az = (u - .5) * 360, el = 90 - v * (90 - cut(az)); return hp(az, el, headR(az, el)); }, (u, v) => { const az = (u - .5) * 360, el = 90 - v * (90 - cut(az)); return { c: [1, 1, 1], uv: [u, (90 - el) / 180], m: MP, w: 'head' }; }, { out: (p) => sub(p, HC) });
    /* jaw: a hinged scoop */
    const cutJ = (az) => cut(az) - 1.2;
    surf(N(42), N(16), (u, v) => { const az = (u - .5) * 208, el = lerp(cutJ(az), -90, v); return hp(az, el, jawR(az, el)); }, (u, v) => { const az = (u - .5) * 208, el = lerp(cutJ(az), -90, v); return { c: [1, 1, 1], uv: [az / 360 + .5, (90 - el) / 180], m: MP, w: 'jaw' }; }, { out: (p) => sub(p, HC) });
    /* lip rolls in gilt */
    tube((t) => { const az = lerp(-99, 99, t); return hp(az, cut(az), headR(az, cut(az)) + .01); }, (t) => .062 * Math.sin(Math.PI * clamp(t, .02, .98)) ** .3, N(46), 6, (t, u) => ({ c: mixc(GOLD, GOLD2, .5 + .5 * Math.sin(t * 150)), m: MG, w: 'head' }), { ref: (t) => dirOf(lerp(-99, 99, t), cut(lerp(-99, 99, t))) });
    tube((t) => { const az = lerp(-103, 103, t); return hp(az, cutJ(az), jawR(az, cutJ(az)) + .01); }, (t) => .058 * Math.sin(Math.PI * clamp(t, .02, .98)) ** .3, N(46), 6, (t, u) => ({ c: mixc(GOLD, GOLD2, .5 + .5 * Math.sin(t * 150)), m: MG, w: 'jaw' }), { ref: (t) => dirOf(lerp(-103, 103, t), cutJ(lerp(-103, 103, t))) });
    /* teeth: cut paper cones, big and uneven */
    const tooth = (P, h, r, up, w) => addGeo(new THREE.ConeGeometry(r, h, low ? 5 : 7, 1), TRS([P[0], P[1] + (up ? h / 2 : -h / 2), P[2]], up ? null : new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), Math.PI)), (l) => ({ c: mixc(CREAM, WHITE, l[1] / h + .5), m: [0, .38, .3, 0], w }));
    for (const s of [1, -1]) { [[4.5, .3, .085], [14, .27, .08], [25, .52, .11], [36, .28, .08], [46, .25, .075], [56, .22, .07], [66, .2, .065], [77, .16, .06]].forEach(([a, h, r]) => tooth(hp(s * a, cut(a) + 2, headR(a, cut(a) + 2) - .1), h, r, 0, 'head')); [[9.5, .24, .075], [19.5, .23, .075], [31, .4, .1], [41.5, .23, .07], [51.5, .21, .065], [61.5, .18, .06], [72, .15, .055]].forEach(([a, h, r]) => tooth(hp(s * a, cutJ(a) - 2, jawR(a, cutJ(a) - 2) - .1), h, r, 1, 'jaw')); }
    tooth(hp(0, cutJ(0) - 2, jawR(0, cutJ(0) - 2) - .1), .22, .075, 1, 'jaw');
    /* tongue: a red silk flap tied into the jaw */
    surf(N(8), N(12), (u, v) => { const x = (u - .5) * .9 * (1 - v * v * .55), z = -.25 + v * 1.25; return [HC[0] + x, HC[1] - .86 + .12 * Math.cos(x * 3.2) + .1 * Math.sin(v * 3.4) - .1, HC[2] + z]; }, (u, v) => ({ c: mixc(RED2, RED, Math.abs(u - .5) < .06 ? .2 : 1), m: [0, .45, .25, 0], w: 'jaw', sw: v * .25 }), { out: () => [0, 1, 0] });

    /* the frame you can see through the open mouth, and the lamp that hangs where a dancer's head should be */
    const hoop = (f) => tube(f, () => .027, N(26), 5, (t) => ({ c: BAMBOO, uv: [0, t * 4.2], m: MW, w: 'head' }), { ref: () => [.31, .9, .3] });
    for (const a of low ? [0, 90] : [0, 60, 120]) hoop((t) => { const ps = lerp(-108, 108, t) * D2R, s = Math.sin(ps), x = s * Math.sin(a * D2R), z = s * Math.cos(a * D2R); return [HC[0] + x * 1.13, HC[1] + Math.cos(ps) * .97, HC[2] + z * (z > 0 ? 1.13 : .92)]; });
    for (const y of low ? [.3] : [.36, -.18]) hoop((t) => { const an = t * TAU, r = Math.sqrt(1 - (y / .97) ** 2), z = Math.cos(an) * r; return [HC[0] + Math.sin(an) * r * 1.13, HC[1] + y, HC[2] + z * (z > 0 ? 1.13 : .92)]; });
    const LP = add(HC, LAMP); addGeo(new THREE.SphereGeometry(.27, N(14), N(10)), TRS(LP, null, [1, 1.15, 1]), (l) => { const a = Math.atan2(l[0], l[2]), rb = Math.abs(Math.sin(a * 6)) < .16 || Math.abs(l[1]) > .24; return { c: rb ? [.5, .16, .04] : [1, .72, .36], m: [0, .6, rb ? .6 : 3.2, 0], w: 'head' }; });
    tube((t) => [LP[0], lerp(LP[1] + .3, HC[1] + .98, t), LP[2] - t * .1], () => .014, 2, 4, () => ({ c: INK, m: MPL, w: 'head' }), { ref: () => [1, 0, 0] });

    /* eyes: paper balls with a mirror for an iris; they roll */
    const RING = [[0, 0], [.13, 0], [.225, 0], [.235, 1], [.5, 1], [.7, 1], [.71, 2], [.8, 2], [.81, 3], [.88, 3], [.89, 4], [1.25, 4], [1.8, 5], [2.5, 5], [Math.PI, 5]], EC = [[[.012, .01, .01], [0, .1, 0, 0]], [[.95, .9, .8], [1, .05, 0, 0]], [RED, [0, .4, .5, 0]], [INK, [0, .5, 0, 0]], [WHITE, [0, .5, .7, 0]], [CREAM, [0, .6, .5, 0]]];
    for (const s of [1, -1]) { const f = dirOf(s * 21, 1), Q = aim([0, 0, 1], f), c = [s * EP[0], EP[1], EP[2]], bn = s > 0 ? 'eyeL' : 'eyeR', v3 = new V3();
      surf(N(20), RING.length - 1, (u, v) => { const th = RING[Math.round(v * (RING.length - 1))][0], a = u * TAU; v3.set(Math.sin(th) * Math.cos(a) * .31, Math.sin(th) * Math.sin(a) * .31, Math.cos(th) * .31).applyQuaternion(Q); return [c[0] + v3.x, c[1] + v3.y, c[2] + v3.z]; }, (u, v) => { const e = EC[RING[Math.round(v * (RING.length - 1))][1]]; return { c: e[0], m: e[1], w: bn }; }, { wrap: 1, out: (p) => sub(p, c) });
      /* lids: a teal cap that snaps down, with long lashes */
      const lb = s > 0 ? 'lidL' : 'lidR', QL = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.62, s * 21 * D2R, 0, 'YXZ')), lp = (a, th, r) => { v3.set(Math.sin(th) * Math.sin(a) * r, Math.cos(th) * r, Math.sin(th) * Math.cos(a) * r).applyQuaternion(QL); return [c[0] + v3.x, c[1] + v3.y, c[2] + v3.z]; };
      surf(N(18), N(7), (u, v) => lp(u * TAU, v * 1.28, .345), (u, v) => ({ c: v > .86 ? GOLD : mixc(TEAL, TEAL2, v * .6), m: v > .86 ? MG : [0, .6, .3, 0], w: lb }), { wrap: 1, out: (p) => sub(p, c) });
      fringe(N(16), (t) => { const a = (t - .5) * 3.4, p = lp(a, 1.28, .35), o = sub(p, c), d = sub(lp(a, 1.5, .5), p); return { p, out: o, hang: d, w: lb }; }, .26, INK, RED2, { rows: 2, dens: 34, k: .2, sw1: .5 });
      /* gilt socket ring */
      const sq = aim([0, 0, 1], ED.map((x, i) => i ? x : s * x)); addGeo(new THREE.TorusGeometry(.37, .045, 6, N(22)), TRS([c[0] + s * ED[0] * .03, c[1] + ED[1] * .03, c[2] + ED[2] * .03], sq), () => ({ c: GOLD, m: MG, w: 'head' }));
      /* ears: paper paddles that flick */
      const eb = s > 0 ? 'earL' : 'earR', er0 = [s * earP[0], earP[1], earP[2]], rd = dirOf(s * EA[0], EA[1]), ax = nrm([rd[0] * .75 + s * .28, rd[1] * .6 + .62, rd[2] * .2 - .12]), wd = nrm(crs(ax, [rd[0], 0, rd[2] + .8])), fw = nrm(crs(wd, ax)).map((x) => x * (fwSign(wd, ax) ? 1 : 1));
      surf(N(8), N(12), (u, v) => { const x = (u - .5) * .62 * Math.sin(Math.PI * (v * .86 + .1)) ** .75, cup = .16 * (1 - (2 * u - 1) ** 2) * Math.sin(v * 2.6); return [er0[0] + ax[0] * v * .86 + wd[0] * x + fw[0] * cup, er0[1] + ax[1] * v * .86 + wd[1] * x + fw[1] * cup, er0[2] + ax[2] * v * .86 + wd[2] * x + fw[2] * cup]; }, (u, v) => { const e = Math.abs(u - .5) * 2; return { c: e > .78 || v > .93 || e < .07 ? GOLD : mixc(RED2, mixc(hx('#f08a70'), RED, e * 1.1), smooth(v * 2.2 + e)), m: e > .78 || v > .93 ? [.6, .4, .2, 0] : [0, .7, .55, 0], w: eb, sw: v * .4 }; }, { out: () => [rd[0] * .2, .1, 1] });
      fringe(N(12), (t) => { const v = lerp(.15, 1, t), x = -s * .31 * Math.sin(Math.PI * (v * .86 + .1)) ** .75 * (s > 0 ? -1 : 1) * -1; const p = [er0[0] + ax[0] * v * .86 + wd[0] * x, er0[1] + ax[1] * v * .86 + wd[1] * x, er0[2] + ax[2] * v * .86 + wd[2] * x]; return { p, out: [wd[0] * Math.sign(x), wd[1] * Math.sign(x), wd[2] * Math.sign(x)], hang: [0, -1, -.2], w: eb }; }, .3, WHITE, CREAM, { rows: 2, dens: 30, k: .7, sw0: .2, sw1: .8, glow: .12 });
      /* brow fur */
      fringe(N(12), (t) => { const az = s * lerp(7, 60, t), el = 31 - 9 * (2 * t - 1) ** 2 + 2, d = dirOf(az, el); return { p: hp(az, el, headR(az, el) + .0), out: [d[0], d[1] + .5, d[2]], hang: [d[0] * .5, -.75, d[2] * .5 + .3], w: 'head' }; }, .34, WHITE, CREAM, { rows: 3, dens: 30, k: 1.1, sw1: .35, glow: .1 });
      fringe(N(12), (t) => { const az = s * lerp(4, 62, t), el = 36 - 9 * (2 * t - 1) ** 2 + 2, d = dirOf(az, el); return { p: hp(az, el, headR(az, el) - .02), out: [d[0], d[1] + .6, d[2]], hang: [d[0] * .5, -.7, d[2] * .5 + .3], w: 'head' }; }, .3, WHITE, GOLD, { rows: 3, dens: 30, k: 1.2, sw1: .35, u0: 3.3, glow: .1 });
      /* fur down the sides of the face */
      fringe(N(14), (t) => { const el = lerp(46, -26, t), az = s * (101 + 5 * Math.sin(t * 3)), d = dirOf(az, el); return { p: hp(az, el, headR(az, el) - .02), out: [d[0], .2, d[2] + .5], hang: [d[0] * .5, -1, -.1], w: 'head' }; }, (t) => .4 + .3 * t, WHITE, CREAM, { rows: 3, dens: 26, k: .8, sw1: .8, glow: .08 });
      /* moustache tassels */
      fringe(N(5), (t) => { const az = s * lerp(31, 44, t), d = dirOf(az, -24); return { p: hp(az, -24, headR(az, -24) - .02), out: [d[0] + s * .6, .1, d[2]], hang: [s * .35, -1, .1], w: 'head' }; }, .95, GOLD, WHITE, { rows: 4, dens: 30, k: .5, sw1: 1, glow: .1 });
      /* pompoms on gilt stalks, and cheek tassels */
      const pom = (az, el, off, r, col, st, w = 'head', swv = .55) => { const d = dirOf(az, el), a = hp(az, el, headR(az, el) - .03), c2 = add(a, [d[0] + off[0], d[1] + off[1], d[2] + off[2]], st); if (st > .12) tube((t) => [lerp(a[0], c2[0], t), lerp(a[1], c2[1], t) + Math.sin(t * Math.PI) * .05, lerp(a[2], c2[2], t)], () => .02, 3, 4, (t) => ({ c: GOLD, m: MG, w, sw: t * swv }), { ref: () => [.2, .3, .9] }); pomAt(c2, r, col, w, swv); return c2; };
      pom(s * 46, 43, [0, .5, .2], .19, RED, .34); const ck = pom(s * 84, -6, [s * .2, -.2, .1], .16, TEAL, .16, 'head', .4);
      fringe(N(8), (t) => { const a = t * TAU; return { p: [ck[0] + Math.sin(a) * .09, ck[1] - .1, ck[2] + Math.cos(a) * .09], out: [Math.sin(a), 0, Math.cos(a)], hang: [0, -1, 0], w: 'head' }; }, .7, RED, GOLD, { rows: 4, dens: 34, k: .25, sw0: .4, sw1: 1.3, glow: .08 });
    }
    function fwSign() { return true; }
    function pomAt(c, r, col, w, swv) { addGeo(new THREE.IcosahedronGeometry(r, low ? 1 : 2), TRS(c), (l) => { const h = hsh(Math.round(l[0] * 90), Math.round(l[1] * 90), Math.round(l[2] * 90)); return { c: mixc(col, [1, 1, 1], h * .22), m: MF, w, sw: swv }; }, (p, n, l) => { const h = hsh(Math.round(l[0] * 90), Math.round(l[1] * 90), Math.round(l[2] * 90)), k = (h - .5) * .09; return [[p[0] + l[0] * k, p[1] + l[1] * k, p[2] + l[2] * k], nrm(l)]; }); }
    pomAt(hp(0, -13, headR(0, -13) + .05), .15, RED, 'head', .1);
    /* forehead mirror in a gilt rim */
    { const d = dirOf(0, 30), c = hp(0, 30, headR(0, 30) - .02), Q = aim([0, 0, 1], d); addGeo(new THREE.SphereGeometry(.19, N(14), N(8)), TRS(c, Q, [1, 1, .32]), () => ({ c: [.95, .93, .88], m: [1, .04, 0, 0], w: 'head' })); addGeo(new THREE.TorusGeometry(.2, .04, 6, N(20)), TRS(c, Q), () => ({ c: GOLD, m: MG, w: 'head' })); }
    /* the horn: one curl, teal banded with gilt */
    { const b = hp(0, 66, headR(0, 66) - .1), cv = new THREE.CatmullRomCurve3([[0, 0, 0], [0, .3, .14], [0, .62, .1], [0, .8, -.14], [0, .74, -.42], [0, .52, -.5], [0, .4, -.36]].map((p) => new V3(b[0] + p[0], b[1] + p[1], b[2] + p[2]))), v = new V3();
      tube((t) => { cv.getPoint(t, v); return [v.x, v.y, v.z]; }, (t) => lerp(.2, .035, t ** .8) * (1 + .07 * Math.cos(t * 9 * TAU)), N(40), N(10), (t) => { const gd = (t * 9) % 1 < .2; return { c: gd ? GOLD : mixc(TEAL, TEAL2, t * .5), m: gd ? MG : [0, .45, .14, 0], w: 'head' }; }, { ref: () => [1, 0, 0] });
      fringe(N(12), (t) => { const a = t * TAU; return { p: [b[0] + Math.sin(a) * .2, b[1] + .12, b[2] + Math.cos(a) * .2], out: [Math.sin(a), .3, Math.cos(a)], hang: [Math.sin(a) * .4, -1, Math.cos(a) * .4], w: 'head' }; }, .3, RED, GOLD, { rows: 2, dens: 30, k: .9, sw1: .4 }); }
    /* beard under the jaw */
    for (const [e0, L, c0, c1, u0] of [[-50, .95, WHITE, CREAM, 0], [-60, .8, WHITE, GOLD, 5.3]]) fringe(N(20), (t) => { const az = lerp(-78, 78, t), el = e0 + 12 * (Math.abs(az) / 78) ** 2, d = dirOf(az, el); return { p: hp(az, el, jawR(az, el) - .02), out: [d[0], -.1, d[2]], hang: [d[0] * .2, -1, d[2] * .15], w: 'jaw' }; }, (t) => L * (.65 + .35 * Math.sin(t * Math.PI)), c0, c1, { rows: 4, dens: 26, k: .5, sw1: 1.1, u0, glow: .08 });
    /* the mane: rows of yarn around the back of the head */
    [[66, 1.0, WHITE, CREAM], [48, 1.2, TEAL, hx('#35b0aa')], [28, 1.3, RED, GOLD], [8, 1.3, GOLD, WHITE], [-14, 1.2, WHITE, CREAM], [-36, 1.05, TEAL, GOLD], [-56, .9, RED, GOLD]].forEach(([el, L, c0, c1], r) => { if (low && r === 6) return; fringe(N(34), (t) => { const az = lerp(100 - r * 3, 260 + r * 3, t), d = dirOf(az, el); return { p: hp(az, el, headR(az, el) + .01), out: [d[0], d[1] * .5 + .15, d[2]], hang: [d[0] * .35, -1, d[2] * .35 - .45], w: 'head' }; }, (t) => L * (.8 + .2 * Math.sin(t * 37 + r)), c0, c1, { rows: 4, dens: 24, k: .55, sw1: 1.25, u0: r * 3.7, glow: .05 }); });

    /* ----- BODY: scaled silk draped over nothing ----- */
    const bz = (s) => lerp(1.32, -3.5, s), spineY = (z) => 2.98 + .11 * Math.cos((z - .3) / 2.7 * TAU) + .32 * smooth((z - .45) / .85) - .55 * smooth((-2.6 - z) / .9) ** 2, taper = (z) => Math.cos(smooth((-2.62 - z) / .88) * Math.PI / 2 * .96) ** .7;
    const bodyP = (a, s) => { const z = bz(s), Y = spineY(z), tp = taper(z), fr = smooth((z - .5) / .8), rx = (1.08 + .06 * Math.cos((z - .3) / 2.7 * TAU) - .16 * fr) * tp, ry = .95 * tp, A = Math.abs(a), sg = a < 0 ? -1 : 1, x0 = rx * Math.sin(100 * D2R), y0 = Y - ry * (1 - Math.cos(100 * D2R)), hem = Math.min(y0 - .05, lerp(Y - .3, 1.6 + .1 * Math.sin(z * 4.3) + .3 * fr, tp)); let x, y; if (A <= .55) { const ph = A / .55 * 100 * D2R; x = rx * Math.sin(ph); y = Y - ry * (1 - Math.cos(ph)); } else { const t = (A - .55) / .45; x = x0 * (1 - .09 * t) + .04 * Math.sin(z * 11) * t * tp; y = lerp(y0, hem, t); } return [sg * x, y, z]; };
    const wz = (z) => { const ch = [['hips', -2.45], ['sp1', -1.55], ['sp2', -.65], ['chest', .25]]; if (z <= ch[0][1]) return [['hips', 1]]; if (z >= ch[3][1]) { const k = smooth((z - .45) / .75) * .75; return [['chest', 1 - k], ['neck', k * .6], ['head', k * .4]]; } for (let i = 0; i < 3; i++) if (z <= ch[i + 1][1]) { const f = smooth((z - ch[i][1]) / (ch[i + 1][1] - ch[i][1])); return [[ch[i][0], 1 - f], [ch[i + 1][0], f]]; } };
    surf(N(46), N(58), (u, v) => bodyP(u * 2 - 1, v), (u, v, p) => { const a = u * 2 - 1; return { c: [1, 1, 1], uv: [a * 2.2, p[2]], m: MB, sw: Math.abs(a) ** 1.6 * taper(p[2]), w: wz(p[2]) }; }, { out: (p) => [p[0], p[1] - (spineY(p[2]) - .85), 0] });
    /* crest of yarn down the spine, fringe along the hems, a ruff where the head joins */
    for (const s of [1, -1]) { fringe(N(40), (t) => { const z = lerp(1.25, -3.2, t), p = bodyP(s * .03, (z - 1.32) / -4.82); return { p: [p[0], p[1] + .01, z], out: [s * .7, 1, 0], hang: [s * .9, -.6, -.25], w: wz(z) }; }, (t) => .5 + .14 * Math.sin(t * 60), s > 0 ? WHITE : CREAM, GOLD, { rows: 3, dens: 24, k: 1.1, sw0: .1, sw1: .9, u0: s * 2.2 });
      fringe(N(44), (t) => { const sv = lerp(.02, .93, t), p = bodyP(s, sv); return { p: [p[0], p[1] + .03, p[2]], out: [s, 0, 0], hang: [0, -1, 0], w: wz(p[2]) }; }, .36, GOLD, RED, { rows: 3, dens: 28, k: .3, sw0: 1, sw1: 1.5, u0: 1.1 * s }); }
    fringe(N(40), (t) => { const a = lerp(-1, 1, t), p = bodyP(a, .035), c = [0, spineY(p[2]) - .7, p[2]]; return { p, out: [p[0] - c[0], p[1] - c[1], .3], hang: [(p[0] - c[0]) * .3, -1, -.5], w: wz(p[2]) }; }, .75, WHITE, TEAL, { rows: 4, dens: 24, k: .6, sw0: .2, sw1: 1.2, u0: 9 });

    /* tail: a silk tube with a tuft */
    { const cv = new THREE.CatmullRomCurve3([[0, 2.5, -3.2], [0, 3.1, -3.75], [0, 3.75, -3.92], [0, 4.2, -3.72]].map((p) => new V3(...p))), v = new V3(), tp = (t) => { cv.getPoint(t, v); return [v.x, v.y, v.z]; }, tw = (t) => t < .4 ? [['tail0', 1 - t / .4 * .6], ['tail1', t / .4 * .6]] : t < .8 ? [['tail1', 1 - (t - .4) / .4 * .7], ['tail2', (t - .4) / .4 * .7]] : [['tail2', 1]];
      tube(tp, (t) => lerp(.2, .1, t), N(12), N(10), (t, u) => ({ c: RED, uv: [u * 1.0, t * 1.9], m: MS, w: tw(t) }), { ref: () => [1, 0, 0] });
      for (const [t0, L, c0, c1] of [[.3, .4, WHITE, CREAM], [.62, .42, GOLD, WHITE], [.96, .85, RED, GOLD], [.9, .7, TEAL, WHITE]]) { const c = tp(t0), r = lerp(.2, .1, t0) + .01; fringe(N(12), (t) => { const a = t * TAU; return { p: [c[0] + Math.sin(a) * r, c[1], c[2] + Math.cos(a) * r], out: [Math.sin(a), .4, Math.cos(a)], hang: [Math.sin(a) * .3, -1, Math.cos(a) * .3 - .2], w: tw(t0) }; }, L, c0, c1, { rows: 3, dens: 26, k: .5, sw0: .2, sw1: 1.2, u0: t0 * 9 }); }
      pomAt(tp(1), .2, TEAL, 'tail2', .5); }

    /* ----- LEGS: silk trousers in tiers of fringe, embroidered paws ----- */
    const prof = (pts) => (t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; }, legR = prof([[0, .36], [.22, .39], [.46, .3], [.53, .31], [.66, .32], [.86, .23], [1, .21]]);
    for (const L of LEGS) { const X0 = L.sx * HIPX, yT = HIPY + .05, yB = .2, up = 'up' + L.nm, lo = 'lo' + L.nm, ft = 'ft' + L.nm, kT = (HIPY - L1 - yT) / (yB - yT), lw = (t) => { const k = smooth((t - kT + .09) / .18), f = smooth((t - .93) / .07); return [[up, (1 - k)], [lo, k * (1 - f)], [ft, k * f]]; };
      tube((t) => [X0, lerp(yT, yB, t), L.z + .05 * Math.sin(t * Math.PI)], legR, N(16), N(12), (t, u) => { const bandG = Math.abs(t - .6) < .025 || t > .95; return { c: bandG ? GOLD : mixc(TEAL, TEAL2, .2), uv: [u * 2.1, t * 1.9], m: bandG ? MG : MS, w: lw(t) }; }, { ref: () => [0, 0, 1] });
      [[.3, .46, WHITE, CREAM], [.52, .44, GOLD, RED], [.74, .4, RED, GOLD], [.93, .2, WHITE, WHITE]].forEach(([t0, len, c0, c1], i) => { const y = lerp(yT, yB, t0), r = legR(t0) + .015; fringe(N(14), (t) => { const a = t * TAU; return { p: [X0 + Math.sin(a) * r, y, L.z + .05 * Math.sin(t0 * Math.PI) + Math.cos(a) * r], out: [Math.sin(a), .25, Math.cos(a)], hang: [Math.sin(a) * .12, -1, Math.cos(a) * .12], w: lw(t0 + .02) }; }, len, c0, c1, { rows: 3, dens: 26, k: .8, sw0: .1, sw1: .8, u0: i * 4.1 + L.z }); });
      addGeo(new THREE.SphereGeometry(1, N(14), N(10)), TRS([X0, .21, L.z + .15], null, [.31, .25, .46]), (l, p) => { const toe = l[2] > .45, sole = p[1] < .03; return { c: sole ? INK : toe ? GOLD : Math.abs(l[0]) < .16 && l[1] > 0 ? GOLD2 : RED, m: toe ? MG : [0, .5, .03, 0], w: ft }; }, (p, n) => [[p[0], Math.max(0, p[1]), p[2]], n]);
      for (const dx of [-.17, 0, .17]) addGeo(new THREE.ConeGeometry(.05, .2, 5, 1), TRS([X0 + dx, .1, L.z + .15 + .46 - Math.abs(dx) * .5], new THREE.Quaternion().setFromEuler(new THREE.Euler(1.9, 0, -dx * 1.2))), () => ({ c: CREAM, m: [.2, .25, .1, 0], w: ft })); }

    /* ----- assemble ----- */
    const geo = new THREE.BufferGeometry(), A = (n, a, s, T = Float32Array) => geo.setAttribute(n, new THREE.BufferAttribute(new T(a), s)); A('position', G.P, 3); A('normal', G.N, 3); A('color', G.C, 3); A('luv', G.U, 2); A('lmat', G.M, 4); A('lsw', G.S, 1); A('skinIndex', G.SI, 4, Uint16Array); A('skinWeight', G.SW, 4); geo.setIndex(G.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(G.I), 1) : new THREE.BufferAttribute(new Uint16Array(G.I), 1)); geo.boundingSphere = new THREE.Sphere(new V3(0, 2.5, -.5), 9);
    const mat = material(paint(low)), U = mat.userData.U, root = new THREE.Group(), rig = new THREE.Group(), mesh = new THREE.SkinnedMesh(geo, mat); root.add(rig); rig.add(B.hips); rig.add(mesh); root.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones)); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
    /* the glare of the lamp: only seen through the open mouth and around the edge of the head */
    const fc = document.createElement('canvas'); fc.width = fc.height = 64; { const x = fc.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(.18, 'rgba(255,170,70,.55)'); gr.addColorStop(.5, 'rgba(255,90,20,.14)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, color: new THREE.Color(1.6, 1.3, 1) })); flare.position.set(HC[0] + LAMP[0] - BW.head[0], HC[1] + LAMP[1] - BW.head[1], HC[2] + LAMP[2] - BW.head[2]); flare.visible = false; B.head.add(flare);

    /* ----- motion ----- */
    const S = { T: 0, ph: 0, dead: 0, lag: new V3(), lagV: new V3(), prev: new V3(), has: false }, legs = LEGS.map((L, i) => ({ up: B['up' + L.nm], lo: B['lo' + L.nm], ft: B['ft' + L.nm], sx: L.sx, z: L.z, front: L.front, off: (i === 0 || i === 3) ? 0 : Math.PI }));
    const _v = new V3(), _a = new V3(), _t = new V3(), _mi = new THREE.Matrix4(), _ri = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion(), DOWN = new V3(0, -1, 0), XA = new V3(1, 0, 0), lidAx = [new V3(Math.cos(21 * D2R), 0, -Math.sin(21 * D2R)), new V3(Math.cos(21 * D2R), 0, Math.sin(21 * D2R))], hcL = new V3(HC[0] - BW.head[0], HC[1] - BW.head[1], HC[2] - BW.head[2]), lampL = new V3(HC[0] + LAMP[0] - BW.head[0], HC[1] + LAMP[1] - BW.head[1], HC[2] + LAMP[2] - BW.head[2]);
    const solve = (L, tx, ty, tz, pitch) => { const par = L.up.parent; _v.set(tx, ty, tz).applyMatrix4(rig.matrixWorld); _mi.copy(par.matrixWorld).invert(); _v.applyMatrix4(_mi).sub(L.up.position); const D = _v.length() || 1e-6, Dc = clamp(D, .5, L1 + L2 - .012); _v.multiplyScalar(1 / D);
      const a = Math.acos(clamp((L1 * L1 + Dc * Dc - L2 * L2) / (2 * L1 * Dc), -1, 1)), K = Math.acos(clamp((L1 * L1 + L2 * L2 - Dc * Dc) / (2 * L1 * L2), -1, 1)); _q.setFromUnitVectors(DOWN, _v); _q2.setFromAxisAngle(XA, -a); L.up.quaternion.copy(_q).multiply(_q2); L.lo.quaternion.setFromAxisAngle(XA, Math.PI - K);
      par.getWorldQuaternion(_q3).multiply(L.up.quaternion).multiply(L.lo.quaternion).invert(); rig.getWorldQuaternion(_q4); _q2.setFromAxisAngle(XA, pitch); L.ft.quaternion.copy(_q3).multiply(_q4).multiply(_q2); };

    function update(dt, u) {
      dt = clamp(dt || 0, 0, .1); if (u.dead) S.dead = Math.min(2, S.dead + dt); else { S.dead = 0; S.T += dt; }
      const T = S.T, mv = u.dead ? 0 : Math.abs(u.mv || 0), w = smooth(mv / 2.2), fq = .8 + .22 * mv, iw = 1 - w * .6; if (!u.dead) S.ph += dt * fq * TAU * (mv > .05 ? 1 : 0); const ph = S.ph;
      const act = u.dead ? null : u.act, d = act ? (act.d || 1) : 1, at = act ? act.t : 0, p = act ? clamp(at / d, 0, 1) : 0, n = act ? act.n : '';
      /* idle: breathing, weight shifting from side to side, a curious head */
      const br = Math.sin(T * 1.7), cyc = T % 6.4, cock = smooth(cyc / .35) * (1 - smooth((cyc - 1.7) / .5)), cs = Math.floor(T / 6.4) % 2 ? -1 : 1;
      let hipY = -.13 + br * .025 - Math.abs(Math.sin(ph)) * .08 * w, hipZ = 0, hipX = Math.sin(T * .62) * .08 * iw, hipP = 0, hipR = Math.sin(T * .62 + .4) * .03 * iw + Math.sin(ph) * .05 * w, hipYw = Math.sin(ph) * .06 * w, s1P = 0, s2P = br * .012, spYw = -Math.sin(ph) * .05 * w, spR = 0, chP = 0;
      let hdY = (Math.sin(T * .47) * .2 + Math.sin(T * 1.21) * .07) * iw, hdR = Math.sin(T * .8 + 1) * .1 * iw + cock * .3 * cs * iw + Math.sin(ph) * .07 * w, hdP = Math.sin(T * 1.05) * .05 + br * .02 + Math.sin(ph * 2) * .05 * w, nkY = hdY * .5, nkP = Math.sin(T * .53) * .04, nkR = 0;
      const jc = (T + 2) % 4.6; let jaw = .05 + (jc < .5 ? Math.abs(Math.sin(jc * TAU * 2)) * .2 : 0) + (br * .5 + .5) * .03 + Math.abs(Math.sin(ph)) * .08 * w;
      const bc = T % 3.7, bl = bc < .2 ? Math.sin(bc / .2 * Math.PI) : 0, fc2 = (T + 1.3) % 7.9, fl = (x) => x > 0 && x < .7 ? Math.abs(Math.sin(x * 22)) * .75 : 0; let lidL = Math.max(bl, fl(fc2)), lidR = Math.max(bl, fl(fc2 - .12));
      const rc = (T + 3) % 8.3, rm = rc < 1.4 ? Math.sin(rc / 1.4 * Math.PI) : 0, ra = smooth(rc / 1.4) * TAU; let exL = Math.sin(T * 1.3 + 2) * .1 + Math.sin(ra) * .7 * rm, eyL = Math.sin(T * .9) * .22 + (Math.cos(ra) - 1) * .35 * rm, exR = Math.sin(T * 1.3 + 2) * .1 - Math.sin(ra) * .7 * rm, eyR = Math.sin(T * .9) * .22 - (Math.cos(ra) - 1) * .35 * rm;
      const ek = (x) => { const f = (T + x) % 2.9; return f < .3 ? Math.sin(f / .3 * Math.PI) * .5 : 0; }; let earL = Math.sin(T * 2.3) * .08 + ek(.7), earR = Math.sin(T * 2.3 + 1.4) * .08 + ek(2.1), tailP = Math.sin(T * .9) * .1 - .1 * w, tailY = Math.sin(T * 1.9) * .32 + Math.sin(ph) * .2 * w;
      let glow = 1 + .06 * Math.sin(T * 5.3) * Math.sin(T * 1.9), rip = .8 + w * 1.2, rigY = 0, paw = 0, fl2 = 0, lx = 0, lz = 0, tuck = 0, spread = 0, fzF = 0, fzH = 0;
      if (n === 'atk') { /* rears its head back with the jaw gaping, then lunges and snaps shut */
        const wd = smooth(p / .4), st = clamp((p - .45) / .1, 0, 1), s = st * st * (3 - 2 * st), rec = smooth((p - .62) / .38), hold = wd * (1 - s), hit = s * (1 - rec), ck = clamp((p - .66) / .2, 0, 1);
        hipY += -.3 * hold - .12 * hit; hipZ += -.55 * hold + 1.1 * hit; hipP += -.1 * hold + .05 * hit; nkP += -.42 * hold + .17 * hit; hdP += -.36 * hold + .12 * hit; hdR *= 1 - wd * (1 - rec); hdY *= 1 - wd * (1 - rec); nkY *= 1 - wd * (1 - rec);
        jaw = lerp(jaw, 1, wd) * (1 - s) + jaw * rec * s + Math.sin(ck * TAU) ** 2 * .24 * (1 - ck); lidL = lidR = lerp(lidL, -.35, hold); earL -= .5 * hold - .3 * hit; earR -= .5 * hold - .3 * hit; glow += .3 * hold + .7 * hit; tailP -= .5 * hold; rip += 2 * hit; exL = exR = .25 * hold; eyL = eyR = 0;
      } else if (n === 'slam') { /* crouches, leaps, and comes down on all four feet */
        const cr = smooth(p / .2), j = clamp((p - .22) / .28, 0, 1), hang = Math.sin(j * Math.PI), ld = p >= .5 ? (p - .5) / .5 : -1, imp = ld >= 0 ? Math.exp(-ld * 6) * (1 - smooth((ld - .6) / .4)) : 0, launch = cr * (1 - smooth((p - .2) / .06));
        rigY = 4 * j * (1 - j) * 2.6; hipY += -.6 * launch - .58 * imp * (.55 + .45 * Math.cos(ld * 13)); hipP += lerp(-.4, .28, j) * hang - .08 * launch; tuck = hang; spread = imp; fzF = .3 * hang; fzH = -.25 * hang;
        nkP += .25 * launch - .3 * hang * (1 - j) + .2 * imp; hdP += .15 * launch + .16 * imp - .2 * hang; jaw += .6 * hang + .1 * launch; glow += .4 * hang + 1.1 * imp; rip += 2.5 * hang + 2 * imp; tailP -= .6 * hang - .5 * imp; earL -= .5 * hang; earR -= .5 * hang; lidL = lidR = -.3 * hang; hdR *= 1 - Math.max(cr, imp) * (1 - smooth((p - .8) / .2)); hdY *= 1 - cr * (1 - smooth((p - .8) / .2));
      } else if (n === 'special') { /* rears tall on its hind legs and shakes its mane */
        const up = smooth(p / .42) * (1 - smooth((p - .86) / .14)), sh = smooth((p - .44) / .06) * (1 - smooth((p - .78) / .1)), sa = (at - .44 * d) * 21;
        hipP += -1.0 * up; hipY += -.14 * up; hipZ += .25 * up; s1P += -.08 * up; s2P += -.06 * up; chP += .12 * up; nkP += .52 * up; hdP += .44 * up; nkR += Math.sin(sa) * .32 * sh; hdR = hdR * (1 - up) + Math.sin(sa - .5) * .5 * sh; hdY = hdY * (1 - up) + Math.cos(sa) * .4 * sh; nkY *= 1 - up; spR = Math.sin(sa) * .07 * sh;
        jaw += .22 * up + .35 * sh * Math.abs(Math.sin(sa * .5)); paw = up; glow += .25 * up + .7 * sh * (.6 + .4 * Math.sin(sa * 2)); rip += up + 3.5 * sh; lx = Math.sin(sa + 1.2) * .34 * sh; tailP += .7 * up; const wa = at * 13; exL = Math.sin(wa) * .7 * up; eyL = Math.cos(wa) * .5 * up; exR = Math.sin(-wa * 1.3) * .7 * up; eyR = Math.cos(wa * 1.3) * .5 * up; lidL = lidR = -.3 * up; earL += Math.sin(sa * 1.3) * .5 * sh; earR -= Math.sin(sa * 1.3) * .5 * sh;
      } else if (n === 'roar') { /* draws breath and dims, then throws its jaw wide and the light pours out */
        const inh = smooth(p / .26) * (1 - smooth((p - .3) / .1)), R = smooth((p - .34) / .1) * (1 - smooth((p - .82) / .16)), tr = Math.sin(at * 41) * R;
        hipZ += -.38 * inh + .48 * R; hipY += -.2 * inh - .1 * R; hipP += .05 * inh - .1 * R; nkP += .32 * inh - .36 * R; hdP += .2 * inh - .28 * R; hdR = hdR * (1 - R) + tr * .035; hdY *= 1 - Math.max(R, inh); nkY *= 1 - Math.max(R, inh); spR = tr * .012;
        jaw = lerp(lerp(jaw, 0, inh), 1.08, R) + tr * .03; glow = glow * (1 - .7 * inh) + 2.7 * R * (1 + .1 * Math.sin(at * 33)); fl2 = R; rip += 3.5 * R; lidL = lidR = lerp(lerp(lidL, .9, inh), -.4, R); earL -= .7 * R - .3 * inh; earR -= .7 * R - .3 * inh; tailP -= .6 * R; lz = -.3 * R; spread = .5 * R; exL = exR = -.2 * R; eyL = eyR = 0;
      }
      let dk = 0; if (u.dead) { /* the light gutters out and the empty costume folds up */
        const t = S.dead, k = smooth(t / 1.5), fall = clamp(t / 1.15, 0, 1), bn = t > 1.15 ? Math.exp(-(t - 1.15) * 6) * Math.sin((t - 1.15) * 14) * .07 * (1 - smooth((t - 1.55) / .4)) : 0; dk = k;
        hipY += -1.3 * fall * fall + bn; hipR += .5 * k; s1P += .03 * k; s2P += .05 * k; chP += .08 * k; spR = .1 * k; nkP += .26 * k; nkR += .2 * k; hdR = lerp(hdR, .42, k); hdY = lerp(hdY, .3, k); hdP = lerp(hdP, .12, k); jaw = lerp(jaw, .5, k); lidL = lerp(lidL, .55, k); lidR = lerp(lidR, .85, k); exL = lerp(exL, -.6, k); exR = lerp(exR, .5, k); eyL = lerp(eyL, .4, k); eyR = lerp(eyR, .3, k);
        earL = lerp(earL, -.7, k); earR = lerp(earR, -.5, k); tailP += 1.7 * k; tailY *= 1 - k; glow = Math.max(.03, (1 - smooth(t / 1.25)) * (Math.sin(t * 37) > -.2 ? 1 : .3)); rip *= 1 - k; spread = .9 * k; fzF = .5 * k; fzH = -.45 * k;
      }
      B.hips.position.set(hipX, B.hips.userData.rest.y + hipY, B.hips.userData.rest.z + hipZ); B.hips.rotation.set(hipP, hipYw, hipR); B.sp1.rotation.set(s1P, spYw, spR); B.sp2.rotation.set(s2P, spYw, spR); B.chest.rotation.set(chP, 0, -hipR * .5); B.neck.rotation.set(nkP, nkY, nkR); B.head.rotation.set(hdP, hdY, hdR); B.jaw.rotation.x = Math.max(0, jaw);
      B.eyeL.rotation.set(exL, eyL, 0); B.eyeR.rotation.set(exR, eyR, 0); B.lidL.quaternion.setFromAxisAngle(lidAx[0], lidL * 1.2); B.lidR.quaternion.setFromAxisAngle(lidAx[1], lidR * 1.2); B.earL.rotation.set(-earL * .6, 0, earL); B.earR.rotation.set(-earR * .6, 0, -earR);
      B.tail0.rotation.set(tailP * .5, tailY * .4, 0); B.tail1.rotation.set(tailP * .5, tailY * .5, 0); B.tail2.rotation.set(tailP * .4, tailY * .6, 0); rig.position.y = rigY; B.neck.position.y = B.neck.userData.rest.y; root.updateMatrixWorld(true); _ri.copy(rig.matrixWorld).invert();
      _v.copy(hcL).applyMatrix4(B.head.matrixWorld).applyMatrix4(_ri); if (_v.y + rigY < 1.22) { B.neck.position.y += (1.22 - _v.y - rigY) / Math.max(.3, Math.cos(hipP + s1P + s2P + chP)); root.updateMatrixWorld(true); }
      /* feet: planted on the ground, stepping in diagonal pairs */
      const A = Math.min(.7, mv * .25 / fq) * w;
      for (const L of legs) { const th = ph + L.off, lift = Math.max(0, -Math.sin(th)) * w; let tx = L.sx * (HIPX + .1) * (1 + .4 * spread), tz = L.z + Math.cos(th) * A + (L.front ? fzF : fzH) + (L.front ? .1 : -.1) * spread, ty = .16 + lift * .45 + tuck * (L.front ? .65 : .5), pit = lift * .5 * Math.cos(th) + tuck * .5;
        if (L.front && paw > 0) { _a.set(L.sx * .7, -1.05 + Math.sin(at * 9 + L.sx * 1.2) * .26, 1.05 + Math.cos(at * 9 + L.sx * 1.2) * .18).applyMatrix4(B.chest.matrixWorld).applyMatrix4(_ri); const k = smooth(paw * 1.4); tx = lerp(tx, _a.x, k); ty = lerp(ty, _a.y, k); tz = lerp(tz, _a.z, k); pit = lerp(pit, .7, k); }
        if (dk > 0) pit = lerp(pit, L.front ? .5 : -.4, dk);
        solve(L, tx, ty, tz, pit); }
      /* cloth and yarn trail behind whatever the head and body just did */
      _v.setFromMatrixPosition(B.head.matrixWorld); if (S.has && dt > 0) { _t.copy(_v).sub(S.prev).multiplyScalar(1 / dt).clampLength(0, 14).multiplyScalar(-.034); S.lagV.x += ((_t.x - S.lag.x) * 60 - S.lagV.x * 8) * dt; S.lagV.y += ((_t.y - S.lag.y) * 60 - S.lagV.y * 8) * dt; S.lagV.z += ((_t.z - S.lag.z) * 60 - S.lagV.z * 8) * dt; S.lag.addScaledVector(S.lagV, dt); } if (dt > 0) { S.prev.copy(_v); S.has = true; }
      root.getWorldQuaternion(_q).invert(); _a.copy(S.lag).applyQuaternion(_q); _a.x += lx; _a.z += lz; _a.clampLength(0, .6).multiplyScalar(1 - smooth((S.dead - 1.4) / .6)); U.uLag.value.copy(_a);
      U.uLampW.value.copy(lampL).applyMatrix4(B.head.matrixWorld); U.uT.value = T; U.uRip.value = rip; U.uGlow.value = glow;
      const fo = clamp(fl2 * .4 + (glow - 1.2) * .12, 0, 1) * U.uFade.value * (1 - clamp(U.uDis.value * 2, 0, 1)); flare.visible = fo > .01; flare.material.opacity = fo; flare.scale.setScalar(2.2 + 1.2 * fl2);
    }
    update(0, { mv: 0, act: null, dead: false });
    return { root, mats: [mat], update };
  }
  return { name: 'The Lantern Lion', h: 4.9, build };
})();
