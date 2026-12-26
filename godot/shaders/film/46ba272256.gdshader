shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_front, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 wiF_g;
uniform float uS_g;
uniform float uH_g;
uniform float uW_g;
uniform vec3 uD_g;
uniform vec2 uL_g;
varying vec3 eye_;
varying vec3 d_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float lens(inout vec4 fragc_,float z){float k=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
d_g=position;POSITION=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 v=normalize(d_g);float y=v.y;if(y<0.0){discard;}vec2 p=v.xz/(y+0.24);p-=uD_g.xz*uW_g;float n=fbm(p*0.9+7.0)*0.55+fbm(p*2.3+3.0)*0.3+fbm(p*6.1)*0.17,m=fbm(p*0.9+7.0+fsun_.xz*0.35)*0.55+fbm(p*2.3+3.0+fsun_.xz*0.25)*0.3+0.085;
      float cv=smoothstep(0.66-uS_g*0.50,0.80-uS_g*0.32,n),al=cv*min(1.0,uS_g*1.15)*smoothstep(0.0,0.05,y)*(0.55+0.45*smoothstep(0.0,0.25,y)),l=clamp((n-m)*4.0+0.42,0.0,1.0),a=acos(clamp(dot(v,normalize(uD_g+vec3(0.0,0.22,0.0))),-1.0,1.0));vec3 c=mix(vec3(0.05,0.085,0.09),vec3(0.46,0.55,0.48),l*l);
      if(uH_g>0.0){float e=uH_g*2.1+(n-0.5)*0.9*smoothstep(0.0,0.3,uH_g),o=smoothstep(e,e+0.22,a);c+=vec3(1.9,1.25,0.5)*smoothstep(e+0.42,e+0.1,a)*o*(0.3+l)*(1.0-uH_g*0.6);al*=o*(1.0-smoothstep(0.55,1.0,uH_g));}
      c+=vec3(0.55,0.95,0.85)*uL_g.x*smoothstep(0.75,0.2,a)*(0.15+l);if(al<0.004){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
