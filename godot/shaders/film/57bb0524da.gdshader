shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, depth_draw_opaque;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
global uniform vec4 cover;
global uniform vec3 cover_col;
global uniform vec4 grime;
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform sampler2D shT_g : filter_linear_mipmap, repeat_disable;
uniform vec4 w1_g;
uniform vec4 w2_g;
uniform vec4 hwF_g;
uniform vec4 gi_g;
varying vec3 eye_;
varying vec4 vQ_g;
varying vec3 vTj_g;
varying vec3 vTx_g;
varying vec3 vL_g;
varying float vE_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float sN(vec2 p){return texture(noise_t,p*0.125).r;}
vec3 shW(float x,float j,out vec4 c){float ax=min(1.0,abs(x)),ph=clamp(w1_g.y+((sN(vec2(x*2.6+w2_g.w,w1_g.x*0.7))-0.5)*1.3+x*0.22)*smoothstep(0.6,1.6,w1_g.y)*smoothstep(4.0,3.0,w1_g.y),0.0,4.0),r=ph*8.0,i=min(floor(r),31.0),f=r-i,u=(j*95.0+0.5)/96.0;
  c=mix(texture(shT_g,vec2(u,(i+0.5)/33.0)),texture(shT_g,vec2(u,(i+1.5)/33.0)),f);
  float X=x*w1_g.w,e=pow(max(0.0,1.0-pow(ax,2.8)),0.72),q=(X-w2_g.y)/w2_g.z+(sN(vec2(X*1.3+w2_g.w,w1_g.x*3.0))-0.5)*0.9,h=w1_g.z*e*(0.80+0.42*sN(vec2(X*0.42+w2_g.w,w1_g.x*0.9)))*(1.0-w2_g.x*exp(-q*q)),y=c.y*h,z=c.x*(0.5+0.5*e)-ax*ax*2.3;
  float fl=c.z+w1_g.x*7.0,am=smoothstep(0.02,0.4,c.y)*e,n1=sN(vec2(X*0.75+w2_g.w,fl*0.3)),n2=sN(vec2(X*2.1+5.0,fl*0.85));z+=((n1-0.5)*1.5+(n2-0.5)*0.45)*am;y+=((n2-0.5)*0.7+(n1-0.5)*0.5)*am*min(1.0,h*0.2);
  float lp=smoothstep(0.13,0.0,abs(j-0.53)),cu=smoothstep(1.2,1.9,w1_g.y)*smoothstep(3.6,2.6,w1_g.y),fg=sN(vec2(X*2.6+9.0,w1_g.x*1.6+n1));fg=smoothstep(0.42,0.8,fg);y-=lp*fg*1.25*cu*e;z+=lp*fg*0.55*cu;c.y*=e;
  return vec3(X,max(y,0.0),z);}
vec3 shGo(inout vec3 shP,inout vec4 vQ_v,inout vec3 vTj_v,inout vec3 vTx_v,inout vec3 vL_v,inout float vE_v,inout mat3 normalMatrix,inout vec3 position){vec4 c,q;float x=position.x,j=position.y,a=x>0.9?-0.03:0.03,b=j>0.97?-0.011:0.011;shP=shW(x,j,c);vec3 px=(shW(x+a,j,q)-shP)/a,pj=(shW(x,j+b,q)-shP)/b;vQ_v=vec4(shP.x,c.z,j,c.w);vE_v=c.y;vL_v=shP;vTx_v=normalize(normalMatrix*(px+vec3(1.0e-4,0.0,0.0)));vTj_v=normalize(normalMatrix*(pj+vec3(0.0,1.0e-4,0.0)));vec3 n=cross(pj,px);float l=length(n);return l>1.0e-5?n/l:vec3(0.0,1.0,0.0);}
void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;vec3 shP=vec3(0.0);vec4 vQ_v=vec4(0.0);vec3 vTj_v=vec3(0.0);vec3 vTx_v=vec3(0.0);vec3 vL_v=vec3(0.0);float vE_v=0.0;
	
	
	
	
	vec3 objectNormal=shGo(shP,vQ_v,vTj_v,vTx_v,vL_v,vE_v,normalMatrix,position);
	
	
	
	
	
	vec3 transformed=shP;
	
	
	
	
	
	
	
	
	
vQ_g=vQ_v;
vTj_g=vTj_v;
vTx_g=vTx_v;
vL_g=vL_v;
vE_g=vE_v;
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
vec3 shP=vec3(0.0);vec4 vQ_v=vec4(0.0);vec3 vTj_v=vec3(0.0);vec3 vTx_v=vec3(0.0);vec3 vL_v=vec3(0.0);float vE_v=0.0;mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	float shD=length(vViewPosition),shK=smoothstep(0.8,3.6,vViewPosition.z);if(hwF_g.w>0.0&&vViewPosition.z<hwF_g.w)shK*=1.0-0.86*(1.0-smoothstep(0.5,1.35,length((FRAGCOORD.xy-hwF_g.xy)/hwF_g.z)));
      float X=vQ_g.x,v=vQ_g.z,th=vQ_g.w,fl=vQ_g.y+w1_g.x*7.0,sd=w2_g.w;
      float s1=sN(vec2(X*1.25+sd,fl*0.3)),s2=sN(vec2(X*2.9+s1*2.0,fl*0.62+3.0)),s3=sN(vec2(X*7.0+s2*2.0,fl*1.7)),s4=sN(vec2(X*17.0,fl*5.5+s3*2.0));
      float wash=smoothstep(2.7,3.9,w1_g.y),cov=0.10+0.52*smoothstep(0.27,0.40,v)*smoothstep(0.66,0.53,v)+0.80*smoothstep(0.83,0.98,v)+0.55*smoothstep(0.17,0.0,v)+0.55*smoothstep(0.66,0.98,abs(X)/w1_g.w)+0.55*wash+0.40*smoothstep(0.055,0.0,abs(v-0.53))+0.45*w2_g.x*exp(-X*X/9.0)*smoothstep(0.18,0.32,v);
      float pat=s1*0.42+s2*0.36+s3*0.22,thr=mix(0.70,0.24,clamp(cov,0.0,1.0)),fo=smoothstep(thr,thr+0.13,pat+(s4-0.5)*0.10);
      float lace=smoothstep(0.085,0.0,abs(s2-0.49)-0.012)*smoothstep(thr-0.27,thr-0.03,pat)*0.75;fo=clamp(max(fo,lace*(0.55+0.9*s4)),0.0,1.0);float fb=fo*(0.62+0.5*s4+0.2*s3);
      float dk=smoothstep(0.05,0.9,th);vec3 thin=vec3(0.075,0.235,0.165),mid=vec3(0.010,0.105,0.100),deep=vec3(0.003,0.034,0.040);vec3 body=mix(mix(thin,mid,smoothstep(0.02,0.34,th)),deep,smoothstep(0.28,1.0,th));
      float snd=smoothstep(0.44,0.66,sN(vec2(X*0.8+s2*0.8,fl*0.22+7.0))*0.7+s3*0.3)*smoothstep(0.10,0.6,th);body=mix(body,vec3(0.155,0.098,0.040),snd*0.74);
      diffuseColor.rgb=mix(body,vec3(0.74,0.80,0.77),clamp(fb,0.0,1.0));
      float gw=exp(-dot((vL_g.xy-gi_g.xy)/gi_g.zw,(vL_g.xy-gi_g.xy)/gi_g.zw));diffuseColor.a=mix(mix(0.62,0.95,dk),0.46,gw*0.9);diffuseColor.a=max(diffuseColor.a,min(1.0,fb*1.05)*mix(1.0,0.62,gw))*smoothstep(0.0,0.06,vE_g*w1_g.z)*shK;float shS=(1.0-fo*0.7)*shK;
	
	
	
	
	float roughnessFactor=mix(0.10,0.92,clamp(fo*1.4,0.0,1.0));
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	{vec2 a=vec2(X*0.95,fl*0.36),b=vec2(X*3.1,fl*1.15);float e=0.16,g0=sN(a),h0=sN(b),q0=s3*fo;vec2 g=vec2(sN(a+vec2(e,0.0))-g0,sN(a+vec2(0.0,e))-g0)*2.6+vec2(sN(b+vec2(e,0.0))-h0,sN(b+vec2(0.0,e))-h0)*1.5;vec2 k=vec2(X*7.0+s2*2.0,fl*1.7);g+=vec2(sN(k+vec2(0.3,0.0))-s3,sN(k+vec2(0.0,0.3))-s3)*(0.5+1.6*fo);normal=normalize(normal-(normalize(vTx_g)*g.x+normalize(vTj_g)*g.y)*faceDirection);}
	
	
	
      {vec3 V=normalize(vViewPosition);float thr2=exp(-th*8.5),bk=pow(clamp(dot(-V,normalize((viewMatrix*vec4(fsun_,0.0)).xyz)),0.0,1.0),2.0),fr=1.0-abs(dot(normal,V));totalEmissiveRadiance+=sun_col*vec3(0.22,0.78,0.50)*thr2*(0.10+1.35*bk+0.20*fr)*(1.0-fo*0.55)*(0.55+0.9*s1);totalEmissiveRadiance+=vec3(0.02,0.12,0.10)*(1.0-dk*0.7)*(1.0-fo)+vec3(0.05,0.35,0.33)*gw*0.22*(1.0-fo);}
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	vec3 rv_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);outgoingLight+=mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rv_.y))*(0.04+0.96*pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),5.0));

	
	

	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);ALPHA=diffuseColor.a;
}
