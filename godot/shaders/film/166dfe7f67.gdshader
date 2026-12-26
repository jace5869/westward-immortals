shader_type spatial;
render_mode ambient_light_disabled, cull_back, depth_draw_opaque;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
global uniform vec4 cover;
global uniform vec3 cover_col;
global uniform vec4 grime;
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 f1_g;
uniform vec4 f2_g;
uniform vec4 hwF_g;
uniform vec2 dirL_g;
varying vec3 eye_;
varying vec4 vS_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float sN(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 shPool(vec2 p,vec2 gy){float n=sN(p*0.9+3.0)*0.55+sN(p*2.6)*0.45-0.47,ax=abs(p.x)/5.4,age=f1_g.x-max(p.y,0.0)/19.0-0.05*step(p.y,0.0);float bed=0.60-ax*ax*0.52-smoothstep(-1.6,-5.2,p.y)*0.7-smoothstep(23.0,27.6,p.y)*0.7+n*0.42-(1.0-gy.y)*1.2;
  float lv=smoothstep(0.0,0.16,age)*pow(clamp(1.0-age/4.4,0.0,1.0),1.5),dp=bed-0.62*(1.0-lv);float wet=smoothstep(-0.03,0.10,bed)*smoothstep(0.0,0.12,age);float bo=(p.y-f2_g.x)/(p.y>f2_g.x?3.2:0.8);dp+=f2_g.y*exp(-bo*bo)*(0.45+1.1*sN(vec2(p.x*0.7,f1_g.x*1.5)))*smoothstep(-0.05,0.25,bed);
  return vec3(dp,wet,age);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 gy = CUSTOM1.xy; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;vec3 sq=shPool(position.xz,gy);float up=max(0.0,sq.x);transformed.y=gy.x+0.045+up*0.92+up*(sN(position.xz*1.7+vec2(f1_g.x*1.3,-f1_g.x*2.0))-0.5)*1.1*exp(-max(sq.z,0.0)*0.6);vS_g=vec4(position.xz,gy);
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	vec2 p=vS_g.xy;vec3 q=shPool(p,vS_g.zw);float dp=q.x,wet=q.y,age=max(q.z,0.0),pre=1.0-smoothstep(-0.02,0.12,q.z),T=f1_g.x;
      float run=f1_g.z*f1_g.z*13.0,sx=p.x*(1.0+0.05*(p.y+3.0)),r1=sN(vec2(sx*2.1,p.y*0.42+run)),r2=sN(vec2(sx*5.5+r1*2.0,p.y*1.1+run*1.6)),far=mix(24.0,-2.5,f1_g.z*f1_g.z);float film=pre*smoothstep(0.47,0.60,r1*0.62+r2*0.38-smoothstep(far-5.0,far,p.y)*0.35-pow(abs(p.x)/5.2,4.0)*0.3-smoothstep(-2.0,-4.8,p.y)*0.4)*step(0.001,f1_g.z)*vS_g.w;
      float calm=exp(-age*0.85),dr=age*(1.8*calm),n1=sN(p*vec2(1.1,0.7)+vec2(0.0,-dr)),n2=sN(p*vec2(3.1,2.2)+vec2(n1*2.0,-dr*1.7)),n3=sN(p*9.0+n2*3.0);
      float w=smoothstep(-0.005,0.03,dp),ab=(1.0-exp(-max(dp,0.0)*9.5))*w;vec3 col=mix(vec3(0.105,0.120,0.080),vec3(0.014,0.072,0.066),ab);col=mix(col,vec3(0.150,0.098,0.042),smoothstep(0.45,0.62,n1)*0.5*calm+0.12);
      float cov=clamp(calm*1.05-0.05,0.0,1.0),thr=mix(0.74,0.36,cov),pat=n1*0.4+n2*0.4+n3*0.2,fo=smoothstep(thr,thr+0.12,pat)+smoothstep(0.07,0.0,abs(n2-0.49))*smoothstep(thr-0.2,thr,pat)*0.7;fo+=smoothstep(0.075,0.01,abs(dp-0.02))*smoothstep(0.36,0.56,n2+0.06)*0.8;{float bo=(p.y-f2_g.x)/(p.y>f2_g.x?1.6:1.0);fo+=min(1.0,f2_g.y*3.6)*exp(-bo*bo)*smoothstep(0.43,0.57,pat);}fo=clamp(fo,0.0,1.0)*w;
      float silt=smoothstep(0.47,0.66,sN(vec2(p.x*1.05+n1*1.4,p.y*0.24))*0.75+n3*0.25)*smoothstep(1.0,0.45,abs(p.x)/5.0)*wet*(1.0-w)*smoothstep(1.0,2.6,age);
      float a=max(ab*0.985,fo*0.92);a=max(a,wet*(1.0-w)*0.40);col=mix(mix(vec3(0.018,0.017,0.014),col,w),vec3(0.74,0.79,0.75),fo);col=mix(col,vec3(0.215,0.165,0.10)*(0.7+0.6*n3),silt*0.8);a=max(a,silt*0.62);
      float ff=film*smoothstep(0.54,0.66,r2+0.03);a=mix(a,film*0.72+ff*0.25,pre);col=mix(col,mix(vec3(0.03,0.075,0.07),vec3(0.72,0.79,0.76),ff),pre);
      a*=f1_g.w;diffuseColor.rgb=col;diffuseColor.a=a;float shS=mix(max(w,wet*0.75)*(1.0-fo*0.7)*(1.0-silt),film*0.9,pre)*f1_g.w;if(max(a,shS)<0.004){discard;}
	
	
	
	
	float roughnessFactor=clamp(mix(mix(0.20,0.07,w),0.9,max(fo,silt)),0.05,1.0);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	{float e=0.12,k=mix(0.35,1.0,calm)*mix(0.22,1.0,w);vec2 a1=p*1.5+vec2(T*0.5,-T*0.9),b1=p*4.4-vec2(T*1.1,T*0.6);float h=sN(a1),j=sN(b1);vec2 g=(vec2(sN(a1+vec2(e,0.0))-h,sN(a1+vec2(0.0,e))-h)*1.7+vec2(sN(b1+vec2(e,0.0))-j,sN(b1+vec2(0.0,e))-j)*0.9)*k;normal=normalize((viewMatrix*vec4(normalize(vec3(-(g.x*dirL_g.y+g.y*dirL_g.x),1.0,-(g.y*dirL_g.y-g.x*dirL_g.x))),0.0)).xyz);}
	
	
	
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	vec3 rv_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);outgoingLight+=mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rv_.y))*(0.04+0.96*pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),5.0));

	
	

	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);ALPHA=diffuseColor.a;
}
