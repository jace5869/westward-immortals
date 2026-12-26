shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back;
// made by godot/tools/gl2gd.js from the market arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D mirT_g : filter_linear_mipmap, repeat_disable;
uniform vec3 skD_g;
uniform vec3 skC_g;
uniform vec3 hor_g;
varying vec3 eye_;
varying vec3 w_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float R(vec2 p){return texture(noise_t,p*0.11+vec2(TIME*0.012,TIME*0.02)).r*0.6+texture(noise_t,p*0.37+vec2(-TIME*0.03,TIME*0.021)).r*0.4;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vec4 p=modelMatrix*vec4(position,1.0);w_g=p.xyz;POSITION=projectionMatrix*viewMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=w_g-eye_,e=normalize(v);float D=length(v);vec2 p=w_g.xz;float a=R(p),b=R(p+vec2(0.1,0.0)),c=R(p+vec2(0.0,0.1));vec3 n=normalize(vec3((a-b)*2.2,0.3,(a-c)*2.2));float nv=max(dot(-e,n),0.0),fr=0.06+0.94*pow(1.0-nv,4.0);vec4 L=texture(lamp_t,(p-lamp_box.xy)*lamp_box.zw);vec2 q=FRAGCOORD.xy*(1.0/VIEWPORT_SIZE)+n.xz*vec2(0.05,0.16)/(1.0+D*0.05);vec4 m=textureLod(mirT_g,q,0.6)*0.5+textureLod(mirT_g,q+vec2(0.0,0.012),1.6)*0.3+textureLod(mirT_g,q-vec2(0.0,0.014),1.6)*0.2;
      vec3 o=vec3(0.003,0.013,0.02)+hor_g*fr*0.3*(1.0-m.a*0.85)+L.rgb*L.rgb*0.24*vec3(0.55,0.8,0.8)+m.rgb*fr;o+=skC_g*pow(max(dot(reflect(e,n),skD_g),0.0),260.0)*3.0;FC=vec4(haze(o,w_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
