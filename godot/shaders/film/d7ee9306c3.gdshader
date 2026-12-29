shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 s1_g;
uniform vec4 w1_g;
uniform vec3 amb_g;
varying vec3 eye_;
varying vec4 vC_g;
varying vec4 vR_g;
varying float vM_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float ws(float t){return t<0.0?-2.6+2.6*pow(clamp((t+0.3)/0.3,0.0,1.0),2.5):t<s1_g.y?19.0*t:19.0*s1_g.y+2.6*(1.0-exp(-(t-s1_g.y)*5.0));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 ra = CUSTOM1; vec4 rb = CUSTOM2; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
for(int once_=0;once_<1;once_++){float T=s1_g.x,k=floor(rb.w),W=s1_g.z,mist=step(rb.x,0.2),L,tb;vec4 r=ra;vec3 p,v;POSITION=vec4(0.0,0.0,3.0,1.0);POINT_SIZE=0.0;vC_g=vec4(0.0);vR_g=vec4(0.0);vM_g=mist;
  if(k<3.0){L=mix(0.32,0.85,ra.x)*(1.0+mist*0.5);float o=ra.y*L,n=floor((T+o)/L);tb=n*L-o;r=fract(ra.wzyx*(1.0+n*0.618)+n*0.37);if(tb<-0.22||tb>s1_g.y+0.12)break;}
  else if(k<4.0){L=0.85+ra.y*1.15+mist*1.0;tb=s1_g.y+0.02+ra.x*0.2;}else{L=0.45+ra.y*0.5+mist*0.4;tb=-0.34+ra.x*0.3;}
  float age=T-tb,q=age/L;if(age<0.0||q>1.0)break;float x=(r.x*2.0-1.0),z0=ws(tb),e=pow(max(0.0,1.0-pow(abs(x),2.8)),0.7);
  if(k<1.0){p=vec3(x*W,w1_g.z*e*(0.86+0.2*r.y),z0+mix(-0.6,1.7,r.z));v=vec3((r.w-0.5)*4.0,1.5+4.0*r.y,19.0*mix(0.35,0.98,r.w));}
  else if(k<2.0){p=vec3(x*W*0.9,0.15,z0+2.3-x*x*2.0);v=vec3((r.w-0.5)*8.0+x*3.0,2.0+7.0*r.y*r.y,19.0*0.86+r.z*7.0);}
  else if(k<3.0){float g=x<0.0?-1.0:1.0;p=vec3(g*W*(0.82+0.2*r.y),0.2+1.4*r.y,z0-1.6+mix(-2.4,1.6,r.z));v=vec3(g*(2.5+6.0*r.w),2.5+6.0*r.y,19.0*0.45);}
  else if(k<4.0){p=vec3(x*W*0.95,0.3+1.6*r.y,z0+mix(-1.0,3.4,r.z));float u=pow(r.w,1.35);v=vec3(x*7.0+(r.y-0.5)*5.0,5.0+19.0*u*(1.1-abs(x)*0.6)*mix(1.0,1.7,mist),1.0+9.0*r.z);}
  else{float a=r.x*6.283;p=vec3(cos(a)*mix(1.6,4.4,r.y),0.1,-2.2+sin(a)*2.2);v=vec3(cos(a)*2.0,3.0+7.0*r.w,2.0+sin(a)*2.0);}
  v*=mix(1.0,0.55,mist);float dr=mix(1.1,2.2,mist),g=mix(15.0,3.0,mist),EQ=exp(-dr*age);p+=v*(1.0-EQ)/dr;p.y-=0.5*g*age*age;v=v*EQ;v.y-=g*age;if(p.y<0.02&&mist<0.5)break;p.y=max(p.y,0.25);
  vec4 m=modelViewMatrix*vec4(p,1.0);vec3 vv=(modelViewMatrix*vec4(v,0.0)).xyz;vec2 d2=vv.xy-m.xy*(vv.z/m.z);float sp=length(d2),b=mist>0.5?mix(0.9,3.1,sqrt(q))*(0.6+0.7*rb.z)*(k>2.5&&k<3.5?1.9:1.0):(k>2.5&&k<3.5?mix(0.45,2.1,rb.z*rb.z):mix(0.18,0.62,rb.z*rb.z))*(1.0+q*0.9),ln=mist>0.5?0.0:min(sp*0.028,b*1.6);
  float ph=pow(max(dot(normalize(m.xyz),normalize((viewMatrix*vec4(fsun_,0.0)).xyz)),0.0),6.0);vC_g.rgb=(amb_g*0.70+mix(sun_col,vec3(dot(sun_col,vec3(0.3,0.6,0.1))),0.6)*(0.46+2.2*ph))*mix(vec3(0.80,0.95,0.95),vec3(0.90,0.96,0.95),rb.y)*(k>2.5&&k<3.5?mix(0.62,1.16,smoothstep(0.2,7.0,p.y)):1.0);vC_g.a=smoothstep(0.0,0.1,q)*pow(1.0-q,mist>0.5?1.3:0.6)*(mist>0.5?(k>2.5&&k<3.5?0.72:0.26):0.9)*smoothstep(1.0,3.6,-m.z);
  vR_g=vec4(sp>0.01?d2/sp:vec2(1.0,0.0),b/(b+ln),rb.y*37.0);POSITION=projectionMatrix*m;POINT_SIZE=min((b+ln)*VIEWPORT_SIZE.y*abs(PROJECTION_MATRIX[1][1])*0.5/-m.z,420.0);}
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec2 u=POINT_COORD*2.0-1.0;u.y=-u.y;vec2 q=vec2(dot(u,vR_g.xy),dot(u,vec2(-vR_g.y,vR_g.x))/max(vR_g.z,0.2));float r=length(q),al,sh=1.0;if(r>1.0){discard;}if(vM_g>0.5){float n=texture(noise_t,u*0.13+vR_g.w).r*0.65+texture(noise_t,u*0.37-vR_g.w).r*0.35;al=smoothstep(0.38,0.80,n+0.34*(1.0-r))*smoothstep(1.0,0.35,r);sh=mix(0.62,1.12,smoothstep(0.3,0.65,n+u.y*0.22));}else{float n=texture(noise_t,vec2(q.x*0.26,q.y*0.5)+vR_g.w).r*0.42+texture(noise_t,vec2(q.x*0.95,q.y*1.7)+vR_g.w*1.7).r*0.58;al=smoothstep(0.60,0.70,n+0.24*(1.0-r*r)-0.07)*smoothstep(1.0,0.6,r)*0.95;}al*=vC_g.a;if(al<0.01){discard;}FC=vec4(vC_g.rgb*sh*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
