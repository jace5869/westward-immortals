shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the flame arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec3 q_g;
varying vec3 w_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
vec3 hot(float h){h=clamp(h,0.0,1.0);return mix(mix(vec3(0.10,0.006,0.002),vec3(1.5,0.20,0.012),smoothstep(0.0,0.5,h)),vec3(3.3,1.25,0.20),smoothstep(0.45,1.0,h));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
q_g=position/15.4;vec4 p=modelMatrix*vec4(position,1.0);w_g=p.xyz;POSITION=projectionMatrix*viewMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=length(q_g.xz),a=atan(q_g.x,q_g.z);float n=texture(noise_t,q_g.xz*0.34+vec2(TIME*0.012,-TIME*0.05)).r,m=texture(noise_t,q_g.xz*0.9+n*0.35-vec2(0.0,TIME*0.11)).r,k=texture(noise_t,vec2(a*0.9549,r*0.35-TIME*0.09)).r;float h=0.86-r*0.34+(n-0.5)*1.5+(m-0.5)*1.3+(k-0.5)*0.4;vec3 c=hot(h)+vec3(1.6,1.15,0.5)*smoothstep(0.85,1.4,h);FC=vec4(mix(c,haze(c,w_g),0.45),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
