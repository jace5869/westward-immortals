shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float R_g;
uniform float H_g;
uniform float sd_g;
uniform float p_g;
uniform float a_g;
uniform vec3 li_g;
uniform vec3 da_g;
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
vUv_g=uv;float a=uv.x*6.2831853,b=texture(noise_t,vec2(uv.x*4.0+sd_g,R_g*0.04)).r,v=uv.y,r=R_g*(1.0+(b-0.47)*0.22)+sin(v*2.8)*H_g*0.55-v*v*H_g*0.45;vec3 q=vec3(sin(a)*r,v*H_g*(0.6+b*0.9),cos(a)*r);vP_g=vec3(sin(a),v*1.2,cos(a));vN_g=vP_g;vec4 m=modelViewMatrix*vec4(q,1.0);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 c=vec3(0.0);float al=0.0,gl=0.0;float n=fbm(vec2(vUv_g.x*24.0+sd_g,vUv_g.y*2.6-p_g*2.4)),m=fbm(vec2(vUv_g.x*72.0,vUv_g.y*7.0-p_g*4.0+sd_g));float d=n*0.95+m*0.4;al=smoothstep(0.12,0.55,d*1.25-vUv_g.y*0.50-p_g*p_g*0.55)*smoothstep(1.0,0.62,vUv_g.y)*smoothstep(0.0,0.05,p_g)*0.8*smoothstep(1.0,0.35,p_g);float l=clamp(dot(normalize(vP_g),fsun_)*0.5+0.5,0.0,1.0);c=mix(da_g,li_g,clamp(l*0.55+0.95*smoothstep(0.35,0.8,d)*(0.35+0.65*vUv_g.y),0.0,1.0));
      al=clamp(al,0.0,1.0)*a_g*smoothstep(0.6,3.4,vV_g.z);gl*=a_g*smoothstep(0.6,3.4,vV_g.z);if(al+gl<0.004){discard;}FC=vec4(c*max(al,gl),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
