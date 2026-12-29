shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the webs arena (kittlwbR): do not edit here
#include "../common.gdshaderinc"
global uniform vec4 cover;
global uniform vec3 cover_col;
global uniform vec4 grime;

varying vec3 eye_;
varying vec2 vQ_g;
varying flat vec4 vM_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 bumpQ(vec3 e,vec3 N,vec2 uv,vec2 k){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),s=d==0.0?0.0:inversesqrt(d);return normalize((T*k.x+B*k.y)*s+N*sqrt(max(0.05,1.0-dot(k,k))));}
const vec3 wbS=vec3(0.4497,0.7995,-0.3967),wbF=vec3(11.0,0.0,1.0),wbLake=vec3(0.36,4.3,4.1),wbWarm=vec3(6.6,3.7,1.5),wbDay=vec3(2.6,3.1,3.4);
float wbIn(vec3 P){vec3 q=P-wbF;q-=wbS*dot(q,wbS);return smoothstep(6.6,5.2,length(q));}
vec3 wbGlow(vec3 P,vec3 N,float s){
  float zz=clamp((P.x-18.0)*0.8,3.0,20.0);vec3 a=vec3(clamp(P.x,24.0,57.0),-0.6,clamp(P.z,-zz,zz))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*(0.13+0.87*max(0.0,-a.y))*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0042);
  a=vec3(33.0,13.0,0.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);c+=wbWarm*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0125);
  a=vec3(11.5,0.6,1.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);return c+wbDay*max(0.0,dot(N,a)*(1.0-s)+s)*(0.25+0.75*max(0.0,0.25-a.y))/(1.0+q*0.012);}
vec3 wbShine(vec3 P,vec3 R,float g){ 
  float n=mix(5.0,90.0,g*g);vec3 a=vec3(clamp(P.x+R.x*9.0,24.0,57.0),1.0,clamp(P.z+R.z*9.0,-14.0,14.0))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*0.12*pow(max(dot(R,a),0.0),n*0.5)/(1.0+q*0.004);a=vec3(33.0,13.0,0.0)-P;q=dot(a,a);a*=inversesqrt(q);c+=wbWarm*0.55*pow(max(dot(R,a),0.0),n)/(1.0+q*0.0012);
  a=normalize(wbF+wbS*9.0-P);return c+wbDay*0.5*pow(max(dot(R,a),0.0),n*0.8);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 mt = CUSTOM0; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vQ_g=uv;vM_g=vec4(floor(mt.x*255.0+0.5),mt.y*2.0,mt.z,mt.w*8.0);
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=COLOR;vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}	
	
	
vec3 kP=vHz;
float mv=texture(noise_t,vec2(kP.x+kP.z*0.6,kP.z-kP.x*0.6+kP.y*0.8)*0.045).r;bool kn=vViewPosition.z<26.0;vec4 tA,tN=vec4(0.5,0.5,0.85,0.62);
      vec3 kN=inverseTransformDirection(normalize(vNormal)*(FRONT_FACING?1.0:-1.0),viewMatrix);vec3 tw=kN*kN;tw*=tw;tw=max(tw-0.05,0.0);tw/=tw.x+tw.y+tw.z;float tk=vQ_g.x;vec3 tp=kP*tk,tx=dFdx(tp),ty=dFdy(tp);tA=vec4(0.0);vec3 kG=vec3(0.0);if(kn)tN=vec4(0.0);
      if(tw.x>0.0){tA+=textureGrad(surf_a,vec3(tp.zy,vM_g.x),tx.zy,ty.zy)*tw.x;if(kn){vec4 n=textureGrad(surf_n,vec3(tp.zy,vM_g.x),tx.zy,ty.zy);tN+=n*tw.x;kG+=vec3(0.0,n.y*2.0-1.0,n.x*2.0-1.0)*tw.x;}}
      if(tw.y>0.0){tA+=textureGrad(surf_a,vec3(tp.xz,vM_g.x),tx.xz,ty.xz)*tw.y;if(kn){vec4 n=textureGrad(surf_n,vec3(tp.xz,vM_g.x),tx.xz,ty.xz);tN+=n*tw.y;kG+=vec3(n.x*2.0-1.0,0.0,n.y*2.0-1.0)*tw.y;}}
      if(tw.z>0.0){tA+=textureGrad(surf_a,vec3(tp.xy,vM_g.x),tx.xy,ty.xy)*tw.z;if(kn){vec4 n=textureGrad(surf_n,vec3(tp.xy,vM_g.x),tx.xy,ty.xy);tN+=n*tw.z;kG+=vec3(n.x*2.0-1.0,n.y*2.0-1.0,0.0)*tw.z;}}
      
	diffuseColor.rgb*=vColor.rgb*vColor.rgb*tA.rgb*tA.rgb*2.0;diffuseColor.rgb*=0.78+0.44*mv;
      vec2 wh=abs(kN.xz)/(abs(kN.x)+abs(kN.z)+0.01);float up=1.0-abs(kN.y),sq=wh.x>0.5?kP.z:kP.x+7.0,s1=texture(noise_t,vec2(sq*0.27,kP.y*0.02)).r,s2=texture(noise_t,vec2(sq*0.95,kP.y*0.06)).r,bd=texture(noise_t,vec2(kP.y*0.37+s1*0.4,0.3)).r,run=smoothstep(0.56,0.70,s2)*up;
      diffuseColor.rgb*=mix(vec3(1.0),mix(vec3(0.74,0.69,0.63),vec3(1.13,1.10,1.05),smoothstep(0.3,0.66,s1)),up*0.8)*(0.82+0.32*bd)*(1.0-0.34*run);tN.b*=mix(1.1,0.84,run);
      float gr=smoothstep(1.6,0.0,kP.y+(mv-0.5)*1.6)*grime.w*step(vM_g.w,0.05);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*grime.rgb*2.2,gr*(1.0-0.5*tA.a));
      float cv=0.0;if(cover.y>0.0&&vM_g.w<0.05){cv=smoothstep(0.5,0.5+cover.z,kN.y+(tA.a-0.5)*0.35+(mv-0.5)*0.9)*cover.y*(1.0-vM_g.z*0.6);if(cv>0.01){vec4 cA=texture(surf_a,vec3(kP.xz*0.55,cover.x));cv=smoothstep(0.1,0.6,cv+(cA.a-0.5)*0.5*cv);diffuseColor.rgb=mix(diffuseColor.rgb,cover_col*cA.rgb*cA.rgb*2.0,cv);tN=mix(tN,vec4(0.5,0.5,0.92,0.62),cv);}}
	
	
	
	float roughnessFactor=clamp(tN.b*vM_g.y,0.06,1.0);
	float metalnessFactor=vM_g.z*(1.0-cv);
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	if(kn)normal=normalize(normal+(viewMatrix*vec4(kG,0.0)).xyz*1.15);
	
	
	
totalEmissiveRadiance+=vColor.rgb*vColor.rgb*(0.55+0.45*tA.rgb*2.0)*vM_g.w;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float wbB=wbIn(liP_),liF_=wbB<=0.0?0.0:farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_*wbB);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
{float ao=mix(0.4,1.0,smoothstep(0.12,0.66,tN.a))*vColor.a;id_*=ao;is_*=ao*ao;dd_*=mix(0.8,1.0,ao);ex_*=mix(0.8,1.0,ao);}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
