shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec4 bT_g;
uniform float tt_g;
uniform vec4 wF_g;
varying vec3 eye_;
varying vec3 vP_g;
varying vec3 vN_g;
varying vec3 vW_g;
varying float vZ_g;
varying float vK_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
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
for(int once_=0;once_<1;once_++){float t=bT_g.x-iP.w,T=iV.w,ch=step(1.5,iS.w);if(iS.w<0.5||t<0.0||t>T+0.02+ch*1.3){POSITION=vec4(2.0,2.0,2.0,1.0);break;}float z0=1.0-smoothstep(0.7,1.3,t-T)*ch;t=min(t,T);vK_g=1.0-ch*0.62;vec3 p=iP.xyz+iV.xyz*t+vec3(0.0,-7.0*t*t,0.0);float a=t*(5.0+iS.z*5.0)+iS.z*20.0,s=sin(a),c=cos(a);mat3 R=mat3_(c,s,0.0,-s,c,0.0,0.0,0.0,1.0);float b=a*0.7;R=R*mat3_(1.0,0.0,0.0,0.0,cos(b),sin(b),0.0,-sin(b),cos(b));vP_g=position+iS.z*5.0;vN_g=R*normal;vec3 w=p+R*position*iS.x*1.15*z0;vW_g=w;vec4 m=viewMatrix*vec4(w,1.0);vZ_g=-m.z;POSITION=projectionMatrix*m;}
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
if(nearA(fragc_,vZ_g)<dth(fragc_)){discard;}float n=fbm(vec2(vP_g.x+vP_g.z*0.7,vP_g.y-vP_g.z*0.5)*3.2),k=smoothstep(0.50,0.66,n);vec3 c=vec3(0.035,0.028,0.03)*(0.35+1.6*sun_col*max(0.0,dot(normalize(vN_g),fsun_)))+hot(mix(k*0.62*smoothstep(0.55,0.7,n),max(k*1.02,0.52*smoothstep(0.36,0.6,n)),step(0.9,vK_g)));FC=vec4(haze(c,vW_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
