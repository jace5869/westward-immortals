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
vUv_g=uv;float v=uv.y,k=smoothstep(0.05,0.5,v),n=texture(noise_t,vec2(uv.x,v*0.3-TIME*0.8)).r-0.47,m=texture(noise_t,vec2(uv.x*2.0+0.3,v*0.7-TIME*1.5)).r-0.47;vec3 q=position;q.xz*=1.0+(n*1.5+m*0.9)*k;q.y+=n*2.6*k*k;vec4 w=modelMatrix*vec4(q,1.0);vW_g=w.xyz;vN_g=normalize(mat3(viewMatrix)*(mat3(modelMatrix)*normal));vec4 g=viewMatrix*w;vV_g=-g.xyz;POSITION=projectionMatrix*g;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float v=vUv_g.y,x=vUv_g.x;float n=fbm(vec2(x*24.0+sin(v*5.0)*0.6,v*2.2-TIME*8.0)),m=fbm(vec2(x*72.0,v*3.2-TIME*15.0)),s=smoothstep(0.37,0.60,n*0.58+m*0.42);float f=1.0-abs(dot(normalize(vN_g),normalize(vV_g)));float e=pow(f,1.3)*smoothstep(1.0,0.52,f);float k=smoothstep(v*0.86+0.22,v*0.86+0.62,s);float al=k*(0.05+1.75*e)*smoothstep(0.0,0.14,v)*smoothstep(1.0,0.72,v)*a_g*win(fragc_,vV_g.z);float h=clamp(s*(1.12-v*1.1)+e*0.25,0.0,1.2);vec3 c=mix(vec3(1.0,0.055,0.006),vec3(1.9,0.46,0.05),smoothstep(0.10,0.5,h));c=mix(c,vec3(2.3,1.45,0.55),smoothstep(0.62,1.05,h));al=clamp(al,0.0,0.92);if(al<0.004){discard;}FC=vec4(c*al,al*0.6);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
