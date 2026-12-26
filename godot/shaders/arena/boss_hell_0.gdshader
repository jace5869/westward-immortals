shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the hell boss: do not edit here
#include "../fighter.gdshaderinc"
uniform vec3 uP_g;
varying vec3 eye_;
varying vec2 vU_g;
varying vec3 vD_g;
varying float vR_g;
varying float vP_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 aB = vec3(CUSTOM3.x, CUSTOM3.y, CUSTOM3.z); vec3 aD = vec3(CUSTOM3.w, CUSTOM0.x, CUSTOM0.y); posed(position, normal, CUSTOM1, CUSTOM2, pose.xyz); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
 float pw=aD.x<0.5?uP_g.x:aD.x<1.5?uP_g.y:uP_g.z; vec3 p=aB+(position-aB)*(aD.z>0.5?0.82+0.18*min(pw,2.0):0.45+0.55*pw);
          if(aD.z<0.5){ float t=uv.y; p.x+=sin(TIME*5.2+t*6.0+aD.y*9.0)*0.022*t*(0.6+0.4*pw); p.z+=cos(TIME*4.1+t*5.0+aD.y*5.0)*0.016*t; p.y+=sin(TIME*7.0+aD.y*3.0)*0.012*t; }
          vec4 mv=modelViewMatrix*vec4(p,1.0); vR_g=aD.z>0.5?abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz))):1.0; vU_g=uv; vD_g=aD; vP_g=pw; POSITION=projectionMatrix*mv; 
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
 float a,core;
          if(vD_g.z>0.5){ float n=n2(vU_g*3.0+vec2(vD_g.y*9.0,-TIME*1.4)); a=pow(clamp(vR_g,0.0,1.0),1.4)*(0.55+0.6*n); core=a*(vD_g.x>0.5?0.5:0.95); if(vD_g.x<0.5) a*=1.5; }
          else{ float n=n2(vec2(vU_g.x*1.6+vD_g.y*13.0,vU_g.y*3.2-TIME*2.3))*0.65+n2(vec2(vU_g.x*3.1+vD_g.y*5.0,vU_g.y*7.0-TIME*3.7))*0.35; float w=1.0-vU_g.x*vU_g.x; a=w*smoothstep(1.0,0.12,vU_g.y+(n-0.5)*0.9)*smoothstep(0.0,0.1,vU_g.y)*(0.45+n*1.3); core=a*(1.0-vU_g.y); }
          a=clamp(a*min(vP_g,1.6),0.0,1.4); if(a<0.004) {discard;} vec3 c=mix(vec3(0.08,0.7,0.36),vec3(0.62,1.0,0.76),clamp(core*1.2,0.0,1.0))*(1.0+1.5*core)*(0.75+0.25*vP_g);
          FC=vec4(c*a*1.0,a*0.35*1.0); 
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
