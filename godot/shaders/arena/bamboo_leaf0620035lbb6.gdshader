shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, specular_disabled;
// made by godot/tools/gl2gd.js from the bamboo arena (leaf0.620.035lbb): do not edit here
#include "../common.gdshaderinc"
uniform vec3 skD_g;
uniform vec3 skC_g;
uniform float ambK_g;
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
vec3 ambCube(vec3 n) { return vec3(0.0); }
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
{float ph=0.0;
ph=instanceMatrix[3].x*0.7+instanceMatrix[3].z*0.5;
float a=TIME*wind.z,h=max(0.0,position.y);transformed+=vec3(sin(a*1.1+ph+h*0.3),sin(a*2.7+ph+position.x*2.0+position.z*1.7)*0.4,cos(a*0.9+ph))*0.035*(0.3+h*0.35);transformed+=normal*sin(a*3.6+position.x*5.0+position.y*4.0)*0.0158;}
	
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=COLOR;vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}float metalnessFactor=0.0,roughnessFactor=1.0;	
	
	diffuseColor*=texture(map_,vMapUv);
float lAO=vColor.a;diffuseColor.rgb*=vColor.rgb;
	
	if(diffuseColor.a<0.420){discard;}
{float ov=smoothstep(5.6,8.0,eye_.y)*vec4(open_at.x,0.0,open_at.y,open_at.w).w;if(ov>0.0){vec3 w=((-vViewPosition)*mat3(viewMatrix)+eye_),q=w-eye_;if(q.y<-0.1){vec2 g=eye_.xz+q.xz*eye_.y/-q.y-vec4(open_at.x,0.0,open_at.y,open_at.w).xz;float k=smoothstep(1.2,0.8,length(g/vec2(15.0,11.0)))*smoothstep(1.9,3.4,w.y)*ov;if(k>fract(52.9829189*fract(dot(FRAGCOORD.xy,vec2(0.06711056,0.00583715))))){discard;}}}}
	
	
	float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	
	
	vec3 specC_=vec3(0.0);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 geometryNormal=normal,geometryViewDir=normalize(vViewPosition);vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));irradiance+=ambCube(inverseTransformDirection(geometryNormal,viewMatrix))*ambK_g;
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
{vec3 L=(viewMatrix*vec4(skD_g,0.0)).xyz,V=normalize(vViewPosition);float th=clamp(dot(-V,L)*0.5+0.5,0.0,1.0),thr=th*th*th*0.8+0.2;ex_+=diffuseColor.rgb*sqrt(diffuseColor.rgb+0.02)*skC_g*thr*liF_*lAO*0.62;id_*=0.35+0.65*lAO;dd_*=0.45+0.55*lAO;ex_*=0.45+0.55*lAO;}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
