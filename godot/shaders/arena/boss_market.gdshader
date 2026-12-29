shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the market boss: do not edit here
#include "../fighter.gdshaderinc"
uniform vec3 uLampW_g;
uniform sampler2D uAtlas_g : source_color, filter_linear_mipmap, repeat_enable;
uniform float uGlow_g;
uniform float uLampI_g;
varying vec3 eye_;
varying vec4 vLm_g;
varying vec2 vLuv_g;
varying vec3 vLb_g;
varying vec3 vLampV_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float lh1(float n){return fract(sin(n*127.1)*43758.5453);}
float lh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lh3(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ln3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(lh3(i),lh3(i+vec3(1,0,0)),f.x),mix(lh3(i+vec3(0,1,0)),lh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(lh3(i+vec3(0,0,1)),lh3(i+vec3(1,0,1)),f.x),mix(lh3(i+vec3(0,1,1)),lh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 lBand(float u,float z,float h){ float a=abs(u)/2.2+0.022*sin(z*5.2); vec3 red=vec3(0.56,0.022,0.012),teal=vec3(0.004,0.13,0.16),gold=vec3(0.86,0.43,0.035),cream=vec3(0.86,0.72,0.5);
        vec3 c=a<0.055?gold:a<0.37?red:a<0.415?gold:a<0.68?teal:a<0.725?gold:a<0.9?red:gold; if(a>0.055&&a<0.37&&h>0.84) c=gold; if(a>0.415&&a<0.68&&h>0.88) c=cream; if(a>0.725&&a<0.9&&h<0.12) c=teal; return c; }
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 lmat = vec4(CUSTOM3.x, CUSTOM3.y, CUSTOM3.z, CUSTOM3.w); vec2 luv = UV; float lsw = UV2.x; mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vLm_g=lmat; vLuv_g=luv; vLb_g=position;
	
	
{ float ph=dot(transformed,vec3(1.3,2.1,2.7)); transformed+=objectNormal*(lsw*1.0*(sin(ph-TIME*4.6)*0.034+sin(ph*2.3+TIME*6.3)*0.014))+vec3(0.0)*(lsw*lsw); vLampV_g=(viewMatrix*vec4(uLampW_g,1.0)).xyz; }
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb*COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
float lMetal=0.0;float lRough=0.0;float lH=0.0;float lPaper=0.0;float lMd=0.0;float lNv=0.0;vec3 lEmi=vec3(0.0);mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	diffuseColor.rgb*=vColor.rgb;
      lMd=floor(vLm_g.w+0.5); lMetal=vLm_g.x; lRough=vLm_g.y; lEmi=vec3(0.0); lH=0.0; lPaper=0.0;
      if(state.y>0.0&&ln3(vLb_g*3.0)*0.75+ln3(vLb_g*11.0)*0.25<state.y) discard;
      if(1.0<0.995&&lh2(FRAGCOORD.xy)>1.0) discard;
      float gn=ln3(vLb_g*14.0)*0.6+ln3(vLb_g*47.0)*0.4;
      if(lMd==1.0){ vec4 q=texture(uAtlas_g,vLuv_g); float fib=0.88+0.24*gn;
        if(FRONT_FACING){ diffuseColor.rgb*=q.rgb*fib*0.62; lEmi=(pow(q.rgb,vec3(1.15))*0.82+vec3(0.2,0.06,0.008))*vec3(1.0,0.74,0.42)*(q.a*q.a)*fib*vLm_g.z*1.7; lPaper=1.0; lH=(1.0-q.a)*0.014+gn*0.0012; }
        else { vec3 c=mix(vec3(1.0,0.74,0.42),q.rgb,0.28)*(0.16+0.84*q.a)*fib; diffuseColor.rgb=c*0.5; lEmi=c*1.7*vLm_g.z; lPaper=2.0; } }
      else if(lMd==2.0||lMd==7.0){ vec2 p=vLuv_g*vec2(6.2,12.4); float R=0.64,wd=1.0,sh=1.0; vec2 wc=vec2(0.0),wl=vec2(0.0);
        for(int k=-1;k<=2;k++){ float row=floor(p.y)+float(k),off=mod(row,2.0)*0.5,cx=floor(p.x-off+0.5)+off; vec2 l=(p-vec2(cx,row))*vec2(1.0,0.5); float d=length(l); if(d<R){ wd=d/R; wc=vec2(cx,row); wl=l/R; sh=1.0; } else sh=min(sh,d-R); }
        float h=lh2(wc); vec3 base=lMd==7.0?lBand(wc.x/6.2,wc.y/12.4,h):diffuseColor.rgb; float rimQ=smoothstep(0.78,0.88,wd), seq=smoothstep(0.2,0.15,length(wl-vec2(0.0,-0.4)));
        vec3 col=base*(0.74+0.4*h)*(0.5+0.5*smoothstep(1.0,-0.5,wl.y))*(0.92+0.16*gn); col=mix(col,vec3(0.95,0.6,0.14),rimQ*0.9); col=mix(col,vec3(1.0,0.88,0.62),seq); col*=0.4+0.6*smoothstep(0.0,0.16,sh);
        lMetal=mix(lMetal,0.9,max(rimQ*0.9,seq)); lRough=mix(lRough,0.34,rimQ); lRough=mix(lRough,0.12,seq); lH=(sqrt(max(0.0,1.0-wd*wd))*0.6-wl.y*0.5)*0.016; diffuseColor.rgb=col; lEmi=col*vLm_g.z; }
      else if(lMd==3.0){ float i=floor(vLuv_g.x),f=fract(vLuv_g.x)-0.5,h1=lh1(i),len=0.62+0.38*h1,v=vLuv_g.y/len; if(v>1.0) discard;
        float wob=sin(vLuv_g.y*7.0+h1*40.0)*0.16*vLuv_g.y,w=0.5*min(1.0,(1.0-v)*2.4+0.1)*(0.8+0.2*lh1(i+7.3))+0.06*(1.0-v),e=abs(f+wob)/max(w,0.001); if(e>1.0) discard;
        diffuseColor.rgb*=(0.56+0.4*lh1(i+3.1))*(1.0-0.55*e*e)*(0.55+0.45*smoothstep(0.0,0.5,vLuv_g.y)); lEmi=diffuseColor.rgb*vLm_g.z; }
      else if(lMd==4.0){ float fz=ln3(vLb_g*150.0)*0.5+ln3(vLb_g*70.0)*0.3+ln3(vLb_g*31.0)*0.2; diffuseColor.rgb*=0.5+0.95*fz*fz*1.6; lH=fz*0.012; lEmi=diffuseColor.rgb*vLm_g.z; }
      else if(lMd==5.0){ float kk=abs(fract(vLuv_g.y*2.7)-0.5); diffuseColor.rgb*=(0.75+0.4*gn)*(1.0-0.6*smoothstep(0.05,0.0,kk)); lEmi=diffuseColor.rgb*vLm_g.z; }
      else { diffuseColor.rgb*=0.88+0.24*gn; lEmi=diffuseColor.rgb*vLm_g.z; }
      diffuseColor.rgb=mix(diffuseColor.rgb,tint,state.z);
	
	
	
	float roughnessFactor=clamp(lRough,0.05,1.0);
	float metalnessFactor=clamp(lMetal,0.0,1.0);
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
      { vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); float bx=dFdx(lH),by=dFdy(lH); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); vec3 bg=sign(det)*(bx*r1+by*r2); float bl=length(bg); bg*=min(1.0,abs(det)*1.4/max(bl,1.0e-9)); normal=normalize(abs(det)*normal-bg+normal*1.0e-9); }
	
	
	
      lNv=abs(dot(normal,normalize(vViewPosition))); totalEmissiveRadiance+=lEmi*uGlow_g*(lPaper>0.5?(0.42+0.58*pow(lNv,1.3)):1.0);
	vec3 specC_=vec3(0.04);
	vec3 liP_=vHz;vec4 liG_=vec4(0.0);float liF_=1.0;vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
      { vec3 Ld=vLampV_g+vViewPosition; float d2=dot(Ld,Ld),nl=dot(normal,Ld*inversesqrt(d2+1.0e-4)); ex_+=diffuseColor.rgb*vec3(1.0,0.5,0.17)*(min(uGlow_g,2.2)*uLampI_g*(lPaper>0.5?0.15:lMd==3.0?0.6:1.0)*clamp(nl*0.65+0.35,0.0,1.0)/(1.0+d2*0.28)); }
	
	
	{ float rm=pow(1.0-lNv,3.0); outgoingLight+=diffuseColor.rgb*vec3(1.0,0.9,0.8)*rm*((lMd==3.0||lMd==4.0)?0.9:0.35); outgoingLight=mix(outgoingLight,vec3(1.0,0.93,0.8)*1.6,state.x); }
      
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
