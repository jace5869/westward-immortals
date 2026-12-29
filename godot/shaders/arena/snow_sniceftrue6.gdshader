shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the snow arena (sniceftrue): do not edit here
#include "../common.gdshaderinc"
uniform vec3 skD_g;
uniform vec3 skC_g;
uniform vec4 sfM_g;
uniform sampler2D sbT_g : filter_linear_mipmap, repeat_disable;
uniform sampler2D iceT_g : filter_linear_mipmap, repeat_enable;
uniform vec4 snF_g;
varying vec3 eye_;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
const vec2 sW=vec2(0.894,0.447);
vec2 sR(vec2 p){return vec2(dot(p,sW),dot(p,vec2(-sW.y,sW.x)));}
vec2 snFish(vec2 p,float T){vec2 q=p-snF_g.xy;float a=q.x*snF_g.z+q.y*snF_g.w,b=q.y*snF_g.z-q.x*snF_g.w,s=a/8.2;if(abs(s)>1.6)return vec2(0.0);b+=sin(a*0.46-T*1.15)*(1.0-s)*0.62;float d=abs(b),w=1.55*pow(max(0.0,1.0-s*s),0.6)*(0.5+0.5*s)+0.16*step(abs(s),1.0);w=max(w,2.1*smoothstep(-0.82,-1.14,s)*smoothstep(-1.28,-1.13,s));float m=smoothstep(w+0.45,w-0.35,d);float k=s*8.2;
 m=max(m,0.85*smoothstep(4.3,3.2,d)*smoothstep(0.0,0.5,k-1.1+d*0.75)*smoothstep(0.0,0.5,3.9-d*1.0-k));m=max(m,0.7*smoothstep(2.6,1.9,d)*smoothstep(0.0,0.4,k+4.1+d*0.7)*smoothstep(0.0,0.4,-2.5-d*0.6-k));float o=smoothstep(4.6,0.0,max(d-w,0.0)+max(abs(s)-1.0,0.0)*7.0)*(1.0-m),b1=m*smoothstep(0.34,0.05,abs(d-w*0.42))*smoothstep(0.35,0.6,sin(k*5.0)*0.5+0.5)*smoothstep(1.0,0.4,abs(s));return vec2(m,o*0.8+b1*0.32);}
vec3 snSky(vec3 v,float T){float a=atan(v.x,-v.z),y=v.y;float w=0.2+0.05*sin(a*5.0)+0.03*sin(a*13.0+2.0);float e=smoothstep(w-0.03,w+0.02,y)*exp(-max(0.0,y-w)*5.0)*smoothstep(-0.5,0.1,a)*smoothstep(1.9,1.3,a);float r=texture(noise_t,vec2(a*2.1+T*0.006,T*0.003)).r;return mix(vec3(0.08,0.95,0.52),vec3(0.22,0.35,0.85),smoothstep(0.0,0.3,y-w))*e*smoothstep(0.34,0.7,r);}
vec4 snLake(vec2 p,vec2 r,float k,float T,float fish){
 float b=texture(noise_t,(p+r*3.6)*0.031).r,a=texture(noise_t,(p+r*1.2)*0.085+0.4).r;vec3 c=mix(vec3(0.002,0.016,0.034),vec3(0.006,0.088,0.128),smoothstep(0.34,0.72,b));c+=vec3(0.012,0.135,0.125)*smoothstep(0.52,0.82,a*0.7+b*0.35);
 if(fish>0.0){vec2 f=p+r*2.1;vec2 m=snFish(f,T);c+=vec3(0.006,0.105,0.10)*m.y;c*=1.0-0.95*m.x*(1.0-m.y);vec2 h=snF_g.xy+snF_g.zw*6.6;vec2 e=vec2(-snF_g.w,snF_g.z)*0.62;float g=exp(-dot(f-h-e,f-h-e)*9.0)+exp(-dot(f-h+e,f-h+e)*9.0);c+=vec3(0.10,0.95,0.62)*g*0.8;}
 const float S=0.0769;vec2 R1=vec2(p.x*0.79-p.y*0.61,p.x*0.61+p.y*0.79),r1=vec2(r.x*0.79-r.y*0.61,r.x*0.61+r.y*0.79);
 
 float g1=texture(iceT_g,(p+r*0.16)*S).g,g2=texture(iceT_g,(p+r*0.42)*S).g;float bm=smoothstep(0.36,0.6,texture(noise_t,p*0.055+0.7).r);c=mix(c,vec3(0.36,0.64,0.70),g1*0.55*k*bm);c=mix(c,vec3(0.12,0.36,0.44),g2*(1.0-g1)*0.5*k*bm);
 
 float c0=texture(iceT_g,R1*S).r,c1=texture(iceT_g,(R1+r1*0.05)*S,0.8).r,c2=texture(iceT_g,(R1+r1*0.13)*S,1.8).r;c+=vec3(0.035,0.15,0.19)*(c2*1.1);c=mix(c,vec3(0.16,0.40,0.47),clamp(c1*0.75,0.0,1.0));
 float d0=texture(iceT_g,p*0.023+0.13).r,d1=texture(iceT_g,(p+r*0.35)*0.023+0.13,1.6).r,d2=texture(iceT_g,(p+r*0.9)*0.023+0.13,2.6).r;c+=vec3(0.035,0.17,0.21)*(d1+d2);float w=max(c0*0.42*mix(0.5,1.0,k),smoothstep(0.25,0.95,d0)*0.62*smoothstep(0.3,0.62,a));float z=texture(iceT_g,R1*0.19).b;w=max(w,z*z*1.1*k*smoothstep(0.5,0.75,a));
 return vec4(c,clamp(w,0.0,1.0));}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
vec3 iE=vec3(0.0);float iS=0.0;vec3 iN=vec3(0.0);mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}	
	
	vec3 sP=((-vViewPosition)*mat3(viewMatrix)+eye_),sN=inverseTransformDirection(normalize(vNormal),viewMatrix),sV=normalize(sP-eye_);float sD=length(vViewPosition),nr=smoothstep(60.0,14.0,sD);
      vec3 rr=refract(sV,sN,0.763);rr/=max(0.3,-dot(rr,sN));float kx=smoothstep(0.3,0.7,abs(sN.x)/(abs(sN.x)+abs(sN.z)+1.0e-4));
      #define TW(T,S,D) texture(T,(kx>0.5?vec2(sP.z+rr.z*D,sP.y+rr.y*D):vec2(sP.x+rr.x*D,sP.y+rr.y*D))*S)
      float fl=TW(noise_t,vec2(0.21,0.021),0.0).r,f2=TW(noise_t,vec2(0.63,0.07),0.0).r,be=texture(noise_t,vec2((sP.x+sP.z)*0.012,sP.y*0.17)).r,q1=TW(noise_t,vec2(0.047,0.047),1.6).r;
      vec4 i0=TW(iceT_g,vec2(0.11,0.05),0.0),i1=vec4(0.0);
      vec3 ice=mix(vec3(0.008,0.075,0.135),vec3(0.045,0.26,0.37),smoothstep(0.3,0.72,q1*0.7+fl*0.35));ice=mix(ice,vec3(0.17,0.47,0.57),smoothstep(0.5,0.78,fl)*0.55);ice=mix(ice,vec3(0.22,0.50,0.60),i1.r*0.45*nr);ice=mix(ice,vec3(0.55,0.78,0.85),i0.r*0.42*nr);ice=mix(ice,ice*vec3(0.55,0.6,0.66),smoothstep(0.52,0.62,be)*smoothstep(0.72,0.62,be)*0.6); 
      float fr=clamp(smoothstep(0.55,0.85,f2*0.6+fl*0.5)+i0.b*0.35,0.0,1.0);ice=mix(ice,vec3(0.56,0.71,0.80),fr*0.55);
      iS=smoothstep(0.42,0.7,sN.y+(f2-0.5)*0.5+(fl-0.5)*0.25+(1.0-vColor.r)*1.15);vec3 sno=vec3(0.65,0.72,0.84)*mix(0.86,1.08,f2);sno*=mix(vec3(1.0),vec3(0.80,0.86,0.95),smoothstep(0.55,0.7,be)*(1.0-smoothstep(0.5,0.9,sN.y)));
      float ao=vColor.g;diffuseColor.rgb=mix(ice,sno,iS)*mix(0.35,1.0,ao);
      float th=pow(max(dot(sV,skD_g),0.0),4.0);vec3 gl=mix(vec3(0.03,0.30,0.44),skC_g*vec3(0.62,0.50,0.4),th*0.3)*(0.35+0.9*fl);iE=gl*vColor.b*(1.0-iS)*(1.0-fr*0.4)*ao*0.44;
      {vec2 w=sP.xz-sfM_g.xy;float lx=w.x*sfM_g.z-w.y*sfM_g.w,ly=sP.y;vec3 rl=vec3(rr.x*sfM_g.z-rr.z*sfM_g.w,rr.y,rr.x*sfM_g.w+rr.z*sfM_g.z);vec2 nl=vec2(sN.x*sfM_g.z-sN.z*sfM_g.w,sN.y);vec2 pb=vec2(lx,ly)+rl.xy/max(0.35,-rl.z)*4.5+nl*1.7+vec2(f2-0.5,fl-0.5)*0.9; 
        vec2 ub=(pb-vec2(-2.2,23.5))/36.8+0.5;float in_=step(0.0,ub.x)*step(ub.x,1.0)*step(0.0,ub.y)*step(ub.y,1.0);vec4 B=texture(sbT_g,ub,1.6)*in_,B2=texture(sbT_g,ub,4.6)*in_;
        float L=exp(-dot((pb-vec2(-3.0,26.0))/vec2(23.0,24.0),(pb-vec2(-3.0,26.0))/vec2(23.0,24.0))),wm=clamp(smoothstep(6.0,-27.0,lx-(ly-20.0)*0.12)*0.9+0.06,0.0,1.0);
        vec3 body=mix(vec3(0.035,0.40,0.50),vec3(1.05,0.50,0.25),wm*wm)*(0.13+1.0*L)*(0.40+1.05*fl)+vec3(0.02,0.16,0.13)*smoothstep(30.0,100.0,ly);
        float k=min(1.0,B.r*1.02);body*=1.0-k;body+=B.r*vec3(0.012,0.055,0.075)*(0.25+1.6*B.g*B.g);body+=vec3(0.18,0.62,0.66)*max(0.0,B2.r-B.r)*0.5; 
        float ey=exp(-dot((ub-vec2(0.770,0.425))*vec2(95.0),(ub-vec2(0.770,0.425))*vec2(95.0))*0.5)*in_;body+=vec3(1.6,0.75,0.2)*ey*(0.55+0.45*sin(TIME*0.7));
        float veil=clamp(fr*0.8+i0.r*0.5*nr,0.0,1.0)*mix(1.0,0.45,B2.r);iE=body*(1.0-iS)*(1.0-veil*0.7)*mix(0.45,1.0,ao);diffuseColor.rgb*=mix(1.0,0.55,(1.0-iS)*(1.0-veil));}
      
	
	
	
	
	float roughnessFactor=mix(mix(0.09,0.42,fr),0.92,iS);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	normal=normalize(normal+(viewMatrix*vec4(iN,0.0)).xyz);
	
	
	
totalEmissiveRadiance+=iE;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
{float a=vColor.g;id_*=a;is_*=a*a*mix(1.0,0.3,iS);dd_*=mix(vec3(0.50,0.85,1.12),vec3(1.0),iS);ex_*=mix(vec3(0.50,0.85,1.12),vec3(1.0),iS);}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
