shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the bamboo arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec3 sd_g;
uniform vec3 sc_g;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying float k_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;vec4 o=instanceMatrix*vec4(0.0,0.0,0.0,1.0);vec3 s=normalize(cross(sd_g,eye_-o.xyz));w_g=o.xyz+sd_g*uv.y*length(instanceMatrix[1].xyz)+s*(uv.x-0.5)*length(instanceMatrix[0].xyz);k_g=fract(o.x*0.37+o.z*0.61);POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float x=u_g.x*2.0-1.0;float s=fbm(vec2(u_g.x*5.0+k_g*40.0,u_g.y*0.35+TIME*0.012)),e=(1.0-x*x);e*=e;float d=length(eye_-w_g);float a=e*smoothstep(0.32,0.7,s)*smoothstep(0.0,0.1,u_g.y)*smoothstep(1.0,0.3,u_g.y)*smoothstep(3.5,10.0,d)*(0.75+0.25*sin(TIME*0.35+k_g*30.0));FC=vec4(sc_g*vec3(0.78,1.0,1.0)*a*0.15,0.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
