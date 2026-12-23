// —— 新手教学 ——  W.gd = { s 第几步, c 强盗营地, n 资源点 }，没有就是不在教学；W.tp = { 提示名: 1 } 碰到才教，每样只说一次
// 旧存档没有这两样，不会跳出来。只圈出要点的地方，不锁其他按钮；随时能跳过
let gdEl = null, gdT = 0, gdKey = '', tpAt = 0, tpNow = null;
const gdOn = () => !!(W && W.gd), shOpen = () => $('sheet').style.display === 'block' && !!sheetFn;
function gdStart() { W.gd = { s: 0 }; W.tp = {}; gdSite('camp'); save(); }
// 挑最近的 1 级营地 / 资源点，守军换成打得赢的骑兵（好教「枪克骑」）
function gdSite(type) { const L = W.sites.filter(s => s.type === type && s.owner < 0 && !(s.back > W.t) && !s.town && !s.boss && !G.inner(s.x, s.y)).sort((a, b) => a.lv - b.lv || G.dist(a, me) - G.dist(b, me)), s = L.filter(q => q.lv === 1).sort((a, b) => G.dist(a, me) - G.dist(b, me))[0] || L[0]; if (!s) return null; const all = { s: Math.max(4, me.u.s) }; let n = 2; for (let i = 2; i <= 8; i++) { s.g = { s: 0, h: i, b: 0, x: 0 }; if (G.preview(W, me, { k: 'site', i: s.id }, all, null, 0).clean) n = i; } s.g = { s: 0, h: n, b: 0, x: 0 }; W.gd[type === 'camp' ? 'c' : 'n'] = s.id; return s; }
const gdEnd = () => { W.gd = null; tpAt = performance.now(); save(); ui(); gdDraw(); };
const spot = k => { const h = hits.find(q => q[0] === k); if (!h) return null; const [s, ox, oy] = cityFit(), r = $('stage').getBoundingClientRect(), b = $('app').getBoundingClientRect(); return [r.left - b.left + ox + h[1] * s, r.top - b.top + oy + h[2] * s, h[3] * s, h[4] * s]; };
const mapSpot = p => { const [x, y] = sc(p.x, p.y), r = $('stage').getBoundingClientRect(), b = $('app').getBoundingClientRect(), w = Math.max(70, cam.z * 1.7); return [r.left - b.left + x - w / 2, r.top - b.top + y - w * .55, w, w * .85]; };
const elSpot = q => { const e = typeof q === 'string' ? document.querySelector(q) : q; if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(), b = $('app').getBoundingClientRect(); return [r.left - b.left - 4, r.top - b.top - 4, r.width + 8, r.height + 8]; };
const gdMarch = id => W.marches.find(m => m.o === 0 && !m.dead && m.to.k === 'site' && m.to.i === id && m.mode === 'atk');
// 带玩家去打一个点：地图 → 点它 → 进攻 → 拉兵 → 出发
function gdAtk(s, T) { const R = RACE[me.race]; if (tab !== 'map') return shOpen() ? { r: elSpot('#sheet .x'), t: '先关掉这个面板。' } : { r: elSpot('#nav [data-n=map]'), t: T[0] };
  if (!shOpen()) { if (W.gd.look !== s.id) { W.gd.look = s.id; cam.x = s.x; cam.y = s.y; cam.z = Math.max(cam.z, 52); } return { r: mapSpot(s), t: T[1] }; }
  if (elSpot('#sheet [data-a=atk]')) return { r: elSpot('#sheet [data-a=atk]'), t: T[2] };
  if ($('sendb') && S && S.to.k === 'site' && S.to.i === s.id) { const hv = have().s || 0; if (W.gd.z !== s.id) { W.gd.z = s.id; S.u = {}; setSheet(); } if ((S.u.s || 0) < hv) { const i = document.querySelector('#sheet [data-u=s]'); return { r: elSpot(i && i.closest('.u')), t: T[3] }; } return { r: elSpot('#sendb'), t: T[4] }; }
  return { r: elSpot('#sheet .x'), t: '先关掉这个面板。' }; }
// 带玩家点一座建筑再按升级
function gdBld(k, t1, t2) { if (tab !== 'city') return shOpen() ? { r: elSpot('#sheet .x'), t: '先关掉这个面板。' } : { r: elSpot('#nav [data-n=city]'), t: t1 }; if (!shOpen()) { if (pan > 5 && panTo == null) panTo = 0; return { r: spot(k), t: t1 }; } const n = G.isF(k) ? G.fName(me.race, k) : RACE[me.race].b[k], h = document.querySelector('#sheet h2'); if (!h || h.textContent.trim() !== n) return { r: elSpot('#sheet .x'), t: '先关掉这个面板。' }; return { r: elSpot('#sheet .go'), t: t2 }; }
function gdStep() { const g = W.gd, R = RACE[me.race], u = R.u.s, camp = W.sites[g.c], bar = R.b.bar, gf = G.fName(me.race, 'g');
  for (const id of [g.c, g.n]) { const m = id != null && gdMarch(id); if (m && m.t1 - W.t > 12 && g['f' + id] !== +!!m.home) { g['f' + id] = +!!m.home; m.t0 = W.t; m.t1 = W.t + 12; } }   // 教学的路程只走十几秒
  if (g.s === 0) { if (me.st.win > 0) { g.s = 1; return gdStep(); } if (gdMarch(g.c)) { g.s = 1; return gdStep(); } if (!camp || camp.back > W.t || camp.owner >= 0) { if (!gdSite('camp')) { g.s = 3; } return null; }
    return gdAtk(camp, [`城外来了一小队强盗，骑着马，全是<b>骑兵</b>。先去打一仗。<br>点<b>地图</b>。`, `这就是强盗的营地。<b>点它</b>看看。`, `先看守军是什么兵。他们全是骑兵，<b>枪兵克骑兵</b>。<br>点<b>进攻</b>。`, `${u}就是我们的枪兵。把它<b>拉到最右边</b>。`, `写着<b>完胜，不会损兵</b>。以后出发前都先看这一行。<br>点<b>出发</b>。`]); }
  if (g.s === 1) { if (me.jobF || me.lv.g > 1) { g.s = 2; if (shOpen()) close(); return gdStep(); } return gdBld('g', `部队十几秒就到。趁这时候升级<b>${gf}</b>，${me.race === 'mech' ? '造东西要用粮' : '兵要吃粮'}。`, `四种资源够了，按钮就会亮。点<b>升级</b>。`); }
  if (g.s === 2) { if (me.st.win > 0 && !fightQ.length) { g.s = 3; return gdStep(); } if (!gdMarch(g.c) && !fightQ.length) { g.s = 0; g.z = g.look = null; } return { t: '部队快到了，看着就好。', r: null, soft: 1 }; }
  if (g.s === 3) return { t: `赢了，一个兵都没死！<br>记住这三句：<b>枪克骑，骑克弓，弓克枪</b>。选对了兵，人少也能赢。`, r: null, next: '记住了', go: () => { g.s = 4; } };
  if (g.s === 4) { if (me.lv.bar || me.jobB) { g.s = 5; if (shOpen()) close(); gdSite('node'); return null; } return gdBld('bar', `想要更多兵，先盖<b>${bar}</b>。`, `点<b>建造</b>。`); }
  if (g.s === 5) { const s = W.sites[g.n]; if (!s || G.owned(W, 0).length) { g.s = 6; return null; } if (gdMarch(s.id)) return { t: '占下来之后，这块地每小时都会送资源回家。', r: null, soft: 1 }; if (s.owner > 0 || s.back > W.t) { gdSite('node'); return null; } if (!(me.u.s > 0)) return { t: '等部队回城，十几秒就好。', r: null, soft: 1 };
    return gdAtk(s, [`最后一件事：去占一块地。点<b>地图</b>。`, `这块地没人管。<b>点它</b>。`, `守军也是骑兵，还是用枪兵。点<b>进攻</b>。`, `把<b>${u}</b>拉到最右边。`, `点<b>出发</b>。`]); }
  return { t: `基本的都会了。接下来跟着城里下面的<b>任务</b>走，每完成一个都有资源拿。<br>其他的，碰到了我再告诉你。`, r: null, next: '开始吧', go: gdEnd }; }
// 碰到才教
function tipFind() { const T = W.tp, nx = (k, t, r, o) => ({ k, t, r, ...o }), inc = W.marches.find(m => m.o > 0 && !m.home && m.mode === 'atk' && (me.race === 'elf' || G.inSight(W, G.posOf(W, m))) && (m.to.k === 'city' ? m.to.i === 0 : W.sites[m.to.i].owner === 0));
  if (!T.shd && inc && inc.to.k === 'city') return nx('shd', '有人来打你了！点<b>盾牌</b>，每天可以免费开一次 8 小时的护罩。', () => elSpot('#shd'));
  if (!T.site && inc && inc.to.k === 'site') return nx('site', '有人来抢你占的地。护罩只保护主城，这里要<b>派兵驻守</b>：到地图点那块地，选「派兵驻守」。', () => elSpot('#nav [data-n=map]'));
  if (tab === 'city' && !T.east && me.lv.hall >= 2 && pan < 5 && !$('ew').hidden) return nx('east', '旁边开了<b>东区</b>，可以盖六种新建筑。点这里，或者用手指左右拖。', () => elSpot('#ew'));
  if (!T.met && W.t > 900 && W.cities.some(c => c.ai && G.met(W, c))) { const c = W.cities.find(c => c.ai && G.met(W, c)); return nx('met', `我们认识了<b>${esc(c.name)}</b>（${RACE[c.race].n}）。送礼、停战、结盟，都在<b>武将</b>页的「各家关系」。`, () => elSpot('#nav [data-n=gen]')); }
  if (!T.ruin && tab === 'map' && (W.ruins || []).some(r => !r.done && W.seen[r.x + r.y * N] && G.dist(r, me) < 12)) return nx('ruin', '地图上的<b>遗迹</b>可以派侦察兵去搜，会找到资源、古兵或兵书。别家也会来抢，先到先得。', () => null);
  if (!T.mer && W.mer && W.mer.t1 > W.t) return nx('mer', '<b>流浪商人</b>来了，就在城外，停留 2 小时。去地图点他，价钱比市场好。', () => elSpot('#nav [data-n=map]'));
  if (!T.town && me.lv.hall >= 7) return nx('town', '可以建<b>小城</b>了。到地图点自己占下的 2 级以上资源点，选「建小城」。', () => elSpot('#nav [data-n=map]'));
  if (!T.pass && me.lv.hall >= 6) return nx('pass', '变强了。下一个大目标是<b>关隘</b>：占到一座，才能进内圈抢古王座。', () => elSpot('#nav [data-n=map]'));
  return null; }
function gdDraw() { const el = $('gd'); if (!W || $('pick').style.display !== 'none' || FR || W.over || ($('news') || {}).innerHTML || !gdOn() && !W.tp) { el.innerHTML = ''; gdKey = ''; return; }
  let q = null, tip = 0; if (gdOn()) q = gdStep(); else { const n = performance.now(); if (tpNow && W.tp[tpNow.k]) tpNow = null; if (!tpNow && !shOpen() && n - tpAt > 12000 && (tab === 'city' || tab === 'map')) tpNow = tipFind(); if (tpNow && !shOpen() && (tab === 'city' || tab === 'map')) { const c = tpNow; tip = 1; q = { t: c.t, r: c.r(), next: '知道了', go: () => { W.tp[c.k] = 1; tpNow = null; tpAt = performance.now(); save(); } }; } }
  if (!q) { if (el.innerHTML) el.innerHTML = ''; gdKey = ''; return; }
  const key = own(q.t) + (q.next || '') + tip; if (key !== gdKey) { gdKey = key; const d = G.GEN[me.race][0], im = SPR[me.race + '_g1']; el.innerHTML = `<div class="gh"></div><div class="gs1${im ? '' : ' np'}">${im ? `<img alt="" src="${im[0]}">` : ''}<small>${esc(d.n)}</small><div>${own(q.t)}</div>${q.next ? `<button class="go" id="gdn">${q.next}</button>` : ''}${tip ? '' : '<button id="gds">跳过教学</button>'}</div>`; if (q.next) $('gdn').onclick = () => { play('open', .6); $('gdn') && q.go(); gdKey = ''; gdDraw(); }; if ($('gds')) $('gds').onclick = gdEnd; }
  const h = el.firstChild, b = el.children[1], H = $('app').clientHeight, r = q.r; h.className = 'gh' + (r ? '' : ' no') + (tip || q.soft ? ' lt' : ''); h.style.display = !r && (tip || q.soft) ? 'none' : ''; if (r) { h.style.left = r[0] + 'px'; h.style.top = r[1] + 'px'; h.style.width = r[2] + 'px'; h.style.height = r[3] + 'px'; }
  const bh = b.offsetHeight; let y = r ? (r[1] + r[3] / 2 > H * .5 ? r[1] - bh - 40 : r[1] + r[3] + 40) : q.soft ? H - bh - 150 : H * .38; if (shOpen()) { const st = $('sheet').getBoundingClientRect().top - $('app').getBoundingClientRect().top; y = r && r[1] > st + bh + 90 && st < bh + 50 ? 50 : Math.max(50, st - bh - 10); if (r && y + bh > r[1] - 6 && y < r[1] + r[3]) y = r[1] - bh - 14; } b.style.top = Math.max(38, Math.min(H - bh - 74, y)) + 'px'; }
setInterval(() => { try { gdDraw(); } catch (e) { console.error(e); } }, 200);
