shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_add, depth_draw_never;
// made by godot/tools/gl2gd.js from the flame boss: do not edit here
#include "../fighter.gdshaderinc"
uniform vec3 uFlare_g;
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vB_g;
varying vec2 vF_g;
varying float vG_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float bh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 fl = vec4(CUSTOM3.x, CUSTOM3.y, CUSTOM3.z, CUSTOM3.w); vec3 fd = vec3(CUSTOM0.x, CUSTOM0.y, CUSTOM0.z); vec3 fb = vec3(CUSTOM0.w, UV2.x, UV2.y); posed(position, normal, CUSTOM1, CUSTOM2, pose.xyz); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;


          vec3 objectNormal=normal;

          float t=fl.x, sc=fl.z<0.5?uFlare_g.x:fl.z<1.5?uFlare_g.y:uFlare_g.z; vG_g=fl.z;
          vec3 transformed=fb+(position-fb)*sc*(1.0+0.14*sin(TIME*9.0+fl.y*3.0)*t);
          transformed+=fd*(sin(TIME*7.0+fl.y+t*5.0)*0.6+sin(TIME*11.3+fl.y*1.7+t*9.0)*0.4)*t*t*fl.w*sc;
          vB_g=transformed; vF_g=vec2(t,fl.y);

          vec4 mv=modelViewMatrix*vec4(transformed,1.0); vN_g=normalMatrix*objectNormal; vV_g=-mv.xyz; POSITION=projectionMatrix*mv; 
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
 float t=vF_g.x, ndv=abs(dot(normalize(vN_g),normalize(vV_g))), n=bn(vB_g*5.0-vec3(0.0,TIME*2.6,0.0)+vF_g.y)*0.65+bn(vB_g*13.0-vec3(0.0,TIME*4.0,0.0))*0.35;
          float a=smoothstep(0.05,0.75,ndv)*(1.0-smoothstep(0.5,1.0,t+(n-0.5)*0.7))*smoothstep(0.0,0.1,t);
          vec3 c=mix(vec3(1.0,0.8,0.36)*1.5,vec3(1.0,0.34,0.05)*1.3,smoothstep(0.0,0.5,t+(n-0.5)*0.3)); c=mix(c,vec3(0.75,0.07,0.02),smoothstep(0.5,1.0,t));
          FC=vec4(c,a*1.0*(1.0-state.y)*(vG_g<0.5?0.42:0.6)); 
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
