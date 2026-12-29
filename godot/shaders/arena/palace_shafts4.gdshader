shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the palace arena (shafts): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec3 sd_g;
uniform vec3 c_g;
varying vec3 eye_;
varying vec4 q_g;
varying float dz_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec2 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0).xy; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec3 A=normalize(vec3(sd_g.x+iB.y,sd_g.y,sd_g.z)),f=vec3(iA.x,0.0,iA.y),w=f+A*position.y*46.0;vec3 s=normalize(cross(A,eye_-w));w+=s*position.x*iA.z*(1.0+position.y*0.7);q_g=vec4(position.x,position.y,iA.w,iB.x);vec4 m=viewMatrix*vec4(w,1.0);dz_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float e=pow(max(0.0,1.0-q_g.x*q_g.x),2.0),n=texture(noise_t,vec2(q_g.x*0.035+q_g.z,TIME*0.014+q_g.z*0.3)).r;float a=e*smoothstep(0.3,0.72,n)*smoothstep(0.0,0.05,q_g.y)*(0.3+0.7*smoothstep(0.0,0.5,q_g.y))*smoothstep(7.0,24.0,dz_g)*exp(-dz_g*0.01)*q_g.w;FC=vec4(c_g*a*0.85,a*0.4);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
