// 技能强弱：每个技能在随机战斗里等于加了多少战力（目标：平均 ≤8%，单场最高 ≤15%）
const G=require('../rules.js');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;const N=4000;
const army=t=>{const w=[R(),R(),R(),R()*.15],q=w.reduce((a,b)=>a+b,0),u={};['s','h','b','x'].forEach((k,i)=>u[k]=Math.round(t*w[i]/q));return u};
console.log('技能          平均   有用的时候  最高   有用比例');
for(const n in G.SK){const S=G.SK[n];if(!['few','cls','weak','wall','many','more','over','forest','cnt','mist'].includes(S.k)){console.log((n+'·'+S.n).padEnd(10,'　'),'（损兵或战利品类）',S.t);continue}
 let tot=0,on=0,mx=0;for(let i=0;i<N;i++){const t=30+R()*300,a={u:army(t),race:'human',forest:1},d={u:army(t*(.6+R()*.8)),race:'human'},wl=S.k==='wall'?.035*(3+R()*11):0,b=S.k==='wall'?60+28*(wl/.035):0;const me=S.def?d:a;const r0=G.battle(a,d,wl,b);me.sk=S;const r1=G.battle(a,d,wl,b);const e=S.def?(r1.D/r1.A)/(r0.D/r0.A)-1:(r1.A/r1.D)/(r0.A/r0.D)-1;tot+=e;if(e>.001)on++;mx=Math.max(mx,e)}
 console.log((n+'·'+S.n).padEnd(10,'　'),(100*tot/N).toFixed(1)+'%',(100*tot/Math.max(1,on)).toFixed(1)+'%',(100*mx).toFixed(1)+'%',(100*on/N).toFixed(0)+'%')}
