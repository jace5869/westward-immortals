shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform float t_g;
uniform float amb_g;
uniform vec3 skyC_g;
uniform vec3 dusC_g;
uniform vec4 o_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec2 vC_g;
varying float vK_g;
varying float vZ_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float thin(inout vec4 fragc_,float z){float k=smoothstep(0.9,4.6,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
for(int once_=0;once_<1;once_++){float k=(t_g-iA.y)/iA.w;vK_g=k;vC_g=position.xy;if(k<0.0||k>1.0){POSITION=vec4(0.0,0.0,2.0,1.0);break;}float R=mix(1.8,iA.z,1.0-pow(1.0-k,2.4));vec4 m=modelViewMatrix*vec4(position.x*R,position.y*R+0.9,iA.x,1.0);vZ_g=-m.z;POSITION=projectionMatrix*m;}
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float r=length(vC_g),a=atan(vC_g.y,vC_g.x)*1.27324,w=mix(0.05,0.014,vK_g);float al=smoothstep(w,0.0,abs(r-0.94))+smoothstep(0.62,0.94,r)*step(r,0.94)*0.16*(0.4+fbm(vec2(a*6.0,r*5.0-t_g*2.0))*1.4);al*=(1.0-vK_g)*(1.0-vK_g)*thin(fragc_,vZ_g);if(al<0.004){discard;}FC=vec4(vec3(1.9,0.74,0.10)*al,min(1.0,al*0.9));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
