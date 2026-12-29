shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the hell arena (hellwattrue): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D fcT_g : filter_linear_mipmap, repeat_disable;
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
mat2 mat2_(float a__, float b__, float c__, float d__) { return mat2(vec2(a__, b__), vec2(c__, d__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float wh(vec2 p){float T=TIME*wk_g.y;p.y+=T*wk_g.w;return texture(noise_t,p*0.055+vec2(T*0.011,T*0.006)).r*0.62+texture(noise_t,p*0.17+vec2(-T*0.019,T*0.013)).r*0.27;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float dep = CUSTOM1.x; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vD_g=dep;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
vec3 HELLF=vec3(0.0);mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	vec3 gW=((-vViewPosition)*mat3(viewMatrix)+eye_);vec2 kP=gW.xz;float w0=wh(kP),wx=wh(kP+vec2(0.09,0.0)),wz=wh(kP+vec2(0.0,0.09));vec3 wn=normalize(vec3((w0-wx)*wk_g.x*2.6,0.36,(w0-wz)*wk_g.x*2.6));vec3 vv=normalize(eye_-gW);float dp=max(vD_g,0.0)+(w0-0.5)*0.3;float ab=1.0-exp(-max(dp,0.0)*wk_g.z/max(vv.y,0.22));float ed=vD_g-(w0-0.5)*0.34;float ln=fbm(kP*0.9+TIME*0.05);float fo=smoothstep(0.34,0.02,ed)*smoothstep(0.36,0.6,ln+0.18)+smoothstep(0.1,0.0,abs(fract(vD_g*1.1-TIME*0.13*wk_g.y+ln*0.7)-0.5)-0.02)*smoothstep(1.5,0.2,vD_g)*smoothstep(0.4,0.62,ln)*0.55;fo=clamp(fo,0.0,1.0);
        float hs=smoothstep(0.34,0.72,fbm(vec2(kP.x*0.2-TIME*0.085,kP.y*0.95+w0*1.3))*0.7+fbm(vec2(kP.x*0.5-TIME*0.16,kP.y*2.1))*0.3);fo*=0.4;diffuseColor.rgb=mix(cs_g,cd_g,ab);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.33,0.40,0.36),hs*0.85);diffuseColor.rgb=mix(diffuseColor.rgb,cf_g,fo*0.85);
        
	
	
	
	
	float roughnessFactor=mix(0.32,0.7,fo);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	normal=normalize((viewMatrix*vec4(wn,0.0)).xyz);
	
	
	
      {float fs=0.0,fm=0.0;for(int l=0;l<1;l++){float L=float(l);vec2 q=kP;q.x-=TIME*(0.5+0.22*L);q.y+=sin(q.x*0.13+L*2.0)*0.7;q+=L*vec2(2.7,1.9);vec2 c=vec2(6.4-L*1.3,7.4-L*1.4),i=floor(q/c),f=(q/c-i-0.5)*c;float h=h2(i+L*17.0),h1=h2(i+41.0+L),h3=h2(i+7.3);f+=(vec2(h1,h3)-0.5)*c*0.3;float a=(h-0.5)*0.7;f=mat2_(cos(a),-sin(a),sin(a),cos(a))*f;f+=wn.xz*0.42;vec2 U=f/(vec2(2.3,3.9)*(1.0-0.24*L))*0.5;U.y=-U.y;float in_=step(max(abs(U.x),abs(U.y)),0.48);float k=floor(h3*3.99);vec2 at=(U+0.5+vec2(mod(k,2.0),floor(k*0.5)))*0.5;float on=in_*step(0.16,h)*smoothstep(-0.35,0.5,sin(TIME*0.3*(0.6+h1)+h*6.28))*(1.0-0.3*L);float m=textureLod(fcT_g,at,0.0).r;fs+=m*m*1.25*on;fm=max(fm,on*smoothstep(1.0,0.45,length((U+vec2(0.0,0.01))/vec2(0.3,0.4))));}
      float vis=smoothstep(0.04,0.3,vv.y)*(1.0-fo)*smoothstep(0.2,1.2,vD_g);HELLF=vec3(0.44,0.74,0.58)*fs*(0.75+0.75*vis);diffuseColor.rgb*=1.0-0.8*fm;hs*=1.0-0.8*fm;}
float sg=smoothstep(0.56,0.72,fbm(kP*0.5+vec2(TIME*0.05,-TIME*0.09))+w0*0.3-0.12);totalEmissiveRadiance+=vec3(0.045,0.062,0.054)*(0.45+1.3*hs)+HELLF;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	float gli=pow(max(dot(reflect(-vv,normalize(mix(vec3(0.0,1.0,0.0),wn,0.8))),skD_g),0.0),420.0);outgoingLight+=skC_g*gli*0.8;

	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
