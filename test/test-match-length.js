const {Sim,HERO_IDS,HEROES}=require('../src/sim.js');
function run(o){const s=new Sim(Object.assign({map:process.env.MP||"terrace"},o));let n=0;while(!s.over&&n++<60*400){s.step(1/60);s.ev.length=0;}return s;}
const N=+process.argv[2]||12;
for(const mode of [3,1])for(const diff of [0,1,2]){const T=[],why={},win=[0,0];let k=0,lv=0;for(let i=0;i<N;i++){const s=run({hero:HERO_IDS[i%8],mode,diff,seed:i*13+7,auto:true});T.push(s.over.t);why[s.over.why]=(why[s.over.why]||0)+1;win[s.over.team]++;k+=s.kills[0]+s.kills[1];lv+=s.player.lvl;}
T.sort((a,b)=>a-b);console.log('mode',mode,'diff',diff,'min',T[0]|0,'med',T[N>>1]|0,'max',T[N-1]|0,'in3-5',T.filter(t=>t>=180&&t<=300.1).length+'/'+N,JSON.stringify(why),'wins',win,'kills',(k/N).toFixed(1),'lvl',(lv/N).toFixed(1));}
const W={};for(const h of HERO_IDS)W[h]=[0,0,0,0];for(let i=0;i<N*4;i++){const s=run({hero:HERO_IDS[i%8],mode:3,diff:1,seed:i*31+5,auto:true});for(const u of s.units)if(u.kind==='hero'){const w=W[u.hid];w[1]++;if(u.team===s.over.team)w[0]++;w[2]+=u.k;w[3]+=u.d;}}
for(const h in W)console.log(h.padEnd(8),'win',(W[h][0]/W[h][1]*100|0)+'%','k/d',(W[h][2]/W[h][1]).toFixed(1),(W[h][3]/W[h][1]).toFixed(1));
