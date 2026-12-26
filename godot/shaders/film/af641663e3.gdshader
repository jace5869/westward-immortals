shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec4 o_g;
uniform float t_g;
uniform float len_g;
uniform float fade_g;
uniform vec3 lit_g;
uniform vec3 sunC_g;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 vP_g;
varying float age_g;
varying float sd_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 W(float s,float q,float y){return vec3(o_g.x+o_g.z*s+o_g.w*q,y,o_g.y+o_g.w*s-o_g.z*q);}
vec3 at(inout vec4 r,float c){float e=1.0-exp(-c*3.4),a=r.x+e*(1.5+r.z),R=0.22+e*(2.2+2.6*r.y);return vec3(sin(a)*R,0.55+r.y*1.35+c*(0.9+2.4*r.w)+c*c*1.6+0.18*sin(c*17.0+r.x*3.0),cos(a)*R);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 r = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float T=t_g+0.47-r.w*0.13;age_g=T/(0.8+0.3*r.z);float c=max(0.0,T-position.y*(0.2+0.12*r.z)),d=max(0.0,c-0.02);vec3 p=at(r,c),q=at(r,c+0.02),g=normalize(q-p+1.0e-4),s=normalize(cross(g,vec3(0.0,1.0,0.01))),b=cross(s,g);float tw=r.x*2.0+position.y*4.5+T*5.0;float w=(0.09+0.13*r.y)*pow(sin(3.1416*clamp(position.y*0.92+0.05,0.0,1.0)),0.5)*step(0.001,T);p+=(s*cos(tw)+b*sin(tw))*position.x*w;u_g=position.xy;sd_g=r.z*9.0;vP_g=W(p.z,p.x,p.y);POSITION=projectionMatrix*viewMatrix*vec4(vP_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
if(age_g<=0.0||age_g>=1.0){discard;}float n=fbm(vec2(u_g.x*2.0+sd_g,u_g.y*9.0+sd_g)),m=n2(vec2(u_g.x*3.0+sd_g,u_g.y*34.0));float rag=1.0-abs(u_g.x)-0.42*n-0.2*m;if(rag<-0.02||n+0.25*m<age_g*1.15-0.32){discard;}vec3 N=normalize(cross(dFdx(vP_g),dFdy(vP_g))),Vw=normalize(eye_-vP_g);if(dot(N,Vw)<0.0)N=-N;N=normalize(N+(m-0.5)*0.35);float L=abs(dot(N,fsun_)),sp=pow(max(dot(N,normalize(fsun_+Vw)),0.0),40.0);float wet=smoothstep(0.2,0.9,age_g);vec3 c=mix(vec3(0.82,0.86,0.9),vec3(0.35,0.68,0.82),wet*0.7)*(lit_g*0.75+sunC_g*L*0.42)+sunC_g*sp*0.9+vec3(0.3,0.8,1.0)*0.5*smoothstep(0.1,0.0,n+0.25*m-(age_g*1.15-0.32));float a=mix(0.96,0.55,wet)*fade_g*smoothstep(0.8,2.6,length(eye_-vP_g));FC=vec4(c*a,a);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
