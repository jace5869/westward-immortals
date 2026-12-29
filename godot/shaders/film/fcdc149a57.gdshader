shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float a_g;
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
vUv_g=uv;float a=uv.x*6.2831853,v=uv.y,w=a*9.0+v*3.0-TIME*1.5+sin(a*4.0)*0.8,am=0.05+0.05*v;float r=1.02+0.62*pow(1.0-v,5.0)+0.75*v*v+am*sin(w)+0.03*sin(a*17.0+TIME*2.0),dr=am*9.0*cos(w);float hg=pow(1.0-v,3.0)*(0.5+0.5*cos(a));vec3 q=vec3(sin(a)*r,-1.0-6.6*v+0.10*sin(a*3.0+TIME)*(1.0-v)-hg*0.25,cos(a)*r*0.92+hg*1.15);
      vP_g=q;float b=a-atan(dr/r);vN_g=normalize(normalMatrix*vec3(sin(b),0.18,cos(b)));vec4 m=modelViewMatrix*vec4(q,1.0);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 c=vec3(0.0);float al=0.0,gl=0.0;float an=vUv_g.x*6.2831853,v=vUv_g.y;vec3 N=normalize(vN_g),V=normalize(vV_g);float f=1.0-abs(dot(N,V)),fo=0.5+0.5*sin(an*9.0+v*3.0-TIME*1.5+sin(an*4.0)*0.8),n=fbm(vec2(vUv_g.x*24.0,v*6.0+TIME*0.5));float top=smoothstep(1.0,0.30,v+(n-0.47)*0.5);
      float hem=smoothstep(0.075,0.06,v),ed=smoothstep(0.012,0.0,abs(v-0.075))+smoothstep(0.02,0.0,v);float k1=vUv_g.x*36.0,k2=v*60.0;float key=smoothstep(0.12,0.02,abs(length(fract(vec2(k1,k2*0.34))-0.5)-0.32))*hem;
      c=mix(vec3(0.50,0.10,0.03),vec3(1.0,0.58,0.18),clamp(fo*0.8+f*0.4,0.0,1.0));c=mix(c,vec3(1.0,0.84,0.52),pow(f,2.5)*0.8);c=mix(c,vec3(0.36,0.03,0.03),hem*(1.0-key)*0.85);c=mix(c,vec3(1.0,0.80,0.40)*1.5,clamp(key+ed,0.0,1.0));al=(0.34+0.42*f+0.22*fo+hem*0.5+ed)*top;gl=pow(f,2.0)*0.2*top;
      al=clamp(al,0.0,1.0)*a_g*smoothstep(0.6,3.4,vV_g.z);gl*=a_g*smoothstep(0.6,3.4,vV_g.z);if(al+gl<0.004){discard;}FC=vec4(c*max(al,gl),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
