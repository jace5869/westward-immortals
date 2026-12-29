shader_type spatial;
render_mode ambient_light_disabled, cull_back, depth_draw_opaque;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 o_g;
uniform float t_g;
uniform float len_g;
uniform float fade_g;
uniform sampler2D dFr_g : filter_linear_mipmap, repeat_enable;
varying vec3 eye_;
varying vec2 vSt_g;
varying float vGh_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 W(float s,float q,float y){return vec3(o_g.x+o_g.z*s+o_g.w*q,y,o_g.y+o_g.w*s-o_g.z*q);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 gh = CUSTOM1.xy; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vGh_g=gh.y;vSt_g=vec2((0.5-position.z)*(len_g+7.0)-2.5,-position.x*11.0);transformed=W(vSt_g.x,vSt_g.y,0.055+gh.x);
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	
float fa=texture(dFr_g,vSt_g*0.19).r,fb=texture(dFr_g,vSt_g.yx*0.47+0.3).r,fn=fbm(vSt_g*1.3),fT=t_g-(vSt_g.x-1.0)/24.0;float fW=(1.0-exp(-max(fT,0.0)*4.6))*(3.1+1.6*fbm(vSt_g*0.55+4.0))*smoothstep(-2.4,1.5,vSt_g.x)*smoothstep(len_g+4.0,len_g-1.0,vSt_g.x);float melt=smoothstep(2.5,4.7,fT+fn*0.7);float fE=smoothstep(0.0,0.6,fW-abs(vSt_g.y)+(fa+fb-0.7)*0.9)*step(0.0,fT)*fade_g*smoothstep(0.3,0.9,vGh_g);float fI=max(fa,fb*0.75);float fA=fE*mix(0.42+0.5*fI,smoothstep(0.35,0.8,fI)*0.8,min(1.0,melt*2.0))*(1.0-smoothstep(0.5,1.0,melt));diffuseColor=vec4(mix(vec3(0.10,0.25,0.33),vec3(0.80,0.93,1.0),clamp(fI*1.15+0.18*fn-0.05,0.0,1.0)),fA);if(fA<0.004){discard;}
	
	
	
	float roughnessFactor=0.2200;
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	
	
	
	
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	{vec2 c=floor(vSt_g*26.0);float h=h2(c);vec3 sV=normalize(vViewPosition);outgoingLight+=vec3(0.7,0.95,1.0)*step(0.982,h)*pow(max(0.0,sin(h*900.0+t_g*4.0+sV.x*30.0)),10.0)*fE*3.0;outgoingLight+=vec3(0.15,0.6,0.8)*exp(-max(fT,0.0)*5.0)*fE*0.5;}

	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);ALPHA=diffuseColor.a;
}
