shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float a_g;
uniform sampler2D tS_g : filter_linear_mipmap, repeat_disable;
uniform vec2 rs_g;
uniform float k_g;
varying vec3 eye_;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vP_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vUv_g=uv;vP_g=position;vec4 m=modelViewMatrix*vec4(position,1.0);vN_g=normalize(normalMatrix*normal);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 c=vec3(0.0);float al=0.0,gl=0.0;float v=abs(vUv_g.y*2.0-1.0),e=pow(max(0.0,1.0-v*v),1.5),w=vUv_g.y*2.0-1.0;float wv=sin(w*9.0-p_g*16.0)*e;float n=fbm(vec2(vUv_g.x*32.0,vUv_g.y*2.0+p_g*2.0));float fade=(1.0-p_g)*(1.0-p_g)*smoothstep(0.0,0.06,p_g);float cr=pow(max(0.0,1.0-abs(w+0.05+(n-0.47)*0.25)*2.6),3.0),fc=smoothstep(0.0,0.5,abs(dot(normalize(vN_g),normalize(vV_g))));
      
      vec3 li=mix(vec3(1.0,0.42,0.10),vec3(1.0,0.78,0.44),cr)*(cr*0.75+0.10*max(0.0,wv))*(0.45+1.1*smoothstep(0.3,0.65,n))*fade*k_g*0.8;c=li;gl=1.0;
      al=clamp(al,0.0,1.0)*a_g*smoothstep(0.6,3.4,vV_g.z);gl*=a_g*smoothstep(0.6,3.4,vV_g.z);if(al+gl<0.004){discard;}FC=vec4(c*max(al,gl),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
