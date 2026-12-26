shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform float uNow_g;
varying vec3 eye_;
varying vec2 vK_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 fl(inout vec4 q,float s,float side,float o,float dr){float L=q.x>1.5?0.4:0.3;vec3 r=vec3(sin(q.y),0.0,cos(q.y)),t=vec3(r.z,0.0,-r.x);float u=q.x>1.5?s*(0.25+0.75*o):0.0;vec2 p=q.x>1.5?vec2(0.62*sin(s*1.5)*o+0.1*s,(0.35*s+0.5*s*s*s)*o+s*(1.0-o)):vec2(sin(s*2.35)*0.95*o+0.12*s*(1.0-o),s*(1.0-o)+(0.75*s-1.15*s*s*s)*o);p.y-=dr*s*1.1;vec3 c=r*p.x*L+vec3(0.0,p.y*L,0.0);return c+t*side*(q.x>1.5?1.0:sin(pow(max(s,0.001),0.75)*3.05)+0.12);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 q = CUSTOM1; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	float ag=uNow_g-iA.w,op=smoothstep(0.12,0.75,ag),dr=smoothstep(iB.w-0.9,iB.w,ag),gw=smoothstep(0.0,0.35,ag)*(1.0-smoothstep(iB.w-0.25,iB.w+0.1,ag))*iB.x;vec3 P0,objectNormal;float hS=0.5*(1.0-0.45*dr);vec3 ln=vec3(sin(iB.y),0.0,cos(iB.y))*(iB.z+dr*0.25+0.02*sin(TIME*2.2+iA.x*2.0+iA.z));
      if(q.x<0.5){P0=vec3(q.w,q.z*hS,0.0)+ln*q.z*q.z;objectNormal=vec3(0.0,0.3,1.0);}else{vec3 a=fl(q,q.z,q.w,op,dr),b=fl(q,q.z+0.04,q.w,op,dr),c=fl(q,q.z,q.w+0.02,op,dr);P0=a+vec3(0.0,hS,0.0)+ln;objectNormal=normalize(cross(c-a,b-a)+1.0e-6);if(objectNormal.y<0.0)objectNormal=-objectNormal;}vK_g=vec2(q.x,q.z);
	
	
	
	
	
	vec3 transformed=P0*gw+vec3(iA.x,iA.y,iA.z);
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.04282,0.02249,0.11597);
	
	
	
	diffuseColor.rgb=vK_g.x<0.5?vec3(0.16,0.2,0.13):vK_g.x<1.5?mix(vec3(0.45,0.3,0.62),vec3(0.93,0.9,0.95),smoothstep(0.0,0.45,vK_g.y)):vec3(0.85,0.78,0.95);
	
	
	
	float roughnessFactor=0.7000;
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
