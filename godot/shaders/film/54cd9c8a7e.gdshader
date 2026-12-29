shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../fighter.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 uRip_g;
uniform vec4 uHot_g;
uniform vec3 uVel_g;
uniform vec3 uThr_g;
uniform float uMark_g;
uniform sampler2D map_ : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D rough_ : filter_linear_mipmap, repeat_disable;
varying vec3 eye_;
varying vec4 vMre_g;
varying vec3 vBind_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float hh3(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh3(i),hh3(i+vec3(1,0,0)),f.x),mix(hh3(i+vec3(0,1,0)),hh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh3(i+vec3(0,0,1)),hh3(i+vec3(1,0,1)),f.x),mix(hh3(i+vec3(0,1,1)),hh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float hh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float holes(){return hh(floor(vBind_g*25.0));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 mre = CUSTOM0; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
vec3 pq=position-vec3(0.0,1.0,0.10);float pd=length(pq*vec3(1.0,1.0,0.7)),pe=smoothstep(0.98,0.18,pd),ph=pd*uRip_g.z-uRip_g.y;{vec3 t=normalize(pq+vec3(1.0e-4));objectNormal=normalize(objectNormal-(t-objectNormal*dot(t,objectNormal))*cos(ph)*uRip_g.x*uRip_g.z*pe);}
	
	
	
	
	
	vec3 transformed=position;
transformed+=normal*(sin(ph)*uRip_g.x*pe);{vec2 q=vec2(position.x,position.z-0.04);float l=length(q),y=(position.y-0.98)/0.31;transformed.xz+=q/max(l,0.001)*uRip_g.w*exp(-y*y)*smoothstep(0.02,0.2,l)*smoothstep(0.56,0.38,abs(position.x));}
vMre_g=vec4(mre.xy,4.0*mre.z,mre.w);vBind_g=position;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb*COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	diffuseColor*=texture(map_,vMapUv);
	diffuseColor*=vColor;
      if(state.y>0.0&&holes()<state.y){discard;}vec3 orm=texture(rough_,vMapUv).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,uThr_g,0.57*vMre_g.w*orm.b);
      float gr=0.5;diffuseColor.rgb*=0.86+0.28*gr;diffuseColor.rgb=mix(diffuseColor.rgb,tint,state.z);
	
	
	
	float roughnessFactor=clamp(0.64*vMre_g.y+0.36*orm.g+(gr-0.5)*0.1,0.08,1.0);
	float metalnessFactor=clamp(0.65*vMre_g.x+0.35*orm.b,0.0,1.0);
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
	
	
	
totalEmissiveRadiance+=diffuseColor.rgb*vMre_g.z;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	vec3 rS=(viewMatrix*vec4(fsun_,0.0)).xyz;float rV=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),rm=pow(1.0-rV,3.2);float rL=smoothstep(-0.35,0.75,dot(normal,rS));outgoingLight+=(rim*0.5+sun_col*0.5)*(diffuseColor.rgb*0.7+0.18)*rm*rim_k*(0.35+1.5*rL)*(0.35+0.65*liF_);outgoingLight+=diffuseColor.rgb*(0.07+0.13*rV);
      {float hk=state.x*(0.28+0.72*rm);outgoingLight=outgoingLight*(1.0+hk*0.55)+vec3(1.0,0.40,0.10)*hk*0.62;}
      if(state.y>0.0)outgoingLight+=tint*smoothstep(0.1,0.0,holes()-state.y)*2.0;
      if(uHot_g.x>0.0){float fn=dot(normal,(viewMatrix*vec4(uVel_g,0.0)).xyz),hf=pow(1.0-clamp(abs(dot(normal,normalize(vViewPosition))),0.0,1.0),1.5),hn=nn3(vBind_g*vec3(9.0,5.0,9.0)+vec3(0.0,-uHot_g.y*7.0,0.0))*0.65+nn3(vBind_g*vec3(24.0,13.0,24.0)+vec3(0.0,-uHot_g.y*15.0,0.0))*0.35;
          float he=uHot_g.x*(smoothstep(-0.2,0.95,fn)*(0.05+hf*1.55)+hf*0.40)*smoothstep(0.15,0.75,hn+hf*0.25);outgoingLight=mix(outgoingLight,outgoingLight*vec3(0.62,0.36,0.26),clamp(he*1.1,0.0,1.0))+mix(vec3(1.5,0.16,0.015),vec3(2.6,1.35,0.42),smoothstep(0.35,1.05,he))*he*1.35;}

      
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
