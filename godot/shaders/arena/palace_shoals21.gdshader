shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the palace arena (shoals): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec3 sd_g;
uniform vec3 sc_g;
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 w_g;
varying vec3 c_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 pa(inout vec4 iB,inout vec4 iC,float u){return iB.xyz+vec3(sin(u)*iC.x,sin(u*2.3+iC.w)*iC.y,iC.z>0.0?cos(u)*iC.z:-sin(u*2.0)*iC.z);}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); vec4 iC = texelFetch(inst_t, ivec2(2, INSTANCE_ID), 0); vec4 iD = texelFetch(inst_t, ivec2(3, INSTANCE_ID), 0); vec3 iE = texelFetch(inst_t, ivec2(4, INSTANCE_ID), 0).xyz; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
float u=TIME*iB.w+iC.w;vec3 p=pa(iB,iC,u),d=pa(iB,iC,u+0.03)-p;d.y*=0.6;vec3 f=normalize(d),r=normalize(cross(vec3(0.0,1.0,0.0),f)),e=cross(f,r);vec3 q=position;q.x+=sin(q.z*5.0-TIME*9.0+iA.w*7.0)*0.07*(0.62-q.z);p+=iA.xyz*(1.0+0.18*sin(TIME*0.6+iA.w))+vec3(sin(TIME*0.9+iA.w*3.0),cos(TIME*0.7+iA.w*5.0),0.0)*0.12;w_g=p+(r*q.x+e*q.y+f*q.z)*iD.w;vec3 n=normalize(normal);vN_g=r*n.x+e*n.y+f*n.z;c_g=mix(iE,iD.rgb,smoothstep(-0.02,0.08,position.y));POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 n=normalize(vN_g),v=normalize(eye_-w_g);if(dot(n,v)<0.0)n=-n;float l=max(dot(n,sd_g),0.0),s=pow(max(dot(reflect(-sd_g,n),v),0.0),14.0);vec3 q=c_g*(vec3(0.10,0.2,0.24)*(0.7+0.5*n.y)+sc_g*l*1.1)+sc_g*s*c_g*1.6+c_g*pow(1.0-abs(n.y),3.0)*0.12;FC=vec4(haze(q,w_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
