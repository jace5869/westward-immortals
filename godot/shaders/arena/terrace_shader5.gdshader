shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, depth_draw_never;
// made by godot/tools/gl2gd.js from the terrace arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D inst_t : filter_nearest, repeat_disable;
uniform vec2 k_g;
uniform vec3 lit_g;
uniform vec3 sha_g;
uniform vec3 sd_g;
uniform vec3 sk_g;
varying vec3 eye_;
varying vec2 u_g;
varying vec3 w_g;
varying vec3 r3_g;
varying vec4 hc_g;
varying float sd1_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
vec4 hazeV(vec3 w){vec3 v=w-eye_;float d=length(v);vec3 r=v/max(d,1.0e-3);float k=hz2.w,a=min(3.0,-(eye_.y-hz3.z)*k),b=min(3.0,-(w.y-hz3.z)*k);float m=abs(a-b)<0.01?exp(a):(exp(a)-exp(b))/(a-b);float f=(1.0-exp(-hz0.w*max(0.0,d-hz3.x)*m))*hz3.y;float s=pow(max(dot(r,hz2.xyz),0.0),hz1.w);return vec4(hz0.rgb+hz1.rgb*s,f);}
vec3 haze(vec3 c,vec3 w){vec4 h=hazeV(w);return mix(c,h.rgb,h.a);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 iA = texelFetch(inst_t, ivec2(0, INSTANCE_ID), 0); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
u_g=position.xy;vec3 c=iA.xyz+vec3(sin(TIME*0.11*k_g.y+iA.z)*0.8,sin(TIME*0.23*k_g.y+iA.x)*0.25,cos(TIME*0.09*k_g.y+iA.x)*0.8);vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);w_g=c+(R*u_g.x*1.35+U*u_g.y*0.8)*iA.w;sd1_g=fract(iA.x*0.137+iA.z*0.071);r3_g=R;hc_g=hazeV(w_g);POSITION=projectionMatrix*viewMatrix*vec4(w_g,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=length(u_g);if(r>1.0){discard;}vec2 q=u_g*0.42+sd1_g*7.0;float n=fbm(q*2.1+TIME*0.006),m=fbm(q*6.0+n-TIME*0.011);float d=(1.0-r)*1.25+(n-0.5)*1.15+(m-0.5)*0.6-0.12;float a=smoothstep(0.0,0.55,d)*smoothstep(1.0,0.72,r);if(a<0.01){discard;}vec3 v=normalize(eye_-w_g);vec3 N=normalize(r3_g*(u_g.x+(m-0.5)*0.9)+vec3(0.0,1.0,0.0)*(u_g.y+0.25+(n-0.5)*1.4)+v*0.55);float l=clamp(dot(N,sd_g)*0.55+0.45,0.0,1.0);float bk=max(dot(-v,sk_g),0.0);bk*=bk;bk*=bk*(1.0-a)*0.7;vec3 c=mix(sha_g,lit_g,l*l*(0.45+0.75*smoothstep(-0.8,0.7,u_g.y))+bk);float nr=smoothstep(2.0,9.0,length(eye_-w_g));FC=vec4(mix(c,hc_g.rgb,hc_g.a),a*k_g.x*nr);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
