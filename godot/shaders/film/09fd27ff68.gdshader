shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float a_g;
uniform sampler2D tD_g : filter_linear_mipmap, repeat_disable;
uniform vec2 sl_g;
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
float tgArc(vec2 p,vec2 c,float r,vec2 ax,float ca){vec2 q=p-c;float d=abs(length(q)-r);return smoothstep(0.034,0.012,d)*smoothstep(ca-0.06,ca+0.06,dot(normalize(q),normalize(ax)));}
vec2 tgPalm(vec2 p){vec2 q=p-vec2(-0.02,0.0);float r=length(q),a=atan(q.x,q.y),w=smoothstep(0.034,0.014,abs(r-0.50))+smoothstep(0.024,0.008,abs(r-0.415))+smoothstep(0.026,0.008,abs(r-0.155))+smoothstep(0.075,0.05,r);float k=a*8.0/6.2831853,sp=abs(fract(k+0.5)-0.5)/8.0*6.2831853*r;w+=smoothstep(0.030,0.012,sp-0.022*smoothstep(0.06,0.0,abs(r-0.29)))*step(0.155,r)*step(r,0.42);float pe=abs(fract(k)-0.5)*2.0;w+=smoothstep(0.022,0.006,abs(r-0.60-0.075*sqrt(max(0.0,1.0-pe*pe))))*step(0.5,r);
    float c=tgArc(p,vec2(0.86,-0.52),0.80,vec2(-1.0,0.25),0.35)+tgArc(p,vec2(0.30,-0.95),1.36,vec2(-0.32,1.0),0.86)*0.8+tgArc(p,vec2(0.05,1.52),1.05,vec2(-0.35,-1.0),0.80);return vec2(min(w,1.0),min(c,1.0));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vUv_g=uv;vP_g=position;vec4 m=modelViewMatrix*vec4(position,1.0);vN_g=normalize(normalMatrix*normal);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 c=vec3(0.0);float al=0.0,gl=0.0;vec2 q=vec2(-1.6,-2.1)+vUv_g*vec2(3.6,4.9);float n=fbm(q*7.0),s=(texture(tD_g,vUv_g).r-0.5)/0.8+(n-0.47)*0.05,s2=(texture(tD_g,vUv_g+sl_g).r-0.5)/0.8;float in_=smoothstep(0.015,-0.03,s),age=p_g;vec2 L=tgPalm(q)*in_;
      float cool=smoothstep(1.0,0.12,age),rim=exp(-abs(s+0.012)*(17.0+16.0*age)),em=smoothstep(0.42,0.72,n+0.2*(1.0-age))*in_;float lines=max(L.x,L.y*0.7);
      vec3 hot=mix(vec3(0.85,0.08,0.01),vec3(1.0,0.46,0.11),clamp(cool*0.9-0.2+rim*0.35+lines*0.25,0.0,1.0));float heap=smoothstep(0.17,0.05,s)*smoothstep(-0.01,0.05,s),lit=clamp((s2-s)*9.0+0.5,0.0,1.0);
      float g=(rim*1.1*cool+lines*1.2*smoothstep(1.0,0.35,age)+em*0.30*pow(cool,3.0))*smoothstep(1.0,0.8,age);float sh=in_*0.78+heap*0.55;al=clamp(max(sh*smoothstep(1.0,0.72,age),g*0.8),0.0,1.0);
      vec3 earth=mix(vec3(0.030,0.020,0.014),vec3(0.16,0.115,0.075)*(0.35+lit),heap*(1.0-in_));c=mix(earth,hot*(0.75+g*0.65),clamp(g,0.0,1.0));
      al=clamp(al,0.0,1.0)*a_g*smoothstep(0.6,3.4,vV_g.z);gl*=a_g*smoothstep(0.6,3.4,vV_g.z);if(al+gl<0.004){discard;}FC=vec4(c*max(al,gl),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
