shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the palace arena (current): do not edit here
#include "../common.gdshaderinc"
uniform vec3 sd_g;
varying vec3 eye_;
varying vec3 u_g;
varying vec3 w_g;
varying vec3 n_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 P(float a,float e,float r){float i=r*1.7,R=23.1+mod(r*1.61,3.5)+0.5*sin(a*3.0+i+TIME*0.3)+0.22*sin(a*8.0-TIME*0.9+i),y=0.62+0.34*sin(a*4.0-TIME*0.8+i*2.0)+0.16*sin(a*11.0-TIME*1.5+i),f=a*6.0+sin(a*5.0+i)*1.4-TIME*0.7+i,W=0.16+0.1*sin(a*7.0+i*3.0-TIME*0.5);return vec3(sin(a)*(R+e*W*cos(f)),max(y+e*W*sin(f),0.05),cos(a)*(R+e*W*cos(f)));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
float a=position.x,e=position.y,r=position.z;w_g=P(a,e,r);n_g=cross(P(a+0.01,e,r)-w_g,P(a,e+0.1,r)-w_g);u_g=vec3(a,e,r);POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float x=u_g.x*24.8,s=texture(noise_t,vec2(x*0.0577-TIME*0.16,u_g.y*0.21+u_g.z*0.37)).r,b=smoothstep(0.36,0.6,texture(noise_t,vec2(u_g.x*0.477-TIME*0.045,u_g.z*0.21)).r);vec3 v=eye_-w_g;float d=length(v);v/=d;vec3 N=normalize(n_g);float sp=pow(abs(dot(N,normalize(v+sd_g))),18.0),k=abs(u_g.y),e=smoothstep(0.62,0.9,k)*(1.0-smoothstep(0.93,1.0,k));float a=b*(0.10*(1.0-k*k)+0.5*smoothstep(0.5,0.75,s)*(1.0-k)+0.62*e*(0.45+s)+0.5*sp);a*=smoothstep(1.0,3.5,d)*exp(-d*0.018);FC=vec4(mix(vec3(0.14,0.66,0.80),vec3(0.80,1.0,1.0),clamp(s*e+sp,0.0,1.0))*a,a*0.35);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
