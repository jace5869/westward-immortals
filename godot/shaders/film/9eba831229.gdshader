shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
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
varying vec3 vL_g;
varying vec3 vW_g;
varying vec3 vN_g;
varying float vZ_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float thin(inout vec4 fragc_,float z){float k=smoothstep(0.9,4.6,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
float cp(vec2 p,vec2 a,vec2 b,float r,float s){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/dot(e,e),0.0,1.0);return length(q-e*h)-mix(r,s,h);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vL_g=position;vec4 w=modelMatrix*vec4(position,1.0);vW_g=w.xyz;vN_g=normalize(mat3(modelMatrix)*normal);vec4 m=viewMatrix*w;vZ_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float g=smoothstep(0.03,0.36,t_g),f=clamp((t_g-0.42)/0.2,0.0,1.0);vec2 p=vec2(abs(vL_g.x)/mix(0.4,1.5,g),vL_g.z/mix(0.1,1.0,g));float d=cp(p,vec2(1.25,-0.6),vec2(1.15,7.0),0.62,1.0);d=min(d,cp(p,vec2(1.5,5.4),vec2(0.6,8.6),0.85,1.1));d=min(d,cp(p,vec2(0.0,8.0),vec2(0.0,12.4),1.7,2.0));d=min(d,cp(p,vec2(0.0,12.8),vec2(3.0,12.6),1.3,1.1));d=min(d,cp(p,vec2(3.2,12.6),vec2(5.0,15.2),0.85,0.66));d=min(d,cp(p,vec2(5.0,15.2),vec2(2.2,18.4),0.66,0.6));d=min(d,length((p-vec2(0.0,15.6))*vec2(1.0,0.85))-1.5);d=min(d,cp(p,vec2(1.1,16.4),vec2(1.9,18.0),0.4,0.08));
    vec2 q=p-vec2(6.2,17.0);if(q.x<0.0&&q.y>0.0)d=min(d,abs(length(q*vec2(1.0,0.8))-5.4)-0.24);float s=0.09+vL_g.z*0.012;float k=smoothstep(s,-s,d)*0.9*(1.0-0.3*f)*smoothstep(0.0,0.1,t_g)*smoothstep(-0.7,1.2,vL_g.z);
    float w=mix(2.6,0.2,f*f),b=smoothstep(1.9+w,1.9-w,abs(vL_g.x))*smoothstep(1.4,2.8,vL_g.z)*smoothstep(24.6,23.0,vL_g.z)*f*f*0.85;k=max(k,b)*(1.0-smoothstep(0.62,0.74,t_g))*a_g;if(k<0.004){discard;}FC=vec4(vec3(0.004,0.009,0.016)*k,k);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
