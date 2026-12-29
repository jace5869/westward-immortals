shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the snow arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec3 skD_g;
uniform vec3 skC_g;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying float ph_g;
varying float dz_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;ph_g=0.0;vec4 p=vec4(position,1.0);
p=modelMatrix*p;w_g=p.xyz;p=viewMatrix*p;dz_g=-p.z;POSITION=projectionMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float x=u_g.x,v=u_g.y;float r=fbm(vec2(x*2.3+TIME*0.045,TIME*0.02))*0.55+fbm(vec2(x*8.5-TIME*0.09,3.0))*0.45;float s=n2(vec2(x*46.0+TIME*0.4,1.0))*0.35+0.65;float g=smoothstep(0.36,0.72,r)*s;float e=smoothstep(0.0,0.05,v)*exp(-v*3.1)*(1.0-smoothstep(0.75,1.0,v));e+=smoothstep(0.0,0.035,v)*exp(-v*17.0)*0.9;vec3 c=mix(vec3(0.10,1.0,0.52),vec3(0.10,0.55,0.78),smoothstep(0.08,0.4,v));c=mix(c,vec3(0.50,0.20,0.78),smoothstep(0.35,0.85,v));float ed=smoothstep(0.0,0.5,x)*smoothstep(0.0,0.8,9.92-x);FC=vec4(c*g*e*ed*2.5,1.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
