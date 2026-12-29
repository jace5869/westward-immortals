shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back;
// made by godot/tools/gl2gd.js from the bamboo arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform mat4 rM_g;
uniform sampler2D rT_g : filter_linear_mipmap, repeat_disable;
varying vec3 eye_;
varying float vD_g;
varying vec3 w_g;
varying vec4 r_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float wv(vec2 p){return texture(noise_t,p*0.045+vec2(TIME*0.006,-TIME*0.004)).r*0.6+texture(noise_t,p*0.13+vec2(-TIME*0.011,TIME*0.008)).r*0.28+texture(noise_t,p*vec2(0.5,0.34)+TIME*0.014).r*0.12;}
vec2 ring(vec2 c,float s){float a=fract(TIME*0.13+s),R=a*3.4;vec2 d=w_g.xz-c;float l=length(d);return d/max(l,0.01)*sin((l-R)*13.0)*exp(-pow((l-R)*2.6,2.0))*(1.0-a)*smoothstep(0.0,0.06,a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float dep = CUSTOM1.x; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
vD_g=dep;vec4 p=modelMatrix*vec4(position,1.0);w_g=p.xyz;r_g=rM_g*p;POSITION=projectionMatrix*viewMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec2 p=w_g.xz;float h=wv(p);vec2 g=vec2(wv(p+vec2(0.16,0.0))-h,wv(p+vec2(0.0,0.16))-h)*1.7+(ring(vec2(1.6,-6.2),0.0)+ring(vec2(9.5,7.5),0.37)+ring(vec2(3.4,9.6),0.71))*0.02;vec3 v=eye_-w_g;float l=length(v),c=clamp(v.y/l,0.0,1.0);
      vec2 s=r_g.xy/r_g.w+vec2(g.x*0.16,g.y*0.34)*min(1.0,9.0/l);vec3 m=mix(texture(rT_g,clamp(s,0.002,0.998)).rgb,hz0.rgb*1.2,smoothstep(20.0,32.0,l));float F=0.05+0.9*pow(1.0-c,2.8);vec3 d=mix(vec3(0.022,0.036,0.034),vec3(0.004,0.010,0.012),smoothstep(0.0,1.1,vD_g));
      vec3 o=d+m*F;o*=0.55+0.45*smoothstep(0.02,0.4,vD_g);FC=vec4(haze(o,w_g),smoothstep(-0.02,0.07,vD_g));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
