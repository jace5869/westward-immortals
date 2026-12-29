shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform float fq_g;
uniform vec3 lit_g;
uniform vec3 shade_g;
uniform vec3 gP_g;
uniform vec3 gC_g;
uniform float gR_g;
uniform float soft_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vW_g;
varying vec4 vB_g;
varying vec2 vZ_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float hh3(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh3(i),hh3(i+vec3(1,0,0)),f.x),mix(hh3(i+vec3(0,1,0)),hh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh3(i+vec3(0,0,1)),hh3(i+vec3(1,0,1)),f.x),mix(hh3(i+vec3(0,1,1)),hh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float rb(float x){x=x*2.0-1.0;return sqrt(x*x+0.035);}
float lump(inout vec4 pb,vec3 n){vec3 q=n*fq_g+pb.x*vec3(13.1,7.7,19.3);return rb(nn3(q))*0.36+rb(nn3(q*2.1+4.0))*0.10;}
float win(inout vec4 fragc_,float z){float a=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)a*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return a;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 pa = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 pb = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vec3 n=normalize(position),u=abs(n.y)<0.9?vec3(0.0,1.0,0.0):vec3(1.0,0.0,0.0),t=normalize(cross(u,n)),b=cross(n,t),n1=normalize(n+t*0.14),n2=normalize(n+b*0.14);float h=lump(pb,n);vec3 P=n*(0.74+h),A=n1*(0.74+lump(pb,n1)),B=n2*(0.74+lump(pb,n2)),N=normalize(cross(A-P,B-P));if(dot(N,n)<0.0)N=-N;vN_g=normalize(mix(n,N,0.62));vec4 w=vec4(pa.xyz+P*pa.w*vec3(1.0,0.84,1.0),1.0);vW_g=w.xyz;vB_g=pb;vec4 m=viewMatrix*w;vZ_g=vec2(-m.z,h);POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 N=normalize(vN_g),V=normalize(eye_-vW_g);float f=max(dot(N,V),0.0),w=smoothstep(-0.45,0.9,dot(N,fsun_));vec3 c=mix(shade_g,lit_g,w)*mix(0.74,1.04,smoothstep(0.09,0.34,vZ_g.y))*mix(0.74,1.05,N.y*0.5+0.5);c+=lit_g*pow(1.0-f,2.5)*max(0.0,0.35+0.65*dot(-V,fsun_))*0.4;vec3 g=gP_g-vW_g;float l=length(g);c+=gC_g*pow(max(0.0,dot(N,g/l)*0.7+0.3),1.4)/(1.0+l*l/(gR_g*gR_g))*vB_g.z;
        float n=nn3(vW_g*0.8+vB_g.x*9.0)*0.6+nn3(vW_g*2.4+vB_g.x*5.0)*0.4,al=smoothstep(0.02,0.58,f-max(0.0,n-0.38)*0.75)*vB_g.w*smoothstep(vB_g.y*1.28-0.28,vB_g.y*1.28,n)*smoothstep(-0.05,soft_g,vW_g.y)*win(fragc_,vZ_g.x);if(al<0.006){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
