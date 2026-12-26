shader_type spatial;
render_mode ambient_light_disabled, cull_back;
// made by godot/tools/gl2gd.js from the bamboo arena (canelbb): do not edit here
#include "../common.gdshaderinc"
uniform vec3 skD_g;
uniform vec3 skC_g;
varying vec3 eye_;
varying float vH_g;
varying float vI_g;
varying vec2 vO_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; float bh = CUSTOM1.x; mat4 instanceMatrix = MODEL_MATRIX, modelMatrix = mat4(1.0), modelViewMatrix = VIEW_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
        vH_g=bh;vO_g=normal.xz;vI_g=0.3;float bp=0.0;
vI_g=fract(instanceMatrix[3].x*0.371+instanceMatrix[3].z*0.617);bp=instanceMatrix[3].x*0.7+instanceMatrix[3].z*0.5;
{float a=TIME*wind.z,h=max(0.0,position.y);transformed+=vec3(sin(a*1.1+bp+h*0.3),0.0,cos(a*0.9+bp))*0.03*h*0.35;}
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(transformed,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
if(gone(vHz,FRAGCOORD.xy,eye_)){discard;}	
	
	
	diffuseColor.rgb*=vColor.rgb;
        float jn=log(1.0+max(vH_g,0.0)*0.08500)/0.034,jf=fract(jn),jl=0.4+0.034*vH_g,dn=(jf<0.5?jf:jf-1.0)*jl;float px=fwidth(vH_g),an=atan(vO_g.x,vO_g.y);vec3 bW=((-vViewPosition)*mat3(viewMatrix)+eye_);float m1=texture(noise_t,vec2(an*0.16+vI_g,vH_g*0.05+vI_g)).r,m2=texture(noise_t,vec2(an*0.5+vI_g*3.0,vH_g*0.42)).r,m3=texture(noise_t,vec2(an*2.2,vH_g*0.07+vI_g)).r;
        float bloom=exp(-max(-dn,0.0)*8.0)*step(dn,0.004)*(0.45+0.55*m2)*smoothstep(0.3,0.05,px),li=smoothstep(0.55,0.68,m2*0.65+m1*0.4)*(0.4+0.6*vI_g);
        diffuseColor.rgb*=(0.62+0.76*m1)*(0.84+0.32*m3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.5,0.58,0.53),clamp(bloom*0.7,0.0,1.0));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.34,0.38,0.33),li*0.5);
        {float w=max(0.007,px*0.7);diffuseColor.rgb*=1.0-0.72*smoothstep(w*2.2,0.0,abs(dn+0.002))*min(1.0,0.012/w);}
        float mo=smoothstep(1.5,0.1,bW.y+(m2-0.5)*1.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.055,0.085,0.03)*(0.5+m3),mo*0.85);
	
	
{float ov=smoothstep(5.6,8.0,eye_.y)*vec4(open_at.x,0.0,open_at.y,open_at.w).w;if(ov>0.0){vec3 w=((-vViewPosition)*mat3(viewMatrix)+eye_),q=w-eye_;if(q.y<-0.1){vec2 g=eye_.xz+q.xz*eye_.y/-q.y-vec4(open_at.x,0.0,open_at.y,open_at.w).xz;float k=smoothstep(1.2,0.8,length(g/vec2(15.0,11.0)))*smoothstep(1.9,3.4,w.y)*ov;if(k>fract(52.9829189*fract(dot(FRAGCOORD.xy,vec2(0.06711056,0.00583715))))){discard;}}}}
	
	float roughnessFactor=clamp(0.33+0.3*m2+bloom*0.3+li*0.3+mo*0.5,0.2,1.0);
	float metalnessFactor=0.0000;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
	{float q=dn/0.02,sl=q*exp(-q*q)*1.1*smoothstep(0.035,0.008,px);normal=normalize(normal+(viewMatrix*vec4(0.0,sl,0.0,0.0)).xyz);}
	
	
	
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),viewMatrix)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
{vec3 V=normalize(vViewPosition),L=(viewMatrix*vec4(skD_g,0.0)).xyz;float rm=pow(1.0-clamp(dot(normal,V),0.0,1.0),2.6)*smoothstep(-0.3,0.8,dot(-V,L));ds_+=skC_g*vec3(0.8,1.0,0.95)*rm*(0.25+0.75*liF_)*0.55;}
	
	
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
