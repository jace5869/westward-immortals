shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform float t_g;
uniform vec4 o_g;
uniform float amb_g;
uniform vec3 skyC_g;
uniform vec3 dusC_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vW_g;
varying float vZ_g;
varying float vK_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float thin(inout vec4 fragc_,float z){float k=smoothstep(0.9,4.6,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float b0=iB.y,g=t_g-b0,h=max(0.0,t_g-0.62);vec3 dir=vec3(sin(iA.x),0.0,cos(iA.x));float k=1.0-exp(-9.0*max(g,0.0));vec3 c=vec3(0.0,iA.z,2.6)+dir*mix(1.8,iA.y+0.7,k);c.y+=(sin(t_g*7.0+iA.w*40.0)*0.05-0.5*max(0.0,g))*k;vec3 v=dir*vec3(1.6,1.0,1.6)*(4.0+iB.z*7.0)+vec3(sign(dir.x)*3.0,3.0+iB.w*6.5,3.0);c+=v*h*vec3(1.0)-vec3(0.0,11.0,0.0)*h*h;
    float s=iB.x*smoothstep(0.0,0.10,g)*(1.0-smoothstep(0.45,1.05,h))*(1.0-0.62*smoothstep(0.0,0.16,h));if(c.y<0.02)s=0.0;vec3 n=normalize(position),q=n*(1.0+0.16*sin(n.y*3.0+t_g*13.0+iA.w*30.0)+0.10*sin(n.x*4.0-t_g*17.0+iA.w*50.0))*s;vec3 e=h>0.0?normalize(v-vec3(0.0,22.0*h,0.0)):vec3(0.0,1.0,0.0);q+=e*dot(q,e)*(h>0.0?0.55:0.25);vec4 w=modelMatrix*vec4(c+q,1.0);vW_g=w.xyz;vN_g=normalize(mat3(modelMatrix)*n);vK_g=1.0;vec4 m=viewMatrix*w;vZ_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 N=normalize(vN_g),V=normalize(eye_-vW_g),R=reflect(-V,N);float f=pow(1.0-max(0.0,dot(N,V)),2.6),s=pow(max(0.0,dot(R,fsun_)),90.0);vec3 c=mix(skyC_g*vec3(0.30,0.55,0.60),vec3(0.02,0.09,0.11),smoothstep(-0.7,0.75,N.y))*(amb_g+0.45*sun_col);c=mix(c,mix(vec3(0.12,0.14,0.13),skyC_g*1.25,smoothstep(-0.25,0.45,R.y))*(amb_g+0.4*sun_col),0.12+0.8*f);c+=sun_col*s*7.0+vec3(1.0,0.5,0.12)*pow(max(0.0,1.0-abs(N.y+0.1)),3.0)*0.10;float al=clamp(0.66+0.4*f+s,0.0,1.0)*thin(fragc_,vZ_g);if(al<0.01){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
