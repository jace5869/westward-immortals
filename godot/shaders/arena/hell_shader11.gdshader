shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the hell arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec3 sd_g;
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vW_g;
varying vec3 vC_g;
varying vec3 vP_g;
varying vec4 vK_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 cA = CUSTOM1; vec4 mt = CUSTOM0; float wl = CUSTOM2.x; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); vec3 iC = texelFetch(inst_t, ivec2(2, INSTANCE_ID), 0).xyz; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
float tk=TIME-(iC.y-iC.x)*0.16+iC.z,cy=floor(tk/5.0),f=fract(tk/5.0),s=smoothstep(0.0,0.32,f),id=iC.x-cy;float a=h1(id+iC.z),b=h1(id*1.7+3.0+iC.z);vec3 p=position;float mv=sin(3.14159*clamp(f/0.32,0.0,1.0));p.xz*=0.86+0.26*b;p.y*=0.9+0.2*a;p.x+=sin(TIME*0.9+a*20.0)*0.022*p.y+sin(f/0.32*12.6)*0.03*mv*p.y;p.z+=sin(TIME*0.7+b*20.0)*0.02*p.y+mv*0.05*p.y;p.y+=mv*0.03*abs(sin(f/0.32*12.6));
      float c=cos(iA.w),n=sin(iA.w);vec3 q=vec3(p.x*c+p.z*n,p.y,-p.x*n+p.z*c)+iA.xyz+iB.xyz*s;vN_g=vec3(normal.x*c+normal.z*n,normal.y,-normal.x*n+normal.z*c);vW_g=q;vC_g=cA.rgb*cA.rgb;vP_g=position;vK_g=vec4(wl*(0.85+0.15*sin(TIME*6.0+a*30.0)),mt.w*8.0*(0.85+0.15*sin(TIME*6.0+a*30.0)),iB.w>1.5?1.0-s:iB.w>0.5?s:1.0,a);POSITION=projectionMatrix*viewMatrix*vec4(q,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
vec3 v=normalize(eye_-vW_g),n=normalize(vN_g);if(dot(n,v)<0.0)n=-n;float fr=1.0-max(dot(n,v),0.0),ft=smoothstep(-0.05,0.8,vP_g.y+(texture(noise_t,vW_g.xz*0.4+TIME*0.03).r-0.5)*0.7)*vK_g.z*smoothstep(1.0,3.2,distance(eye_,vW_g));if(ft<fract(52.9829189*fract(dot(FRAGCOORD.xy,vec2(0.06711056,0.00583715))))){discard;}
      vec3 gr=vec3(0.36,0.95,0.62);float dn=max(dot(n,sd_g),0.0);vec3 c=vC_g*(vec3(0.055,0.065,0.075)+vec3(0.30,0.35,0.40)*dn);c+=vC_g*gr*vK_g.x*0.42;c+=gr*pow(fr,2.6)*0.2;c+=vC_g*vK_g.y*mix(gr,vec3(1.0),0.25);FC=vec4(haze(c,vW_g),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
