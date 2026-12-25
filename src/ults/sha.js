/* ============================================================
   SHA WUJING — The River With No Far Shore
   The water leaves, the River of Flowing Sands stands up, and the giant
   who lives in it swings. One ShaRiver per cast; two are kept and reused.
   Local frame of a river: +z down the lane, x across, metres, fire at T = 0.
   F = FX, e = the event from sim.js, rig = the caster, x z = origin, d = heading.
   ============================================================ */
ULTS.sha = (F, e, rig, { x, z, d }) => ({
  flood() { const R = F.shaOf(e.u) || F.shaRise(e.u, x, z, d, .05); R.x = x; R.z = z; R.d = d; R.fire(e); F.kick(.55); },
});
/* the rules move a projectile; the river follows it */
FX.prototype.floodMesh = function (g, p) { const R = this.shaOf(p.src ? p.src.id : p.u, 1); g.userData.step = () => { }; if (R) { R.g = g; R.range = p.range; R.half = p.r; } };
FX.prototype.shaOf = function (id, fired) { return (this.shaL || []).find(R => R.on && R.id === id && (fired ? R.T >= 0 && !R.g : R.T < 0)); };
FX.prototype.shaRise = function (id, x, z, d, lead) { const L = this.shaL ||= []; let R = L.find(q => !q.on); if (!R) { if (L.length > 3) R = L[0]; else L.push(R = new ShaRiver(this)); } R.start(id, x, z, d, lead); return R; };
/* the wind-up has no event of its own, so look for it. Also builds and compiles one river before the first fight, where a pause does not show */
{ const up = FX.prototype.update; FX.prototype.update = function (dt, cam, h) {
  if (typeof sim !== 'undefined' && sim && !sim.over) for (const u of sim.units) if (u.hid === 'sha' && u.kind === 'hero') { if (!this.shaL) (this.shaL = []).push(new ShaRiver(this, 1)); const c = u.casting; if (c && c.i === 3 && !u.D.ab[3].alt && !u.dead && Math.hypot(u.x - cam.position.x, u.z - cam.position.z) < 70) { const R = this.shaOf(u.id) || this.shaRise(u.id, u.x, u.z, c.d, c.t); R.seen = .12; } }
  up.call(this, dt, cam, h); }; }

/* ---- the shape of the wave: a line from the back foot, over the crest and the lip, down the face, for five moments ----
   [forward, up (1 = full height)] at twelve places: 0 back foot, 4 crest, 6 tip of the lip, 8 roof of the tube, 11 front foot */
const SHA_WAVE = [
  [[-4.6, 0], [-3.7, .03], [-2.7, .08], [-1.8, .13], [-.9, .17], [-.3, .18], [.1, .17], [.2, .155], [.3, .14], [.6, .09], [1.2, .03], [2.4, 0]],
  [[-4.3, 0], [-2.9, .15], [-1.9, .44], [-1.15, .78], [-.45, 1], [.1, .985], [.28, .9], [.16, .83], [.04, .7], [.08, .43], [.5, .15], [2.0, 0]],
  [[-4.7, 0], [-3.3, .15], [-2.1, .42], [-1.05, .77], [-.1, .99], [1.05, .95], [1.95, .64], [1.3, .75], [.35, .76], [-.1, .44], [.35, .13], [2.6, 0]],
  [[-4.9, 0], [-3.5, .13], [-2.2, .36], [-1, .62], [.4, .78], [1.8, .62], [2.7, .1], [2.1, .32], [1.1, .52], [.45, .32], [.9, .09], [3.3, 0]],
  [[-5.4, 0], [-3.8, .06], [-2.4, .13], [-1, .18], [.4, .2], [1.6, .17], [2.5, .12], [2.9, .09], [3.2, .07], [3.5, .05], [3.9, .03], [4.8, 0]]];
const SHA_N = 96, SHA_R = 33, SHA_H = 6.5, SHA_V = 19;
const shaTable = () => GEO.shaTable ||= (() => {
  const D = new Float32Array(SHA_N * SHA_R * 4), cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), th = [1, 1, .95, .62, .24, .1, .03, .06, .22, .62, 1, 1];
  for (let j = 0; j < SHA_R; j++) { const p = j / (SHA_R - 1) * 4, i = Math.min(3, p | 0), f = p - i, K = SHA_WAVE[i].map((a, k) => [0, 1].map(c => lerp(a[c], SHA_WAVE[i + 1][k][c], f))); let arc = 0, pz = 0, py = 0;
    for (let n = 0; n < SHA_N; n++) { const v = n / (SHA_N - 1) * 11, k = Math.min(10, v | 0), t = v - k, q = c => cr(K[Math.max(0, k - 1)][c], K[k][c], K[k + 1][c], K[Math.min(11, k + 2)][c], t), z = q(0), y = Math.max(0, q(1)); if (n) arc += Math.hypot(z - pz, (y - py) * SHA_H); pz = z; py = y; D.set([z, y, arc, lerp(th[k], th[k + 1], t)], (n + j * SHA_N) * 4); } }
  const t = new THREE.DataTexture(D, SHA_N, SHA_R, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })();
/* w1 = (time, moment 0..4, height, half width)  w2 = (dip in the middle, where it is, half its width, seed) */
const SHA_VERT = `invariant gl_Position;uniform sampler2D shT,nzT;uniform vec4 w1,w2;varying vec4 vQ;varying vec3 vTj,vTx,vL;varying float vE;
float sN(vec2 p){return texture2D(nzT,p*.125).r;}
vec3 shW(float x,float j,out vec4 c){float ax=min(1.,abs(x)),ph=clamp(w1.y+((sN(vec2(x*2.6+w2.w,w1.x*.7))-.5)*1.3+x*.22)*smoothstep(.6,1.6,w1.y)*smoothstep(4.,3.,w1.y),0.,4.),r=ph*${((SHA_R - 1) / 4).toFixed(1)},i=min(floor(r),${SHA_R - 2}.),f=r-i,u=(j*${SHA_N - 1}.+.5)/${SHA_N}.;
  c=mix(texture2D(shT,vec2(u,(i+.5)/${SHA_R}.)),texture2D(shT,vec2(u,(i+1.5)/${SHA_R}.)),f);
  float X=x*w1.w,e=pow(max(0.,1.-pow(ax,2.8)),.72),q=(X-w2.y)/w2.z+(sN(vec2(X*1.3+w2.w,w1.x*3.))-.5)*.9,h=w1.z*e*(.80+.42*sN(vec2(X*.42+w2.w,w1.x*.9)))*(1.-w2.x*exp(-q*q)),y=c.y*h,z=c.x*(.5+.5*e)-ax*ax*2.3;
  float fl=c.z+w1.x*7.,am=smoothstep(.02,.4,c.y)*e,n1=sN(vec2(X*.75+w2.w,fl*.3)),n2=sN(vec2(X*2.1+5.,fl*.85));z+=((n1-.5)*1.5+(n2-.5)*.45)*am;y+=((n2-.5)*.7+(n1-.5)*.5)*am*min(1.,h*.2);
  float lp=smoothstep(.13,.0,abs(j-.53)),cu=smoothstep(1.2,1.9,w1.y)*smoothstep(3.6,2.6,w1.y),fg=sN(vec2(X*2.6+9.,w1.x*1.6+n1));fg=smoothstep(.42,.8,fg);y-=lp*fg*1.25*cu*e;z+=lp*fg*.55*cu;c.y*=e;
  return vec3(X,max(y,0.),z);}
vec3 shP;vec3 shGo(){vec4 c,q;float x=position.x,j=position.y,a=x>.9?-.03:.03,b=j>.97?-.011:.011;shP=shW(x,j,c);vec3 px=(shW(x+a,j,q)-shP)/a,pj=(shW(x,j+b,q)-shP)/b;vQ=vec4(shP.x,c.z,j,c.w);vE=c.y;vL=shP;vTx=normalize(normalMatrix*(px+vec3(1e-4,0.,0.)));vTj=normalize(normalMatrix*(pj+vec3(0.,1e-4,0.)));vec3 n=cross(pj,px);float l=length(n);return l>1e-5?n/l:vec3(0.,1.,0.);}
`;
const SHA_FOAM = `float sN(vec2 p){return texture2D(nzT,p*.125).r;}`;
/* water that is seen through but still shines: colour fades with alpha, mirror light does not; haze follows */
const SHA_BLEND = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const shaOut = (f) => f.replace('#include <opaque_fragment>', 'outgoingLight=(totalDiffuse+totalEmissiveRadiance)*diffuseColor.a+totalSpecular*shS;\n#include <opaque_fragment>').replace('#include <fog_fragment>', '#ifdef USE_FOG\n{float a=max(gl_FragColor.a,.04);gl_FragColor.rgb=mix(gl_FragColor.rgb/a,vHc.rgb,vHc.a)*a;}\n#endif');
/* a soft window where the water stands between the lens and the hero, and nothing right at the lens */
const SHA_WIN = `float shD=length(vViewPosition),shK=smoothstep(.8,3.6,-(-vViewPosition).z);if(hwF.w>0.&&vViewPosition.z<hwF.w)shK*=1.-.86*(1.-smoothstep(.5,1.35,length((gl_FragCoord.xy-hwF.xy)/hwF.z)));`;

function shaWaveMat(U) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: .1, metalness: 0, side: THREE.DoubleSide, depthWrite: false }, SHA_BLEND)); m.defines.WI_SOLID = ''; m.envMapIntensity = 1.15; m.customProgramCacheKey = () => 'shaWave';
  m.onBeforeCompile = s => {
    LIT(s); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + SHA_VERT).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=shGo();').replace('#include <begin_vertex>', 'vec3 transformed=shP;');
    s.fragmentShader = shaOut(s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D nzT;uniform vec4 w1,w2,hwF,gi;uniform vec3 suD,suC;varying vec4 vQ;varying vec3 vTj,vTx,vL;varying float vE;${SHA_FOAM}`)
      .replace('#include <map_fragment>', `${SHA_WIN}
      float X=vQ.x,v=vQ.z,th=vQ.w,fl=vQ.y+w1.x*7.,sd=w2.w;
      float s1=sN(vec2(X*1.25+sd,fl*.3)),s2=sN(vec2(X*2.9+s1*2.,fl*.62+3.)),s3=sN(vec2(X*7.+s2*2.,fl*1.7)),s4=sN(vec2(X*17.,fl*5.5+s3*2.));
      float wash=smoothstep(2.7,3.9,w1.y),cov=.10+.52*smoothstep(.27,.40,v)*smoothstep(.66,.53,v)+.80*smoothstep(.83,.98,v)+.55*smoothstep(.17,.0,v)+.55*smoothstep(.66,.98,abs(X)/w1.w)+.55*wash+.40*smoothstep(.055,.0,abs(v-.53))+.45*w2.x*exp(-X*X/9.)*smoothstep(.18,.32,v);
      float pat=s1*.42+s2*.36+s3*.22,thr=mix(.70,.24,clamp(cov,0.,1.)),fo=smoothstep(thr,thr+.13,pat+(s4-.5)*.10);
      float lace=smoothstep(.085,.0,abs(s2-.49)-.012)*smoothstep(thr-.27,thr-.03,pat)*.75;fo=clamp(max(fo,lace*(.55+.9*s4)),0.,1.);float fb=fo*(.62+.5*s4+.2*s3);
      float dk=smoothstep(.05,.9,th);vec3 thin=vec3(.075,.235,.165),mid=vec3(.010,.105,.100),deep=vec3(.003,.034,.040);vec3 body=mix(mix(thin,mid,smoothstep(.02,.34,th)),deep,smoothstep(.28,1.,th));
      float snd=smoothstep(.44,.66,sN(vec2(X*.8+s2*.8,fl*.22+7.))*.7+s3*.3)*smoothstep(.10,.6,th);body=mix(body,vec3(.155,.098,.040),snd*.74);
      diffuseColor.rgb=mix(body,vec3(.74,.80,.77),clamp(fb,0.,1.));
      float gw=exp(-dot((vL.xy-gi.xy)/gi.zw,(vL.xy-gi.xy)/gi.zw));diffuseColor.a=mix(mix(.62,.95,dk),.46,gw*.9);diffuseColor.a=max(diffuseColor.a,min(1.,fb*1.05)*mix(1.,.62,gw))*smoothstep(0.,.06,vE*w1.z)*shK;float shS=(1.-fo*.7)*shK;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.10,.92,clamp(fo*1.4,0.,1.));')
      .replace('#include <normal_fragment_maps>', `{vec2 a=vec2(X*.95,fl*.36),b=vec2(X*3.1,fl*1.15);float e=.16,g0=sN(a),h0=sN(b),q0=s3*fo;vec2 g=vec2(sN(a+vec2(e,0.))-g0,sN(a+vec2(0.,e))-g0)*2.6+vec2(sN(b+vec2(e,0.))-h0,sN(b+vec2(0.,e))-h0)*1.5;vec2 k=vec2(X*7.+s2*2.,fl*1.7);g+=vec2(sN(k+vec2(.3,0.))-s3,sN(k+vec2(0.,.3))-s3)*(.5+1.6*fo);normal=normalize(normal-(normalize(vTx)*g.x+normalize(vTj)*g.y)*faceDirection);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {vec3 V=normalize(vViewPosition);float thr2=exp(-th*8.5),bk=pow(clamp(dot(-V,normalize((viewMatrix*vec4(suD,0.)).xyz)),0.,1.),2.),fr=1.-abs(dot(normal,V));totalEmissiveRadiance+=suC*vec3(.22,.78,.50)*thr2*(.10+1.35*bk+.20*fr)*(1.-fo*.55)*(.55+.9*s1);totalEmissiveRadiance+=vec3(.02,.12,.10)*(1.-dk*.7)*(1.-fo)+vec3(.05,.35,.33)*gw*.22*(1.-fo);}`)); };
  return m;
}
const shaDepthMat = (U, sh) => { // the first draws only depth, so that one layer of water shows and not three; the second is the wave's shadow
  if (sh) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + SHA_VERT.replace('invariant gl_Position;', '').replace(/normalMatrix\*/g, '')).replace('#include <begin_vertex>', 'vec4 shc;vec3 transformed=shW(position.x,position.y,shc);'); }; m.customProgramCacheKey = () => 'shaShade'; return m; }
  return new THREE.ShaderMaterial({ uniforms: U, vertexShader: SHA_VERT + 'void main(){vec4 c;vec3 p=shW(position.x,position.y,c);vL=p;vec4 mvPosition=vec4(p,1.);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;}', fragmentShader: 'varying vec3 vL;void main(){if(vL.y<.06)discard;gl_FragColor=vec4(0.);}', side: THREE.DoubleSide, colorWrite: false, depthWrite: true, transparent: true, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4 });
};

/* ---- the water on the ground: first a film that runs home, then knee-deep, then a wet shine and lines of river sand ----
   f1 = (T, where the wave is, draw-back 0..1, fade of everything)  attribute gy = (ground height, 1 on the floor .. 0 past its edge) */
const SHA_POOL = `uniform vec4 f2;float sN(vec2 p){return texture2D(nzT,p*.125).r;}
vec3 shPool(vec2 p,vec2 gy){float n=sN(p*.9+3.)*.55+sN(p*2.6)*.45-.47,ax=abs(p.x)/5.4,age=f1.x-max(p.y,0.)/19.-.05*step(p.y,0.);float bed=.60-ax*ax*.52-smoothstep(-1.6,-5.2,p.y)*.7-smoothstep(23.,27.6,p.y)*.7+n*.42-(1.-gy.y)*1.2;
  float lv=smoothstep(0.,.16,age)*pow(clamp(1.-age/4.4,0.,1.),1.5),dp=bed-.62*(1.-lv);float wet=smoothstep(-.03,.10,bed)*smoothstep(0.,.12,age);float bo=(p.y-f2.x)/(p.y>f2.x?3.2:.8);dp+=f2.y*exp(-bo*bo)*(.45+1.1*sN(vec2(p.x*.7,f1.x*1.5)))*smoothstep(-.05,.25,bed);
  return vec3(dp,wet,age);}`;
function shaPoolMat(U) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: .1, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, SHA_BLEND)); m.defines.WI_SOLID = ''; m.envMapIntensity = 1.2; m.customProgramCacheKey = () => 'shaPool';
  m.onBeforeCompile = s => {
    LIT(s); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 gy;uniform sampler2D nzT;uniform vec4 f1;varying vec4 vS;${SHA_POOL}`).replace('#include <begin_vertex>', `vec3 transformed=position;vec3 sq=shPool(position.xz,gy);float up=max(0.,sq.x);transformed.y=gy.x+.045+up*.92+up*(sN(position.xz*1.7+vec2(f1.x*1.3,-f1.x*2.))-.5)*1.1*exp(-max(sq.z,0.)*.6);vS=vec4(position.xz,gy);`);
    s.fragmentShader = shaOut(s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D nzT;uniform vec4 f1,hwF;varying vec4 vS;${SHA_POOL}`)
      .replace('#include <map_fragment>', `vec2 p=vS.xy;vec3 q=shPool(p,vS.zw);float dp=q.x,wet=q.y,age=max(q.z,0.),pre=1.-smoothstep(-.02,.12,q.z),T=f1.x;
      float run=f1.z*f1.z*13.,sx=p.x*(1.+.05*(p.y+3.)),r1=sN(vec2(sx*2.1,p.y*.42+run)),r2=sN(vec2(sx*5.5+r1*2.,p.y*1.1+run*1.6)),far=mix(24.,-2.5,f1.z*f1.z);float film=pre*smoothstep(.47,.60,r1*.62+r2*.38-smoothstep(far-5.,far,p.y)*.35-pow(abs(p.x)/5.2,4.)*.3-smoothstep(-2.,-4.8,p.y)*.4)*step(.001,f1.z)*vS.w;
      float calm=exp(-age*.85),dr=age*(1.8*calm),n1=sN(p*vec2(1.1,.7)+vec2(0.,-dr)),n2=sN(p*vec2(3.1,2.2)+vec2(n1*2.,-dr*1.7)),n3=sN(p*9.+n2*3.);
      float w=smoothstep(-.005,.03,dp),ab=(1.-exp(-max(dp,0.)*9.5))*w;vec3 col=mix(vec3(.105,.120,.080),vec3(.014,.072,.066),ab);col=mix(col,vec3(.150,.098,.042),smoothstep(.45,.62,n1)*.5*calm+.12);
      float cov=clamp(calm*1.05-.05,0.,1.),thr=mix(.74,.36,cov),pat=n1*.4+n2*.4+n3*.2,fo=smoothstep(thr,thr+.12,pat)+smoothstep(.07,.0,abs(n2-.49))*smoothstep(thr-.2,thr,pat)*.7;fo+=smoothstep(.075,.01,abs(dp-.02))*smoothstep(.36,.56,n2+.06)*.8;{float bo=(p.y-f2.x)/(p.y>f2.x?1.6:1.0);fo+=min(1.,f2.y*3.6)*exp(-bo*bo)*smoothstep(.43,.57,pat);}fo=clamp(fo,0.,1.)*w;
      float silt=smoothstep(.47,.66,sN(vec2(p.x*1.05+n1*1.4,p.y*.24))*.75+n3*.25)*smoothstep(1.,.45,abs(p.x)/5.)*wet*(1.-w)*smoothstep(1.,2.6,age);
      float a=max(ab*.985,fo*.92);a=max(a,wet*(1.-w)*.40);col=mix(mix(vec3(.018,.017,.014),col,w),vec3(.74,.79,.75),fo);col=mix(col,vec3(.215,.165,.10)*(.7+.6*n3),silt*.8);a=max(a,silt*.62);
      float ff=film*smoothstep(.54,.66,r2+.03);a=mix(a,film*.72+ff*.25,pre);col=mix(col,mix(vec3(.03,.075,.07),vec3(.72,.79,.76),ff),pre);
      a*=f1.w;diffuseColor.rgb=col;diffuseColor.a=a;float shS=mix(max(w,wet*.75)*(1.-fo*.7)*(1.-silt),film*.9,pre)*f1.w;if(max(a,shS)<.004)discard;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(mix(.20,.07,w),.9,max(fo,silt)),.05,1.);')
      .replace('#include <normal_fragment_maps>', `{float e=.12,k=mix(.35,1.,calm)*mix(.22,1.,w);vec2 a1=p*1.5+vec2(T*.5,-T*.9),b1=p*4.4-vec2(T*1.1,T*.6);float h=sN(a1),j=sN(b1);vec2 g=(vec2(sN(a1+vec2(e,0.))-h,sN(a1+vec2(0.,e))-h)*1.7+vec2(sN(b1+vec2(e,0.))-j,sN(b1+vec2(0.,e))-j)*.9)*k;normal=normalize((viewMatrix*vec4(normalize(vec3(-(g.x*dirL.y+g.y*dirL.x),1.,-(g.y*dirL.y-g.x*dirL.x))),0.)).xyz);}`)).replace('uniform vec4 f1,hwF;', 'uniform vec4 f1,hwF;uniform vec2 dirL;'); };
  return m;
}

/* ---- spray: every drop's flight is worked out from the time alone, so thousands cost nothing on the processor ----
   s1 = (T, when the wave breaks, half width, picture height in pixels per metre at one metre) */
const shaSprayMat = (U) => new THREE.ShaderMaterial(Object.assign({ uniforms: U, depthWrite: false, vertexShader: `attribute vec4 ra,rb;uniform vec4 s1,w1;uniform vec3 suD,suC,amb;varying vec4 vC;varying vec4 vR;varying float vM;
float ws(float t){return t<0.?-2.6+2.6*pow(clamp((t+.3)/.3,0.,1.),2.5):t<s1.y?19.*t:19.*s1.y+2.6*(1.-exp(-(t-s1.y)*5.));}
void main(){float T=s1.x,k=floor(rb.w),W=s1.z,mist=step(rb.x,.2),L,tb;vec4 r=ra;vec3 p,v;gl_Position=vec4(0.,0.,3.,1.);gl_PointSize=0.;vC=vec4(0.);vR=vec4(0.);vM=mist;
  if(k<3.){L=mix(.32,.85,ra.x)*(1.+mist*.5);float o=ra.y*L,n=floor((T+o)/L);tb=n*L-o;r=fract(ra.wzyx*(1.+n*.618)+n*.37);if(tb<-.22||tb>s1.y+.12)return;}
  else if(k<4.){L=.85+ra.y*1.15+mist*1.0;tb=s1.y+.02+ra.x*.2;}else{L=.45+ra.y*.5+mist*.4;tb=-.34+ra.x*.3;}
  float age=T-tb,q=age/L;if(age<0.||q>1.)return;float x=(r.x*2.-1.),z0=ws(tb),e=pow(max(0.,1.-pow(abs(x),2.8)),.7);
  if(k<1.){p=vec3(x*W,w1.z*e*(.86+.2*r.y),z0+mix(-.6,1.7,r.z));v=vec3((r.w-.5)*4.,1.5+4.*r.y,19.*mix(.35,.98,r.w));}
  else if(k<2.){p=vec3(x*W*.9,.15,z0+2.3-x*x*2.);v=vec3((r.w-.5)*8.+x*3.,2.+7.*r.y*r.y,19.*.86+r.z*7.);}
  else if(k<3.){float g=x<0.?-1.:1.;p=vec3(g*W*(.82+.2*r.y),.2+1.4*r.y,z0-1.6+mix(-2.4,1.6,r.z));v=vec3(g*(2.5+6.*r.w),2.5+6.*r.y,19.*.45);}
  else if(k<4.){p=vec3(x*W*.95,.3+1.6*r.y,z0+mix(-1.,3.4,r.z));float u=pow(r.w,1.35);v=vec3(x*7.+(r.y-.5)*5.,5.+19.*u*(1.1-abs(x)*.6)*mix(1.,1.7,mist),1.+9.*r.z);}
  else{float a=r.x*6.283;p=vec3(cos(a)*mix(1.6,4.4,r.y),.1,-2.2+sin(a)*2.2);v=vec3(cos(a)*2.,3.+7.*r.w,2.+sin(a)*2.);}
  v*=mix(1.,.55,mist);float dr=mix(1.1,2.2,mist),g=mix(15.,3.,mist),E=exp(-dr*age);p+=v*(1.-E)/dr;p.y-=.5*g*age*age;v=v*E;v.y-=g*age;if(p.y<.02&&mist<.5)return;p.y=max(p.y,.25);
  vec4 m=modelViewMatrix*vec4(p,1.);vec3 vv=(modelViewMatrix*vec4(v,0.)).xyz;vec2 d2=vv.xy-m.xy*(vv.z/m.z);float sp=length(d2),b=mist>.5?mix(.9,3.1,sqrt(q))*(.6+.7*rb.z)*(k>2.5&&k<3.5?1.9:1.):(k>2.5&&k<3.5?mix(.45,2.1,rb.z*rb.z):mix(.18,.62,rb.z*rb.z))*(1.+q*.9),ln=mist>.5?0.:min(sp*.028,b*1.6);
  float ph=pow(max(dot(normalize(m.xyz),normalize((viewMatrix*vec4(suD,0.)).xyz)),0.),6.);vC.rgb=(amb*.70+mix(suC,vec3(dot(suC,vec3(.3,.6,.1))),.6)*(.46+2.2*ph))*mix(vec3(.80,.95,.95),vec3(.90,.96,.95),rb.y)*(k>2.5&&k<3.5?mix(.62,1.16,smoothstep(.2,7.,p.y)):1.);vC.a=smoothstep(0.,.1,q)*pow(1.-q,mist>.5?1.3:.6)*(mist>.5?(k>2.5&&k<3.5?.72:.26):.9)*smoothstep(1.,3.6,-m.z);
  vR=vec4(sp>.01?d2/sp:vec2(1.,0.),b/(b+ln),rb.y*37.);gl_Position=projectionMatrix*m;gl_PointSize=min((b+ln)*s1.w/-m.z,420.);}`,
  fragmentShader: `uniform sampler2D nzT;varying vec4 vC;varying vec4 vR;varying float vM;void main(){vec2 u=gl_PointCoord*2.-1.;u.y=-u.y;vec2 q=vec2(dot(u,vR.xy),dot(u,vec2(-vR.y,vR.x))/max(vR.z,.2));float r=length(q),al,sh=1.;if(r>1.)discard;if(vM>.5){float n=texture2D(nzT,u*.13+vR.w).r*.65+texture2D(nzT,u*.37-vR.w).r*.35;al=smoothstep(.38,.80,n+.34*(1.-r))*smoothstep(1.,.35,r);sh=mix(.62,1.12,smoothstep(.3,.65,n+u.y*.22));}else{float n=texture2D(nzT,vec2(q.x*.26,q.y*.5)+vR.w).r*.42+texture2D(nzT,vec2(q.x*.95,q.y*1.7)+vR.w*1.7).r*.58;al=smoothstep(.60,.70,n+.24*(1.-r*r)-.07)*smoothstep(1.,.6,r)*.95;}al*=vC.a;if(al<.01)discard;gl_FragColor=vec4(vC.rgb*sh*al,al);}` }, SHA_BLEND));

/* the giant's two blows: a scything sweep as the wave starts to run, then the spade comes down as it breaks */
const SHA_GIANT = [
  [0, { ch: [.35, -.6, 0], sp: [.2, 0, 0], hd: [-.1, .4, 0], R: [-.36, -.1, .15], L: [-.02, -.12, .34], W: [-1.7, .35, 0] }],
  [.17, { ch: [-.18, -1.15, 0], sp: [-.12, -.25, 0], hd: [0, .7, 0], R: [-.48, .34, -.12], L: [-.12, .2, .28], W: [-2.2, .9, 0], ...STANCE }],
  [.33, { ch: [.2, .05, 0], sp: [.1, 0, 0], hd: [0, 0, 0], R: [-.18, .1, .46], L: [.14, .06, .4], W: [-.2, .22, 0], ...STANCE }],
  [.44, { ch: [.22, 1.0, 0], sp: [.1, .2, 0], hd: [0, -.5, 0], R: [.1, .02, .44], L: [.36, -.02, .2], W: [1.7, .12, 0], ...STANCE }],
  [.52, { ch: [.15, 1.05, 0], sp: [.1, .2, 0], hd: [0, -.5, 0], R: [.1, .06, .42], L: [.36, 0, .18], W: [1.9, .3, 0], ...STANCE }],
  [.74, { ch: [-.42, 0, 0], sp: [-.24, 0, 0], hd: [.3, 0, 0], R: [-.14, .6, .02], L: [.12, .42, .15], W: [0, 2.45, 0], lR: [.3, -.16], lL: [-.3, .16] }],
  [.88, { ch: [.68, 0, 0], sp: [.38, 0, 0], hd: [-.35, 0, 0], R: [-.1, -.28, .48], L: [.1, -.14, .38], W: [0, -.35, 0], ...STANCE }],
  [1, { ch: [.66, 0, 0], sp: [.38, 0, 0], hd: [-.35, 0, 0], R: [-.1, -.3, .46], L: [.1, -.16, .36], W: [0, -.4, 0], ...STANCE }]];
PIECES.shaSlab = () => ({ rig: { hip: 0 }, layers: [sdf([B('hips', [0, 0, 0], [.42, .085, .3], .035), B('hips', [.4, 0, .28], [.2, .3, .16], .01, { rot: [0, .6, .1], neg: 1, s: .02 }), B('hips', [-.46, .02, -.2], [.12, .3, .2], .01, { rot: [0, .35, -.2], neg: 1, s: .02 })], M((x, y, z, a, b) => { const n = noise3(x * 5, y * 5 + 3, z * 5) * .45 + .62, e = b > .8 ? 1 : .72; return [n * e, n * e, n * e]; }, .9), { k: .03, cell: .085 })] });

PIECES.shaSkull = () => { const eye = mirror([E('hips', [-.1, -.035, .235], [.072, .068, .1], { neg: 1, s: .02 })]); return { rig: { hip: 0 }, layers: [sdf([E('hips', [0, .1, -.06], [.24, .235, .29]), E('hips', [0, .1, .1], [.2, .17, .15]), ...mirror([C('hips', [-.02, .055, .245], [-.17, .045, .17], .04, .035), C('hips', [-.215, -.09, .02], [-.1, -.13, .2], .035, .045), C('hips', [-.165, -.12, .0], [-.13, -.335, .1], .04, .04), C('hips', [-.13, -.335, .1], [0, -.375, .2], .042, .05)]), E('hips', [0, -.13, .17], [.12, .13, .1]), E('hips', [0, -.235, .2], [.1, .055, .075]), ...eye, C('hips', [0, -.08, .3], [0, -.155, .28], .018, .038, { neg: 1, s: .012 }), ...mirror([E('hips', [-.27, .0, .07], [.055, .1, .1], { neg: 1, s: .05 })]), E('hips', [0, -.33, -.02], [.1, .12, .15], { neg: 1, s: .04 }), B('hips', [0, -.293, .24], [.13, .011, .12], .002, { neg: 1, s: .008 }), ...[-2, -1, 0, 1, 2].map(i => B('hips', [i * .042, -.275, .3], [.005, .045, .05], .001, { neg: 1, s: .005 }))], M((x, y, z) => { const ex = Math.abs(x) - .1, dk = Math.max(1 - smooth((Math.hypot(ex, y + .035, (z - .2) * .8) - .045) / .035), 1 - smooth((Math.hypot(x * 1.4, y + .12, z - .25) - .025) / .03)), n = noise3(x * 9 + 3, y * 9, z * 9) * .6 + noise3(x * 26, y * 26, z * 26) * .4, c = mix(H('#3f3018'), H('#c9b688'), smooth(n * 1.5 + (y > .1 ? .15 : -.05))); return mix(c, [.012, .012, .01], clamp(dk, 0, 1)); }, .55), { k: .055, cell: .03 })] }; };
class ShaRiver {
  constructor(F, warm) {
    this.F = F; const low = F.low, G = this.G = new THREE.Group(); this.on = false; this.v = ShaRiver.n = (ShaRiver.n || 0) + 1;
    const sun = { suD: SH.sunD, suC: SH.sunC, hwF: { value: WF }, nzT: NZ }, V = (...a) => ({ value: new THREE.Vector4(...a) });
    const U = this.U = { shT: { value: shaTable() }, w1: V(0, 0, 0, 4.4), w2: V(0, 0, 2, 3), gi: V(0, 0, 1, 1), ...sun }, P = this.P = { f1: V(-1, 0, 0, 1), f2: V(30, 0, 0, 0), dirL: { value: new THREE.Vector2(0, 1) }, ...sun }, S = this.S = { s1: V(-1, 99, 4.4, 600), w1: U.w1, amb: { value: new THREE.Color(1, 1, 1) }, ...sun };
    const keep = m => { m.dispose = () => { }; return m; }, add = (g, m, ro) => { const o = new THREE.Mesh(g, keep(m)); o.frustumCulled = false; o.renderOrder = ro; G.add(o); return o; };
    const nu = low ? 38 : 76, nv = low ? 46 : 92, grid2 = (k, nx, ny, f) => geo(k, () => { const A = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) A.push(...f(i / nx, j / ny)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = i + j * (nx + 1); I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); return g; });
    const wg = grid2('shaWave', nu, nv, (u, v) => [u * 2 - 1, v, 0]); this.pre = add(wg, shaDepthMat(U), 3); this.wave = add(wg, shaWaveMat(U), 3.1); if (!low) { this.wave.castShadow = true; this.wave.customDepthMaterial = keep(shaDepthMat(U, 1)); }
    // the sheet on the ground has its own heights, so its own copy of the grid
    this.nx = low ? 14 : 26; this.ny = low ? 34 : 68; const pg = grid2('shaPool', this.nx, this.ny, (u, v) => [(u * 2 - 1) * 5.8, 0, v * 33 - 5]).clone(); this.gy = new THREE.Float32BufferAttribute(new Float32Array((this.nx + 1) * (this.ny + 1) * 2), 2); pg.setAttribute('gy', this.gy); pg.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pg.attributes.position.count * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); this.pool = add(pg, shaPoolMat(P), 2.5); this.pool.receiveShadow = true;
    // spray: 0 crest, 1 foot, 2 sides, 3 the break, 4 the rising
    const n = low ? 1100 : 4400, sg = geo('shaSpray', () => { const g = new THREE.BufferGeometry(), A = new Float32Array(n * 4), B4 = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) { A[i * 4 + c] = Math.random(); B4[i * 4 + c] = Math.random(); } const r = i / n; B4[i * 4 + 3] = r < .22 ? .5 : r < .40 ? 1.5 : r < .50 ? 2.5 : r < .92 ? 3.5 : 4.5; } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('ra', new THREE.BufferAttribute(A, 4)); g.setAttribute('rb', new THREE.BufferAttribute(B4, 4)); return g; });
    this.spray = new THREE.Points(sg, keep(shaSprayMat(S))); this.spray.frustumCulled = false; this.spray.renderOrder = 5; G.add(this.spray);
    // nine skulls, and stones torn out of the road
    const inst = (g, m, k) => { const o = new THREE.InstancedMesh(g, keep(m), k); o.frustumCulled = false; o.receiveShadow = true; G.add(o); return o; };
    this.skulls = inst(piece('shaSkull'), heroMaterial({ rim: '#8fe8d8', rimS: .4 }), 9); const sm = this.stoneM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }); this.stones = inst(piece('shaSlab'), sm, low ? 12 : 26); this.stones.castShadow = !low; this.st = Array.from({ length: this.stones.count }, () => ({}));
    this.sk = Array.from({ length: 9 }, (_, i) => ({ i })); this.o = new THREE.Object3D();
    // the giant he once was
    this.rig = new Rig('sha', heroMaterial({ rim: '#7fe6ff', rimS: 1.7 })); this.rig.noInk = true; this.rig.root.scale.setScalar(3.75); this.rig.mesh.castShadow = false; G.add(this.rig.root); keep(this.rig.mesh.material); this.gk = SHA_GIANT.map(q => q); this.gk.id = 'shaG';
    // the hush: the world goes a little dark and green, the river does not
    this.hush = add(geo('shaHush', () => new THREE.PlaneGeometry(2, 2)), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float r=dot(u,u);gl_FragColor=vec4(mix(vec3(1.),vec3(.34,.50,.52),k*(.55+.45*smoothstep(.1,1.5,r))),1.);}', depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor }), 1);
    this.tri = () => [wg, pg, this.skulls.geometry, this.stones.geometry, this.rig.mesh.geometry].map(g => g.index.count / 3); this.dummy(); if (warm) { G.position.y = -60; G.scale.setScalar(.001); F.scene.add(G); F.run(null, .2, p => { if (p >= 1 && !this.on) F.scene.remove(G); }); } // drawn for a moment far under the floor, so that the first cast does not stutter
  }
  dummy() { const o = this.o; o.position.set(0, -50, 0); o.scale.setScalar(.001); o.updateMatrix(); for (const M of [this.skulls, this.stones]) { for (let i = 0; i < M.count; i++) M.setMatrixAt(i, o.matrix); M.instanceMatrix.needsUpdate = true; } }
  start(id, x, z, d, lead) {
    const F = this.F, G = this.G; if (this.it) Object.assign(this.it, { t: 1e9, f: null, o: null }); Object.assign(this, { on: true, sim, id, x, z, d, T: -Math.max(.05, lead), lead: Math.max(.05, lead), g: null, fired: false, Tc: 0, sw: -2.6, seen: .12, range: 22, half: 3, fail: 0, wet: new Set(), hits: 0, crashed: false, dry: 0 });
    G.scale.setScalar(1); F.scene.add(G); this.U.w2.value.w = Math.random() * 40; this.dummy(); this.ground(); for (const q of this.rig.dyn) q.init = false; this.rig.cur.set(packPose(SHA_GIANT[0][1], this.rig.idle));
    const K = world.K, h = this.S.amb.value.set(K.hemi[0]); h.lerp(_c.set('#ffffff'), .55).multiplyScalar(Math.min(1.1, K.hemi[2] * .8)); const c = world.gU && world.gU.c3.value; if (c) this.stoneM.color.setRGB(Math.min(.6, c.x * .8), Math.min(.6, c.y * .8), Math.min(.6, c.z * .8));
    this.st.forEach((q, i) => { const s = i / this.st.length * 20 + Math.random() * 1.5; Object.assign(q, { s, x: (Math.random() - .5) * 5.4, y: -1, l: 0, z: 0, k: .6 + Math.random() * .55, r: [0, Math.random() * 6, 0], w: [0, 0, 0] }); });
    this.sk.forEach((q, i) => Object.assign(q, { x: ((i * 4 % 9) - 4) * .78, a: i * 2.4, k: 1.05 + (i % 3) * .2, rx: Math.random() * 6, rz: Math.random() * 6, free: 0, y: 0, z: 0, stay: i % 2 === 0 }));
    let it = null; it = this.it = F.run(G, 999, (p, o, dt) => { if (it && this.it === it && this.on && dt) this.step(dt, it); }); this.step(0, it);
  }
  /* heights and edges under the sheet: asked on a coarse grid, blended between */
  ground() { const { nx, ny, gy } = this, S = Math.sin(this.d), K = Math.cos(this.d), cx = 6, cz = 16, A = []; for (let j = 0; j <= cz; j++) for (let i = 0; i <= cx; i++) { const X = (i / cx * 2 - 1) * 5.8, Z = j / cz * 33 - 5, wx = this.x + S * Z + K * X, wz = this.z + K * Z - S * X; A.push([groundH(wx, wz), clamp(1 - edgeDist(wx, wz) / 1.2, 0, 1)]); } for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx * cx, b = j / ny * cz, q = Math.min(cx - 1, a | 0), r = Math.min(cz - 1, b | 0), f = a - q, g = b - r, o = q + r * (cx + 1), n = i + j * (nx + 1), m = c => lerp(lerp(A[o][c], A[o + 1][c], f), lerp(A[o + cx + 1][c], A[o + cx + 2][c], f), g); gy.array[n * 2] = m(0); gy.array[n * 2 + 1] = m(1); } gy.needsUpdate = true; this.P.dirL.value.set(S, K); }
  fire() { this.fired = true; this.T = Math.max(0, this.T); const F = this.F, c = this.at(1.5); F.flash(c[0], 2.5, c[1], '#7fe6d0', 46, .7, 18); F.dust(this.x, this.z, 3, 8, '#b9b09a'); }
  at(s, x = 0) { const S = Math.sin(this.d), K = Math.cos(this.d); return [this.x + S * s + K * x, this.z + K * s - S * x]; }
  end(it) { this.on = false; it.t = it.d; this.dummy(); }
  crash() {
    const F = this.F; this.crashed = true; this.Tc = this.T; F.kick(1.05); const [a, b] = this.at(this.sw + 1.5); F.flash(a, 3, b, '#bff4e4', 60, .7, 24); F.ring(a, b, 7.5, F.col('#d6efe6', .8), F.col('#5f9f95', .5), .7, { add: false }); F.dust(a, b, 4, 12, '#b9c4bb'); F.debris(a, b, 12, 7);
    for (const q of this.sk) { q.free = 1; q.vx = (Math.random() - .5) * 5; q.vy = 3 + Math.random() * 4; q.vz = 3 + Math.random() * 6; }
  }
  step(dt, it) {
    const F = this.F, U = this.U, w1 = U.w1.value, w2 = U.w2.value, near2 = Math.hypot(this.x - cam.position.x, this.z - cam.position.z);
    if (!this.fired) { this.seen -= dt; if (this.seen <= 0) this.fail += dt; this.T = Math.min(-.001, this.T + dt); } else this.T += dt; const T = this.T, u = clamp(1 + T / this.lead, 0, 1); // u: the wind-up, 0 to 1
    if (this.fail > .5 || sim !== this.sim) return this.end(it);
    // where the wave is: the rules' own projectile, then a last lurch as it breaks
    if (this.fired && !this.crashed) { if (this.g && this.g.parent) { const S = Math.sin(this.d), K = Math.cos(this.d), p = this.g.position; this.sw = (p.x - this.x) * S + (p.z - this.z) * K; const c = this.at(this.sw); if (edgeDist(c[0], c[1]) > 1.2) this.crash(); } else if (this.g || T > .2) this.crash(); } else if (this.crashed) this.sw += 13 * Math.exp(-(T - this.Tc) * 5) * dt; else this.sw = -2.6 + 2.6 * Math.pow(clamp((T + .3) / .3, 0, 1), 2.5);
    const c = this.crashed ? T - this.Tc : 0, gw = 1 + .26 * smooth(clamp(T / 1.1, 0, 1)), up = this.fired ? 1 : smooth(clamp((T + this.lead * .82) / (this.lead * .74), 0, 1)) * (1 - clamp(this.fail * 3, 0, 1)), ph = this.crashed ? 2.25 + 1.75 * (1 - Math.exp(-c * 5.2)) : T < 0 ? up : 1 + 1.2 * smooth(T / .42) + Math.sin(T * 11) * .1, h = SHA_H * up * (this.crashed ? c < .16 ? 1 : Math.max(0, 1 - (c - .16) / 1.35) ** .8 : 1 + .06 * Math.sin(T * 9)) * gw;
    w1.set(T, clamp(ph, 0, 4), h, 4.5 + .5 * (gw - 1) / .26 + clamp(c * 1.6, 0, 1.1)); const show = h > .06; this.wave.visible = this.pre.visible = show; this.wave.position.z = this.pre.position.z = this.sw;
    // seen from behind, the water parts around him; from the front it does not
    { const S = Math.sin(this.d), K = Math.cos(this.d), p = this.at(this.sw), side = (cam.position.x - p[0]) * S + (cam.position.z - p[1]) * K; this.dip = side < 0 ? 1 - smooth(clamp((this.sw - 1.2) / 4.2, 0, 1)) : 0; w2.x = this.dip * .9; w2.y = 0; w2.z = 2.5; }
    // the giant
    const r = this.rig, gt = T + .22, gv = gt > 0 && c < .75 && this.dip < .75; r.root.visible = gv; r.root.scale.setScalar(3.75 * (.5 + .5 * gw)); if (gv) { const p = clamp(gt / 1.38, 0, 1), sink = c > .12 ? smooth((c - .12) / .6) * 6.5 : 0, rise = smooth(clamp((T + .18) / .5, 0, 1)); r.root.position.set(.1, lerp(-6.8, -.9, rise) + (1.15 + (gw - 1) * 3.4) * smooth(clamp((T - .3) / .35, 0, 1)) + Math.sin(T * 6) * .12 - sink, this.sw - .55); if (dt || !this.gs) { r.sample(this.gk, this.crashed ? Math.max(p, Math.min(1, .88 + c * .4)) : Math.min(p, .86)); const f = 1 - Math.exp(-20 * dt); for (let i = 0; i < PN; i++) r.cur[i] += (r.tgt[i] - r.cur[i]) * f; r.t += dt; r.flip = 0; this.G.updateMatrixWorld(); r.apply(dt); } }
    U.gi.value.set(.1, 3.6 + (r.root.visible ? r.root.position.y + 1.15 : -9), 1.6, 2.6);
    // sheet, spray, hush
    const f1 = this.P.f1.value; this.P.f2.value.set(23.5 - 11.5 * Math.max(0, c - .3), this.crashed ? .5 * smooth(clamp((c - .15) / .35, 0, 1)) * Math.pow(clamp(1 - (c - .3) / 2.7, 0, 1), .8) : 0, 0, 0); f1.set(T < 0 ? T - .3 : T, this.sw, T < 0 ? Math.max(.02, u) * (1 - clamp(this.fail * 2.5, 0, 1)) : 1, 1 - smooth(clamp((T - 7.2) / 2.2, 0, 1))); this.S.s1.value.set(T, this.crashed ? this.Tc : 99, w1.w, F.add.px.value); this.spray.visible = T > -.36 && (!this.crashed || c < 2.6) && !this.fail;
    const hk = near2 < 34 ? (T < 0 ? smooth(clamp(u * 1.6, 0, 1)) * (1 - clamp(this.fail * 4, 0, 1)) : Math.max(0, 1 - T / .8)) : 0; this.hush.visible = hk > .01; this.hush.material.uniforms.k.value = hk;
    this.moveSkulls(dt, T, c, h); this.moveStones(dt, T, c);
    if (this.fired && !this.crashed) this.passing(dt); if (T > 9.5) this.end(it); else { this.G.position.set(this.x, 0, this.z); this.G.rotation.y = this.d; }
  }
  /* whoever the wave reaches throws up water */
  passing(dt) { const F = this.F, [a, b] = this.at(this.sw), me = sim && sim.units.find(q => q.id === this.id); if (!me) return; for (const q of sim.units) { if (q.dead || q.sleep || q.team === me.team || this.wet.has(q.id) || Math.hypot(q.x - a, q.z - b) > this.half + q.r) continue; this.wet.add(q.id); if (this.wet.size < 9) { F.burst({ x: q.x, z: q.z, y: .6, h: 1.4, r: .5, n: 12, c: ['#d9ece4', '#9fc4ba'], nor: 1, sp: 7, up: 1.1, vy: 2, l: .6, s: .5, grow: .5, a: .85, sh: 'smoke', g: 12 }); F.kick(.3); } } }
  moveSkulls(dt, T, c, h) {
    const o = this.o, M = this.skulls, up = clamp(h / 3, 0, 1); let any = false;
    for (const q of this.sk) { let k = q.k; if (!q.free) { q.a += dt * (3.6 + q.i * .16); const R = 1.05 + .25 * (q.i % 3); q.y = Math.max(.35, h * .50 + Math.cos(q.a) * R * 1.55); q.z = this.sw - .15 + Math.sin(q.a) * R * 1.35 - Math.abs(q.x) * .22; q.rx = Math.sin(q.a * .9 + q.i) * .75; q.rz = Math.sin(q.a * .7 + q.i * 2) * .6; k *= up * (1 - smooth(this.dip * 2)) * (T > -.25 ? 1 : 0); }
      else { const age = T - Math.max(0, q.z) / SHA_V, lv = .5 * Math.pow(clamp(1 - age / 4.4, 0, 1), 1.5), fl = lv * .8 + .1 * q.k; q.vy -= 17 * dt; q.y += q.vy * dt; q.x += q.vx * dt; q.z += q.vz * dt; if (q.y < fl) { const f = Math.exp(-6 * dt); q.vy = (fl - q.y) * 9 * (lv > .03 ? 1 : 0); if (lv <= .03) q.y = fl; const e = Math.exp(-(lv > .03 ? 1.6 : 9) * dt); q.vx *= e; q.vz *= e; q.w = (q.w || 0) + dt; const b = lv > .03 ? 1 : 0; q.rx += ((b ? Math.sin(T * 2.3 + q.i) * .32 : -.12) - ((q.rx + Math.PI) % TAU - Math.PI)) * (1 - f) * .8; q.rz += ((b ? Math.sin(T * 1.9 + q.i * 2) * .3 : (q.i % 2 ? .3 : -.24)) - ((q.rz + Math.PI) % TAU - Math.PI)) * (1 - f) * .8; } else { q.rx += dt * 4; q.rz += dt * 2; } k *= 1 - smooth(clamp((T - (q.stay ? 7.6 : 3.4) - q.i * .08) / .9, 0, 1)); if (k < .02) k = .001; }
      any ||= k > .01; o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx, (q.i % 2 ? Math.PI : 0) + Math.sin(q.i * 3) * .5, q.rz); o.scale.setScalar(Math.max(.001, k)); o.updateMatrix(); M.setMatrixAt(q.i, o.matrix); }
    M.visible = any; M.instanceMatrix.needsUpdate = true;
  }
  moveStones(dt, T, c) {
    const o = this.o, M = this.stones; let any = false; this.st.forEach((q, i) => {
      if (!q.l && this.fired && !this.crashed && this.sw + 2.2 > q.s && T < 2) { const R = Math.random; Object.assign(q, { l: 1, y: .05, z: q.s, vx: (R() - .5) * 5 + q.x * .7, vy: 5 + R() * 5.5, vz: 9 + R() * 8, w: [(R() - .5) * 14, (R() - .5) * 8, (R() - .5) * 14] }); }
      let k = 0; if (q.l) { q.l += dt; q.vy -= 19 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < .08) { q.y = .08; if (q.vy < -3) { q.vy *= -.28; q.vx *= .55; q.vz *= .5; q.w = q.w.map(v => v * .4); } else { q.vy = 0; q.vx *= .8; q.vz *= .8; q.w = [0, 0, 0]; const f = 1 - Math.exp(-14 * dt); q.r[0] += (Math.round(q.r[0] / Math.PI) * Math.PI - q.r[0]) * f; q.r[2] += (Math.round(q.r[2] / Math.PI) * Math.PI + .12 * Math.sin(i) - q.r[2]) * f; } } for (let a = 0; a < 3; a++) q.r[a] += q.w[a] * dt; k = q.k * Math.min(1, q.l * 0 + (q.l - 1) * 12) * (1 - smooth(clamp((T - 6.6 - i * .05) / .8, 0, 1))); any = true; }
      o.position.set(q.x, q.y, q.z); o.rotation.set(...q.r); o.scale.setScalar(Math.max(.001, k)); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }); M.visible = any; M.instanceMatrix.needsUpdate = true;
  }
}
