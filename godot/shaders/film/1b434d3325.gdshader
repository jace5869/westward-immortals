shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../fighter.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float dT_g;
uniform float uCut_g;
uniform float uWet_g;
uniform float uLift_g;
uniform sampler2D dScl_g : filter_linear_mipmap, repeat_enable;
uniform float uMood_g;
uniform float uMark_g;
uniform sampler2D uFace_g : filter_linear_mipmap, repeat_disable;
varying vec3 eye_;
varying float vSp_g;
varying vec3 vDg_g;
varying vec2 vSu_g;
varying vec3 vMre_g;
varying vec3 vBind_g;
varying vec3 vF_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float hh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec3 color = COLOR.rgb * COLOR.rgb; vec3 dg = vec3(CUSTOM3.x, CUSTOM3.y, CUSTOM3.z); vec3 mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); vec3 fuv = vec3(CUSTOM3.w, UV2.x, UV2.y); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vSp_g=-position.z;vDg_g=dg;vSu_g=uv;{float h=dg.x;if(h>0.0){float f=dT_g*7.0-h*2.3+dg.z*40.0;transformed+=vec3(sin(f)*0.17,cos(f*0.83+dg.z*9.0)*0.13,0.0)*h*min(h+0.25,1.5);}}
vMre_g=mre; vBind_g=position; vF_g=fuv;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb*COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
float gMetal=0.0;vec3 clearcoatSpecularDirect=vec3( 0.0 );vec3 clearcoatSpecularIndirect=vec3( 0.0 );vec3 sheenSpecularDirect=vec3( 0.0 );vec3 sheenSpecularIndirect=vec3(0.0 );mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
float cE=40.0;if(uCut_g>-4.5){cE=vSp_g-uCut_g+(nn(vBind_g*1.7)-0.5)*2.6+(nn(vBind_g*6.0)-0.5)*0.9;if(cE<0.0){discard;}}
	
	
	diffuseColor.rgb*=vColor.rgb;
      gMetal=vMre_g.x; vec3 fEm=vec3(0.0); if(state.y>0.0&&nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25<state.y) discard;
      if(vF_g.z>2.5){ vec4 q=texture(uFace_g,vec2(0.503+vF_g.x*0.494,0.497-vF_g.y*0.494)); diffuseColor.rgb*=q.rgb; }
      else if(vF_g.z>1.52&&vF_g.x>0.0&&vF_g.x<1.0&&vF_g.y>0.0&&vF_g.y<1.0){ vec4 q=texture(uFace_g,vec2(mod(uMood_g,2.0)*0.5+vF_g.x*0.5,0.5-floor(uMood_g*0.5)*0.5+vF_g.y*0.5)); diffuseColor.rgb=diffuseColor.rgb*(1.0-q.a)+q.rgb; fEm=q.rgb*1.0; }
      if(!FRONT_FACING) diffuseColor.rgb*=diffuseColor.rgb*0.55+0.12;
      diffuseColor.rgb=mix(diffuseColor.rgb,tint,state.z);
      vec4 scl=texture(dScl_g,vSu_g);float sA=max(vDg_g.y,0.0),hA=step(vDg_g.y,-0.5);if(hA>0.0)diffuseColor.rgb*=0.62+0.62*nn(vec3(vSu_g.x*17.0,vSu_g.y*2.6,vDg_g.z*60.0));else if(sA<0.6)diffuseColor.rgb*=mix(0.88+0.14*nn(vBind_g*vec3(5.0,5.0,13.0))+0.1*nn(vBind_g*27.0),1.0,sA/0.6);diffuseColor.rgb*=mix(vec3(1.0),mix(vec3(0.44,0.54,0.62),vec3(1.1,1.09,1.07),smoothstep(0.12,0.8,scl.a))*scl.b,sA);
	
	
	
	float roughnessFactor=clamp(vMre_g.y+(1.0-scl.b)*0.35*sA-0.05*sA*scl.a,0.08,1.0);
	float metalnessFactor=vMre_g.x;
gMetal=metalnessFactor;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
      {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vSu_g),s1=dFdy(vSu_g);vec3 a=cross(q1,normal),b=cross(normal,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float dm=max(dot(T,T),dot(B,B));if(dm>0.0&&sA>0.0){float k=inversesqrt(dm);vec2 n=(scl.rg*2.0-1.0)*sA*1.15;normal=normalize(T*k*n.x+B*k*n.y+normal);}}
	
	
	
totalEmissiveRadiance+=diffuseColor.rgb*vMre_g.z+fEm;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	vec3 rS=(viewMatrix*vec4(fsun_,0.0)).xyz;float rV=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),rm=pow(1.0-rV,3.2);float rL=smoothstep(-0.35,0.75,dot(normal,rS));outgoingLight+=(rim*0.5+sun_col*0.5)*(diffuseColor.rgb*0.7+0.18)*rm*rim_k*(0.35+1.5*rL)*(0.35+0.65*liF_);outgoingLight+=diffuseColor.rgb*(0.07+0.13*rV);
      {float hk=state.x*(0.28+0.72*rm);outgoingLight=outgoingLight*(1.0+hk*0.55)+vec3(1.0,0.40,0.10)*hk*0.62;}
      
      if(state.y>0.0) outgoingLight+=tint*smoothstep(0.1,0.0,nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25-state.y)*2.0;
      {float fr=pow(1.0-rV,1.5);vec3 ir=0.5+0.5*cos(6.2832*(fr*1.25+vSp_g*0.045+scl.a*0.22+vec3(0.0,0.36,0.68)));outgoingLight*=mix(vec3(1.0),0.7+0.6*ir,(0.08+0.4*fr)*(0.35+0.65*sA)*smoothstep(0.04,0.14,vMre_g.x));
      vec3 hL=normalize(rS+normalize(vViewPosition));outgoingLight+=sun_col*pow(max(dot(normal,hL),0.0),140.0)*liF_*uWet_g*1.5;outgoingLight+=diffuseColor.rgb*vec3(0.84,0.94,1.0)*uLift_g;outgoingLight+=vec3(0.35,0.8,1.0)*(exp(-cE*2.4)*2.2+exp(-cE*0.55)*0.28*step(-3.4,uCut_g));}
      
      
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
