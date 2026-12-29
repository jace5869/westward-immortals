shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the court boss: do not edit here
#include "../fighter.gdshaderinc"
uniform vec3 uSunD_g;
uniform vec3 uSunC_g;
uniform float uMood_g;
uniform float uMark_g;
uniform sampler2D uFace_g : filter_linear_mipmap, repeat_disable;
varying vec3 eye_;
varying float vBid_g;
varying vec3 vBP_g;
varying vec3 vMre_g;
varying vec3 vBind_g;
varying vec3 vF_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float bH(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bF(vec3 p){return bN(p)*0.55+bN(p*2.13+3.1)*0.3+bN(p*4.7+1.7)*0.15;}
float bIs(float a){return step(abs(vBid_g-a),0.5);}
vec2 bRelief(vec3 p){ float h=0.0,d=0.0;
        if(bIs(5.0)>0.5){ float a=atan(p.x,p.z)*8.0, row=p.y*34.0, o=floor(row), x=fract(a+o*0.5)-0.5, y=fract(row), e=y-(1.0-sqrt(max(0.0,1.0-4.0*x*x)))*0.45, sc=smoothstep(0.0,0.14,e); h=sc*(1.0-0.7*y); d=1.0-sc; }
        else if(bIs(2.0)>0.5){ float n=bF(p*42.0); h=n*0.22+bF(p*13.0)*0.2; d=smoothstep(0.62,0.3,bF(p*9.0+4.0))*0.6; }
        else if(bIs(1.0)>0.5){ h=bF(p*60.0)*0.12+bF(p*17.0)*0.1; d=0.0; }
        else if(bIs(3.0)>0.5){ float ln=smoothstep(0.1,0.02,abs(fract(bF(p*5.5)*7.0)-0.5)); h=bF(p*8.0)*0.06-ln*0.5; d=ln; }
        else if(bIs(12.0)>0.5){ float ln=smoothstep(0.11,0.02,abs(fract(bF(p*6.5+9.0)*6.0)-0.5)); h=bF(p*42.0)*0.15-ln*0.6; d=ln*0.85+smoothstep(0.62,0.3,bF(p*9.0+4.0))*0.3; }
        else if(bIs(4.0)>0.5){ float w=sin(p.y*520.0)*sin((p.x+p.z)*520.0); h=w*0.1+bF(p*30.0)*0.1; d=0.3*bF(p*7.0); }
        else if(bIs(6.0)>0.5){ float a=atan(p.x,p.z); h=bN(vec3(a*70.0,p.y*9.0,length(p.xz)*70.0))*0.5; d=h*0.5; }
        else if(bIs(10.0)>0.5){ h=bF(p*55.0)*0.3; d=bF(p*12.0)*0.5; }
        else if(bIs(8.0)>0.5){ h=bN(vec3(p.x*90.0,p.y*90.0,p.z*6.0))*0.12; d=0.0; }
        else if(bIs(7.0)>0.5){ h=bF(p*30.0)*0.05; d=0.0; }
        return vec2(h,d); }
float hh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float bid = CUSTOM3.x; vec3 mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); vec3 fuv = vec3(CUSTOM3.y, CUSTOM3.z, CUSTOM3.w); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vBid_g=bid; vBP_g=position;
vMre_g=mre; vBind_g=position; vF_g=fuv;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb*COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
vec2 gBR=vec2(0.0);float gMetal=0.0;vec3 clearcoatSpecularDirect=vec3( 0.0 );vec3 clearcoatSpecularIndirect=vec3( 0.0 );vec3 sheenSpecularDirect=vec3( 0.0 );vec3 sheenSpecularIndirect=vec3(0.0 );mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	diffuseColor.rgb*=vColor.rgb;
      gMetal=vMre_g.x; vec3 fEm=vec3(0.0); if(state.y>0.0&&nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25<state.y) discard;
      if(vF_g.z>2.5){ vec4 q=texture(uFace_g,vec2(0.503+vF_g.x*0.494,0.497-vF_g.y*0.494)); diffuseColor.rgb*=q.rgb; }
      else if(vF_g.z>1.52&&vF_g.x>0.0&&vF_g.x<1.0&&vF_g.y>0.0&&vF_g.y<1.0){ vec4 q=texture(uFace_g,vec2(mod(uMood_g,2.0)*0.5+vF_g.x*0.5,0.5-floor(uMood_g*0.5)*0.5+vF_g.y*0.5)); diffuseColor.rgb=diffuseColor.rgb*(1.0-q.a)+q.rgb; fEm=q.rgb*1.0; }
      if(!FRONT_FACING) diffuseColor.rgb*=diffuseColor.rgb*0.55+0.12;
      diffuseColor.rgb=mix(diffuseColor.rgb,tint,state.z);
	
	
	
	float roughnessFactor=clamp(vMre_g.y,0.08,1.0);
	float metalnessFactor=vMre_g.x;
gMetal=metalnessFactor;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
      { gBR=bRelief(vBP_g); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); float fw=length(fwidth(vBP_g)); float amp=0.011*smoothstep(0.02,0.004,fw);
        vec3 gr=sign(det)*(dFdx(gBR.x)*r1+dFdy(gBR.x)*r2); vec3 n2=abs(det)*normal-amp*gr; if(dot(n2,n2)>1.0e-16) normal=normalize(n2); }
	
	
	
      { float nv2=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.0,1.0); totalEmissiveRadiance+=bIs(3.0)*diffuseColor.rgb*0.1*pow(1.0-nv2,2.0)+bIs(11.0)*diffuseColor.rgb*(0.06+0.3*pow(1.0-nv2,1.5))+bIs(1.0)*vec3(0.5,0.12,0.04)*diffuseColor.rgb*pow(1.0-nv2,3.0)*0.5; }
totalEmissiveRadiance+=diffuseColor.rgb*vMre_g.z+fEm;
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	vec3 rS=(viewMatrix*vec4(uSunD_g,0.0)).xyz;float rV=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),rm=pow(1.0-rV,3.2);float rL=smoothstep(-0.35,0.75,dot(normal,rS));outgoingLight+=(rim*0.5+uSunC_g*0.5)*(diffuseColor.rgb*0.7+0.18)*rm*rim_k*(0.35+1.5*rL)*(0.35+0.65*liF_);outgoingLight+=diffuseColor.rgb*(0.07+0.13*rV);
      {float hk=state.x*(0.28+0.72*rm);outgoingLight=outgoingLight*(1.0+hk*0.55)+vec3(1.0,0.40,0.10)*hk*0.62;}
      
      if(state.y>0.0) outgoingLight+=tint*smoothstep(0.1,0.0,nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25-state.y)*2.0;
      
      gl_FragColor.a=uMark_g;
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
