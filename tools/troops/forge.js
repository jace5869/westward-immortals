// Run node tools/troops/forge.js to re-bake six skinned models and two painted sheets.
// Local +Z points forward. The weapon's +Z runs from the grip towards the tip.
const path=require('node:path')
const mesh=require('./mesh'), {bake}=require('./atlas')
const file=(id,ext)=>path.resolve(__dirname,'../../assets/models/troop-'+id+'.'+ext)
const {cos,sin,PI}=Math
function model(id){
  const red=id.startsWith('imp'),cap=id.endsWith('C'),bow=id.endsWith('B')
  const {R,vert,grid,shell,sweep,ball,save,section}=mesh(id)
  const dye=(monkey,demon)=>red?demon:monkey
  const gilt=['#ffbe55',.72,.34],sun=['#ffe49b',.62,.28],bronze=['#914422',.65,.43]
  const iron=[dye('#163448','#332338'),.56,.36],jade=[dye('#0dc4ad','#ee3434'),.31,.32]
  const bright=[dye('#67ffdc','#ff9941'),.31,.24,null,.22],claw=['#ffe6b4',.09,.46]
  const black=['#251826',.08,.72],hide=[dye('#853827','#451823'),.05,.64]
  const coat=['#fff',.15,.59,'weave'],lam=['#fff',.36,.41,'scale'],edge=['#fff',.46,.4,'band']
  const badge=['#fff',.42,.37,'crest'],crown=['#fff',.35,.4,'helm'],scroll=['#fff',.18,.54,'tab']
  const vam=['#fff',.43,.39,'cuff'],hair=['#fff',0,.74,'hair'],face=['#fff',0,.68,'face']
  const metal=[dye('#ecfff7','#ffdbb0'),.62,.26],steel=[dye('#6e98aa','#665575'),.68,.37]
  const head='head',ch='chest',hip='hips',W='weapon'
  const sides=[-1,1]
  function disc(b,m,x,y,z,r,depth,n=12){
    // Gently convex roundel with a rolled edge. Rotating a low-poly plate alone
    // leaves it edge-on at some camera angles, so the shoulder caps use radial UVs too.
    grid(n,2,(u,v,i,j)=>{
      const a=2*PI*u,k=[0,.85,1][j]
      return vert(b,[x+r*k*cos(a),y+r*k*sin(a),z+depth*[1,.6,0][j]],m,.5+.49*k*cos(a),.5-.49*k*sin(a))
    },true,true)
  }
  function radial(q,a,j){const f=j===0?.97:j===1?1:j===2?.75:j===3?.48:.1
    q.u=.5+.485*f*sin(a);q.v=.5+.485*f*cos(a)}
  const bulk=cap?1.13:bow?.94:1
  // Cuirass tapers at the sash. Blend two rings into the spine when bending.
  shell(hip,lam,14,[
    [.01,.142,.12,0,0,.49],[.105,.136,.11,.008,0,.83,['spine',.68]],
    [.195,.16,.126,.014,0,1,['chest',.61]],[.278,.181,.135,.009,0,1,['chest',1]],
    [.336,.145,.105,0,0,.82,['chest',1]],[.37,.074,.071,0,0,.57,['chest',1]]
  ],(q,a)=>{q.x*=bulk;q.z*=bulk})
  shell(hip,edge,14,[[.005,.148*bulk,.129*bulk],[.02,.16*bulk,.133*bulk],[.084,.156*bulk,.132*bulk],[.095,.135*bulk,.118*bulk]])
  shell(hip,lam,16,[[-.2,.22*bulk,.176],[-.182,.23*bulk,.181],[-.079,.194*bulk,.167],[.027,.149*bulk,.127]],(q,a,j,i)=>{
    q.x*=1+(i%2?.025:-.03);q.y+=Math.abs(cos(a))**4*.067*(1-j/3)
    if(!j)q.m=gilt
  })
  // Front and back apron panels. The reverse trim is visible from the player's view.
  function panel(b,x,y,z,w,len,dir,flare,mat=scroll){
    grid(4,3,(u,v)=>{
      const t=u*2-1
      return vert(b,[x+w*t*(1+.31*v),y-len*v+Math.abs(t)*.052*v*v,z+dir*(flare*v+.014*cos(PI*t*.7))],mat,dir>0?u:1-u,v)
    },false,dir>0)
  }
  for(const d of sides)panel(hip,0,.028,d*.136*bulk,.064*bulk,cap?.312:.267,d,.084)
  disc(hip,badge,0,.049,.135*bulk,.056,.025,10)
  disc(ch,badge,0,.026,.148*bulk,.094*bulk,.032,14)
  shell(ch,coat,12,[[.082,.101,.109],[.125,.134,.123],[.163,.126,.115],[.193,.076,.073]],(q,a,j)=>{q.y+=.028*sin(a*2);if(j===1)q.k=.81})
  if(cap)disc(ch,badge,0,.039,-.126,.091,-.021)
  section('limbs')
  for(const k of sides){
    const s=k<0?'R':'L',au='armU'+s,al='armL'+s,hand='hand'+s,lu='legU'+s,ll='legL'+s,foot='foot'+s
    shell(lu,iron,7,[[-R.lu-.031,.043],[-R.lu*.82,.067],[-.09,.085],[.021,.067]])
    shell(ll,vam,8,[[-R.ll+.007,.047],[-R.ll+.056,.053],[-.091,.066],[-.019,.064],[.022,.052]],(q,a,j)=>{
      if(j===4){q.y+=.036*Math.max(0,cos(a));q.m=gilt}
    })
    shell(foot,black,8,[[-.071,0,0,.033],[-.069,.059,.118,.049],[-.048,.065,.123,.051],[-.012,.063,.12,.048],[.018,.052,.064,.006],[.046,.049,.051],[.046,0,0]],(q,a,j)=>{
      if(j===2)q.m=bronze
      if(j===3&&cos(a)>.38){q.y+=.017;q.m=gilt}
      if(j===4){q.m=iron;q.z+=Math.max(0,cos(a))**4*.077}
      if(j===5)q.m=gilt
    })
    shell(au,coat,6,[[-R.au-.025,.043],[-R.au+.024,.06],[-.07,.066],[.02,.05]])
    shell(al,vam,7,[[-R.al+.004,.046],[-R.al+.04,.05],[-.083,.062],[-.044,.068],[.002,.048],[.006,0]],(q,a,j)=>{
      if(j>=4){q.blend=[au,.47];q.m=iron}
    })
    ball(hand,hide,[0,-.055,0],[.052,.076,.055],6,4)
    ball(hand,red?iron:bronze,[-k*.032,-.064,.035],[.032,.04,.031],5,3)
    if(!cap||red)for(let f=0;f<3;f++){
      const y=-.03-f*.024
      sweep(hand,bronze,4,[[k*.026,y,-.033,.013],[k*.051,y,.003,.013],[k*.027,y,.037,.012]],[0,1,0])
    }
    // Fluted mantles with swept outer corners.
    const bump=bulk*(cap?1.13:1)
    shell(au,crown,8,[[-.084,.079,.081],[-.071,.103,.101],[-.003,.094,.1],[.051,.063,.078],[.075,.006,.009]],(q,a,j)=>{
      const tip=Math.max(0,k*sin(a))
      q.x=q.x*bump+k*.027*(1-j/6);q.z*=bump
      q.y+=tip*tip*(cap?.09:.046)
      radial(q,a,j)
      if(!j)q.m=gilt
    })
    if(cap) sweep(au,red?claw:gilt,5,[[k*.06,.018,0,.045],[k*.127,.085,0,.036],[k*.176,.163,-.02,0]],[0,0,1])
  }
  section('head')
  // Project one painted mask around a sculpted jaw, muzzle and brow. The second
  // half of the same rings carries the fur. Duplicated seams prevent UV streaks.
  const profile=[
    [-.015,.043,.039,.037],[.012,.075,.061,.041],[.049,.101,.076,.064],
    [.078,.111,.075,.079],[.103,.107,.081,.067],[.119,.115,.071,.047],
    [.149,.122,.079,.05],[.177,.128,.09,.032],[.218,.09,.074,.003]
  ]
  for(const back of [0,1])grid(back?6:12,profile.length-1,(u,v,i,j)=>{
    const a=PI*(u-.5+back),[y,x,d,z]=profile[j],front=Math.max(0,cos(a))
    const Z=back?-.023*cos(a)**2*.2+cos(a)*.136:(d+z)*front
    return vert(head,[x*sin(a),y,Z+(j===4?.011:0)*front**8],back?hair:face,u,back?1-v:(.224-y)/.235, j===0?.55:1)
  })
  for(const k of sides){
    if(red){
      sweep(head,hair,6,[[k*.092,.102,.008,.055],[k*.164,.121,-.011,.036],[k*.22,.19,-.045,0]],[0,1,0])
      sweep(head,claw,6,[[k*.05,.039,.124,.012],[k*.054,.063,.146,.016],[k*.068,.089,.148,0]])
    }else{
      // Cupped ears, darker in the concha.
      sweep(head,hair,9,[[k*.129,.123,-.058,0],[k*.135,.123,-.02,.054],[k*.135,.123,.009,.05,.05,gilt],[k*.135,.123,.014,.032,.033,hide],[k*.135,.123,-.012,0,0,hide]])
    }
    for(let i=0;i<3;i++){
      const y=.161-i*.044
      sweep(head,hair,5,[[k*.086,y,-.008,.037,.048],[k*(.139-i*.008),y-.02,.008,.035,.036],[k*(.174-i*.015),y-.063,.01,0]],[0,0,1])
    }
    if(cap) sweep(head,gilt,5,[[k*.023,.123,.129,.012],[k*.081,.147,.106,.017],[k*.132,.176,.05,0]])
  }
  // Trailing hair or a curled tail is readable behind the legs.
  if(!red) sweep(hip,hair,6,[[.008,.019,-.092,.032],[.044,-.043,-.232,.026],[.115,-.069,-.331,.025],[.203,.021,-.423,.025],[.235,.147,-.428,.029],[.197,.228,-.375,.034],[.122,.205,-.329,.026],[.129,.149,-.34,.005]])
  else if(!bow) {
    for(let j=0;j<3;j++)sweep('tl'+j,j===2?gilt:hide,5,[[0,.009,0,.022],[0,-.12,0,.018],[0,-.15,0,j===2?0:.018]])
  }
  section('helmet')
  if(bow){
    // Wide, tiered rain hats give the bow line an unmistakable plan view.
    shell(head,crown,16,[[.146,.116,.123,-.01],[.185,.259,.234,-.025],[.219,.205,.191,-.025],[.288,.114,.111,-.024],[.354,.02,.02,-.019]],(q,a,j)=>{
      radial(q,a,j);q.y+=.014*Math.cos(a*2)
      if(!j){q.m=iron;q.k=.35}
    })
    shell(head,gilt,16,[[.165,.239,.216,-.025],[.179,.265,.239,-.025],[.193,.259,.237,-.025]],(q,a)=>q.y+=.014*cos(2*a))
    ball(head,gilt,[0,.365,-.02],[.036,.042,.035],7,4)
    for(const k of sides)sweep(head,coat,5,[[k*.124,.159,-.074,.02],[k*.156,.059,-.142,.036],[k*.161,-.068,-.196,.024],[k*.123,-.115,-.24,0]])
  }else{
    shell(head,coat,14,[[.148,.136,.128,-.012],[.183,.147,.152,-.009],[.231,.133,.137,-.01],[.274,.082,.084,-.014],[.293,.022,.026,-.018]],(q,a,j)=>{
      q.y-=(1-Math.cos(a))*.033*(1-j/4)
      if(!j)q.m=iron
    })
    shell(head,edge,16,[[.158,.144,.158,-.005],[.171,.152,.162,-.006],[.201,.147,.15,-.008]],(q,a)=>{q.y-=(1-cos(a))*.037})
    disc(head,badge,0,.204,.148,.055,.017,10)
    // The captain wears paired gilded feather vanes above the brow.
    for(const k of sides){
      sweep(head,gilt,5,[[k*.027,.184,.146,.014],[k*.096,.215,.106,.017],[k*.122,.208,.056,.016],[k*.12,.174,-.067,0]],[0,1,0])
      if(cap&&!red)sweep(head,gilt,6,[[k*.024,.218,.14,.012],[k*.081,.264,.127,.025],[k*.131,.324,.069,.037],[k*.17,.411,-.049,0]],[0,0,1])
    }
    sweep(head,gilt,7,[[0,.242,-.01,.046],[0,.306,-.014,.04],[0,.337,-.023,.022]])
    if(!red||cap){
      sweep(head,coat,7,[[0,.315,-.021,.022],[0,.386,-.042,.052],[0,.416,-.13,.067],[0,.382,-.217,.063],[0,.301,-.272,.048],[0,.206,-.302,.023],[0,.151,-.353,0]])
      sweep(head,bright,4,[[0,.33,.001,.012],[0,.42,-.017,.02],[0,.468,-.13,.02],[0,.417,-.229,.016],[0,.322,-.31,0]])
    }
  }
  if(red)for(const k of sides){
    const Y=bow?.167:.143,F=cap?1.32:1
    sweep(head,claw,7,[[k*.092,Y,0,.046,.054,bronze],[k*.159,Y+.026,-.012,.052,.059,gilt],
      [k*.205*F,Y+.096,-.026,.041],[k*.21*F,Y+.161*F,-.008,.03],
      [k*.197*F,Y+.212*F,.031,.019],[k*.145*F,Y+.275*F,.042,0]],[0,0,1])
  }
  section('weapon')
  if(bow){
    // +Z is upright in the banner grip. Recurved limbs, bound nocks and a silk string.
    const recurve=rows=>sweep(W,iron,6,rows.map(([x,y,...rest])=>[-.866*y,.5*y,...rest]),[.5,.866,0])
    sweep(W,hide,7,[[0,0,-.294,.014],[0,0,-.266,.022],[0,0,.103,.023],[0,0,.123,.014]])
    for(const k of sides){
      const o=k===1?.108:-.257
      const limb=[[0,0,o,.026,.031,gilt],[0,-.014,o+k*.084,.024,.036,bronze],
        [0,.013,o+k*.172,.018,.036,jade],[0,.096,o+k*.257,.016,.03,jade],
        [0,.136,o+k*.343,.014,.025,gilt],[0,.111,o+k*.404,.009,.018,metal],[0,.081,o+k*.446,0]]
      recurve(limb)
      sweep(W,bright,4,limb.slice(1,6).map(([x,y,z,,w])=>[-.866*(y-w),.5*(y-w),z,.005]),[.5,.866,0])
    }
    sweep(W,sun,3,[[-.096,.055,-.661,.004],[-.214,.123,-.062,.0036],[-.096,.055,.512,.004]])
    // Arrow case slung across the spine. Exposed individual fins clear the hat.
    sweep(ch,vam,8,[[-.151,-.203,-.141,.053],[-.116,-.153,-.164,.065],[.168,.147,-.151,.072],[.182,.16,-.149,.074,.073,gilt]])
    for(let i=0;i<4;i++){
      const y=.126+.018*(i%2),x=.143+.028*i,z=-.17+i%2*.061
      sweep(ch,sun,4,[[x,y,z,.008],[x+.098,y+.113,z,.008],[x+.143,y+.16,z,.023,.011,i%2?jade:claw],[x+.184,y+.217,z,.009,.012,bright]],[0,0,1])
    }
  }else{
    // Raised central fuller, contrasting cutting edge and a curling, asymmetric tip.
    const grip=red?.46:.123
    sweep(W,hide,7,[[0,0,-.208,0],[0,0,-.174,.037,.037,gilt],[0,0,-.126,.024],[0,0,grip-.026,.023],[0,0,grip,.042,.042,gilt]])
    sweep(W,gilt,8,[[0,0,grip-.025,.051,.035],[0,0,grip,.119,.052],[0,0,grip+.029,.127,.046],[0,0,grip+.061,.043,.039]])
    const size=cap?1.07:red?.88:1
    const blade=[[0,.038,0],[.124,.054,0],[.42,.055,.006],[.61,.066,.028],[.756,.059,.084],[.872,0,.182]]
    for(const k of sides)grid(4,5,(u,v,i,j)=>{
      const [len,width,bend]=blade[j],t=[-1,-.72,-.16,.81,1][i]
      const x=width*t*(red?1.59:1)+bend,y=k*[0,.009,.02,.008,0][i]*(j===5?0:1)
      const twist=red?1.02:.32,z=grip+.04+len*size
      const angle=red?0:-.34,across=cos(twist)*x-sin(twist)*y
      const m=[sun,steel,metal,steel,metal][i]
      return vert(W,[cos(angle)*across+sin(angle)*(z-grip),sin(twist)*x+cos(twist)*y,
        grip+cos(angle)*(z-grip)-sin(angle)*across],m)
    },false,k>0)
    if(red){
      for(const k of sides)sweep(W,gilt,5,[[k*.061,0,grip-.026,.023],[k*.094,k*.056,grip+.007,.026],[k*.104,k*.081,grip+.075,.016],[k*.099,k*.094,grip+.124,0]],[0,0,1])
    }
    if(!red){
      // A low-domed bronze buckler on the free forearm.
      const b='armLL'
      sweep(b,iron,14,[[0,-.104,-.041,0],[0,-.104,-.074,.191,.19,bronze],[0,-.104,-.1,.207,.207,gilt],[0,-.104,-.119,.185,.185,sun]])
      disc(b,badge,0,-.104,-.116,.196,-.063,18)
      ball(b,gilt,[0,-.104,-.173],[.043,.043,.026],8,4)
    }
  }
  section('regalia')
  if(cap)for(const k of sides){
    // Back flags sit outside the helmet and point away from the face.
    sweep(ch,gilt,5,[[k*.089,-.15,-.136,.014],[k*.329,.612,-.243,.012],[k*.344,.657,-.252,.029],[k*.369,.738,-.267,0]])
    grid(5,4,(u,v)=>vert(ch,[k*(.319+.23*u-.106*v),.576-.362*v+.048*sin(u*6)-.065*u*v,-.245-.16*u+.05*sin(u*6+v)-.03*v],scroll,u,v),false,k>0)
  }
  save(file(id,'glb'))
}
async function run(){
  for(const a of ['monkey','imp']){
    if(!process.argv.includes('--mesh-only'))await bake(a==='imp',file(a,'png'))
    for(const role of ['','B','C'])model(a+role)
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
