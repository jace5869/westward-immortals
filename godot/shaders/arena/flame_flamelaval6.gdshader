shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the flame arena (flameLaval): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying float vD_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 hot(float h){h=clamp(h,0.0,1.0);return mix(mix(vec3(0.10,0.006,0.002),vec3(1.5,0.20,0.012),smoothstep(0.0,0.5,h)),vec3(3.3,1.25,0.20),smoothstep(0.45,1.0,h));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float dep = CUSTOM1.x; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vD_g=dep;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	vec3 gW=((-vViewPosition)*mat3(viewMatrix)+eye_);vec2 P=gW.xz,fl=vec2(0.05*sin(P.y*0.06),0.13)*TIME;float w1=texture(noise_t,(P-fl*0.7)*0.017).r,w2=texture(noise_t,(P-fl)*0.061+w1*0.25).r,w3=texture(noise_t,(P-fl*1.8)*0.21+w2*0.2).r;
      vec2 q=(P-fl+(vec2(w2,w1)-0.5)*3.2)/13.0;vec4 pl=texture(surf_a,vec3(q,18.0)),pn=texture(surf_n,vec3(q,18.0)),p2=texture(surf_a,vec3(q*3.1+0.3,4.0));
      float melt=smoothstep(0.40,0.74,w1*0.62+w2*0.46-0.06+smoothstep(1.3,0.0,vD_g)*0.13),th=mix(0.13,0.95,melt*melt);float crust=smoothstep(th-0.05,th+0.06,pl.a+(p2.a-0.5)*0.34+(w3-0.5)*0.22);diffuseColor.rgb=mix(vec3(0.02),vec3(0.030,0.028,0.034)*(0.4+1.1*p2.a),crust);
	
	
	
	
	float roughnessFactor=mix(0.95,0.62+0.3*p2.b,crust);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	{vec2 e=(pn.xy*2.0-1.0)*crust*1.4+(texture(surf_n,vec3(q*3.1+0.3,4.0)).xy*2.0-1.0)*crust*0.7;normal=normalize(normal+(viewMatrix*vec4(e.x,0.0,e.y,0.0)).xyz);}
	
	
	
{float h=(1.0-crust)*(0.46+0.46*melt+(w3-0.5)*0.8);totalEmissiveRadiance+=hot(h)*(1.0-crust)+hot(0.24+0.2*w2)*crust*0.035*(1.0-p2.a);}
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
id_*=0.28;is_*=0.7;
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
