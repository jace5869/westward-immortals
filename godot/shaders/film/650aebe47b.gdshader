shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec4 uF_g[4];
uniform vec2 uO_g[4];
uniform vec4 wiF_g;
uniform vec3 cA_g[4];
uniform vec3 cB_g[4];
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec4 vF_g;
varying float vB_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 W(inout vec4 aR,inout vec4 aQ,inout vec2 aB,float u,float F){float s=min(u/0.62,1.0),c=max(0.0,(u-0.62)/0.38),r=aQ.y,m=aB.y,f=F-aB.x,R=f-r*(1.0-m)-(1.0-s)*min(aQ.x,max(f,0.0)*0.8),ph=c*aQ.z*6.2831853,q=r*(1.0-c*0.82),L=m*r*1.4*s*s*s;
      float y=aR.y+sin(u*6.0+aR.w*17.0-TIME*9.0)*0.12;if(c>0.0){float h=q*sin(ph);R+=h*(1.0-m)+m*r*0.8*c;L+=h*m;y+=r-q*cos(ph);}R=max(R,0.5);y+=(1.0-smoothstep(0.5,8.0,R))*3.0; 
      float th=aR.x*(0.55+0.45*smoothstep(0.0,5.0,R))+0.04*sin(u*5.0+aR.w*23.0-TIME*4.0)+c*c*0.07*sign(aR.x)*(1.0-m),S=sin(th),K=cos(th);L*=aR.x<0.0?-1.0:1.0;return vec3(S*R+K*L,max(y,0.1),K*R-S*L);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float lens(inout vec4 fragc_,float z){float k=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 aR = CUSTOM1; vec4 aQ = CUSTOM2; vec2 aB = CUSTOM3.xy; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
for(int once_=0;once_<1;once_++){int b=int(position.z+0.5);vec4 f=uF_g[b];if(f.y<=0.0){POSITION=vec4(2.0,2.0,2.0,1.0);break;}float u=position.x,v=position.y,c=max(0.0,(u-0.62)/0.38);
      vec3 p=W(aR,aQ,aB,u,f.x),T=normalize(W(aR,aQ,aB,u+0.006,f.x)-W(aR,aQ,aB,u-0.006,f.x)+vec3(0.0,0.0,1.0e-4)),a=normalize(mix(vec3(cos(aR.x),0.0,-sin(aR.x)),vec3(sin(aR.x),0.0,cos(aR.x)),aB.y*smoothstep(0.5,0.74,u))),l=normalize(a-T*dot(a,T)),n=cross(T,l);float ro=aQ.w+sin(u*4.0+aR.w*9.0+TIME*3.0)*0.3;vec3 B=l*cos(ro)+n*sin(ro),N=cross(T,B);
      float w=aR.z*smoothstep(0.0,0.4,u)*(1.0-0.72*c*c);p+=B*v*w+N*(v*v-0.4)*w*0.34;vF_g=vec4(u,v,aR.w,f.y*smoothstep(0.0,0.3,u)*smoothstep(0.6,2.4,length(p.xz)));p.xz+=uO_g[b];vN_g=normalize(normalMatrix*normalize(N-B*v*0.7));vB_g=position.z;vec4 m=modelViewMatrix*vec4(p,1.0);vV_g=-m.xyz;POSITION=projectionMatrix*m;}
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
int b=int(vB_g+0.5);vec3 A=cA_g[0],B=cB_g[0];if(b==1){A=cA_g[1];B=cB_g[1];}else if(b==2){A=cA_g[2];B=cB_g[2];}else if(b==3){A=cA_g[3];B=cB_g[3];}vec3 n=normalize(vN_g),v=normalize(vV_g);if(!FRONT_FACING)n=-n;vec3 sL=normalize((viewMatrix*vec4(fsun_,0.0)).xyz);float d=dot(n,sL)*0.5+0.5,e=abs(vF_g.y),f=1.0-abs(dot(n,v));
      float a=fbm(vec2(vF_g.y*1.6+vF_g.z*31.0,vF_g.x*3.0-TIME*2.8)),k=fbm(vec2(vF_g.y*13.0+vF_g.z*13.0,vF_g.x*2.6-TIME*4.4)),s=smoothstep(0.34,0.66,a*0.5+k*0.55),l=smoothstep(0.87,0.93,e)*smoothstep(1.0,0.97,e);
      vec3 c=mix(B*(0.12+0.85*d*d),A*(0.42+0.75*d),clamp(s*s*0.62*d+l*0.95+pow(f,4.0)*0.3,0.0,1.0));float al=0.44+0.22*s+0.2*f+l*0.3;al*=smoothstep(1.0,0.97,e)*(0.72+0.5*smoothstep(0.5,0.75,vF_g.x));float q=clamp(al,0.0,0.92)*clamp(vF_g.w,0.0,1.0)*lens(fragc_,vV_g.z);if(q<0.004){discard;}FC=vec4(c*q,q);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
