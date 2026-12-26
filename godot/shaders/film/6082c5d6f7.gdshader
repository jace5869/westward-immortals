shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../fighter.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float uA_g;
uniform float uWh_g;
uniform float uSoft_g;
uniform float uSee_g;
varying vec3 eye_;
varying vec3 vM_g;
varying vec3 vB_g;
varying vec3 vL_g;
varying vec3 vK_g;
varying vec3 vW_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat2 mat2_(float a__, float b__, float c__, float d__) { return mat2(vec2(a__, b__), vec2(c__, d__)); }
float nz(vec2 p){return texture(noise_t,p).r;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float tgArc(vec2 p,vec2 c,float r,vec2 ax,float ca){vec2 q=p-c;float d=abs(length(q)-r);return smoothstep(0.034,0.012,d)*smoothstep(ca-0.06,ca+0.06,dot(normalize(q),normalize(ax)));}
vec2 tgPalm(vec2 p){vec2 q=p-vec2(-0.02,0.0);float r=length(q),a=atan(q.x,q.y),w=smoothstep(0.034,0.014,abs(r-0.50))+smoothstep(0.024,0.008,abs(r-0.415))+smoothstep(0.026,0.008,abs(r-0.155))+smoothstep(0.075,0.05,r);float k=a*8.0/6.2831853,sp=abs(fract(k+0.5)-0.5)/8.0*6.2831853*r;w+=smoothstep(0.030,0.012,sp-0.022*smoothstep(0.06,0.0,abs(r-0.29)))*step(0.155,r)*step(r,0.42);float pe=abs(fract(k)-0.5)*2.0;w+=smoothstep(0.022,0.006,abs(r-0.60-0.075*sqrt(max(0.0,1.0-pe*pe))))*step(0.5,r);
    float c=tgArc(p,vec2(0.86,-0.52),0.80,vec2(-1.0,0.25),0.35)+tgArc(p,vec2(0.30,-0.95),1.36,vec2(-0.32,1.0),0.86)*0.8+tgArc(p,vec2(0.05,1.52),1.05,vec2(-0.35,-1.0),0.80);return vec2(min(w,1.0),min(c,1.0));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec3 color = COLOR.rgb * COLOR.rgb; vec3 mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vM_g=mre;vK_g=color;vB_g=position;vL_g=normal;vW_g=(modelMatrix*vec4(position,1.0)).xyz;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
float tgG=0.0;float tgH=0.0;float tgA=0.0;vec3 tgE=vec3(0.0);mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	
        vec3 nl=normalize(vL_g),an=abs(nl);vec2 q=an.z>0.55?vB_g.xy:(an.x>an.y?vB_g.zy:vB_g.xz),g=mat2_(0.94,0.34,-0.34,0.94)*q*3.4,ce=floor(g),f=fract(g);q*=2.3;g=mat2_(0.94,0.34,-0.34,0.94)*q*3.4;ce=floor(g);f=fract(g);float id=h2(ce+17.0),n1=nz(q*0.55+0.2),n2=nz(q*2.6),ed=min(min(f.x,1.0-f.x),min(f.y,1.0-f.y));
        float ao=clamp(0.35+0.8*max(vK_g.r,max(vK_g.g,vK_g.b)),0.0,1.0),bare=smoothstep(0.07,0.0,ed+(n2-0.47)*0.16)*smoothstep(0.46,0.62,n1+id*0.22)*0.85+smoothstep(0.60,0.70,n1*0.7+n2*0.4+(1.0-ao)*0.25);bare=clamp(bare,0.0,1.0);
        vec3 gold=mix(vec3(0.80,0.32,0.05),vec3(1.0,0.60,0.19),clamp(id*0.65+n2*0.55-0.05,0.0,1.0));vec2 pl=vec2(0.0);tgE=vec3(0.0);
        if(false){diffuseColor.rgb=vK_g*(0.8+0.4*n2);tgG=vM_g.x;tgH=vM_g.y;}else{gold=mix(gold,vec3(0.26,0.040,0.022),bare*0.8);gold*=mix(0.22,1.0,ao*ao);gold=mix(gold,vec3(0.13,0.030,0.012),clamp(pl.y*0.75+0.0,0.0,1.0));diffuseColor.rgb=mix(gold,vec3(1.0,0.70,0.32),pl.x*0.8);tgG=1.0-bare*0.75;tgH=clamp(0.24+0.2*id+(n2-0.4)*0.4+bare*0.35,0.14,1.0);tgE=vec3(1.0,0.55,0.17)*pl.x*uWh_g+vec3(1.0,0.30,0.05)*pl.y*uWh_g*0.22;}
        tgA=uA_g;if(state.y>0.0){float d=nz(q*0.8+0.4)*0.55+n2*0.25+0.0+id*0.16;d=d-state.y*0.95;if(d<0.0){discard;}tgE+=vec3(1.0,0.62,0.22)*smoothstep(0.06,0.0,d)*2.4;}
	
	
	
	float roughnessFactor=tgH;
	float metalnessFactor=tgG;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	
	
	
	totalEmissiveRadiance+=tgE;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	{float nv=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),fr=pow(1.0-nv,2.6);outgoingLight+=(sun_col*0.4+vec3(0.4,0.27,0.13))*(diffuseColor.rgb*0.8+0.03)*fr*0.8+vec3(1.0,0.46,0.11)*(fr*0.75+0.03)*uSoft_g*1.0;tgA*=1.0-uSee_g*(1.0-clamp(0.22+fr*1.3+pl.x*0.6,0.0,1.0));}

if(tgA<=fract(52.9829189*fract(dot(FRAGCOORD.xy,vec2(0.06711056,0.00583715))))){discard;}
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
