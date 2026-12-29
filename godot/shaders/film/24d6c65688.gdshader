shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float a_g;
uniform float hh_g;
uniform vec3 fg_g;
varying vec3 eye_;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vP_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat2 mat2_(float a__, float b__, float c__, float d__) { return mat2(vec2(a__, b__), vec2(c__, d__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vUv_g=uv;vP_g=position;vec4 m=modelViewMatrix*vec4(position,1.0);vN_g=normalize(normalMatrix*normal);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 c=vec3(0.0);float al=0.0,gl=0.0;vec2 q=vUv_g*2.0-1.0;float r=length(q);if(r>1.0){discard;}float ly=vP_g.y,sw=(1.2-r)*(1.6+hh_g*1.4)+ly*0.5+TIME*0.10,s=sin(sw),k=cos(sw);vec2 u=mat2_(k,s,-s,k)*q;float d=fbm(u*13.0+ly*3.1)*0.75+fbm(u*31.0+ly*5.0)*0.35;float ho=0.03+0.24*hh_g+ly*0.02;float e=r-ho+(d-0.5)*0.16;
      al=smoothstep(0.44,0.66,d+0.10*(1.0-r))*smoothstep(1.0,0.55,r)*smoothstep(0.0,0.07,e)*0.92;float li=exp(-max(0.0,e)*7.0)*hh_g;c=mix(fg_g*(0.30+0.55*d),sun_col*(0.35+0.9*d),0.25+0.3*smoothstep(0.5,0.8,d));c+=vec3(1.0,0.60,0.24)*li*(0.5+1.1*d);
      al=clamp(al,0.0,1.0)*a_g*smoothstep(0.6,3.4,vV_g.z);gl*=a_g*smoothstep(0.6,3.4,vV_g.z);if(al+gl<0.004){discard;}FC=vec4(c*max(al,gl),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
