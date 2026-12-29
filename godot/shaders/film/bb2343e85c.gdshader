shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float foe_g;
varying vec3 eye_;
varying vec2 vU_g;
varying vec2 vW_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vU_g=uv*2.0-1.0;vec4 w=modelMatrix*vec4(position,1.0);vW_g=w.xz;POSITION=projectionMatrix*viewMatrix*w;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float r=length(vU_g),n=fbm(vW_g*0.5+vec2(TIME*0.12,sin(TIME*0.4)*0.2)),m=n2(vW_g*1.7+vec2(TIME*0.7,-TIME*0.9)+n*2.0),q=n2(vW_g*3.1-vec2(TIME*0.6,TIME*0.4)+n*3.0);float e=smoothstep(1.0,0.66,r+(n-0.5)*0.55)*smoothstep(0.0,0.08,p_g)*smoothstep(1.0,0.84,p_g);if(e<0.01){discard;}float ca=smoothstep(0.09,0.0,abs(m-0.5))*0.55+smoothstep(0.05,0.0,abs(q-0.5))*0.35,fo=smoothstep(0.04,0.3,e)*smoothstep(0.72,0.34,e);vec3 c=mix(vec3(0.012,0.07,0.3),vec3(0.03,0.3,0.86),m*0.8+n*0.2)+vec3(0.3,0.72,1.0)*ca+vec3(0.75,0.95,1.1)*fo*q*0.8;c=mix(c,c+vec3(0.5,0.02,0.05)*fo,foe_g);float al=e*0.78;FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
