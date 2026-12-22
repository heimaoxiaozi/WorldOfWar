// —— 遗迹、流浪商人的面板 ——
function ruinSheet(r) { sel = { k: 'pt', x: r.x, y: r.y }; open_(() => { const q = ruinOf2(r.id); if (!q || q.done) return '<h2>遗迹</h2><p class="dim">这里已经被搜过了。</p>'; const to = { k: 'pt', x: q.x, y: q.y, ru: q.id }, y = G.lookWhy(W, to), go1 = G.lookers(W).some(m => m.to.ru === q.id); return `<div class="bh"><span class="bart"><img alt="" src="${SPR['ruin_' + q.k][0]}"></span><div><h2>遗迹</h2><p>古老的废墟。派侦察兵去搜，可能找到一箱物资、流浪的古兵、武将的兵书，或一张旧地图。</p></div></div><div class="bs"><span>距离</span><b class="num">${G.dist(me, q).toFixed(1)} 格</b></div><p class="sm dim">别家的侦察兵也会来搜，先到先得。用的是探路的侦察兵，不占出征部队。</p><button class="go wide ${y || go1 ? 'no' : ''}" ${on('ru', () => { if (go1) return; const e = G.look(W, to); if (e) return toast(e); play('scout'); close(); sel = null; save(); ui(); })}>${go1 ? '侦察兵正在路上' : y || '派侦察兵去搜'}<small class="num">${CLK}${dur(G.lookSecs(W, to))}</small></button>`; }); }
const ruinOf2 = id => G.ruinOf(W, id);
function merSheet() { open_(() => { const m = W.mer; if (!m || m.t1 <= W.t) return '<h2>流浪商人</h2><p class="dim">商人已经走了，过一阵子还会再来。</p>'; const rl = o => Object.entries(o).map(([k, v]) => RES_N[k] + ' ' + f(v)).join('、');
  return `<div class="bh"><span class="bart"><img alt="" src="${SPR.mer[0]}"></span><div><h2>流浪商人</h2><p>路过的商队，价钱比市场好。<span class="num ac">${dur(m.t1 - W.t)}</span> 后离开。</p></div></div>` + m.o.map((o, i) => { const y = G.merWhy(W, me, i); return `<div class="act"><button class="${y ? 'no' : 'go'}" ${on('mb' + i, () => { const e = G.merBuy(W, me, i); did(e, e ? '' : '成交'); if (!e) play('coin', .7); })}>${o.n ? '买' : '卖完了'}</button><div class="sm"><div>付 ${rl(o.g)}</div><div class="ok">得 ${o.r ? rl(o.r) : f(Object.values(o.u)[0]) + ' 名' + RACE[me.race].u[Object.keys(o.u)[0]]}</div><div class="dim">${o.n ? '还剩 ' + o.n + ' 次' : ''}${y && o.n && y !== '这笔已经卖完了' ? '　' + y : ''}</div></div></div>`; }).join(''); }); }

// —— 大事记：玩的时候记下来，结算时列出 ——
let msHall = 0;
function msTick() { if (!W || !me) return; const L = W.ms = W.ms || [], add = s => { L.push({ t: W.t, s }); if (L.length > 40) L.splice(1, 1); }, h = RACE[me.race].b.hall;
  if (!L.length) add('建立' + h); for (const lv of [5, 10, 15]) if (me.lv.hall >= lv && !(W.msF || (W.msF = {}))['h' + lv]) { W.msF['h' + lv] = 1; add(h + '升到 ' + lv + ' 级'); }
  const F = W.msF = W.msF || {}, th = W.sites[4], once = (k, ok, s) => { if (!F[k] && ok) { F[k] = 1; add(s); } };
  once('win', me.st.win > 0, '打赢第一仗'); once('town', G.towns(W, 0).length > 0, '建了第一座小城'); once('pass', W.sites.some(s => s.type === 'pass' && s.owner === 0), '占领第一座关隘'); once('ruin', (me.st.ruin || 0) > 0, '第一次搜到遗迹'); once('boss', me.tro && Object.keys(me.tro).length > 0, '打败了一名首领'); once('ally', !!W.ally, '和' + (W.ally ? W.cities[W.ally.c].name : '') + '结盟');
  const o = th.owner; if (F.th !== o) { if (o >= 0) add((o === 0 ? '你' : W.cities[o].name) + '占领了古王座'); else if (F.th != null && F.th >= 0) add('古王座空了出来'); F.th = o; } }
setInterval(() => { try { if (W && !W.over) msTick(); } catch (e) { console.error(e); } }, 1000);

// —— 结算画面 ——
function endSheet() { const o = W.cities[W.over.o], st = me.st, rk = W.cities.map(c => [c, G.might ? G.might(W, c) : 0]).sort((a, b) => b[1] - a[1]), my = rk.findIndex(q => q[0] === me) + 1, win = W.over.o === 0;
  let best = null; try { const L = JSON.parse(localStorage.getItem('six-race-rec') || '[]'); if (!W.recd) { W.recd = 1; L.push({ race: me.race, win, t: W.over.t, rank: my, n: W.cities.length, at: Date.now() }); localStorage.setItem('six-race-rec', JSON.stringify(L.slice(-30))); } const w2 = L.filter(q => q.win); best = { n: L.length, w: w2.length, f: w2.length ? Math.min(...w2.map(q => q.t)) : 0 }; } catch (e) {}
  const S = [['用时', dur(W.over.t)], ['名次', my + ' / ' + W.cities.length], ['打赢', f(st.win || 0) + ' 场'], ['完胜', f(st.clean || 0) + ' 场'], ['打输', f(st.lose || 0) + ' 场'], ['击杀', f(st.kill || 0)], ['损兵', f(st.lost || 0)], [RACE[me.race].b.hall, me.lv.hall + ' 级'], ['占地', G.owned(W, 0).length + ' 处'], ['遗迹', f(st.ruin || 0) + ' 处']];
  open_(() => `<div class="end ${win ? 'ok' : ''}"><small>${win ? '胜利' : '这一局结束了'}</small><h2>${W.over.dead ? '你被' + esc(o.name) + '灭掉了' : win ? '你成为大陆之主' : esc(o.name) + ' 夺得天下'}</h2><p class="dim">${W.over.dead ? '24 小时内主城被攻破 ' + G.ELIM_N + ' 次' : W.over.all ? (win ? '灭掉了所有对手' : RACE[o.race].n + '灭掉了所有对手') : win ? '守满古王座 ' + G.HOLD + ' 小时' : RACE[o.race].n + '守满了古王座'}</p></div>
  <div class="eg">${S.map(([a, b]) => `<div><small>${a}</small><b class="num">${b}</b></div>`).join('')}</div>
  <h3 class="nh">大事记</h3><div class="tl">${(W.ms || []).slice(-12).map(m => `<div><span class="num dim">${dur(m.t)}</span>${esc(m.s)}</div>`).join('') || '<p class="dim sm">没有记录</p>'}</div>
  <h3 class="nh">各家排名</h3><div class="tl">${rk.slice(0, 8).map(([c, p], i) => `<div class="${c === me ? 'ac' : ''}"><span class="num dim">${i + 1}</span>${esc(c.name)} <small class="dim">${RACE[c.race].n}</small><b class="num" style="margin-left:auto">${f(p)}</b></div>`).join('')}</div>
  ${best ? `<p class="sm dim" style="text-align:center;margin-top:12px">一共玩了 ${best.n} 局，赢了 ${best.w} 局${best.f ? '，最快 ' + dur(best.f) + ' 获胜' : ''}</p>` : ''}
  <button class="go wide" style="margin-top:10px" ${on('again', () => { try { localStorage.removeItem(KEY); } catch (e) {} W = null; close(); pick(); })}>再来一局</button><button class="wide" style="margin-top:8px" ${on('keep', close)}>继续看看</button>`); }

// —— 自动备份：每 10 分钟存一份，另留一份一小时以前的 ——
let bkAt = 0;
function backup(s) { const n = Date.now(); if (n - bkAt < 600e3) return; bkAt = n; try { const b1 = JSON.parse(localStorage.getItem(KEY + '.b1') || 'null'); if (b1 && n - b1.at > 3600e3) localStorage.setItem(KEY + '.b2', JSON.stringify(b1)); localStorage.setItem(KEY + '.b1', JSON.stringify({ at: n, s })); } catch (e) { try { localStorage.removeItem(KEY + '.b2'); } catch (e2) {} } }
const backups = () => ['.b1', '.b2'].map(k => { try { return JSON.parse(localStorage.getItem(KEY + k) || 'null'); } catch (e) { return null; } }).filter(Boolean);

// —— 反馈：声音和小特效 ——  每半秒比一次前后状态，有变化才响一下/闪一下；同类声音有最短间隔，不会吵
let FX0 = null; const FXB = {}, FXS = new Map(), FXL = (window.FXL = []), pf = (k, ...a) => { FXL.push(k); if (FXL.length > 20) FXL.shift(); play(k, ...a); };
function fxTick() { if (!W || !me || W.over && FX0) return; const now = performance.now(), my = W.marches.filter(m => m.o === 0 && !m.dead), st = { lv: Object.assign({}, me.lv), tr: !!me.train, hl: !!me.heal, sh: me.shield || 0, home: new Map(my.filter(m => m.home).map(m => [m.id, m])), own: new Set(G.owned(W, 0).map(s => s.id)), th: W.sites[4] && W.sites[4].owner, dead: W.cities.filter(c => c.dead).length, W };
  const o = FX0; FX0 = st; if (!o || o.W !== W) return;
  for (const k in st.lv) if (st.lv[k] > (o.lv[k] || 0)) FXB[k] = now;
  if (o.tr && !st.tr || o.hl && !st.hl) pf('ready', .9, 1, 1);
  if (st.sh > o.sh + 600) { pf('shield', .8, 1, 2); FXS.set(me, { k: 'sh', at: now }); }
  let back = 0, loot = 0; for (const [id, m] of o.home) if (!st.home.has(id) && W.t >= m.t1 - 1) { back++; if (m.loot && RES.some(r => m.loot[r] > 0)) loot++; const t = m.hs != null ? W.sites[m.hs] : me; FXS.set(t, { k: 'home', at: now }); }
  if (back) { pf('home', .8, 1, 1.5); if (loot) setTimeout(() => pf('loot', .9, 1, 1), 420); }
  for (const id of st.own) if (!o.own.has(id)) { const s = W.sites[id]; FXS.set(s, { k: 'flag', at: now }); pf('flag', .9, 1, 1); }
  if (st.th === 0 && o.th !== 0 || st.dead > o.dead) pf('bell', .9, 1, 5);
  for (const [k, v] of FXS) if (now - v.at > 1600) FXS.delete(k); }
// 城里升级完成：建筑底下一圈金光往外扩，几点火星往上飘（约 1 秒）
function upFx(x, y, h, w, p) { const c = X, a = 1 - p, r = Math.max(40, w * .55) * (.6 + p * .7); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,210,120,${a * .9})`; c.lineWidth = 3 * a + 1; const gy = y - h * .1; c.beginPath(); c.ellipse(x, gy, r, r * .34, 0, 0, 7); c.stroke(); glow(c, '#ffcf70', x, y - h * .45, Math.max(50, w * .6), a * .45); c.fillStyle = `rgba(255,226,160,${a})`; for (let i = 0; i < 9; i++) { const g = i * 2.4, d = r * (.35 + .5 * ((i * 37) % 10) / 10); c.beginPath(); c.arc(x + Math.cos(g) * d, gy - p * h * (.5 + ((i * 53) % 10) / 20) + Math.sin(g) * d * .3, 2.2 * a + .6, 0, 7); c.fill(); } c.restore(); }
// 地图：护罩开启的涟漪、占领资源点的光环、部队回城的尘土
function mapFx(f, x, y, h, z, hz, now) { const p = Math.min(1, (now - f.at) / 1500), a = 1 - p, c = X; c.save();
  if (f.k === 'sh') { c.strokeStyle = `rgba(190,235,255,${a * .9})`; c.lineWidth = 2.5; for (let i = 0; i < 2; i++) { const q = Math.min(1, p * 1.4 - i * .25); if (q <= 0) continue; c.globalAlpha = 1 - q; c.beginPath(); c.ellipse(x, y - hz * .35, z * (1 + q * 1.3), hz * (1 + q * 1.3), 0, 0, 7); c.stroke(); } }
  else if (f.k === 'flag') { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,214,120,${a})`; c.lineWidth = 3 * a + .5; const cy = y - h * .22; c.beginPath(); c.ellipse(x, cy, z * (.55 + p * 1.1), z * (.55 + p * 1.1) * .5, 0, 0, 7); c.stroke(); glow(c, '#ffd27a', x, cy - h * .15, z * 1.1, a * .5); }
  else if (f.k === 'home') { c.fillStyle = '#b39c74'; for (let i = 0; i < 7; i++) { const g = i * .9 + 1, d = z * (.3 + p * .9); c.globalAlpha = a * .35; c.beginPath(); c.ellipse(x + Math.cos(g) * d, y - 2 - p * 8 + Math.sin(g) * d * .3, z * (.12 + p * .2), z * (.08 + p * .12), 0, 0, 7); c.fill(); } }
  c.restore(); }
