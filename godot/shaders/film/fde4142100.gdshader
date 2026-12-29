shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D shT_g : filter_linear_mipmap, repeat_disable;
uniform vec4 w1_g;
uniform vec4 w2_g;
varying vec3 eye_;
varying vec4 vQ_g;
varying vec3 vTj_g;
varying vec3 vTx_g;
varying vec3 vL_g;
varying float vE_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float sN(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 shW(float x,float j,out vec4 c){float ax=min(1.0,abs(x)),ph=clamp(w1_g.y+((sN(vec2(x*2.6+w2_g.w,w1_g.x*0.7))-0.5)*1.3+x*0.22)*smoothstep(0.6,1.6,w1_g.y)*smoothstep(4.0,3.0,w1_g.y),0.0,4.0),r=ph*8.0,i=min(floor(r),31.0),f=r-i,u=(j*95.0+0.5)/96.0;
  c=mix(texture(shT_g,vec2(u,(i+0.5)/33.0)),texture(shT_g,vec2(u,(i+1.5)/33.0)),f);
  float X=x*w1_g.w,e=pow(max(0.0,1.0-pow(ax,2.8)),0.72),q=(X-w2_g.y)/w2_g.z+(sN(vec2(X*1.3+w2_g.w,w1_g.x*3.0))-0.5)*0.9,h=w1_g.z*e*(0.80+0.42*sN(vec2(X*0.42+w2_g.w,w1_g.x*0.9)))*(1.0-w2_g.x*exp(-q*q)),y=c.y*h,z=c.x*(0.5+0.5*e)-ax*ax*2.3;
  float fl=c.z+w1_g.x*7.0,am=smoothstep(0.02,0.4,c.y)*e,n1=sN(vec2(X*0.75+w2_g.w,fl*0.3)),n2=sN(vec2(X*2.1+5.0,fl*0.85));z+=((n1-0.5)*1.5+(n2-0.5)*0.45)*am;y+=((n2-0.5)*0.7+(n1-0.5)*0.5)*am*min(1.0,h*0.2);
  float lp=smoothstep(0.13,0.0,abs(j-0.53)),cu=smoothstep(1.2,1.9,w1_g.y)*smoothstep(3.6,2.6,w1_g.y),fg=sN(vec2(X*2.6+9.0,w1_g.x*1.6+n1));fg=smoothstep(0.42,0.8,fg);y-=lp*fg*1.25*cu*e;z+=lp*fg*0.55*cu;c.y*=e;
  return vec3(X,max(y,0.0),z);}
vec3 shGo(inout vec3 shP,inout vec4 vQ_v,inout vec3 vTj_v,inout vec3 vTx_v,inout vec3 vL_v,inout float vE_v,inout mat3 normalMatrix,inout vec3 position){vec4 c,q;float x=position.x,j=position.y,a=x>0.9?-0.03:0.03,b=j>0.97?-0.011:0.011;shP=shW(x,j,c);vec3 px=(shW(x+a,j,q)-shP)/a,pj=(shW(x,j+b,q)-shP)/b;vQ_v=vec4(shP.x,c.z,j,c.w);vE_v=c.y;vL_v=shP;vTx_v=normalize(normalMatrix*(px+vec3(1.0e-4,0.0,0.0)));vTj_v=normalize(normalMatrix*(pj+vec3(0.0,1.0e-4,0.0)));vec3 n=cross(pj,px);float l=length(n);return l>1.0e-5?n/l:vec3(0.0,1.0,0.0);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;vec4 vQ_v=vec4(0.0);vec3 vTj_v=vec3(0.0);vec3 vTx_v=vec3(0.0);vec3 vL_v=vec3(0.0);float vE_v=0.0;
vec4 c;vec3 p=shW(position.x,position.y,c);vL_v=p;vec4 mvPosition=vec4(p,1.0);mvPosition=modelViewMatrix*mvPosition;POSITION=projectionMatrix*mvPosition;
vQ_g=vQ_v;
vTj_g=vTj_v;
vTx_g=vTx_v;
vL_g=vL_v;
vE_g=vE_v;
}
void fragment() {
vec3 shP=vec3(0.0);vec4 vQ_v=vec4(0.0);vec3 vTj_v=vec3(0.0);vec3 vTx_v=vec3(0.0);vec3 vL_v=vec3(0.0);float vE_v=0.0;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
if(vL_g.y<0.06){discard;}FC=vec4(0.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
