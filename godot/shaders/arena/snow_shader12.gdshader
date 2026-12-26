shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, depth_draw_never;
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
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;ph_g=0.0;vec4 p=vec4(position,1.0);
ph_g=fract(instanceMatrix[3].x*0.371+instanceMatrix[3].z*0.173);p=instanceMatrix*p;
p=modelMatrix*p;w_g=p.xyz;p=viewMatrix*p;dz_g=-p.z;POSITION=projectionMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float v=u_g.y;float n=fbm(vec2(u_g.x*1.6+ph_g*7.0+v*0.5,v*2.4-TIME*0.32))*0.6+fbm(vec2(u_g.x*3.6,v*5.0-TIME*0.6+ph_g*3.0))*0.45;float e=smoothstep(0.0,0.3,u_g.x)*smoothstep(1.0,0.7,u_g.x)*smoothstep(0.0,0.08,v)*pow(max(0.0,1.0-v),1.2);FC=vec4(haze(mix(vec3(0.30,0.33,0.46),skC_g*0.55,0.35),w_g),smoothstep(0.3,0.75,n)*e*0.55*smoothstep(0.8,4.0,dz_g));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
