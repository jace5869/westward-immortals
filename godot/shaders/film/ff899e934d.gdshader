shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform sampler2D map_ : source_color, filter_linear_mipmap, repeat_disable;
varying vec3 eye_;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 cP(inout vec3 c0,inout vec3 c1,inout vec3 c2,inout vec4 cp,float v){vec3 b=c0+c1*cp.x*0.5,c=b+c2*cp.x*0.5;float q=1.0-v;return c0*q*q+b*2.0*q*v+c*v*v;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 c0 = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0).xyz; vec3 c1 = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0).xyz; vec3 c2 = texelFetch(inst_t, ivec2(2, INSTANCE_ID), 0).xyz; vec4 cp = texelFetch(inst_t, ivec2(3, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
float pap=step(9.5,cp.z);vMapUv=vec2(mix(mix(0.03,0.47,uv.x),mix(0.54,0.97,uv.x),pap),1.0-uv.y);
	
	
	
	vec3 cT=normalize(cP(c0,c1,c2,cp,uv.y+0.03)-cP(c0,c1,c2,cp,uv.y-0.03)+vec3(0.0,-1.0e-3,0.0));float cw=cp.w+uv.y*(1.0-pap)*1.1*sin(cp.z*3.0+TIME*1.3);vec3 cS=normalize(cross(cT,vec3(sin(cw),0.13,cos(cw))));float cq=uv.y*7.0-TIME*6.0+cp.z*5.0;vec3 objectNormal=normalize(cross(cS,cT)-cT*cos(cq)*0.55*uv.y*(1.0-pap)+cS*sin(uv.x*9.0+cp.z+uv.y*3.0)*0.35*(1.0-pap));
	
	
	
	
	
	vec3 transformed=cP(c0,c1,c2,cp,uv.y)+cS*(uv.x-0.5)*cp.y+cross(cS,cT)*sin(cq)*cp.x*0.055*uv.y*(1.0-pap*0.7);
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	diffuseColor*=texture(map_,vMapUv);
	
	
	if(diffuseColor.a<0.400){discard;}
	
	float roughnessFactor=0.8500;
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
	
	
	
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
