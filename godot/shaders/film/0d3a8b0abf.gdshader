shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float t_g;
uniform vec4 o_g;
uniform float amb_g;
uniform vec3 skyC_g;
uniform vec3 dusC_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec3 vW_g;
varying vec3 vS_g;
varying vec2 vQ_g;
varying float vZ_g;
varying float vB_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float thin(inout vec4 fragc_,float z){float k=smoothstep(0.9,4.6,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float q=position.y,u=position.z,sd=position.x,b=max(0.0,t_g-0.62-abs(u-13.0)*0.0025);float n=fbm(vec2(u*0.6,sd+3.0)),m=fbm(vec2(u*2.1,sd*2.0+7.0));float y=max(0.0,q*(7.0+19.0*n+4.0*m)*b-14.0*b*b);vec3 p=vec3(sd*(1.9+(2.5+9.0*n+2.0*m)*b*(0.4+0.8*q)),y,u+(m-0.47)*2.0*q);vQ_g=vec2(u,q);vB_g=b;vS_g=vec3(o_g.w,0.0,-o_g.z)*sd;vec4 w=modelMatrix*vec4(p,1.0);vW_g=w.xyz;vec4 e=viewMatrix*w;vZ_g=-e.z;POSITION=projectionMatrix*e;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
if(vB_g<=0.0||vB_g>0.9){discard;}float n=fbm(vec2(vQ_g.x*1.1,vQ_g.y*2.2-vB_g*1.4)),m=fbm(vec2(vQ_g.x*4.6,vQ_g.y*6.0-vB_g*4.0)),h=fbm(vec2(vQ_g.x*13.0,vQ_g.y*15.0-vB_g*7.0)),v=n*0.34+m*0.34+h*0.32,k=vB_g/0.9,th=mix(0.16,0.62,k*k*0.5+k*0.5)+0.20*smoothstep(0.55,1.0,vQ_g.y);float al=smoothstep(th,th+0.17,v);vec3 N=normalize(vS_g*0.7+vec3(0.0,0.55,0.0)+vec3(o_g.z,0.0,o_g.w)*(m-0.47)*5.0+vec3(0.0,1.0,0.0)*(h-0.47)*3.0);if(dot(N,eye_-vW_g)<0.0)N=-N;float l=max(0.0,dot(N,fsun_)),f=clamp(smoothstep(th+0.26,th+0.04,v)+smoothstep(0.3,0.9,vQ_g.y)*0.6+smoothstep(0.44,0.58,m*0.5+h*0.5)*0.8,0.0,1.0);vec3 c=mix(vec3(0.05,0.24,0.27)+skyC_g*0.12,vec3(0.84,0.95,0.98),f)*(amb_g+sun_col*(0.18+0.62*l));al*=mix(0.5,0.86,f)*smoothstep(1.0,0.6,k)*smoothstep(0.0,0.12,vW_g.y+0.05)*thin(fragc_,vZ_g);if(al<0.004){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
