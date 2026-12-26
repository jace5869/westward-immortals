shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../fighter.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform vec3 uC_g;
uniform float uHot_g;
uniform float uTig_g;
uniform float uMood_g;
uniform float uMark_g;
uniform sampler2D uFace_g : filter_linear_mipmap, repeat_disable;
varying vec3 eye_;
varying vec3 vMre_g;
varying vec3 vBind_g;
varying vec3 vF_g;
varying vec3 vWo_g;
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
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec3 color = COLOR.rgb * COLOR.rgb; vec3 mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); vec3 fuv = vec3(CUSTOM3.x, CUSTOM3.y, CUSTOM3.z); mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vMre_g=mre; vBind_g=position; vF_g=fuv;
	
	
	
	
vWo_g=(modelMatrix*vec4(transformed,1.0)).xyz;
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb*COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
float gMetal=0.0;vec3 clearcoatSpecularDirect=vec3( 0.0 );vec3 clearcoatSpecularIndirect=vec3( 0.0 );vec3 sheenSpecularDirect=vec3( 0.0 );vec3 sheenSpecularIndirect=vec3(0.0 );mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	diffuseColor.rgb*=vColor.rgb;
      gMetal=vMre_g.x; vec3 fEm=vec3(0.0); if(state.y>0.0&&nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25<state.y) discard;
      if(vF_g.z>2.5){ vec4 q=texture(uFace_g,vec2(0.503+vF_g.x*0.494,0.497-vF_g.y*0.494)); diffuseColor.rgb*=q.rgb; }
      else if(vF_g.z>1.52&&vF_g.x>0.0&&vF_g.x<1.0&&vF_g.y>0.0&&vF_g.y<1.0){ vec4 q=texture(uFace_g,vec2(mod(uMood_g,2.0)*0.5+vF_g.x*0.5,0.5-floor(uMood_g*0.5)*0.5+vF_g.y*0.5)); diffuseColor.rgb=diffuseColor.rgb*(1.0-q.a)+q.rgb; fEm=q.rgb*1.0; }
      if(!FRONT_FACING) diffuseColor.rgb*=diffuseColor.rgb*0.55+0.12;
      diffuseColor.rgb=mix(diffuseColor.rgb,tint,state.z);
      vec3 bP=vBind_g*10.0;float bS=step(0.93,vMre_g.y),bT=step(vMre_g.y,0.3),b1=nn(bP*vec3(1.4,0.8,1.4)),b2=nn(bP*vec3(4.3,2.4,4.3)+7.0),b3=nn(bP*vec3(12.0,3.4,12.0)+3.0),nr=smoothstep(20.0,6.0,vViewPosition.z);
      float jg=(b3-0.5)*0.5,cv=nn(vec3(bP.x*2.1,bP.y*0.42,bP.z*2.1)+jg+11.0),cw=(0.03*smoothstep(0.45,0.85,b1+(b2-0.5)*0.5)-0.003)*(1.0-0.6*bT),cr=cw>0.0?1.0-smoothstep(cw*0.25,cw+fwidth(cv)*0.9,abs(cv-0.5)):0.0;cr*=(1.0-bS)*min(1.0,cw*60.0);
      float bH=(b2*0.026+b3*0.012*(0.4+0.6*nr))*(1.0-bT*0.75);
      if(bS>0.5){float hole=nn(bP*5.0+31.0);if(hole<0.2){discard;}bH=nn(bP*vec3(1.6,11.0,1.6))*0.03;diffuseColor.rgb*=0.86+0.3*b3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.2,0.15,0.13),smoothstep(0.6,0.9,b1)*0.5);}
      else{float ag=smoothstep(0.42,0.86,b1*0.5+b2*0.55);diffuseColor.rgb*=mix(vec3(1.04,1.02,0.98),vec3(0.6,0.45,0.3),ag*(0.55-0.25*uTig_g))*(0.86+0.26*b3);diffuseColor.rgb*=1.0-cr*0.88;}
      float mk=0.0;if(uTig_g>0.5&&bT<0.5){float jw=step(1.8,vBind_g.x);vec3 q=vBind_g-vec3(mix(1.2,2.4,jw),0.0,0.0);float ax=abs(q.x),wv=(b1-0.5)*0.045+(b2-0.5)*0.022,s1=sin((q.y+ax*0.75+wv)*50.0),tp=smoothstep(0.05,0.0,q.z),th=mix(1.05,0.45,smoothstep(0.02,0.2,ax))+(b1-0.5)*0.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.034,0.025,0.024)*(0.7+0.8*b3),smoothstep(th-0.05,th+0.09,s1+(b3-0.5)*0.16)*tp*(0.86+0.14*b2));
        if(jw<0.5){float pl=smoothstep(0.15,0.1,ax)*smoothstep(-0.1,-0.03,q.z);float rg=smoothstep(-0.5,0.7,sin(q.y*84.0+ax*ax*300.0+b2*1.5))*smoothstep(0.02,0.05,ax);diffuseColor.rgb*=mix(vec3(1.0),vec3(0.24,0.16,0.17)*(0.5+1.1*rg),pl);bH+=rg*pl*0.05;}
        if(jw<0.5&&q.z<-0.22){vec2 w=vec2(q.x,q.y-0.3)+(b2-0.5)*0.008;float g=max(max(step(abs(w.y-0.13),0.015)*step(ax,0.075),step(abs(w.y-0.065),0.014)*step(ax,0.055)),max(step(abs(w.y+0.008),0.016)*step(ax,0.09),step(ax,0.0135)*step(abs(w.y-0.06),0.075)));mk=g*(0.55+0.6*b3);diffuseColor.rgb*=1.0-g*0.9;}}
      float so=smoothstep(0.75,-0.1,vWo_g.y+(b2-0.5)*1.1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.075,0.058,0.05)*(0.6+0.9*b3),so*0.55);
	
	
	
	float roughnessFactor=clamp(vMre_g.y+(b2-0.5)*0.3+cr*0.3+so*0.4,0.12,1.0);
	float metalnessFactor=vMre_g.x;
gMetal=metalnessFactor;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
      {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(dFdx(bH)*r1+dFdy(bH)*r2);normal=normalize(abs(dt)*normal-g*1.5*smoothstep(40.0,10.0,vViewPosition.z));}
	
	
	
totalEmissiveRadiance+=diffuseColor.rgb*vMre_g.z*(0.25+uHot_g)+fEm;
      {vec3 q=uC_g-vWo_g;float l=length(q),k=max(0.0,dot(inverseTransformDirection(normal,viewMatrix),q/l));totalEmissiveRadiance+=(diffuseColor.rgb+0.02)*vec3(0.6,0.25,1.0)*uHot_g*k*k*9.0/(3.5+l*l);totalEmissiveRadiance+=vec3(0.45,0.13,1.0)*(cr*uHot_g*0.8*exp(-l*0.6)+mk*(0.35+0.6*uHot_g));float fr=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);totalEmissiveRadiance+=vec3(0.36,0.2,0.95)*fr*min(uHot_g,2.0)*(0.55*exp(-l*0.09))*(1.0-bS*0.5);}
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	vec3 rS=(viewMatrix*vec4(fsun_,0.0)).xyz;float rV=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),rm=pow(1.0-rV,3.2);float rL=smoothstep(-0.35,0.75,dot(normal,rS));outgoingLight+=(rim*0.5+sun_col*0.5)*(diffuseColor.rgb*0.7+0.18)*rm*rim_k*(0.35+1.5*rL)*(0.35+0.65*liF_);outgoingLight+=diffuseColor.rgb*(0.07+0.13*rV);
      {float hk=state.x*(0.28+0.72*rm);outgoingLight=outgoingLight*(1.0+hk*0.55)+vec3(1.0,0.40,0.10)*hk*0.62;}
      
      if(state.y>0.0) outgoingLight+=tint*smoothstep(0.1,0.0,nn(vBind_g*9.0)*0.75+nn(vBind_g*30.0)*0.25-state.y)*2.0;
      
      
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
