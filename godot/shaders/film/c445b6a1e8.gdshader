shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec3 uTo_g;
uniform float uNow_g;
uniform float p_g;
uniform float a_g;
uniform float sd_g;
uniform vec3 c1_g;
uniform vec3 c2_g;
uniform vec4 wiF_g;
varying vec3 eye_;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vP_g;
varying vec4 vI_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
vec3 P(inout vec4 iA,inout vec4 iB,float s){vec3 a=iA.xyz,b=uTo_g;float e=clamp(s,0.0,1.0);e=e*e*(1.6-0.6*e);vec3 q=mix(a,b,e),d=b-a;d=normalize(vec3(d.z,0.0,-d.x)+1.0e-4);float k=sin(clamp(s,0.0,1.0)*3.1416);q+=d*(sin(s*5.0+iB.x)*0.7+cos(iB.x*3.0)*2.1)*k;q.y+=iB.w*k+max(0.0,-s)*-1.2+sin(s*8.0+iB.x*2.0)*0.25*k;return q;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec2 pol(vec2 u){vec2 q=u*2.0-1.0;return vec2(length(q),atan(q.y,q.x));}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); vec4 iB = texelFetch(inst_t, ivec2(1, INSTANCE_ID), 0); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float k=(uNow_g-iA.w)/max(iB.y,0.01),v=1.0-uv.y,ds=iB.z*4.4/(length(uTo_g-iA.xyz)*1.15+iB.w*1.4),s=k*(1.0+ds)-v*ds;vec3 q=P(iA,iB,s),t=mat3(viewMatrix)*(P(iA,iB,s+0.02)-P(iA,iB,s-0.02)+vec3(0.0,0.001,0.0));vec4 m=viewMatrix*vec4(q,1.0);vec2 e=normalize(vec2(-t.y,t.x)+1.0e-5);float w=iB.z*mix(1.05,0.5,smoothstep(0.2,1.0,v))*(1.0-0.5*smoothstep(0.8,1.05,s));m.xy+=e*position.x*w;vUv_g=vec2(uv.x,v);vI_g=vec4(step(0.0,k)*step(k,1.02)*step(0.001,iB.y),iB.x,smoothstep(-0.01,0.05,s)*(1.0-smoothstep(0.93,1.0,s)),0.0);vV_g=-m.xyz;vN_g=vP_g=vec3(0.0);POSITION=projectionMatrix*m;if(vI_g.x<=0.0)POSITION=vec4(2.0,2.0,2.0,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float al=0.0;vec3 c=c1_g;float v=vUv_g.y,x=(vUv_g.x-0.5)*2.0,n=fbm(vec2(vUv_g.x*1.6+vI_g.y,v*3.0-TIME*1.3)),m=fbm(vec2(vUv_g.x*5.0+vI_g.y,v*6.0-TIME*2.4));vec2 q=vec2(x*1.3,(v-0.18)/0.18);q.x*=1.0+0.32*q.y;float hd=1.0-smoothstep(0.35,1.0,length(q)+(m-0.5)*0.4),x2=x+(n-0.5)*2.2*v,tl=smoothstep(0.95,0.1,abs(x2))*smoothstep(0.14,0.34,v)*pow(1.0-v,1.25)*smoothstep(0.25,0.8,m+0.25*(1.0-v));vec2 e=vec2(abs(q.x)-0.36,q.y+0.1+0.5*(abs(q.x)-0.36));float ey=1.0-smoothstep(0.5,1.0,length(e*vec2(3.9,3.0))),mo=1.0-smoothstep(0.5,1.0,length((q-vec2(0.0,0.55))*vec2(5.4,2.5)));al=max(hd*0.6,tl*0.9)*vI_g.x*vI_g.z;al*=1.0-0.97*max(ey,mo);c=mix(c2_g,c1_g*0.8,clamp(hd*0.8+tl*0.45*m,0.0,1.0));al=clamp(al*a_g,0.0,1.0)*smoothstep(0.6,3.4,vV_g.z);if(al<0.004){discard;}float mx=max(c.r,max(c.g,c.b));c*=2.2/max(2.2,mx);FC=vec4(c*al,al*0.55);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
