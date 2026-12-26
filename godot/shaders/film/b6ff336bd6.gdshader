shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec4 o_g;
uniform float t_g;
uniform float len_g;
uniform float fade_g;
uniform vec4 box_g;
uniform vec3 mid_g;
uniform float lift_g;
uniform float k_g;
uniform float way_g;
uniform vec3 lit_g;
uniform vec3 sunC_g;
varying vec3 eye_;
varying vec2 u_g;
varying float al_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 W(float s,float q,float y){return vec3(o_g.x+o_g.z*s+o_g.w*q,y,o_g.y+o_g.w*s-o_g.z*q);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 r = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float H=box_g.z,y=fract(r.z+lift_g*(0.75+0.5*r.w)/H)*H;vec4 m=viewMatrix*vec4(W(mid_g.x+r.x*box_g.x,mid_g.y+r.y*box_g.y,mid_g.z+y),1.0);vec3 up=(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz,sd=normalize(cross(m.xyz,up));m.xyz+=sd*position.x*(0.006+0.008*r.w)*max(1.0,-m.z*0.075)+up*(position.y-0.5)*box_g.w*(0.6+0.8*r.w);u_g=vec2(position.x,way_g>0.0?position.y:1.0-position.y);al_g=k_g*0.8*smoothstep(0.0,0.9,y)*smoothstep(H,H*0.72,y)*smoothstep(1.4,4.5,-m.z);POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float a=max(0.0,1.0-u_g.x*u_g.x)*al_g*fade_g*(0.12+0.88*pow(clamp(u_g.y,0.0,1.0),2.5))*smoothstep(1.0,0.93,u_g.y);vec3 c=(lit_g*0.55+0.35)*vec3(0.72,0.92,1.0)*1.7;FC=vec4(c*a,a*0.45);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
