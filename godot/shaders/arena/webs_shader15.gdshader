shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, depth_draw_never;
// made by godot/tools/gl2gd.js from the webs arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform float sw_g;
uniform sampler2D tx_g : filter_linear_mipmap, repeat_enable;
uniform vec4 k_g;
uniform vec3 lit_g;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying vec3 n_g;
varying float dp_g;
varying float fd_g;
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
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX; vec2 uv = UV; vec4 color = COLOR; vec3 normal = CUSTOM1.xyz; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv;vec4 p=vec4(position,1.0);vec3 m=normal;fd_g=clamp(length(normal),0.0,1.0);
 p=modelMatrix*p;n_g=normalize(mat3(modelMatrix)*m+vec3(0.0,1.0e-4,0.0));p.xyz+=vec3(sin(TIME*0.7+p.y*0.35+p.z*0.21),0.0,cos(TIME*0.55+p.x*0.3+p.y*0.2))*sw_g;vec4 q=viewMatrix*p;
 w_g=p.xyz;dp_g=-q.z;POSITION=projectionMatrix*q;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);

  vec3 N=normalize(n_g+vec3(0.0,1.0e-3,0.0)),V=normalize(eye_-w_g);float a=1.0,s=1.0,d=0.0;
  vec3 T=texture(tx_g,u_g).rgb;s=clamp(T.r*k_g.x,0.0,1.0);a=clamp(s+T.g*k_g.y,0.0,1.0)*k_g.z*smoothstep(0.5,2.6,dp_g)*smoothstep(0.0,0.9,fd_g);if(a<0.02){discard;}d=T.b;N*=FRONT_FACING?1.0:-1.0;
  vec3 L=k_g.w*vec3(0.82,0.95,1.0)*3.1+wbGlow(w_g,N,0.52)*0.72;vec4 g=texture(lamp_t,(w_g.xz-lamp_box.xy)*lamp_box.zw);L+=g.rgb*g.rgb*15.0*exp(-max(w_g.y-2.5,0.0)*0.22);
  float b=wbIn(w_g);if(b>0.0)L+=b*vec3(2.0,2.15,2.1)*(0.3+0.7*abs(dot(N,wbS)))*(1.0+1.3*pow(max(dot(-V,wbS),0.0),3.0));
  vec3 c=vec3(0.86,0.84,0.78)*L*(0.17+0.15*s);
  
  float pw=u_g.x*3.0,px=fract(pw)-0.5,vy=(u_g.y-0.05)*2.0,ha=h2(vec2(floor(pw),floor(w_g.y*0.19)+3.0)),wn=smoothstep(0.41,0.37,abs(px)+0.10*smoothstep(0.30,0.12,vy)*smoothstep(0.1,0.4,abs(px)))*smoothstep(0.12,0.16,vy)*smoothstep(0.90,0.86,vy),lt=smoothstep(0.36,0.45,max(abs(fract(px*6.0)-0.5),abs(fract(vy*6.0)-0.5)));
  float sd=min(length(vec2(px*1.05-0.06,(vy-0.50)*0.8))-0.085,length(vec2(px*0.75,(vy-0.86)*0.72))-0.19);c=c*0.55+lit_g*(0.10+wn*(1.5-0.7*vy)*(1.0-0.62*lt)*(1.0-0.75*smoothstep(0.02,-0.02,sd)*step(0.70,ha))*(0.75+0.5*ha));
  FC=vec4(haze(c,w_g),a);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
