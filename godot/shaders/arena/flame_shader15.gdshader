shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, depth_draw_never;
// made by godot/tools/gl2gd.js from the flame arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec3 u_g;
varying vec3 w_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec3 c=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);u_g=vec3(uv,fract(c.x*0.37+c.z*0.71));vec3 r=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0]));w_g=c+r*(position.x+position.y*position.y*0.35)*sx+vec3(0.0,position.y*sy,0.0);POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float x=u_g.x*2.0-1.0,y=u_g.y,s=u_g.z*5.0;float n=texture(noise_t,vec2(x*0.11+s,y*0.16-TIME*0.006)).r,m=texture(noise_t,vec2(x*0.3+s+n*0.2,y*0.42-TIME*0.014)).r,l=texture(noise_t,vec2(x*0.3+s+n*0.2+0.03,y*0.42-TIME*0.014-0.03)).r;float b=(0.16+y*0.62)-abs(x+(n-0.5)*0.7)+(m-0.5)*0.5;float a=smoothstep(0.0,0.34,b)*smoothstep(0.0,0.06,y)*smoothstep(1.0,0.45,y);vec3 c=mix(vec3(0.030,0.024,0.032),vec3(0.13,0.105,0.125),clamp(0.5+(m-l)*5.0,0.0,1.0));c+=vec3(1.3,0.26,0.05)*exp(-y*7.0)*(0.4+m);FC=vec4(mix(c,haze(c,w_g),0.55),a*0.82);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
