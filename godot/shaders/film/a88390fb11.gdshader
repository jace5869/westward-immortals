shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec3 uDn_g;
uniform float uSw_g;
uniform vec4 wiF_g;
uniform float uA_g;
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec2 vU_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 S(vec2 u){float a=u.x*6.2831853,s=u.y,c=cos(a),n=sin(a),R=mix(0.5,1.02,s),lo=max(0.0,-n),D=pow(lo,0.75)*(s*s*3.1+0.25*s);float f=0.09*s*sin(a*8.0+s*3.0+TIME*3.0);
      vec3 p=vec3(c*(R*0.8+f)*(1.0-0.35*lo*s),n*(R*0.72+f),s*4.9-2.4);p+=uDn_g*D;float k=D*0.5;p.x+=sin(TIME*6.0+s*4.0+D*1.5)*0.13*k;p.z+=uSw_g*k*0.8+sin(TIME*4.6+c*2.0+D)*0.1*k-lo*s*0.5;return p;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float lens(inout vec4 fragc_,float z){float k=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vU_g=uv;vec3 p=S(uv),q=S(uv+vec2(0.01,0.0)),r=S(uv+vec2(0.0,0.01));vN_g=normalize(normalMatrix*cross(q-p,r-p));vec4 m=modelViewMatrix*vec4(p,1.0);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 n=normalize(vN_g),v=normalize(vV_g);if(!FRONT_FACING)n=-n;vec3 sL=normalize((viewMatrix*vec4(fsun_,0.0)).xyz);float f=1.0-abs(dot(n,v)),r=pow(f,1.7),d=dot(n,sL)*0.5+0.5,a=fbm(vec2(vU_g.x*22.0,vU_g.y*3.0-TIME*1.8)),b=fbm(vec2(vU_g.x*60.0+a*3.0,vU_g.y*5.0-TIME*3.0));
      vec3 c=mix(vec3(0.006,0.10,0.066),vec3(0.17,0.52,0.32),d*d);c=mix(c,vec3(1.1,1.2,0.9),r*r*0.7+smoothstep(0.47,0.64,a*0.5+b*0.5)*0.28*d);c*=0.55+0.6*d;float al=0.52+0.3*r+0.14*smoothstep(0.42,0.66,a*0.55+b*0.5);
      float h=smoothstep(0.89,0.895,vU_g.y);if(h>0.0){float y=(vU_g.y-0.89)/0.11,x=vU_g.x*34.0,g=abs(fract(x+step(0.5,fract(y*2.0))*0.5)-0.5)+abs(fract(y*2.0)-0.5),w=smoothstep(0.06,0.02,abs(g-0.36))*0.75+smoothstep(0.07,0.03,abs(y-0.05))+smoothstep(0.07,0.03,abs(y-0.95));c=mix(vec3(0.012,0.15,0.085),vec3(1.05,0.70,0.24),clamp(w,0.0,1.0))*(0.4+0.8*d);al=mix(al,0.9,h);} 
      float e=smoothstep(0.0,0.5,vU_g.y+(a-0.5)*0.7);float k=clamp(al,0.0,1.0)*e*uA_g*lens(fragc_,vV_g.z)*smoothstep(0.0,0.25,uA_g*1.25-b*0.9+0.25);if(k<0.004){discard;}FC=vec4(c*k,k);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
