shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the flame arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec3 u_g;
varying float dd_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 hot(float h){h=clamp(h,0.0,1.0);return mix(mix(vec3(0.10,0.006,0.002),vec3(1.5,0.20,0.012),smoothstep(0.0,0.5,h)),vec3(3.3,1.25,0.20),smoothstep(0.45,1.0,h));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec3 c=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);u_g=vec3(uv,fract(c.x*0.37+c.z*0.71));vec3 r=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0]));vec3 w=c+r*position.x*sx+vec3(0.0,position.y*sy,0.0);dd_g=length(w-eye_);POSITION=projectionMatrix*viewMatrix*vec4(w,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float x=u_g.x*2.0-1.0,y=u_g.y,s=u_g.z*7.0;float n=texture(noise_t,vec2(x*0.16+s,y*0.20-TIME*0.16)).r,m=texture(noise_t,vec2(x*0.36+s*2.0+n*0.2,y*0.46-TIME*0.34)).r;float v=n*0.75+m*0.45;x+=(n-0.5)*y*1.5;float b=1.0-abs(x)*(1.15+y*0.7)-y*0.62+(v-0.6)*(1.1+y*1.7);b*=smoothstep(0.0,0.10,y)*smoothstep(1.0,0.75,y);float a=smoothstep(0.08,0.5,b);FC=vec4(hot(b*1.25)*a*0.62*exp(-dd_g*0.004),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
