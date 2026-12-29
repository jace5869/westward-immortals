shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 uB_g[11];
uniform vec3 uTo_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec4 vF_g;
varying float z_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 W(inout vec4 aB,vec3 p,vec4 b){return aB.x>4.5?mix(b.xyz,uTo_g+vec3(b.x*0.55,0.0,floor(aB.x-5.0)*0.9-2.0),1.0-p.y):vec3(b.x+p.x,p.y*b.z,b.y+p.z);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float lens(inout vec4 fragc_,float z){float k=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 aQ = CUSTOM1.xyz; vec4 aB = CUSTOM2; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
for(int once_=0;once_<1;once_++){int i=int(aB.x+0.5);vec4 b=uB_g[i];if(b.w<=0.0){POSITION=vec4(2.0,2.0,2.0,1.0);break;}bool r=aB.x>4.5;vec4 p=modelViewMatrix*vec4(W(aB,position,b),1.0),q=modelViewMatrix*vec4(W(aB,aQ,b),1.0);vec3 d=normalize(q.xyz-p.xyz),s=normalize(cross(d,normalize(p.xyz)));p.xyz+=s*aB.y*aB.z*(r?1.0:1.7);vF_g=vec4(aB.y*(fract(aB.x)>0.1?-1.0:1.0),r?1.0:0.0,aB.w,b.w);z_g=-p.z;POSITION=projectionMatrix*p;}
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float e=min(1.0,abs(vF_g.x)),al,k;vec3 c;if(vF_g.y>0.5){al=pow(1.0-e,1.6)*vF_g.w*0.30*smoothstep(1.0,0.65,vF_g.z)*smoothstep(0.0,0.08,vF_g.z);c=vec3(1.35,1.02,0.45);k=0.4;}else{float o=smoothstep(0.5,0.3,e);al=(o+pow(1.0-e,2.0)*0.4)*vF_g.w;c=mix(vec3(0.25,0.95,0.75),vec3(2.4,2.6,2.3),o);k=0.5;}al*=lens(fragc_,z_g);if(al<0.003){discard;}FC=vec4(c*al,al*k);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
