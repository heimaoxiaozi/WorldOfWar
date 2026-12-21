// —— 更新通知 ——（内容在 news.json，最新的放最前；L 每条是 [类型, 一句话, 1]，第三格写 1 = 要新开一局才有，会加标签；big:1 用中间大卡，否则底部小卡）
const NTAG = { 新增: '#46662c;color:#dcf3bb', 调整: '#7a5a22;color:#ffe5ac', 修好: '#3b4f66;color:#cfe3f7' }, nList = e => e.L.map(l => `<li><b style="background:${NTAG[l[0]]}">${l[0]}</b><span>${l[1]}${l[2] ? '<em>要开新局</em>' : ''}</span></li>`).join('') + (e.L.some(l => l[2]) ? '<li class="nw">有「要开新局」的，开新的一局才会出现。旧存档可以继续玩。</li>' : '');
const newsAll = () => NEWS.map(e => `<h3>${e.t}<small>${e.d}</small></h3><ul>${nList(e)}</ul>`).join('');
function newsPop(all) { let n = $('news'); if (n) n.remove(); const e = NEWS[0]; n = document.createElement('div'); n.id = 'news'; n.className = e.big || all ? 'big' : W ? '' : 'low';
  n.innerHTML = `<div class="nc" role="dialog" aria-label="更新通知">${all ? `<div class="nl">${newsAll()}</div>` : `${e.big && e.img ? `<div class="ni" style="background-image:url(${e.img})"></div>` : ''}<h3>${e.t}<small>${e.d}更新</small></h3>${e.p ? `<p>${e.p}</p>` : ''}<ul>${nList(e)}</ul>`}<button class="go">知道了</button>${all ? '' : '<button class="no2">看以前的更新</button>'}</div>`;
  $('app').appendChild(n); n.querySelector('.go').onclick = () => { n.remove(); newsSeen(); }; const o = n.querySelector('.no2'); if (o) o.onclick = () => newsPop(1); }
const newsSeen = () => { try { localStorage.setItem('six-race-news', NEWS[0].id); } catch (e) {} };
// 更新后第一次打开才出现；从没玩过的新玩家不打扰
function newsCheck() { let s = null, old = false; try { s = localStorage.getItem('six-race-news'); old = Object.keys(localStorage).some(k => /^six-race-v/.test(k)); } catch (e) { return; } if (s == null && !old) return newsSeen(); if (+s < NEWS[0].id) newsPop(); }
