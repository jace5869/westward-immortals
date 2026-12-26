shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform float p_g;
uniform float a_g;
uniform float sd_g;
uniform vec3 c1_g;
uniform vec3 c2_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vP_g;
varying vec4 vI_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec2 pol(vec2 u){vec2 q=u*2.0-1.0;return vec2(length(q),atan(q.y,q.x));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vUv_g=uv;vI_g=vec4(iA.w,iA.x*0.7+iA.z*1.1,0.0,0.0);vec4 m=viewMatrix*vec4(iA.xyz,1.0);vec3 up=mat3(viewMatrix)*vec3(0.0,1.0,0.0);m.xyz+=vec3(position.x*iA.w*1.9,0.0,0.0)+up*(position.y+0.27)*iA.w*2.0;m.z+=0.1;vV_g=-m.xyz;vN_g=vP_g=vec3(0.0);POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float al=0.0;vec3 c=c1_g;float y=vUv_g.y,x=vUv_g.x-0.5,n=fbm(vec2(vUv_g.x*2.2+vI_g.y,y*1.5-TIME*1.5)),m=fbm(vec2(vUv_g.x*6.0+vI_g.y*2.0,y*3.6-TIME*2.9));float xx=x+(n-0.5)*1.1*y,f=clamp(n*1.1+m*0.75-y*1.05-abs(xx)*2.3+0.1,0.0,1.0),b=length(vec2(x,(y-0.23)*1.05));f=smoothstep(0.18,0.75,f)*smoothstep(0.5,0.3,abs(x))*smoothstep(0.0,0.1,y);float g=1.0-min(1.0,b*2.6);al=f*1.05+g*g*0.6;c=mix(c2_g,c1_g,clamp(f*f*0.8*(1.0-y)+g*g*g*0.35,0.0,1.0));al=clamp(al*a_g,0.0,1.0)*smoothstep(0.6,3.4,vV_g.z);if(al<0.004){discard;}float mx=max(c.r,max(c.g,c.b));c*=2.2/max(2.2,mx);FC=vec4(c*al,al*0.55);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
