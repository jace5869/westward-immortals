shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the bamboo boss: do not edit here
#include "../fighter.gdshaderinc"

varying vec3 eye_;
varying vec3 vMre_g;
varying vec3 vBind_g;
varying vec4 vAux_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float hh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bumpN(vec3 N,float h){ vec3 d1=dFdx(-vViewPosition),d2=dFdy(-vViewPosition); float h1=dFdx(h),h2=dFdy(h); vec3 r1=cross(d2,N),r2=cross(N,d1); float det=dot(d1,r1); vec3 g=sign(det)*(h1*r1+h2*r2); return normalize(abs(det)*N-g); }
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); vec4 aux = vec4(CUSTOM3.x, CUSTOM3.y, CUSTOM3.z, CUSTOM3.w); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
        vMre_g=mre; vBind_g=position; vAux_g=aux;
        if(aux.x>=2.0&&aux.x<3.0){ float w=aux.z*aux.z; transformed+=objectNormal*(w*0.0*0.045)+vec3(sin(TIME*1.7+position.y*9.0+position.x*7.0),0.0,cos(TIME*1.3+position.z*8.0))*(w*0.0035)+vec3(sin(TIME*47.0+position.y*40.0),0.0,cos(TIME*43.0+position.x*40.0))*(w*0.004*0.0); }
        if(aux.x>=4.0&&aux.x<5.0){ transformed.z+=sin(TIME*2.1+position.x*7.0+position.y*3.0)*0.012*aux.z*aux.z; }
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb*COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
float gR=0.0;float gM=0.0;float gE=0.0;float gH=0.0;float gFur=0.0;vec3 gEm=vec3(0.0);mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	diffuseColor.rgb*=vColor.rgb;
        float kd=floor(vAux_g.x+0.0005),ks=fract(vAux_g.x+0.0005)/0.9; gR=vMre_g.y; gM=vMre_g.x; gE=vMre_g.z; gH=0.0; gFur=0.0; gEm=vec3(0.0); vec3 c=diffuseColor.rgb;
        if(state.y>0.0&&nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25<state.y) discard;
        if(kd==1.0||kd==2.0||kd==7.0){
          float n1=nn(vBind_g*8.5),n2=nn(vBind_g*23.0+3.1),w=vAux_g.w+(n1-0.5)*1.55,band=abs(fract(w)-0.5)*2.0,wid=0.3+(n2-0.5)*0.66;
          float st=(1.0-smoothstep(wid-0.07,wid+0.07,band))*ks, fz=hh(floor(vBind_g*vec3(150.0,40.0,150.0)));
          c=mix(c*(0.74+0.5*fz),vec3(0.03,0.023,0.022)*(0.6+0.8*fz),st); gH=fz*0.0035; gFur=1.0; gR=mix(0.86,0.58,st);
          if(kd==2.0){ float v=vAux_g.z,uu=vAux_g.y/max(1.0-v,0.03),sid=floor(uu*1.5+1.5),k=abs(fract(uu*1.5+0.5)-0.5)*2.0,sl=0.55+0.45*hh(vec3(sid,floor(vMre_g.z*97.0),1.0)),q=v/sl; if(q>1.0||k>1.0-q*q*q*0.9-0.04) discard; c*=mix(0.74,1.04,v)*(0.9+0.2*hh(vec3(sid,floor(vMre_g.z*53.0),2.0))); gH=0.0; gE=0.0; }
          if(kd==1.0&&vAux_g.z>0.01){ float d=abs(vAux_g.y-floor(vAux_g.y+0.5))*0.03, sc=(1.0-smoothstep(0.0028,0.0058,d+(1.0-vAux_g.z)*0.006))*step(vAux_g.y,2.5)*step(-0.5,vAux_g.y); c=mix(c,vec3(0.56,0.3,0.29)*(0.8+0.4*fz),sc); gH=mix(gH,-0.004*(1.0-d/0.006),sc); gR=mix(gR,0.42,sc); gFur*=1.0-sc; }
          if(kd==7.0&&!FRONT_FACING){ c=vec3(0.5,0.37,0.27)*(0.75+0.4*fz); gFur=0.0; gR=0.7; }
        } else if(kd==5.0){
          float row=floor(vAux_g.z+0.001),fv=vAux_g.z-row,uu=vAux_g.y+0.5*mod(row,2.0),fu=fract(uu),pid=floor(uu)+row*17.0;
          float gap=smoothstep(0.0,0.07,fu)*smoothstep(1.0,0.93,fu), wear=nn(vBind_g*46.0)*0.6+hh(vec3(pid,1.0,2.0))*0.4;
          vec3 iron=mix(vec3(0.02,0.024,0.034),vec3(0.055,0.065,0.085),wear); iron=mix(iron,vec3(0.34,0.37,0.42),smoothstep(0.84,1.0,fv+wear*0.12)*0.65+smoothstep(0.8,1.0,wear)*0.25); iron*=0.35+0.65*gap;
          float lx=min(abs(fu-0.3),abs(fu-0.7)), lace=max((1.0-smoothstep(0.055,0.085,lx))*step(0.07,fv)*smoothstep(0.36,0.32,fv), smoothstep(0.075,0.05,fv)), tw=0.75+0.25*sin((fv*60.0+fu*40.0));
          c=mix(iron,vec3(0.035,0.3,0.13)*tw*1.25,lace); gM=mix(0.82,0.0,lace); gR=mix(0.3+0.3*wear,0.9,lace); gH=gap*(0.004+0.004*sin(fu*3.1416))+lace*0.0035-fv*0.002;
        } else if(kd==3.0){
          float e=vAux_g.y, br=nn(vec3(vBind_g.x*30.0,vBind_g.y*420.0,vBind_g.z*14.0)), ham=smoothstep(0.0,0.05,e-0.62-0.07*nn(vec3(vAux_g.z*26.0,1.0,2.0)));
          c=mix(vec3(0.3,0.33,0.39),vec3(0.78,0.82,0.88),ham)*(0.8+0.3*br); c=mix(c,vec3(1.0),smoothstep(0.93,1.0,e)); gR=mix(0.4,0.2,ham)+br*0.08; gM=0.82; gH=-smoothstep(0.12,0.0,abs(e-0.3))*0.002;
        } else if(kd==4.0){
          float u=vAux_g.y,v=vAux_g.z, tn=nn(vec3(u*7.0,v*3.0,1.7)), fr=nn(vec3(u*60.0,v*4.0,3.0));
          if(v>0.42&&tn>1.34-v*0.86) discard; if(v>0.965-0.05*fr) discard; float sx=u*5.3+0.25*sin(u*31.0), sl=abs(fract(sx)-0.5), s0=0.5+0.35*hh(vec3(floor(sx),1.0,1.0)); if(v>s0&&sl<0.006+0.07*(v-s0)) discard;
          float bd=smoothstep(0.014,0.008,abs(v-0.8))+smoothstep(0.006,0.003,abs(v-0.765))+smoothstep(0.006,0.003,abs(v-0.835)); c=mix(c,vec3(0.04,0.26,0.12),bd*(0.35+0.5*fr)); c=mix(c,vec3(0.12,0.13,0.13),smoothstep(0.55,1.0,v)*0.35);
          float wv=sin(vBind_g.x*900.0)*sin(vBind_g.y*900.0)*0.5+0.5; c*=0.78+0.3*wv; c=mix(c,c*vec3(1.5,1.5,1.3)+0.02,smoothstep(0.7,1.0,v)*fr*0.5);
          if(!FRONT_FACING) c=vec3(0.2,0.035,0.03)*(0.7+0.4*wv); gH=wv*0.0012; gR=0.93;
        } else if(kd==6.0){
          float r=length(vAux_g.yz), a=atan(vAux_g.z,vAux_g.y), ir=smoothstep(0.72,0.66,r), pu=smoothstep(0.36,0.31,length(vAux_g.yz*vec2(1.08,0.96))), lid=smoothstep(0.1,0.55,vAux_g.z);
          vec3 iris=mix(vec3(1.0,0.66,0.14),vec3(0.78,0.24,0.02),smoothstep(0.3,0.66,r))*(0.7+0.5*nn(vec3(a*9.0,r*8.0,1.0))); iris=mix(iris,vec3(0.1,0.03,0.0),smoothstep(0.56,0.7,r));
          c=mix(vec3(0.3,0.22,0.14),iris,ir); c=mix(c,vec3(0.005),pu)*(1.0-0.75*lid); gEm=iris*ir*(1.0-pu)*(1.0-0.8*lid)*0.85*1.0+vec3(1.0,0.95,0.85)*smoothstep(0.11,0.07,length(vAux_g.yz-vec2(-0.26,0.2)))*0.9; gR=0.1; gM=0.0;
        } else if(gM>0.5){ float br=nn(vBind_g*60.0); c*=0.82+0.36*br; gR=clamp(gR+(br-0.5)*0.25,0.1,1.0); }
        diffuseColor.rgb=mix(c,tint,state.z); diffuseColor.a*=1.0;
	
	
	
	float roughnessFactor=clamp(gR,0.08,1.0);
	float metalnessFactor=gM;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
if(gH!=0.0) normal=bumpN(normal,gH);
	
	
	
totalEmissiveRadiance+=diffuseColor.rgb*gE+gEm;
	vec3 specC_=vec3(0.04);
	vec3 liP_=vHz;vec4 liG_=vec4(0.0);float liF_=1.0;vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	float nv=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),fr=pow(1.0-nv,3.0);
        outgoingLight+=rim*(diffuseColor.rgb*1.6+0.12)*fr*rim_k*mix(0.55,1.35,gFur)*(0.3+0.7*clamp(normal.y*0.6+0.55,0.0,1.0))*(1.0-gM*0.6);
        outgoingLight+=diffuseColor.rgb*(1.0-gM)*vec3(1.0,0.8,0.6)*(0.05+0.17*nv);
        outgoingLight=mix(outgoingLight,vec3(1.0,0.93,0.8)*1.6,state.x);
        if(state.y>0.0) outgoingLight+=tint*smoothstep(0.1,0.0,nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25-state.y)*2.0;
        
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
