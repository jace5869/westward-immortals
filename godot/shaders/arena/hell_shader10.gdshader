shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back;
// made by godot/tools/gl2gd.js from the hell arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform float k_g;
uniform sampler2D T_g : filter_linear_mipmap, repeat_disable;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float S(float i,vec2 p){i=mod(i,4.0);vec2 q=clamp(p*0.47+0.5,0.004,0.996);return texture(T_g,(q+vec2(mod(i,2.0),1.0-floor(i*0.5)))*0.5).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=uv*2.0-1.0;vec4 p=modelMatrix*vec4(position,1.0);w_g=p.xyz;POSITION=projectionMatrix*viewMatrix*p;
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=length(u_g);vec2 p=u_g;float a=fbm(p*2.2+TIME*0.12),b=fbm(p*4.3-TIME*0.17);p+=(vec2(a,b)-0.5)*0.07;float ph=TIME/8.0,i=floor(ph),f=fract(ph);float wv=smoothstep(0.74,1.0,f+(fbm(u_g*3.0+i)-0.5)*0.3);p+=u_g/max(r,0.05)*sin(r*22.0-TIME*5.0)*0.016*(1.0-abs(f-0.88)/0.12)*step(0.76,f);float s=mix(S(i,p),S(i+1.0,p),wv);float g=pow(max(0.0,1.0-r*r*0.72),1.2);vec3 li=mix(vec3(0.34,0.10,0.025),vec3(1.5,0.84,0.32),g*g)*(0.62+0.6*a);vec3 c=mix(vec3(0.022,0.014,0.012),li,s*s*(3.0-2.0*s));c*=smoothstep(1.0,0.86,r)*0.85+0.15;c*=1.0-0.35*smoothstep(0.03,0.0,abs(r-0.86));c+=vec3(0.5,0.35,0.18)*pow(max(0.0,1.0-abs(r-0.93)*14.0),2.0);c*=1.0+k_g*1.1;FC=vec4(mix(c,haze(c,w_g),0.45),1.0);
ALBEDO=max(FC.rgb,vec3(0.0));
}
