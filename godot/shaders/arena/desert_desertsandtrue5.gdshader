shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the desert arena (desertsandtrue): do not edit here
#include "../common.gdshaderinc"
uniform vec3 d0_g;
uniform vec3 d1_g;
varying vec3 eye_;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=COLOR;vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
vec3 sN=vec3(0.0);mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}	
	
	vec3 kP=((-vViewPosition)*mat3(viewMatrix)+eye_);vec3 kN=inverseTransformDirection(normalize(vNormal),viewMatrix);float far_=length(vViewPosition);vec4 tA=texture(surf_a,vec3(kP.xz*0.34,5.0)),tN=texture(surf_n,vec3(kP.xz*0.34,5.0));float w1=texture(noise_t,kP.xz*0.0061).r,w2=texture(noise_t,kP.xz*0.031).r;
      vec2 wd=vec2(1.0,0.18);float ph=dot(kP.xz,wd)*2.6+(w2-0.5)*16.0+(w1-0.5)*30.0;float rk=smoothstep(130.0,30.0,far_)*vColor.g;float cs=cos(ph)*(0.6+0.4*sin(ph))*rk;float s2=dot(kP.xz,wd)*0.62+(w1-0.5)*22.0;cs+=cos(s2)*0.5*vColor.g*smoothstep(420.0,120.0,far_);
      sN=normalize(kN+vec3(wd.x,0.0,wd.y)*cs*0.16+vec3(tN.x*2.0-1.0,0.0,tN.y*2.0-1.0)*smoothstep(46.0,8.0,far_)*0.8);diffuseColor.rgb*=mix(d0_g,d1_g,smoothstep(0.35,0.7,w1*0.6+w2*0.4))*mix(0.5,tA.r*tA.r*2.0,smoothstep(70.0,14.0,far_))*(0.86+0.28*w2);
	
	
	
	
	float roughnessFactor=0.95;
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	normal=normalize((viewMatrix*vec4(sN,0.0)).xyz);
	
	
	
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_*vColor.r);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
id_*=vColor.a;is_*=vColor.a;
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
