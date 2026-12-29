shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the market arena (mktfolk): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying float vG_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 mt = CUSTOM0; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	vColor=color;vColor.rgb*=vColor.rgb;
vG_g=mt.w*8.0;
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;{float q=instanceMatrix[3].x*2.7+instanceMatrix[3].z*4.3,ch=smoothstep(0.1,0.8,sin(TIME*0.55+instanceMatrix[3].x*0.09+instanceMatrix[3].z*0.05)),y=position.y;float wv=mt.y*2.0;transformed.y+=abs(sin(TIME*(3.6+fract(q)*1.6)+q))*0.09*ch;transformed.x+=sin(TIME*(0.9+fract(q*1.7)*0.8)+q)*0.03*y;transformed.z+=sin(TIME*(1.1+fract(q*2.3)*0.7)+q*1.3)*0.016*y;transformed.x+=wv*sin(TIME*(5.0+fract(q)*3.0)+q)*(0.05+0.1*ch)*max(0.0,y-1.2);}
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=COLOR;vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}	
	
	
	diffuseColor*=vColor;
	
	
	
	float roughnessFactor=0.8500;
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	
	
	
	totalEmissiveRadiance+=vColor.rgb*(vG_g+0.045);
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
