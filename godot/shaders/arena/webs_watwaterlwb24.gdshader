shader_type spatial;
render_mode ambient_light_disabled, cull_back, depth_draw_always;
// made by godot/tools/gl2gd.js from the webs arena (watwaterlwb): do not edit here
#include "../common.gdshaderinc"
uniform vec3 cd_g;
uniform vec3 cs_g;
uniform vec3 cf_g;
uniform vec3 sunD_g;
uniform vec3 skD_g;
uniform vec3 skC_g;
uniform vec4 wk_g;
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
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float wh(vec2 p){float T=TIME*wk_g.y;p.y+=T*wk_g.w;return texture(noise_t,p*0.055+vec2(T*0.011,T*0.006)).r*0.62+texture(noise_t,p*0.17+vec2(-T*0.019,T*0.013)).r*0.27;}
const vec3 wbS=vec3(0.4497,0.7995,-0.3967),wbF=vec3(11.0,0.0,1.0),wbLake=vec3(0.36,4.3,4.1),wbWarm=vec3(6.6,3.7,1.5),wbDay=vec3(2.6,3.1,3.4);
float wbIn(vec3 P){vec3 q=P-wbF;q-=wbS*dot(q,wbS);return smoothstep(6.6,5.2,length(q));}
vec3 wbGlow(vec3 P,vec3 N,float s){
  float zz=clamp((P.x-18.0)*0.8,3.0,20.0);vec3 a=vec3(clamp(P.x,24.0,57.0),-0.6,clamp(P.z,-zz,zz))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*(0.13+0.87*max(0.0,-a.y))*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0042);
  a=vec3(33.0,13.0,0.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);c+=wbWarm*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0125);
  a=vec3(11.5,0.6,1.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);return c+wbDay*max(0.0,dot(N,a)*(1.0-s)+s)*(0.25+0.75*max(0.0,0.25-a.y))/(1.0+q*0.012);}
vec3 wbShine(vec3 P,vec3 R,float g){ 
  float n=mix(5.0,90.0,g*g);vec3 a=vec3(clamp(P.x+R.x*9.0,24.0,57.0),1.0,clamp(P.z+R.z*9.0,-14.0,14.0))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*0.12*pow(max(dot(R,a),0.0),n*0.5)/(1.0+q*0.004);a=vec3(33.0,13.0,0.0)-P;q=dot(a,a);a*=inversesqrt(q);c+=wbWarm*0.55*pow(max(dot(R,a),0.0),n)/(1.0+q*0.0012);
  a=normalize(wbF+wbS*9.0-P);return c+wbDay*0.5*pow(max(dot(R,a),0.0),n*0.8);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float dep = CUSTOM1.x; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vD_g=dep;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}	
	
	vec3 gW=((-vViewPosition)*mat3(viewMatrix)+eye_);vec2 kP=gW.xz;float w0=wh(kP),wx=wh(kP+vec2(0.09,0.0)),wz=wh(kP+vec2(0.0,0.09));vec3 wn=normalize(vec3((w0-wx)*wk_g.x*2.6,0.36,(w0-wz)*wk_g.x*2.6));vec3 vv=normalize(eye_-gW);float dp=max(vD_g,0.0)+(w0-0.5)*0.3;float ab=1.0-exp(-max(dp,0.0)*wk_g.z/max(vv.y,0.22));float ed=vD_g-(w0-0.5)*0.34;float ln=fbm(kP*0.9+TIME*0.05);float fo=smoothstep(0.34,0.02,ed)*smoothstep(0.36,0.6,ln+0.18)+smoothstep(0.1,0.0,abs(fract(vD_g*1.1-TIME*0.13*wk_g.y+ln*0.7)-0.5)-0.02)*smoothstep(1.5,0.2,vD_g)*smoothstep(0.4,0.62,ln)*0.55;fo=clamp(fo,0.0,1.0);
        diffuseColor.rgb=mix(cs_g,cd_g,ab);diffuseColor.rgb=mix(diffuseColor.rgb,cf_g,fo*0.85);
        diffuseColor.a=max(clamp(ab*1.05+0.12,0.0,1.0),fo*0.9)*smoothstep(-0.03,0.06,vD_g);
	
	
	
	
	float roughnessFactor=mix(0.07,0.7,fo);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	normal=normalize((viewMatrix*vec4(wn,0.0)).xyz);
	
	
	
    {float b1=texture(noise_t,kP*0.031+0.2).r,c1=texture(noise_t,kP*0.21+TIME*0.011).r,c2=texture(noise_t,kP*0.18-TIME*0.009+0.5).r,ca=pow(max(0.0,1.0-abs(c1-c2)*2.3),11.0),lamp=smoothstep(0.36,0.68,b1);vec3 em=mix(vec3(0.002,0.055,0.08),vec3(0.012,0.42,0.40),lamp)+ca*vec3(0.07,0.50,0.44)*(0.2+lamp)+vec3(0.05,0.30,0.27)*smoothstep(1.1,0.0,vD_g);
    float fr=0.03+0.97*pow(1.0-max(dot(wn,vv),0.0),5.0);em*=(1.0-fr*0.85)*(1.0-fo*0.6);vec3 rr=reflect(-vv,normalize(mix(vec3(0.0,1.0,0.0),wn,0.42))),pq=vec3(33.0,14.0,0.0)-gW;float ps=dot(pq,rr),pd=length((pq-rr*ps)*vec3(1.0,0.62,1.0));
    vec3 rf=wbWarm*vec3(1.0,0.72,0.35)*0.36*exp(-pd*pd*0.035)*step(0.0,ps)*(0.2+1.7*smoothstep(0.42,0.72,texture(noise_t,kP*0.31+vec2(TIME*0.015,-TIME*0.02)).r));vec3 bq=wbF-gW;vec3 bn=cross(rr,wbS);float bd=abs(dot(bq,bn))/max(length(bn),0.01);rf+=wbDay*0.13*exp(-bd*bd*0.08);
    totalEmissiveRadiance+=em*1.15+rf*fr*1.5;}
totalEmissiveRadiance+=skC_g*pow(max(dot(-vv,skD_g),0.0),10.0)*0.0;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_*wbIn(liP_));
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	float gli=pow(max(dot(reflect(-vv,normalize(mix(vec3(0.0,1.0,0.0),wn,0.8))),skD_g),0.0),420.0);outgoingLight+=skC_g*gli*7.0;

	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);ALPHA=diffuseColor.a;
}
