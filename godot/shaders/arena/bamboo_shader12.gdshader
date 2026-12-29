shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the bamboo arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec2 u_g;
varying float b_g;
varying float h_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv*2.0-1.0;vec3 o=instanceMatrix[3].xyz;float k=fract(o.x*5.31+o.z*9.17);h_g=k;float f=fract(TIME*(0.13+0.08*k)+k*7.0),g=fract(TIME*0.041+k*3.0);b_g=smoothstep(0.0,0.02,abs(f-0.5)-0.012)*smoothstep(0.0,0.03,abs(f-0.56)-0.01)*smoothstep(0.0,0.05,g)*smoothstep(0.8,0.75,g);vec4 v=viewMatrix*vec4(o,1.0);b_g*=smoothstep(5.5,9.0,-v.z);v.xy+=u_g*vec2(0.3,0.15)*length(instanceMatrix[0].xyz)*max(1.0,-v.z*0.05);POSITION=projectionMatrix*v;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec2 p=vec2(abs(u_g.x)-0.5,u_g.y*0.5);p.y-=p.x*0.22;float e=length(vec2(p.x/0.26,p.y/(0.15*b_g+0.001)));float a=smoothstep(1.0,0.62,e)*(1.0-0.85*smoothstep(0.22,0.1,abs(p.x)/0.26))+exp(-dot(p,p)*26.0)*0.16;FC=vec4(mix(vec3(1.0,0.72,0.2),vec3(0.72,1.0,0.4),step(0.6,h_g))*a*step(0.05,b_g)*1.5,0.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
