shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_disabled, blend_premul_alpha, depth_draw_never;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float uQ_g;
uniform vec4 wiF_g;
uniform float uA_g;
uniform float uSc_g;
uniform float uK_g;
varying vec3 eye_;
varying vec3 vN_g;
varying vec3 vV_g;
varying vec4 vF_g;
varying float vA_g;
float farShadow(vec3 w__) { return far_shadow((film_m * vec4(w__, 1.0)).xyz); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec3 D(inout float aS,float q){q=max(q,-2.0);float s=aS,k=max(0.0,q-15.0),r=1.2+q-k*0.35,t=s*(0.5+0.05*sin(q*0.55)),h=1.05*smoothstep(-1.0,5.0,q),a=q*0.5+1.2;
      vec3 p=vec3(sin(t)*r+s*1.6*(1.0-smoothstep(0.0,7.0,q)),2.5+2.6*(1.0-smoothstep(-1.0,7.0,q))+0.4*sin(q*0.5),cos(t)*r);p.x+=cos(a)*h*s;p.y+=sin(a)*h*0.8;p.y+=k*k*0.085+k*0.2;p.x*=1.0-0.75*smoothstep(15.0,27.0,q);p.y=max(p.y,1.0);return p;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float lens(inout vec4 fragc_,float z){float k=smoothstep(0.6,3.4,z);if(wiF_g.w>0.0&&z<wiF_g.w)k*=1.0-0.62*(1.0-smoothstep(0.55,1.25,length((fragc_.xy-wiF_g.xy)/wiF_g.z)));return k;}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 aF = CUSTOM1.xyz; float aS = CUSTOM1.w; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
float q=uQ_g+position.z;vec3 c=D(aS,q),T=normalize(D(aS,q+0.15)-D(aS,q-0.15)),X=normalize(cross(vec3(0.0,1.0,0.0),T)),Y=cross(T,X),p=c+X*position.x+Y*position.y,n=X*normal.x+Y*normal.y+T*normal.z;vN_g=normalize(normalMatrix*n);vF_g=vec4(position.z,aF.x,aF.y,aF.z);vA_g=smoothstep(-0.3,1.6,q)*(1.0-smoothstep(23.0,30.0,q));vec4 m=modelViewMatrix*vec4(p,1.0);vV_g=-m.xyz;POSITION=projectionMatrix*m;
}
void fragment() {
vec4 fragc_=FRAGCOORD;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 FC=vec4(0.0);
vec3 n=normalize(vN_g),v=normalize(vV_g);if(!FRONT_FACING)n=-n;vec3 sL=normalize((viewMatrix*vec4(fsun_,0.0)).xyz);float f=1.0-abs(dot(n,v)),r=pow(f,2.8),d=dot(n,sL)*0.5+0.5;
    float a=fbm(vec2(vF_g.y*9.0,vF_g.x*0.8-TIME*2.4)),b=fbm(vec2(vF_g.y*26.0+a*3.0,vF_g.x*1.7-TIME*4.2)),s=smoothstep(0.38,0.7,a*0.6+b*0.45),l=smoothstep(0.035,0.0,abs(a-0.48))+smoothstep(0.03,0.0,abs(a-0.6))*0.6;
    vec3 c=mix(vec3(0.004,0.085,0.052),vec3(0.12,0.50,0.27),d*d);c=mix(c,vec3(1.15,1.3,0.95),clamp(r*0.85+s*0.26*d,0.0,1.0));c+=vec3(1.0,0.72,0.26)*l*0.32;c*=0.5+0.7*d;
    if(uSc_g>0.0){float q=vF_g.x*uSc_g,w=abs(fract(q+0.5*step(0.5,fract(vF_g.y*7.0)))-0.5)*2.0;c+=vec3(0.75,0.85,0.5)*smoothstep(0.75,1.0,w)*0.3;}
    float al=uK_g+0.5*r+0.2*s+l*0.15;if(vF_g.z>0.5){vec3 h=normalize(sL+v);c=vec3(0.95,0.58,0.17)*(0.25+0.9*d)+vec3(1.4,1.1,0.6)*pow(max(dot(n,h),0.0),22.0)+vec3(1.0,0.8,0.45)*r*0.6;al=0.96;}c+=vec3(1.0,0.85,0.35)*vF_g.w;al=max(al,min(1.0,vF_g.w));
    float k=clamp(al,0.0,1.0)*vA_g*uA_g*lens(fragc_,vV_g.z);k*=smoothstep(0.0,0.22,uA_g*vA_g*1.25-a*0.85+0.22);if(k<0.004){discard;}FC=vec4(c*k,k);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
