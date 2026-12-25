// Shared sRGB sheets. All UV rectangles have gutters for mipmaps.
// Sharp is needed only to bake these two PNGs, never to build or play the game.
const rect = {
  face:[8,8,440,392], scale:[464,8,552,292], band:[464,316,552,84],
  crest:[8,416,348,348], tab:[372,416,248,348], helm:[636,416,380,348],
  hair:[8,780,362,236], weave:[386,780,324,236], cuff:[726,780,290,236], white:[450,404,8,8]
}
async function bake(red, file){
  const sharp = require('sharp')
  const [ink,shade,deep,base,sky,high,sun,darkFur,fur,hair]=red?
    ['#180e23','#320f1d','#6d1119','#cc2727','#fc5a35','#ffad60','#ffd88e','#151221','#422336','#8b493b']:
    ['#071827','#042735','#06515c','#07958d','#37e0c2','#a3fff0','#fff0ad','#3b1725','#96421d','#ef9944']
  let s='<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="100%" height="100%" fill="'+shade+'"/>'
  let seed=341
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function gradient(id,colors,radial=false){
    const t=radial?'radialGradient':'linearGradient'
    s+='<defs><'+t+' id="'+id+'" '+(radial?'cy="34%" r="72%"':'x1="0" x2="0" y1="0" y2="1"')+'>'+
      colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+t+'></defs>'
    return 'url(#'+id+')'
  }
  function tile(k,c,fn){
    const [x,y,w,h]=rect[k]
    s+='<svg x="'+(x-5)+'" y="'+(y-5)+'" width="'+(w+10)+'" height="'+(h+10)+'" viewBox="0 0 400 400" preserveAspectRatio="none"><rect width="400" height="400" fill="'+c+'"/>'
    fn();s+='</svg>'
  }
  function path(d,c,stroke='none',w=1,a=1){s+='<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" opacity="'+a+'"/>'}
  const line=(d,c,w,a)=>path(d,'none',c,w,a)
  const dot=(x,y,r,c)=>{s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
  function group(t,fn){s+='<g transform="'+t+'">';fn();s+='</g>'}
  function mirror(fn){fn();group('translate(400 0) scale(-1 1)',fn)}
  const gold=gradient('gold',['#a95220','#ffe690','#ffe8a3','#e9a43c','#7e3418'])
  const tileG=gradient('lac',[shade,base,sky,base,deep])
  const silk=gradient('silk',[deep,base,sky,base,deep],true)
  const furG=gradient('fur',[hair,fur,darkFur],true)
  const skin=gradient('skin',red?['#d05239','#9a2c2d','#531526','#2c101a']:['#fff2bd','#f2ad69','#ce6737','#65241a'],true)
  tile('hair',furG,()=>{for(let i=0;i<460;i++){
    const x=rnd()*415,y=rnd()*445-69
    path('M'+x+' '+y+'q-15 35 6 79q-11-40 0-68Z',i%3?hair:darkFur,'none',0,.12+rnd()*.3)
  }})
  tile('face',furG,()=>{
    mirror(()=>{
      for(let j=0;j<33;j++){
        const x=22+rnd()*99,y=48+rnd()*216
        path('M'+x+' '+y+'l-31 -28q2 35 60 49Z',j%3?hair:darkFur,'none',0,.38)
      }
    })
    path('M200 84C135 9 40 77 63 182Q74 211 115 236C73 345 160 374 200 372C240 374 327 345 285 236Q326 211 337 182C360 77 265 9 200 84',skin)
    mirror(()=>{
      path('M47 106Q97 92 188 150L153 218L120 210L61 159L99 161Z',red?'#471222':'#b45328')
      path('M82 187Q124 220 171 189L144 211L133 206L115 225Z',red?'#ff8b38':'#fff1c1')
      path('M65 107Q123 102 192 155Q171 165 125 142L84 138L100 130Z',darkFur)
      path('M86 162Q130 136 178 172Q157 206 108 181Z',red?'#fff16c':'#fff7db',ink,6)
      dot(146,173,16,red?'#ff9614':'#bb521a');dot(150,172,11,ink);dot(144,166,5,'#fff')
      path('M69 137L102 148Q145 145 179 170L129 161L103 168Z',ink)
      line('M171 202Q109 231 92 256M127 225L110 251',red?'#ffbc5d':'#fff2b0',3,.9)
    })
    path('M115 275Q142 218 200 232Q258 218 285 275L266 322L200 350L134 322Z',skin)
    path('M159 224Q200 207 241 224L211 246H189Z',darkFur)
    line('M172 222Q200 213 222 221',red?'#fd9343':'#f29a58',7)
    if(red){
      path('M108 260L200 280L292 260Q265 332 200 314Q135 332 108 260Z',ink)
      for(let i=0;i<8;i++)path('M'+(130+17*i)+' '+(270+13*Math.sin(i*.43))+'l17 1 -9 14Z',sun)
    }else{
      line('M138 287Q188 306 258 282L264 289','#471c1a',7)
      line('M175 312Q192 318 216 313','#ffce83',6)
    }
  })
  tile('scale',shade,()=>{
    for(let i=-1;i<5;i++)for(let j=-1;j<14;j++)group('translate('+(j*32+i%2*16)+' '+(i*89)+')',()=>{
      path('M1 0H31V74L16 94L1 74Z',tileG,ink,2)
      line('M4 13V70L16 86L28 70V13',i===3?sun:high,2,.72)
      line('M16 19V73',shade,2,.55)
      for(const x of [7,25]){dot(x,31,3,ink);dot(x,29,2.4,gold)}
    })
  })
  tile('band',deep,()=>{
    path('M0 0H400V400H0Z',gold)
    path('M0 49H400V351H0Z',shade)
    for(let i=-1;i<12;i++)group('translate('+(i*36)+' 0)',()=>{
      line('M1 85H28V243H13V167H19M36 318H7V140',gold,4)
      dot(30,300,3,sun)
    })
  })
  tile('helm',silk,()=>{
    for(let i=0;i<16;i++)group('rotate('+(i*22.5)+' 200 200)',()=>{
      path('M200 200L164 23L200 3L236 23Z',tileG,shade,3)
      line('M200 168L171 30L200 11L229 30Z',gold,3)
      line('M200 168V29',high,2,.5)
      dot(200,33,5,sun)
    })
    dot(200,200,45,gold);dot(200,200,37,ink);dot(200,200,31,silk)
  })
  tile('crest',silk,()=>{
    for(const [r,c] of [[198,gold],[184,shade],[149,gold],[145,deep],[138,silk]])dot(200,200,r,c)
    for(let i=0;i<20;i++)group('rotate('+(i*18)+' 200 200)',()=>{
      line('M177 38L195 24H216V44H201V34H209',gold,4)
      dot(182,29,3.8,sun)
    })
    for(let i=0;i<(red?6:8);i++)group('rotate('+(i*(red?60:45))+' 200 200)',()=>{
      path(red?'M195 188Q114 120 200 70Q164 116 232 101L216 147Z':'M200 187Q123 134 200 69Q277 134 200 187Z',gold,shade,5)
      path('M200 175Q165 136 200 104Q235 136 200 175',deep)
    })
    dot(200,200,48,ink);dot(200,200,42,gold);dot(200,200,29,silk)
  })
  tile('weave',silk,()=>{
    for(let i=-1;i<=8;i++)for(let j=-1;j<=6;j++)group('translate('+(i*56+j%2*28)+' '+(j*64)+')',()=>{
      line('M0 23Q12-8 28 16T56 23M0 30Q12-1 28 23T56 30M10 44L28 61L46 44L28 27Z',high,2,.42)
    })
  })
  tile('tab',silk,()=>{
    mirror(()=>{
      path('M0 0H35V291L199 359V391L0 315Z',shade)
      line('M21 0V299L201 374M40 0V286L204 350',gold,9)
      line('M49 267Q108 273 71 243C43 234 43 207 75 211Q52 228 104 222T169 279Q142 241 105 249Q135 289 169 288',gold,8)
      path('M188 200L78 153L132 169Q46 83 92 48Q94 116 189 132Z',gold)
    })
    path('M200 37L268 110L200 197L132 110Z',deep,gold,9)
    path('M200 65L237 110L200 167L163 110Z',gold)
    line('M200 209V319',sun,8)
  })
  tile('cuff',deep,()=>{
    for(let i=0;i<8;i++)group('translate('+(i*50)+' 0)',()=>{
      path('M0 22H50V296L25 341L0 296Z',tileG,ink,4)
      line('M6 57V285L25 318L44 285V57',gold,4)
      path('M25 92L38 181L25 266L12 181Z',gold)
      dot(25,67,6,sun)
    })
    path('M0 0H400V38H0ZM0 348H400V400H0Z',gold)
  })
  s+='<rect x="448" y="402" width="13" height="13" fill="#fff"/></svg>'
  await sharp(Buffer.from(s),{density:144}).resize(1024,1024).removeAlpha().png({palette:true,colours:256,dither:.2,compressionLevel:9}).toFile(file)
}
module.exports={bake,rect}
