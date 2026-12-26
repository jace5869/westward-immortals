shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
global uniform vec4 cover;
global uniform vec3 cover_col;
global uniform vec4 grime;
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)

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
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 mt = CUSTOM0; mat4 instanceMatrix = film_i * MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX * film_m; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vQ_g=uv;vM_g=vec4(floor(mt.x*255.0+0.5),mt.y*2.0,mt.z,mt.w*8.0);
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=COLOR;vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
vec3 kP=vHz;
float mv=texture(noise_t,vec2(kP.x+kP.z*0.6,kP.z-kP.x*0.6+kP.y*0.8)*0.045).r;bool kn=vViewPosition.z<26.0;vec4 tA,tN=vec4(0.5,0.5,0.85,0.62);
      vec2 kx=dFdx(vQ_g),ky=dFdy(vQ_g);tA=textureGrad(surf_a,vec3(vQ_g,vM_g.x),kx,ky);if(kn||vM_g.z>0.3)tN=textureGrad(surf_n,vec3(vQ_g,vM_g.x),kx,ky);
      
	diffuseColor.rgb*=vColor.rgb*vColor.rgb*tA.rgb*tA.rgb*2.0;diffuseColor.rgb*=0.78+0.44*mv;
      float gr=smoothstep(1.6,0.0,kP.y+(mv-0.5)*1.6)*grime.w*step(vM_g.w,0.05);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*grime.rgb*2.2,gr*(1.0-0.5*tA.a));
      float cv=0.0;if(cover.y>0.0&&vM_g.w<0.05){vec3 kN=inverseTransformDirection(normalize(vNormal)*(FRONT_FACING?1.0:-1.0),viewMatrix);cv=smoothstep(0.5,0.5+cover.z,kN.y+(tA.a-0.5)*0.35+(mv-0.5)*0.9)*cover.y*(1.0-vM_g.z*0.6);if(cv>0.01){vec4 cA=texture(surf_a,vec3(kP.xz*0.55,cover.x));cv=smoothstep(0.1,0.6,cv+(cA.a-0.5)*0.5*cv);diffuseColor.rgb=mix(diffuseColor.rgb,cover_col*cA.rgb*cA.rgb*2.0,cv);tN=mix(tN,vec4(0.5,0.5,0.92,0.62),cv);}}
	
	
	
	float roughnessFactor=clamp(tN.b*vM_g.y,0.06,1.0);
	float metalnessFactor=vM_g.z*(1.0-cv);
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	if(kn)normal=bumpQ(-vViewPosition,normal,vQ_g,tN.xy*2.0-1.0);
	
	
	
totalEmissiveRadiance+=vColor.rgb*vColor.rgb*(0.55+0.45*tA.rgb*2.0)*vM_g.w;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
{float ao=mix(0.4,1.0,smoothstep(0.12,0.66,tN.a))*vColor.a;id_*=ao;is_*=ao*ao;dd_*=mix(0.8,1.0,ao);ex_*=mix(0.8,1.0,ao);}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
