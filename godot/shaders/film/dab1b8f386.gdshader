shader_type spatial;
render_mode ambient_light_disabled, cull_back, depth_draw_opaque;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 fG_g;
uniform vec4 fS_g;
uniform float tt_g;
varying vec3 eye_;
varying vec4 gQ_g;
varying vec2 gW_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float wob(float s){return (sin(s*1.7+fS_g.y)*0.34+sin(s*4.3+fS_g.y*2.0)*0.17+abs(fract(s*0.9+fS_g.y)-0.5)*0.5-0.12)*min(1.0,s*0.8);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 hot(float t){t=clamp(t,0.0,1.15);return vec3(2.95*pow(t,1.8),0.84*pow(t,3.2)+0.75*smoothstep(0.94,1.15,t),0.03*pow(t,6.0)+0.22*smoothstep(1.02,1.15,t));}
vec2 h22(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x),mr=vec2(0.0),mg=vec2(0.0);float md=8.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),r=g+h22(n+g)*0.86+0.07-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}md=8.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=mg+vec2(float(i),float(j)),r=g+h22(n+g)*0.86+0.07-f;if(dot(mr-r,mr-r)>1.0e-5)md=min(md,dot(0.5*(mr+r),normalize(r-mr)));}return vec3(md,h22(n+mg+7.0));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	float br=length(position.xz);vec3 objectNormal=normalize(vec3(position.xz*3.2*fS_g.z*pow(max(0.0,1.0-br*br),0.6),1.0).xzy);
	
	
	
	
	
	float ga=fG_g.x-0.2-br*0.3;float bh=fS_g.z*pow(max(0.0,1.0-br*br),1.6)*(0.9+0.3*sin(position.x*9.0+1.0)*sin(position.z*8.0));vec3 transformed=position;transformed.y+=bh;gQ_g=vec4(position.xz,ga,br);gW_g=position.xz*fS_g.x+fS_g.y*7.0;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	float gn=fbm(gW_g*1.4),gm=fbm(gW_g*5.0);vec2 gw2=gW_g+(vec2(fbm(gW_g*2.3),fbm(gW_g*2.3+31.0))-0.5)*1.1;vec3 v1=vor(gw2*0.62),v2=vor(gw2*1.75+9.0);vec4 ga0=texture(surf_a,vec3(gW_g*0.24+v1.yz,4.0)),gn0=texture(surf_n,vec3(gW_g*0.24+v1.yz,4.0));float age=gQ_g.z;
      float br=gQ_g.w,on=smoothstep(0.0,0.10,age+(gn-0.5)*0.16);float a_=atan(gQ_g.x,gQ_g.y);float rad=abs(fract(a_*1.1141+(gn-0.5)*0.5*min(1.0,br*3.0))-0.5)/1.1141*max(0.35,br*fS_g.x);float flow=0.5+0.5*sin(br*7.0-tt_g*3.2+gn*9.0);float w1=(0.025+0.045*fG_g.y*flow+0.05*gn)*(1.15-0.35*br);float c1_=smoothstep(w1,w1*0.3,v1.x),c2_=smoothstep(0.055,0.0,v2.x)*0.62*smoothstep(0.8,0.3,br+gn*0.5-0.2),c3_=smoothstep(0.16*(1.2-br),0.03,rad)*(1.0-fG_g.z);float gh=max(max(c1_,c2_),c3_);
        float pool=smoothstep(0.62,0.12,br+(gn-0.5)*0.5)*fG_g.z*fS_g.w;float pn=fbm(gW_g*1.5+vec2(tt_g*0.05,tt_g*0.11))*0.6+fbm(gW_g*4.1-vec2(tt_g*0.09,0.0))*0.4;gh=max(gh,pool*smoothstep(0.40,0.56,pn-(1.0-fG_g.y)*0.3)*1.08);float heat=fG_g.y*(0.80+0.2*flow);float T=gh*on*heat*(1.02-0.16*br);T*=smoothstep(0.12,0.55,T);float hole=smoothstep(w1*2.4,w1,v1.x);float edge=smoothstep(1.0,0.93,br+(gn-0.5)*0.16+(v1.y-0.5)*0.06);float A=on*edge*max(max(gh,hole),mix(0.0,0.97,max(fG_g.z,smoothstep(0.12,0.6,fS_g.z)*smoothstep(0.8,0.3,br))));
      vec3 crust=mix(vec3(0.016,0.014,0.016),vec3(0.072,0.062,0.060),ga0.a)*(0.7+0.6*v1.y)*(0.6+0.8*ga0.r);diffuseColor.rgb=mix(crust,vec3(0.006),hole*0.8);diffuseColor.a*=clamp(A,0.0,1.0)*fG_g.w;if(diffuseColor.a<0.004){discard;}
	
	
	
	
	float roughnessFactor=0.55+0.4*gn0.b;
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	{vec2 g=(gn0.xy*2.0-1.0)*1.1+(v1.yz-0.5)*0.5;normal=normalize(normal+(viewMatrix*vec4(g.x,0.0,g.y,0.0)).xyz);}
	
	
	
{float hl=exp(-max(0.0,v1.x-w1)*11.0)*on*heat*0.30;totalEmissiveRadiance+=hot(max(T,hl))*mix(1.0,0.8+0.5*gm,step(0.5,T));}
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);ALPHA=diffuseColor.a;
}
