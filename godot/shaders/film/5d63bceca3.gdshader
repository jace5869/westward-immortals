shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 bT_g;
uniform mat3 normalMatrix_g;
uniform vec4 bH_g;
uniform float tt_g;
varying vec3 eye_;
varying vec3 bP_g;
varying vec3 bN_g;
varying vec3 bQ_g;
varying float bY_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
mat3 bRot(vec3 k,float a){float s=sin(a),c=cos(a),q=1.0-c;return mat3_(c+k.x*k.x*q,k.x*k.y*q+k.z*s,k.x*k.z*q-k.y*s,k.x*k.y*q-k.z*s,c+k.y*k.y*q,k.y*k.z*q+k.x*s,k.x*k.z*q+k.y*s,k.y*k.z*q-k.x*s,c+k.z*k.z*q);}
float bOut(float t){t=clamp(t,0.0,1.0)-1.0;return 1.0+2.7*t*t*t+1.7*t*t;}
vec3 bJaw(vec3 p,float w,inout vec3 n){float a=-bT_g.z*w,s=sin(a),c=cos(a);vec3 o=vec3(0.0,1.7,-3.2),q=p-o;n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);return o+vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);}
void slab(inout vec4 pv,inout vec3 qq,inout vec3 p,inout vec3 n){float r=pv.w,f=fract(r*7.0),g=fract(r*13.0),k=bOut((bT_g.x-r*0.13-clamp(1.0-pv.y/8.0,0.0,1.0)*0.09)/0.24);float b=max(0.0,bT_g.x-bT_g.y-g*0.22-clamp(1.0-pv.y/8.0,0.0,1.0)*0.2);
 vec3 ax=normalize(vec3(r-0.5,f*0.4-0.2,g-0.5)+0.013);float st=smoothstep(0.0,0.1,bT_g.x)*smoothstep(bT_g.y+0.3,bT_g.y-0.2,bT_g.x);mat3 R=bRot(ax,(1.0-k)*(1.2*r+0.4)+b*b*(f-0.4)*3.0+st*0.006*sin(bT_g.x*43.0+r*40.0));vec3 c=pv.xyz;c.y-=(1.0-k)*(pv.y+3.4)+b*b*11.0;c.xz+=normalize(pv.xz-vec2(0.0,-2.7)+0.01)*b*(1.1+1.8*r);c+=st*0.016*sin(vec3(51.0,47.0,57.0)*bT_g.x+r*50.0);p=c+R*(p-pv.xyz);n=R*n;p=bJaw(p,qq.z,n);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 hot(float t){t=clamp(t,0.0,1.15);return vec3(2.95*pow(t,1.8),0.84*pow(t,3.2)+0.75*smoothstep(0.94,1.15,t),0.03*pow(t,6.0)+0.22*smoothstep(1.02,1.15,t));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 pv = CUSTOM1; vec3 qq = CUSTOM2.xyz; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal,bq=position;bP_g=position;bN_g=normal;bQ_g=vec3(qq.xy,pv.w);slab(pv,qq,bq,objectNormal);bY_g=bq.y;
	
	
	
	
	
	vec3 transformed=bq;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	vec3 tw=pow(abs(normalize(bN_g)),vec3(4.0));tw/=tw.x+tw.y+tw.z;vec3 q0=bP_g*0.3,q1=bP_g*0.95+bQ_g.z*3.0;vec4 a0=texture(surf_a,vec3(q0.zy,4.0))*tw.x+texture(surf_a,vec3(q0.xz,4.0))*tw.y+texture(surf_a,vec3(q0.xy,4.0))*tw.z;vec4 a1=a0;
        float mv=fbm(vec2(bP_g.x+bP_g.z*0.6,bP_g.y*1.3-bP_g.z*0.4)*1.7);vec3 wn=normalize(bN_g);diffuseColor.rgb=mix(vec3(0.022,0.020,0.023),vec3(0.080,0.070,0.070),a0.a*0.7+a1.a*0.5-0.25)*(0.55+0.9*a1.r*a1.r*1.6)*(0.75+0.5*mv);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.075,0.030,0.022),smoothstep(0.55,0.75,mv)*0.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.12,0.105,0.10),smoothstep(0.5,1.0,wn.y+(a1.a-0.5)*0.5)*0.5);
	
	
	
	
	float roughnessFactor=clamp(0.42+0.5*a1.a*mv+0.25*(1.0-a0.a),0.3,1.0);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	{vec3 bf=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(bf,normal)<0.0)bf=-bf;normal=normalize(mix(normal,bf,0.4));vec2 x0=texture(surf_n,vec3(q0.zy,4.0)).xy*2.0-1.0,y0=texture(surf_n,vec3(q0.xz,4.0)).xy*2.0-1.0,z0=texture(surf_n,vec3(q0.xy,4.0)).xy*2.0-1.0;vec3 g=vec3(0.0,x0.y,x0.x)*tw.x+vec3(y0.x,0.0,y0.y)*tw.y+vec3(z0.x,z0.y,0.0)*tw.z;normal=normalize(normal+normalMatrix_g*g*1.25);}
	
	
	
        {float dp=max(0.0,-bQ_g.x+(a1.a-0.5)*0.12),pu=0.88+0.12*sin(tt_g*7.0+bP_g.y*2.0+bQ_g.z*9.0);float h=smoothstep(0.06,0.60,dp)*1.05+exp(-max(0.0,bQ_g.y-0.05)*16.0)*0.30*smoothstep(-0.2,0.0,bQ_g.x);float vein=smoothstep(0.10,0.0,abs(a0.a*0.55+mv*0.45-0.47))*smoothstep(0.52,0.66,fbm(bP_g.yx*1.1+bP_g.z+4.0))*exp(-max(0.0,bQ_g.y)*1.6);
        totalEmissiveRadiance+=hot(min(1.05,(h+vein*0.62*bH_g.x)*bH_g.x*pu));
        vec3 bn2=normalize(bN_g),cr=vec3(0.0,6.4,-2.9)-bP_g;float cl=length(cr);vec3 li=vec3(1.0,0.20,0.025)*bH_g.y*3.4*exp(-max(0.0,bY_g)*0.9)*clamp(0.62-0.5*bn2.y,0.0,1.0)+vec3(1.0,0.27,0.04)*bH_g.z*8.0*max(0.0,dot(bn2,cr/cl)*0.8+0.2)/(1.0+cl*cl*0.5);totalEmissiveRadiance+=li*(diffuseColor.rgb*1.5+0.012);
        if(bY_g<-0.25){discard;}}
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
{float ao=smoothstep(-0.1,0.55,a0.a*0.6+a1.a*0.5)*mix(0.45,1.0,smoothstep(0.02,0.45,bQ_g.y));id_*=ao;is_*=ao;}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
