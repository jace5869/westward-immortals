shader_type spatial;
render_mode ambient_light_disabled, cull_back, depth_draw_always;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 gro_g;
uniform sampler2D wkT_g : filter_linear_mipmap, repeat_enable;
uniform vec3 glo_g;
uniform float wt_g;
varying vec3 eye_;
varying float vK_g;
varying vec2 vQ_g;
varying vec3 vB_g;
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
vec3 bumpQ(vec3 e,vec3 N,vec2 uv,vec2 k){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),s=d==0.0?0.0:inversesqrt(d);return normalize((T*k.x+B*k.y)*s+N*sqrt(max(0.05,1.0-dot(k,k))));}
vec2 seal(vec2 q){return vec2(0.5-q.x*0.39,(2.5-q.y*0.39)/3.0);}
float nam(vec2 q){float y=(q.y-gro_g.z*0.5)/11.1+0.5;return texture(wkT_g,vec2(q.x*3.0,y)).g*step(0.0,y)*step(y,1.0);}
float hgt(vec2 q){if(vK_g<0.5)return -nam(q)*0.045+fbm(vec2(q.x*24.0,q.y*2.6))*0.075+fbm(vec2(q.x*72.0,q.y*8.0))*0.02;if(vK_g<1.5)return texture(wkT_g,vec2(q.x*6.0,(2.0+(q.y>6.0?gro_g.z-q.y-0.64:q.y-0.64)/1.4)/3.0)).r*0.055+fbm(vec2(q.x*40.0,q.y*5.0))*0.01;if(vK_g<2.5)return fbm(vec2(q.x*40.0,q.y*5.0))*0.014;if(vK_g<3.5)return texture(wkT_g,seal(q)).b*0.05+fbm(q*3.0)*0.02;return abs(q.x-0.5)*-0.05+smoothstep(0.0,0.12,abs(abs(q.x-0.5)-0.34))*0.02;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float kd = CUSTOM1.x; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vK_g=kd;vQ_g=uv;vB_g=position;vec3 transformed=position;{float c=3.5,y=position.y,L=gro_g.z,Y=y<c?y*gro_g.x:y>L-c?gro_g.y-(L-y)*gro_g.x:mix(c*gro_g.x,gro_g.y-c*gro_g.x,(y-c)/(L-2.0*c));transformed.y=Y*L/max(gro_g.y,0.01);transformed.x+=sin(y/L*7.6+0.6)*gro_g.w;}
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	vec2 wq=vK_g>2.5&&vK_g<3.5?vB_g.xz:vQ_g,wm=vK_g<2.5?vec2(8.2,1.0):vec2(1.0);float we=max(0.012,length(fwidth(wq*wm))*0.7);vec2 wx=vec2(we/wm.x,0.0),wy=vec2(0.0,we);float h0=hgt(wq);vec2 wk=vec2(h0-hgt(wq+wx),h0-hgt(wq+wy))/we;wk*=smoothstep(0.16,0.02,we);
        float gly=vK_g<0.5?nam(vQ_g):vK_g>2.5&&vK_g<3.5?texture(wkT_g,seal(vB_g.xz)).b:0.0;float wn=fbm(vec2(vQ_g.x*24.0,vQ_g.y*2.0)),wf=fbm(vec2(vQ_g.x*88.0,vQ_g.y*9.0));
        vec3 au=vec3(1.0,0.53,0.13),fe=vec3(0.040,0.037,0.036)*(0.5+1.2*wn);float isAu=vK_g<0.5?gly:vK_g<1.5?1.0:vK_g<2.5?1.0:vK_g<3.5?smoothstep(0.25,0.6,gly):1.0;float dirt=vK_g<0.5?0.0:vK_g<1.5?1.0-smoothstep(0.0,0.035,h0):vK_g>3.5?smoothstep(0.35,0.0,vQ_g.y)*0.8:wf*0.25;
        diffuseColor.rgb=mix(fe,au*mix(1.0,0.16,clamp(dirt,0.0,1.0)),isAu);float wet=glo_g.z*smoothstep(0.42,0.6,fbm(vec2(vQ_g.x*40.0,vQ_g.y*0.35+wt_g*3.0)));
	
	
	
	float roughnessFactor=mix(mix(0.30+0.32*wf,0.2+0.24*wf+0.35*clamp(dirt,0.0,1.0),isAu),0.08,wet*0.8);
	float metalnessFactor=mix(0.9,1.0,isAu);
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	if(vK_g<2.5||vK_g>3.5)normal=bumpQ(-vViewPosition,normal,wq*wm,clamp(wk,-0.7,0.7));else{vec2 k=clamp(wk,-0.7,0.7);normal=bumpQ(-vViewPosition,normal,wq,k);}
	
	
	
        {float run=0.65+0.55*sin(vQ_g.y*1.1-wt_g*13.0);float edge=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.0);totalEmissiveRadiance+=vec3(1.0,0.40,0.07)*gly*glo_g.x*(vK_g<0.5?run:0.55)+(vK_g>0.5&&vK_g<2.6||vK_g>3.5?1.0:0.0)*vec3(1.0,0.50,0.12)*glo_g.y*(0.08+edge);}
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);ALPHA=diffuseColor.a;
}
