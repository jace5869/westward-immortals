shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float p_g;
uniform float a_g;
uniform float t0_g;
uniform float kk_g;
uniform float kt_g;
uniform float st_g;
uniform float cf_g;
varying vec3 eye_;
varying vec2 vUv_g;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec3 vP_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec2 tgLotus(vec2 q,float k,float kt){float r=length(q),a=atan(q.x,q.y),L=0.0,H=0.0;for(int i=0;i<8;i++){float j=float(i);if(j>k+0.1)break;float n=8.0+4.0*floor(j*0.5),b=0.55+j*0.62,f=abs(fract(a*n/6.2831853+0.5*mod(j,2.0))-0.5)*2.0,pr=b+0.78*(1.0-pow(f,2.2)),sl=1.0+1.1*f*n*0.12;float nw=step(k-0.1,j),w=mix(0.055,0.16*exp(-kt*9.0)+0.055,nw);float l=smoothstep(w,w*0.3,abs(r-pr)/sl)+0.55*smoothstep(w*0.7,0.01,abs(r-b));l*=mix(1.0,smoothstep(0.0,0.14,kt),nw);L=max(L,l);H=max(H,l*nw);}return vec2(min(L,1.0),H);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vUv_g=uv;vP_g=position;vec4 m=modelViewMatrix*vec4(position,1.0);vN_g=normalize(normalMatrix*normal);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 c=vec3(0.0);float al=0.0,gl=0.0;vec2 q=(vUv_g*2.0-1.0)*10.0;float r=length(q),an=atan(q.x,q.y);
      float s0=smoothstep(8.0,2.0,r)*smoothstep(0.0,0.36,t0_g)*step(t0_g,0.42)*0.72;float on=step(0.42,t0_g),lip=smoothstep(1.3,0.0,abs(r-5.35))*0.55*on*st_g;
      vec2 LT=tgLotus(q+(vec2(h2(floor(q*27.0)),h2(floor(q*27.0)+7.0))-0.5)*0.035,kk_g,kt_g)*step(0.0,kk_g);float gr=h2(floor(q*27.0)),sand=LT.x*(0.55+0.45*gr)*on;float hot=exp(-kt_g*7.0)*step(0.0,kk_g);
      vec3 cs=mix(vec3(0.60,0.29,0.07),vec3(0.95,0.55,0.17),gr)*(0.42+0.04*kk_g+LT.y*hot*1.8);
      float rim=smoothstep(0.10,0.0,abs(r-6.0))*on*0.9;vec3 cr=vec3(1.0,0.72,0.34)*(0.5+hot*0.9);float sp=smoothstep(7.4,2.5,r)*(0.03+0.016*kk_g+hot*0.10)*step(0.0,kk_g);
      float ca=an*1.90986,ci=floor(ca),wo=(fbm(vec2(ci*3.7,r*2.6))-0.47)*1.3+(fbm(vec2(ci*1.3+4.0,r*9.0))-0.47)*0.35,dd=abs(fract(ca)-0.5-(h2(vec2(ci,3.0))-0.5)*0.5-wo*0.4)*r*0.5236,wd=0.13*smoothstep(mix(6.6,9.6,h2(vec2(ci,7.0))),5.2,r);float crk=smoothstep(wd,wd*0.35,dd)*step(4.9,r)*step(0.004,wd)*smoothstep(0.42,0.5,t0_g)*cf_g*0.9;
      al=max(max(s0,lip),max(sand*0.88,rim*0.6))*st_g;c=mix(vec3(0.012,0.010,0.012),cs,clamp(sand/max(al,0.01),0.0,1.0));c=mix(c,cr,rim/max(rim+sand+lip,0.01));c=(c*al+vec3(1.0,0.52,0.18)*sp*st_g)/max(al,1.0e-3);gl=0.0;if(al<0.004){gl=1.0;c=vec3(1.0,0.52,0.18)*sp*st_g;}if(crk>0.01){c=(c*max(al,gl)*(1.0-crk)+mix(vec3(0.018,0.012,0.009),vec3(1.0,0.30,0.05),hot*0.6*smoothstep(wd*0.6,0.0,dd))*crk);al=al+(1.0-al)*crk;c/=max(al,1.0e-3);gl=0.0;}
      al=clamp(al,0.0,1.0)*a_g*smoothstep(0.6,3.4,vV_g.z);gl*=a_g*smoothstep(0.6,3.4,vV_g.z);if(al+gl<0.004){discard;}FC=vec4(c*max(al,gl),al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
