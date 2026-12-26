shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, depth_draw_never;
// made by godot/tools/gl2gd.js from the webs arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying vec3 c_g;
varying float dp_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
const vec3 wbS=vec3(0.4497,0.7995,-0.3967),wbF=vec3(11.0,0.0,1.0),wbLake=vec3(0.36,4.3,4.1),wbWarm=vec3(6.6,3.7,1.5),wbDay=vec3(2.6,3.1,3.4);
float wbIn(vec3 P){vec3 q=P-wbF;q-=wbS*dot(q,wbS);return smoothstep(6.6,5.2,length(q));}
vec3 wbGlow(vec3 P,vec3 N,float s){
  float zz=clamp((P.x-18.0)*0.8,3.0,20.0);vec3 a=vec3(clamp(P.x,24.0,57.0),-0.6,clamp(P.z,-zz,zz))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*(0.13+0.87*max(0.0,-a.y))*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0042);
  a=vec3(33.0,13.0,0.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);c+=wbWarm*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0125);
  a=vec3(11.5,0.6,1.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);return c+wbDay*max(0.0,dot(N,a)*(1.0-s)+s)*(0.25+0.75*max(0.0,0.25-a.y))/(1.0+q*0.012);}
vec3 wbShine(vec3 P,vec3 R,float g){ 
  float n=mix(5.0,90.0,g*g);vec3 a=vec3(clamp(P.x+R.x*9.0,24.0,57.0),1.0,clamp(P.z+R.z*9.0,-14.0,14.0))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*0.12*pow(max(dot(R,a),0.0),n*0.5)/(1.0+q*0.004);a=vec3(33.0,13.0,0.0)-P;q=dot(a,a);a*=inversesqrt(q);c+=wbWarm*0.55*pow(max(dot(R,a),0.0),n)/(1.0+q*0.0012);
  a=normalize(wbF+wbS*9.0-P);return c+wbDay*0.5*pow(max(dot(R,a),0.0),n*0.8);}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;c_g=instanceMatrix[3].xyz;vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),0.0),r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);w_g=c_g+r*position.x*s.x+vec3(0.0,(position.y+0.5)*s.y,0.0);vec4 q=viewMatrix*vec4(w_g,1.0);dp_g=-q.z;POSITION=projectionMatrix*q;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec2 p=vec2(u_g.x*0.55+c_g.x*0.13,u_g.y*0.5+c_g.z*0.17);float a=texture(noise_t,p*0.55+vec2(0.02*sin(TIME*0.1+c_g.x),-TIME*0.022)).r,b=texture(noise_t,p*1.4+vec2(a*0.2,-TIME*0.041)).r;float e=smoothstep(0.0,0.42,u_g.x)*smoothstep(1.0,0.58,u_g.x)*smoothstep(0.0,0.12,u_g.y)*pow(max(0.0,1.0-u_g.y),1.3);float k=smoothstep(0.36,0.78,a*0.62+b*0.38)*e*0.62*smoothstep(1.5,6.0,dp_g);if(k<0.004){discard;}vec3 L=mix(vec3(0.10,0.34,0.33),vec3(0.17,0.22,0.22),smoothstep(0.0,0.6,u_g.y))+wbIn(w_g)*vec3(0.42,0.5,0.52);FC=vec4(haze(L,w_g),k);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
