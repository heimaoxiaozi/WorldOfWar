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
