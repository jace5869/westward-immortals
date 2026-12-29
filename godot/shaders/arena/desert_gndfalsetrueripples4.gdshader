shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the desert arena (gndfalsetrueripples): do not edit here
#include "../common.gdshaderinc"
uniform sampler2D ctl_g : filter_linear_mipmap, repeat_disable;
uniform float gale_g;
uniform vec3 dust_g;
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
      gSp=C.a;gWet=clamp(gK_g.x+C.b,0.0,1.0);gPud=smoothstep(0.5,0.62,C.b*1.15+gK_g.x*0.5+(n2-0.5)*0.5-gA.a*0.42+(n1-0.5)*0.3)*step(0.02,C.b+gK_g.x);gA.rgb*=mix(1.0,0.56,gWet*0.75+gPud*0.25);float iz=0.0;
      
      diffuseColor.rgb*=gA.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(gW.z<0.0?vec3(1.12,0.86,0.8):vec3(0.92,1.0,1.04)),gK_g.y*smoothstep(2.0,30.0,abs(gW.z)));
	
	
	
	
	float roughnessFactor=clamp(mix(mix(gN.b,gN.b*0.5,gWet),0.045,gPud),0.045,1.0);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	if(gn||sl>0.06){vec2 q=(gN.xy*2.0-1.0)*(1.0-gPud)*1.0;float fl=smoothstep(60.0,18.0,far_)*0.7+0.3;normal=normalize(normal+(viewMatrix*vec4(vec3(q.x,0.0,q.y)*fl+gG*1.2,0.0)).xyz);}{float ph=(kP.x+kP.y*0.17)*12.0+(n3-0.5)*42.0+(n1-0.5)*9.0;float am=smoothstep(40.0,9.0,far_)*(1.0-smoothstep(0.04,0.3,C.r+C.g))*smoothstep(0.36,0.6,n1*0.45+n3*0.6)*mix(0.3,1.0,smoothstep(-1.5,2.5,vD_g));
      vec2 q=vec2(kP.x*0.99+kP.y*0.15,kP.y*0.99-kP.x*0.15);float g=texture(noise_t,vec2(q.x*0.0055-TIME*0.03,q.y*0.016+0.3)).r;g=smoothstep(0.40-gale_g*0.3,0.62-gale_g*0.2,g);if(g>0.01){float a=texture(noise_t,vec2(q.x*0.013-TIME*0.085,q.y*0.13)).r,b=texture(noise_t,vec2(q.x*0.034-TIME*0.2,q.y*0.41+a*0.2)).r;g*=smoothstep(0.47,0.72,a*0.55+b*0.5)*(0.42+0.4*gale_g)*smoothstep(90.0,40.0,far_);diffuseColor.rgb=mix(diffuseColor.rgb,dust_g*0.62,g);am*=1.0-g;}
      normal=normalize(normal+(viewMatrix*vec4(vec3(1.0,0.0,0.17)*cos(ph+0.6*sin(ph))*am*0.34,0.0)).xyz);}
	
	
	
      
      
      
	vec3 specC_=vec3(0.04);
specC_=mix(specC_,vec3(0.2),gPud);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
{float ao=mix(0.35,1.0,smoothstep(0.1,0.64,gN.a))*mix(0.25,1.0,liG_.a);id_*=ao;is_*=ao*ao;dd_*=mix(0.72,1.0,ao);ex_*=mix(0.72,1.0,ao);}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
