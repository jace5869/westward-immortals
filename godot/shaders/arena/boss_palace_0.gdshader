shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the palace boss: do not edit here
#include "../fighter.gdshaderinc"
uniform vec3 c_g;
uniform float k_g;
varying vec3 eye_;
varying vec3 n_g;
varying vec3 v_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; posed(position, normal, CUSTOM1, CUSTOM2, pose.xyz); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec4 m=modelViewMatrix*vec4(position,1.0);n_g=normalize(normalMatrix*normal);v_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float f=abs(dot(normalize(n_g),normalize(v_g)));FC=vec4(c_g*pow(f,3.2)*0.85*k_g,1.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
