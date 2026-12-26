shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, depth_draw_never;
// made by godot/tools/gl2gd.js from the palace arena (bubbles): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;

varying vec3 eye_;
varying vec2 u_g;
varying float a_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
float k=fract(iA.w+TIME*0.085),h=k*17.0,s=(0.05+0.1*fract(iA.w*37.0))*(0.6+k);vec3 p=iA.xyz+vec3(sin(h*1.1+iA.w*40.0)*0.22*(1.0+k*2.0),h,cos(h*0.9+iA.w*31.0)*0.22*(1.0+k*2.0));vec4 m=viewMatrix*vec4(p,1.0);m.xy+=position.xy*s*vec2(1.0+0.12*sin(TIME*9.0+iA.w*50.0),1.0);u_g=position.xy;a_g=smoothstep(0.0,0.05,k)*smoothstep(1.0,0.75,k)*exp(m.z*0.03);POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=length(u_g);if(r>1.0){discard;}float e=smoothstep(0.55,0.97,r)*smoothstep(1.0,0.93,r),h=smoothstep(0.34,0.1,length(u_g-vec2(-0.36,0.42))),b=smoothstep(0.5,0.0,length(u_g-vec2(0.3,-0.4)));FC=vec4(mix(vec3(0.55,0.9,0.92),vec3(1.0),h)*(1.0+h),(e*0.7+h*0.9+b*0.12+0.05)*a_g);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
