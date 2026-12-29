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
uniform vec3 lit_g;
uniform vec3 sunC_g;
uniform sampler2D pic_g : filter_linear_mipmap, repeat_disable;
uniform float g_g;
varying vec3 eye_;
varying vec2 u_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 W(float s,float q,float y){return vec3(o_g.x+o_g.z*s+o_g.w*q,y,o_g.y+o_g.w*s-o_g.z*q);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
u_g=position.xy;POSITION=projectionMatrix*viewMatrix*vec4(W(position.y*25.0-0.9,(0.5-position.x)*12.5,0.065),1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec2 p=u_g;p.y/=max(0.02,g_g);p.x=(p.x-0.5)/mix(0.35,1.0,g_g)+0.5;p+=(vec2(fbm(u_g*1.3+t_g*0.8),fbm(u_g*1.3+9.0-t_g*0.7))-0.5)*(0.05+0.2*max(0.0,t_g));if(p.y>1.0||p.x<0.0||p.x>1.0){discard;}float a=textureLod(pic_g,p,1.4).a,b=textureLod(pic_g,p,4.2).a,n=fbm(u_g*5.0+3.0);float goneQ=smoothstep(0.05,0.5,t_g);a*=smoothstep(goneQ*1.2-0.2,goneQ*1.2,n+0.02);float ed=smoothstep(0.05,0.35,b)*(1.0-a)*0.5*(1.0-goneQ);float dk=a*0.66*smoothstep(0.0,0.06,p.y);vec3 c=vec3(0.3,0.85,1.0)*lit_g*ed*0.34;FC=vec4(c*fade_g,(dk+ed*0.08)*fade_g);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
