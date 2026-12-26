shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec4 bT_g;
uniform float tt_g;
uniform vec4 wF_g;
varying vec3 eye_;
varying vec3 vK_g;
varying vec4 vS_g;
varying float vZ_g;
varying vec3 vW_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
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
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iP = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iV = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); vec4 iS = texelFetch(inst_t, ivec2(2, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
for(int once_=0;once_<1;once_++){float t=bT_g.x-iP.w,T=iV.w,k=position.y;vec3 g=vec3(0.0,-7.0,0.0);if(t<0.0||t-iS.y>T){POSITION=vec4(2.0,2.0,2.0,1.0);break;}float a=clamp(t-k*iS.y,0.0,T);vec3 p=iP.xyz+iV.xyz*a+g*a*a,d=iV.xyz+2.0*g*a;vec4 m=viewMatrix*vec4(p,1.0);vec3 dv=(viewMatrix*vec4(d,0.0)).xyz;vec3 sd=normalize(cross(dv,m.xyz)+1.0e-5);float w=iS.x*(iS.w>0.5?mix(0.8,1.9,k)*smoothstep(1.0,0.6,k):1.0-k*0.8);w=max(w,-m.z*0.0011);m.xyz+=sd*position.x*w;vK_g=vec3(position.x,k,a/T);vS_g=iS;vZ_g=-m.z;vW_g=p;POSITION=projectionMatrix*m;}
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float e=1.0-abs(vK_g.x);float a,T;vec3 c;if(vS_g.w>0.5){float n=fbm(vec2(vK_g.x*1.2+vS_g.z*9.0,vK_g.y*5.0-tt_g*3.0));float d=e-(1.0-n)*0.6*(0.4+vK_g.y);a=smoothstep(0.0,0.35,d)*(1.0-vK_g.y);T=1.12*(1.0-vK_g.y*1.9)*(0.5+0.6*n)*(0.4+0.6*e)+0.2*(1.0-vK_g.y*2.0);c=hot(T)+vec3(0.03,0.024,0.024)*(1.0-smoothstep(0.1,0.4,T));a*=mix(0.75,0.55,smoothstep(0.2,0.7,T));}else{a=smoothstep(0.0,0.5,e)*(1.0-vK_g.y);T=1.08-vK_g.z*0.5-vK_g.y*0.3;c=hot(T);}a*=nearA(fragc_,vZ_g);if(a<0.01){discard;}FC=vec4(c*a,a*(vS_g.w>0.5?1.0:0.5));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
