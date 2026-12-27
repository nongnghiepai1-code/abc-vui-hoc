/* ABC vui học — ĐẤU TRƯỜNG NÂNG CAO.
   Khu học khó hơn nhiệm vụ hằng ngày, kiếm thêm sao (tối đa ADV_CAP sao mỗi ngày, tách riêng với nhiệm vụ và chơi tự do).
   4 trò: Chạy đua 60 giây · Thám tử nghe-gõ · Câu nào đúng? · Đại chiến Trùm cuối.
   Dùng lại từ, câu và giọng đọc thu sẵn của lớp đang học; không cần dữ liệu mới. */
'use strict';
(function(){
const ADV_CAP = 40;
const MODES = [
  {k:'sprint', n:'Chạy đua 60 giây', e:'⚡', d:'Trả lời thật nhanh. Combo càng dài, điểm càng lớn!', c:'#FF9F1C,#FF5E5B'},
  {k:'dict',   n:'Thám tử nghe – gõ', e:'🎧', d:'Nghe rồi tự gõ lại. Không có đáp án để chọn.', c:'#4D96FF,#6A4CFF'},
  {k:'find',   n:'Câu nào đúng?', e:'🔎', d:'Tìm câu đúng giữa các câu bị xáo trộn.', c:'#2FBF8F,#1B9AAA'},
  {k:'boss',   n:'Đại chiến Trùm cuối', e:'👹', d:'3 trái tim, đánh bại Trùm bằng những câu hỏi khó nhất.', c:'#B05CFF,#E0408F'}
];
const RANKS = [[0,'Tập sự','🌱'],[150,'Chiến binh','⚔️'],[500,'Cao thủ','🥋'],[1200,'Bậc thầy','🧙'],[2500,'Huyền thoại','👑']];
const BOSSES = ['👹','🐉','🦖','🤖','👾','🧟'];
const rnd = n => Math.floor(Math.random()*n);
const pickOne = a => a[rnd(a.length)];
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim();
function lev(a, b){ const m = a.length, n = b.length, d = Array.from({length:m+1}, (_,i)=>[i].concat(Array(n).fill(0))); for (let j=1;j<=n;j++) d[0][j] = j;
  for (let i=1;i<=m;i++) for (let j=1;j<=n;j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[m][n]; }

/* ---------- dữ liệu hồ sơ ---------- */
function A(){ const p = P(); p.adv = p.adv || {pts:0, best:{}, plays:0}; return p.adv; }
function dayState(){ const a = A(), t = TODAY(); if (!a.day || a.day.date !== t) a.day = {date:t, stars:0, first:{}}; return a.day; }
const todayMode = () => MODES[dayNum(TODAY()) % MODES.length].k;
function rankOf(pts){ let i = 0; RANKS.forEach((r,k)=>{ if (pts >= r[0]) i = k; }); return {i, r:RANKS[i], next:RANKS[i+1]}; }
function award(n, mode, pts){
  const a = A(), day = dayState(); let bonus = 0;
  if (n > 0 && !day.first[mode]){ day.first[mode] = 1; bonus = 2; }
  let x = n; if (n > 0 && todayMode() === mode) x = Math.round(n*1.5);
  const want = x + bonus, room = Math.max(0, ADV_CAP - day.stars), got = Math.min(want, room);
  day.stars += got; a.plays++; a.pts += Math.max(0, pts||0);
  const rec = (a.best[mode]||0) < pts; if (rec) a.best[mode] = pts;
  if (got > 0) addStars(got, true); else save();
  return {got, bonus, capped: got < want, rec, x};
}

/* ---------- kho từ + sinh câu hỏi ---------- */
const lowerSeen = new Set();
function corpus(){ if (lowerSeen.size) return; Object.values(WORDS).forEach(l=>l.forEach(w=>{ (w.s||'').split(/\s+/).forEach(t=>{ const c = t.replace(/[^A-Za-z']/g,''); if (c && c === c.toLowerCase()) lowerSeen.add(c); }); })); }
function words(){ const p = P(), all = WORDS[cur] || [], seen = all.filter(w=>p.seen.includes(w.id)); return seen.length >= 14 ? seen : all; }
function similar(w, k, key){
  const pool = (WORDS[cur]||[]).filter(x=>x.id!==w.id && (key==='em' ? x.em : true));
  const score = x => { const a = w.en.toLowerCase(), b = x.en.toLowerCase(); let s = -lev(a,b); if (a[0]===b[0]) s += 1.5; if (x.u===w.u) s += 1; if (Math.abs(a.length-b.length)<=1) s += .5; return s + Math.random()*1.2; };
  return pool.sort((x,y)=>score(y)-score(x)).slice(0, k+3).sort(()=>Math.random()-.5).slice(0, k);
}
function sentWords(){ return words().filter(w=>w.s && w.s.split(/\s+/).length>=3); }
function tokens(s){ return s.replace(/[.?!]+$/,'').split(/\s+/); }
function showS(toks, orig){
  corpus(); const first = tokens(orig)[0];
  const t = toks.map((x,i)=>{ if (i===0) return x.charAt(0).toUpperCase()+x.slice(1);
    if (x===first && x!=='I' && lowerSeen.has(x.toLowerCase()) && x.charAt(0)===x.charAt(0).toUpperCase()) return x.charAt(0).toLowerCase()+x.slice(1); return x; });
  return t.join(' ') + (/[?!]$/.test(orig) ? orig.slice(-1) : '.');
}
function corrupt(s){
  const w = tokens(s), outs = [], seen = new Set([showS(w, s)]);
  const ops = [
    () => { const i = rnd(w.length-1), c = w.slice(); [c[i],c[i+1]] = [c[i+1],c[i]]; return c; },
    () => { if (w.length<4) return null; const i = 1+rnd(w.length-2), c = w.slice(); c.splice(i,1); return c; },
    () => { const i = rnd(w.length), c = w.slice(); c.splice(i,0,w[i]); return c; },
    () => { const c = w.slice(); c.push(c.shift()); return c; },
    () => { const c = w.slice(), i = rnd(w.length-1); const x = c.splice(i,1)[0]; c.splice(Math.min(c.length, i+2),0,x); return c; }
  ];
  for (let n=0; n<30 && outs.length<3; n++){ const c = pickOne(ops)(); if (!c) continue; const t = showS(c, s); if (!seen.has(t)){ seen.add(t); outs.push(t); } }
  return outs;
}
const SP = ['👆','👇'];
/* mỗi câu hỏi: {kind:'mc'|'type', say, prompt(el), opts:[{t|em, ok}], answer, explain, big} */
const QT = {
  hear(){ const w = pickOne(words()), g1 = cur==='1' && w.em;
    const ops = g1 ? similar(w,3,'em').filter(x=>x.em) : similar(w,3);
    if (ops.length<3) return null;
    const opts = shuffle([w,...ops]).map(o=>g1 ? {em:o.em, ok:o.id===w.id} : {t:o.vi, ok:o.id===w.id});
    return {kind:'mc', say:w.en, auto:true, title:g1?'Nghe và chọn hình đúng':'Nghe và chọn nghĩa đúng', prompt:()=>h('button',{class:'advspk','aria-label':'Nghe lại',onclick:()=>say(w.en)}, icEl('vol')), opts, big:g1, explain:w.en+' = '+(g1?w.em:w.vi), w}; },
  spell(){ const w = pickOne(words()); const ops = similar(w,3); if (ops.length<3) return null;
    const opts = shuffle([w,...ops]).map(o=>({t:o.en, ok:o.id===w.id}));
    return {kind:'mc', say:w.en, auto:true, title:'Nghe và chọn từ viết đúng', prompt:()=>h('button',{class:'advspk','aria-label':'Nghe lại',onclick:()=>say(w.en)}, icEl('vol')), opts, explain:w.en+' = '+(w.vi||w.em), w}; },
  vi2en(){ const g1 = cur==='1', ws = words().filter(w=>!g1 || w.em), w = pickOne(ws); const ops = similar(w,3); if (ops.length<3) return null;
    const opts = shuffle([w,...ops]).map(o=>({t:o.en, ok:o.id===w.id}));
    return {kind:'mc', say:w.en, title:g1?'Hình này là từ nào?':'Từ tiếng Anh nào có nghĩa này?', prompt:()=>h('div',{class:'advbig'}, g1 ? w.em : w.vi), opts, explain:w.en+' = '+(g1?w.em:w.vi), w}; },
  en2vi(){ if (cur==='1') return null; const w = pickOne(words()); const ops = similar(w,3); if (ops.length<3) return null;
    const opts = shuffle([w,...ops]).map(o=>({t:o.vi, ok:o.id===w.id}));
    return {kind:'mc', say:w.en, title:'Từ này nghĩa là gì?', prompt:()=>h('div',{class:'advbig'}, w.en), opts, explain:w.en+' = '+w.vi, w}; },
  cloze(){ const cands = words().filter(w=>w.s && new RegExp('\\b'+w.en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(w.s));
    if (!cands.length) return null; const w = pickOne(cands); const ops = similar(w,3); if (ops.length<3) return null;
    const re = new RegExp('\\b'+w.en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i'), blank = w.s.replace(re,'_____');
    const opts = shuffle([w,...ops]).map(o=>({t:o.en, ok:o.id===w.id}));
    return {kind:'mc', say:w.s, title:'Điền từ còn thiếu vào câu', prompt:()=>h('div',{class:'advsent'}, blank, w.sv ? h('small',{}, w.sv) : null), opts, explain:w.s, w}; },
  find(){ const ws = sentWords(); if (!ws.length) return null; const w = pickOne(ws), bad = corrupt(w.s); if (bad.length<3) return null;
    const good = showS(tokens(w.s), w.s), opts = shuffle([good,...bad]).map(t=>({t, ok:t===good}));
    return {kind:'mc', say:w.s, title:'Câu nào đúng ngữ pháp?', prompt:()=>w.sv ? h('div',{class:'advsent'}, h('small',{style:'font-size:18px'}, 'Nghĩa: '+w.sv)) : h('div',{class:'advsent'}, h('small',{style:'font-size:18px'}, 'Chọn câu viết đúng')), opts, explain:good, w, sentence:true}; },
  type(){ const g1 = cur==='1', ws = g1 ? words().filter(w=>w.en.length<=8 && !/\s/.test(w.en)) : sentWords().filter(w=>w.s.split(/\s+/).length<=10);
    if (!ws.length) return null; const w = pickOne(ws), text = g1 ? w.en : w.s;
    return {kind:'type', say:text, auto:true, title:g1?'Nghe và gõ lại từ':'Nghe và gõ lại cả câu', answer:text, explain:text+(w.sv?'  ('+w.sv+')':''), w}; }
};
function makeQ(types){ for (let i=0;i<40;i++){ const q = QT[pickOne(types)](); if (q) return q; } return null; }

/* ---------- khung chơi chung ---------- */
let RUN = 0;
function shell(title, right){
  const token = ++RUN, stage = h('div',{class:'advstage'}), top = h('div',{class:'advtop'});
  const root = h('div',{class:'screen nonav advscr'}, h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Thoát',onclick:()=>{ RUN++; hub(); }}, icEl('x')), h('h2',{class:'advh'}, title), right||h('span',{style:'width:48px'})), top, stage);
  mount(root); return {stage, top, token, alive:()=>RUN===token && document.body.contains(root)};
}
const chip = (ic, v) => h('div',{class:'advchip'}, ic, v);
function feedback(ok, text){ const m = h('div',{class:'msg'+(ok?'':' warn'),'aria-live':'polite'}); m.textContent = text; return m; }

/* hỏi 1 câu; done({ok, tries, hint}) */
function askQ(stage, q, done, opt){
  opt = opt || {}; let locked = false, tries = 0, hintUsed = false;
  const head = [h('div',{class:'advq'}, q.title), q.kind==='mc' ? q.prompt() : null];
  if (q.kind === 'mc'){
    const msg = h('div',{class:'advmsg'});
    const btns = q.opts.map(o=>h('button',{class:'opt advopt'+(q.big?' big':''), onclick:e=>{
      if (locked) return; const b = e.currentTarget;
      if (o.ok){ locked = true; b.classList.add('right'); msg.textContent = opt.quick ? '' : q.explain; msg.className = 'advmsg good'; sfx('ok'); if (!opt.noAudio) say(q.say); setTimeout(()=>done({ok:true, tries}), opt.quick ? 450 : (q.sentence ? 2200 : 1300)); }
      else { locked = true; b.classList.add('wrong'); sfx('soft'); btns[q.opts.findIndex(x=>x.ok)].classList.add('right'); msg.textContent = 'Đáp án đúng: '+q.explain; msg.className = 'advmsg bad'; if (!opt.noAudio) setTimeout(()=>say(q.say), 300); setTimeout(()=>done({ok:false, tries:1}), opt.quick ? 1300 : 2600); }
    }}, o.em ? h('span',{class:'advem'}, o.em) : o.t));
    stage.replaceChildren(...head, h('div',{class:'advopts'+(q.big?' pic':'')}, btns), msg);
    if (q.auto) setTimeout(()=>say(q.say), 250);
    return;
  }
  /* gõ lại */
  const input = h('input',{class:'advinput',type:'text',autocomplete:'off',autocapitalize:'off',autocorrect:'off',spellcheck:'false','aria-label':'Gõ câu trả lời'});
  const mask = (a, first) => a.split(' ').map((w,i)=>w.replace(/[A-Za-z0-9]/g,(c,k)=>(first && i===0 && k===0) ? c+' ' : '_ ').trim()).join('   ');
  const pat = h('div',{class:'advpat'}, mask(q.answer));
  const msg = h('div',{class:'advmsg'});
  const submit = () => {
    if (locked) return; const v = norm(input.value), ans = norm(q.answer); if (!v) return;
    const close = v === ans || (ans.length >= 5 && lev(v, ans) <= 1);
    if (close){ locked = true; input.classList.add('ok'); msg.textContent = (v===ans ? 'Chính xác! ' : 'Gần đúng, viết chuẩn là: ')+q.explain; msg.className = 'advmsg good'; sfx('ok'); setTimeout(()=>done({ok:true, tries, hint:hintUsed}), 2000); }
    else { tries++; sfx('soft'); input.classList.add('shake'); setTimeout(()=>input.classList.remove('shake'),400);
      if (tries >= 2){ locked = true; input.classList.add('bad'); msg.textContent = 'Đáp án: '+q.explain; msg.className = 'advmsg bad'; say(q.say); setTimeout(()=>done({ok:false, tries, hint:hintUsed}), 3000); }
      else { msg.textContent = 'Chưa đúng. Nghe lại thật kỹ rồi thử lần nữa nhé!'; msg.className = 'advmsg bad'; } }
  };
  input.addEventListener('keydown', e=>{ if (e.key==='Enter'){ e.preventDefault(); submit(); } });
  const hint = h('button',{class:'btn soft sm',onclick:()=>{ if (locked) return; hintUsed = true; const a = q.answer; pat.textContent = mask(a, true); hint.disabled = true; }}, '💡 Gợi ý chữ đầu');
  head.pop(); stage.replaceChildren(...head, h('div',{class:'row',style:'justify-content:center'}, h('button',{class:'advspk big','aria-label':'Nghe',onclick:()=>say(q.say)}, icEl('vol')), h('button',{class:'btn soft sm',onclick:()=>say(q.say,true)},'🐢 Nghe chậm')),
    pat, input, h('div',{class:'row',style:'justify-content:center'}, hint, h('button',{class:'btn sm',onclick:submit}, 'Kiểm tra ✓')), msg);
  setTimeout(()=>say(q.say), 250); setTimeout(()=>{ try { input.focus(); } catch(e){} }, 900);
}

/* ---------- 1. Chạy đua 60 giây ---------- */
function sprint(){
  const T = 60; let left = T, score = 0, combo = 0, best = 0, right = 0, wrong = 0, ended = false;
  const bar = h('div',{class:'advtime'}, h('i',{})), scoreEl = h('b',{}, '0'), comboEl = h('b',{}, '×1'), tEl = h('b',{}, '60');
  const S = shell('Chạy đua 60 giây', chip(icEl('flame'), comboEl));
  S.top.append(h('div',{class:'advbarrow'}, h('span',{}, '⏱ ', tEl, ' giây'), bar, h('span',{}, '🏅 ', scoreEl)));
  const types = cur==='1' ? ['hear','vi2en','spell','cloze'] : ['hear','vi2en','en2vi','spell','cloze'];
  const iv = setInterval(()=>{ if (!S.alive()){ clearInterval(iv); return; } left -= .1; if (left <= 0) return end(); tEl.textContent = Math.ceil(left); bar.firstChild.style.width = Math.max(0,left/T*100)+'%'; bar.classList.toggle('low', left<=10); }, 100);
  function end(){ if (ended) return; ended = true; clearInterval(iv); finish('sprint', {score, right, wrong, best}); }
  function next(){ if (ended || !S.alive()) return; const q = makeQ(types); askQ(S.stage, q, r=>{
    if (ended) return;
    if (r.ok){ right++; combo++; best = Math.max(best, combo); score += 10 + Math.min(combo-1,6)*3; if (combo>=5 && combo%5===0){ snd('sparkle',10); react('cheer'); } }
    else { wrong++; combo = 0; left = Math.max(0, left-4); }
    scoreEl.textContent = score; comboEl.textContent = '×'+(1+Math.floor(combo/3));
    next(); }, {quick:true, noAudio:cur!=='1' && false}); }
  next();
}

/* ---------- 2. Thám tử nghe – gõ ---------- */
function dict(){
  const N = 6; let i = 0, pts = 0, right = 0; const prog = chip(icEl('star'), h('b',{}, '0'));
  const S = shell('Thám tử nghe – gõ', prog); const bar = h('div',{class:'advtime'}, h('i',{})); S.top.append(bar);
  function next(){ if (!S.alive()) return; if (i >= N) return finish('dict', {score:pts, right, total:N});
    bar.firstChild.style.width = (i/N*100)+'%'; const q = QT.type() ; if (!q) return finish('dict', {score:pts, right, total:N});
    askQ(S.stage, q, r=>{ if (r.ok){ right++; pts += r.tries===0 ? (r.hint?2:3) : 1; } prog.lastChild.textContent = pts; i++; next(); }); }
  next();
}

/* ---------- 3. Câu nào đúng? ---------- */
function find(){
  let lives = 3, i = 0, right = 0, score = 0, combo = 0; const N = 8;
  const hearts = h('span',{class:'advhearts'}), bar = h('div',{class:'advtime'}, h('i',{})); const drawH = () => { hearts.textContent = '❤️'.repeat(lives) + '🖤'.repeat(3-lives); }; drawH();
  const S = shell('Câu nào đúng?', chip(hearts, '')); S.top.append(bar);
  function next(){ if (!S.alive()) return; if (lives <= 0 || i >= N) return finish('find', {score, right, total:N, lives});
    bar.firstChild.style.width = (i/N*100)+'%'; const q = makeQ(['find','find','cloze']);
    askQ(S.stage, q, r=>{ if (r.ok){ right++; combo++; score += 10 + Math.min(combo-1,5)*3; } else { combo = 0; lives--; drawH(); } i++; next(); }); }
  next();
}

/* ---------- 4. Đại chiến Trùm cuối ---------- */
function boss(){
  let hp = 100, lives = 3, combo = 0, dmg = 0, right = 0, asked = 0; const face = pickOne(BOSSES);
  const hearts = h('span',{class:'advhearts'}); const drawH = () => { hearts.textContent = '❤️'.repeat(lives) + '🖤'.repeat(3-lives); }; drawH();
  const S = shell('Đại chiến Trùm cuối', chip(hearts, ''));
  const bossEl = h('div',{class:'advboss'}, h('div',{class:'bface'}, face), h('div',{class:'bhp'}, h('i',{}), h('b',{}, 'Trùm 100/100')));
  S.top.append(bossEl);
  const hit = good => { const f = bossEl.querySelector('.bface'); f.classList.remove('hit','laugh'); void f.offsetWidth; f.classList.add(good?'hit':'laugh'); };
  const types = cur==='1' ? ['hear','vi2en','spell','cloze','find','type'] : ['hear','spell','vi2en','en2vi','cloze','find','find','type'];
  function setHp(){ bossEl.querySelector('.bhp i').style.width = Math.max(0,hp)+'%'; bossEl.querySelector('.bhp b').textContent = 'Trùm '+Math.max(0,hp)+'/100'; }
  function next(){ if (!S.alive()) return; if (hp <= 0 || lives <= 0) return finish('boss', {win:hp<=0, lives, dmg, right, asked, face, score:dmg*2+lives*10});
    const q = makeQ(asked>=3 && asked%3===2 ? ['find','cloze','type'] : types); asked++;
    askQ(S.stage, q, r=>{ if (r.ok){ right++; combo++; const d = combo>=3 ? 15 : 10; hp -= d; dmg += d; hit(true); snd('pop'); if (combo===3) react('cheer'); }
      else { combo = 0; lives--; drawH(); hit(false); } setHp(); next(); }); }
  next();
}

/* ---------- kết quả ---------- */
function finish(mode, r){
  if (!P()) return;
  let st, stars, title, lead, score, lbl, pts;
  if (mode==='sprint'){ pts = r.score; stars = r.score>=20 ? Math.min(8, Math.max(1, Math.floor(r.score/40))) : 0; score = r.score; lbl = 'điểm ('+r.right+' câu đúng, combo cao nhất '+r.best+')'; title = r.score>=240 ? 'Tốc độ ánh sáng!' : r.score>=120 ? 'Nhanh lắm!' : 'Hết giờ rồi!'; }
  else if (mode==='dict'){ pts = r.score*4; stars = Math.round(r.score/3); score = r.right+'/'+r.total; lbl = 'câu gõ đúng'; title = r.right>=r.total ? 'Thám tử thiên tài!' : r.right>=4 ? 'Tai rất thính!' : 'Cố lên thám tử!'; }
  else if (mode==='find'){ pts = r.score; stars = Math.floor(r.right/2) + (r.right===r.total ? 1 : 0); score = r.right+'/'+r.total; lbl = 'câu đúng'; title = r.right===r.total ? 'Mắt đại bàng!' : r.lives<=0 ? 'Hết tim rồi!' : 'Giỏi lắm!'; }
  else { pts = r.score; stars = r.win ? 6 + r.lives : Math.floor(r.dmg/30); score = r.win ? 'Thắng!' : r.dmg+'/100'; lbl = r.win ? 'đã hạ Trùm' : 'sát thương lên Trùm'; title = r.win ? 'Đã đánh bại Trùm '+r.face+'!' : 'Trùm còn mạnh quá!'; }
  const a = award(stars, mode, pts); st = stars>=5 ? 3 : stars>=2 ? 2 : 1;
  const parts = [];
  if (a.rec && pts>0) parts.push('Kỷ lục mới của con!');
  if (a.bonus) parts.push('+'+a.bonus+' sao thưởng lần đầu hôm nay.');
  if (a.x !== stars && stars>0) parts.push('Chế độ của ngày: thưởng ×1.5.');
  if (a.capped) parts.push('Hôm nay con đã gần/đủ '+ADV_CAP+' sao Đấu trường. Mai chơi tiếp nhé!');
  if (!a.got && !a.capped) parts.push('Chơi lại để kiếm sao nhé!');
  resScreen({st, earned:a.got, title, lead:parts.join(' ') || 'Chơi lại để phá kỷ lục!', score, scoreLbl:lbl,
    primary:['Chơi lại', ()=>MODEFN[mode](), 'redo'], second:['Về Đấu trường', hub, 'game']});
  if (mode==='boss' && r.win){ snd('fanfare'); setTimeout(burst,300); }
}
const MODEFN = {sprint, dict, find, boss};

/* ---------- sảnh Đấu trường ---------- */
function hub(){
  RUN++; const p = P(), a = A(), day = dayState(), rk = rankOf(a.pts), tm = todayMode();
  const pct = rk.next ? Math.min(100, Math.round((a.pts-rk.r[0])/(rk.next[0]-rk.r[0])*100)) : 100;
  mount(h('div',{class:'screen nonav advhub'},
    h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Về trang chủ',onclick:home}, icEl('left')), h('h2',{class:'advh'}, 'Đấu trường nâng cao'), h('div',{class:'chip'}, icEl('star'), String(chBalance(p)))),
    h('div',{class:'advrank'},
      h('div',{class:'advrk'}, h('span',{class:'advre'}, rk.r[2]), h('div',{}, h('b',{}, rk.r[1]), h('small',{}, a.pts+' điểm'+(rk.next ? ' · còn '+(rk.next[0]-a.pts)+' để lên '+rk.next[1]+' '+rk.next[2] : ' · cấp cao nhất!')))),
      h('div',{class:'advtime advrkbar'}, h('i',{style:'width:'+pct+'%'})),
      h('div',{class:'advrkday'}, '⭐ Hôm nay: ', h('b',{}, day.stars+'/'+ADV_CAP), ' sao Đấu trường')),
    h('p',{class:'mute',style:'text-align:center;margin:0'}, 'Khó hơn nhiệm vụ hằng ngày. Thắng càng nhiều, sao càng nhiều!'),
    h('div',{class:'advgrid'}, MODES.map(m=>h('button',{class:'advcard',style:'background:linear-gradient(135deg,'+m.c+')',onclick:()=>{ snd('start'); MODEFN[m.k](); }},
      m.k===tm ? h('span',{class:'tag'}, '×1.5 hôm nay') : null,
      h('span',{class:'ce'}, m.e), h('b',{}, m.n), h('small',{}, m.d),
      h('span',{class:'best'}, a.best[m.k] ? '🏆 Kỷ lục: '+a.best[m.k] : 'Chưa chơi'), day.first[m.k] ? null : h('span',{class:'first'}, '+2⭐ lần đầu')))),
    h('div',{class:'foot2'}, h('button',{onclick:home}, icEl('home'), 'Về trang chủ'))));
  setTimeout(()=>react('wink'), 250);
}
window.advHub = hub; window.ADV = {finish, award, QT, makeQ, MODEFN};

/* ---------- gắn vào trang chủ ---------- */
function banner(){ const p = P(), a = A(), rk = rankOf(a.pts);
  return h('button',{class:'advban',onclick:()=>{ snd('start'); hub(); }}, h('span',{class:'ae'}, '🏟️'), h('div',{}, h('b',{}, 'Đấu trường nâng cao'), h('span',{}, rk.r[2]+' '+rk.r[1]+' · Thử thách khó, kiếm thêm sao!')), h('span',{class:'chev'}, icEl('arrow'))); }
const _home = home;
home = function(){ _home(); try { const t = document.querySelector('.talkban'); if (t && !document.querySelector('.advban')) t.parentNode.insertBefore(banner(), t); } catch(e){ console.warn(e); } };
})();
