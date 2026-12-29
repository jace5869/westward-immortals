shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the webs arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying float a_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 k = CUSTOM1.xy; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec4 q=viewMatrix*vec4(position,1.0);POSITION=projectionMatrix*q;vec2 c=POSITION.xy/POSITION.w;float s=470.0*k.x/-q.z;POINT_SIZE=clamp(s,1.5,7.0);a_g=smoothstep(0.22,0.62,length(c*vec2(1.0,0.8)-vec2(0.0,0.1)))*step(0.06,fract(TIME*0.21+k.y*7.0))*smoothstep(0.0,0.25,sin(TIME*0.3+k.y*60.0)+0.75)*min(1.0,s/1.6)*exp(q.z*0.016);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec2 c=POINT_COORD*2.0-1.0;float d=dot(c,c);if(d>1.0||a_g<0.01){discard;}FC=vec4(vec3(1.7,1.0,0.32)*(1.0-d)*a_g,1.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
