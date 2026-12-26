shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float a_g;
uniform vec3 c1_g;
uniform vec3 c2_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vW_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float win(inout vec4 fragc_,float z){float a=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)a*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return a;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vUv_g=uv;vec4 w=modelMatrix*vec4(position,1.0);vW_g=w.xyz;vN_g=normalize(mat3(viewMatrix)*(mat3(modelMatrix)*normal));vec4 m=viewMatrix*w;vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec2 q=vUv_g*2.0-1.0;float r=length(q),g=atan(q.y,q.x)/6.2831853;float n=fbm(vec2(g*64.0,2.0)),m=fbm(vec2(g*24.0+9.0,5.0));float h=1.0-pow(1.0-p_g,3.0),len=h*(0.42+0.62*n),st=smoothstep(0.40,0.62,m*0.6+n*0.5)*smoothstep(len,len-0.3,r)*smoothstep(h*0.55-0.1,h*0.55+0.14,r);float al=clamp(st*(1.0-p_g)*1.5,0.0,1.0)*win(fragc_,vV_g.z);if(al<0.004){discard;}FC=vec4(mix(c2_g,c1_g,smoothstep(0.75,0.25,r))*al,al*0.6);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
