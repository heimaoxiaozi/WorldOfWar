// —— 声音 ——（音效全是 CC0；网站版另外放 art/snd.js、art/mus.js，开始玩才下载）
const SO = (() => { try { return Object.assign({ s: 1, m: 1 }, JSON.parse(localStorage.getItem('six-race-snd') || '{}')); } catch (e) { return { s: 1, m: 1 }; } })();
let AC = null, sg = null, mg = null, mus = null, musN = '', musW = '', live = 0; const BF = {}, sLast = {};
const b64 = s => { const a = atob(s), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return u; };
function sndInit() { if (AC) { if (AC.state === 'suspended' && !document.hidden) AC.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); sg = AC.createGain(); mg = AC.createGain(); sg.connect(AC.destination); mg.connect(AC.destination); sndVol(); sndLoad('snd', 'tap', sndDecode); }
function sndVol() { if (!AC) return; sg.gain.value = SO.s ? .9 : 0; mg.gain.value = SO.m ? .34 : 0; if (mus) SO.m && !document.hidden ? mus.play().catch(() => {}) : mus.pause(); }
function sndLoad(f, key, cb) { if (AUD[key]) return cb(); const A = window.ART; if (!A || !A[f]) return; const s = document.createElement('script'); s.src = 'art/' + f + '.js?v=' + A[f]; s.onload = cb; s.onerror = () => { s.remove(); setTimeout(() => sndLoad(f, key, cb), 6000); }; document.head.appendChild(s); }
function sndDecode() { for (const k in AUD) if (!k.startsWith('m_')) { const d = AUD[k]; delete AUD[k]; try { AC.decodeAudioData(b64(d).buffer, b => BF[k] = b, () => {}); } catch (e) {} } if (musW) music(musW); }
// 播一声：v 音量，r 音高；gap 秒内不重复；同时最多 12 声
function play(k, v = 1, r = 1, gap = .05) { if (!AC || !SO.s || document.hidden || !BF[k] || live > 12) return; const n = AC.currentTime; if (n - (sLast[k] || -9) < gap) return; sLast[k] = n; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BF[k]; s.playbackRate.value = r; g.gain.value = v; s.connect(g); g.connect(sg); live++; s.onended = () => live--; s.start(); return { stop: () => { try { g.gain.linearRampToValueAtTime(0, AC.currentTime + .4); s.stop(AC.currentTime + .45); } catch (e) {} } }; }
const anyOf = (a, v, r = .12, gap) => play(a[Math.floor(Math.random() * a.length)], v, 1 - r / 2 + Math.random() * r, gap);
function music(k) { musW = k; if (!AC || k === musN) return; sndLoad('mus', k, () => { if (musW !== k || musN === k || !AUD[k]) return; if (mus) { mus.pause(); URL.revokeObjectURL(mus.src); } musN = k; mus = new Audio(URL.createObjectURL(new Blob([b64(AUD[k])], { type: 'audio/mpeg' }))); mus.loop = true; try { AC.createMediaElementSource(mus).connect(mg); } catch (e) { mus.volume = .3; } if (SO.m && !document.hidden) mus.play().catch(() => {}); }); }
for (const e of ['pointerup', 'touchend', 'keydown']) document.addEventListener(e, sndInit, { passive: true });
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) { AC.suspend(); if (mus) mus.pause(); } else { AC.resume(); sndVol(); } });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b) play('tap', .7); }, true);
const sndSet = k => { SO[k] = SO[k] ? 0 : 1; try { localStorage.setItem('six-race-snd', JSON.stringify(SO)); } catch (e) {} sndInit(); sndVol(); };
// 升级完成、敌军来袭：每次刷新画面时比一下
let sLv = -1, sInc = 0; function sndTick(inc) { const n = Object.values(me.lv).reduce((a, b) => a + b, 0); if (sLv >= 0 && n === sLv + 1) play(me.evo ? 'perk' : 'done', .9); sLv = n; const id = inc.reduce((a, m) => Math.max(a, m.id), 0); if (id > sInc) { if (sInc >= 0) play('horn', .8, 1, 8); sInc = id; } }
