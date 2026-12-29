shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the webs arena (gndfalsetruewbG): do not edit here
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
#define TX(T,l,s) textureGrad(T,vec3(kP*s,l),kX*s,kY*s)
void lay(inout vec4 gA,inout vec4 gN,inout vec2 kP,inout vec2 kX,inout vec2 kY,float w,float l,float s,vec3 c,float hk){if(w<0.01)return;vec4 a=TX(surf_a,l,s);float k=smoothstep(-0.2,0.2,(w-0.5)*1.3+(a.a-gA.a)*hk);if(k<0.004)return;gA=vec4(mix(gA.rgb,c*a.rgb*a.rgb*2.0,k),mix(gA.a,a.a,k));gN.b=mix(gN.b,0.92,k);}
const vec3 wbS=vec3(0.4497,0.7995,-0.3967),wbF=vec3(11.0,0.0,1.0),wbLake=vec3(0.36,4.3,4.1),wbWarm=vec3(6.6,3.7,1.5),wbDay=vec3(2.6,3.1,3.4);
float wbIn(vec3 P){vec3 q=P-wbF;q-=wbS*dot(q,wbS);return smoothstep(6.6,5.2,length(q));}
vec3 wbGlow(vec3 P,vec3 N,float s){
  float zz=clamp((P.x-18.0)*0.8,3.0,20.0);vec3 a=vec3(clamp(P.x,24.0,57.0),-0.6,clamp(P.z,-zz,zz))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*(0.13+0.87*max(0.0,-a.y))*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0042);
  a=vec3(33.0,13.0,0.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);c+=wbWarm*max(0.0,dot(N,a)*(1.0-s)+s)/(1.0+q*0.0125);
  a=vec3(11.5,0.6,1.0)-P;q=dot(a,a)+0.05;a*=inversesqrt(q);return c+wbDay*max(0.0,dot(N,a)*(1.0-s)+s)*(0.25+0.75*max(0.0,0.25-a.y))/(1.0+q*0.012);}
vec3 wbShine(vec3 P,vec3 R,float g){ 
  float n=mix(5.0,90.0,g*g);vec3 a=vec3(clamp(P.x+R.x*9.0,24.0,57.0),1.0,clamp(P.z+R.z*9.0,-14.0,14.0))-P;float q=dot(a,a)+0.05;a*=inversesqrt(q);
  vec3 c=wbLake*0.12*pow(max(dot(R,a),0.0),n*0.5)/(1.0+q*0.004);a=vec3(33.0,13.0,0.0)-P;q=dot(a,a);a*=inversesqrt(q);c+=wbWarm*0.55*pow(max(dot(R,a),0.0),n)/(1.0+q*0.0012);
  a=normalize(wbF+wbS*9.0-P);return c+wbDay*0.5*pow(max(dot(R,a),0.0),n*0.8);}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float gd = CUSTOM1.x; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vD_g=gd;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
vec4 gA=vec4(0.0);vec4 gN=vec4(0.0);vec3 gG=vec3(0.0);float gPud=0.0;float gSp=0.0;float gWet=0.0;vec2 kP=vec2(0.0);vec2 kX=vec2(0.0);vec2 kY=vec2(0.0);bool gn=false;mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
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
      {float rdw=smoothstep(0.25,0.75,C.r);gN.xy=mix(gN.xy,vec2(0.5),0.5*rdw);lay(gA,gN,kP,kX,kY,rdw*smoothstep(0.41,0.60,n3*0.55+n1*0.45),gL_g.x,gS_g.x,c0_g*0.6,0.25);float kk=1.0-smoothstep(0.15,0.75,C.r);if(kk>0.02){float rk=texture(noise_t,kP*0.024+0.13).r*8.0+texture(noise_t,kP*0.13+0.4).r*1.2,rf=fract(rk);float dam=smoothstep(0.80,0.93,rf)*smoothstep(1.0,0.97,rf)*kk;gA.rgb=mix(gA.rgb,vec3(0.34,0.30,0.235)*(0.7+0.6*n2),dam*0.8);C.b=max(C.b,smoothstep(0.3,0.9,rf)*kk*0.58*(1.0-dam));gN.b=mix(gN.b,0.45,dam);}}gSp=C.a;gWet=clamp(gK_g.x+C.b,0.0,1.0);gPud=smoothstep(0.5,0.62,C.b*1.15+gK_g.x*0.5+(n2-0.5)*0.5-gA.a*0.42+(n1-0.5)*0.3)*step(0.02,C.b+gK_g.x);gA.rgb*=mix(1.0,0.56,gWet*0.75+gPud*0.25);float iz=0.0;
      
      diffuseColor.rgb*=gA.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(gW.z<0.0?vec3(1.12,0.86,0.8):vec3(0.92,1.0,1.04)),gK_g.y*smoothstep(2.0,30.0,abs(gW.z)));
	
	
	
	
	float roughnessFactor=clamp(mix(mix(gN.b,gN.b*0.5,gWet),0.045,gPud),0.045,1.0);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	if(gn||sl>0.06){vec2 q=(gN.xy*2.0-1.0)*(1.0-gPud)*1.0;float fl=smoothstep(60.0,18.0,far_)*0.7+0.3;normal=normalize(normal+(viewMatrix*vec4(vec3(q.x,0.0,q.y)*fl+gG*1.2,0.0)).xyz);}
	
	
	
      
      
      
	vec3 specC_=vec3(0.04);
specC_=mix(specC_,vec3(0.2),gPud);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float wbB=wbIn(liP_),liF_=wbB<=0.0?0.0:farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_*wbB);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	{vec3 wN=inverseTransformDirection(normal,viewMatrix),wV=normalize(eye_-liP_),wR=reflect(-wV,wN);float wg=clamp(1.0-roughnessFactor,0.0,1.0),wF=(0.04+0.5*pow(1.0-max(dot(wN,wV),0.0),4.0))*wg*(1.0+wg);
      vec3 wS=wbShine(liP_,wR,wg);ds_+=min(wS*wF*1.7,vec3(1.1));}

{float ao=mix(0.35,1.0,smoothstep(0.1,0.64,gN.a))*mix(0.25,1.0,liG_.a);id_*=ao;is_*=ao*ao;dd_*=mix(0.72,1.0,ao);ex_*=mix(0.72,1.0,ao);}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
