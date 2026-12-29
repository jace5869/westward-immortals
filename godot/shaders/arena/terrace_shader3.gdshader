shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, depth_draw_never;
// made by godot/tools/gl2gd.js from the terrace arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec3 c_g;
uniform vec3 f_g;
uniform vec2 sz_g;
varying vec3 eye_;
varying vec2 u_g;
varying vec4 hc_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;vec4 p=modelMatrix*vec4(position,1.0);hc_g=hazeV(p.xyz);POSITION=projectionMatrix*viewMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float v=1.0-u_g.y;float x=u_g.x*sz_g.x,y=v*sz_g.y;float a=fbm(vec2(x*1.9,sqrt(y+0.4)*2.2-TIME*1.9)),b=fbm(vec2(x*4.6+7.0,sqrt(y+0.4)*4.0-TIME*3.1));float s=a*0.6+b*0.5;float e=smoothstep(0.0,0.14,u_g.x+(b-0.5)*0.12)*smoothstep(1.0,0.86,u_g.x+(a-0.5)*0.12);float al=smoothstep(0.3,0.66,s+0.12-v*0.12)*e;vec3 k=mix(c_g*0.62,f_g,smoothstep(0.42,0.72,s)+v*0.2);FC=vec4(mix(k,hc_g.rgb,hc_g.a),al*0.92*smoothstep(1.0,0.93,v));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
