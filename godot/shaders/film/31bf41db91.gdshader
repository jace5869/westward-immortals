shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 wiF_g;
uniform vec4 uF_g[4];
uniform vec2 uO_g[4];
uniform vec2 uC_g;
uniform float uW_g;
varying vec3 eye_;
varying vec3 p_g;
varying float z_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float lens(inout vec4 fragc_,float z){float k=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
p_g=position;vec4 m=modelViewMatrix*vec4(position,1.0);z_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float al=0.0,wk=0.0;vec3 c=vec3(0.0);for(int i=0;i<4;i++){vec4 f=uF_g[i];if(f.w<=0.0)continue;vec2 q=p_g.xz-uO_g[i];float r=length(q),t=atan(q.x,q.y),fi=float(i),d=f.x-r;float in_=smoothstep(0.0,0.03,uC_g.y-abs(t))*smoothstep(uC_g.x+0.3,uC_g.x-0.4,r)*smoothstep(0.8,2.0,r);
        float n=fbm(vec2(t*34.0+fi*5.0,r*0.42-TIME*3.0)),m=fbm(vec2(t*90.0+fi*3.0,r*0.9-TIME*5.0)),g=smoothstep(-0.2,0.35,d+n*0.9-0.4),st=smoothstep(0.42,0.66,n*0.6+m*0.45);
        float a=(g*exp(-max(d,0.0)*0.75)*(0.25+0.5*n)+g*exp(-max(d,0.0)*0.2)*st*0.42)*f.y*in_;float ed=smoothstep(0.022,0.004,abs(uC_g.y-0.012-abs(t)))*smoothstep(uC_g.x,uC_g.x-1.0,r)*smoothstep(1.2,3.0,r)*g*f.y*0.55;vec3 k=mix(vec3(0.60,0.62,0.42),vec3(1.05,1.08,0.84),st);if(i==1)k*=vec3(1.05,0.9,0.62);if(i==2)k*=vec3(0.62,0.85,0.85);k=mix(k,vec3(1.2,1.1,0.6),ed);a=max(a,ed);c=mix(c,k,a);al=al+(1.0-al)*a;wk=max(wk,in_*step(0.0,d));}
      vec2 q=p_g.xz-uO_g[0];float t=atan(q.x,q.y),r=length(q),w=smoothstep(0.52,0.6,fbm(vec2(t*60.0,r*0.22)))*wk*uW_g*0.24;c=mix(c,vec3(0.8,0.82,0.6),w*(1.0-al));al=max(al,w);al*=lens(fragc_,z_g);if(al<0.004){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
