shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, depth_draw_never;
// made by godot/tools/gl2gd.js from the desert arena (storm): do not edit here
#include "../common.gdshaderinc"
uniform vec2 fw_g;
uniform float gale_g;
uniform vec3 col_g;
uniform vec3 sD_g;
uniform vec3 sC_g;
uniform vec2 fx_g;
uniform float show_g;
uniform float flash_g;
varying vec3 eye_;
varying vec3 w_g;
varying vec2 u_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 puff(vec2 p,float t){vec2 i=floor(p);vec4 s=vec4(0.0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(float(x),float(y)),o=fract(sin(vec2(dot(g,vec2(127.1,311.7)),dot(g,vec2(269.5,183.3))))*43758.5453),d=(p-g-0.5-0.42*sin(vec2(t,t*1.1)+6.28*o))/(0.62+0.5*fract(o.x*7.3));float h=1.0-dot(d,d);if(h>0.0){float r=sqrt(h);s+=vec4(r,d,1.0)*(r*r*r+0.002);}}return s.w>0.0?s.xyz/s.w:vec3(0.0);}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float N(vec2 p){return texture(noise_t,p).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;vec3 p=position;float n=texture(noise_t,vec2(uv.x*0.55+TIME*0.004,uv.y*0.2-TIME*0.012)).r,m=texture(noise_t,vec2(uv.x*1.7-TIME*0.006,uv.y*0.5-TIME*0.02)).r;float f=((n-0.4)*54.0+(m-0.4)*20.0)*(0.35+uv.y)+22.0*sin(uv.y*2.6);p.x+=fw_g.x*f;p.z+=fw_g.y*f;vec4 q=modelMatrix*vec4(p,1.0);w_g=q.xyz;POSITION=projectionMatrix*viewMatrix*q;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=w_g-eye_;float D=length(v);v/=D;vec2 q=vec2(w_g.x*0.99+w_g.z*0.15,w_g.z*0.99-w_g.x*0.15);float T=TIME*0.11;vec2 wpQ=vec2(N(u_g*vec2(0.11,0.06)+0.1),N(u_g*vec2(0.11,0.06)+0.4))-0.47;vec2 q0=vec2(u_g.x*8.0,u_g.y*2.6-T*0.35)+wpQ*1.6;vec3 A=puff(q0,T*0.5),B=puff(q0*2.3+A.yz*0.22+vec2(3.0,-T*0.3),T);vec3 K=vec3(N(q0*0.62+B.yz*0.03-vec2(0.0,T*0.08))*1.3,0.0,0.0);
  vec2 n=A.yz*0.8+B.yz*0.55+K.yz*0.35;float top=0.72+0.5*(N(vec2(u_g.x*0.37+T*0.01,0.2))-0.47)+(A.x-0.6)*0.3+(B.x-0.6)*0.16+(K.x-0.6)*0.08;float al=smoothstep(0.0,0.06,top-u_g.y)*smoothstep(1.0,0.72,abs(u_g.x))*smoothstep(-0.02,0.02,u_g.y);
  float cr=smoothstep(0.2,0.85,A.x)*0.5+smoothstep(0.2,0.85,B.x)*0.32+smoothstep(0.2,0.85,K.x)*0.18,am=0.5+0.5*n.y,k=(0.12+0.5*am*am+0.3*max(0.0,0.35-n.x*0.9)*u_g.y)*(0.35+0.8*cr);float ed=smoothstep(0.2,0.0,top-u_g.y);
  vec3 c=mix(vec3(0.15,0.066,0.034),vec3(1.05,0.56,0.27),clamp(k*1.6-0.08,0.0,1.0))*(0.5+0.8*k)*mix(0.5,1.15,smoothstep(0.0,0.5,u_g.y));c+=vec3(0.75,0.36,0.12)*ed*(0.35+1.4*pow(max(dot(v,sD_g),0.0),2.0));c+=vec3(1.5,1.1,1.2)*flash_g*pow(max(0.0,1.0-length(vec2(u_g.x-fx_g.x,(u_g.y-fx_g.y)*0.5))*5.0),2.0)*(0.3+cr);
  FC=vec4(mix(c,haze(c,w_g),0.3),al*show_g*smoothstep(4.0,16.0,D));
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
