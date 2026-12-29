shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the webs arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec3 w_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
const vec3 S=vec3(0.4497,0.7995,-0.3967),F=vec3(11.0,0.0,1.0),X=vec3(0.6616,0.0,0.7499),Y=vec3(0.5995,-0.5996,-0.5290);
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec4 p=modelMatrix*vec4(position,1.0);w_g=p.xyz;POSITION=projectionMatrix*viewMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 o=eye_,r=normalize(w_g-o);vec3 q=o-F;vec2 a=vec2(dot(q,X),dot(q,Y)),b=vec2(dot(r,X),dot(r,Y));float A=dot(b,b),B=dot(a,b),C=dot(a,a)-44.0;float D=B*B-A*C;if(D<=0.0){discard;}D=sqrt(D);float t0=max(0.0,(-B-D)/A),t1=(-B+D)/A;if(r.y<0.0)t1=min(t1,-o.y/r.y);if(t1<=t0){discard;}float s=0.0;const float n=3.0;for(float i=0.0;i<n;i++){vec2 c=(a+b*mix(t0,t1,(i+0.5)/n))/6.63;float l=length(c),e=texture(noise_t,c*0.33+0.31).r*0.65+texture(noise_t,c*1.1).r*0.35;s+=smoothstep(1.0,0.5,l+(e-0.5)*0.5)*(0.25+1.6*smoothstep(0.42,0.72,e));}
    float y=(o+r*mix(t0,t1,0.5)).y;s*=(t1-t0)/n;float k=(1.0-exp(-s*0.055))*smoothstep(38.0,24.0,y)*smoothstep(6.0,10.5,length(a))*exp(-t0*0.007);k*=0.86+0.28*texture(noise_t,vec2(y*0.03-TIME*0.006,TIME*0.004+dot(r,X))).r;FC=vec4(vec3(0.62,0.80,0.86)*k,1.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
