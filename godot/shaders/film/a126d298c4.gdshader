shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float uR_g;
uniform float uO_g;
uniform float uGr_g;
uniform vec4 wiF_g;
uniform float uA_g;
uniform vec4 uL_g[2];
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vP_g;
varying vec3 vW_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float lens(inout vec4 fragc_,float z){float k=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 aC = CUSTOM1; float aS = CUSTOM2.x; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vec3 d=normalize(position);float b=sin(d.x*4.0+aS*19.0+TIME*2.6)*sin(d.y*4.6+aS*7.0-TIME*2.0)+0.6*sin(d.z*7.0+aS*5.0+TIME*1.6)*sin(d.x*8.0-aS)+0.35*sin(d.y*13.0+aS*3.0)*sin(d.z*12.0+TIME);
      float th=aC.x*(1.0+uO_g*1.5)+uO_g*0.35*sign(aC.x),R=max(1.5,uR_g-aC.y)+uO_g*3.0;vec3 c=vec3(sin(th)*R,aC.z*(0.45+0.55*uGr_g)+uO_g*3.5,cos(th)*R),p=c+d*vec3(1.45,0.78,1.1)*aC.w*uGr_g*(1.0+0.17*b)*(1.0+uO_g*0.6);vP_g=p;vW_g=d;vN_g=normalize(normalMatrix*(d+0.25*vec3(sin(d.z*9.0+aS),sin(d.x*9.0),sin(d.y*9.0+aS))));vec4 m=modelViewMatrix*vec4(p,1.0);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 n=normalize(vN_g),v=normalize(vV_g);float f=dot(n,v);if(f<0.0){discard;}vec3 sL=normalize((viewMatrix*vec4(fsun_,0.0)).xyz);float a=fbm(vP_g.xy*0.55+vP_g.z*0.3-TIME*0.25),b=fbm(vP_g.zy*1.5+vP_g.x*0.8+TIME*0.4),w=a*0.6+b*0.45,al=smoothstep(0.16,0.62,f*(0.45+w)-uO_g*0.55);
      float d=clamp(dot(n,sL)*0.55+0.45,0.0,1.0),h=vW_g.y*0.5+0.5;vec3 c=mix(vec3(0.030,0.055,0.058),vec3(0.40,0.50,0.44),pow(d*0.5+h*0.5,2.0)*(0.5+w));c=mix(c,vec3(1.25,1.05,0.6),uO_g*0.7*d);for(int i=0;i<2;i++){vec3 q=vP_g-uL_g[i].xyz;c+=vec3(0.62,1.0,0.86)*uL_g[i].w*exp(-dot(q,q)*0.10)*(0.35+w*1.5);}
      float k=al*uA_g*0.9*lens(fragc_,vV_g.z);if(k<0.004){discard;}FC=vec4(c*k,k);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
