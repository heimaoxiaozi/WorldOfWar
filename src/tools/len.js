// 局长与节奏：node tools/len.js 局数 难度
const G=require('../rules.js');G.ACTIVE=['human','bug','demon','elf','yao','mech'];const n=+process.argv[2]||12,ez=+process.argv[3]||.75,s0=+process.argv[4]||0;
const m=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],D=[],P=[],T=[],U=[],H={},O={};let win=0;
for(let s=1;s<=n;s++){const w=G.newWorld((s+s0)*771,G.ACTIVE[s%6]);w.ez=ez;let p=0,t=0;const hh={};while(!w.over&&w.t<150*3600){for(let j=0;j<18;j++)G.step(w,10);G.think(w,w.cities[0]);const c=w.cities[0].lv.hall;hh[c]=hh[c]||w.t/3600;if(!p&&w.sites.some(x=>x.type==='pass'&&x.owner>=0))p=w.t/3600;if(!t&&w.sites[4].owner>=0)t=w.t/3600;}
D.push(w.t/3600);P.push(p);T.push(t||999);for(const k in hh)(H[k]=H[k]||[]).push(hh[k]);const q=w.sites.filter(x=>x.type==='node');U.push([q.length,q.filter(x=>x.owner>=0).length]);if(w.over){O[w.cities[w.over.o].race]=(O[w.cities[w.over.o].race]||0)+1;if(w.over.o===0)win++}}
console.log('难度',ez,'局长h',Math.min(...D).toFixed(0),m(D).toFixed(0),Math.max(...D).toFixed(0),'关隘',m(P).toFixed(1),'王座',m(T).toFixed(1),'点',m(U.map(x=>x[0])),m(U.map(x=>x[1])),'自动玩家赢',win+'/'+n,JSON.stringify(O),'主城',Object.entries(H).map(([k,v])=>k+':'+m(v).toFixed(1)).join(' '));
