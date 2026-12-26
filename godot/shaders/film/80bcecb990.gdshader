shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 o_g;
uniform float t_g;
uniform float len_g;
uniform float fade_g;
uniform vec3 lit_g;
uniform vec3 sunC_g;
varying vec3 eye_;
varying vec3 vP_g;
varying vec2 u_g;
varying float tau_g;
varying float sd_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 W(float s,float q,float y){return vec3(o_g.x+o_g.z*s+o_g.w*q,y,o_g.y+o_g.w*s-o_g.z*q);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 gh = CUSTOM1.xy; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float s=position.z*(len_g+3.0)-1.0,v=position.y;sd_g=position.x;tau_g=t_g-(s-1.4)/24.0;float T=max(tau_g,0.0),n=texture(noise_t,vec2(s*0.052+sd_g*0.3,0.37)).r,m=texture(noise_t,vec2(s*0.21+sd_g*0.17,0.81)).r;float H=gh.y*(1.1+6.4*n*n+1.4*m)*(1.0-exp(-T*13.0))*exp(-T*2.1)*smoothstep(1.25,0.5,T)*smoothstep(0.8,4.0,s)*smoothstep(len_g+2.0,len_g-2.0,s);float R=0.9+(1.5+1.5*n)*(1.0-exp(-T*3.2));float y=H*sin(v*2.05)/0.9*step(0.0,tau_g),q=sd_g*(R+v*v*(0.5+1.5*n)*(0.4+T*1.6));s+=v*(0.6+0.9*m)+v*v*0.5;u_g=vec2(s,v);vP_g=W(s,q,y+gh.x+0.03);POSITION=projectionMatrix*viewMatrix*vec4(vP_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
if(tau_g<=0.0||tau_g>1.25){discard;}float n=fbm(vec2(u_g.x*1.5+sd_g*3.0,u_g.y*2.6-t_g*3.4)),m=fbm(vec2(u_g.x*5.0+sd_g,u_g.y*7.0-t_g*7.0)),f=n2(vec2(u_g.x*19.0,u_g.y*15.0-t_g*13.0));float th=fbm(vec2(u_g.x*3.4+sd_g*5.0,u_g.y*0.55-t_g*1.5)),tear=1.05-u_g.y*0.95+(n-0.5)*0.8+(th-0.5)*1.2-tau_g*0.7;if(tear<0.0){discard;}vec3 N=normalize(cross(dFdx(vP_g),dFdy(vP_g))),Vw=normalize(eye_-vP_g);if(dot(N,Vw)<0.0)N=-N;N=normalize(N+vec3(m-0.5,n-0.5,f-0.5)*0.9);float fr=pow(1.0-max(dot(N,Vw),0.0),3.0),sp=pow(max(dot(N,normalize(fsun_+Vw)),0.0),70.0);float foam=clamp(smoothstep(0.52,0.72,th*0.75+m*0.35+f*0.12+u_g.y*0.06)+smoothstep(0.16,0.0,u_g.y)*0.6+smoothstep(0.5,0.1,tear)*0.45,0.0,1.0);vec3 c=mix(vec3(0.03,0.22,0.30),vec3(0.20,0.62,0.72),u_g.y+n*0.4)*(lit_g*1.15+sunC_g*0.12);c=mix(c,vec3(0.86,0.96,1.0)*(lit_g*0.95+sunC_g*0.2*(0.5+0.5*dot(N,fsun_))),foam);c+=vec3(0.6,0.9,1.0)*lit_g*fr*0.35+sunC_g*sp*1.6;float a=clamp(0.24+foam*0.62+fr*0.3,0.0,1.0)*smoothstep(0.0,0.5,tear)*(0.75+0.5*f)*smoothstep(1.2,0.7,tau_g)*fade_g*smoothstep(1.0,4.0,length(eye_-vP_g));FC=vec4(c*a,a);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
