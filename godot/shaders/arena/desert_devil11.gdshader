shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, depth_draw_never;
// made by godot/tools/gl2gd.js from the desert arena (devil): do not edit here
#include "../common.gdshaderinc"
uniform float gale_g;
uniform vec3 col_g;
uniform vec3 sD_g;
uniform vec3 sC_g;
varying vec3 eye_;
varying vec3 w_g;
varying vec2 u_g;
varying vec2 nr_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float N(vec2 p){return texture(noise_t,p).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;nr_g=normalize(position.xz);float y=position.y+0.5,r=mix(0.8,6.5,pow(y,1.7))*(1.0+0.12*sin(y*14.0-TIME*3.0));vec3 p=vec3(position.x*r+sin(y*3.2+TIME*0.8)*y*3.5,y*40.0,position.z*r+cos(y*2.7+TIME*0.6)*y*3.0);vec4 q=modelMatrix*vec4(p,1.0);w_g=q.xyz;POSITION=projectionMatrix*viewMatrix*q;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=w_g-eye_;float D=length(v);v/=D;vec2 q=vec2(w_g.x*0.99+w_g.z*0.15,w_g.z*0.99-w_g.x*0.15);float a=N(vec2(u_g.x*2.0-TIME*0.55+u_g.y*0.9,u_g.y*0.8-TIME*0.2)),b=N(vec2(u_g.x*5.0-TIME*1.1+u_g.y*2.0,u_g.y*2.2-TIME*0.5));float al=smoothstep(0.36,0.85,a*0.6+b*0.5)*pow(max(0.0,1.0-u_g.y),0.9)*smoothstep(0.0,0.04,u_g.y)*0.7*(0.3+0.7*abs(dot(normalize(vec3(nr_g.x,0.0,nr_g.y)),v)));if(al<0.01){discard;}FC=vec4(haze(mix(col_g,vec3(1.0),0.2)*(sC_g*(0.2+0.3*max(0.0,dot(vec3(nr_g.x,0.0,nr_g.y),sD_g)))+vec3(0.12,0.13,0.18)),w_g),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
