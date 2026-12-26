shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the flame boss: do not edit here
#include "../fighter.gdshaderinc"
uniform sampler2D uPat_g : filter_linear_mipmap, repeat_enable;
uniform float uHeat_g;
uniform float uMouth_g;
varying vec3 eye_;
varying vec3 vMre_g;
varying vec3 vBind_g;
varying vec4 vPat_g;
varying vec2 vUb_g;
varying vec3 vHz;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec4 vColor;
varying vec2 vMapUv;
varying vec4 hz_;
float farShadow(vec3 w__) { return far_shadow(w__); }
vec3 inverseTransformDirection(vec3 d__, mat4 m__) { return normalize((vec4(d__, 0.0) * m__).xyz); }
float bh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bHt(vec4 t){return t.r*vPat_g.x*0.0035+t.g*vPat_g.y*0.014-t.b*vPat_g.z*0.006+(t.a-0.5)*vPat_g.w*0.0022;}
void vertex() {
eye_ = CAMERA_POSITION_WORLD; vec3 position = VERTEX, normal = NORMAL; vec2 uv = UV; vec4 color = COLOR; vec3 mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); vec4 pat = vec4(CUSTOM3.x, CUSTOM3.y, CUSTOM3.z, CUSTOM3.w); mat4 modelMatrix = MODEL_MATRIX, modelViewMatrix = VIEW_MATRIX * MODEL_MATRIX; mat3 normalMatrix = mat3(VIEW_MATRIX) * MODEL_NORMAL_MATRIX; mat4 viewMatrix = VIEW_MATRIX, projectionMatrix = PROJECTION_MATRIX;
	
	
	
	
	vec3 objectNormal=normal;
	
	
	
	
	
	vec3 transformed=position;
vMre_g=mre; vPat_g=pat; vBind_g=position; vUb_g=uv;
	
	
	
	
	
	
	
	
	
VERTEX=transformed;NORMAL=objectNormal;posed(VERTEX,NORMAL,CUSTOM1,CUSTOM2,pose.xyz);objectNormal=NORMAL;vHz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;vViewPosition=-(VIEW_MATRIX*vec4(vHz,1.0)).xyz;vNormal=mat3(VIEW_MATRIX)*normalize(MODEL_NORMAL_MATRIX*objectNormal);vColor=vec4(COLOR.rgb*COLOR.rgb,1.0);vMapUv=UV;hz_=haze_at(vHz,eye_);
}
void fragment() {
mat4 viewMatrix=VIEW_MATRIX;vec4 diffuseColor=vec4(1.00000,1.00000,1.00000,1.0000);vec3 totalEmissiveRadiance=vec3(0.00000,0.00000,0.00000);
	
	
	
	diffuseColor.rgb*=vColor.rgb;
        if(state.y>0.0&&bn(vBind_g*4.0)*0.75+bn(vBind_g*13.0)*0.25<state.y) discard;
        vec4 px=texture(uPat_g,vUb_g); float bEmb=px.r*vPat_g.x, bCr=px.b*vPat_g.z, bGr=(px.a-0.5)*vPat_g.w;
        diffuseColor.rgb*=mix(1.0,0.42+0.8*px.g,vPat_g.y); diffuseColor.rgb*=1.0+bGr*0.7;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0,0.58,0.15),bEmb*0.92); diffuseColor.rgb*=1.0-bCr*0.88;
        if(!FRONT_FACING) diffuseColor.rgb*=0.5;
        diffuseColor.rgb=mix(diffuseColor.rgb,tint,state.z); diffuseColor.a*=1.0;
	
	
	
	float roughnessFactor=clamp(mix(vMre_g.y,0.36,bEmb)+bGr*0.35+vPat_g.y*(0.5-px.g)*0.25,0.06,1.0);
	float metalnessFactor=clamp(mix(vMre_g.x,0.9,bEmb),0.0,1.0);
	float faceDirection=FRONT_FACING?1.0:-1.0;vec3 normal=normalize(vNormal)*faceDirection;vec3 nonPerturbedNormal=normal;
	
        { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); float h0=bHt(px); vec2 dh=vec2(dFdx(h0),dFdy(h0));
          vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); vec3 gr=sign(det)*(dh.x*r1+dh.y*r2); normal=normalize(abs(det)*normal-gr*faceDirection); }
	
	
	
        float pulse=0.78+0.22*sin(TIME*2.3+vBind_g.y*2.7+vBind_g.x*1.9);
        totalEmissiveRadiance+=diffuseColor.rgb*max(vMre_g.z,0.0)*(vMre_g.z>0.5?0.2+0.8*min(uHeat_g,1.5):1.0)+vec3(1.0,0.36,0.06)*(px.b*px.b*vPat_g.z*uHeat_g*pulse*2.0)+vec3(1.0,0.5,0.12)*(max(-vMre_g.z,0.0)*uMouth_g*4.0);
	vec3 specC_=vec3(0.04);
	vec3 liP_=vHz;vec4 liG_=vec4(0.0);float liF_=1.0;vec3 irradiance=soft_light(inverseTransformDirection(normal,viewMatrix))/IPI;vec3 sunK_=vec3(liF_);
	
	vec3 dd_=diffuseColor.rgb*sunK_,ex_=vec3(0.0),id_=irradiance*IPI*diffuseColor.rgb*(1.0-metalnessFactor),ds_=vec3(0.0),is_=vec3(0.0),outgoingLight=vec3(0.0);
	
	
	float rm=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.6); outgoingLight+=rim*rm*rim_k*(0.35+0.65*clamp(normal.y*0.5+0.6,0.0,1.0))*(0.4+diffuseColor.rgb);
        outgoingLight=mix(outgoingLight,vec3(1.0,0.93,0.8)*1.6,state.x); if(state.y>0.0) outgoingLight+=tint*smoothstep(0.1,0.0,bn(vBind_g*4.0)*0.75+bn(vBind_g*13.0)*0.25-state.y)*2.0;
        
	
	
	
	
	
NORMAL=normal;ALBEDO=dd_;METALLIC=metalnessFactor;ROUGHNESS=clamp(roughnessFactor,0.04,1.0);SPECULAR=roughnessFactor<0.8?clamp(specC_.r*12.5,0.0,1.0)*clamp(max(sunK_.r,max(sunK_.g,sunK_.b)),0.0,1.0):0.0;EMISSION=id_+ex_+ds_+totalEmissiveRadiance+outgoingLight;FOG=vec4(hz_.rgb,hz_.a*1.0);
}
