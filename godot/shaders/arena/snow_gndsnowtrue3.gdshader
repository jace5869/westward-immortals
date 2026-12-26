shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the snow arena (gndsnowtrue): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D ctl_g : filter_linear_mipmap, repeat_disable;
uniform vec4 cB_g;
uniform vec4 gL_g;
uniform vec4 gS_g;
uniform vec4 gR_g;
uniform vec4 gK_g;
uniform vec4 gQ_g;
uniform vec3 c0_g;
uniform vec3 c1_g;
uniform vec3 c2_g;
uniform vec3 c3_g;
uniform vec3 c4_g;
uniform vec3 c5_g;
uniform vec3 gM_g;
uniform float surge_g;
uniform vec3 skD_g;
uniform vec3 skC_g;
uniform sampler2D iceT_g : filter_linear_mipmap, repeat_enable;
uniform vec4 snF_g;
varying vec3 eye_;
varying float vD_g;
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
float sH(vec2 q){vec2 w=sR(q);return texture(noise_t,vec2(w.x*0.052+0.3,w.y*0.2)).r;}
#define TX(T,l,s) textureGrad(T,vec3(kP*s,l),kX*s,kY*s)
void lay(inout vec4 gA,inout vec4 gN,inout vec2 kP,inout vec2 kX,inout vec2 kY,float w,float l,float s,vec3 c,float hk){if(w<0.01)return;vec4 a=TX(surf_a,l,s);float k=smoothstep(-0.2,0.2,(w-0.5)*1.3+(a.a-gA.a)*hk);if(k<0.004)return;gA=vec4(mix(gA.rgb,c*a.rgb*a.rgb*2.0,k),mix(gA.a,a.a,k));gN.b=mix(gN.b,0.92,k);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float gd = CUSTOM1.x; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vD_g=gd;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
vec2 snN=vec2(0.0);float snI=0.0;float snD=0.0;vec3 snE=vec3(0.0);vec4 gA=vec4(0.0);vec4 gN=vec4(0.0);vec3 gG=vec3(0.0);float gPud=0.0;float gSp=0.0;float gWet=0.0;vec2 kP=vec2(0.0);vec2 kX=vec2(0.0);vec2 kY=vec2(0.0);bool gn=false;mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
vec3 gW=vHz;
kP=gW.xz;kX=dFdx(kP);kY=dFdy(kP);vec3 gV=inverseTransformDirection(normalize(vNormal),viewMatrix);vec4 C=texture(ctl_g,(kP-cB_g.xy)*cB_g.zw);float n1=texture(noise_t,kP*0.093).r,n2=texture(noise_t,kP*0.41).r,n3=n1;float far_=vViewPosition.z;gn=far_<30.0;
      gA=vec4(0.4,0.4,0.4,0.5);gN=vec4(0.5,0.5,0.9,0.62);float rd=C.r+(n2-0.5)*0.42*gQ_g.z*step(0.01,C.r)*step(C.r,0.99),rw=clamp((rd-0.5)*2.4+0.5,0.0,1.0),sl=1.0-gV.y;
      if(rw<0.95&&sl<0.62){vec4 a0=TX(surf_a,gL_g.x,gS_g.x);gA=vec4(c0_g*a0.rgb*a0.rgb*2.0,a0.a);if(gn){gN=TX(surf_n,gL_g.x,gS_g.x);gN.b*=gQ_g.y;}gA.rgb*=mix(1.0,0.62+0.76*n1,0.75);
      float w1=smoothstep(0.62-gR_g.z*0.5,0.78-gR_g.z*0.5,n1*0.62+n3*0.4+(n2-0.5)*0.3);lay(gA,gN,kP,kX,kY,w1*step(0.001,gR_g.z),gL_g.y,gS_g.y,c1_g*(0.7+0.6*n2),0.35);
      float w2=clamp(C.g+(n2-0.5)*0.9*gQ_g.z*step(0.02,C.g),0.0,1.0);lay(gA,gN,kP,kX,kY,w2,gL_g.z,gS_g.z,c2_g*(0.72+0.56*n1),0.4);}
      if(rw>0.01&&sl<0.62){vec4 a=TX(surf_a,gL_g.w,gS_g.w),n=gn?TX(surf_n,gL_g.w,gS_g.w):vec4(0.5,0.5,0.8,0.62);float k=rw<0.95?smoothstep(-0.16,0.16,(rw-0.5)*1.3+(a.a-gA.a)*0.4):1.0;vec3 c=c3_g*a.rgb*a.rgb*2.0*(0.74+0.52*n1);float jo=gR_g.w*smoothstep(0.62,0.18,a.a+(n2-0.5)*0.5)*smoothstep(0.3,0.62,n1*0.6+n3*0.5+0.05);c=mix(c,c5_g*(0.35+0.7*n2),jo);n.b=mix(n.b*gQ_g.x,0.95,jo);gA=vec4(mix(gA.rgb,c,k),mix(gA.a,a.a,k));gN=mix(gN,n,k);}
      gG=vec3(0.0);if(sl>0.06){float w=smoothstep(0.16,0.42,sl+(n2-0.5)*0.22);vec3 tw=gV*gV;tw*=tw;tw=max(tw-0.06,0.0);tw/=tw.x+tw.y+tw.z;vec3 tp=gW*gR_g.y,tx=dFdx(tp),ty=dFdy(tp);vec4 a=vec4(0.0),m=vec4(0.5,0.5,0.9,0.62);
      if(tw.x>0.0){a+=textureGrad(surf_a,vec3(tp.zy,gR_g.x),tx.zy,ty.zy)*tw.x;if(gn){m=textureGrad(surf_n,vec3(tp.zy,gR_g.x),tx.zy,ty.zy);gG+=vec3(0.0,m.y*2.0-1.0,m.x*2.0-1.0)*tw.x;}}if(tw.y>0.0)a+=textureGrad(surf_a,vec3(tp.xz,gR_g.x),tx.xz,ty.xz)*tw.y;if(tw.z>0.0){a+=textureGrad(surf_a,vec3(tp.xy,gR_g.x),tx.xy,ty.xy)*tw.z;if(gn){m=textureGrad(surf_n,vec3(tp.xy,gR_g.x),tx.xy,ty.xy);gG+=vec3(m.xy*2.0-1.0,0.0)*tw.z;}}
      w=smoothstep(-0.2,0.2,(w-0.5)*1.3+(a.a-gA.a)*0.4);gA.rgb=mix(gA.rgb,c4_g*a.rgb*a.rgb*2.0*(0.7+0.6*n1),w);gG*=w;gN=mix(gN,vec4(0.5,0.5,m.b,m.a),w);}
      gSp=C.a;gWet=clamp(gK_g.x+C.b,0.0,1.0);gPud=smoothstep(0.5,0.62,C.b*1.15+gK_g.x*0.5+(n2-0.5)*0.5-gA.a*0.42+(n1-0.5)*0.3)*step(0.02,C.b+gK_g.x);gA.rgb*=mix(1.0,0.56,gWet*0.75+gPud*0.25);float iz=0.0;
      
      vec3 sV=normalize(gW-eye_);float nr=smoothstep(46.0,8.0,far_),zd=(0.5-gSp)*6.0+(n2-0.5)*0.55+(n1-0.5)*0.7;snI=step(0.004,gSp)*smoothstep(0.05,-0.05,zd);vec2 ww=sR(kP);
      float dr=texture(noise_t,vec2(ww.x*0.021-TIME*0.075,ww.y*0.23+sin(ww.x*0.21+TIME*0.35)*0.06)).r*0.5;dr=smoothstep(0.27,0.5,dr); 
      if(snI<0.99){float r0=sH(kP),cm=mix(1.0,0.4,smoothstep(0.15,0.7,C.g))*(1.0-smoothstep(0.2,0.8,rd));snN=vec2(r0-sH(kP+vec2(0.17,0.0)),r0-sH(kP+vec2(0.0,0.17)))*cm*(1.0-smoothstep(0.1,0.3,1.0-gV.y));gA.rgb*=mix(vec3(1.0),mix(vec3(0.70,0.78,0.93),vec3(1.09,1.06,1.03),smoothstep(0.32,0.66,r0)),cm);gA.rgb*=1.0+0.16*smoothstep(1.1,0.0,abs(zd-0.35))*step(0.004,gSp);gA.rgb=mix(gA.rgb,c0_g*1.08,dr*0.35);}
      if(snI>0.01){float iy=sqrt(1.0-(1.0-sV.y*sV.y)*0.583);vec2 ir=sV.xz*0.7634/iy;vec4 L=snLake(kP,ir,nr,TIME,1.0);float sh=smoothstep(-2.1,-0.15,zd+(n1-0.5)*1.5); 
        float du=smoothstep(0.62,0.88,texture(noise_t,vec2(ww.x*0.03,ww.y*0.13)+0.17).r*0.72+texture(noise_t,vec2(ww.x*0.12,ww.y*0.42)).r*0.34+sh*0.1);du=max(du*(0.2+0.5*n2),dr*0.5);vec3 ic=mix(L.rgb,vec3(0.52,0.74,0.80),L.w*0.8);ic=mix(ic,vec3(0.27,0.43,0.52)*(0.72+0.6*n2),sh*0.72);snE=ic*vec3(0.30,0.36,0.40)*snI*(1.0-du)*(1.0-sh*0.45);snE+=snSky(normalize(vec3(sV.x,-sV.y,sV.z)+vec3(n1-0.5,0.0,n2-0.5)*0.05),TIME)*snI*(1.0-du)*(1.0-sh)*(0.05+0.95*pow(1.0+sV.y,4.0))*0.75;ic=mix(ic,c0_g*vec3(0.70,0.86,1.02),du*0.8);
        gA.rgb=mix(gA.rgb,ic,snI);snD=max(du,max(smoothstep(0.0,0.4,sh),L.w*0.35));gN=mix(gN,vec4(0.5,0.5,mix(0.035+0.09*n1,0.92,snD),1.0),snI);}
      diffuseColor.rgb*=gA.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(gW.z<0.0?vec3(1.12,0.86,0.8):vec3(0.92,1.0,1.04)),gK_g.y*smoothstep(2.0,30.0,abs(gW.z)));
	
	
	
	
	float roughnessFactor=clamp(mix(mix(gN.b,gN.b*0.5,gWet),0.045,gPud),0.045,1.0);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	if(gn||sl>0.06){vec2 q=(gN.xy*2.0-1.0)*(1.0-gPud)*1.0;float fl=smoothstep(60.0,18.0,far_)*0.7+0.3;normal=normalize(normal+(viewMatrix*vec4(vec3(q.x,0.0,q.y)*fl+gG*1.2,0.0)).xyz);normal=normalize(normal+(viewMatrix*vec4(snN.x*1.5,0.0,snN.y*1.5,0.0)).xyz*mix(0.45,1.0,nr)*(1.0-snI));}
	
	
	
totalEmissiveRadiance+=snE;
      
      
      
	vec3 specC_=vec3(0.04);
specC_=mix(specC_,vec3(0.2),gPud);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	{vec3 hv=normalize(skD_g-sV);float gl=0.0;for(int i=0;i<1;i++){float sc=i==0?62.0:27.0;vec2 c=floor(kP*sc)+float(i)*31.0;vec3 gn=normalize(vec3((h2(c+7.0)-0.5)*1.3,1.0,(h2(c+19.0)-0.5)*1.3));vec2 f=fract(kP*sc)-0.5;gl+=smoothstep(0.99,0.9998,dot(gn,hv))*step(0.72,h2(c+3.0))*smoothstep(0.42,0.05,length(f))*(i==0?smoothstep(9.0,2.5,far_):smoothstep(24.0,9.0,far_)*smoothstep(4.0,9.0,far_)*0.45);}
      totalEmissiveRadiance+=(skC_g*7.0*liF_+vec3(0.25,0.4,0.7)*(1.0-liF_))*gl*(1.0-snI)*(1.0-smoothstep(0.2,0.8,C.r));ds_=min(ds_,vec3(mix(9.0,0.8,snI)));}

{float ao=mix(0.35,1.0,smoothstep(0.1,0.64,gN.a))*mix(0.25,1.0,liG_.a);id_*=ao;is_*=ao*ao;dd_*=mix(0.72,1.0,ao);ex_*=mix(0.72,1.0,ao);}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
