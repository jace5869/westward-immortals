shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_front, depth_draw_never;
// made by godot/tools/gl2gd.js from the palace arena (sky): do not edit here
#include "../common.gdshaderinc"
uniform float surge_g;
uniform float ds_g;
uniform vec3 top_g;
uniform vec3 mid_g;
uniform vec3 sd_g;
uniform vec3 sc_g;
uniform sampler2D caT_g : filter_linear_mipmap, repeat_enable;
varying vec3 eye_;
varying vec3 d_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat2 mat2_(float a__, float b__, float c__, float d__) { return mat2(vec2(a__, b__), vec2(c__, d__)); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
d_g=normalize(position);POSITION=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=normalize(d_g);float y=v.y,s=max(dot(v,sd_g),0.0);vec3 hzQ=hz0.rgb+hz1.rgb*pow(s,hz1.w),c=hzQ;
      if(y>0.0){vec2 p=v.xz/(y+0.05)*5.5;float a=texture(caT_g,p*0.105+TIME*vec2(0.006,0.004)).r,b=texture(caT_g,mat2_(0.8,-0.6,0.6,0.8)*p*0.071-TIME*vec2(0.005,-0.007)).r,g=texture(caT_g,p*0.02+TIME*0.002).g,e=min(a,b);
        float o=smoothstep(0.07,0.46,y),w=e*e*9.0;vec3 T=mix(top_g,vec3(0.9,0.42,0.3),surge_g*0.6);c=mix(hzQ,mid_g,smoothstep(0.0,0.42,y)*0.85);c=mix(c,T,smoothstep(0.34,1.0,y)*0.6);
        c*=mix(1.0,0.66+0.6*w,o);c+=sc_g*(w*(0.05+1.1*pow(s,8.0))+0.1*g*pow(s,3.0))*o;
        float q=max(dot(normalize(v+vec3(a-0.4,0.0,b-0.4)*0.18),sd_g),0.0);c+=sc_g*o*(pow(s,6.0)*0.22+pow(q,34.0)*0.6+pow(q,220.0)*4.0*ds_g);}
      FC=vec4(c,1.245);
ALBEDO=max(FC.rgb,vec3(0.0));
}
