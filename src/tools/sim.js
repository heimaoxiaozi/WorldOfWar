// 四族自动对打：node tools/sim.js [局数] [最长小时]
const G=require('../rules.js');const n=+process.argv[2]||60,H=+process.argv[3]||30;
const o={};G.RID.forEach(r=>o[r]={win:0,m6:0,m12:0,h3:0,h5:0,c:0,kill:0,no3:0,no5:0});let end=[],none=0;
for(let s=1;s<=n;s++){const w=G.newWorld(s*7919,null);const h3={},h5={};
 for(let q=0;q<H*60&&!w.over;q++){for(let j=0;j<6;j++)G.step(w,10);w.cities.forEach(c=>{if(c.lv.hall>=3&&!h3[c.id])h3[c.id]=w.t/3600;if(c.lv.hall>=5&&!h5[c.id])h5[c.id]=w.t/3600});
  if(q===359)w.cities.forEach(c=>o[c.race].m6+=G.might(w,c));if(q===539)w.cities.forEach(c=>o[c.race].m12+=G.might(w,c));}
 if(w.over){o[w.cities[w.over.o].race].win++;end.push(w.over.t/3600)}else none++;
 w.cities.forEach(c=>{const p=o[c.race];p.c++;p.kill+=c.st.kill;h3[c.id]?p.h3+=h3[c.id]:p.no3++;h5[c.id]?p.h5+=h5[c.id]:p.no5++});}
end.sort((a,b)=>a-b);console.log('局',n,'未分胜负',none,'结束小时 中位',end[end.length>>1]?.toFixed(1),'最短',end[0]?.toFixed(1),'最长',end.at(-1)?.toFixed(1));
for(const r in o){const p=o[r];console.log(G.RACE[r].n,'胜率',(100*p.win/Math.max(1,n-none)).toFixed(0)+'%','6h战力',(p.m6/p.c).toFixed(0),'9h战力',(p.m12/p.c).toFixed(0),'聚落h',(p.h3/(p.c-p.no3)).toFixed(2),'城市h',(p.h5/Math.max(1,p.c-p.no5)).toFixed(2),'未到城市',p.no5,'杀敌',(p.kill/p.c).toFixed(0))}
