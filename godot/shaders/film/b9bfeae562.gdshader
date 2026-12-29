shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 bT_g;
uniform float tt_g;
uniform vec4 wF_g;
uniform vec4 bH_g;
varying vec3 eye_;
varying vec2 vU_g;
varying vec4 vS_g;
varying vec3 vN_g;
varying vec3 vW_g;
varying float vZ_g;
varying float vF_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
vec3 heart(vec3 p){float k=1.0-pow(1.0-clamp((bT_g.x-0.07)/0.3,0.0,1.0),2.0);p.y-=(1.0-k)*9.0;float d=1.0-smoothstep(0.1,0.95,bT_g.x-bT_g.y);p.y=p.y<0.0?p.y:p.y*d;float a=-bT_g.z*smoothstep(1.1,1.7,p.y),s=sin(a),c=cos(a);vec3 o=vec3(0.0,1.7,-3.2),q=p-o;return o+vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
vec3 hot(float t){t=clamp(t,0.0,1.15);return vec3(2.95*pow(t,1.8),0.84*pow(t,3.2)+0.75*smoothstep(0.94,1.15,t),0.03*pow(t,6.0)+0.22*smoothstep(1.02,1.15,t));}
float nearA(inout vec4 fragc_,float z){float a=smoothstep(0.6,3.4,z);if(wF_g.w>0.0&&z<wF_g.w)a*=1.0-0.7*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wF_g.xy)/wF_g.z)));return a;}
float nearS(inout vec4 fragc_,float z){float a=smoothstep(0.6,2.6,z);if(wF_g.w>0.0&&z<wF_g.w)a*=1.0-0.96*(1.0-smoothstep(0.6,1.1,length((fragc_.xy-wF_g.xy)/wF_g.z)));return a;}
float dth(inout vec4 fragc_){return fract(52.9829189*fract(dot(fragc_.xy,vec2(0.06711056,0.00583715))));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 ss = CUSTOM1; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float t=max(0.0,bT_g.x-ss.x),F=6.2*t/(1.0+0.42*t);vF_g=F-uv.y;vU_g=uv;vS_g=ss;float h=smoothstep(-0.25,0.35,vF_g)*(1.0+0.9*exp(-max(0.0,vF_g)*2.6));vec3 p=position;float e=1.0-uv.x*uv.x;p+=normalize(normal)*((h-1.0)*0.17*e-(1.0-smoothstep(-0.2,0.1,vF_g))*0.12);p+=normalize(normal)*0.05*e*sin(uv.y*5.0-bT_g.x*7.0+ss.z*9.0);p=heart(p);p.y=max(p.y,0.045+0.05*e*ss.w);vN_g=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.0);vW_g=w.xyz;vec4 m=viewMatrix*w;vZ_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float u=abs(vU_g.x),w=vS_g.y;float en=fbm(vec2(vU_g.x*w*2.0,vU_g.y*1.2)+vS_g.z*9.0);if(vF_g<u*u*0.45+(en-0.5)*0.3||u>0.86+0.3*en||nearS(fragc_,vZ_g)<dth(fragc_)){discard;}float sp=bT_g.x*(2.4-1.3*u);vec2 q=vec2(vU_g.x*w*2.2+vS_g.z*7.0,(vU_g.y-sp)*0.85);float n=fbm(q*2.0),m=fbm(q*vec2(5.0,3.0)+3.0);float cool=clamp((bT_g.x-bT_g.y+0.55)*0.85,0.0,1.1)+(1.0-bH_g.w)*1.0;float sk=smoothstep(0.50,0.60,n*0.7+m*0.3+u*u*0.34-0.12+cool*0.55+vS_g.w*0.05);float T=(1.04-0.36*u*u-0.24*m)*(1.0-cool*0.45);vec3 cr=vec3(0.035,0.026,0.026)*(0.5+1.4*m)*(0.35+1.1*sun_col*max(0.0,dot(normalize(vN_g),fsun_)));vec3 c=mix(hot(T),cr+hot(max(0.0,0.52-cool*0.4)*(1.0-smoothstep(0.55,0.72,n*0.7+m*0.3+u*u*0.3-0.1+cool*0.5))),sk);FC=vec4(haze(c,vW_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
