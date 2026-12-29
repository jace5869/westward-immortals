shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the palace arena (jelly): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;

varying vec3 eye_;
varying vec4 c_g;
varying vec3 n_g;
varying vec3 v_g;
varying vec2 k_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 kk = CUSTOM1.xy; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iC = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
float a=TIME*1.5+iC.w,s=sin(a),j=smoothstep(0.2,1.0,kk.y);vec3 p=position;if(kk.x<0.5){p.xz*=1.0+s*0.13*j;p.y=p.y*(1.0-s*0.1)-j*s*0.08;}else{p.xz*=1.0+s*0.1*(1.0-kk.y);p.x+=sin(TIME*0.9+kk.y*4.0+iC.w+position.z*3.0)*0.3*kk.y;p.z+=cos(TIME*0.8+kk.y*3.5+position.x*3.0)*0.3*kk.y;}p*=iA.w;p+=iA.xyz+vec3(sin(TIME*0.11+iC.w)*1.4,sin(TIME*0.32+iC.w)*0.7+s*0.12,cos(TIME*0.13+iC.w)*1.4);vec4 m=viewMatrix*vec4(p,1.0);n_g=mat3(viewMatrix)*normalize(vec3(position.x,position.y+0.1,position.z));v_g=-m.xyz;c_g=iC;k_g=kk;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float d=length(v_g),f=1.0-abs(dot(normalize(n_g),normalize(v_g)));float a=k_g.x<0.5?(0.10+pow(f,2.2)*0.8+smoothstep(0.45,0.0,k_g.y)*0.12+smoothstep(0.93,1.0,k_g.y)*0.5):(0.30*(1.0-k_g.y));a*=exp(-d*0.022)*smoothstep(0.8,3.0,d);FC=vec4(c_g.rgb*a,a*0.4);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
