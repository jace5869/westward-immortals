shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform mat4 film_m; uniform mat4 film_i;
#define fsun_ (mat3(film_i) * sun_dir)
uniform float uG_g;
uniform float uDis_g;
varying vec3 eye_;
varying vec4 vK_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }

void vertex() {
eye_ = (film_i * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec4 aK = CUSTOM1; mat4 modelMatrix = film_i * MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX * film_m, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vK_g=aK;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(1.0);vMapUv=UV;hz_=haze_at(vHz,CAMERA_POSITION_WORLD);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX * film_m;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	float fR=0.5,fM=0.0,fT=0.0;vec3 fE=vec3(0.0);{float pt=vK_g.x,pl=vK_g.y,v=vK_g.z;vec3 g;
        if(pt<0.5){ 
          float f=abs(fract(pl)-0.5)*2.0,a=texture(noise_t,vec2(pl*0.93,v*0.16)).r,b=texture(noise_t,vec2(pl*4.1+0.3,v*0.4)).r,e=texture(noise_t,vec2(pl*0.055+0.2,v*0.8)).r;
          g=mix(vec3(0.022,0.12,0.038),vec3(0.11,0.32,0.065),clamp(a*1.7-0.35,0.0,1.0));g*=0.72+0.75*smoothstep(0.38,0.62,b);
          float c=abs(fract(v*30.0+a*0.8-f*0.35)-0.5);g=mix(g,g*1.7+vec3(0.015,0.03,0.0),smoothstep(0.07,0.02,c)*0.5);
          g=mix(g,vec3(0.40,0.44,0.09),smoothstep(0.55,1.0,v+(e-0.5)*0.7)*0.7);g=mix(g,vec3(0.26,0.13,0.035),smoothstep(0.6,0.72,e)*0.4);
          g=mix(g,vec3(0.55,0.62,0.24),smoothstep(0.17,0.05,f));g*=mix(1.0,0.34,smoothstep(0.5,1.0,f));
          float s1=smoothstep(0.006,0.003,abs(v-0.86))+smoothstep(0.006,0.003,abs(v-0.882));g=mix(g,vec3(0.95,0.66,0.22),s1);fM=s1*0.8;fR=0.36+0.3*a;fT=1.0-s1;fE=vec3(0.75,1.0,0.35)*uG_g*(smoothstep(0.2,0.03,f)*0.9+0.06);
        }else if(pt<1.5){ 
          float x=abs(v-0.5)*2.0,y=pl*6.0,w=abs(fract(y)-0.5)+x*0.62,k=max(smoothstep(0.07,0.03,abs(w-0.42)),smoothstep(0.12,0.2,0.34-w)),t=0.82+0.18*sin(pl*220.0)*sin(v*70.0);k=max(k,smoothstep(0.86,0.92,x));g=mix(vec3(0.86,0.80,0.62),vec3(0.95,0.60,0.17),k)*t;fM=k*0.85;fR=mix(0.5,0.3,k);fE=vec3(1.0,0.8,0.4)*uG_g*0.25;
        }else if(pt<2.5){g=mix(vec3(0.62,0.58,0.27),vec3(0.30,0.42,0.10),v)*(0.8+0.4*texture(noise_t,vec2(pl*0.3,v*2.0)).r);fR=0.4;fT=0.2;}
        else if(pt<3.5){float a=texture(noise_t,vec2(pl*0.4,v*0.23)).r;g=mix(vec3(0.10,0.36,0.22),vec3(0.62,0.82,0.66),smoothstep(0.3,0.68,a));fR=0.13;fE=g*0.10;fT=0.35;}
        else if(pt<4.5){g=vec3(1.0,0.66,0.22);fM=1.0;fR=0.26;}
        else{float a=0.7+0.5*sin(pl*75.4);g=mix(vec3(0.06,0.33,0.17),vec3(0.95,0.70,0.28),clamp(smoothstep(2.2,2.35,v)+smoothstep(0.98,0.9,v)*0.8,0.0,1.0))*a;fR=0.6;}
        if(uDis_g>0.0){float z=texture(noise_t,vec2(pl*0.06,v*0.55)).r*1.1+(pt<1.5?(1.0-v)*0.5:pt<2.5?0.4:0.75);if(z<uDis_g*1.55){discard;}fE+=vec3(0.9,1.0,0.4)*smoothstep(0.09,0.0,z-uDis_g*1.55)*2.2;}
        diffuseColor.rgb=g;}
	
	
	
	float roughnessFactor=fR;
	float metalnessFactor=fM;
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
	
	
	
	vec3 specC_=vec3(0.04);
	
vec3 liP_=vHz;
vec4 liG_=texture(lamp_t,(liP_.xz-lamp_box.xy)*lamp_box.zw);
float liF_=farShadow(liP_+inverseTransformDirection(normalize(vNormal),VIEW_MATRIX)*(FRONT_FACING?0.07:-0.07));

vec3 irradiance=soft_light(inverseTransformDirection(normal,VIEW_MATRIX))/IPI;vec3 sunK_=vec3(liF_);
	
 irradiance+=liG_.rgb*liG_.rgb*(22.0/(1.0+max(liP_.y-1.0,0.0)*(0.5+0.12*liP_.y)));
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	{vec3 sL=normalize((viewMatrix*vec4(fsun_,0.0)).xyz);outgoingLight+=diffuseColor.rgb*vec3(1.7,1.75,0.6)*sun_col*max(0.0,-dot(normal,sL))*fT*0.8+fE;}

	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;vec3 rf_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),VIEW_MATRIX);is_=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*mix(hemi_b*3.0,hz0.rgb,smoothstep(-0.3,0.6,rf_.y))*(1.0-0.5*roughnessFactor)*(0.3+0.7*metalnessFactor);EMISSION=id_+ex_+ds_+is_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
