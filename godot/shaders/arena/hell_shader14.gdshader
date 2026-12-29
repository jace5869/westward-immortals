shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the hell arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec3 c_g;
varying vec3 eye_;
varying vec3 w_g;
varying vec3 n_g;
varying vec2 u_g;
varying float k_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float hzF(vec3 w){vec3 a=vec3(0.0),b=vec3(1.0);return clamp((haze(b,w)-haze(a,w)).g,0.0,1.0);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0).xyz; vec3 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0).xyz; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;k_g=iB.z;vec3 p=position*vec3(iB.x,iB.y,iB.x);p.x+=position.y*iB.y*0.12;p.z-=position.y*iB.y*0.16;w_g=p+iA;n_g=normal;POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=normalize(eye_-w_g);vec3 m=normalize(vec3(n_g.x,0.0,n_g.z));float f=pow(max(0.0,dot(m,normalize(vec3(v.x,0.0,v.z)))),2.6);float s=fbm(vec2(u_g.x*26.0,TIME*0.05))*0.5+fbm(vec2(u_g.x*61.0,u_g.y*1.3-TIME*0.03))*0.5;float a=f*smoothstep(0.0,0.10,u_g.y)*smoothstep(1.0,0.25,u_g.y)*(0.35+1.3*smoothstep(0.35,0.7,s))*k_g*smoothstep(4.0,16.0,distance(eye_,w_g));FC=vec4(c_g*a*mix(0.35,1.0,hzF(w_g)),0.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
