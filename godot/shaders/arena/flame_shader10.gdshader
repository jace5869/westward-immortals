shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the flame arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying vec2 f_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
vec3 hot(float h){h=clamp(h,0.0,1.0);return mix(mix(vec3(0.10,0.006,0.002),vec3(1.5,0.20,0.012),smoothstep(0.0,0.5,h)),vec3(3.3,1.25,0.20),smoothstep(0.45,1.0,h));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec2 fl = CUSTOM1.xy; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;f_g=fl;vec4 p=modelMatrix*vec4(position,1.0);w_g=p.xyz;POSITION=projectionMatrix*viewMatrix*p;POSITION.x+=sin(POSITION.y/POSITION.w*46.0+TIME*5.0)*sin(POSITION.y/POSITION.w*17.0-TIME*2.3)*POSITION.w*0.0011*smoothstep(35.0,110.0,POSITION.w);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float x=u_g.x*f_g.x,y=u_g.y;float a=texture(noise_t,vec2(x*0.085+f_g.y,y*0.020-TIME*0.075)).r,b=texture(noise_t,vec2(x*0.24+f_g.y,y*0.043-TIME*0.13)+a*0.12).r,c=texture(noise_t,vec2(x*0.52,y*0.11-TIME*0.24)+b*0.2).r;float e=min(u_g.x,1.0-u_g.x)*f_g.x;float ed=e-(b-0.3)*1.3-(c-0.5)*0.35;if(ed<0.0){discard;}float h=0.37+(a-0.5)*0.9+(b-0.5)*1.5+(c-0.5)*1.1+0.22*smoothstep(0.0,f_g.x*0.5,e)+0.2*exp(-abs(y-3.0)*0.4)-0.3*smoothstep(1.8,0.0,y);float scab=smoothstep(0.52,0.60,b*0.62+c*0.46)*smoothstep(1.5,3.5,y);h=mix(h,0.16,scab*0.85);h=mix(0.10,h,smoothstep(0.0,1.1,ed));FC=vec4(haze(hot(h),w_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
