shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 uK_g;
uniform vec2 uWob_g;
uniform float uB_g;
uniform float uEye_g;
uniform sampler2D tR_g : filter_linear_mipmap, repeat_enable;
uniform vec4 uC_g;
uniform float uDis_g;
uniform float uHot_g;
varying vec3 eye_;
varying vec4 vA_g;
varying vec3 vB_g;
varying vec3 vW_g;
varying vec3 vT_g;
varying vec2 vU_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
mat3 tgR(vec3 a,float t){float s=sin(t),c=cos(t),o=1.0-c;return mat3_(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void tgFly(inout mat3 tgM,inout vec3 tgO,inout vec4 sc){vec3 r=fract(sin(vec3(sc.w*12.99+1.0,sc.w*78.23+2.0,sc.w*37.7+3.0))*43758.5);float q=length(sc.xz),an=q<1.6?r.x*6.283:atan(sc.x,sc.z),e=1.0-exp(-uB_g*8.0),up=0.4+3.0*r.y*r.y+sc.y*0.16,tf=0.36+0.24*r.z;
    float w=mod(an-uEye_g+3.14159,6.28318)-3.14159;an+=(w<0.0?-1.0:1.0)*1.25*smoothstep(1.35,0.1,abs(w));vec3 di=vec3(sin(an),0.0,cos(an));
    float tl=tf+sqrt(max(0.0,(sc.y+up-0.25)/15.0)),T=min(uB_g,tl);tgO=di*(e*(2.8+3.4*r.x+(q<1.6?3.6:0.0))+T*0.5)+vec3(0.0,e*up-15.0*pow(max(0.0,T-tf),2.0)-max(0.0,uB_g-tl-0.35)*0.35,0.0);tgM=tgR(normalize(r-0.5+vec3(0.02)),(e*(0.4+1.5*r.y)+T*0.5+max(0.0,T-tf)*(2.5+4.0*r.x))*(r.z>0.5?1.0:-1.0)*step(1.0e-4,uB_g));}
float nz(vec2 p){return texture(noise_t,p).r;}
float tgBand(float s){return s>6.98?0.0:s>5.5?1.0:s>2.53?2.0+clamp(floor((5.345-s)/0.53),0.0,4.0):7.0;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 ax = CUSTOM1; vec4 sc = CUSTOM2; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;mat3 tgM=mat3(0.0);vec3 tgO=vec3(0.0);
	
	
	
	
	tgFly(tgM,tgO,sc);vec3 objectNormal=tgM*normal;vT_g=normalMatrix*(tgM*vec3(normal.z,0.0,-normal.x));
	
	
	
	
	
	vA_g=ax;vB_g=position;vU_g=uv;vec3 transformed=sc.xyz+tgO+tgM*(position-sc.xyz);transformed.y=max(transformed.y,0.02+0.1*fract(position.x*7.0));vW_g=(modelMatrix*vec4(transformed,1.0)).xyz;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat3 tgM=mat3(0.0);vec3 tgO=vec3(0.0);vec4 tgT=vec4(0.0);vec3 tgE=vec3(0.0);float tgN=0.0;float tgMk=0.0;float tgOn=0.0;float tgG=0.0;float tgH=0.0;float tgA=0.0;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	
        float pic=step(0.5,vA_g.z)*step(vA_g.z,1.5),inn=step(1.5,vA_g.z)*step(vA_g.z,2.5),cut=step(2.5,vA_g.z),tn=vU_g.x*0.5,s=vA_g.z>0.5?vU_g.y*11.242:vB_g.y*1.08;tgT=texture(tR_g,vU_g);vec4 lo=texture(tR_g,vU_g,2.0);
        float h=mix(0.62,tgT.b,pic),n1=nz(vec2(tn*3.0,s*0.11)),n2=nz(vec2(tn*13.0,s*0.6+0.3)),n3=nz(vec2(tn*41.0,s*0.07)),n4=nz(vec2(tn*67.0,s*2.9)),mk=mix(vA_g.y,tgT.a,pic);
        float green=smoothstep(0.40,0.60,n1*0.6+n3*0.32+n2*0.2+(n4-0.47)*0.30+0.04-(h-0.36)*0.55-(1.0-pic)*0.10)*(1.0-inn*0.7)*(1.0-cut);
        vec3 br=mix(vec3(0.075,0.043,0.022),vec3(0.56,0.325,0.135),smoothstep(0.34,0.86,h*0.9+(n2-0.47)*0.9)),ve=mix(vec3(0.052,0.165,0.128),vec3(0.25,0.44,0.35),smoothstep(0.40,0.66,n2*0.45+n3*0.35+n4*0.32-(h-0.36)*0.3));
        float leaf=mk*smoothstep(0.30,0.50,n2)*(1.0-inn)*(1.0-cut);diffuseColor.rgb=mix(br,ve,green);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0,0.64,0.24),leaf*0.85);diffuseColor.rgb*=mix(1.0,clamp(1.0-(lo.b-h)*2.2,0.3,1.0),pic)*vA_g.w;
        if(inn>0.5)diffuseColor.rgb=mix(vec3(0.10,0.056,0.028),vec3(0.055,0.10,0.08),smoothstep(0.45,0.6,n1));float n5=nz(vec2(vB_g.x+vB_g.z*0.7,vB_g.y+vB_g.z*0.4)*0.9);if(cut>0.5)diffuseColor.rgb=mix(vec3(0.16,0.075,0.03),vec3(0.50,0.26,0.10),smoothstep(0.3,0.65,n5));
        tgG=mix(0.92,0.12,green*(1.0-leaf))*(1.0-inn*0.4);tgH=clamp(mix(0.34,0.86,green*(1.0-leaf))+(n2-0.47)*0.35+inn*0.2,0.16,1.0);
        float bd=vA_g.x>=0.0?vA_g.x:tgBand(s),da=abs(fract(tn-uK_g.z+0.5)-0.5)*2.0,fr=uK_g.y*5.5-da,now=smoothstep(0.0,0.22,fr),is=step(abs(bd-uK_g.x),0.5),on=max(step(bd,uK_g.x-0.5),is*now),hot=is*now*exp(-max(0.0,fr)*1.15);
        float gl=(on*(0.36+0.042*uK_g.x+0.18*exp(-uK_g.y*7.0))+hot*1.25)*uK_g.w;mk*=(1.0-cut);tgN=mk*on;
        tgE=mix(vec3(1.0,0.20,0.02),mix(vec3(1.0,0.47,0.10),vec3(1.0,0.70,0.32),clamp(gl-0.75,0.0,1.0)),smoothstep(0.2,0.9,mk))*mk*gl*(1.0-inn)*mix(0.95,1.75,pic)+vec3(1.0,0.36,0.07)*lo.a*gl*(pic*0.30+inn*0.42)+vec3(1.0,0.46,0.14)*inn*uK_g.w*(0.03+0.012*uK_g.x)*exp(-s*0.35);
        if(cut>0.5)tgE=vec3(1.0,0.26,0.045)*uHot_g*(0.12+1.6*smoothstep(0.42,0.70,n5));
        tgA=1.0;if(uC_g.w>0.0&&inn<0.5&&cut<0.5){vec3 V=normalize(vW_g-eye_);float t=V.y<-0.01?max(0.0,(2.1-vW_g.y)/V.y):99.0;float see=max(max(smoothstep(6.4,4.2,length(vW_g.xz+V.xz*t-uC_g.xz)),smoothstep(3.0,2.0,vW_g.y)),smoothstep(11.0,8.0,length(eye_.xz-uC_g.xz)))*uC_g.w;float fre=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);tgA=1.0-see*(1.0-clamp(max(mk*on,max(fre*1.2-0.06,(1.0-pic)*0.5)),0.0,1.0));}
        if(uDis_g>0.0){float d=n2*0.7+n1*0.3-0.18;if(d<uDis_g*0.62){discard;}tgE+=vec3(1.0,0.6,0.2)*smoothstep(0.05,0.0,d-uDis_g*0.62)*2.2;}tgA=smoothstep(2.2,6.0,vViewPosition.z);
	
	
	
	float roughnessFactor=tgH;
	float metalnessFactor=tgG;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	if(cut>0.5){vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=fn*sign(dot(fn,vViewPosition));}if(pic>0.5){vec3 q=tgT.xyz*2.0-1.0,T=normalize(vT_g),b=cross(normal,T);normal=normalize(T*q.x+b*q.y+normal*max(0.25,sqrt(max(0.0,1.0-dot(q.xy,q.xy)))));}
	
	
	totalEmissiveRadiance+=tgE;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	{float nv=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);outgoingLight+=sun_col*(diffuseColor.rgb*0.6+0.05)*pow(1.0-nv,3.5)*0.8;}

if(tgA<=fract(52.9829189*fract(dot(FRAGCOORD.xy,vec2(0.06711056,0.00583715))))){discard;}
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
