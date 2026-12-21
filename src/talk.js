// —— 各家关系：武将代表说话、记仇、停战、联手 ——  规则在 rules.js 的「外交」
const TALK = {
  human: { hit: '你越界了。下次我不会只站着看。', hate: '够了。我的骑兵已经在磨枪。', come: '我说过会还手的。守好你的城。', won: '城门不过如此。', beat: '这次算你守得好。', truce: '一言为定。两小时内，我的兵不会过线。', ally: '从今天起，你的敌人也是我的敌人。', cold: '最近事情多，信就先不回了。', betray: '王冠只有一顶。抱歉。' },
  bug: { hit: '你踩碎了我的卵。', hate: '虫群记得你的气味。', come: '听见翅膀声了吗？', won: '你的粮仓，味道不错。', beat: '死几只不要紧，卵还多着。', truce: '虫群先吃别家。两小时。', ally: '虫群认得你的气味了，不咬。', cold: '虫群最近有点躁。你最好别靠太近。', betray: '饿了的时候，没有朋友。' },
  demon: { hit: '有胆子。你的名字我记下了。', hate: '你欠我的，要用血来还。', come: '今晚轮到你了。', won: '多好的城，烧起来更好看。', beat: '哼，我会再来敲门。', truce: '契约成立。两小时，一秒也不多。', ally: '血已经滴在契约上，别反悔。', cold: '契约嘛……总有漏洞的。', betray: '我早说过，契约有漏洞。' },
  elf: { hit: '你的脚印留在林子里了。', hate: '树根会缠住你的城墙。', come: '箭已经离弦。', won: '这块地会重新长出树来。', beat: '你的墙比我想的高。', truce: '森林暂时对你闭上眼睛。', ally: '林子为你留了一条路。', cold: '风向变了，你感觉到了吗？', betray: '林子里的路，已经长满了刺。' },
  yao: { hit: '你惹错人了。', hate: '山里的规矩，欠一还三。', come: '躲好，我数到三。', won: '就这点本事？', beat: '有意思，下回我亲自来。', truce: '看在礼物的份上，歇两小时。', ally: '拜过把子，就是自家人。', cold: '兄弟归兄弟，账还是要算。', betray: '对不住了，这座山只容得下一个大王。' },
  mech: { hit: '已记录：敌对行为一次。', hate: '威胁等级上调。目标改为你。', come: '进攻程序启动。', won: '任务完成。损失在预算之内。', beat: '计算有误。重新评估你的防线。', truce: '停战协议已写入，两小时后失效。', ally: '友军名单已更新。', cold: '友军名单重新计算中，请等候。', betray: '计算完成。你已从友军名单移除。' },
};
const talkTx = (c, k) => { const o = W.co && W.cities[W.co.o], n = o ? o.name : '有人'; return k === 'co' ? `${n}快守满古王座了。先别打我，一起上。` : k === 'gang' ? '你别想坐稳古王座，我们说好了一起来。' : (TALK[c.race] || TALK.human)[k] || { stay: '是我多心了。结盟照旧。', aid: '我的兵已经上路，好好用。', broke: '好，很好。以后战场上见。' }[k] || ''; };
const repOf = c => W.cities.filter(q => q.race === c.race && q.id < c.id).length, repN = c => G.GEN[c.race][repOf(c)].n;   // 同一族有两家时，用不同武将
const repPic = c => { const s = SPR[c.race + '_g' + (repOf(c) + 1)]; if (!s) raceEv(c.race, '_gen'); return s ? `<span class="gp"><img alt="" class="f" src="${s[0]}"></span>` : `<span class="gp gn" style="--gc:${HM[c.race] ? HM[c.race].glow : '#ffd98a'}">${repN(c)[0]}</span>`; };
const mood = c => { const g = c.grudge[0] || 0; return g < .5 ? ['没有过节', 'dim'] : g < 3 ? ['不满', 'ac'] : g < 6 ? ['记恨你', 'bad'] : ['恨透你了', 'bad']; };
const coAsk = () => W.co && W.co.o > 0 && W.co.o === G.coOn(W) && !W.co.pl;
function coSheet() { open_(() => { if (!W.co || W.co.o !== G.coOn(W)) return '<h2>联手</h2><p>已经没有人快守满古王座了。</p>'; const o = W.cities[W.co.o], left = G.HOLD * 3600 - (W.hold[o.id] || 0); return `<h2>一起打${esc(o.name)}？</h2><p style="margin:8px 0">${esc(o.name)}（${RACE[o.race].n}）再守 <b class="ac num">${dur(left)}</b> 就赢了。</p><div class="how"><p>答应后，你和其他各家互相不打。</p><p>${esc(o.name)}被赶下古王座，联手就结束。</p>${G.allied(W, 0, o.id) ? '<p class="bad">他是你的盟友，答应就会和他解除结盟。</p>' : ''}</div>${W.co.pl === 1 ? '<p class="ok" style="margin-top:12px">已经联手</p>' : `<div class="seg" style="margin-top:14px"><button ${on('co0', () => { W.co.pl = 2; close(); save(); })}>不答应</button><button class="go" ${on('co1', () => { G.coJoin(W); close(); save(); play('win', .6); toast('联手了，其他各家不会打你'); })}>答应</button></div>`}`; }); }
const favBar = c => { const v = Math.floor(G.favOf(c)); return `<div class="row" style="margin-top:4px;gap:8px"><span class="sm dim">好感</span><div class="pb gr fvb"><i style="width:${v}%"></i><u style="left:${G.FAV_AT}%"></u></div><span class="sm num">${v}</span></div>`; };
const relSt = c => G.allied(W, 0, c.id) ? G.shaky(W, c) ? ['盟友，动摇', 'bad'] : ['盟友', 'ok'] : G.truceT(W, 0, c.id) ? ['停战 ' + dur(G.truceT(W, 0, c.id)), 'ok'] : G.peace(W, 0, c.id) ? ['联手中', 'ok'] : mood(c);
function relSheet() { open_(() => `<h2>各家关系</h2><p class="sm dim" style="margin:4px 0 8px;padding-right:48px">点一家来送礼、停战或结盟。好感到 ${G.FAV_AT} 就能结盟。</p>${W.cities.slice(1).map(c => { const [m, cl] = relSt(c); return `<button class="gc rl" ${on('rl' + c.id, () => oneSheet(c.id))}>${repPic(c)}<div><div class="row"><b class="gr">${esc(c.name)}</b><span class="sm ${cl} num">${m}</span></div><div class="sm dim">${RACE[c.race].n}，${repN(c)}</div>${favBar(c)}</div></button>`; }).join('')}`); }
function oneSheet(id) { const c = W.cities[id]; let sure = 0; open_(() => {
  const al = G.allied(W, 0, id), sh = G.shaky(W, c), [m, cl] = relSt(c), row = (key, t, d, why, fn, go) => `<div class="act"><button class="${go ? 'go' : ''} ${why ? 'no' : ''}" ${on(key, () => { const y = fn(); did(y, ''); })}>${t}</button><div class="sm"><div>${d}</div>${why ? `<div class="dim num">${why}</div>` : ''}</div></div>`;
  const gc = '四种资源各 ' + f(G.giftCost(W, me)), warn = al && !sh && G.betrayWhy(W), RS = { weak: '你的兵不到他的一半', win: '你守着古王座，快赢了', cold: '好感低过 40' };
  return `<div class="gc rl" style="border:0">${repPic(c)}<div><h2 style="padding:0">${esc(c.name)}</h2><div class="sm dim">${RACE[c.race].n}，${repN(c)}　<span class="${cl} num">${m}</span></div>${favBar(c)}</div></div>`
    + (sh ? `<p class="bad" style="margin:8px 0">他在动摇，大约 ${dur(W.ally.sh - W.t)} 后会背叛。现在送礼可以稳住他。</p>` : warn ? `<p class="ac" style="margin:8px 0">小心：${RS[warn]}，他可能会动摇。</p>` : '')
    + row('ogf', '送礼', `好感 +10，${gc}`, G.giftWhy(W, me, c), () => G.gift(W, me, c), sh)
    + (al ? row('oai', '请援兵', '他派一队兵来，变成你的兵。每 4 小时一次', G.aidWhy(W, c), () => G.aid(W, c)) + row('oun', sure ? '确定翻脸' : '翻脸', '结束结盟，他会记仇，其他各家好感 −20', '', () => { if (!sure) { sure = 1; return ''; } return G.unally(W); })
      : row('otr', '停战两小时', '互相不能进攻，守满后好感 +10。四种资源各 ' + f(G.truceCost(W, me, c)), G.truceWhy(W, me, c), () => G.truce(W, me, c)) + row('oal', '结盟', '互相不打，看得到他的视野，还能请援兵', G.allyWhy(W, me, c), () => G.ally(W, me, c), 1))
    + `<div class="how"><p>打他一次，好感 −20。打他的仇家，好感 +5。一起联手，好感 +15。</p><p>盟友的好感会慢慢减少，要记得送礼。你太弱、快要赢了、或好感低过 40，他可能背叛。</p></div><button class="wide" ${on('obk', relSheet)}>看全部</button>`; }); }
// 说话排进同一条卡片队伍
let lastSay = 0;
function talkTick() { for (const s of W.say || []) if (s.id > lastSay) { lastSay = s.id; smallQ.push({ k: 'say', c: s.c, s: s.k }); } }
