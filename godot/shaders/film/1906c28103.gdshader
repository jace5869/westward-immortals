shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform float tt_g;
uniform vec4 wF_g;
uniform vec4 bH_g;
varying vec3 eye_;
varying vec2 vU_g;
varying vec4 vB_g;
varying vec3 vW_g;
varying float vZ_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat2 mat2_(float a__, float b__, float c__, float d__) { return mat2(vec2(a__, b__), vec2(c__, d__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
vec3 hot(float t){t=clamp(t,0.0,1.15);return vec3(2.95*pow(t,1.8),0.84*pow(t,3.2)+0.75*smoothstep(0.94,1.15,t),0.03*pow(t,6.0)+0.22*smoothstep(1.02,1.15,t));}
float nearA(inout vec4 fragc_,float z){float a=smoothstep(0.6,3.4,z);if(wF_g.w>0.0&&z<wF_g.w)a*=1.0-0.7*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wF_g.xy)/wF_g.z)));return a;}
float nearS(inout vec4 fragc_,float z){float a=smoothstep(0.6,2.6,z);if(wF_g.w>0.0&&z<wF_g.w)a*=1.0-0.96*(1.0-smoothstep(0.6,1.1,length((fragc_.xy-wF_g.xy)/wF_g.z)));return a;}
float dth(inout vec4 fragc_){return fract(52.9829189*fract(dot(fragc_.xy,vec2(0.06711056,0.00583715))));}
float hgt(vec2 u){vec2 q=u+vB_g.x*7.0;return fbm(q*2.2+vec2(0.0,-tt_g*0.25))*0.62+fbm(q*6.1+vec2(3.0,-tt_g*0.55))*0.38;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vec4 m=viewMatrix*vec4(iA.xyz,1.0);vU_g=position.xy;vB_g=iB;m.xy+=position.xy*iA.w;vZ_g=-m.z;vW_g=iA.xyz+vec3(0.0,position.y*iA.w,0.0);POSITION=iB.z<=0.0?vec4(2.0,2.0,2.0,1.0):projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float r=length(vU_g);if(r>1.0){discard;}float s=sin(vB_g.w),c0=cos(vB_g.w);vec2 u=mat2_(c0,-s,s,c0)*vU_g;float h=hgt(u);float d=1.0-r+(h-0.52)*1.15;float a=smoothstep(0.11,0.36,d)*vB_g.z*nearA(fragc_,vZ_g)*smoothstep(3.5,8.0,vZ_g+3.0*vB_g.y);if(a<0.01){discard;}float e=0.09;vec2 g=vec2(hgt(u+vec2(e,0.0))-h,hgt(u+vec2(0.0,e))-h)/e;g=vec2(c0*g.x+s*g.y,-s*g.x+c0*g.y);vec3 N=normalize(vec3(vU_g*1.05-g*0.85,sqrt(max(0.03,1.0-r*r))+0.12));vec3 L=(viewMatrix*vec4(fsun_,0.0)).xyz;float l=clamp(dot(N,L)*0.62+0.38,0.0,1.0);
    float fold=smoothstep(0.62,0.36,h);vec3 sm=mix(vec3(0.007,0.0065,0.008),vec3(0.046,0.040,0.041),h)*(0.4+sun_col*l*l*1.7)*(1.0-0.6*fold);float ht=vB_g.y;float T=ht*(1.08-0.5*r)+(fold-0.55)*mix(0.75,0.35,ht)*smoothstep(0.0,0.35,ht);vec3 c=sm+hot(max(0.0,T));float up=clamp(0.35-N.y*0.9,0.0,1.0);c+=vec3(1.0,0.25,0.035)*bH_g.z*0.55*up*up*exp(-max(0.0,vW_g.y-5.0)*0.3)*(0.2+0.8*fold);c+=vec3(1.0,0.22,0.03)*bH_g.y*0.10*up*exp(-max(0.0,vW_g.y)*0.8);
    c=haze(c,vW_g);FC=vec4(c*a,a*mix(1.0,0.8,smoothstep(0.6,1.1,ht)));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
