shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_front, depth_draw_never;
// made by godot/tools/gl2gd.js from the flame arena (sky): do not edit here
#include "../common.gdshaderinc"
uniform float surge_g;
uniform float au_g;
uniform float on_g;
uniform float dr_g;
uniform float hb_g;
uniform float ds_g;
uniform float cr_g;
uniform vec3 top_g;
uniform vec3 mid_g;
uniform vec3 hor_g;
uniform vec3 sd_g;
uniform vec3 sc_g;
uniform vec3 lit_g;
uniform vec3 sha_g;
uniform vec4 k_g;
uniform sampler2D cT_g : filter_linear_mipmap, repeat_enable;
varying vec3 eye_;
varying vec3 d_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
d_g=normalize(position);POSITION=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=normalize(d_g);float y=v.y,Y=max(y,0.0);vec3 T=mix(top_g,vec3(0.28,0.05,0.09),surge_g*0.8),M=mix(mid_g,vec3(0.75,0.24,0.16),surge_g*0.7);vec3 c=mix(hor_g,M,smoothstep(0.0,0.22,Y));c=mix(c,T,smoothstep(0.12,0.72,Y));float s=max(dot(v,sd_g),0.0);
      float s2=s*s,s4=s2*s2,s8=s4*s4,s16=s8*s8,s32=s16*s16,s64=s32*s32;c+=sc_g*(s*s4*0.16+s8*s16*0.28+s64*s64*s32*0.5)*(1.0-k_g.w*0.6);float yx=exp(-Y*5.0),y3=yx*yx*yx;
      if(k_g.y>0.0){vec3 q=v*110.0,i=floor(q);float h=h2(i.xy+i.z*7.1);vec3 o=vec3(h2(i.yz+1.3),h2(i.zx+2.7),h2(i.xy+4.1))*0.6+0.2;float l=length(fract(q)-o);c+=mix(vec3(0.75,0.85,1.0),vec3(1.0,0.9,0.75),fract(h*77.0))*step(0.965,h)*smoothstep(0.2,0.02,l)*(0.7+0.5*sin(TIME*2.0+h*90.0))*smoothstep(0.02,0.25,y)*k_g.y*(h>0.992?3.2:1.1);c+=vec3(0.16,0.18,0.26)*k_g.y*pow(fbm(vec2(dot(v,vec3(0.6,0.3,0.74))*9.0,dot(v,vec3(-0.74,0.4,0.5))*3.0)),3.0)*smoothstep(0.45,0.0,abs(dot(v,vec3(0.48,0.62,-0.62))))*smoothstep(0.0,0.3,y);}
      if(au_g>0.0){float a=atan(v.x,-v.z);float w=fbm(vec2(a*2.2,TIME*0.03))*0.5+0.12+0.05*sin(a*5.0+TIME*0.2);float b=smoothstep(w,w+0.03,y)*exp(-max(0.0,y-w)*5.5);float st=0.55+0.45*n2(vec2(a*46.0,TIME*0.35));c+=mix(vec3(0.05,0.6,0.36),vec3(0.34,0.12,0.6),clamp((y-w)*4.0,0.0,1.0))*b*st*au_g;}
      float disc=k_g.w>0.0?smoothstep(0.99885,0.9990,s):smoothstep(0.99955,0.99972,s);
      vec3 dc=k_g.w>0.0?mix(vec3(0.62,0.68,0.8),vec3(1.15,1.12,1.02),smoothstep(0.35,0.65,fbm(v.xy*26.0)))*1.5:sc_g*14.0;float al=0.0;
      if(on_g>0.0&&y>0.0){vec2 cu=vec2(atan(v.x,v.z)/6.2831853+0.5+TIME*dr_g,sqrt(y));vec4 q=texture(cT_g,cu);float n=textureLod(noise_t,vec2(cu.x*9.0,cu.y*3.0)+TIME*0.0009,1.5).r;al=smoothstep(0.04,0.96,clamp(q.a-(0.62-n)*0.55*smoothstep(1.0,0.35,q.a),0.0,1.0))*k_g.z*on_g;float g=0.72+s8*1.5+s64*2.4*(1.0-q.a);vec3 L=mix(lit_g,vec3(1.0,0.55,0.38),surge_g*0.8);vec3 cl=L*q.r*g*1.28+mix(sha_g,vec3(0.4,0.14,0.16),surge_g*0.7)*(0.55+0.75*q.g);cl=mix(cl,c,yx*yx*0.46);c=mix(c,cl,al);}
      if(y>0.02&&cr_g>0.0&&al<0.95){vec2 e=v.xz/(y+0.12);float a=fbm(e*vec2(0.42,1.5)+TIME*0.0009),b=fbm(e*vec2(1.3,4.2)+a*1.6);float ci=smoothstep(0.44,0.78,a*0.55+b*0.5)*smoothstep(0.03,0.3,y)*cr_g;c=mix(c,mix(mix(sha_g,lit_g,0.72),lit_g*1.15,s*s2),ci*(1.0-al));}
      {vec2 p=v.xz/(Y+0.17);vec2 dr_=vec2(TIME*0.0011,TIME*0.0007);float a=texture(noise_t,p*0.047+dr_).r,b=texture(noise_t,p*0.135-dr_*1.7+a*0.22).r,e=texture(noise_t,p*0.41+dr_*3.0+b*0.16).r;float th=a*0.52+b*0.34+e*0.17;vec2 o2=normalize(sd_g.xz)*0.16;float t2=texture(noise_t,(p+o2)*0.047+dr_).r*0.52+texture(noise_t,(p+o2)*0.135-dr_*1.7+a*0.22).r*0.34+texture(noise_t,(p+o2)*0.41+dr_*3.0+b*0.16).r*0.17;float re=clamp((th-t2)*5.5,-1.0,1.0);
  vec3 od=normalize(vec3(0.40,0.36,-0.80));float o=dot(v,od),op=smoothstep(0.925,0.978,o-(th-0.5)*0.30);float lowg=exp(-Y*4.6),fs=pow(s,7.0);
  vec3 sm=mix(vec3(0.020,0.015,0.024),vec3(0.105,0.074,0.088),smoothstep(0.30,0.72,th))*(1.0+re*0.5);sm+=vec3(1.25,0.20,0.03)*(lowg*0.26+fs*0.44)*(smoothstep(0.70,0.30,th)*0.9+max(re,0.0)*0.75);sm+=vec3(0.20,0.17,0.27)*max(re,0.0)*smoothstep(0.70,0.93,o)*0.9;
  vec3 br=mix(vec3(0.15,0.12,0.27),vec3(0.50,0.52,0.66),smoothstep(0.93,0.995,o-(e-0.5)*0.05))*(0.75+0.5*b);c=mix(sm,br,op);al=1.0-op;c=mix(c,vec3(0.55,0.10,0.13),surge_g*0.12);}c+=dc*disc*ds_g*(1.0-al*0.96);
      vec3 hzQ=hz0.rgb+hz1.rgb*pow(s,hz1.w);c=mix(c,hzQ,hb_g*y3+(1.0-hb_g)*max(0.0,1.0-Y*28.0));if(y<0.0)c=hzQ;FC=vec4(c,1.0+0.25*(0.98-al*0.55));
ALBEDO=max(FC.rgb,vec3(0.0));
}
