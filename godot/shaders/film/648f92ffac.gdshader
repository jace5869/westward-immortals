shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
#define STP 7
uniform float t_g;
uniform float amb_g;
uniform vec3 skyC_g;
uniform vec3 dusC_g;
uniform vec4 o_g;
uniform vec4 wiF_g;
uniform float LE_g;
uniform vec3 rk_g;
varying vec3 eye_;
varying vec3 vL_g;
varying vec3 vW_g;
varying vec3 vN_g;
varying float vZ_g;
varying float vM_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
mat3 mat3_(float a__, float b__, float c__, float d__, float e__, float f__, float g__, float h__, float i__) { return mat3(vec3(a__, b__, c__), vec3(d__, e__, f__), vec3(g__, h__, i__)); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float thin(inout vec4 fragc_,float z){float k=smoothstep(0.9,4.6,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
float wd(float u,float s){float n=fbm(vec2(u*1.15,s*3.0+1.0)),m=fbm(vec2(u*4.6,s*5.0+4.0));return max(0.0,1.95+3.6*(n-0.47)+1.4*(m-0.47))*smoothstep(1.0,3.2,u)*smoothstep(LE_g+0.9,LE_g-1.4,u);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float mk = CUSTOM1.x; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
vL_g=position;vM_g=mk;vec4 w=modelMatrix*vec4(position,1.0);vW_g=w.xyz;vN_g=normalize(mat3(modelMatrix)*normal);vec4 m=viewMatrix*w;vZ_g=-m.z;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
float b=t_g-0.62;if(b<0.0||vM_g<0.01){discard;}vec2 p=vL_g.xz;float op=smoothstep(0.0,0.06,b-p.y/LE_g*0.2)*(1.0-smoothstep(3.5,4.3,b)),heat=(exp(-b*0.36)+3.0*exp(-b*13.0))*(1.0-smoothstep(3.0,4.2,b)),wa=smoothstep(0.15,0.6,b)*(1.0-smoothstep(2.4,3.7,b));float w=wd(p.y,sign(p.x))*op,e=abs(p.x)-w;vec3 c;float al;
    if(e<0.0){vec3 V=normalize(vW_g-eye_);vec2 sl=vec2(V.x*o_g.w-V.z*o_g.z,V.x*o_g.z+V.z*o_g.w)/max(0.05,-V.y);const float D=1.9;float dp=D,hit=0.0,j=h2(fragc_.xy*0.37);vec2 q=p;for(int i=0;i<STP;i++){float d=(float(i)+0.6+j*0.4)/float(STP)*D;vec2 r=p+sl*d;float ww=wd(r.y,sign(r.x))*op*(1.0-0.42*d/D);q=r;if(abs(r.x)>ww){dp=d;hit=1.0;break;}}
      float s=fbm(vec2(q.y*1.8+q.x*0.6,dp*6.0)),s2=fbm(vec2(q.y*6.0,dp*17.0));vec3 rock=rk_g*(0.3+1.1*s)*(0.6+0.8*s2);
      if(hit>0.5){c=rock*(sun_col*0.55*smoothstep(0.5,0.0,dp)+amb_g*exp(-dp*1.4));c+=rock*vec3(3.6,1.0,0.16)*heat*smoothstep(0.25,D,dp);c+=vec3(1.9,0.46,0.05)*heat*smoothstep(0.055,0.0,abs(s-0.47))*smoothstep(0.15,0.9,dp);float f=smoothstep(0.52,0.62,fbm(vec2(q.y*3.2,dp*1.1-t_g*2.4)))*wa;c=mix(c,vec3(0.10,0.30,0.33)*(amb_g+0.6*sun_col)+vec3(0.9,1.0,1.0)*smoothstep(0.62,0.72,fbm(vec2(q.y*9.0,dp*2.0-t_g*3.4)))*0.8,f*0.62);}
      else{float n=fbm(q*vec2(1.6,1.1)+t_g*0.05),m=fbm(q*4.0);float v=smoothstep(0.20,0.02,abs(n-0.47)+(m-0.47)*0.24);c=vec3(0.05,0.022,0.014)+vec3(1.75,0.40,0.035)*heat*(0.20+1.25*v)+vec3(1.3,0.75,0.2)*heat*v*v*v*0.55;float f=smoothstep(0.50,0.60,fbm(vec2(q.x*2.2+0.3*m,q.y*0.7-t_g*1.3))+wa*0.10-0.04)*wa;c=mix(c,vec3(0.04,0.22,0.26)*(0.6+amb_g)+vec3(1.0,0.42,0.1)*heat*0.25+vec3(0.6,0.8,0.85)*smoothstep(0.60,0.68,fbm(vec2(q.x*5.0,q.y*2.2-t_g*3.0)))*0.5,f*0.85);}
      c*=mix(0.55,1.0,smoothstep(0.0,0.22,-e));al=1.0;}
    else{vec2 z=p*vec2(0.62,0.72)+vec2(3.0,7.0)+(vec2(fbm(p*0.6),fbm(p*0.6+4.0))-0.47)*2.4,i=floor(z),f=fract(z);float d1=9.0,d2=9.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),h=vec2(h2(i+g),h2(i+g+31.0));float d=length(g+h-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
      float n=fbm(p*0.9),m=fbm(p*3.1),cr=d2-d1,rc=smoothstep(3.6+3.0*n,0.2,e)*op*smoothstep(-0.4,2.2,p.y)*smoothstep(LE_g+2.0,LE_g,p.y);float ln=smoothstep(0.10*rc+0.015,0.01,cr)*smoothstep(0.04,0.2,rc),dirt=smoothstep(0.95,0.0,e+(m-0.47)*1.6)*op;
      float we=smoothstep(5.6,1.8,e+(n-0.47)*5.0+max(0.0,b-0.6)*1.25)*smoothstep(0.02,0.2,b)*smoothstep(-0.4,2.2,p.y)*smoothstep(LE_g+2.0,LE_g,p.y),fl=fbm(vec2(p.y*2.1+m,abs(p.x)*1.1+t_g*1.5)),fo=smoothstep(0.585,0.66,fl)*we;
      al=max(max(ln*0.92,dirt*0.72),we*0.6);c=mix(vec3(0.02,0.03,0.035)*(0.4+amb_g),rk_g*(0.35+0.7*m)*(0.35*sun_col+amb_g)*0.8,clamp(dirt*1.3-we*0.4,0.0,1.0))*al;c=mix(c,vec3(0.012,0.008,0.006),ln);c+=vec3(2.4,0.7,0.09)*ln*exp(-b*0.8)*smoothstep(0.3,0.8,rc)*op;c+=vec3(1.0,0.30,0.04)*exp(-e*1.7)*heat*0.16*op;c+=vec3(0.75,0.92,0.95)*(amb_g*0.8+0.7*sun_col)*fo*0.7;al=max(al,fo*0.6);c/=max(al,0.001);}
    al*=vM_g*smoothstep(0.5,2.0,vZ_g);if(al<0.004){discard;}FC=vec4(c*al,al);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
