shader_type spatial;
render_mode fog_disabled, unshaded, shadows_disabled, cull_back, blend_premul_alpha, depth_draw_never;
// made by godot/tools/gl2gd.js from the bamboo arena (ShaderMaterial): do not edit here
#include "../common.gdshaderinc"

varying vec3 eye_;
varying vec2 p_g;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
float el(vec2 q,vec2 c,vec2 r,float a){q-=c;float s=sin(a),k=cos(a);q=vec2(q.x*k-q.y*s,q.x*s+q.y*k)/r;return length(q);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
p_g=(uv*2.0-1.0)*3.4;POSITION=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 FC=vec4(0.0);
float r=length(p_g);vec3 c=vec3(0.0);float a=0.0;
      if(r<1.02){float z=sqrt(max(0.0,1.0-r*r));vec2 s=p_g*(1.0+0.28*(1.0-z)),w=(vec2(fbm(s*1.9+3.0),fbm(s*1.9+9.0))-0.5)*0.34,q=s+w;
        
        float b=min(el(q,vec2(0.16,-0.1),vec2(0.3,0.25),0.3),el(q,vec2(0.33,-0.27),vec2(0.23,0.2),0.0));b=min(b,el(q,vec2(-0.1,0.17),vec2(0.17,0.145),0.0));b=min(b,el(q,vec2(0.06,0.46),vec2(0.075,0.23),0.45));b=min(b,el(q,vec2(-0.07,0.5),vec2(0.065,0.22),0.1));b=min(b,el(q,vec2(-0.23,-0.06),vec2(0.19,0.06),-0.35));b=min(b,el(q,vec2(-0.47,-0.28),vec2(0.14,0.17),0.0));b=min(b,el(q,vec2(-0.42,0.02),vec2(0.045,0.24),0.12));b=min(b,el(q,vec2(0.55,0.42),vec2(0.14,0.1),0.5));
        float sea=smoothstep(1.16,0.72,b+(fbm(s*7.0)-0.5)*0.5),f1=fbm(s*3.0+1.0),f2=fbm(s*13.0),f3=fbm(s*31.0);
        float h=0.93+0.2*(f1-0.5)+0.16*(f2-0.5)+0.1*(f3-0.5);vec2 y=s-vec2(0.1,-0.7);float ry=length(y),an=atan(y.x,y.y);h+=0.2*exp(-ry*22.0)+0.16*smoothstep(0.56,0.8,fbm(vec2(an*5.0,ry*0.6)))*exp(-ry*2.3)*smoothstep(0.02,0.09,ry);
        for(int i=0;i<9;i++){float k=float(i);vec2 o=(vec2(h2(vec2(k,3.0)),h2(vec2(k,8.0)))-0.5)*1.5;float cr=0.03+0.05*h2(vec2(k,5.0)),e=length(s-o)/cr;h+=(0.13*smoothstep(0.3,0.0,abs(e-1.0))-0.09*smoothstep(1.0,0.5,e))*0.8;}
        c=mix(vec3(1.0,0.965,0.88)*h,vec3(0.60,0.68,0.69)*h,sea*0.8);c*=0.72+0.28*pow(z,0.45);c*=0.92;a=smoothstep(1.006,0.994,r);
        float wisp=smoothstep(0.5,0.74,fbm(vec2(p_g.x*0.55+TIME*0.006,p_g.y*2.6+2.0))*0.65+fbm(vec2(p_g.x*1.6-TIME*0.009,p_g.y*6.0))*0.4)*smoothstep(0.75,-0.6,p_g.y);c=mix(c,vec3(0.20,0.27,0.29),wisp*0.6);c*=a;}
      float o=max(r-1.0,0.0);vec3 g=vec3(0.46,0.64,0.68)*(0.26*exp(-o*5.5)+0.14*exp(-o*1.7))+vec3(0.55,0.5,0.4)*0.035*exp(-pow((o-1.05)*5.0,2.0));g*=smoothstep(3.4,1.87,r);c+=g*(1.0-a)*(0.75+0.5*fbm(vec2(p_g.x*0.4+TIME*0.004,p_g.y*1.4)));FC=vec4(c,a);
ALBEDO=max(FC.rgb,vec3(0.0));ALPHA=clamp(FC.a,0.0,1.0);
}
