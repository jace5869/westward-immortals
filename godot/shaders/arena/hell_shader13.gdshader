shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the hell arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;

varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying float s_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float hzF(vec3 w){vec3 a=vec3(0.0),b=vec3(1.0);return clamp((haze(b,w)-haze(a,w)).g,0.0,1.0);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0).xyz; vec3 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0).xyz; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=vec2(position.x*2.0,position.y);s_g=iB.z;vec3 r=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0]));w_g=iA+r*position.x*iB.x+vec3(0.0,position.y*iB.y,0.0);POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float y=u_g.y,T=TIME*1.25+s_g;float a=fbm(vec2(u_g.x*1.6+s_g,y*1.7-T*1.5)*2.2),b=fbm(vec2(u_g.x*3.0+s_g*2.0,y*2.4-T*2.3)*3.4);float x=u_g.x+(a-0.5)*1.5*y+(b-0.5)*0.5*y;float wd=0.72*pow(max(0.0,1.0-y),0.62)*smoothstep(-0.02,0.16,y);float f=smoothstep(0.0,0.55,wd-abs(x)+(b-0.5)*0.55*(0.3+y));f*=smoothstep(1.0,0.5,y);vec3 c=mix(vec3(0.75,0.08,0.01),vec3(1.7,0.62,0.12),smoothstep(0.05,0.6,f));c=mix(c,vec3(2.5,1.7,0.8),smoothstep(0.55,1.0,f)*(1.0-y*0.7));float h=exp(-dot(u_g-vec2(0.0,0.3),u_g-vec2(0.0,0.3))*5.0)*0.16,nr=hzF(w_g)*smoothstep(0.8,3.4,distance(eye_,w_g));f*=nr;h*=nr;FC=vec4(c*f+vec3(1.0,0.36,0.08)*h,f*0.55);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
