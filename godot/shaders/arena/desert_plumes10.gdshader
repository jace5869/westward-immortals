shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, depth_draw_never;
// made by godot/tools/gl2gd.js from the desert arena (plumes): do not edit here
#include "../common.gdshaderinc"
uniform float gale_g;
uniform vec3 col_g;
uniform vec3 sD_g;
uniform vec3 sC_g;
varying vec3 eye_;
varying vec3 w_g;
varying vec2 u_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float N(vec2 p){return texture(noise_t,p).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 uv2 = CUSTOM1.xy; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec4 p=modelMatrix*vec4(position,1.0);w_g=p.xyz;u_g=uv;POSITION=projectionMatrix*viewMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=w_g-eye_;float D=length(v);v/=D;vec2 q=vec2(w_g.x*0.99+w_g.z*0.15,w_g.z*0.99-w_g.x*0.15);float a=N(vec2(q.x*0.016-TIME*0.12,q.y*0.026)),b=N(vec2(q.x*0.04-TIME*0.27,q.y*0.075+a*0.12)),g=N(vec2(q.y*0.013-TIME*0.02,0.4+TIME*0.011));float s=smoothstep(0.3,0.95,a*0.62+b*0.5)*smoothstep(0.34-gale_g*0.3,0.6-gale_g*0.2,g);float e=pow(max(0.0,1.0-u_g.y),1.5)*smoothstep(0.0,0.06,u_g.y);float al=s*e*u_g.x*(1.05+0.3*gale_g)*smoothstep(2.0,7.0,D)*smoothstep(260.0,120.0,D);if(al<0.008){discard;}float bk=pow(max(dot(v,sD_g),0.0),3.0);FC=vec4(haze(mix(col_g,vec3(1.0),0.45)*(sC_g*(0.4+0.9*bk)+vec3(0.14,0.16,0.22)),w_g),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
