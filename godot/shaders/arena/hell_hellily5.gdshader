shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the hell arena (hellily): do not edit here
#include "../common.gdshaderinc"
global uniform vec4 push0;
uniform sampler2D inst_t : filter_nearest, repeat_disable;

varying vec3 eye_;
varying float vLh_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec2 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0).xy; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	float cR=cos(iA.w),sR=sin(iA.w);vec3 objectNormal=vec3(normal.x*cR+normal.z*sR,normal.y,-normal.x*sR+normal.z*cR);
	
	
	
	
	
	vec3 transformed=vec3(position.x*cR+position.z*sR,position.y,-position.x*sR+position.z*cR)*iB.x+iA.xyz;{float h=max(0.0,position.y);vLh_g=h;transformed.xz+=vec2(sin(TIME*0.9+iA.x*0.6+iA.z*0.4),cos(TIME*0.7+iA.z*0.7))*h*h*0.09;transformed.xz+=(vec2(iB.y,fract(iB.y*7.3))-0.5)*h*h*0.35;for(int i=0;i<1;i++){vec2 d=iA.xz-push0.xz;float l=length(d);float f=push0.w*smoothstep(1.3,0.2,l)*h;transformed.xz+=d/max(l,0.05)*f*0.7;transformed.y-=f*0.45;}}
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	diffuseColor.rgb*=vColor.rgb;
	
	
	
	float roughnessFactor=0.7500;
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
	
	
	
totalEmissiveRadiance+=diffuseColor.rgb*0.32*smoothstep(0.3,0.7,vLh_g);
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
