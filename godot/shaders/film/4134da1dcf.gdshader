shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float a_g;
uniform vec3 c1_g;
uniform vec3 c2_g;
uniform vec4 wiF_g;
uniform float t_g;
uniform float f_g;
varying vec3 eye_;
varying vec4 vQ_g;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vW_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float win(inout vec4 fragc_,float z){float a=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)a*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return a;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 aq = CUSTOM1; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vQ_g=aq;vUv_g=vec2(0.0);vN_g=position;vec4 mvPosition=vec4(position,1.0);vW_g=(modelMatrix*mvPosition).xyz;mvPosition=modelViewMatrix*mvPosition;vV_g=-mvPosition.xyz;POSITION=projectionMatrix*mvPosition;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float D=vQ_g.x,rim=vQ_g.y,r=vQ_g.z,n=fbm(vW_g.xz*1.3),m=fbm(vW_g.xz*5.1);
      float fl=smoothstep(0.30,0.52,D+(m-0.5)*0.12),wall=smoothstep(0.05,0.30,D+(m-0.5)*0.1)*(1.0-fl);vec2 q=normalize(vN_g.xz+1.0e-4);float g=(atan(q.x,q.y)/6.2831853+0.5)*22.0+(fbm(vec2(r*0.9,q.x*2.0+q.y))-0.5)*1.5,id=floor(g),hs=h2(vec2(mod(id,22.0),7.0)),reach=mix(6.0,13.0,hs)*smoothstep(0.0,0.35,t_g);float cw=abs(fract(g)-0.5)/3.5014*r,w=0.17*smoothstep(reach,reach*0.45,r)*(0.55+0.9*m),cr=smoothstep(w,w*0.35,cw)*step(0.18,hs)*smoothstep(3.4,5.0,r)*(1.0-smoothstep(0.02,0.2,D))*step(0.006,w);
      float hot=exp(-t_g*1.05),ember=smoothstep(0.46,0.74,m*0.6+n*0.5);vec3 soil=mix(vec3(0.020,0.011,0.008),vec3(0.085,0.046,0.026),m*0.8+n*0.3);float al=max(max(fl*(0.93-0.16*smoothstep(0.5,0.75,m)),wall*0.95),max(cr*0.94,rim*0.42*smoothstep(0.35,0.7,n+m*0.4)));
      vec3 glow=vec3(2.6,0.62,0.07)*hot*(wall*(0.30+ember*1.35)*smoothstep(0.0,0.5,wall)+fl*ember*ember*0.5+cr*smoothstep(0.5,0.1,cw/max(w,0.001))*smoothstep(11.0,4.0,r)*1.2);al*=f_g;FC=vec4(soil*al+glow*f_g*(0.6+0.4*sin(TIME*9.0+m*30.0)),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
