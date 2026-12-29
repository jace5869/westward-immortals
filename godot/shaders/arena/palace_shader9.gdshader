shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the palace arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D map_g : filter_linear_mipmap, repeat_enable;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 n_g;
varying vec3 v_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;vec4 m=modelViewMatrix*vec4(position,1.0);n_g=normalMatrix*normal;v_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float h=u_g.y*58.0,f=abs(dot(normalize(n_g),normalize(v_g))),d=length(v_g);float s=texture(noise_t,vec2(u_g.x*3.0,h*0.02-TIME*0.05)).r,c=texture(map_g,vec2(u_g.x*3.0,fract(h*0.052-TIME*0.012))).r*(FRONT_FACING?1.0:0.35);float hoop=smoothstep(0.16,0.0,abs(fract(h*0.0862-TIME*0.02)-0.5)*11.6-0.0);float a=(0.16+0.5*pow(1.0-f,2.0)+smoothstep(0.45,0.8,s)*0.35)*0.55+c*1.05+hoop*0.5;a*=smoothstep(0.0,0.02,u_g.y)*pow(1.0-u_g.y,1.3)*exp(-d*0.005);FC=vec4(vec3(1.0,0.60,0.17)*a*1.5,min(a*0.75,0.85));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
