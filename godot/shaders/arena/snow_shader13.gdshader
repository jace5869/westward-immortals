shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the snow arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec3 w_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec4 k=instanceMatrix[3];float a=TIME*k.w*0.0+TIME*(0.16+0.05*fract(k.x*7.3))+k.x*2.4,r=7.0+k.z*13.0;vec3 c=vec3(k.x*6.0-8.0,k.y,-46.0+k.z*16.0);float f=sin(TIME*(6.0+k.z*2.0)+k.x*9.0)*smoothstep(-0.2,0.6,sin(TIME*0.7+k.x*5.0));vec3 p=position;p.y+=abs(p.x)*f*0.75+abs(p.x)*0.12;float s=sin(-a),o=cos(-a);p=vec3(p.x*o+p.z*s,p.y,p.z*o-p.x*s);p=p*0.85+c+vec3(cos(a)*r,sin(TIME*0.4+k.x*3.0)*2.0,sin(a)*r);w_g=p;POSITION=projectionMatrix*viewMatrix*vec4(p,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
FC=vec4(haze(vec3(0.018,0.02,0.035),w_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
