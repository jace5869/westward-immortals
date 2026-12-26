shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the market arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform float vh_g;
varying vec3 eye_;
varying vec3 c_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h(float a,float b){return fract(sin(a*127.1+b*311.7)*43758.5453);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 f = CUSTOM1; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
float T=5.5+h(f.x,1.0)*4.0,ph=TIME/T+h(f.x,2.0),n=floor(ph),a=fract(ph)*T-1.1,b=a-f.z*0.34;float s=mod(f.x,4.0);vec3 C=vec3(mix(-78.0,78.0,h(f.x,n)),mix(23.0,46.0,h(f.x,n+0.3)),mix(-155.0,-104.0,h(f.x,n+0.6)));if(s>2.5){float e=h(f.x,n)*3.2-1.6+step(0.5,h(f.x,3.0))*3.14159;C=vec3(sin(e+1.5708)*105.0,mix(20.0,38.0,h(f.x,n+0.3)),cos(e+1.5708)*105.0);}
      float K=h(f.x,n+0.9);vec3 c1=K<0.2?vec3(1.0,0.62,0.2):K<0.4?vec3(1.0,0.24,0.16):K<0.6?vec3(0.3,0.62,1.0):K<0.8?vec3(1.0,0.4,0.72):vec3(0.42,1.0,0.55),c2=K<0.4?vec3(1.0,0.85,0.5):K<0.8?vec3(1.0,0.9,0.75):vec3(1.0,0.8,0.3);vec3 p=C;float z=0.0,al=0.0;
      if(f.y<0.0){z=a>0.0?46.0*(1.0-exp(-a*9.0)):0.0;al=a>0.0?0.16*exp(-a*2.6):0.0;c_g=c1*al;}
      else if(a<0.0){if(f.w<0.05){p.y-=-a*20.0+f.z*4.0;p.x+=sin(a*9.0+f.x)*0.3;z=0.55;al=(1.0-f.z)*smoothstep(-1.1,-0.9,a);}c_g=vec3(1.6,0.9,0.4)*al;}
      else if(b>0.0&&b<2.9){float wl=step(0.72,h(f.x,n+0.77)),sp=mix(21.0,15.0,wl)*f.y;vec3 d=position;if(h(f.x,n+0.5)<0.18)d=normalize(vec3(d.x,d.y*0.12,d.z));p+=d*sp*(1.0-exp(-b*mix(2.2,1.5,wl)))/mix(1.45,1.0,wl);p.y-=b*b*mix(0.95,1.9,wl);float l=b/2.9;al=pow(1.0-l,1.3)*(1.0-f.z*0.82);al*=mix(1.0,step(0.45,h(f.w*91.0,floor(TIME*16.0))),smoothstep(0.45,0.7,l));z=mix(1.35,0.75,f.z)*(1.0+0.6*exp(-b*5.0));c_g=mix(c2,mix(c1,vec3(1.0,0.66,0.28),wl),smoothstep(0.0,0.28,l))*al*5.5;}else c_g=vec3(0.0);
      POSITION=projectionMatrix*viewMatrix*vec4(p,1.0);POINT_SIZE=min(z*projectionMatrix[1][1]*vh_g*0.5/max(POSITION.w,1.0),vh_g*0.6);if(al<=0.002)POSITION=vec4(2.0,2.0,2.0,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec2 q=POINT_COORD*2.0-1.0;float d=dot(q,q);if(d>1.0){discard;}FC=vec4(c_g*exp(-d*3.2)*(1.0-d),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
