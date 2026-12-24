/* ABC vui học — PLUS: vòng phản hồi (feedback loop), gợi ý học thông minh, trợ lý AI, phân quyền nhân viên, PWA.
   Nạp cuối cùng, bọc (wrap) các hàm có sẵn, không sửa logic cũ. */
'use strict';
(function(){
const dayKey = () => TODAY();
const fold = s => String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const MENU_NAME = {learn:'Làm quen',listen:'Nghe & chọn',match:'Ghép đôi',spell:'Xếp chữ',phonics:'Chữ cái đầu',order:'Xếp câu',fill:'Điền từ',sentpic:'Nghe cả câu',challenge:'Thử thách'};
const MENU_KEYS = Object.keys(MENU_NAME);

/* ===================== 1. FEEDBACK LOOP: ghi số liệu ===================== */
function T(a){ a = a || (typeof P==='function' && ACC ? P() : null); if (!a) return null;
  const t = a.tel = a.tel || {}; t.menu = t.menu || {}; t.word = t.word || {}; t.day = t.day || {}; return t; }
let CURG = null;
const _frame = frame;
frame = function(title, total, gkey){
  CURG = {key: MENU_KEYS.includes(gkey) ? gkey : (MENU_KEYS.find(k=>MENU_NAME[k]===title) || gkey || title), t0: Date.now(), ok:0, bad:0};
  const t = T(); if (t){ const m = t.menu[CURG.key] = t.menu[CURG.key] || {runs:0,ok:0,bad:0,ms:0,up:0,mid:0,down:0}; m.runs++; save(); }
  return _frame(title, total, gkey);
};
const _mark = mark;
mark = function(id, ok){
  const t = T(); if (t){
    const w = t.word[id] = t.word[id] || {ok:0,bad:0}; ok ? w.ok++ : w.bad++;
    const d = t.day[dayKey()] = t.day[dayKey()] || {ok:0,bad:0,ms:0}; ok ? d.ok++ : d.bad++;
    if (CURG){ const m = t.menu[CURG.key]; if (m){ ok ? m.ok++ : m.bad++; } ok ? CURG.ok++ : CURG.bad++; }
  }
  return _mark(id, ok);
};
/* sau mỗi màn kết quả: hỏi bé "bài này thế nào?" và ghi lại */
function feedbackBar(){
  const g = CURG; if (!g) return null;
  const t = T(); if (t){ const d = t.day[dayKey()] = t.day[dayKey()] || {ok:0,bad:0,ms:0}; d.ms += Math.min(30*60e3, Date.now()-g.t0); const m = t.menu[g.key]; if (m) m.ms += Math.min(30*60e3, Date.now()-g.t0); save(); }
  CURG = null;
  const box = h('div',{class:'fbbar'}, h('b',{}, 'Bài vừa rồi thế nào?'));
  const row = h('div',{class:'fbrow'});
  [['up','😀','Vui'],['mid','😐','Bình thường'],['down','🙁','Khó / chán']].forEach(([k,e,l])=>row.append(h('button',{'aria-label':l,onclick:()=>{
    const tt = T(); if (tt && tt.menu[g.key]){ tt.menu[g.key][k]++; save(); }
    box.replaceChildren(h('b',{}, k==='down' ? 'Cảm ơn con! Lần sau sẽ dễ hơn nhé.' : 'Cảm ơn con!')); try{ snd('tap'); }catch(e){}
  }}, e)));
  box.append(row); return box;
}
const _resScreen = resScreen;
resScreen = function(o){ _resScreen(o); const fb = feedbackBar(), s = document.querySelector('.res2'); if (fb && s) s.append(fb); };

/* tự chỉnh độ khó: menu nào bé hay sai / chê khó thì giảm số câu và đưa từ yếu lên trước */
function acc(m){ const n = m.ok+m.bad; return n ? m.ok/n : null; }
function weakWords(a, n){
  const t = T(a); if (!t) return [];
  const g = a.grade, list = (WORDS[g]||[]).map(w=>{ const s = t.word[w.id]||{ok:0,bad:0}, b = a.box[w.id]; const tot = s.ok+s.bad;
    const score = (s.bad*2 - s.ok*.5) + (b && b.b<=1 && tot ? 2 : 0); return {w, tot, score}; })
    .filter(x=>x.tot>=1 && x.score>0).sort((x,y)=>y.score-x.score);
  return list.slice(0,n||5).map(x=>x.w);
}
const _launch = launch;
launch = function(key, pool, ctx){
  try {
    const t = T(), m = t && t.menu[key];
    if (m && (m.ok+m.bad)>=8 && pool.length>5){
      const ac = acc(m), hard = (ac!==null && ac<.55) || (m.down>=2 && m.down>m.up);
      if (hard){ const weak = new Set(weakWords(P(),8).map(w=>w.id)); pool = pool.slice().sort((x,y)=>(weak.has(y.id)?1:0)-(weak.has(x.id)?1:0)).slice(0,5); }
    }
  } catch(e){}
  return _launch(key, pool, ctx);
};

/* ===================== 2. GỢI Ý HỌC (AI cục bộ) ===================== */
function summary(a){
  const t = T(a); const d = t.day[dayKey()] || {ok:0,bad:0,ms:0}, mk = MONTH();
  let ok=0,bad=0; Object.values(t.day).forEach(x=>{ ok+=x.ok; bad+=x.bad; });
  const ms = Object.entries(t.menu).map(([k,m])=>({k,n:m.ok+m.bad,ac:acc(m),down:m.down,up:m.up})).filter(x=>x.n>=3);
  ms.sort((x,y)=>x.ac-y.ac);
  return {name:a.name, grade:a.grade, streak:a.streak, days:a.days.length, month:a.months[mk]||0, stars:a.stars||0,
    today:d, total:{ok,bad}, accAll: ok+bad ? Math.round(100*ok/(ok+bad)) : null, weakMenu: ms[0]||null, bestMenu: ms[ms.length-1]||null, weak: weakWords(a,5)};
}
function suggestCard(){
  const a = P(), t = T(a); if (!a || !t) return null;
  const s = summary(a); if (s.total.ok + s.total.bad < 5) return null;
  const parts = [];
  if (s.weak.length) parts.push('Con còn yếu '+s.weak.length+' từ: '+s.weak.slice(0,3).map(w=>w.en).join(', ')+(s.weak.length>3?'…':'')+'.');
  if (s.weakMenu && s.weakMenu.ac < .7 && s.weakMenu.k !== (s.bestMenu&&s.bestMenu.k)) parts.push('Trò "'+MENU_NAME[s.weakMenu.k]+'" cần luyện thêm.');
  if (!parts.length) parts.push('Con đang học rất tốt! Thử trò khó hơn nhé.');
  const go = () => { const pool = s.weak.length>=3 ? s.weak : null;
    if (pool) launch('listen', pool, {mission:false, again:()=>launch('listen', pool, {mission:false})}); else freePlay(); };
  return h('div',{class:'card sugg'}, h('div',{class:'sico'}, icEl('star')), h('div',{class:'stx'}, h('b',{}, 'Gợi ý cho '+a.name), h('span',{}, parts.join(' '))),
    h('button',{class:'btn sm',onclick:go}, s.weak.length>=3 ? 'Ôn ngay' : 'Chơi'));
}
const _home = home;
home = function(){ _home(); try {
  const c = suggestCard(), m = document.querySelector('.screen .mcard'); if (c && m) m.after(c);
  widget(true);
} catch(e){} };

/* ===================== 3. TRỢ LÝ AI Ở GÓC MÀN HÌNH ===================== */
const AI = {url:'', ok:false};
fetch('config.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(c=>{ if (c && c.ai && /^https:\/\//.test(c.ai.url||'')){ AI.url = c.ai.url; AI.ok = true; } }).catch(()=>{});
let HIST = [];
function lookup(q){ const n = fold(q); const all = (WORDS[cur]||[]).concat(WORDS['1']||[],WORDS['5']||[],WORDS['7']||[]);
  return all.find(w=>n.split(/[^a-z0-9']+/).includes(fold(w.en)) || (fold(w.vi).length>2 && n.includes(fold(w.vi)))); }
function localReply(q){
  const a = P(), n = fold(q), s = summary(a);
  if (/tong ket|so lieu|bao cao|tien do|hom nay|thanh tich|diem/.test(n)){
    return 'Tổng kết của '+a.name+':\n• Hôm nay: '+s.today.ok+' đúng, '+s.today.bad+' sai (~'+Math.round(s.today.ms/60e3)+' phút)\n• Đã học '+s.days+' ngày, liên tiếp '+s.streak+' ngày\n• Sao tháng này: '+s.month+' ⭐ (tổng '+s.stars+')\n• Độ chính xác chung: '+(s.accAll===null?'chưa có':s.accAll+'%')+
      (s.bestMenu?'\n• Trò giỏi nhất: '+MENU_NAME[s.bestMenu.k]:'')+(s.weakMenu&&s.weakMenu!==s.bestMenu?'\n• Cần luyện: '+MENU_NAME[s.weakMenu.k]:'')+(s.weak.length?'\n• Từ yếu: '+s.weak.map(w=>w.en).join(', '):'');
  }
  if (/tu yeu|on lai|goi y|nen hoc|hoc gi/.test(n)){
    return s.weak.length ? 'Con nên ôn: '+s.weak.map(w=>w.en+' ('+w.vi+')').join(', ')+'. Bấm nút bên dưới để ôn ngay!' : 'Chưa thấy từ nào yếu. Con cứ làm nhiệm vụ hôm nay rồi chơi thêm nhé!';
  }
  if (/\bsao\b|xep hang|thu hang/.test(n)) return 'Tháng này con có '+s.month+' ⭐. Vào mục "Xếp hạng" để xem bảng thi đua nhé!';
  if (/mat that|khuon mat|nhan vat|thay do|trang phuc/.test(n)) return 'Vào "Nhân vật của mình" ở trang chủ → chọn Trang phục, hoặc bấm "Dùng khuôn mặt thật của mình" để ghép ảnh của con.';
  if (/mat khau/.test(n)) return 'Đổi mật khẩu: Nhân vật của mình → cuối trang → Mật khẩu. Quên mật khẩu thì nhờ phụ huynh đặt lại ở Khu phụ huynh.';
  if (/noi chuyen|emma|jack|ban nuoc ngoai/.test(n)) return 'Bấm mục "Nói chuyện" ở thanh dưới để trò chuyện tiếng Anh với Emma hoặc Jack nhé!';
  if (/xin chao|chao|hello|hi\b/.test(n)) return 'Chào '+a.name+'! Con muốn hỏi nghĩa của từ, xem tổng kết hay cần gợi ý học?';
  const w = lookup(q); if (w) return '"'+w.en+'" nghĩa là "'+w.vi+'". Ví dụ: '+w.s+(w.sv?' ('+w.sv+')':'');
  return null;
}
async function aiReply(q){
  const a = P(), s = summary(a);
  const ctx = {grade:a.grade, streak:s.streak, days:s.days, month_stars:s.month, today:s.today, accuracy:s.accAll, weak_words:s.weak.map(w=>w.en), weak_menu:s.weakMenu&&MENU_NAME[s.weakMenu.k]};
  const r = await fetch(AI.url, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({messages:HIST.slice(-8), context:ctx})});
  if (!r.ok) throw new Error('ai '+r.status);
  const j = await r.json(); return String(j.reply||'').slice(0,1500);
}
function widget(show){
  let b = document.getElementById('aibtn');
  if (!b){
    b = h('button',{id:'aibtn','aria-label':'Trợ lý AI',onclick:togglePanel}, icEl('chat'));
    const p = h('div',{id:'aipanel',hidden:true,role:'dialog','aria-label':'Trợ lý ABC'},
      h('div',{class:'aih'}, h('b',{},'Trợ lý ABC 🤖'), h('button',{'aria-label':'Đóng',onclick:togglePanel},'✕')),
      h('div',{class:'aim',id:'aim'}),
      h('div',{class:'aiq',id:'aiq'}, ['Tổng kết hôm nay','Từ nào còn yếu?','Số sao của mình'].map(t=>h('button',{onclick:()=>ask(t)},t))),
      h('form',{class:'aif',onsubmit:e=>{ e.preventDefault(); const i = e.target.q; const v = i.value.trim(); i.value=''; if (v) ask(v); }}, h('input',{name:'q',placeholder:'Hỏi gì cũng được…',autocomplete:'off',maxlength:200}), h('button',{class:'btn sm',type:'submit'},'Gửi')));
    document.body.append(b, p); say0();
  }
  b.style.display = show && ACC ? '' : 'none'; if (!show || !ACC) document.getElementById('aipanel').hidden = true;
}
function addMsg(t, me, extra){ const m = document.getElementById('aim'); const d = h('div',{class:'aimsg '+(me?'me':'bot')}, t); if (extra) d.append(extra); m.append(d); m.scrollTop = m.scrollHeight; return d; }
function say0(){ addMsg('Chào con! Mình là trợ lý ABC. Con có thể hỏi nghĩa từ, xin gợi ý học hoặc xem tổng kết.', false); }
function togglePanel(){ const p = document.getElementById('aipanel'); p.hidden = !p.hidden; if (!p.hidden) p.querySelector('input').focus(); }
async function ask(q){
  addMsg(q, true); HIST.push({role:'user',content:q});
  const a = P(); if (!a) return;
  const wk = weakWords(a,5);
  let r = localReply(q), extra = null;
  if (/tu yeu|on lai|goi y|nen hoc/.test(fold(q)) && wk.length>=3) extra = h('button',{class:'btn sm',onclick:()=>{ togglePanel(); launch('listen',wk,{mission:false}); }},'Ôn ngay');
  if (r === null && AI.ok && S.admin && S.admin.aiOn){
    const d = addMsg('Đang nghĩ…', false);
    try { r = await aiReply(q); d.textContent = r; HIST.push({role:'assistant',content:r}); return; } catch(e){ d.textContent = 'Mình chưa kết nối được bộ não AI. Con thử hỏi: tổng kết, từ yếu, hoặc nghĩa của một từ nhé.'; return; }
  }
  if (r === null) r = 'Mình hiểu những câu về: tổng kết, từ yếu, số sao, nghĩa của từ (gõ từ tiếng Anh hoặc tiếng Việt). '+((AI.ok && !(S.admin&&S.admin.aiOn)) ? 'Phụ huynh có thể bật "AI nâng cao" để mình trả lời nhiều hơn.' : '');
  addMsg(r, false, extra); HIST.push({role:'assistant',content:r});
}
/* ẩn nút trợ lý khi đang chơi (màn nonav) hoặc chưa đăng nhập */
const _mount = mount;
mount = function(...n){ _mount(...n); try { const on = !!ACC && !document.querySelector('.screen.nonav, .screen.pp'); const b = document.getElementById('aibtn'); if (b) widget(on); else if (on) widget(true); } catch(e){} };

/* ===================== 4. PHÂN QUYỀN NHÂN VIÊN ===================== */
const ROLES = {owner:'Chủ (toàn quyền)', manager:'Quản lý (xem + chỉnh bé)', staff:'Nhân viên (chỉ xem)'};
let STAFF = null;
function staffLogin(){
  const msg = h('div',{class:'msg'}), u = h('input',{class:'field',placeholder:'Tên đăng nhập (chu = chủ)',autocapitalize:'none',autocomplete:'username'}), p = h('input',{class:'field',type:'password',placeholder:'Mật khẩu',autocomplete:'current-password'});
  const form = h('form',{class:'pwform'}, u, p, h('button',{class:'btn block',type:'submit'},'Đăng nhập'), msg);
  let tries = 0, lock = 0;
  form.addEventListener('submit', async e=>{ e.preventDefault(); msg.textContent='';
    if (Date.now()<lock){ msg.textContent='Thử sai nhiều lần. Đợi '+Math.ceil((lock-Date.now())/1000)+' giây.'; return; }
    const id = u.value.trim().toLowerCase(); let role = null;
    if (id==='chu'){ if (!S.admin.pw){ msg.textContent='Chủ chưa đặt mật khẩu. Vào "Khu phụ huynh" để tạo trước.'; return; } if (await hashPw('admin',p.value)===S.admin.pw) role='owner'; }
    else { const s = (S.staff||[]).find(x=>x.id===id); if (s && await hashPw('staff:'+id,p.value)===s.pw) role = s.role; }
    if (!role){ if (++tries>=5){ lock = Date.now()+30000; tries=0; } msg.textContent='Sai tên đăng nhập hoặc mật khẩu.'; return; }
    STAFF = {id, role}; adminOK = true; adminScreen(); });
  mount(h('div',{class:'screen'}, topbarEl('Nhân viên đăng nhập', loginScreen), h('p',{class:'mute'},'Dành cho nhân viên và quản lý. Chủ dùng tên "chu" và mật khẩu phụ huynh.'), form));
}
const _adminScreen = adminScreen;
adminScreen = function(c){
  _adminScreen(c);
  const scr = document.querySelector('.screen.pp'); if (!scr) return;
  const role = STAFF ? STAFF.role : 'owner';
  scr.append(statsCard());
  if (role==='owner') scr.append(staffCard());
  if (role==='staff'){ scr.prepend(h('div',{class:'ronly'},'Chế độ chỉ xem: bạn không sửa được dữ liệu.'));
    scr.querySelectorAll('input,select,textarea,button:not(.icon-btn)').forEach(el=>{ if (!el.closest('.topbar') && !el.closest('.statsc')) el.disabled = true; }); }
};
function statsCard(){
  const accs = Object.values(S.accounts), agg = {};
  accs.forEach(a=>{ const t = T(a); Object.entries(t.menu).forEach(([k,m])=>{ const x = agg[k] = agg[k] || {runs:0,ok:0,bad:0,up:0,mid:0,down:0,ms:0}; for (const f in x) x[f]+=m[f]||0; }); });
  const rows = MENU_KEYS.filter(k=>agg[k]).map(k=>{ const m = agg[k], n = m.ok+m.bad, ac = n?Math.round(100*m.ok/n):'–', fb = m.up+m.mid+m.down;
    return h('tr',{}, h('td',{},MENU_NAME[k]), h('td',{},String(m.runs)), h('td',{}, n?ac+'%':'–'), h('td',{}, fb? Math.round(100*m.up/fb)+'% 😀':'–'), h('td',{}, m.down?String(m.down):'0')); });
  const csv = () => { const L = ['menu,luot_choi,dung,sai,thich,binh_thuong,kho']; MENU_KEYS.forEach(k=>{ const m = agg[k]; if (m) L.push([MENU_NAME[k],m.runs,m.ok,m.bad,m.up,m.mid,m.down].join(',')); });
    const a = h('a',{href:URL.createObjectURL(new Blob(['\ufeff'+L.join('\n')],{type:'text/csv'})),download:'abc-so-lieu.csv'}); document.body.append(a); a.click(); a.remove(); };
  return h('div',{class:'card statsc'}, h('h3',{},'Chỉ số từng menu (vòng phản hồi)'),
    rows.length ? h('table',{class:'tel'}, h('tr',{}, ['Menu','Lượt','Đúng','Thích','Khó'].map(x=>h('th',{},x))), rows) : h('p',{class:'mute'},'Chưa có số liệu. Cho các bé chơi vài bài là có.'),
    h('p',{class:'mute',style:'font-size:14px'},'Menu có tỉ lệ đúng thấp hoặc nhiều bé chê khó sẽ tự giảm số câu và đưa từ yếu lên trước.'),
    h('button',{class:'btn soft sm',onclick:csv},'Tải số liệu (CSV)'));
}
function staffCard(){
  const msg = h('div',{class:'msg'}), nm = h('input',{class:'field',placeholder:'Tên nhân viên'}), un = h('input',{class:'field',placeholder:'Tên đăng nhập (chữ thường, không dấu)',autocapitalize:'none'}), pw = h('input',{class:'field',type:'password',placeholder:'Mật khẩu (≥ 6 ký tự)',autocomplete:'new-password'});
  const rl = h('select',{class:'field'}, ['manager','staff'].map(k=>h('option',{value:k},ROLES[k])));
  const list = (S.staff||[]).map(s=>h('div',{class:'lrow'}, h('div',{class:'lmid'}, h('b',{},s.name), h('span',{class:'mute',style:'font-size:13px'},'@'+s.id+' · '+ROLES[s.role])), h('button',{class:'btn sm soft',onclick:()=>{ if (confirm('Xoá tài khoản '+s.name+'?')){ S.staff = S.staff.filter(x=>x!==s); save(); adminScreen(); } }},'Xoá')));
  const aiOn = h('label',{class:'row',style:'gap:8px;align-items:center'}, h('input',{type:'checkbox',checked:!!S.admin.aiOn,disabled:!AI.ok,onchange:e=>{ S.admin.aiOn = e.target.checked; save(); }}), h('span',{}, 'AI nâng cao (Claude) cho trợ lý'+(AI.ok?'':' — chưa cài máy chủ, xem docs/CLAUDE-BO-NAO.md')));
  return h('div',{class:'card'}, h('h3',{},'Phân quyền nhân viên'),
    h('div',{class:'lrow'}, h('div',{class:'lmid'}, h('b',{},'Chủ'), h('span',{class:'mute',style:'font-size:13px'},'@chu · '+ROLES.owner+(S.admin.pw?'':' · chưa đặt mật khẩu'))), h('span',{class:'badge'},'dựng sẵn')),
    list, nm, un, pw, rl,
    h('button',{class:'btn block',onclick:async()=>{
      const id = un.value.trim().toLowerCase();
      if (!nm.value.trim() || !/^[a-z0-9_]{3,20}$/.test(id)) { msg.textContent='Cần tên và tên đăng nhập 3–20 ký tự a-z, 0-9.'; return; }
      if (id==='chu' || (S.staff||[]).some(x=>x.id===id) || S.accounts[id]){ msg.textContent='Tên đăng nhập đã có.'; return; }
      if (pw.value.length<6){ msg.textContent='Mật khẩu cần ít nhất 6 ký tự.'; return; }
      S.staff = S.staff||[]; S.staff.push({id, name:nm.value.trim().slice(0,40), role:rl.value, pw:await hashPw('staff:'+id, pw.value)}); save(); adminScreen(); }},'Tạo tài khoản nhân viên'),
    msg, h('hr'), aiOn);
}
/* nút "Nhân viên" ở màn chọn hồ sơ */
const _login = loginScreen;
loginScreen = function(){ STAFF = null; _login(); const f = document.querySelector('.foot2'); if (f && !f.querySelector('.stbtn')) f.append(h('button',{class:'stbtn',onclick:staffLogin}, icEl('shield'), 'Nhân viên')); };

/* ===================== 5. PWA ===================== */
if ('serviceWorker' in navigator && location.protocol==='https:' ) addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
