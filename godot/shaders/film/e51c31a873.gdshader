shader_type spatial;
render_mode ambient_light_disabled, cull_back, depth_draw_opaque;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float uA_g;
uniform float uB_g;
uniform float uF_g;
uniform float uJ_g;
uniform float uR_g;
uniform float uEdge_g;
uniform float uRing_g;
uniform float uGone_g;
uniform float uHot_g;
varying vec3 eye_;
varying vec3 vL_g;
varying vec3 vG_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }

void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 aA = CUSTOM1.xyz; vec3 aJ = CUSTOM2.xyz; vec4 aB = CUSTOM3; float aE = CUSTOM1.w; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	float gR=length(position.xz),gV=uB_g*(1.0-smoothstep(uF_g-0.9,uF_g,gR));vec2 gS=aA.yz*uA_g+aJ.yz*uJ_g+aB.yz*gV;float gH=aA.x*uA_g+aJ.x*uJ_g+aB.x*gV;vec3 objectNormal=normalize(vec3(-gS.x,1.0,-gS.y));
	
	
	
	
	
	vec3 transformed=vec3(position.x,0.035+gH,position.z);vL_g=transformed;vG_g=vec3(gH,aB.w*gV,aE);
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	vec3 gP=((-vViewPosition)*mat3(viewMatrix)+eye_);vec4 tA=texture(surf_a,vec3(gP.xz*0.4,1.0)),tK=texture(surf_a,vec3(gP.xz*0.37+0.3,18.0)),tN=texture(surf_n,vec3(gP.xz*0.4,1.0)),kN=texture(surf_n,vec3(gP.xz*0.37+0.3,18.0));
      float gn=texture(noise_t,gP.xz*0.05).r,g2=texture(noise_t,gP.xz*0.19+0.4).r,r0=length(vL_g.xz),rr=r0+(gn-0.5)*2.2+(g2-0.5)*0.8,fr=1.0-smoothstep(uR_g-1.3,uR_g,rr),soil=smoothstep(0.05,0.24,vG_g.x+(g2-0.5)*0.12);
      float lum=dot(mix(tA.rgb*tA.rgb,tK.rgb*tK.rgb,0.3*(1.0-soil)),vec3(0.333))*2.0,crk=1.0-smoothstep(0.1,0.36,tK.a);
      diffuseColor.rgb=lum*mix(mix(vec3(0.40,0.385,0.395),vec3(0.19,0.18,0.195),smoothstep(0.3,0.65,gn)),vec3(0.13,0.1,0.088),soil);diffuseColor.rgb*=1.0-0.5*crk*(1.0-soil)*smoothstep(0.35,0.6,g2);diffuseColor.rgb*=1.0-0.86*vG_g.y;
      diffuseColor.a=clamp(max(fr*(0.86-0.12*g2),fr*soil),0.0,1.0)*(1.0-smoothstep(7.4,8.9,r0+(g2-0.5)*1.5-soil*0.5));diffuseColor.a*=smoothstep(uGone_g-0.25,uGone_g+0.1,g2*0.7+gn*0.3+0.12+0.25*max(soil,vG_g.y))*vG_g.z;
	
	
	
	
	float roughnessFactor=1.0000;
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	
{vec2 g=(tN.xy*2.0-1.0)*(0.5+0.6*soil)+(kN.xy*2.0-1.0)*0.55*(1.0-soil);normal=normalize(normal+(viewMatrix*vec4(g.x,0.0,g.y,0.0)).xyz);}
	
	
	
      {vec3 vio=vec3(0.42,0.12,1.0);totalEmissiveRadiance+=vio*(crk*(1.0-soil)*uHot_g*1.5*exp(-r0*r0*0.06)*smoothstep(0.35,0.6,g2)+exp(-pow((rr-uR_g)*2.4,2.0))*uEdge_g*(0.4+1.6*g2)+(exp(-pow((r0-5.0)*15.0,2.0))*1.5+exp(-pow((r0-5.0)*2.6,2.0))*0.12)*uRing_g*(0.4+1.1*g2)*(1.0-0.8*soil));}
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);ALPHA=diffuseColor.a;
}
