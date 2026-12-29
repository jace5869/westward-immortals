shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 bT_g;
uniform float tt_g;
uniform vec4 wF_g;
uniform vec4 bH_g;
uniform vec4 bE_g;
varying vec3 eye_;
varying vec3 vP_g;
varying vec3 vW_g;
varying vec4 vE_g;
varying float vZ_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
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
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 ek = CUSTOM1; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vP_g=position;vE_g=ek;vec3 p=heart(position);vec4 w=modelMatrix*vec4(p,1.0);vW_g=w.xyz;vec4 m=viewMatrix*w;vZ_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
if(nearS(fragc_,vZ_g)<dth(fragc_)||vW_g.y<-0.2){discard;}vec3 c;if(vE_g.w>0.5){float o=bE_g.x;vec2 e=vE_g.xy;float al=0.66*pow(max(0.0,1.0-e.x*e.x*1.06),0.55),up=min(al,0.30+0.42*e.x),lo=-al;float mid=mix(lo,up,0.45);up=mix(mid,up,o);lo=mix(mid,lo,o);float lid=smoothstep(0.0,0.09,min(up-e.y,e.y-lo));vec2 q=(e-vec2(0.02,-0.12))*vec2(1.0,0.74);float r=length(q),a=atan(q.y,q.x);float ir=smoothstep(0.50,0.42,r),st=fbm(vec2(a*3.2,r*2.0-tt_g*0.6));float slit=smoothstep(0.045,0.10,abs(q.x)*(1.0+2.2*q.y*q.y)+max(0.0,abs(q.y)-0.36)*0.6);float T=mix(0.30+0.32*smoothstep(1.0,0.45,r)+0.12*st,(1.13-r*0.75)*(0.82+0.32*st),ir)*mix(1.0,0.45,smoothstep(0.10,0.0,abs(r-0.46)));T=mix(0.10,T,slit);c=mix(vec3(0.010,0.004,0.003),hot(T)*(1.0+bE_g.y*0.8),step(0.03,o)*lid);}
    else{float n=fbm(vec2(vP_g.x+vP_g.z,vP_g.y*1.4-tt_g*1.1)*1.3),m=fbm(vec2(vP_g.x-vP_g.z,vP_g.y-tt_g*2.2)*3.1);c=hot((0.52+0.50*n+0.25*m)*bH_g.x);}FC=vec4(haze(c,vW_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
