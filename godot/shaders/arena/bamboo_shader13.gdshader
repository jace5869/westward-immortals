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
u_g=uv*2.0-1.0;vec3 o=instanceMatrix[3].xyz;float k=fract(o.x*7.13+o.z*3.71),q=k*40.0;h_g=k;o+=vec3(sin(TIME*0.5+q)+sin(TIME*0.23+q*2.0)*0.8,sin(TIME*0.61+q*3.0)*0.4,cos(TIME*0.43+q)+sin(TIME*0.31+q)*0.7)*0.75;b_g=pow(max(0.0,sin(TIME*(0.8+k)+q*5.0)),2.0);vec4 v=viewMatrix*vec4(o,1.0);float s=max(0.055,-v.z*0.0032);v.xy+=u_g*s*(0.7+b_g);b_g*=smoothstep(0.8,3.0,-v.z);POSITION=projectionMatrix*v;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=dot(u_g,u_g);float a=exp(-r*5.0)*0.5+smoothstep(0.12,0.0,r)*1.6;FC=vec4(mix(vec3(0.75,1.0,0.22),vec3(0.35,1.0,0.6),step(0.7,h_g))*a*b_g*smoothstep(1.0,0.6,r)*1.7,0.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
