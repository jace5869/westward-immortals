shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the desert arena (desertstonetrue): do not edit here
#include "../common.gdshaderinc"
uniform vec3 dust_g;
uniform vec3 r0_g;
uniform vec3 r1_g;
uniform vec3 r2_g;
uniform vec3 r3_g;
uniform vec3 r4_g;
varying vec3 eye_;
varying vec2 vS_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float n1(float s,float c){return texture(noise_t,vec2(s,s*0.31+c)).r;}
vec3 ramp(float t){vec3 c=mix(r0_g,r1_g,smoothstep(0.02,0.24,t));c=mix(c,r2_g,smoothstep(0.3,0.5,t));c=mix(c,r3_g,smoothstep(0.54,0.72,t));return mix(c,r4_g,smoothstep(0.82,0.97,t));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vS_g=uv;{float f=-(modelViewMatrix*vec4(position,1.0)).z;if(f>130.0)transformed.x+=(sin(position.y*0.75+TIME*2.4)+0.6*sin(position.y*1.7-TIME*3.7))*0.5*smoothstep(130.0,300.0,f)*exp(-max(position.y,0.0)*0.045);}
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=COLOR;vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
float sB=0.0;float sG=0.0;float sP=0.0;vec3 sN=vec3(0.0);mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}	
	
	vec3 kP=((-vViewPosition)*mat3(viewMatrix)+eye_);vec3 kN=inverseTransformDirection(normalize(vNormal),viewMatrix);float mv=texture(noise_t,vec2(kP.x+kP.z*0.6,kP.z-kP.x*0.6+kP.y*0.8)*0.045).r;
      float st=vS_g.x*0.21+mv*0.5,si=floor(st),hs=fract(sin(si*78.23)*43758.5);float sx=vS_g.x+vS_g.y*(hs-0.5)*0.34*step(0.35,hs);float e=0.05;
      float b0=n1(vS_g.x*0.045,0.13),b1=n1(vS_g.x*0.045+e*0.045,0.13),f0=n1(sx*0.3,0.57),f1=n1(sx*0.3+e*0.3,0.57);sB=smoothstep(0.24,0.72,b0*0.82+f0*0.18);
      vec3 sc=ramp(sB)*(0.62+0.76*f0)*(0.8+0.4*mv);float vr=smoothstep(0.52,0.74,texture(noise_t,vec2(vS_g.y*0.16,vS_g.x*0.012+0.4)).r)*smoothstep(0.55,0.2,abs(kN.y));sc*=1.0-0.42*vr;sP=vColor.b;
      vec3 tw=pow(abs(kN),vec3(4.0));tw/=tw.x+tw.y+tw.z;const float L=4.0;vec4 a0=texture(surf_a,vec3(kP.zy*0.21,L)),a2=texture(surf_a,vec3(kP.xy*0.21,L)),a1=texture(surf_a,vec3(kP.xz*0.21,L)),tA=a0*tw.x+a1*tw.y+a2*tw.z;vec2 g0=vec2(0.0),g2=vec2(0.0);sG=0.8;
      float gy=dot(tA.rgb,vec3(0.34));sc*=mix(1.0,0.45+gy*gy*2.2,0.6*(1.0-sP*0.7));sc=mix(sc,mix(r3_g,r4_g,0.45)*(0.7+0.5*f0),sP*0.8);
      vec3 px=dFdx(kP),py=dFdy(kP),q1=cross(py,kN),q2=cross(kN,px);float de=dot(px,q1);vec3 gs=(de<0.0?-1.0:1.0)*(dFdx(vS_g.x)*q1+dFdy(vS_g.x)*q2)/max(abs(de),1.0e-7);gs/=max(1.0,length(gs)*0.6);
      sN=normalize(kN-gs*((b1-b0)*0.9+(f1-f0)*0.22)/e*(1.0-sP*0.75)+(vec3(0.0,g0.y,g0.x)*tw.x+vec3(g2,0.0)*tw.z)*0.55*(1.0-sP*0.6));
      float du=smoothstep(0.45,0.86,sN.y*0.6+kN.y*0.4+(tA.a-0.5)*0.4+(mv-0.5)*0.5)*vColor.g;float ft=smoothstep(1.1,-0.1,kP.y+(mv-0.5)*1.8+(tA.a-0.5)*0.8)*vColor.g;du=max(du,ft*0.92);diffuseColor.rgb*=mix(sc,dust_g*(0.42+0.24*tA.a),du);sG=mix(sG,0.9,du);sP*=1.0-du;
	
	
	
	
	float roughnessFactor=mix(0.93,0.42,sP);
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
	
{float ao=mix(0.45,1.0,smoothstep(0.15,0.66,sG))*vColor.a;id_*=ao;is_*=ao*ao;dd_*=mix(0.72,1.0,ao);ex_*=mix(0.72,1.0,ao);}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
