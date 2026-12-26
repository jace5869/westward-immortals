shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec3 hC_g;
uniform vec3 hN_g;
uniform float p_g;
uniform float a_g;
uniform vec3 c1_g;
uniform vec3 c2_g;
uniform vec4 wiF_g;
uniform float hR_g;
varying vec3 eye_;
varying vec4 vC_g;
varying vec4 vT_g;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vW_g;
varying vec3 vG_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float win(inout vec4 fragc_,float z){float a=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)a*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return a;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 mt = CUSTOM0; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vC_g=color;vT_g=vec4(floor(mt.x*255.0+0.5),mt.y*2.0,mt.z,mt.w);vUv_g=uv;vec4 w=modelMatrix*vec4(position,1.0);vW_g=w.xyz;vG_g=vN_g=normal;vec4 m=viewMatrix*w;vV_g=-m.xyz;POSITION=projectionMatrix*m;float k=clamp(dot(hC_g-eye_,hN_g)/dot(vW_g-eye_,hN_g),0.0,1.0);vec4 q=projectionMatrix*vec4(m.xyz*(k+(1.0-k)*0.04),1.0);POSITION.z=q.z/q.w*POSITION.w;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 EQ=eye_,D=vW_g-EQ;float k=dot(hC_g-EQ,hN_g)/dot(D,hN_g);vec3 h=EQ+D*k-hC_g;float g=atan(h.y,h.x+h.z*0.7),r=length(h),e=hR_g*(0.90+0.16*fbm(vec2(g*2.5465,TIME*0.1)));if(k<0.0||k>1.02||r>e){discard;}
      float far=clamp(length(vW_g-hC_g)/44.0,0.0,1.0);vec3 N=normalize(vG_g),c;if(vT_g.w>0.95){vec2 q=vUv_g-vec2(0.5,0.60);float a2=atan(q.y,q.x),d=length(q);c=mix(vec3(1.5,1.02,0.44),vec3(0.95,0.52,0.18),smoothstep(0.0,0.5,d));c+=vec3(0.8,0.55,0.22)*smoothstep(0.55,0.9,fbm(vec2(a2*7.6394,3.0+TIME*0.05))*0.8+fbm(vec2(a2*17.8254,7.0))*0.4)*smoothstep(0.55,0.05,d);}
      else{vec3 b=vC_g.rgb*vC_g.rgb;float l=max(0.0,dot(N,normalize(vec3(-0.35,0.75,0.55)))),up=N.y*0.5+0.5,st=vT_g.x>11.5&&vT_g.x<12.5?0.62+0.5*smoothstep(0.08,0.3,abs(fract(vUv_g.x*4.0)-0.5)):1.0;c=b*st*vec3(1.05,0.86,0.60)*(vec3(1.5,1.12,0.66)*l*1.5+mix(vec3(0.85,0.42,0.16),vec3(0.95,0.86,0.72),up)*0.62);vec3 R=reflect(vec3(0.0,0.0,-1.0),N);c+=vec3(1.9,1.25,0.5)*pow(max(0.0,dot(R,normalize(vec3(-0.2,0.6,0.75)))),14.0)*st*vT_g.z;c=mix(c,vec3(1.2,0.74,0.29),smoothstep(0.30,1.1,far)*0.72);}
      c=mix(c,vec3(1.8,1.05,0.34),smoothstep(e*0.76,e,r)*0.7);FC=vec4(c,1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
