// 小城规则检查
const G=require('../rules.js'),A=require('assert');G.ACTIVE=['human','bug','demon','elf','yao','mech'];
const w=G.newWorld(7,'human'),c=w.cities[0];w.ez=0;w.cities.slice(1).forEach(o=>o.next=1e9);Object.assign(c.lv,{hall:4,store:12,bar:5});c.res={g:9e4,w:9e4,c:9e4,i:9e4};
const n=w.sites.filter(s=>s.type==='node'&&s.lv>=2&&s.lv<4).sort((a,b)=>G.dist(a,c)-G.dist(b,c)),s=n.find(q=>G.dist(q,c)>=4);
A(/不是你的/.test(G.townWhy(w,c,s.id)));s.owner=0;s.g={};console.log('4级:',G.townWhy(w,c,s.id));c.lv.hall=5;A.equal(G.townBuild(w,c,s.id,'camp'),null);A.equal(c.res.g,85000);
G.run(w,1300);A.equal(s.town.lv,1);console.log(w.log[0].s,'| 第二座:',G.townWhy(w,c,n.find(q=>q!==s&&(q.owner=0,1)).id));
A(G.townTrain(w,c,s.id,'s',20)===null);G.run(w,3000);A.equal(s.gar.s,20);
const camp=w.sites.filter(q=>q.type==='camp'&&q.lv===1).sort((a,b)=>G.dist(a,s)-G.dist(b,s))[0],cu=c.u.s||0;A.equal(G.send(w,c,{k:'site',i:camp.id},{s:20},{from:s.id}),null);A.equal(s.gar.s,0);A.equal(c.u.s||0,cu);G.run(w,7000);console.log('打营地回来',w.reports[0]&&w.reports[0].win,'小城兵',s.gar,'主城枪兵没变',c.u.s===cu);
const f=w.sites.filter(q=>q.type==='node'&&q.lv<=2&&G.dist(q,s)<=4&&q!==s);console.log('附近1、2级点',f.length,'已归顺',f.filter(q=>q.owner===0).length);
// 被攻破
const e=w.cities[1];e.u={s:900,h:300,b:300,x:20,m:0};e.lv.hall=5;w.t+=1;const lv=s.town.lv=2;G.send(w,e,{k:'site',i:s.id},{s:800,h:200,b:200,x:20},{stay:true});G.run(w,9000);console.log('被占:',w.cities[s.owner].name,s.town.lv,w.log.map(l=>l.s).slice(0,2));A.equal(s.owner,1);A.equal(s.town.lv,1);JSON.parse(JSON.stringify(w));console.log('全部通过');
