shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the hell arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec3 sd_g;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying vec3 n_g;
varying float k_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0).xyz; vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv*2.0-1.0;k_g=iB.w;float H=17.0,f=mod(iA.y*H-TIME*iB.y,H),T=TIME*(1.1+iB.y)+iB.z;float a=sin(T*0.8)*1.1,b=T*0.7;vec3 p=vec3(position.xy*iB.x*vec2(1.0,mix(1.0,1.7,k_g)),0.0);vec3 X=vec3(cos(b),0.0,sin(b)),N=normalize(vec3(-sin(b)*cos(a),sin(a)+0.35,cos(b)*cos(a))),Y=cross(N,X);w_g=iA+X*p.x+Y*p.y;w_g.y=f+X.y*p.x+Y.y*p.y+0.05;w_g.x+=sin(T*0.8+1.0)*0.7+sin(TIME*0.13+iB.z)*1.5;w_g.z+=cos(T*0.55)*0.6;n_g=N;POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=length(u_g);if(distance(eye_,w_g)<1.6){discard;}if(k_g<0.5?(r>0.98||max(abs(u_g.x),abs(u_g.y))<0.24):max(abs(u_g.x),abs(u_g.y))>0.98){discard;}float e=k_g<0.5?smoothstep(0.06,0.0,abs(r-0.84))+smoothstep(0.05,0.0,abs(max(abs(u_g.x),abs(u_g.y))-0.33)):smoothstep(0.05,0.0,abs(max(abs(u_g.x),abs(u_g.y))-0.74));vec3 N=normalize(n_g);float l=abs(dot(N,sd_g));vec3 c=vec3(0.62,0.58,0.47)*(0.16+0.75*l);c*=1.0-0.4*e;FC=vec4(haze(c,w_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
