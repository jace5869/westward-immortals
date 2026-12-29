shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never, depth_test_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float t_g;
uniform float amb_g;
uniform vec3 skyC_g;
uniform vec3 dusC_g;
uniform vec4 o_g;
uniform vec4 wiF_g;
uniform float a_g;
varying vec3 eye_;
varying vec3 vD_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float thin(inout vec4 fragc_,float z){float k=smoothstep(0.9,4.6,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vec4 v=INV_PROJECTION_MATRIX*vec4(position.xy,1.0,1.0);vD_g=((film_i*INV_VIEW_MATRIX)*vec4(v.xyz/v.w,0.0)).xyz;POSITION=vec4(position.xy,0.0,1.0);
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 d=normalize(vD_g),C=eye_;float k,s,rr=120.0,b=max(0.0,t_g-0.62),fr=smoothstep(0.02,0.27,t_g)*1.3;
    if(d.y<0.0){vec2 P=C.xz+d.xz*(C.y/max(-d.y,0.004))-o_g.xy;float l=dot(P,o_g.zw),q=dot(P,vec2(o_g.w,-o_g.z)),r=length(vec2(q*1.1,max(0.0,abs(l-9.0)-9.0)));rr=min(length(P),120.0);s=1.0-exp(-rr*0.05);k=mix(0.10+0.34*smoothstep(0.0,0.25,b),0.84,smoothstep(4.0,14.0,r+(fbm(P*0.12+t_g*0.5)-0.5)*6.0));}
    else{float A=atan(d.z,d.x)*1.27324,l=log(1.0/(d.y+0.06));vec2 w=vec2(A*4.0+l*1.1-t_g*1.4,l*3.0-t_g*1.1);float n=fbm(w),m=fbm(vec2(A*12.0+l*2.0-t_g*2.4,l*8.0)+n*1.6);s=1.0-min(d.y,0.4)*1.6;k=0.84+(smoothstep(0.34,0.60,n*0.64+m*0.36)-0.62)*0.46*smoothstep(0.0,0.05,d.y);k=min(k,0.93);}
    k*=smoothstep(s-0.05,s+0.25,fr);if(b>0.0){float e=(rr-b*110.0)/9.0;k*=(1.0-0.8*exp(-e*e-b*2.0))*mix(1.0,0.84,smoothstep(0.0,0.1,b))*(1.0-smoothstep(0.95,2.0,b));}k*=a_g;FC=vec4(vec3(0.007,0.015,0.028)*k,k);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
