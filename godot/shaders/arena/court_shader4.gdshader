shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the court arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform float p_g;
uniform float a_g;
uniform float sd_g;
uniform vec3 c1_g;
uniform vec3 c2_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vP_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec2 pol(vec2 u){vec2 q=u*2.0-1.0;return vec2(length(q),atan(q.y,q.x));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vUv_g=uv;vP_g=position;vec4 m=modelViewMatrix*vec4(position,1.0);vN_g=normalize(normalMatrix*normal);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float y=vUv_g.y;float x=vUv_g.x+y*1.4-TIME*1.5+sd_g;float n=fbm(vec2(x*8.0,y*5.0-TIME*0.8)),m=n2(vec2(x*22.0,y*16.0));float s=smoothstep(0.36,0.72,n*0.8+m*0.3);float fr=1.0-pow(abs(dot(normalize(vN_g),normalize(vV_g))),2.0)*0.55;float al=s*fr*smoothstep(0.0,0.12,y)*smoothstep(1.0,0.75,y)*smoothstep(0.0,0.12,p_g)*smoothstep(1.0,0.82,p_g);vec3 c=mix(c2_g,c1_g,m*0.7+s*0.4); al*=a_g;al=clamp(al,0.0,1.0)*smoothstep(0.6,3.4,vV_g.z);if(wiF_g.w>0.0&&vV_g.z<wiF_g.w)al*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((FRAGCOORD.xy-wiF_g.xy)/wiF_g.z)));if(al<0.004){discard;}float mx=max(c.r,max(c.g,c.b));c*=1.6/max(1.6,mx);FC=vec4(c*al,al*0.68);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
