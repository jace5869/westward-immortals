shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 o_g;
uniform float t_g;
uniform float len_g;
uniform float fade_g;
uniform vec3 back_g;
uniform float g_g;
uniform vec3 lit_g;
uniform vec3 sunC_g;
varying vec3 eye_;
varying vec2 u_g;
varying float L_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 W(float s,float q,float y){return vec3(o_g.x+o_g.z*s+o_g.w*q,y,o_g.y+o_g.w*s-o_g.z*q);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vec4 m=modelViewMatrix*vec4(0.0,0.0,0.0,1.0);vec2 a=(viewMatrix*vec4(back_g*1.9+vec3(0.0,0.35,0.0),0.0)).xy;L_g=max(0.35,length(a));vec2 x=a/L_g,y=vec2(-x.y,x.x);u_g=vec2(mix(-1.05,1.05+L_g,position.x),position.y*1.15);m.xy+=(x*u_g.x+y*u_g.y)*g_g;m.z+=0.12;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float k=u_g.x<0.0?-u_g.x/1.05:u_g.x/(1.05+L_g),R=u_g.x<0.0?0.66*sqrt(max(0.0,1.0-k*k)):0.66*pow(max(0.0,1.0-k),0.9);float a=fbm(vec2(u_g.y*1.5+3.0,u_g.x*0.75-t_g*3.6)),b=fbm(vec2(u_g.y*4.1,u_g.x*1.9-t_g*6.2+5.0)),w=0.5+sign(u_g.x)*k;float f=1.0-abs(u_g.y+(a-0.5)*0.5*max(0.0,w-0.4))/max(R,0.03)+(a-0.5)*(0.9+1.5*w)+(b-0.5)*(0.6+0.9*w);f*=smoothstep(1.0,0.9,k);float al=smoothstep(0.02,0.22,f),h=smoothstep(0.15,1.25,f+0.25-w*0.35);vec3 c=mix(vec3(1.15,0.12,0.02),vec3(1.45,0.62,0.10),smoothstep(0.0,0.5,h));c=mix(c,vec3(1.6,1.25,0.62),smoothstep(0.5,1.0,h));al*=0.22+0.78*h;al*=1.0-0.45*max(0.0,k*sign(u_g.x));FC=vec4(c*al,al*0.7)*fade_g;
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
