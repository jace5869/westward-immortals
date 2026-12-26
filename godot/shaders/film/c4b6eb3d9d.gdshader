shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 gro_g;
uniform float t_g;
uniform float amb_g;
uniform vec3 skyC_g;
uniform vec3 dusC_g;
uniform vec4 o_g;
uniform vec4 wiF_g;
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
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vec3 P=position;float y=P.y/gro_g.z*gro_g.y;P.xz*=1.03+0.30*exp(-y*1.6)+0.04*sin(y*2.3+P.x*2.0);vL_g=position;vec4 w=modelMatrix*vec4(P,1.0);vW_g=w.xyz;vN_g=normalize(mat3(modelMatrix)*normal);vec4 m=viewMatrix*w;vZ_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float y=vL_g.y/gro_g.z*gro_g.y,A=atan(vL_g.x,vL_g.z)*1.27324;float n=fbm(vec2(A*3.0,y*0.16+t_g*2.6)),m=fbm(vec2(A*9.0,y*0.42+t_g*5.2));float v=n*0.62+m*0.38,ft=smoothstep(2.6,0.2,y);float al=smoothstep(0.37,0.50,v+ft*0.10)*smoothstep(0.03,0.14,t_g)*smoothstep(0.0,1.5,y+(m-0.47)*4.0)*(1.0-smoothstep(0.52,0.62,t_g));vec3 V=normalize(eye_-vW_g),N=normalize(vN_g);float F=pow(1.0-abs(dot(N,V)),2.0);float fo=smoothstep(0.47,0.60,v+ft*0.10);vec3 c=mix(vec3(0.05,0.20,0.22),skyC_g*0.8,0.25+0.6*F)*(amb_g+0.5*sun_col)+vec3(0.85,0.97,1.0)*(amb_g*0.9+sun_col*(0.35+0.5*max(0.0,dot(N,fsun_))))*fo;al*=clamp(0.34+0.5*F+fo*0.7,0.0,1.0)*thin(fragc_,vZ_g);if(al<0.004){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
