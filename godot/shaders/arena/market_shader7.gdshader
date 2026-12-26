shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the market arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;

varying vec3 eye_;
varying float h_g;
varying vec3 w_g;
varying float f_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 ia = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
h_g=position.y/0.8+0.5;float sp=0.55+fract(ia.z*7.3)*0.5,H=62.0,y=mod(ia.z*H+TIME*sp,H);f_g=smoothstep(0.0,6.0,y)*smoothstep(H,H-16.0,y);vec3 p=position*ia.w*(0.3+0.7*f_g);float a=sin(TIME*0.6+ia.z*40.0)*0.1;p.x+=p.y*a;p+=vec3(ia.x+sin(TIME*0.13+ia.z*30.0)*3.0+y*0.1,7.0+y,ia.y+cos(TIME*0.11+ia.z*50.0)*2.0);w_g=p;POSITION=projectionMatrix*viewMatrix*vec4(p,1.0);f_g*=0.85+0.15*sin(TIME*7.0+ia.z*90.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float b=1.0-h_g;vec3 c=mix(vec3(1.5,0.34,0.05),vec3(3.6,1.7,0.5),b*b)*(0.35+0.65*f_g);FC=vec4(mix(c,haze(c,w_g),0.6),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
