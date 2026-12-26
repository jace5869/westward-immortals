shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform float t_g;
uniform float amb_g;
uniform vec3 skyC_g;
uniform vec3 dusC_g;
uniform vec4 o_g;
uniform vec4 wiF_g;
uniform vec3 duC_g;
varying vec3 eye_;
varying vec2 vC_g;
varying vec4 vS_g;
varying vec3 vR_g;
varying vec3 vU_g;
varying float vZ_g;
varying float vY_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat2 mat2_(float a__, float b__, float c__, float d__) { return mat2(vec2(a__, b__), vec2(c__, d__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float thin(inout vec4 fragc_,float z){float k=smoothstep(0.9,4.6,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); vec4 iC = texelFetch(inst_t, ivec2(2, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
for(int once_=0;once_<1;once_++){float g=t_g-iB.w,k=g/iC.z;vC_g=position.xy;vS_g=vec4(k,iA.w,iC.w,0.0);if(g<0.0||k>1.0){POSITION=vec4(0.0,0.0,2.0,1.0);break;}float dr=iC.w>1.5?0.5:2.7;vec3 c=iA.xyz+iB.xyz*(1.0-exp(-dr*g))/dr;float s=mix(iC.x,iC.y,1.0-(1.0-k)*(1.0-k)),a=iA.w*6.28+(iA.w-0.5)*g*1.3;vec2 r=mat2_(cos(a),-sin(a),sin(a),cos(a))*position.xy;vR_g=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vU_g=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec4 w=modelMatrix*vec4(c,1.0);w.xyz+=(vR_g*r.x+vU_g*r.y)*s;vY_g=w.y;vC_g=r;vS_g.w=a;vec4 m=viewMatrix*w;vZ_g=-m.z;POSITION=projectionMatrix*m;}
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float r=length(vC_g);if(r>1.0){discard;}float k=vS_g.x,s=vS_g.y*61.0;vec2 q=vC_g*1.25+s;float n=fbm(q*1.5+vec2(0.0,-t_g*0.5)),m=fbm(q*4.3+vec2(0.0,-t_g*0.8)),d=(1.0-r)*1.25+(n-0.47)*2.5+(m-0.47)*0.9-0.18-k*0.85;float al=smoothstep(0.0,0.55,d);vec2 g=vC_g+vec2(fbm(q*1.5+vec2(0.35,-t_g*0.5))-n,fbm(q*1.5+vec2(0.0,0.35-t_g*0.5))-n)*-3.4;vec3 N=normalize(vR_g*g.x+vU_g*g.y+cross(vR_g,vU_g)*(0.35+sqrt(max(0.0,1.0-r*r))));float l=smoothstep(-0.35,0.95,dot(N,fsun_)),st=step(1.5,vS_g.z);vec3 b=vS_g.z<0.5?duC_g:vec3(0.80,0.90,0.92);vec3 c=b*(amb_g*(0.55+0.45*N.y)+sun_col*l*0.8);c=mix(c,c*0.62,smoothstep(0.5,0.0,d)*0.0+smoothstep(0.55,0.3,n)*0.5);c+=vec3(1.0,0.36,0.06)*(st*0.55+(1.0-st)*0.30*exp(-max(0.0,t_g-0.62)*2.0))*smoothstep(1.7,0.0,vY_g)*smoothstep(0.3,-0.6,N.y);
    al*=smoothstep(0.0,0.07,k)*(1.0-k*k)*(vS_g.z<0.5?0.92:vS_g.z<1.5?0.62:0.52)*smoothstep(-0.05,0.55,vY_g)*thin(fragc_,vZ_g)*smoothstep(1.5,7.0,vZ_g);if(al<0.004){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
