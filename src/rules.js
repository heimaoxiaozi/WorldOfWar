// 四族策略游戏 · 规则核心（纯函数，无画面）。网页与模拟脚本共用同一份。
// 时间单位：游戏秒。资源顺序：粮 木 土 铁
(function (root) {
const RES = ['g', 'w', 'c', 'i'], RES_N = { g: '粮', w: '木', c: '土', i: '铁' };
// 克制：枪 > 骑 > 弓 > 枪；攻城兵专打城墙
const UK = ['s', 'h', 'b', 'x'], CLS_N = { s: '枪兵', h: '骑兵', b: '弓兵', x: '攻城兵' };
const BEATS = { s: 'h', h: 'b', b: 's' }, COUNTER = 0.5;
const UNIT = {
  s: { p: 10, c: [25, 30, 18, 20], t: 30, spd: 55, carry: 40, eat: 3 },
  h: { p: 12, c: [42, 22, 18, 42], t: 42, spd: 95, carry: 60, eat: 4 },
  b: { p: 10, c: [25, 38, 14, 18], t: 32, spd: 55, carry: 30, eat: 3 },
  x: { p: 5, c: [40, 70, 40, 60], t: 75, spd: 38, carry: 10, eat: 4 },
};
const RACE = {
  human: { n: '人族', rule: '能雇佣一种别族的兵，补自己的短处', weak: '雇佣兵较贵，数量有上限', pow: 1.285, cost: 1, time: .92, eat: 1, trade: .2,
    u: { s: '长枪兵', h: '骑士', b: '弩手', x: '投石车' }, b: { hall: '王城大厅', store: '仓库', bar: '兵营', wall: '城墙', mkt: '市场', spec: '佣兵营' } },
  bug: { n: '虫族', rule: '虫巢自动产卵，点一下就孵成兵，靠数量取胜', weak: '单兵弱，吃粮多', pow: .76, cost: .8, time: 1, eat: 1.3, trade: 0,
    u: { s: '刺足虫', h: '疾行虫', b: '喷酸虫', x: '撞甲虫' }, b: { hall: '母巢', store: '囊库', bar: '育兵池', wall: '甲壳墙', mkt: '蜜市', spec: '虫巢' } },
  demon: { n: '魔族', rule: '出兵时可献祭一部分兵，换取更强的攻击', weak: '牺牲的兵不会回来', pow: 1.31, cost: 1.05, time: 1, eat: 1.05, trade: 0,
    u: { s: '影爪兵', h: '梦魇骑兵', b: '唤魔者', x: '深渊巨口' }, b: { hall: '魔王殿', store: '黑曜库', bar: '炼狱营', wall: '焦岩墙', mkt: '血契市', spec: '献祭坛' } },
  elf: { n: '精灵族', rule: '占领的地会变成森林，在自己的森林里防守更强', weak: '兵较贵，练得慢', pow: 1.585, cost: 1.1, time: 1.12, eat: 1, trade: 0,
    u: { s: '荆棘枪卫', h: '鹿骑兵', b: '长弓手', x: '树根巨人' }, b: { hall: '圣树', store: '树洞仓', bar: '林卫营', wall: '荆棘墙', mkt: '月市', spec: '森语塔' } },
  yao: { n: '妖族', rule: '打赢后会魅惑一部分败兵，变成自己的兵', weak: '城墙薄，只有一半效果', pow: .91, cost: 1.05, time: 1, eat: 1, trade: 0,
    u: { s: '豹首戟卫', h: '狰骑猎手', b: '九尾灵狐', x: '夔牛雷兽' }, b: { hall: '妖王宫', store: '高脚仓', bar: '演武场', wall: '朱楼墙', mkt: '灯市', spec: '妖火坛' } },
  mech: { n: '机械族', rule: '机器人不吃粮，只耗少量铁', weak: '造价稍高，铁少时会缺兵', pow: 0.975, cost: 1.04, time: 1.03, eat: 1, trade: 0, fuel: .2,
    u: { s: '光刃机兵', h: '猎豹突击机', b: '浮空炮机', x: '六足炮台' }, b: { hall: '星舰核心', store: '装甲仓', bar: '组装舱', wall: '力场墙', mkt: '自动交易站', spec: '聚变炉' } },
  sea: { n: '海族', rule: '每小时涨退潮一次，涨潮时战力大增', weak: '退潮时战力下降', pow: 1.1, cost: 1, time: 1, eat: 1, trade: 0,
    u: { s: '鮟鱇戟兵', h: '海龙骑', b: '巨水母', x: '沉船巨蟹' }, b: { hall: '海渊宫', store: '巨蚌库', bar: '贝壳营', wall: '珊瑚墙', mkt: '珍珠市', spec: '潮汐坛' } },
  tomb: { n: '沙漠亡灵', rule: '战死的兵有一部分会在墓里复活', weak: '行军慢', pow: 1.22, cost: 1, time: 1, eat: .9, trade: 0, spd: .92,
    u: { s: '日轮葬卫', h: '蝎骨骑', b: '胡狼祭司', x: '圣蛇巨像' }, b: { hall: '太阳神陵', store: '墓库', bar: '柱厅营', wall: '砂岩墙', mkt: '沙市', spec: '葬坑坛' } },
};
const RID = Object.keys(RACE);
// —— 能力 ——  主城每升 2 级三选一（2、4…14 级）：两个共用 + 一个种族专属。c.pk = 已选，c.of = 现在给的三个
const PK = {
  grain: ['丰收', '粮食产量 +30%'], cap: ['大仓', '仓库上限 +50%'], fast: ['快工', '盖楼时间少 20%'], cheap: ['节省', '升级建筑少花 15%'],
  march: ['急行军', '行军快 10%'], vet: ['老兵', '打赢时少损兵 20%'], quick: ['速成', '练兵快 25%'], breach: ['破城', '对方城墙效果减半'],
  eye: ['鹰眼', '视野 +3 格，侦察快一倍'], claim: ['拓荒', '多占 2 个资源点'], hold: ['守土', '资源点和小城防守 +30%'], loot: ['掠夺', '战利品 +50%'],
  h_merc: ['老主顾', '佣兵上限 +50', 'human'], h_two: ['两族佣兵', '可以同时雇两种佣兵', 'human'], h_pen: ['抚恤', '佣兵战死，拿回一半资源', 'human'], h_pha: ['方阵', '枪兵克骑兵的加成变成 80%', 'human'], h_roy: ['王命', '队伍有 3 种以上的兵，战力 +15%', 'human'], h_trade: ['商路', '市场换资源不再亏', 'human'],
  b_twin: ['双生', '产卵 +50%', 'bug'], b_swarm: ['虫潮', '一支队伍超过 200 只，战力 +20%', 'bug'], b_rest: ['残躯', '战死的 10% 变回虫卵', 'bug'], b_gnaw: ['啃食', '打下营地会得到虫卵', 'bug'], b_tun: ['地道', '不用占关隘也能进内圈', 'bug'], b_diet: ['省食', '吃粮少 30%', 'bug'],
  d_blood: ['血偿', '献祭上限提高到 30%', 'demon'], d_fear: ['恐惧', '献祭出兵时，敌人战力 −10%', 'demon'], d_soul: ['噬魂', '每杀 100 名敌兵，复活 10 名自己的兵', 'demon'], d_maw: ['巨口', '攻城兵削墙效果加倍', 'demon'], d_pact: ['黑契', '主城被攻打时自动献祭 10% 的兵，换更强防守', 'demon'], d_reap: ['收割', '献祭的兵，拿回一半资源', 'demon'],
  e_grow: ['疾长', '占领的地 10 分钟就成森林', 'elf'], e_arrow: ['林中箭', '在自己的森林附近打仗，弓兵战力 +30%', 'elf'], e_road: ['古道', '从自己的森林出兵，行军快 15%', 'elf'], e_root: ['根须', '森林里的资源点产量 +25%', 'elf'], e_thorn: ['荆棘', '敌人攻打你的森林，先损 5% 的兵', 'elf'], e_town: ['生根', '小城周围 4 格自动变成森林', 'elf'],
  y_charm: ['媚术', '多魅惑 6% 的败兵', 'yao'], y_fox: ['狐火', '攻城兵也能魅惑', 'yao'], y_soul: ['夺魂', '守住时也能魅惑败兵', 'yao'], y_hund: ['百鬼', '每魅惑 100 名，战力 +2%，最多 +20%', 'yao'], y_mir: ['幻城', '电脑把你的兵力看成两倍，不敢轻易来打', 'yao'], y_wall: ['坚壁', '城墙效果不再减半', 'yao'],
  m_iron: ['省铁', '耗铁少 40%', 'mech'], m_recy: ['回收', '战死的机器人拿回 30% 的铁', 'mech'], m_over: ['过载', '铁的存量超过一半时，战力 +15%', 'mech'], m_fix: ['自修', '打赢后，损失的兵修回 20%', 'mech'], m_two: ['双线', '可以同时练两种兵', 'mech'], m_town: ['工事', '小城施工快一倍，少花 30%', 'mech'],
};
const has = (c, k) => !!c && !!c.pk && c.pk.includes(k), pkDue = c => Math.max(0, Math.min(7, Math.floor(c.lv.hall / 2)) - (c.pk || []).length);
function offer(w, c) {   // 给出三张；没选之前不会变
  if (!pkDue(c)) return null; if (c.of) return c.of; const left = f => Object.keys(PK).filter(k => (PK[k][2] || '') === f && !has(c, k)), a = left(''), b = left(c.race), take = l => l.splice(Math.floor(R_(w) * l.length), 1)[0], o = [take(a), take(a)]; o.push(b.length ? take(b) : take(a)); return c.of = o;
}
function choose(w, c, k) { const o = offer(w, c); if (!o || !o.includes(k)) return '现在不能选这个'; (c.pk || (c.pk = [])).push(k); c.of = null; if (!c.ai) reveal(w); return null; }
// 人族可雇佣的兵
const MERC = [
  { r: 'demon', k: 'b', n: '唤魔者', p: 14, spd: 55 }, { r: 'elf', k: 'h', n: '鹿骑兵', p: 16, spd: 115 }, { r: 'bug', k: 's', n: '刺足虫', p: 14, spd: 60 } ];
const mercCap = c => c.lv.spec * 17 + (has(c, 'h_merc') ? 50 : 0);
// 佣兵编号：0~2 一种；10 以上是两种混编
const mercs = m => (m = m || 0) < 10 ? [MERC[m]] : [MERC[Math.floor((m - 10) / 3)], MERC[(m - 10) % 3]];
const B = {
  hall: { d: '等级越高，城市越大，能开的部队越多', c: [125, 125, 125, 100], k: 1.43, t: 55, tk: 1.49, max: 15 },
  store: { d: '提高资源上限', c: [60, 120, 90, 40], k: 1.5, t: 45, tk: 1.55, max: 15 },
  bar: { d: '练兵更快', c: [90, 110, 90, 90], k: 1.5, t: 50, tk: 1.55, max: 15 },
  wall: { d: '守城战力 +3.5%/级', c: [60, 80, 160, 80], k: 1.5, t: 55, tk: 1.55, max: 15 },
  mkt: { d: '用多的资源换缺的，等级越高越划算', c: [80, 90, 80, 60], k: 1.5, t: 45, tk: 1.5, max: 15 },
  spec: { d: '', c: [110, 120, 100, 110], k: 1.5, t: 60, tk: 1.55, max: 15 },
};
// —— 东区建筑 ——  6 种都能盖；主城 2、4、6、8、10、12 级各开一块空地
const NB = ['cou', 'hos', 'tac', 'tow', 'vau', 'alt'], NB_AT = [2, 4, 6, 8, 10, 12], FREE_AT = [3, 5, 7, 9];
const NB_N = {"human": "议事厅 医馆 战术营 哨塔 密窖 祭坛", "bug": "群议巢 疗巢 猎阵巢 触须塔 藏蜜窖 虫鸣坛", "demon": "魔议厅 血池 战阵场 骨哨塔 魂库 唤魔坛", "elf": "长老树 愈泉 林演场 望林塔 根窖 月祭坛", "yao": "聚义厅 药庐 演武台 望云楼 藏宝洞 山神坛", "mech": "指挥室 维修库 战术终端 雷达塔 保险库 能量核心"};
for (const r in RACE) (NB_N[r] || NB_N.human).split(' ').forEach((n, i) => RACE[r].b[NB[i]] = n);
Object.assign(B, {
  cou: { d: '派闲着的武将去做事，去的时候不能带兵', c: [90, 110, 90, 60], k: 1.46, t: 50, tk: 1.52, max: 15 },
  hos: { d: '阵亡的兵有三成变成伤兵，花一半资源救回来', c: [110, 90, 80, 60], k: 1.46, t: 50, tk: 1.52, max: 15 },
  tac: { d: '出征和守城各选一种打法', c: [80, 100, 80, 100], k: 1.46, t: 50, tk: 1.52, max: 15 },
  tow: { d: '看得更远，来袭时看得到是什么兵，主城也更好守', c: [60, 100, 110, 70], k: 1.46, t: 50, tk: 1.52, max: 15 },
  vau: { d: '主城被攻破时，保住一部分资源', c: [60, 90, 130, 70], k: 1.46, t: 50, tk: 1.52, max: 15 },
  alt: { d: '花资源放一次效果，要隔几小时才能再放', c: [100, 90, 100, 60], k: 1.46, t: 50, tk: 1.52, max: 15 },
});
// 施工队：田地一条、工匠一条；主城 8 级多一条通用的（田地、建筑都能用）
const JOB3_AT = 8, JOBS = ['jobB', 'jobF', 'jobX'], jobOf = (c, k) => { for (const j of JOBS) if (c[j] && c[j].k === k) return c[j]; return null; }, jobN = c => JOBS.filter(j => c[j]).length, jobCap = c => c.lv.hall >= JOB3_AT ? 3 : 2;
const lvOf = (c, k) => c.lv[k] || 0, nbCap = c => NB_AT.filter(h => c.lv.hall >= h).length, nbUsed = c => NB.filter(k => lvOf(c, k) || jobOf(c, k)), freeCap = c => FREE_AT.filter(h => c.lv.hall >= h).length;
const fixNb = c => { for (const k of NB) if (c.lv[k] == null) c.lv[k] = 0; if (!c.nb) c.nb = []; if (!c.free) c.free = []; if (!c.wnd) c.wnd = {}; };
const SPEC_D = { human: '每级可多雇 17 名佣兵', bug: '每级产卵更快，可存更多卵', demon: '每级让献祭效果更好', elf: '每级让森林防守 +1.4%', yao: '每级多魅惑 0.7% 败兵', mech: '每级省 3.3% 铁耗，战力 +0.35%', sea: '每级让涨潮战力 +0.7%', tomb: '每级多复活 1% 的兵' };
// 各族资源点的名字（没有写的用 F 里的通用名）
const FN = { elf: { g: '月光果园', w: '育林圃', c: '灵泉泥塘', i: '秘银岩' }, bug: { g: '菌毯田', w: '啃木巢', c: '掘土穴', i: '噬铁洞' }, demon: { g: '血肉田', w: '枯骨林', c: '焦土坑', i: '熔铁渊' }, yao: { g: '梯田', w: '竹林', c: '陶土窑', i: '灵铁山' }, mech: { g: '水培舱', w: '自动锯木站', c: '挖掘机坑', i: '钻井台' } };
const fName = (race, k) => (G.OWN_F || []).includes(race) && FN[race] ? FN[race][k] : F[k].n;
const F = { g: { n: '粮田', c: [50, 60, 50, 20] }, w: { n: '伐木场', c: [40, 60, 50, 40] }, c: { n: '土坑', c: [50, 50, 50, 30] }, i: { n: '铁矿', c: [60, 60, 40, 40] } };
// 各族自己的叫法：四个成长阶段、分出去的小据点
const STAGE_N = { human: ['村庄', '城镇', '城市', '王都'], elf: ['林地', '林镇', '圣林', '精灵王庭'], bug: ['幼穴', '虫窟', '虫群巢都', '万虫之巢'], demon: ['魔窟', '魔寨', '魔城', '魔都'], yao: ['山头', '妖寨', '妖城', '万妖国'], mech: ['前哨', '基地', '战争工厂', '钢铁中枢'], sea: ['浅礁', '珊瑚寨', '海城', '龙宫'], tomb: ['沙丘', '墓镇', '墓城', '法老都'] }, SUB_N = { human: '小城', elf: '分林', bug: '分巢', demon: '分堡', yao: '分寨', mech: '分站', sea: '分礁', tomb: '分墓' };
const stage = c => Math.min(3, Math.floor(c.lv.hall / 5)), stageN = (c, i) => (STAGE_N[c.race] || STAGE_N.human)[i == null ? stage(c) : i];
const prodAt = l => 600 + 400 * l + 100 * l * l;
const cap = c => Math.round(2500 * Math.pow(1.55, c.lv.store - 1) * (has(c, 'cap') ? 1.5 : 1));
const F_MAX = 15, HALL_MAX = 15, eff = c => (c.lv.hall + 1) / 2;   // eff：折算成旧的 1~8 级
const isF = k => k.length === 1;
const lvMax = (c, k) => k === 'hall' ? HALL_MAX : Math.min(15, c.lv.hall + 1);
const cost = (k, to, c) => (isF(k) ? F[k].c.map(v => v * Math.pow(1.6, to - 1)) : B[k].c.map(v => v * Math.pow(B[k].k, to - 1))).map(v => Math.round(v * (has(c, 'cheap') ? .85 : 1) / 5) * 5);
const EARLY = 5, EARLY_P = [0, 3, 3, 2.5, 2, 1.5], earlyP = c => EARLY_P[c.lv.hall] || 1, early = c => c.lv.hall < EARLY ? 2 : 1;   // earlyP：主城 1–5 级，四种资源的产量 ×3、×3、×2.5、×2、×1.5（城里和占来的都算）；early：5 级前建造和练兵时间减半（电脑也一样）
const secs = (c, k, to) => Math.round(1 / early(c) * (isF(k) ? 25 * Math.pow(1.5, to - 1) : B[k].t * Math.pow(B[k].tk, to - 1)) / (1 + .04 * eff(c)) * (has(c, 'fast') ? .8 : 1));
// 升段条件
const HALL_REQ = { 5: { g: 3, w: 3, c: 3, i: 3, bar: 2, store: 3 }, 8: { bar: 5, wall: 2, store: 6 }, 10: { g: 7, w: 7, c: 7, i: 7, bar: 6, wall: 4, spec: 4, store: 7 },
  12: { bar: 7, wall: 5, spec: 5 }, 13: { g: 10, w: 10, c: 10, i: 10, bar: 8, store: 9 }, 14: { wall: 6, spec: 6 }, 15: { g: 12, w: 12, c: 12, i: 12, bar: 9, wall: 7, store: 10 } };   // 分散到每一级，不要全堆在 13 级
const can = (r, c) => RES.every((k, j) => r[k] >= c[j]);
const pay = (r, c, s = -1) => RES.forEach((k, j) => { r[k] += s * c[j]; });
const sum = u => UK.reduce((a, k) => a + (u[k] || 0), 0) + (u.m || 0);
const add = (a, b, s = 1) => { for (const k of [...UK, 'm']) if (b[k]) a[k] = Math.max(0, (a[k] || 0) + s * b[k]); return a; };

// 武将
const GEN = {
  human: [{ n: '贞德', d: '十七岁就带兵解围的少女', k: 'pow', v: .08, dt: '战力 +8%' }, { n: '拉格纳', d: '抢遍沿海的维京王', k: 'loot', v: .3, dt: '多带回 30% 战利品' }, { n: '南丁格尔', d: '提着灯巡夜的护士', k: 'loss', v: 0.15, dt: '打赢时少损 15%' }, { n: '成吉思汗', d: '骑兵横扫草原的大汗', k: 'spd', v: 0.25, dt: '行军快 25%' }, { n: '列奥尼达', d: '三百人死守温泉关的国王', k: 'def', v: 0.12, dt: '留守时守城 +12%' }],
  bug: [{ n: '阿拉克涅', d: '织布赢了女神，被变成蜘蛛', k: 'loss', v: .15, dt: '打赢时少损 15%' }, { n: '天蛾人', d: '红眼睛，夜里追得上汽车', k: 'spd', v: .25, dt: '行军快 25%' }, { n: '大蜈蚣', d: '能绕山七圈的妖虫', k: 'pow', v: 0.08, dt: '战力 +8%' }, { n: '密耳弥冬', d: '由蚂蚁变成的战士，最会搬运', k: 'loot', v: 0.3, dt: '多带回 30% 战利品' }, { n: '蝎人', d: '替太阳守大门的半人半蝎', k: 'def', v: 0.12, dt: '留守时守城 +12%' }],
  demon: [{ n: '德古拉', d: '住在古堡里的吸血鬼伯爵', k: 'pow', v: .08, dt: '战力 +8%' }, { n: '梅菲斯特', d: '拿契约换灵魂的魔鬼', k: 'loss', v: .15, dt: '打赢时少损 15%' }, { n: '玛门', d: '掌管贪婪的恶魔', k: 'loot', v: 0.3, dt: '多带回 30% 战利品' }, { n: '无头骑士', d: '提着自己的头赶夜路', k: 'spd', v: 0.25, dt: '行军快 25%' }, { n: '美杜莎', d: '看她一眼就变成石头', k: 'def', v: 0.12, dt: '留守时守城 +12%' }],
  elf: [{ n: '绿骑士', d: '头被砍下还能捡回来的骑士', k: 'def', v: .12, dt: '留守时守城 +12%' }, { n: '阿塔兰忒', d: '跑得比谁都快的女猎手', k: 'spd', v: .25, dt: '行军快 25%' }, { n: '奥伯龙', d: '仙境之王', k: 'pow', v: 0.08, dt: '战力 +8%' }, { n: '摩根勒菲', d: '替亚瑟王疗伤的女巫', k: 'loss', v: 0.15, dt: '打赢时少损 15%' }, { n: '罗宾汉', d: '专抢富人的神箭手', k: 'loot', v: 0.3, dt: '多带回 30% 战利品' }],
  yao: [{ n: '妲己', d: '迷倒一个王朝的九尾狐', k: 'pow', v: .08, dt: '战力 +8%' }, { n: '孙悟空', d: '一个筋斗十万八千里', k: 'spd', v: .25, dt: '行军快 25%' }, { n: '白素贞', d: '盗仙草救人的白蛇', k: 'loss', v: 0.15, dt: '打赢时少损 15%' }, { n: '貔貅', d: '只进不出的招财兽', k: 'loot', v: 0.3, dt: '多带回 30% 战利品' }, { n: '石敢当', d: '立在路口镇邪的石将', k: 'def', v: 0.12, dt: '留守时守城 +12%' }],
  mech: [{ n: '行棋人偶', d: '每一步都算好的下棋机器', k: 'loss', v: .15, dt: '打赢时少损 15%' }, { n: '机械骑士', d: '达芬奇画在笔记里的骑士', k: 'pow', v: .08, dt: '战力 +8%' }, { n: '伊卡洛斯', d: '装上翅膀飞向太阳的少年', k: 'spd', v: 0.25, dt: '行军快 25%' }, { n: '尼莫船长', d: '驾潜艇收走沉船宝物', k: 'loot', v: 0.3, dt: '多带回 30% 战利品' }, { n: '塔罗斯', d: '每天绕岛三圈的青铜巨人', k: 'def', v: 0.12, dt: '留守时守城 +12%' }],
  sea: [{ n: '沧溟', d: '听得懂潮声的老将', k: 'def', v: .12, dt: '留守时守城 +12%' }, { n: '珊璃', d: '专劫商船的鳗骑首领', k: 'loot', v: .3, dt: '多带回 30% 战利品' }, { n: '怒涛', d: '掀翻过三支舰队', k: 'pow', v: 0.08, dt: '战力 +8%' }, { n: '白鳍', d: '治好过敌人的医官', k: 'loss', v: 0.15, dt: '打赢时少损 15%' }, { n: '梭鱼', d: '比箭还快的斥候', k: 'spd', v: 0.25, dt: '行军快 25%' }],
  tomb: [{ n: '奈菲', d: '醒来后不肯再睡的女王', k: 'loss', v: .15, dt: '打赢时少损 15%' }, { n: '赛克', d: '记得每个死者名字的祭司', k: 'def', v: .12, dt: '留守时守城 +12%' }, { n: '赫卡', d: '斩过神像的将军', k: 'pow', v: 0.08, dt: '战力 +8%' }, { n: '沙狐', d: '盗过自己的墓', k: 'loot', v: 0.3, dt: '多带回 30% 战利品' }, { n: '风车', d: '驾着没有马的战车', k: 'spd', v: 0.25, dt: '行军快 25%' }],
};
// 主城 1、3、5、7、9 级各加入一名，刚好跟队伍数一样多
const GEN_AT = [1, 3, 5, 7, 9], addGens = c => { let n = 0; while (c.gens.length < GEN[c.race].length && c.lv.hall >= GEN_AT[c.gens.length]) { c.gens.push({ i: c.gens.length, xp: 0, busy: 0, hurt: 0 }); n++; } return n; };
// 派谁最合适：抢东西带会搬的，其他先派能打的；守城的留在家
const genBest = (w, c, to) => { const t = target(w, to), O = to.k === 'city' ? ['pow', 'loot', 'loss', 'spd', 'def'] : t.type === 'camp' ? ['loot', 'loss', 'pow', 'spd', 'def'] : dist(c, t) > 12 ? ['pow', 'spd', 'loss', 'loot', 'def'] : ['loss', 'pow', 'spd', 'loot', 'def']; let b = null, m = 9; c.gens.forEach((q, i) => { const s = O.indexOf(GEN[c.race][q.i].k); if (!q.busy && q.hurt <= w.t && s < m) { m = s; b = i; } }); return b; };
// —— 武将专属技能 ——  3 级学会。一支队伍只有一名武将，所以技能不会叠加。
// 平衡上限：随时有用的约 +8%，要看条件的最多 +15%。改数字后要跑 tools/skill.js
const SK_LV = 3, SK = {
  '贞德': { n: '圣旗', k: 'few', v: .12, t: '兵比对方少时，战力 +12%' }, '拉格纳': { n: '劫掠', k: 'loot', on: 'city', v: .2, t: '打赢别人的城，多抢 20%' }, '南丁格尔': { n: '夜灯', k: 'save', v: .12, t: '打赢后，救回 12% 死去的兵' }, '成吉思汗': { n: '铁骑', k: 'cls', c: 'h', v: .15, t: '骑兵战力 +15%' }, '列奥尼达': { n: '死守', k: 'few', def: 1, v: .15, t: '守城时兵比对方少，战力 +15%' },
  '阿拉克涅': { n: '蛛网', k: 'weak', c: 'h', v: .13, t: '对方骑兵战力 −13%' }, '天蛾人': { n: '夜袭', k: 'wall', v: -.25, t: '对方城墙效果 −25%' }, '大蜈蚣': { n: '剧毒', k: 'weak', v: .06, t: '对方全军战力 −6%' }, '密耳弥冬': { n: '蚁群', k: 'many', n0: 100, v: .07, t: '带超过 100 名兵时，战力 +7%' }, '蝎人': { n: '毒尾', k: 'weak', def: 1, v: .07, t: '守城时，对方战力 −7%' },
  '德古拉': { n: '吸血', k: 'life', v: .08, mx: .15, t: '打赢后，每杀 100 名敌人救回 8 名，最多救回 15%' }, '梅菲斯特': { n: '契约', k: 'keep', v: .15, t: '打输时，保住 15% 的兵' }, '玛门': { n: '贪婪', k: 'loot', on: 'any', v: .15, t: '抢到的资源再 +15%' }, '无头骑士': { n: '惊吓', k: 'weak', c: 'b', v: .13, t: '对方弓兵战力 −13%' }, '美杜莎': { n: '石化', k: 'weak', def: 1, v: .07, t: '守城时，对方 7% 的兵动不了' },
  '绿骑士': { n: '重生', k: 'save', def: 1, v: .15, t: '守城时，救回 15% 死去的兵' }, '阿塔兰忒': { n: '快箭', k: 'cls', c: 'b', v: .15, t: '弓兵战力 +15%' }, '奥伯龙': { n: '仙境', k: 'forest', v: .08, t: '在自己的森林附近打，战力 +8%' }, '摩根勒菲': { n: '迷雾', k: 'mist', v: .4, t: '对方克制你的加成少四成' }, '罗宾汉': { n: '劫富', k: 'loot', on: 'rich', v: .3, t: '抢战力比你高的城，多抢 30%' },
  '妲己': { n: '魅惑', k: 'charm', v: .05, t: '多收服 5% 败兵' }, '孙悟空': { n: '分身', k: 'more', v: .08, t: '变出 8% 的分身一起打，打完消失' }, '白素贞': { n: '仙草', k: 'save', v: .12, t: '打赢后，救回 12% 死去的兵' }, '貔貅': { n: '吞金', k: 'loot', on: 'camp', v: .3, t: '打赢强盗营地，多抢 30%' }, '石敢当': { n: '镇宅', k: 'wall', def: 1, v: .25, t: '守城时，城墙效果 +25%' },
  '行棋人偶': { n: '算尽', k: 'cnt', v: .15, t: '克制对方的加成再 +15%' }, '机械骑士': { n: '过载', k: 'over', v: .08, t: '战力 +8%，但打赢时多死一成' }, '伊卡洛斯': { n: '飞越', k: 'wall', v: -.25, t: '对方城墙效果 −25%' }, '尼莫船长': { n: '打捞', k: 'iron', v: .2, t: '死掉的兵，两成造价变回铁' }, '塔罗斯': { n: '铜身', k: 'cls', c: 's', def: 1, v: .15, t: '守城时，枪兵战力 +15%' } };
const skOf = (c, i, def) => { const g = i != null && c.gens[i]; if (!g || genLv(g) < SK_LV) return null; const s = SK[GEN[c.race][g.i].n]; return s && !!s.def === !!def ? s : null; }, skIs = (side, k) => side.sk && side.sk.k === k ? side.sk.v : 0;
const genLv = g => 1 + Math.floor(Math.sqrt(g.xp / 60));
const genV = (c, id, k) => { const g = id != null && c.gens[id]; if (!g) return 0; const d = GEN[c.race][g.i]; return (d.k === k ? d.v : 0) + (k === 'pow' ? .02 * (genLv(g) - 1) : 0); };

// —— 战斗：一次结算 ——
// side = {u, race, merc, mul}；返回胜负、战力、损失比例
// 强化：每级战力 +4%，最高 10 级；5 级选一次进化：p 专精（克制更狠）/ t 坚韧（被克制少吃亏、少损兵）
const TR_MAX = 10, TR_UP = .04, trOf = (c, k) => c && c.tr && c.tr[k] || { lv: 0, ev: null }, evOf = (c, k) => trOf(c, k).ev;
const trCost = (c, to) => [70, 90, 60, 110].map(v => Math.round(v * Math.pow(1.5, to - 1) * (has(c, 'cheap') ? .85 : 1) / 5) * 5), trSecs = (c, to) => Math.round(45 * Math.pow(1.5, to - 1) / (1 + .04 * eff(c)));
const tough = (side, l) => { for (const k of UK) if (l[k] && evOf(side, k) === 't' && l[k] < (side.u[k] || 0)) l[k] = Math.round(l[k] * .8); return l; };
const uP = (side, k) => k === 'm' ? mercs(side.merc).reduce((a, m) => a + m.p, 0) / mercs(side.merc).length : UNIT[k].p * (side.race ? RACE[side.race].pow : 1) * (1 + TR_UP * trOf(side, k).lv);
const uC = (side, k) => k === 'm' ? mercs(side.merc)[0].k : k;
function share(side) { const o = { s: 0, h: 0, b: 0, x: 0 }; let t = 0; for (const k of [...UK, 'm']) { const n = side.u[k] || 0; if (n) { if (k === 'm') { const l = mercs(side.merc); l.forEach(m => o[m.k] += n / l.length); } else o[k] += n; t += n; } } if (t) for (const k of UK) o[k] /= t; return o; }
function power(side, foe) { const f = share(foe), nf = sum(foe.u); for (const k of UK) if (nf && foe.u[k] && evOf(foe, k) === 't') f[k] -= .5 * foe.u[k] / nf; const S = side.sk || {}, Z = foe.sk || {}, own = sum(side.u); let p = 0; for (const k of [...UK, 'm']) { const n = side.u[k] || 0; if (!n) continue; const add1 = (c, q, pw, e) => { p += q * pw * (S.k === 'cls' && S.c === c ? 1 + S.v : 1) * (Z.k === 'weak' && Z.c === c ? 1 - Z.v : 1) * (side.arrow && c === 'b' ? 1.3 : 1) * (1 + (BEATS[c] ? ((c === 's' && has(side, 'h_pha') ? .8 : COUNTER) + (e === 'p' ? .3 : 0) + (S.k === 'cnt' ? S.v : 0)) * (Z.k === 'mist' ? 1 - Z.v : 1) * f[BEATS[c]] : 0)); }; if (k === 'm') { const l = mercs(side.merc); l.forEach(m => add1(m.k, n / l.length, m.p)); } else add1(k, n, uP(side, k), evOf(side, k)); }
  if (has(side, 'b_swarm') && sum(side.u) > 200) p *= 1.2; if (has(side, 'h_roy') && [...UK, 'm'].filter(k => side.u[k] > 0).length >= 3) p *= 1.15;
  if (S.k === 'few' && own < nf || S.k === 'many' && own > S.n0 || S.k === 'more' || S.k === 'over' || S.k === 'forest' && side.forest) p *= 1 + S.v; if (Z.k === 'weak' && !Z.c) p *= 1 - Z.v; return p * (side.mul || 1); }
function battle(a, d, wall = 0, base = 0) {
  if (has(a, 'breach')) wall *= .5; wall *= 1 + skIs(a, 'wall') + skIs(d, 'wall'); const siege = (a.u.x || 0) * (has(a, 'd_maw') ? 20 : 10) * (evOf(a, 'x') === 'p' ? 1.6 : 1); const w = wall * Math.max(.1, 1 - siege / (60 + wall * 600));   // 攻城兵削弱城墙
  const A = power(a, d), D = (power(d, a) + base) * (1 + w) * (a.fear ? .9 : 1), win = A > D;
  // 完胜：对方一个兵都没有，或战力是对方 5 倍以上，赢的一方不损兵
  const none = win ? !UK.some(k => d.u[k] > 0) && !(d.u.m > 0) || A >= D * 5 : D >= A * 5, loss = none ? 0 : Math.pow(Math.min(A, D) / Math.max(A, D, 1), 1.5);
  return { win, clean: none, A: Math.round(A), D: Math.round(D), wallUsed: w, lossA: win ? loss : 1, lossD: win ? 1 : loss };
}
const cut0 = (a, b) => { const o = {}; for (const k of [...UK, 'm']) { const n = (a[k] || 0) - (b[k] || 0); if (n > 0) o[k] = n; } return o; };
const cut = (u, f) => { const o = {}; for (const k of [...UK, 'm']) if (u[k]) { const x = Math.min(u[k], Math.round(u[k] * f)); if (x) o[k] = x; } return o; };

// —— 世界 ——
const VER = 3; let N = 60, C0 = 30, RING = 10;   // 地图大小跟着世界走：旧存档没有 w.n，就是 60×60；新局 120×120
const useMap = w => { N = w.n || 60; C0 = N / 2; RING = w.ring || 10; if (root.G) root.G.N = N; return w; }, big = () => N > 60;
// 地形分区（只有大地图）：四个角，各有特产和一只首领。w.regs = [{ k, x, y, r }]
const REG = { snow: { n: '雪原', boss: '霜巨人', res: 'i', d: '铁矿产量 +40%，行军慢 15%' }, sand: { n: '沙漠', boss: '沙虫', res: 'c', d: '土坑产量 +40%，行军慢 15%' }, swamp: { n: '沼泽', boss: '三头蛇', res: 'w', d: '伐木场产量 +40%，行军慢 15%' }, lava: { n: '火山', boss: '熔岩巨像', res: null, d: '所有资源点产量 +20%，行军慢 15%' } };
const regAt = (w, x, y) => { for (const r of w.regs || []) { const dx = x - r.x, dy = y - r.y, a = Math.atan2(dy, dx); if (Math.hypot(dx, dy) <= r.r + Math.sin(a * 5 + r.x) * 1.6 + Math.sin(a * 3 + r.y) * 1.3) return r.k; } return null; };
const regMul = (w, s) => { const k = w.regs && regAt(w, s.x, s.y); return !k ? 1 : !REG[k].res ? 1.2 : REG[k].res === s.res ? 1.4 : 1; };
const BOSS_BACK = 20 * 3600, BOSS_LOOT = 5, TRO = .04;   // 打赢首领：五倍战利品，全军战力永久 +4%（每种一次）
const byWall = (x, y) => Math.abs(Math.max(Math.abs(x - C0), Math.abs(y - C0)) - RING) <= 2, inWall = (x, y) => inner(x, y) && !byWall(x, y) && !(x - C0 > RING - 5 || y - C0 > RING - 5);   // 离城墙远一点，才不会被挡住
const inner = (x, y) => Math.max(Math.abs(x - C0), Math.abs(y - C0)) < RING;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const GUARD = { node: [0, 8, 32, 110, 260, 560], camp: [0, 11, 42, 120, 300, 650], pass: 200, throne: 900 };
const BONUS = [0, 450, 1100, 2400, 4600, 8000];   // 资源点每小时
const LOOT = [0, 320, 900, 2400, 5500, 11000];  // 营地战利品（每种资源）
const NAMES = { human: ['河谷城', '白垣城', '灰桥镇'], bug: ['千足巢', '暗蜜巢', '枯茧谷'], demon: ['灰烬殿', '赤渊城', '断角堡'], elf: ['银叶林', '晨露庭', '长青泽'], yao: ['昆吾山', '招摇谷', '青丘岭'], mech: ['零号基地', '坠星港', '七号熔炉'], sea: ['碧澜湾', '沉珠城'], tomb: ['金沙陵', '日蚀墓'] };
function mix(R, n) { const m = UK.slice(0, 3)[Math.floor(R() * 3)], u = {}; for (const k of ['s', 'h', 'b']) u[k] = Math.round(n * (k === m ? .7 : .15)); return u; }
// 起手兵：弱的种族多给，强的少给，开局战力差不多（约 240）
const START_N = { human: [11, 8], bug: [19, 13], demon: [11, 7], elf: [9, 6], yao: [16, 10], mech: [15, 10] }, startU = r => { const [s, b] = START_N[r] || [12, 8]; return { s, h: 0, b, x: 0, m: 0 }; };
function newCity(id, race, x, y, ai, name) {
  return { id, race, x, y, ai, name, res: { g: 900, w: 900, c: 900, i: 800 }, lv: { hall: 1, store: 1, bar: 0, wall: 0, mkt: 0, spec: 0, g: 1, w: 1, c: 1, i: 1 },
    jobB: null, jobF: null, train: null, u: startU(race), merc: 0, eggs: 0, gens: [{ i: 0, xp: 0, busy: 0, hurt: 0 }], shield: 3 * 3600, hit: {}, grudge: {}, next: 60 + id * 17, born: 0, st: { win: 0, lose: 0, kill: 0 } };
}
function newWorld(seed, race, name, opt = {}) {
  const M = Math.max(3, Math.min(13, opt.foes || 9)) + 1;
  const R = rng(seed), w = { v: VER, n: 120, ring: 14, seed, t: 0, cities: [], sites: [], marches: [], reports: [], log: [], mid: 1, rid: 1, over: null, hold: {}, seen: {}, terrain: [], rs: Math.floor(R() * 1e9) };
  useMap(w); const RR = Math.max(28, Math.min(47, 12 / Math.sin(Math.PI / M))), spots = Array.from({ length: M }, (_, i) => { const a = Math.PI / 2 - i * 2 * Math.PI / M; return [Math.round(C0 + Math.cos(a) * RR), Math.round(C0 + Math.sin(a) * RR)]; });   // 围成一圈，离王座一样远；自己在最下面
  const act = root.G.ACTIVE || RID, ex = act.filter(q => q !== race); for (let i = ex.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ex[i], ex[j]] = [ex[j], ex[i]]; } let rest = act.slice(); while (rest.length < M) rest = rest.concat(ex.slice(0, M - rest.length)); if (rest.length > M) { rest = [race || act[0]].concat(ex).slice(0, M); } if (race) { rest.splice(rest.indexOf(race), 1); }
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  const used = {}; if (race) { used[race] = 1; }
  spots.forEach((p, i) => { const r = i === 0 && race ? race : rest.shift(); const nm = NAMES[r][((used[r] = (used[r] || 0) + (i === 0 && race ? 0 : 1)) - 1) % NAMES[r].length] || NAMES[r][0]; w.cities.push(newCity(i, r, p[0], p[1], !(i === 0 && race), i === 0 && race ? (name || '我的城') : nm)); });
  if (race) used[race] = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.max(Math.abs(x - C0), Math.abs(y - C0)); let k = R() < .13 ? 'f' : 'p'; if (d === RING) k = 'm'; w.terrain.push(k); }
  const taken = new Set(w.cities.map(c => c.x + ',' + c.y));
  const free = (f) => { for (let q = 0; q < 900; q++) { const x = 1 + Math.floor(R() * (N - 2)), y = 1 + Math.floor(R() * (N - 2)), k = x + ',' + y; if (!taken.has(k) && f(x, y) && ![...taken].some(s => { const [a, b] = s.split(',').map(Number); return Math.max(Math.abs(a - x), Math.abs(b - y)) < 2; })) { taken.add(k); return [x, y]; } } return null; };
  const site = (type, x, y, lv, o = {}) => { const g = type === 'node' || type === 'camp' ? GUARD[type][lv] : GUARD[type]; w.sites.push(Object.assign({ id: w.sites.length, type, x, y, lv, owner: -1, g: mix(R, g), gar: null, since: 0, back: 0 }, o)); };
  for (const [x, y, n] of [[C0, C0 - RING, '北关'], [C0 + RING, C0, '东关'], [C0, C0 + RING, '南关'], [C0 - RING, C0, '西关']]) { site('pass', x, y, 3, { n }); taken.add(x + ',' + y); }
  site('throne', C0, C0, 3, { n: '古王座' }); taken.add(C0 + ',' + C0);   // 古王座一定是第 5 个（sites[4]）
  if (M > 7) for (const [x, y, n] of [[C0 + RING, C0 - RING, '东北关'], [C0 + RING, C0 + RING, '东南关'], [C0 - RING, C0 + RING, '西南关'], [C0 - RING, C0 - RING, '西北关']]) { site('pass', x, y, 3, { n }); taken.add(x + ',' + y); }
  { const K = ['snow', 'sand', 'swamp', 'lava']; for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [K[i], K[j]] = [K[j], K[i]]; } const o = N / 2 - 15; w.regs = K.map((k, i) => ({ k, x: C0 + (i % 2 ? o : -o), y: C0 + (i > 1 ? o : -o), r: 19 }));
    for (const g of w.regs) { const p = [g.x + (g.x > C0 ? 3 : -3), g.y + (g.y > C0 ? 3 : -3)]; taken.add(p.join()); site('camp', p[0], p[1], 5, { boss: g.k }); w.sites[w.sites.length - 1].g = { s: 520, h: 330, b: 330, x: 40 }; const inR = (x, y) => regAt(w, x, y) === g.k && w.cities.every(c => dist(c, { x, y }) > 8); for (let j = 0; j < 7; j++) { const q = free(inR); if (q) site('node', q[0], q[1], j < 3 ? 5 : 4, { res: REG[g.k].res || RES[j % 4] }); } for (let j = 0; j < 3; j++) { const q = free(inR); if (q) site('camp', q[0], q[1], 4); } } }
  // 每座城附近公平放置：2 个一级点、2 个二级点、2 个三级点、4 个营地
  for (const c of w.cities) { const near = (a, b) => (x, y) => !inner(x, y) && !byWall(x, y) && dist(c, { x, y }) >= a && dist(c, { x, y }) <= b;
    [['node', 1, 2, 4.5], ['node', 1, 2, 5], ['node', 2, 3, 7], ['camp', 1, 2, 4.5], ['camp', 2, 3, 7], ['node', 2, 4, 8], ['node', 3, 6, 11], ['node', 3, 6, 11], ['camp', 2, 5, 9], ['camp', 3, 6, 11], ['node', 1, 4, 9], ['node', 2, 7, 13], ['node', 2, 7, 13], ['node', 3, 9, 15], ['node', 3, 9, 15], ['node', 4, 11, 17], ['camp', 3, 9, 15], ['camp', 4, 11, 17]].forEach(([t, l, a, b], j) => { const p = free(near(a, b)); if (p) site(t, p[0], p[1], l, t === 'node' ? { res: RES[(j + c.id) % 4] } : {}); }); }
  // 两城之间的荒野：四级点和强营地，谁抢到算谁的；内圈：最肥的五级点
  const wild = (x, y) => !inner(x, y) && !byWall(x, y) && w.cities.every(c => dist(c, { x, y }) > 7);
  for (let j = 0; j < 64; j++) { const p = free(wild); if (p) site('node', p[0], p[1], j % 3 ? 4 : j % 2 ? 3 : 5, { res: RES[j % 4] }); }
  for (let j = 0; j < 40; j++) { const p = free(wild); if (p) site('camp', p[0], p[1], j < 14 ? 3 : j < 32 ? 4 : 5); }
  for (let j = 0; j < 20; j++) { const p = free(inWall); if (p) site('node', p[0], p[1], j < 4 ? 4 : 5, { res: RES[j % 4] }); }
  for (let j = 0; j < 7; j++) { const p = free(inWall); if (p) site('camp', p[0], p[1], 5); }
  if (race) reveal(w);
  return w;
}
const R_ = w => { const r = rng(w.rs); const v = r(); w.rs = Math.floor(v * 4294967295) || 7; return v; };
const vision = c => (lvOf(c, 'tow') ? 2 + Math.floor(c.lv.tow / 4) : 0) + 8 + [0, 2, 4, 5][stage(c)] + (has(c, 'eye') ? 3 : 0);
function open(w, o, r) { let n = 0; for (let y = Math.max(0, Math.floor(o.y - r)); y <= Math.min(N - 1, o.y + r); y++) for (let x = Math.max(0, Math.floor(o.x - r)); x <= Math.min(N - 1, o.x + r); x++) if (dist(o, { x, y }) <= r && !w.seen[x + y * N]) { w.seen[x + y * N] = 1; n++; } return n; }
function reveal(w) { const c = w.cities[0]; const s = [[c, vision(c)]]; w.sites.forEach(t => { if (t.owner === 0) s.push([t, t.town ? 7 : 5]); }); if (w.ally) { const a = w.cities[w.ally.c]; s.push([a, vision(a)]); w.sites.forEach(t => { if (t.owner === a.id) s.push([t, 5]); }); } for (const [o, r] of s) open(w, o, r); }
const inSight = (w, p) => { const c = w.cities[0]; const al = w.ally ? w.ally.c : -9; return dist(c, p) <= vision(c) || al > 0 && dist(w.cities[al], p) <= vision(w.cities[al]) || w.sites.some(t => (t.owner === 0 || t.owner === al) && dist(t, p) <= 5); };

const owned = (w, id) => w.sites.filter(s => s.owner === id);
const nodes = (w, id) => w.sites.filter(s => s.owner === id && s.type === 'node').length;   // 关隘和王座不占名额
const siteCap = c => Math.floor(1 + eff(c) + Math.max(0, eff(c) - (big() ? 3 : 4)) * (big() ? 2.6 : 1)) + (c.capX || 0) + (has(c, 'claim') ? 2 : 0);
const slots = c => Math.min(big() ? 7 : 5, Math.ceil(c.lv.hall / 2));
// —— 小城 ——  建在自己占下的资源点上：s.town = { k: farm|camp|fort, lv, job, train, ab }
const TOWN = { farm: { n: '粮仓', d: '附近 5 格内你的资源点产量增加，还能多占资源点' }, camp: { n: '军营', d: '在当地练兵，部队可以直接从这里出发' }, fort: { n: '要塞', d: '城墙和守军都特别强，适合挡在前线' } };
const TOWN_MAX = 3, TOWN_NEAR = 4, TOWN_FAR = 9, FARM_R = 5, FOLD_R = 4, FOLD_T = 600;
const towns = (w, id) => w.sites.filter(s => s.town && s.owner === id), townOn = s => !!(s && s.town && s.town.lv > 0 && s.owner >= 0);
const TOWN_AT = () => big() ? [6, 7, 8, 9, 10, 11, 13, 15] : [7, 10, 13], townCap = c => TOWN_AT().filter(h => c.lv.hall >= h).length, townNext = c => TOWN_AT()[townCap(c)], townMax = () => TOWN_AT().length;   // 小城上限：大地图 8 座
const farmMul = lv => [0, .25, .35, .45][lv], farmCap = lv => [0, 2, 3, 4][lv], campMul = lv => [0, .5, .7, .9][lv];
const townDef = t => t.k === 'fort' ? { wall: .2 + .15 * t.lv, base: 200 + 400 * t.lv } : { wall: .1 * t.lv, base: 100 + 150 * t.lv };
const townCost = (w, c, s) => { const v = s.town ? [0, 8000, 18000][s.town.lv] : [5000, 10000, 16000, 24000, 34000, 46000, 60000, 76000][Math.min(7, towns(w, c.id).length)]; const q = Math.round(v * (has(c, 'm_town') ? .7 : 1)); return [q, q, q, q]; };
const townSecs = (w, c, s) => (s.town ? [0, 2400, 4800][s.town.lv] : [1200, 2400, 3600][Math.min(2, towns(w, c.id).length)]) * (has(c, 'm_town') ? .5 : 1);
function townWhy(w, c, id) {
  const s = w.sites[id], hall = RACE[c.race].b.hall; if (s.owner !== c.id) return '这里不是你的'; if (s.type !== 'node') return '只能建在资源点上';
  if (s.town) { if (s.town.job) return '小城正在施工'; if (s.town.lv >= TOWN_MAX) return '已到最高级'; const h = big() ? (s.town.lv === 1 ? 8 : 11) : s.town.lv === 1 ? 10 : 14; if (c.lv.hall < h) return hall + '到 ' + h + ' 级才能升'; }
  else { if (s.lv < 2) return '要 2 级以上的资源点'; const d = dist(c, s); const ts = towns(w, c.id); if (d < TOWN_NEAR) return '离主城太近'; if (d > TOWN_FAR && !(big() && ts.some(t => townOn(t) && dist(t, s) <= TOWN_FAR))) return big() ? '太远了，要在主城或自己小城的 ' + TOWN_FAR + ' 格内' : '离主城太远，要在 ' + TOWN_FAR + ' 格内'; if (towns(w, c.id).length >= townCap(c)) return townCap(c) >= townMax() ? '小城最多 ' + townMax() + ' 座' : hall + '到 ' + townNext(c) + ' 级可建下一座'; if (towns(w, c.id).some(t => dist(t, s) < 3)) return '离另一座小城太近'; }
  const m = townCost(w, c, s); if (m.some(v => v > cap(c))) return '先升级' + RACE[c.race].b.store; return can(c.res, m) ? null : '资源不够';
}
// 改建：换小城类型，要花资源和时间；完工前维持原来的效果
const RETYPE_C = [2000, 3200, 7200], RETYPE_T = [1800, 3600, 5400];
const retypeCost = (c, s) => { const v = Math.round(RETYPE_C[s.town.lv - 1] * (has(c, 'm_town') ? .7 : 1)); return [v, v, v, v]; }, retypeSecs = (c, s) => RETYPE_T[s.town.lv - 1] * (has(c, 'm_town') ? .5 : 1);
function retypeWhy(w, c, id, k) { const s = w.sites[id]; if (!s || s.owner !== c.id || !s.town) return '这里没有你的小城'; if (!s.town.lv) return '还没建好'; if (s.town.job) return '小城正在施工'; if (!TOWN[k] || k === s.town.k) return '请选另一种'; const m = retypeCost(c, s); if (m.some(v => v > cap(c))) return '先升级' + RACE[c.race].b.store; if (!can(c.res, m)) return '资源不够'; return null; }
function retype(w, c, id, k) { const y = retypeWhy(w, c, id, k); if (y) return y; const s = w.sites[id], t = retypeSecs(c, s); pay(c.res, retypeCost(c, s)); s.town.job = { to: s.town.lv, end: w.t + t, total: t, k }; return null; }
// 拆小城：变回普通资源点（还是你的），退还大约一半的建造和升级费用
const razeTownBack = (w, c, s) => { const n = towns(w, c.id).length, b = [5000, 10000, 16000, 24000, 34000, 46000, 60000, 76000][Math.max(0, Math.min(7, n - 1))] + (s.town.lv >= 2 ? 8000 : 0) + (s.town.lv >= 3 ? 18000 : 0); return Math.round(b * .5 * (has(c, 'm_town') ? .7 : 1)); };
function razeTown(w, c, id) { const s = w.sites[id]; if (!s || s.owner !== c.id || !s.town) return '这里没有你的小城'; const v = razeTownBack(w, c, s); RES.forEach(k => c.res[k] = Math.max(c.res[k], Math.min(cap(c), c.res[k] + v))); s.town = null; return null; }
function townBuild(w, c, id, k) { const y = townWhy(w, c, id); if (y) return y; const s = w.sites[id]; if (!s.town && !TOWN[k]) return '请选小城类型'; const m = townCost(w, c, s), t = townSecs(w, c, s); pay(c.res, m); if (!s.town) s.town = { k, lv: 0, job: null, train: null, ab: null }; s.town.job = { to: s.town.lv + 1, end: w.t + t, total: t }; return null; }
function townTrainWhy(w, c, id, k, n) { const s = w.sites[id]; if (s.owner !== c.id || !townOn(s) || !isBase(s.town)) return '军营小城或 3 级分城才能练兵'; if (s.town.train) return '正在练兵'; if (!UK.includes(k) || !(n >= 1)) return '请选择人数'; if (!can(c.res, unitCost(c, k).map(v => v * n))) return '资源不够'; return null; }
const townUnitSecs = (c, s, k) => unitSecs(c, k) / (s.town.k === 'camp' ? campMul(s.town.lv) : .6);
function townTrain(w, c, id, k, n) { const y = townTrainWhy(w, c, id, k, n); if (y) return y; const s = w.sites[id], per = townUnitSecs(c, s, k); pay(c.res, unitCost(c, k).map(v => v * n)); s.town.train = { k, n, left: n, per, next: w.t + per }; return null; }
// 3 级小城是分城：什么类型都能练兵、出兵；军营一开始就能
const isBase = t => t.k === 'camp' || t.lv >= 3;
// 自己的资源点、关隘、王座有驻军，都能当出发点（营地不行）
const canSendFrom = (w, c, id) => { const s = w.sites[id]; return !!s && s.owner === c.id && s.type !== 'camp'; };
const pool = (w, c, from) => from == null ? c.u : (canSendFrom(w, c, from) && w.sites[from].gar) || {};
function stepTowns(w, dt) {
  const T = w.t; for (const c of w.cities) c.capX = 0;
  for (const s of w.sites) { const q = s.town; if (!q || s.owner < 0) continue; const c = w.cities[s.owner];
    if (q.job && q.job.end <= T) { const rk = q.job.k; q.lv = q.job.to; q.job = null; if (rk) { const o = q.k; q.k = rk; if (o === 'camp') q.train = null; if (!c.ai) note(w, TOWN[o].n + '小城改建成' + TOWN[rk].n + '了'); } else if (!c.ai) { note(w, (q.lv === 1 ? '新的' : '') + TOWN[q.k].n + '小城' + (q.lv === 1 ? '建好了' : '升到 ' + q.lv + ' 级')); reveal(w); } }
    if (q.lv < 1) continue; if (q.k === 'farm') c.capX += farmCap(q.lv);
    if (q.train) { const r = q.train; s.gar = s.gar || {}; while (r.left && r.next <= T) { r.left--; s.gar[r.k] = (s.gar[r.k] || 0) + 1; r.next += r.per; } if (!r.left) q.train = null; } }
  // 小城附近没人占的 1、2 级点，慢慢归顺
  for (const s of w.sites) { if (!townOn(s)) continue; const c = w.cities[s.owner], q = s.town; if (nodes(w, c.id) >= siteCap(c)) { q.ab = null; continue; }
    const near = o => o.type === 'node' && o.lv <= 2 && o.owner < 0 && !o.town && dist(o, s) <= FOLD_R; let o = q.ab && w.sites[q.ab.i]; if (!o || !near(o)) { o = w.sites.filter(near).sort((a, b) => dist(a, s) - dist(b, s))[0]; q.ab = o ? { i: o.id, t: 0 } : null; if (!o) continue; }
    q.ab.t += dt; if (q.ab.t >= FOLD_T) { o.owner = c.id; o.gar = null; o.g = {}; o.heal = 0; o.since = T; q.ab = null; if (!c.ai) { note(w, label(w, { k: 'site', i: o.id }) + '归顺了你的小城'); reveal(w); } } }
}
const out = (w, id) => w.marches.filter(m => m.o === id && m.mode !== 'look' && m.mode !== 'aid'); // 探路、盟友援兵不占部队名额
function rates(w, c) {
  const p = {}; const ez = c.ai && w.ez ? w.ez : 1; RES.forEach(k => p[k] = Math.round(prodAt(c.lv[k]) * (1 + FREE_ADD * freeN(w, c, k)) * earlyP(c) * ez * (k === 'g' && has(c, 'grain') ? 1.3 : 1) * (k === 'g' && evAt(w, 'drought', c) ? .5 : 1))); const own = owned(w, c.id), fm = own.filter(s => s.town && s.town.k === 'farm' && s.town.lv > 0); own.forEach(s => { if (s.type === 'node') p[s.res] += evAt(w, 'beast', s) && sum(s.gar || {}) < beastNeed(s) ? 0 : Math.round(BONUS[s.lv] * earlyP(c) * regMul(w, s) * (s.res === 'g' && evAt(w, 'drought', s) ? .5 : 1) * (1 + fm.reduce((a, q) => dist(q, s) <= FARM_R ? Math.max(a, farmMul(q.town.lv)) : a, 0) + (has(c, 'e_root') && forestOn(w, s) ? .25 : 0))); else if (s.type === 'pass') RES.forEach(k => p[k] += 350); else RES.forEach(k => p[k] += 900); });
  const use = foodUse(w, c), fu = (RACE[c.race].fuel || 0) * (has(c, 'm_iron') ? .6 : 1); p.eat = fu ? 0 : Math.round(use); p.net = p.g - p.eat; if (fu) { p.burn = Math.min(p.i, Math.round(use * fu * (1 - .033 * c.lv.spec))); p.i -= p.burn; } return p;
}
const eatOf = (c, u) => UK.reduce((a, k) => a + (u[k] || 0) * UNIT[k].eat, 0) * RACE[c.race].eat * (has(c, 'b_diet') ? .7 : 1) + (u.m || 0) * 3.6;
function allUnits(w, c) { const u = Object.assign({}, c.u); w.marches.forEach(m => { if (m.o === c.id) add(u, m.u); }); owned(w, c.id).forEach(s => { if (s.gar) add(u, s.gar); }); return u; }
const foodUse = (w, c) => { const u = Object.assign({}, c.u); owned(w, c.id).forEach(s => { if (s.gar) add(u, s.gar); }); return eatOf(c, u); }; // 行军路上自带干粮不吃粮；在家和驻守的兵照吃
const unitCost = (c, k) => k === 'm' ? RES.map((_, j) => Math.round(1.2 * mercs(c.merc).reduce((a, m) => a + UNIT[m.k].c[j], 0) / mercs(c.merc).length)) : UNIT[k].c.map(v => Math.round(v * RACE[c.race].cost));
const unitSecs = (c, k) => 1 / early(c) * (k === 'm' ? 26 : UNIT[k].t * RACE[c.race].time) / (1 + .15 * c.lv.bar) / (has(c, 'quick') ? 1.25 : 1);
// 虫族：卵
const eggRate = c => c.race === 'bug' && c.lv.spec ? early(c) * (30 + 5.5 * c.lv.spec) * (has(c, 'b_twin') ? 1.5 : 1) : 0, eggCap = c => 100 + 27 * c.lv.spec;

// —— 指令 ——（成功回 null，失败回原因）
function upWhy(w, c, k) {
  const to = c.lv[k] + 1; if (to > (isF(k) ? F_MAX : B[k].max)) return '已到最高级';
  if (jobOf(c, k)) return '正在升级'; if (isF(k) ? c.jobF : c.jobB) { if (c.ai || c.lv.hall < JOB3_AT) return isF(k) ? '田地正在升级' + (c.ai ? '' : '（' + RACE[c.race].b.hall + ' ' + JOB3_AT + ' 级多一条施工队）') : '工匠正在忙' + (c.ai ? '' : '（' + RACE[c.race].b.hall + ' ' + JOB3_AT + ' 级多一条施工队）'); if (c.jobX) return '三条施工队都在忙'; }
  if (NB.includes(k) && !c.lv[k] && nbUsed(c).length >= nbCap(c)) return nbCap(c) < NB_AT.length ? RACE[c.race].b.hall + '到 ' + NB_AT[nbCap(c)] + ' 级才有空地' : '没有空地了，要先拆一座';
  if (to > lvMax(c, k)) return '先升级' + RACE[c.race].b.hall;
  if (k === 'hall' && HALL_REQ[to]) for (const q in HALL_REQ[to]) if (c.lv[q] < HALL_REQ[to][q]) return '还需要' + (isF(q) ? fName(c.race, q) : RACE[c.race].b[q]) + ' ' + HALL_REQ[to][q] + ' 级';
  const m = cost(k, to, c); if (m.some(v => v > cap(c))) return '先升级' + RACE[c.race].b.store; if (!can(c.res, m)) return '资源不够'; return null;
}
function upgrade(w, c, k) { const y = upWhy(w, c, k); if (y) return y; const to = c.lv[k] + 1; pay(c.res, cost(k, to, c)); const t = secs(c, k, to); c[!c[isF(k) ? 'jobF' : 'jobB'] ? isF(k) ? 'jobF' : 'jobB' : 'jobX'] = { k, to, end: w.t + t, total: t }; if (NB.includes(k) && !c.nb.includes(k)) { let i = 0; while (c.nb[i]) i++; c.nb[i] = k; } return null; }
function razeWhy(c, k) { return !NB.includes(k) || !c.lv[k] ? '没有这座建筑' : jobOf(c, k) ? '正在施工' : k === 'cou' && (c.mis || []).length ? '武将还没回来' : null; }
function raze(w, c, k) { const y = razeWhy(c, k); if (y) return y; c.lv[k] = 0; c.nb[c.nb.indexOf(k)] = null; if (k === 'tac') c.tk = null; if (k === 'hos') { c.wnd = {}; c.heal = null; } return null; }
// 自由地：等级跟着那种资源的田，每块多三分之一；改种停产半小时
const FREE_ADD = 1 / 3, FREE_WAIT = 1800, freeN = (w, c, k) => (c.free || []).filter(f => f && f.k === k && f.t <= w.t).length;
function plant(w, c, i, k) { if (!isF(k) || i < 0 || i >= freeCap(c)) return '这块地还没开'; const f = c.free[i]; if (f && f.k === k) return '已经种这个了'; c.free[i] = { k, t: f ? w.t + FREE_WAIT : w.t }; return null; }
// 议事厅：武将任务
const MIS = { loot: { n: '搜刮', t: 3600, d: '带回一小时左右的资源' }, scout: { n: '探路', t: 5400, d: '打开一片没探明的地图' }, visit: { n: '拜访', t: 7200, d: '去一家做客，好感 +8' }, drill: { n: '练武', t: 10800, d: '练出经验' } };
const misCap = c => !lvOf(c, 'cou') ? 0 : c.lv.cou >= 10 ? 3 : c.lv.cou >= 5 ? 2 : 1, misMul = c => 1 + .05 * lvOf(c, 'cou'), misSecs = (c, k) => Math.round(MIS[k].t / (1 + .03 * lvOf(c, 'cou'))), misXp = c => 60 + 12 * lvOf(c, 'cou');
const misGain = (w, c) => Math.round(avgRate(w, c) * .7 * misMul(c) / 10) * 10;
function misWhy(w, c, g, k, to) { const q = c.gens[g]; if (!lvOf(c, 'cou')) return '先建' + RACE[c.race].b.cou; if ((c.mis || []).length >= misCap(c)) return '同时只能派 ' + misCap(c) + ' 名'; if (!q || q.busy || q.hurt > w.t) return '这名武将现在不能去'; if (k === 'visit' && (to == null || !w.cities[to] || !met(w, w.cities[to]))) return '先选一家'; return null; }
function misGo(w, c, g, k, to) { const y = misWhy(w, c, g, k, to); if (y) return y; const t = misSecs(c, k); c.gens[g].busy = 1; (c.mis = c.mis || []).push({ g, k, to: to == null ? null : to, end: w.t + t, total: t }); return null; }
function misEnd(w, c, m) { const g = c.gens[m.g], n = GEN[c.race][g.i].n; g.busy = 0; let msg = ''; if (m.k === 'loot') { const v = misGain(w, c); RES.forEach(r => c.res[r] = Math.max(c.res[r], Math.min(cap(c), c.res[r] + v))); msg = n + '搜刮回来，每种资源 +' + v.toLocaleString('en-US'); } if (m.k === 'drill') { g.xp += misXp(c); msg = n + '练武回来，现在 ' + genLv(g) + ' 级'; }
  if (m.k === 'visit') { const o = w.cities[m.to]; fav(o, 8); msg = n + '拜访了' + o.name + '，好感 +8'; } if (m.k === 'scout') { let b = null; for (let i = 0; i < 400; i++) { const x = Math.floor(R_(w) * N), y = Math.floor(R_(w) * N); if (w.seen[x + y * N] || inner(x, y)) continue; const d = dist(c, { x, y }); if (!b || d < b.d) b = { x, y, d }; } if (b) open(w, b, 8); msg = n + (b ? '探明了一片新地方' : '走了一圈，没有新发现'); } if (!c.ai) rep(w, { k: 'info', name: RACE[c.race].b.cou, msg, at: null }); }
// 医馆：伤兵
const bedCap = c => lvOf(c, 'hos') ? 20 + 20 * c.lv.hos : 0, bedN = c => sum(c.wnd || {}), healCost = (c, k) => UNIT[k].c.map(v => Math.round(v * RACE[c.race].cost * .5)), healSecs = (c, k) => unitSecs(c, k) * .4;
function wound(c, lost) { if (!lvOf(c, 'hos')) return; let room = bedCap(c) - bedN(c); for (const k of ['x', 'h', 'b', 's']) { const n = Math.min(room, Math.round((lost[k] || 0) * .3)); if (n > 0) { c.wnd[k] = (c.wnd[k] || 0) + n; room -= n; } } }
function healWhy(w, c, k) { if (c.heal) return '正在救治'; if (!((c.wnd || {})[k] > 0)) return '没有伤兵'; if (RES.some((r, j) => c.res[r] < healCost(c, k)[j])) return '资源不够'; return null; }
// 全部救：每种伤兵排好队，一次付清，按顺序救；资源不够时能救多少算多少
const healAllN = c => { const r = Object.assign({}, c.res), o = []; for (const k of UK) { const n0 = (c.wnd || {})[k] || 0; if (!n0) continue; const m = healCost(c, k), n = Math.min(n0, ...RES.map((x, j) => m[j] ? Math.floor(r[x] / m[j]) : 1e9)); if (n > 0) { RES.forEach((x, j) => r[x] -= m[j] * n); o.push({ k, n }); } } return o; };
function healAllWhy(w, c) { if (c.heal) return '正在救治'; if (!UK.some(k => (c.wnd || {})[k] > 0)) return '没有伤兵'; if (!healAllN(c).length) return '资源不够'; return null; }
function healAll(w, c) { const y = healAllWhy(w, c); if (y) return y; const L = healAllN(c).map(o => ({ k: o.k, n: o.n, per: healSecs(c, o.k) })); L.forEach(o => { const m = healCost(c, o.k); RES.forEach((x, j) => c.res[x] -= m[j] * o.n); c.wnd[o.k] -= o.n; }); const a = L.shift(); c.heal = { k: a.k, n: a.n, left: a.n, per: a.per, next: w.t + a.per, q: L }; return null; }
function heal(w, c, k) { const y = healWhy(w, c, k); if (y) return y; const m = healCost(c, k), n = Math.min(c.wnd[k], ...RES.map((r, j) => m[j] ? Math.floor(c.res[r] / m[j]) : 1e9)), per = healSecs(c, k); RES.forEach((r, j) => c.res[r] -= m[j] * n); c.wnd[k] -= n; c.heal = { k, n, left: n, per, next: w.t + per }; return null; }
// 战术营：c.tk = { a 出征, d 守城, t 几时可以再换 }
const TAC = { a: { fierce: { n: '猛攻', lv: 1, d: '我方战力 +10%｜代价：我方多死 15% 的兵', pow: 1.1, loss: 1.15 }, steady: { n: '稳打', lv: 1, d: '我方少死 20% 的兵｜代价：我方战力 −5%', pow: .95, loss: .8 }, swift: { n: '急行', lv: 4, d: '我方行军快 25%｜代价：我方战力 −4%', pow: .96, spd: 1.25 } }, d: { hold: { n: '死守', lv: 1, d: '守主城和自己的点时，我方战力 +10%', pow: 1.1 }, ambush: { n: '埋伏', lv: 1, d: '来打你的敌人多死 25% 的兵｜代价：我方守城战力 −3%', pow: .97, hurt: 1.25 }, decoy: { n: '诱敌', lv: 4, d: '主城被攻破时，被抢的资源少一半｜代价：我方守城战力 −5%', pow: .95, loot: .5 } } };
const tacOf = (c, s) => lvOf(c, 'tac') && c.tk && c.tk[s] ? TAC[s][c.tk[s]] : {};
function tacWhy(w, c, s, k) { if (!lvOf(c, 'tac')) return '先建' + RACE[c.race].b.tac; if (c.lv.tac < TAC[s][k].lv) return RACE[c.race].b.tac + '要 ' + TAC[s][k].lv + ' 级'; if (c.tk && c.tk[s] === k) return '正在用'; if (c.tk && c.tk[s + 't'] > w.t) return Math.ceil((c.tk[s + 't'] - w.t) / 60) + ' 分钟后才能换'; return null; }
function tacSet(w, c, s, k) { const y = tacWhy(w, c, s, k); if (y) return y; c.tk = c.tk || {}; const had = c.tk[s]; c.tk[s] = k; if (had) c.tk[s + 't'] = w.t + Math.round(3600 * (1 - .04 * c.lv.tac)); return null; }
// 密窖、哨塔、祭坛
const vaultOf = c => lvOf(c, 'vau') ? .15 + .03 * c.lv.vau : 0, towDef = c => 1 + .01 * lvOf(c, 'tow');
const ALT = { war: { n: '战鼓', d: '全军战力 +15%，半小时', t: 1800 }, crop: { n: '丰收', d: '马上得到一个半小时的产量', t: 0 }, wind: { n: '顺风', d: '行军快 40%，一小时', t: 3600 } };
const altWait = c => Math.round((8 - .25 * lvOf(c, 'alt')) * 3600), altCost = (w, c) => Math.max(100, Math.round(avgRate(w, c) * .4 / 10) * 10), buffOn = (w, c, k) => !!c.buf && c.buf.k === k && c.buf.end > w.t;
function altWhy(w, c) { if (!lvOf(c, 'alt')) return '先建' + RACE[c.race].b.alt; if (c.altT > w.t) return '还要等'; return RES.some(r => c.res[r] < altCost(w, c)) ? '资源不够' : null; }
function altCast(w, c, k) { const y = altWhy(w, c); if (y) return y; const m = altCost(w, c), v = avgRate(w, c) * 1.5; RES.forEach(r => c.res[r] -= m); c.altT = w.t + altWait(c); if (k === 'crop') RES.forEach(r => c.res[r] = Math.max(c.res[r], Math.min(cap(c), c.res[r] + v))); else c.buf = { k, end: w.t + ALT[k].t }; return null; }
function stepNb(w) { for (const c of w.cities) { if (!c.nb || c.lv.alt == null) fixNb(c); if (c.mis && c.mis.length) for (const m of c.mis.slice()) if (m.end <= w.t) { c.mis.splice(c.mis.indexOf(m), 1); misEnd(w, c, m); } if (c.heal) { const q = c.heal; for (;;) { while (q.left && q.next <= w.t) { q.left--; c.u[q.k] = (c.u[q.k] || 0) + 1; q.next += q.per; } if (q.left) break; const n = q.q && q.q.shift(); if (!n) { c.heal = null; break; } Object.assign(q, { k: n.k, n: n.n, left: n.n, per: n.per, next: q.next - q.per + n.per }); } } c.fast = (buffOn(w, c, 'wind') ? 1.4 : 1) * (tacOf(c, 'a').spd || 1); c.drum = buffOn(w, c, 'war') ? 1 : 0; } }
// 电脑：按种族喜好先后盖；自由地补最缺的
const NB_LIKE = { human: ['cou', 'hos', 'tac', 'alt'], bug: ['hos', 'cou', 'tac', 'vau'], demon: ['tac', 'alt', 'cou', 'hos'], elf: ['tow', 'hos', 'alt', 'cou'], yao: ['cou', 'tac', 'alt', 'tow'], mech: ['hos', 'vau', 'tac', 'cou'] };
for (const r in NB_LIKE) for (const k of NB) if (!NB_LIKE[r].includes(k)) NB_LIKE[r].push(k);
function thinkNb(w, c, r, rnd) { if (!c.nb) fixNb(c); for (let i = 0; i < freeCap(c); i++) if (!c.free[i]) { const k = i === 0 ? { bug: 'g', mech: 'i' }[c.race] || 'g' : RES.slice().sort((a, b) => (a === 'g' ? r.net : r[a]) - (b === 'g' ? r.net : r[b]))[0]; plant(w, c, i, k); break; }
  if (lvOf(c, 'tac')) { const a = rnd() < .5 ? 'fierce' : 'steady'; if (!c.tk || !c.tk.a) tacSet(w, c, 'a', a); if (!c.tk || !c.tk.d) tacSet(w, c, 'd', rnd() < .6 ? 'hold' : 'ambush'); }
  if (lvOf(c, 'cou') && c.gens.filter(g => !g.busy && g.hurt <= w.t).length >= 3 && (c.mis || []).length < misCap(c)) { const g = c.gens.map((q, i) => i).filter(i => !c.gens[i].busy && c.gens[i].hurt <= w.t).pop(); misGo(w, c, g, rnd() < .6 ? 'loot' : 'drill'); }
  if (lvOf(c, 'hos') && !c.heal) { const k = UK.slice().sort((a, b) => ((c.wnd || {})[b] || 0) - ((c.wnd || {})[a] || 0))[0]; if ((c.wnd || {})[k] >= 5) heal(w, c, k); }
  if (lvOf(c, 'alt') && !altWhy(w, c)) altCast(w, c, coOn(w) >= 0 || w.sites[4].owner === c.id ? 'war' : 'crop'); }
function trWhy(w, c, k) { const t = trOf(c, k), to = t.lv + 1; if (t.lv >= TR_MAX) return '已到最高级'; if (c.jobU) return c.jobU.k === k ? '正在强化' : '正在强化别的兵'; if (!c.lv.bar) return '先建' + RACE[c.race].b.bar; if (k === 'x' && c.lv.hall < 5) return '还不能练攻城兵'; if (to > c.lv.bar) return RACE[c.race].b.bar + '要 ' + to + ' 级'; const m = trCost(c, to); if (m.some(v => v > cap(c))) return '先升级' + RACE[c.race].b.store; return can(c.res, m) ? null : '资源不够'; }
function trUp(w, c, k) { const y = trWhy(w, c, k); if (y) return y; const to = trOf(c, k).lv + 1, t = trSecs(c, to); pay(c.res, trCost(c, to)); c.jobU = { k, to, end: w.t + t, total: t }; return null; }
function evolve(w, c, k, e) { const t = trOf(c, k); if (t.ev) return '已经进化过了'; if (t.lv < 5) return '强化到 5 级才能进化'; if (e !== 'p' && e !== 't') return '请选一种'; c.tr[k].ev = e; return null; }
function trainWhy(w, c, k, n) {
  if (!c.lv.bar) return '先建' + RACE[c.race].b.bar; if (c.train && !(has(c, 'm_two') && !c.train2 && c.train.k !== k)) return '正在练兵'; if (!(n >= 1)) return '请选择人数';
  if (k === 'x' && c.lv.hall < 5) return '城市到「城镇」才能练攻城兵';
  if (k === 'm') { if (c.race !== 'human' || !c.lv.spec) return '先建佣兵营'; if ((allUnits(w, c).m || 0) + n > mercCap(c)) return '佣兵最多 ' + mercCap(c) + ' 名'; }
  if (!can(c.res, unitCost(c, k).map(v => v * n))) return '资源不够'; return null;
}
function train(w, c, k, n) { const y = trainWhy(w, c, k, n); if (y) return y; pay(c.res, unitCost(c, k).map(v => v * n)); const per = unitSecs(c, k); c[c.train ? 'train2' : 'train'] = { k, n, left: n, per, next: w.t + per }; return null; }
function hatch(w, c, k, n) { n = Math.min(n, Math.floor(c.eggs)); if (n < 1) return '还没有虫卵'; if (k === 'x' && c.lv.hall < 5) return '还不能孵攻城兵'; const m = unitCost(c, k); n = Math.min(n, ...m.map((v, j) => Math.floor(c.res[RES[j]] / v))); if (n < 1) return '资源不够'; pay(c.res, m.map(v => v * n)); c.eggs -= n; c.u[k] += n; return null; }
const tradeRate = c => has(c, 'h_trade') ? 1 : Math.min(.95, .45 + .027 * c.lv.mkt + RACE[c.race].trade);
function trade(w, c, a, b, n) { if (!c.lv.mkt) return '先建' + RACE[c.race].b.mkt; if (a === b) return '请选不同的资源'; n = Math.min(n, Math.floor(c.res[a])); if (n < 1) return '资源不够'; c.res[a] -= n; c.res[b] = Math.max(c.res[b], Math.min(cap(c), c.res[b] + Math.floor(n * tradeRate(c)))); return null; }
// 探路：to = {k:'pt',x,y}，路两边 2 格、终点 4 格打开；主城 7 级起可同时派两队
const lookers = w => w.marches.filter(m => m.o === 0 && m.mode === 'look'), lookMax = c => c.lv.hall >= 7 ? 2 : 1;
function lookWhy(w, to) { if (to.x < 0 || to.y < 0 || to.x >= N || to.y >= N) return '这里是大陆的尽头'; if (lookers(w).length >= lookMax(w.cities[0])) return '侦察兵还没回来'; if (needPass(w, 0, to)) return '要先占领一座关隘，才能进入内圈'; return null; }
const lookSecs = (w, to) => marchSecs(w.cities[0], {}, w.cities[0], to, null, true);
function look(w, to) { const y = lookWhy(w, to); if (y) return y; const c = w.cities[0]; w.marches.push({ id: w.mid++, o: 0, race: c.race, merc: c.merc, to, u: {}, mode: 'look', gen: null, sac: 0, from: null, x0: c.x, y0: c.y, x1: to.x, y1: to.y, t0: w.t, t1: w.t + lookSecs(w, to), had: known(w) }); return null; }
const known = w => w.sites.filter(s => w.seen[s.x + s.y * N]).map(s => s.id);
function found(w, m) { const o = new Set(m.had || []), n = w.sites.filter(s => w.seen[s.x + s.y * N] && !o.has(s.id)), a = n.filter(s => s.type === 'node').length, b = n.filter(s => s.type === 'camp').length, t = []; if (a) t.push(a + ' 个资源点'); if (b) t.push(b + ' 个强盗营地'); return t.length ? '发现 ' + t.join('、') : '没有发现资源'; }
const target = (w, to) => to.k === 'pt' ? to : to.k === 'city' ? w.cities[to.i] : w.sites[to.i];
function marchSecs(c, u, from, to, gen, scout) { let s = scout ? 200 : 1e9; if (!scout) for (const k of [...UK, 'm']) if (u[k]) s = Math.min(s, ...(k === 'm' ? mercs(c.merc).map(m => m.spd) : [UNIT[k].spd])); s *= (c.slow || 1) * (c.fast || 1) * (has(c, 'march') ? 1.1 : 1) * (scout && has(c, 'eye') ? 2 : 1) * (1 + genV(c, gen, 'spd')) * (RACE[c.race].spd || 1); return Math.max(20, dist(from, to) / s * 3600); }
const needPass = (w, id, t) => !has(w.cities[id], 'b_tun') && inner(t.x, t.y) && !w.sites.some(s => s.type === 'pass' && s.owner === id);
// —— 随机事件 ——  w.wev = { id, k, x, y, r, c, t0 开始, t1 结束 }；同时只有一个；坏事提前半小时预告；电脑同样会遇到
const EV_LEN = { drought: 7200, storm: 5400, quake: 3600, meteor: 7200, beast: 5400, riot: 3600 };
const evNow = (w, k) => { const e = w.wev; return e && e.k === k && w.t >= e.t0 && w.t < e.t1 ? e : null; }, evAt = (w, k, p) => { const e = evNow(w, k); return !!e && dist(e, p) <= e.r; };
const beastNeed = s => Math.ceil(GUARD.node[s.lv] * .4);
function evStart(w, k, at) { const id = (w.wevN || 0) + 1, T = w.t, wait = k === 'meteor' || k === 'riot' ? 0 : 1800, e = { id, k, t0: T + wait, t1: T + wait + EV_LEN[k] };
  if (k === 'drought' || k === 'quake' || k === 'beast') { const near = w.cities[0].ai ? null : R_(w) < .4 ? w.cities[[0, 1, w.cities.length - 1][Math.floor(R_(w) * 3)]] : null, c = at || near || w.cities[Math.floor(R_(w) * w.cities.length)]; Object.assign(e, { x: c.x + (C0 - c.x) * .2, y: c.y + (C0 - c.y) * .2, r: k === 'beast' ? 11 : 12 }); }
  if (k === 'meteor') { const L = w.sites.filter(s => s.type === 'camp' && !s.boss && s.lv >= 2 && s.lv <= (T > 12 * 3600 ? 4 : 3) && !inner(s.x, s.y)); if (!L.length) return null; const s = at || L[Math.floor(R_(w) * L.length)]; s.back = 0; s.met = e.t1; s.g = mix(() => R_(w), GUARD.camp[s.lv]); Object.assign(e, { x: s.x, y: s.y, s: s.id }); if (!w.cities[0].ai) open(w, s, 3); }
  if (k === 'riot') { const c = at || w.cities.slice().sort((a, b) => might(w, b) - might(w, a))[Math.floor(R_(w) * 3)]; Object.assign(e, { x: c.x, y: c.y, c: c.id }); }
  w.wevN = id; w.wev = e; return e; }
// 兽潮开始：玩家每个有守军的资源点打一场；守军够就赢，只损一点；不够就输，损三成，那个点停产。没守军的点直接停产
function beastFight(w, e) { let idle = 0; for (const s of owned(w, 0)) { if (s.type !== 'node' || dist(e, s) > e.r) continue; const n = sum(s.gar || {}), need = beastNeed(s), c = w.cities[0]; if (!n) { idle++; continue; } const win = n >= need, ud = Object.assign({}, s.gar), ld = cut(ud, win ? .1 * need / n : .3), m = Math.max(6, need), ua = { s: Math.ceil(m * .5), h: Math.ceil(m * .25), b: Math.floor(m * .2), x: m > 20 ? Math.ceil(m * .05) : 0 }; add(s.gar, ld, -1);
    rep(w, { k: 'battle', mine: false, win, name: '兽潮 进攻 ' + label(w, { k: 'site', i: s.id }), to: { k: 'site', i: s.id }, A: m * 12, D: Math.round(n * 12), ra: 'beast', rd: c.race, ua, ud, la: win ? Object.assign({}, ua) : cut(ua, .3), ld, merc: 0, back: 0 }); } if (idle) rep(w, { k: 'info', name: '兽潮', msg: '兽潮来了，' + idle + ' 个没有守军的资源点停产' }); }
function stepEv(w) { const e = w.wev, st = !!evNow(w, 'storm'); for (const c of w.cities) { c.slow = st ? .7 : 1; c.riot = !!e && e.k === 'riot' && e.c === c.id && w.t < e.t1 ? 1 : 0; }
  if (e && e.k === 'beast' && !e.go && w.t >= e.t0) { e.go = 1; if (!w.cities[0].ai) beastFight(w, e); }
  if (e && w.t >= e.t1 && !e.end) { e.end = 1; if (e.k === 'beast') for (const c of w.cities) { let n = 0; for (const s of owned(w, c.id)) if (s.type === 'node' && dist(e, s) <= e.r && sum(s.gar || {}) >= beastNeed(s)) n += Math.round(LOOT[s.lv] * .5); if (n) { RES.forEach(r => c.res[r] = Math.max(c.res[r], Math.min(cap(c), c.res[r] + n))); if (c.id === 0) e.rw = n; } } }
  if (w.nextEv == null) w.nextEv = Math.max(w.t + 1800, 2 * 3600); if (w.t < w.nextEv || e && w.t < e.t1) return; const K = ['drought', 'storm', 'quake', 'meteor', 'meteor', 'beast', 'riot'].filter(k => !e || k !== e.k); evStart(w, K[Math.floor(R_(w) * K.length)]); w.nextEv = w.t + 2 * 3600 + R_(w) * 3600; }
// —— 外交：记仇、停战、联手 ——
// 记仇 c.grudge[谁]：被打一次 +1，主城被打 +2；约两小时消一半。停战 w.tru['小号-大号'] = 到几时。古王座不受停战限制。
const TRUCE_T = 7200, TRUCE_CD = 3600, CO_AT = .6, tk2 = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
const coOn = w => { const th = w.sites[4]; return !w.over && th.owner >= 0 && (w.hold[th.owner] || 0) >= HOLD * 3600 * CO_AT ? th.owner : -1; };
const inCo = (w, id) => w.cities[id].ai || !w.cities.some((c, i) => i === id && !c.ai) || (w.co && w.co.o === coOn(w) && w.co.pl === 1);
// 好感、结盟、背叛（只有玩家和电脑之间）：好感 c.fav 0–100，开局 10；w.ally = { c 盟友, since, aid 下次可请援兵, sh 几时动手, calm 稳住到几时, chk }
const FAV_AT = 60, AID_CD = 4 * 3600, SHAKE_T = 3600, favOf = c => c.fav == null ? 10 : c.fav, fav = (c, n) => { c.fav = Math.max(0, Math.min(100, favOf(c) + n)); };
const allied = (w, a, b) => !!w.ally && Math.min(a, b) === 0 && Math.max(a, b) === w.ally.c;
const shaky = (w, c) => !!w.ally && w.ally.c === c.id && w.ally.sh > 0;
// 普通送礼：同一家每送一次贵 25%（最多 5 倍），每 4 小时降一档；好感越高加得越少
const giftN = (w, o) => Math.max(0, (o.gn || 0) - Math.floor((w.t - (o.gnT || 0)) / 14400)), giftFav = o => (favOf(o) < 30 ? 10 : favOf(o) < FAV_AT ? 6 : 4) + (o.riot ? 10 : 0);
const avgRate = (w, c) => { const r = rates(w, c); return (r.g + r.w + r.c + r.i) / 4; };
const giftCost = (w, c, o) => Math.max(100, Math.round(avgRate(w, c) * .5 * Math.min(5, Math.pow(1.25, giftN(w, o))) / 10) * 10);
const give = (c, o, k, n) => { c.res[k] -= n; o.res[k] = Math.min(Math.max(o.res[k], cap(o)), o.res[k] + n); };
const calm = (w, o) => { if (shaky(w, o)) { w.ally.sh = 0; w.ally.calm = w.t + 3 * 3600; say(w, o, 'stay', 1); return 1; } return 0; };
function giftWhy(w, c, o) { if (favOf(o) >= 100 && !shaky(w, o)) return '好感已满'; if (!shaky(w, o) && o.gft > w.t) return Math.ceil((o.gft - w.t) / 60) + ' 分钟后才能再送'; const m = giftCost(w, c, o); return RES.some(k => c.res[k] < m) ? '资源不够' : null; }
function gift(w, c, o) { const y = giftWhy(w, c, o); if (y) return y; const m = giftCost(w, c, o); RES.forEach(k => give(c, o, k, m)); fav(o, giftFav(o)); o.gn = giftN(w, o) + 1; o.gnT = w.t; o.gft = w.t + 3600; o.grudge[c.id] = Math.max(0, (o.grudge[c.id] || 0) - 1); calm(w, o); return null; }
// 要求 o.wish：res 送一种资源、men 送兵、foe 打他的仇家、camp 清营地；完成好感 +18，一小时后换新的；每完成一次数量多 15%
const WISH_W = { human: { res: 3, men: 2, foe: 2, camp: 3, r: ['g', 'i'] }, bug: { res: 5, men: 1, foe: 2, camp: 2, r: ['g', 'g', 'w'] }, demon: { res: 1, men: 5, foe: 3, camp: 1, r: ['i', 'c'] }, elf: { res: 3, men: 1, foe: 2, camp: 4, r: ['w', 'g'] }, yao: { res: 2, men: 1, foe: 5, camp: 2, r: ['c', 'g'] }, mech: { res: 5, men: 1, foe: 2, camp: 2, r: ['i', 'i', 'c'] } }, WISH_FAV = 25;
function wishNew(w, o) { const c = w.cities[0], q = WISH_W[o.race] || WISH_W.human, up = 1 + .15 * (o.wn || 0), foes = w.cities.filter(x => x !== o && x.id !== 0 && met(w, x) && !peace(w, 0, x.id)).sort((a, b) => (o.grudge[b.id] || 0) - (o.grudge[a.id] || 0));
  const L = ['res', 'men', 'foe', 'camp'].filter(k => k !== (o.wish && o.wish.k) && (k !== 'foe' || c.lv.hall >= 4 && foes.length) && (k !== 'men' || c.lv.bar)); let x = R_(w) * L.reduce((a, k) => a + q[k], 0), k = L[0]; for (const l of L) { x -= q[l]; if (x <= 0) { k = l; break; } }
  const W = { k, t: w.t }; if (k === 'res') { W.r = q.r[Math.floor(R_(w) * q.r.length)]; W.n = Math.max(200, Math.round(Math.min(cap(c) * .7, avgRate(w, c) * 1.6 * up) / 50) * 50); } if (k === 'men') { W.u = ['s', 'h', 'b'][Math.floor(R_(w) * 3)]; W.n = Math.max(5, Math.round(sum(allUnits(w, c)) * Math.min(.3, .1 * up))); } if (k === 'foe') W.o = foes[0].id; if (k === 'camp') { W.lv = Math.max(1, Math.min(4, Math.floor(c.lv.hall / 3))); } o.wish = W; return W; }
// 遇到过才算认识：看见过他的城、交过手，或开局一小时后离得最近的两家
const met = (w, c) => !!c.met || !!w.seen[c.x + c.y * N];
const ASK_T = 3600, DO_T = 3 * 3600, WISH_NO = 5, WISH_BAD = 15;
const wishOf = (w, o) => o.wish && !o.wish.ok ? o.wish : null;
function wishDone(w, o) { o.wish.ok = w.t; o.wn = (o.wn || 0) + 1; fav(o, WISH_FAV); o.grudge[0] = Math.max(0, (o.grudge[0] || 0) - 2); if (!calm(w, o)) say(w, o, 'wish', 1); }
function wishEnd(w, o, n, k) { if (n) fav(o, -n); o.wish = { ok: w.t, no: 1, k: o.wish.k }; if (k) say(w, o, k, 1); }
function wishAns(w, o, yes) { const q = wishOf(w, o); if (!q || q.acc) return '没有要回答的'; if (yes) { q.acc = 1; q.end = w.t + DO_T; } else wishEnd(w, o, WISH_NO, 'nope'); return null; }
function wishWhy(w, c, o) { const q = wishOf(w, o); if (!q) return '没有要求'; if (!q.acc) return '还没答应'; if (q.k === 'res') return c.res[q.r] < q.n ? '资源不够' : null; if (q.k === 'men') return (c.u[q.u] || 0) < q.n ? '主城的兵不够' : null; return '打完就算完成'; }
function wishGive(w, c, o) { const y = wishWhy(w, c, o); if (y) return y; const q = o.wish; if (q.k === 'res') give(c, o, q.r, q.n); else { c.u[q.u] -= q.n; o.u[q.u] = (o.u[q.u] || 0) + q.n; } wishDone(w, o); return null; }
function wishHit(w, foe, camp) { for (const o of w.cities) { const q = o.ai && wishOf(w, o); if (q && q.acc && (q.k === 'foe' && q.o === foe || q.k === 'camp' && camp >= q.lv)) wishDone(w, o); } }
function stepWish(w) { const me = w.cities[0]; if (me.ai) return; if (w.t > 3600 && !w.nb) { w.nb = 1; w.cities.filter(c => c.ai).sort((a, b) => dist(me, a) - dist(me, b)).slice(0, 2).forEach(c => c.met = 1); }
  let on = 0; for (const o of w.cities) { if (!o.ai || !wishOf(w, o)) continue; const q = o.wish; if (q.k === 'foe' && peace(w, 0, q.o)) { wishEnd(w, o, 0); continue; } if (q.acc ? w.t > q.end : w.t > q.t + ASK_T) { wishEnd(w, o, q.acc ? WISH_BAD : WISH_NO, q.acc ? 'fail' : 'nope'); continue; } on++; }
  if (w.nextWish == null) w.nextWish = Math.max(w.t + 600, 4500); if (on >= 2 || w.t < w.nextWish) return; const L = w.cities.filter(o => o.ai && met(w, o) && !wishOf(w, o) && !(o.wish && w.t - o.wish.ok < 3600)); w.nextWish = w.t + 2400 + R_(w) * 2400; if (!L.length) return; const o = L[Math.floor(R_(w) * L.length)]; wishNew(w, o); say(w, o, 'ask', 1); }
function allyWhy(w, c, o) { if (w.ally) return w.ally.c === o.id ? '已经是盟友' : '同时只能有一个盟友'; if (c.lv.hall < 5) return '你的主城要 5 级'; if (o.lv.hall < 5) return '他还没升到 5 级'; if (favOf(o) < FAV_AT) return '好感要 ' + FAV_AT; if ((o.grudge[c.id] || 0) >= 1) return '他还记着仇，先等他消气'; if (w.sites[4].owner === c.id || coOn(w) === o.id) return '有一方快赢了，现在不谈结盟'; return null; }
function ally(w, c, o) { const y = allyWhy(w, c, o); if (y) return y; w.ally = { c: o.id, since: w.t, aid: w.t, sh: 0, calm: w.t + 2 * 3600, chk: w.t }; w.marches.forEach(m => { if (!m.home && !m.dead && (m.o === 0 || m.o === o.id) && m.mode === 'atk' && allied(w, m.o, ownerOf(w, m.to))) goHome(w, m); }); note(w, '你和' + o.name + '结盟了'); say(w, o, 'ally', 1); return null; }
function aidWhy(w, o) { if (!allied(w, 0, o.id)) return '不是盟友'; if (w.ally.sh) return '他现在不肯帮忙'; if (w.ally.aid > w.t) return Math.ceil((w.ally.aid - w.t) / 60) + ' 分钟后才能再请'; return aidUnits(w, o) ? null : '他现在也缺兵'; }
function aidUnits(w, o) { const lim = Math.min(.2, (sum(allUnits(w, w.cities[0])) * .25 + 10) / Math.max(1, sum(o.u))), u = {}; for (const k of ['s', 'h', 'b']) { const n = Math.floor((o.u[k] || 0) * lim); if (n) u[k] = n; } return sum(u) >= 3 ? u : null; }
function aid(w, o) { const y = aidWhy(w, o); if (y) return y; const c = w.cities[0], u = aidUnits(w, o); add(o.u, u, -1); w.ally.aid = w.t + AID_CD; w.marches.push({ id: w.mid++, o: 0, race: o.race, merc: 0, to: { k: 'city', i: 0 }, u, mode: 'aid', home: 1, gen: null, sac: 0, from: null, x0: o.x, y0: o.y, x1: c.x, y1: c.y, t0: w.t, t1: w.t + marchSecs(o, u, o, c) }); say(w, o, 'aid', 1); return null; }
// 玩家翻脸：他记仇，其他各家好感都 −20
function unally(w) { if (!w.ally) return '没有盟友'; const o = w.cities[w.ally.c]; w.ally = null; o.fav = 0; o.grudge[0] = (o.grudge[0] || 0) + 4; w.cities.forEach(c => { if (c.ai && c !== o) fav(c, -20); }); note(w, '你和' + o.name + '翻脸了'); say(w, o, 'broke', 1); return null; }
const betrayWhy = w => { const o = w.cities[w.ally.c], me = w.cities[0]; return might(w, me) < might(w, o) * .5 ? 'weak' : w.sites[4].owner === 0 && (w.hold[0] || 0) >= HOLD * 1200 ? 'win' : favOf(o) < 40 ? 'cold' : null; };
function stepAlly(w) { const a = w.ally; if (!a || w.cities[0].ai) return; const o = w.cities[a.c]; if (a.sh && w.t >= a.sh) { if (betrayWhy(w)) { w.ally = null; o.fav = 10; o.grudge[0] = Math.max(5, (o.grudge[0] || 0) + 4); note(w, o.name + ' 背叛了你'); say(w, o, 'betray', 1); } else { a.sh = 0; a.calm = w.t + 2 * 3600; say(w, o, 'stay', 1); } return; }
  if (w.t - a.chk < 600) return; fav(o, -(w.t - a.chk) / 1800); a.chk = w.t; if (!a.sh && w.t > a.calm && betrayWhy(w) && R_(w) < .2) { a.sh = w.t + SHAKE_T; say(w, o, 'cold', 1); } }
const truceT = (w, a, b) => Math.max(0, ((w.tru || {})[tk2(a, b)] || 0) - w.t);
const peace = (w, a, b) => { if (a === b || a < 0 || b < 0) return false; if (truceT(w, a, b) > 0 || allied(w, a, b)) return true; const o = coOn(w); return o >= 0 && a !== o && b !== o && inCo(w, a) && inCo(w, b); };
const ownerOf = (w, to) => to.k === 'city' ? to.i : w.sites[to.i].owner, held = (w, a, to) => allied(w, a, ownerOf(w, to)) || !(to.k === 'site' && w.sites[to.i].type === 'throne') && peace(w, a, ownerOf(w, to));
const truceCost = (w, c, o) => { const r = rates(w, c), g = Math.min(10, o.grudge[c.id] || 0); return Math.max(100, Math.round((r.g + r.w + r.c + r.i) / 4 * (.5 + .1 * g) / 10) * 10); };
function truceWhy(w, c, o) { const th = w.sites[4], e = (w.tru || {})[tk2(c.id, o.id)] || 0; if (allied(w, c.id, o.id)) return '已经是盟友'; if (peace(w, c.id, o.id)) return '已经停战'; if (th.owner === c.id) return '你守着古王座，没人肯停战'; if (th.owner === o.id) return '他守着古王座，不肯停战'; if ((o.grudge[c.id] || 0) >= 8) return '他还在气头上，过一阵再来'; if (e && w.t - e < TRUCE_CD) return '刚停战过，' + Math.ceil((TRUCE_CD - w.t + e) / 60) + ' 分钟后再谈'; if (w.cities.filter(q => q !== c && truceT(w, c.id, q.id) > 0).length >= 2) return '最多同时跟两家停战'; const m = truceCost(w, c, o); if (RES.some(k => c.res[k] < m)) return '资源不够'; return null; }
function truce(w, c, o) { const y = truceWhy(w, c, o); if (y) return y; const m = truceCost(w, c, o); RES.forEach(k => { c.res[k] -= m; o.res[k] = Math.min(Math.max(o.res[k], cap(o)), o.res[k] + m); }); (w.tru = w.tru || {})[tk2(c.id, o.id)] = w.t + TRUCE_T; if (o.ai) o.tfav = w.t + TRUCE_T; o.grudge[c.id] = (o.grudge[c.id] || 0) * .5; say(w, o, 'truce', 1); return null; }
// 说话：同一家一小时最多一句，全部加起来 8 分钟最多一句；force 不限
function say(w, c, k, force) { if (w.cities[0].ai || !c.ai) return; if (!force && (w.t - (c.said || -1e9) < 3600 || w.t - (w.saidT || -1e9) < 480)) return; c.said = w.saidT = w.t; w.sayN = (w.sayN || 0) + 1; w.say = (w.say || []).slice(-5); w.say.push({ id: w.sayN, c: c.id, k }); }
// 答应联手：+15 好感；对象刚好是盟友的话，和他解除结盟（不算背叛）
function coJoin(w) { if (!w.co) return; w.co.pl = 1; if (allied(w, 0, w.co.o)) { w.ally = null; } w.cities.forEach(c => { if (c.ai && c.id !== w.co.o) fav(c, 15); }); }
function stepCo(w) { const o = coOn(w); if (w.co && w.co.o !== o && w.co.pl) (w.coA = w.coA || {})[w.co.o] = w.co.pl; if (o < 0) { if (w.co && w.co.o >= 0) w.co = null; return; } if (w.co && w.co.o === o) return; w.co = { o, pl: (w.coA || {})[o] || 0, t: w.t }; note(w, w.cities[o].name + ' 快守满古王座了，其他各家联手'); const s = w.cities.filter(c => c.id !== o && c.ai).sort((a, b) => might(w, b) - might(w, a))[0]; if (s && !w.co.pl) say(w, s, o === 0 ? 'gang' : 'co', 1); }
function sendWhy(w, c, to, u, o = {}) {
  const t = target(w, to); if (out(w, c.id).length >= slots(c)) return '部队栏已满（升级' + RACE[c.race].b.hall + '可增加）';
  if (to.k === 'site' && t.safe > w.t && t.owner !== c.id) return '关隘刚易主，保护中'; if (needPass(w, c.id, t)) return '要先占领一座关隘，才能进入内圈';
  if (o.mode === 'scout') return null; if (held(w, c.id, to)) return allied(w, c.id, ownerOf(w, to)) ? '他是你的盟友，要先翻脸才能打' : '停战中，不能进攻'; if (!sum(u)) return '请选择士兵'; for (const k in u) if (u[k] > (pool(w, c, o.from)[k] || 0)) return '士兵不够'; if (o.from != null && to.k === 'site' && to.i === o.from) return '部队已经在这里';
  if (to.k === 'city') { if (to.i === c.id) return '这是你自己的城'; if (t.dead) return '这一族已经灭亡'; if (t.shield > w.t) return '对方有保护'; }
  if (o.gen != null) { const g = c.gens[o.gen]; if (!g || g.busy || g.hurt > w.t) return '武将现在不能出战'; }
  return null;
}
// o: mode atk|scout|gar, gen, sac(0~.2), stay
function send(w, c, to, u, o = {}) {
  const y = sendWhy(w, c, to, u, o); if (y) return y; const t = target(w, to), sc = o.mode === 'scout'; u = Object.assign({}, u);
  if (sc) o = Object.assign({}, o, { gen: null });   // 侦察不带武将
  const or = !sc && o.from != null ? w.sites[o.from] : c; if (!sc) add(pool(w, c, o.from), u, -1); if (to.k === 'city' && !sc) c.shield = 0; if (o.gen != null) c.gens[o.gen].busy = 1;
  const d = marchSecs(c, u, or, t, o.gen, sc) * roadMul(w, c, or, t) / (!sc && has(c, 'e_road') && (or === c || forestOn(w, or)) ? 1.15 : 1);
  w.marches.push({ id: w.mid++, o: c.id, race: c.race, merc: c.merc, to, u: sc ? {} : u, mode: o.mode || 'atk', gen: o.gen == null ? null : o.gen, sac: Math.min(sacMax(c), o.sac || 0), stay: !!o.stay, from: or === c ? null : o.from, x0: or.x, y0: or.y, x1: t.x, y1: t.y, t0: w.t, t1: w.t + d }); return null;
}
const posOf = (w, m) => { const f = Math.min(1, Math.max(0, (w.t - m.t0) / (m.t1 - m.t0))); return { x: m.x0 + (m.x1 - m.x0) * f, y: m.y0 + (m.y1 - m.y0) * f }; };
// 道路：路线上在自己地盘里的那段，走得快一倍（电脑也一样）；只有大地图有
function roadMul(w, c, a, b) { if (!big()) return 1; const own = owned(w, c.id), L = [[c, 5 + stage(c)]]; for (const s of own) if (s.type !== 'camp') L.push([s, s.town ? 5 : 3]); let n = 0; for (let i = 0; i <= 12; i++) { const p = { x: a.x + (b.x - a.x) * i / 12, y: a.y + (b.y - a.y) * i / 12 }; if (L.some(([o, r]) => dist(o, p) <= r)) n++; } const mid = regAt(w, (a.x + b.x) / 2, (a.y + b.y) / 2), slow = [regAt(w, a.x, a.y), mid, regAt(w, b.x, b.y)].filter(Boolean).length / 3; return (1 - n / 13 * .5) * (1 + .18 * slow); }
function goHome(w, m, loot) { const c = w.cities[m.o], back = m.from != null && canSendFrom(w, c, m.from) ? w.sites[m.from] : c, p = posOf(w, m), d = marchSecs(c, m.u, p, back, m.gen, m.mode === 'scout' || m.mode === 'look') * roadMul(w, c, p, back); Object.assign(m, { hs: back === c ? null : m.from, x0: p.x, y0: p.y, x1: back.x, y1: back.y, t0: w.t, t1: w.t + d, home: 1, loot: loot || null }); }
// 回程改道：打完回程的部队，从当前位置直接去下一个目标；带的资源马上送回主城
function redirWhy(w, id, to) { const m = w.marches.find(q => q.id === id), c = w.cities[0]; if (!m || m.o !== 0 || !m.home || m.mode === 'aid' || m.mode === 'scout' || m.mode === 'look') return '这支部队不能改道'; if (!sum(m.u)) return '这支部队没有兵';
  const t = target(w, to); if (to.k === 'city' && to.i === 0) return '这是你自己的城'; if (to.k === 'site' && t.owner === 0 && t.type === 'camp') return '这里已经是你的'; if (to.k === 'site' && t.safe > w.t) return '关隘刚易主，保护中'; if (needPass(w, 0, t)) return '要先占领一座关隘，才能进入内圈'; if (held(w, 0, to)) return '停战中，不能进攻'; if (to.k === 'city' && t.shield > w.t) return '对方有保护'; if (to.k === 'site' && t.type === 'camp' && t.back > w.t) return '营地已被清空'; return null; }
function redirect(w, id, to, stay) { const y = redirWhy(w, id, to); if (y) return y; const m = w.marches.find(q => q.id === id), c = w.cities[0], t = target(w, to), p = posOf(w, m);
  if (m.loot) RES.forEach(k => c.res[k] = Math.max(c.res[k], Math.min(cap(c), c.res[k] + (m.loot[k] || 0)))); if (to.k === 'city') c.shield = 0;
  const d = marchSecs(c, m.u, p, t, m.gen) * roadMul(w, c, p, t); const own = to.k === 'site' && t.owner === 0; Object.assign(m, { to, mode: own ? 'gar' : 'atk', home: 0, hs: null, loot: null, sac: 0, stay: !!stay, x0: p.x, y0: p.y, x1: t.x, y1: t.y, t0: w.t, t1: w.t + d }); return null; }
function recall(w, id) { const m = w.marches.find(q => q.id === id); if (!m || m.home) return '已经在回程'; goHome(w, m); return null; }
function callGar(w, c, sid) { const s = w.sites[sid]; if (s.owner !== c.id || !s.gar || !sum(s.gar)) return '没有守军'; const d = marchSecs(c, s.gar, s, c) * roadMul(w, c, s, c); w.marches.push({ id: w.mid++, o: c.id, race: c.race, merc: c.merc, to: { k: 'site', i: sid }, u: s.gar, mode: 'gar', gen: null, sac: 0, x0: s.x, y0: s.y, x1: c.x, y1: c.y, t0: w.t, t1: w.t + d, home: 1 }); s.gar = null; return null; }
const sacMax = c => has(c, 'd_blood') ? .3 : .2;
const forestOn = (w, s) => { const c = s.owner >= 0 ? w.cities[s.owner] : null; return s.since != null && (w.t - s.since >= (has(c, 'e_grow') ? 600 : 1800) || has(c, 'e_town') && w.sites.some(q => q.owner === s.owner && townOn(q) && dist(q, s) <= FOLD_R)); };
const nearForest = (w, c, t) => dist(c, t) <= 5 || w.sites.some(s => s.owner === c.id && s.type !== 'camp' && dist(s, t) <= 5 && forestOn(w, s));
const forestDef = c => .2 + .014 * c.lv.spec;
// 防守方
function defSide(w, to, at) {
  if (to.k === 'city') { const d = w.cities[to.i]; let g = 0, sk = null, gd = null; d.gens.forEach((q, i) => { if (!q.busy && q.hurt <= w.t) { const v = genV(d, i, 'def') + genV(d, i, 'pow'); if (gd == null || v > g) { g = v; gd = i; } const s = skOf(d, i, 1); if (s) sk = s; } }); return { gen: gd, side: { sk, u: d.u, race: d.race, merc: d.merc, tr: d.tr, mul: (1 + g) * (tacOf(d, 'd').pow || 1) * towDef(d) * raceMul(d, at || w.t) * (has(d, 'd_pact') ? .9 * sacMul(d, .1) : 1), pk: d.pk, arrow: has(d, 'e_arrow') }, wall: (d.race === 'yao' && !has(d, 'y_wall') ? .0175 : .035) * d.lv.wall * (evAt(w, 'quake', d) ? .5 : 1) + (d.race === 'elf' ? forestDef(d) : 0), base: 60 + 28 * d.lv.wall }; }
  const s = w.sites[to.i]; if (s.owner >= 0) { const d = w.cities[s.owner]; return { side: { u: s.gar || {}, race: d.race, merc: d.merc, tr: d.tr, mul: (tacOf(d, 'd').pow || 1) * raceMul(d, at || w.t) * (has(d, 'hold') ? 1.3 : 1), pk: d.pk, arrow: has(d, 'e_arrow') }, wall: (d.race === 'elf' && forestOn(w, s) ? forestDef(d) * (s.type === 'throne' ? .5 : 1) : 0) + (s.type === 'throne' ? .25 : s.type === 'pass' ? .15 : 0) + (townOn(s) ? townDef(s.town).wall : 0), base: (s.type === 'node' ? 50 * s.lv : 200) + (townOn(s) ? townDef(s.town).base * (has(d, 'hold') ? 1.3 : 1) : 0) }; }
  return { side: { u: s.g || {} }, wall: s.type === 'pass' ? .15 : s.type === 'throne' ? .25 : 0, base: 0 };
}
// 海族潮汐：一小时涨、一小时退
const TIDE = 3600, tideUp = t => Math.floor(t / TIDE) % 2 === 0, tideMul = (c, t) => c.race !== 'sea' ? 1 : tideUp(t) ? 1.26 + .007 * c.lv.spec : .93;
const raceMul = (c, t) => (c.riot ? .85 : 1) * (c.drum ? 1.15 : 1) * (1 + TRO * Object.keys(c.tro || {}).length) * tideMul(c, t) * (c.race === 'mech' ? 1 + .0035 * c.lv.spec : 1) * (has(c, 'm_over') && c.res.i > cap(c) * .5 ? 1.15 : 1) * (has(c, 'y_hund') ? 1 + Math.min(.2, Math.floor((c.chm || 0) / 100) * .02) : 1);
const charm = c => .08 + .007 * c.lv.spec + (has(c, 'y_charm') ? .06 : 0), revive = c => .25 + .01 * c.lv.spec;
function bury(w, c, u) { if (c.race !== 'tomb') return 0; const g = cut(u, revive(c)); delete g.m; const n = sum(g); if (n) (c.graves || (c.graves = [])).push({ t: w.t + 2700, u: g }); return n; }
const sacMul = (c, s) => 1 + s * (3 + .07 * c.lv.spec);
function atkSide(c, u, gen, sac, merc, at) { return { sk: skOf(c, gen), pk: c.pk, tr: c.tr, fear: sac > 0 && has(c, 'd_fear'), u: sac ? cut(u, 1 - sac) : u, race: c.race, merc: merc == null ? c.merc : merc, mul: (1 + genV(c, gen, 'pow')) * (tacOf(c, 'a').pow || 1) * raceMul(c, at || 0) * (sac ? sacMul(c, sac) : 1) }; }
const goSecs = (w, c, a, b, u) => marchSecs(c, u, a, b, null) * roadMul(w, c, a, b);   // 从 a 到 b 要走多久
const eta = (w, c, to, u, gen) => w.t + (sum(u) ? marchSecs(c, u, c, target(w, to), gen) * roadMul(w, c, c, target(w, to)) : 0);
function preview(w, c, to, u, gen, sac) { const at = eta(w, c, to, u, gen), d = defSide(w, to, at), a = atkSide(c, thorn(w, c, to, u), gen, sac, null, at); a.forest = nearForest(w, c, target(w, to)); a.arrow = has(c, 'e_arrow') && a.forest; return battle(a, d.side, d.wall, d.base); }
// 荆棘：攻打精灵的森林先损 5%
const thorn = (w, c, to, u) => { const t = target(w, to), o = to.k === 'city' ? t : t.owner >= 0 ? w.cities[t.owner] : null; return has(o, 'e_thorn') && o !== c && (to.k === 'city' || forestOn(w, t)) ? cut(u, .95) : u; };
// 每日护罩：每位城主每个游戏日免费开一次，8 小时内主城不会被攻打；派兵打别人的城就会消失（send 里把 shield 归零）
const SHD_T = 8 * 3600, dayN = w => Math.floor(w.t / 86400), shdFree = (w, c) => c.sday !== dayN(w);
function shdWhy(w, c) { return !shdFree(w, c) ? '今天的护罩用过了' : w.marches.some(m => m.o === c.id && !m.home && m.mode === 'atk' && m.to.k === 'city') ? '有部队正在攻打别人的城，回来后才能开' : c.shield > w.t + SHD_T - 60 ? '护罩还很久' : null; }
function shdOn(w, c) { const y = shdWhy(w, c); if (y) return y; c.sday = dayN(w); c.shield = w.t + SHD_T; return null; }
const HOLD = 4;
const declines = [1, .5, .2];
const trCopy = t => { const o = {}; for (const k in t || {}) if (t[k].ev || t[k].lv >= TR_MAX) o[k] = { lv: t[k].lv, ev: t[k].ev }; return o; };
function rep(w, r) { r.id = w.rid++; r.t = w.t; w.reports.unshift(r); if (w.reports.length > 40) w.reports.pop(); }
const label = (w, to) => { if (to.k === 'pt') return '未探明的地方'; const t = target(w, to); return to.k === 'city' ? t.name : t.town ? TOWN[t.town.k].n + '小城' + (t.town.lv ? ' ' + t.town.lv + ' 级' : '（施工中）') : t.type === 'node' ? t.lv + ' 级' + F[t.res].n : t.boss ? REG[t.boss].boss : t.type === 'camp' ? t.lv + ' 级强盗营地' : t.n; };
// 损兵之后的能力：抚恤、回收、残躯、噬魂
const refund = (c, u, f, only) => { const K = cap(c); for (const k of [...UK, 'm']) if (u[k]) unitCost(c, k).forEach((v, j) => { if (!only || RES[j] === only) c.res[RES[j]] = Math.max(c.res[RES[j]], Math.min(K, c.res[RES[j]] + v * u[k] * f)); }); };
function perkLoss(w, c, lost, kill) { wound(c, lost); const n = sum(lost); if (has(c, 'h_pen') && lost.m) refund(c, { m: lost.m }, .5); if (has(c, 'm_recy')) refund(c, lost, .3, 'i'); if (has(c, 'b_rest')) c.eggs = Math.min(eggCap(c), c.eggs + n * .1);
  if (has(c, 'd_soul')) { c.soul = (c.soul || 0) + kill; const q = Math.min(Math.floor(c.soul / 100) * 10, Math.max(0, n - (lost.m || 0))); c.soul %= 100; const k = ['s', 'h', 'b'].sort((a, b) => (lost[b] || 0) - (lost[a] || 0))[0]; if (q) c.u[k] = (c.u[k] || 0) + q; } }
const fcOf = (w, to) => { const o = ownerOf(w, to); return o >= 0 ? w.cities[o] : null; };
// —— 灭国 ——  24 小时内被同一家攻破 ELIM_N 次就灭亡；开局 8 小时内不会；城变废墟，地盘全变无主
const ELIM_N = 3, ELIM_SAFE = 8 * 3600;
function elim(w, t, by) { t.dead = 1; t.u = { s: 0, h: 0, b: 0, x: 0, m: 0 }; (t.gens || []).forEach(g => g.busy = 0); t.shield = 0; t.heal = null; t.train = null; t.mis = []; for (const m of w.marches) if (m.o === t.id) m.dead = 1;
  for (const s of w.sites) if (s.owner === t.id) { s.owner = -1; s.gar = null; s.g = s.type === 'node' ? mix(() => R_(w), Math.round(GUARD.node[s.lv] * .5)) : {}; s.heal = w.t; if (s.town) { s.town.job = null; s.town.train = null; s.town.ab = null; } }
  if (w.ally && w.ally.c === t.id) w.ally = null; for (const c of w.cities) if (c.grudge) delete c.grudge[t.id];
  note(w, by.name + ' 灭掉了 ' + t.name + '！'); if (t.id === 0 && !t.ai) w.over = { o: by.id, t: w.t, dead: 1 }; else { const L = alive(w); if (L.length === 1 && !w.over) w.over = { o: L[0].id, t: w.t, all: 1 }; } }
const alive = w => w.cities.filter(c => !c.dead);
function arrive(w, m) {
  const c = w.cities[m.o];
  if (m.home) { if (m.hs != null) { const s = w.sites[m.hs]; if (s.owner !== m.o) { m.from = null; goHome(w, m, m.loot); return; } s.gar = add(s.gar || {}, m.u); } else add(c.u, m.u); if (m.loot) RES.forEach(k => c.res[k] = Math.max(c.res[k], Math.min(cap(c), c.res[k] + (m.loot[k] || 0)))); if (m.gen != null) c.gens[m.gen].busy = 0; if (m.mode === 'aid') rep(w, { k: 'info', name: '援兵到了', msg: '盟友的援兵到了，来了 ' + sum(m.u) + ' 名兵' }); m.dead = 1; return; }
  const t = target(w, m.to), mine = m.o === 0 && !c.ai, name = label(w, m.to);
  if (m.mode === 'look' && m.to.ru) { const r = ruinOf(w, m.to.ru); open(w, t, 3); if (r && !r.done) { const o = ruinGet(w, w.cities[0], r); rep(w, { k: 'info', name: '遗迹', msg: ruinTx(o, w.cities[0].race) }); } else rep(w, { k: 'info', name: '遗迹', msg: '到了才发现，遗迹已经被别人搜过了' }); goHome(w, m); return; }
  if (m.mode === 'look') { open(w, t, 4); rep(w, { k: 'info', name: '探路', msg: '探路完成，' + found(w, m) }); goHome(w, m); return; }
  if (m.mode === 'scout') { if (mine) { const d = defSide(w, m.to); w.seen[t.x + t.y * N] = 1; t.scout = { t: w.t, u: Object.assign({}, d.side.u), res: m.to.k === 'city' ? Object.assign({}, t.res) : null, wall: d.wall }; rep(w, { k: 'scout', name, to: m.to, u: t.scout.u, res: t.scout.res, race: d.side.race }); } goHome(w, m); return; }
  if (m.to.k === 'site' && t.owner === m.o) { if (t.type !== 'camp') { t.gar = add(t.gar || {}, m.u); if (m.gen != null) c.gens[m.gen].busy = 0; m.dead = 1; } return; }
  if (m.to.k === 'city' && t.shield > w.t || m.to.k === 'site' && (t.type === 'camp' && t.back > w.t || t.safe > w.t && t.owner !== m.o)) { if (mine) rep(w, { k: 'info', name, msg: t.type === 'camp' ? '营地已被清空，部队返回' : '对方有保护，部队返回' }); goHome(w, m); return; }
  if (held(w, m.o, m.to)) { if (mine) rep(w, { k: 'info', name, msg: '停战中，部队返回' }); goHome(w, m); return; }
  const u0 = Object.assign({}, m.u); m.u = thorn(w, c, m.to, m.u); const thornN = sum(u0) - sum(m.u); const d = defSide(w, m.to), a = atkSide(c, m.u, m.gen, m.sac, m.merc, w.t), sacd = m.sac ? add(Object.assign({}, m.u), a.u, -1) : null;
  a.forest = c.race === 'elf' && nearForest(w, c, t); a.arrow = has(c, 'e_arrow') && nearForest(w, c, t); const r = battle(a, d.side, d.wall, d.base); let sa = null, sd = null; if (a.sk) { const q = battle(Object.assign({}, a, { sk: null }), d.side, d.wall, d.base); if (q.A !== r.A || q.D !== r.D) sa = a.sk.n; } if (d.side.sk) { const q = battle(a, Object.assign({}, d.side, { sk: null }), d.wall, d.base); if (q.A !== r.A || q.D !== r.D) sd = d.side.sk.n; } let sv = 0; const du = Object.assign({}, d.side.u); const ll = (1 - genV(c, m.gen, 'loss')) * (m.to.k === 'site' && t.owner < 0 ? .5 : 1) * (has(c, 'vet') ? .8 : 1) * (has(c, 'm_fix') ? .8 : 1) * (tacOf(c, 'a').loss || 1) * (fcOf(w, m.to) ? tacOf(fcOf(w, m.to), 'd').hurt || 1 : 1) * (a.sk && a.sk.k === 'over' ? 1.1 : 1); // 打野损兵减半
  const lostA = r.win ? tough(a, cut(a.u, r.lossA * ll)) : Object.assign({}, a.u), lostD = r.win ? Object.assign({}, du) : tough(d.side, cut(du, r.lossD)); const sve = (l, v) => { let n = Math.round((sum(l) - (l.m || 0)) * v), k0 = n; for (const k of UK.slice().sort((x, y) => (l[y] || 0) - (l[x] || 0))) { const q = Math.min(l[k] || 0, Math.ceil(k0 * (l[k] || 0) / Math.max(1, sum(l))), n); if (q > 0) { l[k] -= q; n -= q; } } return k0 - n; };
  if (a.sk) { const S = a.sk, n0 = sum(lostA); if (r.win && S.k === 'save') sv = sve(lostA, S.v); if (r.win && S.k === 'life' && n0) sv = sve(lostA, Math.min(S.mx, sum(lostD) * S.v / n0)); if (!r.win && S.k === 'keep') sv = sve(lostA, S.v); if (S.k === 'iron' && n0) { refund(c, lostA, S.v, 'i'); sa = S.n; } if (sv) sa = S.n; }
  if (d.side.sk && d.side.sk.k === 'save' && sum(lostD)) { if (sve(lostD, d.side.sk.v)) sd = d.side.sk.n; }
  const surv = add(Object.assign({}, a.u), lostA, -1);
  let got = null; if (c.race === 'yao' && r.win) { got = cut(lostD, charm(c) + skIs(a, 'charm')); if (skIs(a, 'charm') && sum(got)) sa = a.sk.n; delete got.m; if (!has(c, 'y_fox')) delete got.x; const n = sum(got); if (n) { add(surv, got); c.chm = (c.chm || 0) + n; } else got = null; }
  const fc = m.to.k === 'city' ? t : t.owner >= 0 ? w.cities[t.owner] : null; perkLoss(w, c, lostA, sum(lostD)); if (fc) perkLoss(w, fc, lostD, sum(lostA)); if (sacd && has(c, 'd_reap')) refund(c, sacd, .5);
  if (fc && has(fc, 'd_pact') && m.to.k === 'city') { const q = cut(add(Object.assign({}, t.u), lostD, -1), .1); add(lostD, q); }
  let back2 = null; if (fc && !r.win && has(fc, 'y_soul')) { back2 = cut(lostA, charm(fc)); delete back2.m; if (!has(fc, 'y_fox')) delete back2.x; fc.chm = (fc.chm || 0) + sum(back2); }
  const back = bury(w, c, lostA); if (m.to.k === 'city' ? t.race === 'tomb' : t.owner >= 0 && w.cities[t.owner].race === 'tomb') bury(w, m.to.k === 'city' ? t : w.cities[t.owner], lostD);
  const foe = m.to.k === 'city' ? t.id : t.owner; let loot = null, took = false, lw = null, elimNext = null; const lk = a.sk && a.sk.k === 'loot' && (a.sk.on === 'any' || a.sk.on === (m.to.k === 'city' ? 'city' : t.type) || a.sk.on === 'rich' && m.to.k === 'city' && might(w, t) > might(w, c)) ? 1 + a.sk.v : 1; if (lk > 1 && r.win && (m.to.k === 'city' || t.type === 'camp')) sa = a.sk.n;
  if (foe >= 0) { w.cities[foe].grudge[m.o] = (w.cities[foe].grudge[m.o] || 0) + (m.to.k === 'city' ? 2 : 1); const g = w.cities[foe].grudge[m.o]; if (mine) w.cities[foe].met = 1; else if (foe === 0) c.met = 1; if (mine) { const v = w.cities[foe]; fav(v, -20); for (const q of w.cities) if (q.ai && q !== v && (q.grudge[foe] || 0) >= 1 && !(q.thx > w.t)) { fav(q, 5); q.thx = w.t + 1800; } } if (mine) say(w, t.ai !== undefined ? t : w.cities[foe], g >= 4 ? 'hate' : 'hit'); if (foe === 0 && m.to.k === 'city') say(w, c, r.win ? 'won' : 'beat'); }
  if (m.to.k === 'city') { add(t.u, lostD, -1); if (r.win) { t.shield = w.t + 2 * 3600; if (t.ai && R_(w) < .5) shdOn(w, t); const h = c.hit[t.id] || (c.hit[t.id] = []); while (h.length && h[0] < w.t - 86400) h.shift(); const f = declines[Math.min(2, h.length)]; if (!(w.off && t.id === 0 && h.length >= ELIM_N - 1)) h.push(w.t); if (h.length >= ELIM_N && w.t >= ELIM_SAFE && !t.dead && !(w.off && t.id === 0)) elimNext = t; /* 玩家离线时不会被灭 */ let carry = (UK.reduce((q, k) => q + (surv[k] || 0) * UNIT[k].carry, 0) + (surv.m || 0) * 40) * (1 + genV(c, m.gen, 'loot')) * lk; const pot = RES.map(k => Math.floor(Math.max(0, t.res[k] - cap(t) * vaultOf(t)) * .25 * f * lk * (tacOf(t, 'd').loot || 1))), tot = pot.reduce((x, y) => x + y, 0), q = Math.min(1, carry / Math.max(1, tot)); lw = { safe: Math.round(cap(t) * vaultOf(t)), f, n: h.length, dec: (tacOf(t, 'd').loot || 1) < 1, full: q < 1 }; loot = {}; RES.forEach((k, j) => { loot[k] = Math.floor(pot[j] * q); t.res[k] -= loot[k]; }); } }
  else if (t.owner >= 0) { if (t.gar) { add(t.gar, lostD, -1); } if (r.win) took = true; }
  else if (r.win) { if (t.type === 'camp') { t.back = w.t + (t.boss ? BOSS_BACK : 2700); t.g = t.boss ? { s: 640, h: 400, b: 400, x: 60 } : mix(() => R_(w), GUARD.camp[t.lv]); if (t.boss) { c.tro = c.tro || {}; if (!c.tro[t.boss]) c.tro[t.boss] = 1; note(w, c.name + ' 打败了' + REG[t.boss].boss); } const carry = (UK.reduce((q, k) => q + (surv[k] || 0) * UNIT[k].carry, 0) + (surv.m || 0) * 40) * (1 + genV(c, m.gen, 'loot')) * lk, mt = t.boss ? BOSS_LOOT : t.met > w.t ? 4 : 1, tot = LOOT[t.lv] * 4 * lk * mt, q = Math.min(1, carry / tot); loot = {}; RES.forEach(k => loot[k] = Math.floor(LOOT[t.lv] * lk * mt * q)); t.met = 0; } else took = true; }
  else { add(t.g, lostD, -1); t.heal = w.t; }
  if (loot && has(c, 'loot')) RES.forEach(k => loot[k] = Math.floor(loot[k] * 1.5)); if (r.win && t.type === 'camp' && has(c, 'b_gnaw')) c.eggs = Math.min(eggCap(c), c.eggs + 10 * t.lv); if (back2 && sum(back2)) { if (m.to.k === 'city') add(t.u, back2); else t.gar = add(t.gar || {}, back2); }
  let full = false; if (took) { if (t.owner < 0 || t.owner !== m.o) { if (t.type === 'node' && !t.town && nodes(w, m.o) >= siteCap(c)) { took = false; full = true; t.g = t.owner < 0 ? {} : t.g; if (t.owner >= 0) { t.owner = -1; t.gar = null; t.g = {}; } t.heal = w.t; } else { const was = t.owner; t.owner = m.o; t.gar = null; t.since = w.t; if (t.town) { const q = t.town; if (q.lv < 1) t.town = null; else { Object.assign(q, { lv: Math.max(1, q.lv - 1), job: null, train: null, ab: null }); note(w, c.name + ' 攻下了' + (was >= 0 ? ' ' + w.cities[was].name + ' 的' : '一座无主的') + TOWN[q.k].n + '小城'); } } if (t.type === 'pass') t.safe = w.t + 3600; if (t.type === 'throne') { t.safe = w.t + 900; note(w, c.name + ' 占领了古王座！累计守满 ' + HOLD + ' 小时就会获胜'); } else if (t.type === 'pass') note(w, c.name + ' 占领了' + t.n); } } }
  if (mine && r.win) wishHit(w, foe, foe < 0 && t.type === 'camp' ? t.lv : 0); const kill = sum(lostD); c.st.kill += kill; c.st[r.win ? 'win' : 'lose']++; if (r.win && r.clean) c.st.clean = (c.st.clean || 0) + 1; c.st.lost = (c.st.lost || 0) + sum(lostA); if (m.gen != null) { const g = c.gens[m.gen]; g.xp += Math.round(Math.min(r.D, r.A) / 25) + (r.win ? 15 : 3); if (!r.win) { g.hurt = w.t + 1800; g.busy = 0; } }
  const pl = !w.cities[0].ai; if (mine || (pl && foe === 0)) rep(w, { k: 'battle', mine, win: mine ? r.win : !r.win, name: mine ? name : c.name + ' 进攻 ' + (m.to.k === 'city' ? '你的' + stageN(t) : name), to: m.to, A: r.A, D: r.D, ra: c.race, rd: d.side.race || null, ta: trCopy(c.tr), td: trCopy(d.side.tr), ua: u0, ud: du, la: add(add(Object.assign({}, lostA), sacd || {}), cut0(u0, m.u)), thorn: thornN, ld: lostD, sac: sacd ? sum(sacd) : 0, loot, lw, took, full, merc: m.merc, ga: m.gen != null ? [c.gens[m.gen].i, genLv(c.gens[m.gen])] : null, gd: d.gen != null ? [t.gens[d.gen].i, genLv(t.gens[d.gen])] : null, sa, sd, sv, got: got ? sum(got) : 0, back: mine ? back : 0 });
  if (elimNext) elim(w, elimNext, c);
  if (pl && (mine || foe === 0 || inSight(w, t))) { (w.ev = w.ev || []).push({ id: w.evn = (w.evn || 0) + 1, x: t.x, y: t.y, o: m.o, s: r.win ? c.name + (took ? ' 占领了这里' : ' 打赢了') : c.name + (foe === 0 && !sum(du) ? ' 被工事挡下' : ' 被守军打退') }); if (w.ev.length > 12) w.ev.shift(); }
  if (!r.win) { if (sv && sum(surv)) { m.u = surv; const g = m.gen; m.gen = null; goHome(w, m); if (g != null) c.gens[g].busy = 0; return; } m.dead = 1; return; } m.u = surv; if (!sum(surv)) { if (m.gen != null) c.gens[m.gen].busy = 0; m.dead = 1; return; }
  if (took && m.stay) { t.gar = surv; if (m.gen != null) c.gens[m.gen].busy = 0; m.dead = 1; } else goHome(w, m, loot);
}
// —— 遗迹、流浪商人 ——  w.ruins = [{ id, x, y, k 图样, done }]，派侦察兵（探路）去探；w.mer = { x, y, t1, o: 三笔交易 }。旧存档第一次跑到会自动补上
const RUIN_N = 26, MER_T = 2 * 3600, MER_GAP = 6 * 3600;
function ruinSpot(w, R) { for (let q = 0; q < 400; q++) { const x = 2 + Math.floor(R() * (N - 4)), y = 2 + Math.floor(R() * (N - 4)), p = { x, y }; if (inner(x, y) || byWall(x, y) || w.terrain[x + y * N] === 'm') continue; if (w.cities.some(c => dist(c, p) < 5) || w.sites.some(s => Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) < 2) || (w.ruins || []).some(r => !r.done && dist(r, p) < 6) || w.mer && dist(w.mer, p) < 2) continue; return p; } return null; }
function fixRuin(w) { if (w.ruins) return; const R = rng((w.seed || 1) * 7 + 13); w.ruins = []; w.ruN = 1; for (let i = 0; i < RUIN_N; i++) { const p = ruinSpot(w, R); if (p) w.ruins.push({ id: w.ruN++, x: p.x, y: p.y, k: Math.floor(R() * 5), done: 0 }); } w.ruinT = w.t + 3 * 3600; w.merT = Math.max(w.merT || 0, w.t + 1800); }
const ruinOf = (w, id) => (w.ruins || []).find(r => r.id === id);
// 奖励：资源最常见，其次古兵、武将经验，偶尔一张旧地图
function ruinGet(w, c, r) { const v = R_(w), h = c.lv.hall, o = { k: v < .45 ? 'res' : v < .65 ? 'u' : v < .85 ? 'xp' : 'map' }; r.done = w.t; r.by = c.id; c.st.ruin = (c.st.ruin || 0) + 1;
  if (o.k === 'res') { o.n = Math.round((300 + h * h * 45) / 50) * 50; RES.forEach(k => c.res[k] = Math.max(c.res[k], Math.min(cap(c), c.res[k] + o.n))); }
  if (o.k === 'u') { o.u = UK.filter(k => k !== 'x')[Math.floor(R_(w) * 3)]; o.n = 4 + h * 2; c.u[o.u] = (c.u[o.u] || 0) + o.n; }
  if (o.k === 'xp') { o.n = 50 + h * 10; c.gens.forEach(g => g.xp += o.n); }
  if (o.k === 'map') { o.n = open(w, r, 10); }
  return o; }
const ruinTx = (o, race) => o.k === 'res' ? '找到一箱物资，四种资源各 +' + o.n : o.k === 'u' ? '遇到 ' + o.n + ' 名流浪的古兵，愿意加入（' + RACE[race].u[o.u] + '）' : o.k === 'xp' ? '找到古代兵书，每名武将经验 +' + o.n : '找到一张旧地图，看见了附近 ' + o.n + ' 格';
function merDeal(w, c) { const r = rates(w, c), v = Math.max(200, Math.round(Math.min((r.g + r.w + r.c + r.i) / 4 * .9 / earlyP(c), cap(c) * .3) / 50) * 50), K = RES.slice(); for (let i = 3; i > 0; i--) { const j = Math.floor(R_(w) * (i + 1)); [K[i], K[j]] = [K[j], K[i]]; } const u = UK.filter(k => k !== 'x')[Math.floor(R_(w) * 3)];
  return [{ g: { [K[0]]: v }, r: { [K[1]]: Math.round(v * 1.3) }, n: 2 }, { g: { [K[2]]: v }, r: { [K[3]]: Math.round(v * 1.3) }, n: 2 }, (() => { const n = 6 + c.lv.hall * 2, q = unitCost(c, u).map(x => Math.round(x * n * .6 / 10) * 10); return { g: Object.fromEntries(RES.map((k, j) => [k, q[j]]).filter(e => e[1] > 0)), u: { [u]: n }, n: 1 }; })()]; }
function merWhy(w, c, i) { const m = w.mer, o = m && m.o[i]; if (!m || w.t >= m.t1) return '商人已经走了'; if (!o || !o.n) return '这笔已经卖完了'; for (const k in o.g) if (c.res[k] < o.g[k]) return '资源不够'; return null; }
function merBuy(w, c, i) { const y = merWhy(w, c, i); if (y) return y; const o = w.mer.o[i]; for (const k in o.g) c.res[k] -= o.g[k]; if (o.r) for (const k in o.r) c.res[k] = Math.max(c.res[k], Math.min(cap(c), c.res[k] + o.r[k])); if (o.u) for (const k in o.u) c.u[k] = (c.u[k] || 0) + o.u[k]; o.n--; c.st.mer = (c.st.mer || 0) + 1; return null; }
function stepRuin(w) { fixRuin(w); const me = w.cities[0];
  if (w.t >= w.ruinT) { w.ruinT = w.t + 3 * 3600; const R = () => R_(w); for (const c of w.cities) if (c.ai) { const r = w.ruins.filter(r => !r.done && dist(r, c) < 14).sort((a, b) => dist(a, c) - dist(b, c))[0]; if (r && R() < .5) ruinGet(w, c, r); }
    w.ruins = w.ruins.filter(r => !r.done || w.t - r.done < 86400); for (let i = w.ruins.filter(r => !r.done).length; i < RUIN_N * .8; i++) { const p = ruinSpot(w, R); if (p) w.ruins.push({ id: w.ruN++, x: p.x, y: p.y, k: Math.floor(R() * 5), done: 0 }); } }
  if (w.mer && w.t >= w.mer.t1) { w.mer = null; w.merT = w.t + MER_GAP * (.8 + R_(w) * .4); }
  if (!w.mer && w.t >= w.merT && !w.over && !me.ai) { for (let q = 0; q < 60; q++) { const a = R_(w) * 6.283, d = 4 + R_(w) * 3, x = Math.round(me.x + Math.cos(a) * d), y = Math.round(me.y + Math.sin(a) * d); if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1 || inner(x, y) || w.terrain[x + y * N] === 'm' || w.sites.some(s => s.x === x && s.y === y) || w.cities.some(c => dist(c, { x, y }) < 2)) continue; w.mer = { id: (w.merN = (w.merN || 0) + 1), x, y, t1: w.t + MER_T, o: merDeal(w, me) }; open(w, w.mer, 1); rep(w, { k: 'info', name: '流浪商人', msg: '流浪商人来到你的城外，停留 2 小时，比市场划算' }); break; } if (!w.mer) w.merT = w.t + 1800; } }

function note(w, s) { w.log.unshift({ t: w.t, s }); if (w.log.length > 30) w.log.pop(); }

function step(w, dt) {
  if (N !== (w.n || 60)) useMap(w); w.t += dt; const T = w.t;
  for (const c of w.cities) { if (c.dead) continue;
    const r = rates(w, c), K = cap(c); RES.forEach(k => { const v = (k === 'g' ? r.net : r[k]) * dt / 3600; if (v < 0 || c.res[k] < K) c.res[k] = v > 0 ? Math.min(K, c.res[k] + v) : c.res[k] + v; });
    if (c.res.g < 0) { c.starve = (c.starve || 0) - c.res.g; c.res.g = 0; while (c.starve > 4) { c.starve -= 4; const k = [...UK, 'm'].sort((a, b) => (c.u[b] || 0) - (c.u[a] || 0))[0]; if (c.u[k] > 0) c.u[k]--; else { c.starve = 0; break; } } }
    for (const j of JOBS) if (c[j] && c[j].end <= T) { const o = c[j]; c.lv[o.k] = o.to; c[j] = null; if (o.k === 'hall') { if (!c.ai) { reveal(w); if (o.to % 5 === 0) c.evo = 1; } } }
    if (c.gens.length < 5 && addGens(c) && !c.ai) c.newG = c.gens.length;
    if (c.jobU && c.jobU.end <= T) { const o = c.jobU; c.tr = c.tr || {}; c.tr[o.k] = { lv: o.to, ev: trOf(c, o.k).ev }; c.jobU = null; if (!c.ai && o.to === 5) c.evoU = o.k; }
    for (const tq of ['train', 'train2']) if (c[tq]) { const q = c[tq]; while (q.left && q.next <= T) { q.left--; c.u[q.k] = (c.u[q.k] || 0) + 1; q.next += q.per; } if (!q.left) c[tq] = null; }
    if (c.graves && c.graves.length) c.graves = c.graves.filter(g => { if (g.t > T) return true; add(c.u, g.u); return false; });
    const er = eggRate(c); if (er) c.eggs = Math.min(eggCap(c), c.eggs + er * dt / 3600);
    if (c.ai && T >= c.next) { c.next = T + 150 + (c.id * 13) % 40; think(w, c); }
  }
  for (const m of w.marches) if (m.mode === 'look' && !m.home) open(w, posOf(w, m), 2);
  for (const m of w.marches.slice().sort((a, b) => a.t1 - b.t1)) if (!m.dead && m.t1 <= T) arrive(w, m);
  w.marches = w.marches.filter(m => !m.dead);
  for (const s of w.sites) if (s.owner < 0 && s.heal && T - s.heal > 3600) { s.heal = 0; s.g = mix(() => R_(w), GUARD[s.type][s.lv] || GUARD[s.type]); }
  stepTowns(w, dt); stepCo(w); stepAlly(w); stepEv(w); stepRuin(w); stepWish(w); stepNb(w); for (const c of w.cities) if (c.tfav && w.t >= c.tfav) { c.tfav = 0; fav(c, 10); }
  // 古王座：累计占领时间，先满 HOLD 小时者胜
  const th = w.sites[4]; if (th.owner >= 0 && !w.over) { const h0 = w.hold[th.owner] || 0, h = w.hold[th.owner] = w.off ? Math.max(h0, Math.min(h0 + dt, (HOLD - 1) * 3600)) : h0 + dt;   // 离线时最多算到剩一小时，不会分出胜负
    if (h >= HOLD * 3600) { w.over = { o: th.owner, t: T }; note(w, w.cities[th.owner].name + ' 成为大陆之主！'); } }
  if (!w.cities[0].ai) { const k = Math.floor(T / 60); if (k !== w.rv) { w.rv = k; reveal(w); } }
}
function run(w, total) { const dt = total > 7200 ? 20 : 5; while (total > 0) { const d = Math.min(dt, total); step(w, d); total -= d; } }

// —— 电脑城主 ——
const SIEGE_T = 6 * 3600;
const LIKE = { human: [.34, .33, .33], bug: [.4, .4, .2], demon: [.3, .35, .35], elf: [.25, .3, .45], yao: [.3, .3, .4], mech: [.4, .25, .35], sea: [.35, .3, .35], tomb: [.4, .25, .35] }, RAID = { human: .25, bug: .55, demon: .6, elf: .2, yao: .5, mech: .3, sea: .4, tomb: .4 };
function think(w, c) {
  for (const k in c.grudge) c.grudge[k] = c.grudge[k] < .1 ? 0 : c.grudge[k] * .985;
  const r = rates(w, c), rnd = () => R_(w); while (pkDue(c)) { const o = offer(w, c); choose(w, c, rnd() < .6 ? o[2] : o[Math.floor(rnd() * 3)]); } if (has(c, 'h_two') && c.merc < 10) c.merc = 10 + c.merc * 3 + (c.merc + 1) % 3;
  if (!c.jobF) { const l = RES.slice().sort((a, b) => (c.lv[a] - (a === 'g' && r.net < r.g * .35 ? 2 : 0)) - (c.lv[b] - (b === 'g' && r.net < r.g * .35 ? 2 : 0))); const q = HALL_REQ[c.lv.hall + 1] || {}, gl = nextBuild(w, c), sv = gl ? cost(gl, c.lv[gl] + 1, c) : [0, 0, 0, 0]; for (const k of l) { const m = cost(k, c.lv[k] + 1, c), must = c.lv[k] < (q[k] || 0) || (k === 'g' && r.net < 200); if (!must && RES.some((z, j) => c.res[z] - m[j] < (c.lv.hall < HALL_MAX ? sv[j] * .6 : m[j] * 1.5))) continue; if (!upgrade(w, c, k)) break; } }
  thinkNb(w, c, r, rnd); const goal = nextBuild(w, c); if (!c.jobB && goal && (c.lv.hall < HALL_MAX || cost(goal, c.lv[goal] + 1, c).every((v, j) => c.res[RES[j]] > v * 2.2))) upgrade(w, c, goal);
  if (c.lv.mkt) for (let q = 0; q < 2; q++) { const s = RES.slice().sort((a, b) => c.res[a] - c.res[b]), hi = c.res[s[3]], lo = c.res[s[0]]; if (hi > lo * 1.6 + 300) trade(w, c, s[3], s[0], Math.floor((hi - lo) * .4)); }
  // 强化：先强化最常用的兵，有余钱才做；5 级就进化
  for (const k of UK) if (trOf(c, k).lv >= 5 && !evOf(c, k)) evolve(w, c, k, rnd() < .5 ? 'p' : 't');
  if (!c.jobU && c.lv.bar > 1) { const k = ['s', 'h', 'b'].sort((a, b) => trOf(c, a).lv - trOf(c, b).lv || LIKE[c.race]['shb'.indexOf(b)] - LIKE[c.race]['shb'.indexOf(a)])[0], m = trCost(c, trOf(c, k).lv + 1), sv = goal ? cost(goal, c.lv[goal] + 1, c) : [0, 0, 0, 0]; if (RES.every((z, j) => c.res[z] - m[j] >= (c.lv.hall < HALL_MAX ? sv[j] * .5 : 0))) trUp(w, c, k); }
  // 练兵：越难越舍得把资源拿去练兵（轻松 0、普通 1、困难 2）
  const hd = !w.ez || w.ez > .8 ? w.ez > 1 ? 2 : 1 : 0;
  const have = allUnits(w, c), hs = sum(have), room = RACE[c.race].fuel ? Math.floor((r.i - r.burn * .8) / 3.3 / RACE[c.race].fuel / (has(c, 'm_iron') ? .6 : 1) * .95) : Math.floor((r.net - r.g * .08) / RACE[c.race].eat / 3.3), saving = goal ? cost(goal, c.lv[goal] + 1, c) : [0, 0, 0, 0], calm = c.lv.hall >= HALL_MAX ? .05 : c.lv.hall >= 9 ? .4 : hs < [14, 26, 40][hd] * eff(c) ? [.75, .3, .15][hd] : [1, .8, .6][hd];
  const k = pick(c, have); const budget = n => unitCost(c, k).every((v, j) => c.res[RES[j]] - v * n >= saving[j] * calm);
  if (room > 0) { if (c.race === 'bug' && c.eggs >= 8) { let n = Math.min(Math.floor(c.eggs), room); while (n > 0 && !budget(n)) n = Math.floor(n * .7); if (n > 0) hatch(w, c, k, n); }
    if (c.race === 'human' && c.lv.spec && !c.train && (have.m || 0) < mercCap(c)) { let n = Math.min(25, mercCap(c) - (have.m || 0), room); if (n > 0 && c.lv.hall > 1 && unitCost(c, 'm').every((v, j) => c.res[RES[j]] - v * n >= saving[j] * calm)) train(w, c, 'm', n); }
    if ((!c.train || has(c, 'm_two') && !c.train2 && c.train.k !== k) && c.lv.bar) { let n = Math.min(c.lv.hall >= 9 ? 120 : 30, room); while (n > 0 && !budget(n)) n = Math.floor(n * .7); if (n > 0) train(w, c, k, n); } }
  // 小城：粮仓 → 要塞 → 粮仓；派一点兵守着
  if (c.lv.hall >= TOWN_AT()[0]) { const my = towns(w, c.id); if (my.length < townCap(c)) { const s = nodesOf(w, c).filter(s => !townWhy(w, c, s.id)).sort((a, b) => b.lv - a.lv || dist(c, b) - dist(c, a))[0]; if (s) townBuild(w, c, s.id, ['farm', 'fort', 'farm', 'fort', 'farm', 'fort', 'farm', 'fort'][my.length] || 'fort'); }
    else for (const s of my) if (!townWhy(w, c, s.id) && townCost(w, c, s).every((v, j) => c.res[RES[j]] > v * 1.6)) { townBuild(w, c, s.id); break; }
    for (const s of my) if (s.town.lv && sum(s.gar || {}) < hs * .06 && sum(c.u) > hs * .4 && out(w, c.id).length < slots(c) && !out(w, c.id).some(m => m.to.k === 'site' && m.to.i === s.id)) { const u = {}; for (const k of ['s', 'h', 'b']) { const n = Math.floor((c.u[k] || 0) * .12); if (n) u[k] = n; } if (sum(u)) send(w, c, { k: 'site', i: s.id }, u, { mode: 'gar' }); break; } }
  // 占着王座就一直增援，兵多的守得久
  { const th = w.sites[4]; if (th.owner === c.id && sum(th.gar || {}) < hs * .5 && out(w, c.id).length < slots(c) && !out(w, c.id).some(m => m.mode === 'gar' && m.to.i === 4 && !m.home)) { const u = {}; for (const k of ['s', 'h', 'b', 'm']) { const n = Math.floor((c.u[k] || 0) * .5); if (n) u[k] = n; } if (sum(u) > 20) send(w, c, { k: 'site', i: 4 }, u, { mode: 'gar' }); } }
  // 出兵
  while (out(w, c.id).length < slots(c)) { if (!attack(w, c, rnd)) break; }
}
const nodesOf = (w, c) => w.sites.filter(s => s.type === 'node' && s.owner === c.id);
// 电脑下一个想盖的建筑
function nextBuild(w, c) {
  const to = c.lv.hall + 1, q = HALL_REQ[to] || {};
  if (c.lv.hall < HALL_MAX) { for (const k in q) if (!isF(k) && c.lv[k] < Math.min(q[k], lvMax(c, k))) return k; if (!c.lv.bar) return 'bar'; { const L = NB_LIKE[c.race] || NB_LIKE.human; for (let i = 0; i < nbCap(c); i++) if (lvOf(c, L[i]) < Math.floor(c.lv.hall * .55) && !cost(L[i], lvOf(c, L[i]) + 1, c).some(v => v > cap(c))) return L[i]; } if (cost('hall', to, c).some(v => v > cap(c))) return 'store'; if (Object.keys(q).every(k => c.lv[k] >= q[k])) return 'hall'; }
  const l = ['bar', 'spec', 'store', 'wall', 'mkt', ...NB.filter(k => lvOf(c, k))].filter(k => c.lv[k] < lvMax(c, k)).sort((a, b) => c.lv[a] - c.lv[b]); return l[0] || null;
}
function pick(c, u) { const t = Math.max(1, (u.s || 0) + (u.h || 0) + (u.b || 0)); if (c.lv.hall >= 5 && (u.x || 0) < t * .08) return 'x'; return ['s', 'h', 'b'].map((k, j) => [k, (u[k] || 0) / t - LIKE[c.race][j]]).sort((a, b) => a[1] - b[1])[0][0]; }
// 按敌方兵种挑最合适的兵，直到够用
function muster(w, c, to, margin, keep, gen, sac) {
  const d = defSide(w, to), f = share(d.side), av = Object.assign({}, c.u); const ord = [...UK, 'm'].filter(k => av[k]).map(k => { const cl = k === 'm' ? mercs(c.merc)[0].k : k; return [k, k === 'x' ? (d.wall > .05 ? .5 : -9) : 1 + (BEATS[cl] ? COUNTER * f[BEATS[cl]] : 0)]; }).sort((a, b) => b[1] - a[1]);
  let left = Math.max(0, Math.floor(sum(av) - keep * sum(allUnits(w, c)))); const u = {}, fo = to.k === 'city' ? target(w, to) : (target(w, to).owner >= 0 ? w.cities[target(w, to).owner] : null), mir = has(fo, 'y_mir') ? 2 : 1; const ok = () => { const p = battle(atkSide(c, u, gen, sac, null, c.race === 'sea' ? eta(w, c, to, u, gen) : w.t), d.side, d.wall, d.base); return p.A > p.D * margin * mir; };
  for (const [k, v] of ord) { if (v < 0) continue; const m = Math.min(av[k], k === 'x' ? Math.ceil(sum(av) * .1) : 1e9); let n = 0; const st = Math.max(1, Math.ceil(m / 12)); while (n < m && left > 0) { const q = Math.min(st, m - n, left); n += q; left -= q; u[k] = n; if (ok()) return u; } } return null;
}
function attack(w, c, rnd) {
  const going = new Set(out(w, c.id).map(m => m.to.k + m.to.i)); let best = null; const full = nodes(w, c.id) >= siteCap(c), hasPass = has(c, 'b_tun') || w.sites.some(s => s.type === 'pass' && s.owner === c.id), keep = c.lv.hall < 5 ? .15 : c.lv.hall >= 9 ? .7 : .35;
  const gr = id => (c.grudge[id] || 0) * (w.ez && w.ez < .8 && !w.cities[id].ai ? .5 : 1);   // 轻松难度没那么记仇
  const late = w.t > SIEGE_T && !(w.ez && w.ez < .8);
  const tryT = (to, val, margin, kp) => { if (going.has(to.k + to.i) || held(w, c.id, to)) return; const t = target(w, to); if (needPass(w, c.id, t)) return; const sac = c.race === 'demon' && (t.type === 'pass' || t.type === 'throne' || to.k === 'city') ? .12 : 0; const s = val / (3 + dist(c, t)); if (best && s <= best.s) return; const gen = genBest(w, c, to); const u = muster(w, c, to, margin, t.type === 'throne' ? .05 : t.type === 'pass' ? .4 : kp != null ? kp : keep, gen, sac); if (u && t.type === 'throne') for (const k of [...UK, 'm']) if (c.u[k]) u[k] = Math.max(u[k] || 0, Math.floor(c.u[k] * .55)); if (u) best = { s, to, u, sac, gen, stay: t.type === 'pass' || t.type === 'throne' || !!t.town }; };
  for (const s of w.sites) { const to = { k: 'site', i: s.id }; if (s.owner === c.id) continue; if (s.type === 'camp') { const mt = s.met > w.t; if (s.boss) { if (s.back <= w.t && c.lv.hall >= 10 && dist(c, s) < 45 && rnd() < .3) tryT(to, (c.tro || {})[s.boss] ? 260 : 900, 1.35); continue; } if (s.back <= w.t && dist(c, s) < (mt ? 30 : 18)) tryT(to, (mt ? 50 : 9) * s.lv, mt ? 1.5 : 2.2); } else if (s.type === 'throne') { const co = coOn(w) >= 0; if (!(s.safe > w.t) && (co || rnd() < .3)) tryT(to, 900, co ? 1.05 : 1.15); } else if (s.type === 'pass') { if (!hasPass && c.lv.hall >= 5 && !(s.safe > w.t) && (s.owner < 0 || rnd() < .1)) tryT(to, 160, 1.2); } else if (s.town && s.owner >= 0) { if (c.lv.hall >= 9 && dist(c, s) < 27 && rnd() < .25) tryT(to, 45 + 14 * towns(w, s.owner).length, 1.3); } else { const g = s.owner >= 0 ? gr(s.owner) : 0; if (!full && (s.owner < 0 || rnd() < .15 + Math.min(.3, g * .06)) && dist(c, s) < 24) tryT(to, s.owner >= 0 ? 10 * s.lv + g * 3 : 16 * s.lv, 2); } }
  if (c.lv.hall >= 5) for (const o of w.cities) if (o !== c && !o.dead && o.shield <= w.t && dist(c, o) < (late ? 36 : 27)) { const g = gr(o.id), hn = late ? ((c.hit || {})[o.id] || []).filter(x => x > w.t - 86400).length : 0;
    // 过了 6 小时：不时挑附近兵少的主城打，打破过一次的会再来（轻松难度不会）
    if (late && rnd() < (w.ez > 1 ? .16 : .1) + hn * .12) tryT({ k: 'city', i: o.id }, 95 + g * 10 + hn * 60, 1.2, .4);
    if (rnd() < (o.riot || evAt(w, 'quake', o) ? .25 : 0) + RAID[c.race] * .25 + Math.min(.4, g * .15)) tryT({ k: 'city', i: o.id }, g >= 3 ? 90 + g * 14 : 25 + g * 6, g >= 3 ? 1.15 : 1.35); }
  if (!best) return false; const e = send(w, c, best.to, best.u, { gen: best.gen, sac: best.sac, stay: best.stay }); if (!e && best.to.k === 'city') c.grudge[best.to.i] = Math.max(0, (c.grudge[best.to.i] || 0) - 1); if (!e && best.to.k === 'city' && best.to.i === 0 && (c.grudge[0] || 0) >= 1) say(w, c, 'come'); return !e;
}
const might = (w, c) => { const u = allUnits(w, c); return Math.round([...UK, 'm'].reduce((a, k) => a + (u[k] || 0) * uP(c, k), 0)); };
root.G = { SIEGE_T, goSecs, ELIM_N, ELIM_SAFE, elim, alive, healAllN, healAllWhy, healAll, retypeCost, retypeSecs, retypeWhy, retype, razeTownBack, razeTown, GUARD, JOB3_AT, jobOf, jobN, jobCap, redirWhy, redirect, ruinOf, merWhy, merBuy, fixRuin, MER_T, startU, SHD_T, shdFree, shdWhy, shdOn, NB, NB_AT, FREE_AT, FREE_WAIT, FREE_ADD, lvOf, nbCap, nbUsed, freeCap, fixNb, razeWhy, raze, freeN, plant, MIS, misCap, misSecs, misXp, misGain, misWhy, misGo, bedCap, bedN, healCost, healSecs, healWhy, heal, TAC, tacOf, tacWhy, tacSet, vaultOf, towDef, ALT, altWait, altCost, altWhy, altCast, buffOn, REG, regAt, regMul, TRO, BOSS_LOOT, roadMul, isBase, met, wishAns, ASK_T, WISH_NO, WISH_BAD, useMap, townMax, giftFav, wishOf, wishWhy, wishGive, WISH_FAV, beastNeed, evAt, evStart, FAV_AT, favOf, allied, shaky, giftCost, giftWhy, gift, allyWhy, ally, aidWhy, aid, unally, betrayWhy, coJoin, peace, truceT, truceCost, truceWhy, truce, coOn, held, TRUCE_T, EARLY, early, earlyP, SK, SK_LV, skOf, TR_MAX, TR_UP, trOf, evOf, trCost, trSecs, trWhy, trUp, evolve, PK, has, pkDue, offer, choose, mercs, sacMax, RES, RES_N, UK, CLS_N, BEATS, COUNTER, UNIT, RACE, RID, MERC, mercCap, B, SPEC_D, F, fName, F_MAX, VER, STAGE_N, SUB_N, stage, stageN, cap, isF, lvMax, cost, secs, HALL_REQ, prodAt, sum, add, GEN, GEN_AT, genBest, genLv, genV, battle, share, power, cut, N, C0, RING, inner, dist, newWorld, vision, inSight, owned, nodes, siteCap, slots, out, TOWN, TOWN_MAX, FOLD_T, towns, townOn, townCap, townNext, farmMul, farmCap, campMul, townDef, townCost, townSecs, townWhy, townBuild, townTrainWhy, townTrain, townUnitSecs, canSendFrom, pool, rates, allUnits, unitCost, unitSecs, eggRate, eggCap, tideUp, tideMul, TIDE, charm, revive, eta, upWhy, upgrade, trainWhy, train, hatch, tradeRate, trade, target, lookers, lookMax, lookWhy, lookSecs, look, marchSecs, needPass, sendWhy, send, posOf, recall, callGar, forestOn, forestDef, defSide, sacMul, atkSide, preview, label, step, run, think, muster, might, note, HOLD, BONUS, LOOT, GUARD };
if (typeof module !== 'undefined') module.exports = root.G;
})(typeof self !== 'undefined' ? self : globalThis);
