shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the hell arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform float px_g;
varying vec3 eye_;
varying float k_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec3 p=position;float s=p.x*3.7+p.z*1.9;p.x+=sin(TIME*0.5+s)*0.15;vec4 m=viewMatrix*vec4(p,1.0);k_g=(0.7+0.3*sin(TIME*3.0+s))*exp(m.z*0.0062);POINT_SIZE=clamp(-projectionMatrix[1][1]*px_g*0.42/m.z,1.6,16.0);POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=length(POINT_COORD*2.0-1.0);float a=pow(max(0.0,1.0-r),1.6)*k_g;FC=vec4(vec3(0.42,1.15,0.72)*a*1.5,0.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
