// 能力强弱：有这个能力的城，胜率是平均的几倍（1 = 平均）。node tools/perk.js 局数 起点
const G=require('../rules.js');G.ACTIVE=['human','bug','demon','elf','yao','mech'];const n=+process.argv[2]||60,s0=+process.argv[3]||0,A={},R={};
for(let s=1;s<=n;s++){const w=G.newWorld((s+s0)*7919,null);while(!w.over&&w.t<540000)G.step(w,10);if(!w.over)continue;w.cities.forEach(c=>{const r=R[c.race]=R[c.race]||[0,0],win=w.over.o===c.id?1:0;r[0]+=win;r[1]++;(c.pk||[]).forEach(k=>{const a=A[k+(G.PK[k][2]?'':'')]=A[k]||[0,0,0];a[0]+=win;a[1]++;})})}
const rr=k=>G.PK[k][2]?R[G.PK[k][2]][0]/R[G.PK[k][2]][1]:1/8;
console.log(Object.entries(R).map(([k,v])=>k+' '+(v[0]/v[1]*100).toFixed(0)+'%').join('  '));console.log(Object.keys(A).sort((a,b)=>A[b][0]/A[b][1]/rr(b)-A[a][0]/A[a][1]/rr(a)).map(k=>G.PK[k][0]+(G.PK[k][2]?'('+G.PK[k][2]+')':'')+(A[k][0]/A[k][1]/rr(k)).toFixed(2)).join(' '));
