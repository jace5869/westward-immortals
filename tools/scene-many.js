// several scenes in one go, so the browser queue is used once: [["scene-eye.js",{...}],...] as {"list":[...]}
module.exports=async(p,o)=>{for(const [f,a] of o.list){try{await require(require('path').resolve(__dirname,f))(p,a);}catch(e){console.log(f,'FAIL',e.message.slice(0,300));}}};
