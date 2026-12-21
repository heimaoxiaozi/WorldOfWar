// 八族平衡：node tools/bal.js 局数 起始种子
const G=require('../rules.js');G.ACTIVE=['human','bug','demon','elf','yao','mech'];const n=+process.argv[2],s0=+process.argv[3]||0;const o={};G.ACTIVE.forEach(r=>o[r]=0);
for(let s=1;s<=n;s++){const w=G.newWorld((s+s0)*7919,null);while(!w.over&&w.t<540000)G.step(w,10);if(w.over)o[w.cities[w.over.o].race]++}
console.log(JSON.stringify(o));
