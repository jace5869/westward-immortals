shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, depth_draw_never;
// made by godot/tools/gl2gd.js from the bamboo arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec2 l_g;
varying vec3 d_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 lv = CUSTOM1.xy; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
l_g=lv;d_g=position;POSITION=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=normalize(d_g);float s=pow(max(dot(v,hz2.xyz),0.0),hz1.w);vec3 hzQ=hz0.rgb+hz1.rgb*s;float e=clamp(d_g.y/18.0,0.0,1.0);FC=vec4(mix(hzQ,hzQ*vec3(0.30,0.42,0.46),(0.35+0.2*l_g.x)*smoothstep(-0.1,0.75,e+0.12*l_g.x)),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
