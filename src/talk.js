// —— 各家关系：武将代表说话、记仇、停战、联手 ——  规则在 rules.js 的「外交」
const TALK = {
  human: { hit: '你越界了。下次我不会只站着看。', hate: '够了。我的骑兵已经在磨枪。', come: '我说过会还手的。守好你的城。', won: '城门不过如此。', beat: '这次算你守得好。', truce: '一言为定。两小时内，我的兵不会过线。' },
  bug: { hit: '你踩碎了我的卵。', hate: '虫群记得你的气味。', come: '听见翅膀声了吗？', won: '你的粮仓，味道不错。', beat: '死几只不要紧，卵还多着。', truce: '虫群先吃别家。两小时。' },
  demon: { hit: '有胆子。你的名字我记下了。', hate: '你欠我的，要用血来还。', come: '今晚轮到你了。', won: '多好的城，烧起来更好看。', beat: '哼，我会再来敲门。', truce: '契约成立。两小时，一秒也不多。' },
  elf: { hit: '你的脚印留在林子里了。', hate: '树根会缠住你的城墙。', come: '箭已经离弦。', won: '这块地会重新长出树来。', beat: '你的墙比我想的高。', truce: '森林暂时对你闭上眼睛。' },
  yao: { hit: '你惹错人了。', hate: '山里的规矩，欠一还三。', come: '躲好，我数到三。', won: '就这点本事？', beat: '有意思，下回我亲自来。', truce: '看在礼物的份上，歇两小时。' },
  mech: { hit: '已记录：敌对行为一次。', hate: '威胁等级上调。目标改为你。', come: '进攻程序启动。', won: '任务完成。损失在预算之内。', beat: '计算有误。重新评估你的防线。', truce: '停战协议已写入，两小时后失效。' },
};
const talkTx = (c, k) => { const o = W.co && W.cities[W.co.o], n = o ? o.name : '有人'; return k === 'co' ? `${n}快守满古王座了。先别打我，一起上。` : k === 'gang' ? '你别想坐稳古王座，我们说好了一起来。' : (TALK[c.race] || TALK.human)[k] || ''; };
const repOf = c => W.cities.filter(q => q.race === c.race && q.id < c.id).length, repN = c => G.GEN[c.race][repOf(c)].n;   // 同一族有两家时，用不同武将
const repPic = c => { const s = SPR[c.race + '_g' + (repOf(c) + 1)]; if (!s) raceEv(c.race, '_gen'); return s ? `<span class="gp"><img alt="" class="f" src="${s[0]}"></span>` : `<span class="gp gn" style="--gc:${HM[c.race] ? HM[c.race].glow : '#ffd98a'}">${repN(c)[0]}</span>`; };
const mood = c => { const g = c.grudge[0] || 0; return g < .5 ? ['没有过节', 'dim'] : g < 3 ? ['不满', 'ac'] : g < 6 ? ['记恨你', 'bad'] : ['恨透你了', 'bad']; };
const coAsk = () => W.co && W.co.o > 0 && W.co.o === G.coOn(W) && !W.co.pl;
function coSheet() { open_(() => { if (!W.co || W.co.o !== G.coOn(W)) return '<h2>联手</h2><p>已经没有人快守满古王座了。</p>'; const o = W.cities[W.co.o], left = G.HOLD * 3600 - (W.hold[o.id] || 0); return `<h2>一起打${esc(o.name)}？</h2><p style="margin:8px 0">${esc(o.name)}（${RACE[o.race].n}）再守 <b class="ac num">${dur(left)}</b> 就赢了。</p><div class="how"><p>答应后，你和其他各家互相不打。</p><p>${esc(o.name)}被赶下古王座，联手就结束。</p></div>${W.co.pl === 1 ? '<p class="ok" style="margin-top:12px">已经联手</p>' : `<div class="seg" style="margin-top:14px"><button ${on('co0', () => { W.co.pl = 2; close(); save(); })}>不答应</button><button class="go" ${on('co1', () => { W.co.pl = 1; close(); save(); play('win', .6); toast('联手了，其他各家不会打你'); })}>答应</button></div>`}`; }); }
function relSheet() { open_(() => `<h2>各家关系</h2><p class="sm dim" style="margin:4px 0 8px;padding-right:48px">谁被你打过就会记仇，优先打你。时间久了会慢慢消气。停战两小时，互相不能进攻，古王座不算在内。</p>${W.cities.slice(1).map(c => { const [m, cl] = mood(c), t = G.truceT(W, 0, c.id), why = G.truceWhy(W, me, c), cost = G.truceCost(W, me, c), same = !t && G.peace(W, 0, c.id); return `<div class="gc rl">${repPic(c)}<div><div class="row"><b class="gr">${esc(c.name)}</b><span class="sm ${cl}">${m}</span></div><div class="sm dim">${RACE[c.race].n}，${repN(c)}</div>${t ? `<div class="sm ok num">停战中，还有 ${dur(t)}</div>` : same ? '<div class="sm ok">联手中</div>' : `<div class="rlb"><button class="sm ${why ? 'no' : ''}" ${on('tr' + c.id, () => { const y = G.truce(W, me, c); did(y, y ? '' : ''); })}>送礼停战</button><span class="sm dim num">${why && why !== '资源不够' ? why : '四种资源各 ' + f(cost)}</span></div>`}</div></div>`; }).join('')}`); }
// 说话排进同一条卡片队伍
let lastSay = 0;
function talkTick() { for (const s of W.say || []) if (s.id > lastSay) { lastSay = s.id; smallQ.push({ k: 'say', c: s.c, s: s.k }); } }
