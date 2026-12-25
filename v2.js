/* ABC vui học V2: giao diện theo bộ 10 màn hình thiết kế. Nạp sau cùng, ghi đè các màn hình cũ. */
'use strict';
/* ---------- icons ---------- */
const IC = {
  home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  book:'<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z"/><path d="M12 6v14"/>',
  game:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="15.5" cy="11.5" r=".7"/><circle cx="18" cy="14" r=".7"/>',
  trophy:'<path d="M8 4h8v6a4 4 0 01-8 0z"/><path d="M8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4"/><path d="M12 14v4M8 21h8M9 18h6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  checkc:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  dcheck:'<path d="M2 13l4 4 8-9"/><path d="M12 15l1 1 9-10"/>',
  chat:'<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
  cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17h.01M12 17h.01"/>',
  flame:'<path d="M12 21c4 0 6-2.500 6-6 0-3-2-5-3-7-1 2-2 2.500-3 2.500 0-3-1-5-3-7-.5 4-4 6-4 11 0 4 2 6.500 7 6.500z"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  vol:'<path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="M16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>',
  turtle:'<path d="M3 15h2a2 2 0 002-2 6 5 0 0112 0v2H3z"/><path d="M19 15l2-2 1 2M6 18v1M16 18v1"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  left:'<path d="M15 5l-7 7 7 7"/>', right:'<path d="M9 5l7 7-7 7"/>', down:'<path d="M5 9l7 7 7-7"/>',
  arrow:'<path d="M4 12h16M13 5l7 7-7 7"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  star:'<path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>',
  shirt:'<path d="M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 01-8 0z"/>',
  scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8l11 9M8.500 16l11-9"/>',
  glasses:'<circle cx="6.500" cy="15" r="3.500"/><circle cx="17.500" cy="15" r="3.500"/><path d="M10 15h4M3 15l2-7M21 15l-2-7"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 11c.7.6 1 1.300 1 2h5c0-.7.3-1.400 1-2A6 6 0 0012 3z"/>',
  trans:'<path d="M4 6h9M8.500 3v3M6 6c.5 3 3 6 6.500 7M11 6c-.5 3-3 6-7 8"/><path d="M13 21l4-10 4 10M14.500 18h5"/>',
  redo:'<path d="M4 4v6h6"/><path d="M4.500 14a8 8 0 100-4"/>',
  down2:'<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>',
  heart:'<path d="M12 20s-8-5-8-11a4.500 4.500 0 018-2.500A4.500 4.500 0 0120 9c0 6-8 11-8 11z"/>',
  puzzle:'<path d="M10 4a2 2 0 114 0v2h4v4h-2a2 2 0 100 4h2v4h-4v-2a2 2 0 10-4 0v2H6v-4h2a2 2 0 100-4H6V6h4z"/>',
  lines:'<path d="M4 6h8M4 12h16M4 18h12"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  ear:'<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
  pencil:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  spark:'<path d="M12 2c.8 5 2.500 7 8 8-5.500 1-7.200 3-8 8-.8-5-2.500-7-8-8 5.500-1 7.200-3 8-8z"/>',
  out:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
  spk:'<path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="M16.500 9a4 4 0 010 6"/>'
};
const ic = (n, c) => '<svg class="ic '+(c||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||'')+'</svg>';
const icEl = (n, c) => { const d = document.createElement('div'); d.innerHTML = ic(n, c); return d.firstChild; };
const logoEl = big => h('div',{class:'logo'+(big?' big':'')}, h('i',{},'A'), h('i',{},'B'), h('i',{},'C'), h('span',{},'vui học.'));
const imgEl = (n, cls, alt) => h('img',{src:'art/'+n+'.webp',class:cls||'',alt:alt||'',draggable:'false'});

/* ---------- 3D art per word and sticker ---------- */
const WORD_ART = {book:'book', bike:'bike', bicycle:'bike', ball:'ball', books:'books', star:'star', crown:'crown', trophy:'trophy', rocket:'rocket'};
const STK_ART = {'⭐':['star','Ngôi sao'],'🚀':['rocket','Tên lửa'],'📖':['book','Sách vui'],'👑':['crown','Vương miện'],'🏆':['trophy','Cúp vàng']};
(function(){ const first = ['⭐','🚀','📖','👑','🏆']; const rest = STICKERS.filter(s=>!first.includes(s)); STICKERS.splice(0, STICKERS.length, ...first, ...rest); })();
const stickerEl = s => STK_ART[s] ? imgEl(STK_ART[s][0]) : h('span',{class:'em'}, s);

/* ---------- bottom nav ---------- */
function navEl(active){
  const it = [['home','Học','learn',()=>home()],['book','Từ vựng','vocab',()=>library()],['game','Chơi','play',()=>freePlay()],['chat','Nói chuyện','talk',()=>talkMenu()],['trophy','Xếp hạng','rank',()=>boardScreen(null,'home')]];
  return h('nav',{class:'nav','aria-label':'Chuyển mục'}, h('div',{class:'in'}, it.map(([i,l,k,fn])=>h('button',{class:k===active?'on':'','aria-current':k===active?'page':null,onclick:()=>{ try{A.pause();}catch(e){} fn(); }}, icEl(i), l))));
}
['library:vocab','freePlay:play','talkMenu:talk'].forEach(x=>{
  const [fn, k] = x.split(':'), orig = window[fn];
  window[fn] = function(...a){ const r = orig.apply(this, a); if (cur){ $app.append(navEl(k)); } return r; };
});

/* ---------- profile chooser ---------- */
function loginScreen(){
  ACC = null; PREVIEW = null; cur = null; adminOK = false; S.session = null; save(); CH_BASE = 'idle';
  const pref = ['ngocy','ngocmy','dau','rubi'], bg = ['#FFF0CC','#E8E6FF','#DDF5EA','#FFE3EC'];
  const accs = Object.values(S.accounts).sort((a,b)=>{ const x = pref.indexOf(a.id), y = pref.indexOf(b.id); return (x<0?99:x)-(y<0?99:y); });
  mount(h('div',{class:'screen nonav'},
    logoEl(true),
    h('div',{class:'herob'}, h('div',{class:'tx'}, h('h2',{}, 'Bắt đầu học', h('em',{}, 'thật vui!')), h('p',{}, '10 phút mỗi ngày, giỏi tiếng Anh hơn.')),
      h('div',{class:'pic'}, imgEl('y_cheer','', '')), icEl('spark','sp')),
    h('div',{class:'sech'}, h('h2',{}, 'Hôm nay ai sẽ học?'), h('p',{}, 'Chọn nhân vật của bạn để vào học.')),
    h('div',{class:'ltiles'}, accs.map((a,i)=>h('button',{class:'ltile',onclick:()=>pwScreen(a.id)},
      h('div',{class:'pic',style:'background:'+bg[i%4]}, htmlEl(avatarHTML(a,'idle',104)), h('span',{class:'go'}, icEl('right'))),
      h('div',{class:'nm'}, h('b',{}, a.name), h('span',{class:'pill'}, 'Lớp '+a.grade)),
      a.pw ? null : h('span',{class:'mute',style:'font-size:14px;padding:0 4px'}, 'Chạm để tạo mật khẩu')))),
    h('button',{class:'bigrow',onclick:()=>boardScreen(null,'login')}, icEl('trophy'), 'Bảng xếp hạng'),
    h('div',{class:'foot2'}, h('button',{onclick:()=>adminGate(adminScreen)}, icEl('shield'), 'Khu phụ huynh'), h('button',{onclick:()=>adminGate(adminScreen)}, icEl('gear'), 'Cài đặt')),
    h('p',{class:'mute',style:'text-align:center;font-size:14px'}, CLOUD.on ? 'Bảng xếp hạng chung đã bật.' : 'Bảng xếp hạng đang tính trên thiết bị này.')));
}

/* ---------- home ---------- */
const STEP_IC = {learn:'check', listen:'ear', match:'puzzle', spell:'lines', phonics:null, order:'lines', fill:'pencil', sentpic:'ear', challenge:'star'};
function home(){
  const p = P(), m = missionToday(), steps = m.keys.map(k=>[k,...STEP_INFO[k]]);
  const done = m.done, vk = m.done ? 'home_done' : m.step===0 ? 'home_new' : 'home_cont';
  const hr = new Date().getHours(), yesterday = (()=>{ const y = new Date(); y.setDate(y.getDate()-1); return y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0'); })();
  const away = !done && m.step===0 && p.days.length>0 && p.last && p.last < yesterday;
  let mood = 'happy', msg;
  if (done){ mood = 'cheer'; msg = 'Hôm nay '+p.name+' đã xong nhiệm vụ rồi. Quá đỉnh!'; }
  else if (hr>=21 || hr<5){ mood = 'sleepy'; msg = 'Khuya rồi, mình buồn ngủ quá. Mai học tiếp nhé!'; }
  else if (away){ mood = 'sad'; msg = 'Mình nhớ '+p.name+' quá! Lâu rồi mình chưa học cùng nhau.'; }
  else if (m.step>0){ mood = 'thinking'; msg = 'Còn '+(steps.length-m.step)+' bước nữa là xong nè!'; }
  else msg = 'Cùng hoàn thành nhiệm vụ 10 phút hôm nay.';
  CH_BASE = mood==='happy' ? 'idle' : mood;
  setTimeout(()=>{ playSeq([Vv(vk)]); react(mood,true); }, 350);
  setTimeout(()=>{ try { eventPopupMaybe(); } catch(e){ console.warn(e); } }, 1400);
  const doneN = done ? steps.length : m.step;
  const stk = p.stickers.slice(-5);
  mount(h('div',{class:'screen'},
    h('div',{class:'htop'}, logoEl(),
      h('div',{class:'right'}, h('div',{class:'chip'}, icEl('star'), String(chBalance(p))),
        h('button',{class:'hav icon-btn','aria-label':'Nhân vật của mình',onclick:()=>avatarScreen()}, htmlEl(avatarHTML(p,'idle',54))))),
    eventFxEl(), ...birthdayBanners(), eventBanner(),
    h('div',{class:'herob home'}, h('div',{class:'tx'}, h('h2',{}, 'Chào '+p.name+'!', h('em',{}, done ? 'Giỏi quá!' : 'Học vui nhé!')), h('p',{}, msg),
        h('button',{class:'mini','aria-label':'Nghe hướng dẫn',style:'margin-top:8px',onclick:()=>playSeq([Vv(vk)])}, icEl('vol'))),
      h('button',{class:'pic tapchar','aria-label':'Chạm vào nhân vật',onclick:()=>react(['happy','wink','surprised','cheer','thinking'][Math.floor(Math.random()*5)])}, htmlEl(avatarHTML(p, mood==='cheer'?'cheer':'idle', 150, true))), icEl('spark','sp')),
    h('div',{class:'card mcard'},
      h('div',{class:'head'}, h('h2',{}, 'Nhiệm vụ hôm nay'), h('span',{class:'badge'}, icEl('checkc'), doneN+'/'+steps.length)),
      m.newIds.length ? h('div',{class:'sub'}, UNITS[cur][byId(m.newIds[0]).u].n) : null,
      h('div',{class:'steps2'}, steps.map((s,i)=>{ const dn = i<m.step||done, now = !dn && i===m.step;
        return h('div',{class:'st2 '+(dn?'done':now?'now':'')}, h('b',{}, dn ? icEl('check') : (STEP_IC[s[0]] ? icEl(STEP_IC[s[0]]) : h('span',{style:'font-weight:900;font-size:21px'},'AB'))), s[1]); })),
      h('button',{class:'btn block'+(done?' soft':''), onclick:()=>{ snd('start'); done ? freePlay() : runMission(); }}, done ? 'Chơi thêm một chút' : m.step===0 ? 'Bắt đầu học' : 'Tiếp tục học', done ? null : icEl('arrow'))),
    h('button',{class:'talkban',onclick:talkMenu}, h('span',{class:'eve'}, icEl('chat')), h('div',{}, h('b',{},'Nói chuyện với bạn nước ngoài'), h('span',{},'Emma và Jack đang chờ bạn!')), h('span',{class:'chev'}, icEl('right'))),
    h('div',{class:'stats'},
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#DCEBFF;color:#2F6BD8'}, icEl('cal')), h('b',{}, p.days.length), h('span',{}, 'ngày đã học')),
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#FFF0C4;color:#C98A00'}, icEl('flame')), h('b',{}, p.streak), h('span',{}, 'ngày liên tiếp')),
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#DFF6EC;color:#2FAE7F'}, icEl('book')), h('b',{}, p.seen.length-(m.done?0:m.newIds.length)), h('span',{}, 'từ đã học'))),
    h('div',{class:'secrow'}, h('h3',{}, 'Sticker của mình')),
    h('div',{class:'shelf2'}, stk.length ? stk.map(stickerEl) : ['star','rocket','book','crown','trophy'].map(n=>h('img',{src:'art/'+n+'.webp',alt:'',style:'filter:grayscale(1);opacity:.28'}))),
    stk.length ? null : h('p',{class:'mute',style:'text-align:center;font-size:15px;margin:-6px 0 0'}, 'Hoàn thành nhiệm vụ để nhận sticker đầu tiên.'),
    h('div',{class:'tiles'},
      h('button',{class:'tile',onclick:()=>avatarScreen()}, h('span',{class:'e'},'🎨'), 'Nhân vật của mình'),
      h('button',{class:'tile',onclick:soundLab}, h('span',{class:'e'}, cur==='1'?'🔤':'🗣️'), cur==='1'?'Bảng chữ cái':'Luyện phát âm'),
      h('button',{class:'tile',onclick:()=>adminGate(()=>parents(ACC))}, h('span',{class:'e'},'👪'), 'Phụ huynh'),
      h('button',{class:'tile',onclick:()=>{S.mute=!S.mute;save();home();}}, h('span',{class:'e'}, S.mute?'🔇':'🔊'), S.mute?'Bật âm thanh':'Tắt âm thanh')),
    h('div',{class:'foot2'}, h('button',{onclick:loginScreen}, icEl('out'), 'Đăng xuất'))),
    navEl('learn'));
}

/* ---------- game frame ---------- */
const GT = {'Làm quen từ mới':['Cùng học từ mới!','Nghe, nhìn và nói theo nhé.'], 'Nghe & chọn':['Nghe và chọn!','Chạm loa, sau đó chọn đáp án đúng.'], 'Xếp câu':['Xếp từ thành câu','Chạm vào các từ theo thứ tự đúng.'],
  'Ghép đôi':['Ghép đôi','Chạm hai thẻ có nghĩa giống nhau.'], 'Xếp chữ':['Xếp chữ','Chạm các chữ cái theo thứ tự đúng.'], 'Chữ cái đầu':['Chữ cái đầu','Từ này bắt đầu bằng chữ nào?'], 'Điền từ':['Điền từ','Chọn từ đúng điền vào chỗ trống.'], 'Nghe cả câu':['Nghe cả câu','Nghe rồi chọn hình đúng.'], 'Thử thách nâng cao':['Thử thách nâng cao','Câu khó dành cho bạn giỏi!']};
function frame(title, total, gkey){
  const bar = h('div',{class:'bar-in'}), stage = h('div',{class:'stage'}), cnt = h('span',{}, '1/'+total), t = GT[title] || [title,''];
  mount(h('div',{class:'screen nonav'},
    h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Thoát',onclick:confirmExit}, icEl('x')),
      h('div',{class:'gprog'}, h('div',{class:'bar'}, bar), h('div',{class:'lbl'}, h('span',{}, title), cnt)),
      h('div',{class:'chip',style:'padding:5px 14px;font-size:18px'}, icEl('star'), String(chBalance(P()))),
      (cur==='1' && gkey) ? h('button',{class:'icon-btn','aria-label':'Nghe hướng dẫn',onclick:()=>playSeq([Vv(gkey)])}, icEl('vol')) : null),
    h('h2',{class:'gtitle'}, t[0]), t[1] ? h('div',{class:'gsub'}, t[1]) : null, stage));
  return {stage, prog:i=>{ bar.style.width = Math.round((i+1)/Math.max(1,total)*100)+'%'; cnt.textContent = Math.min(i+1,total)+'/'+total; }};
}
const nextBtn = (label, fn) => h('div',{class:'nextbar'}, h('button',{class:'btn block',onclick:fn}, label, icEl('arrow')));

function gLearn(pool, fin){
  let i = 0; const F = frame('Làm quen từ mới', pool.length, 'learn');
  function show(){
    if (i >= pool.length) return fin({right:pool.length,total:pool.length});
    F.prog(i); const w = pool[i], g1 = cur==='1', art = WORD_ART[w.en.toLowerCase()]; F.stage.replaceChildren();
    const tips = [];
    if (/^th/i.test(w.en)) tips.push('Âm "th": đặt đầu lưỡi giữa hai hàm răng rồi thổi nhẹ.');
    if (/[tdkp]$/i.test(w.en)) tips.push('Đừng nuốt âm cuối "-'+w.en.slice(-1)+'". Hãy bật nhẹ ở cuối từ.');
    if (/s$/i.test(w.en) && w.en.length>3) tips.push('Âm cuối "-s" nghe như tiếng rít nhẹ.');
    const mic = micBlock(w.en);
    const micRow = h('div',{class:'micp micw',role:'button',tabindex:'0',onclick:()=>{ const b = mic.querySelector('button'); if (b) b.click(); }},
      h('div',{class:'mb'}, icEl('mic')), h('div',{}, h('b',{}, 'Nói theo: '+w.en), h('span',{}, 'Chạm micro và đọc từ này.')));
    F.stage.append(...[
      h('div',{class:'card lcard'},
        (art || g1 || w.em) ? h('div',{class:'art'}, art ? imgEl(art,'big3') : h('div',{class:'emo pop'}, w.em||''), htmlEl(avatarHTML(P(),'wink',110,true))) : null,
        h('div',{class:'wd'}, w.en), h('div',{class:'vi'}, w.vi)),
      h('div',{class:'pair2'},
        h('button',{onclick:()=>say(w.en)}, icEl('vol'), 'Nghe mẫu'), h('button',{onclick:()=>say(w.en,true)}, icEl('turtle'), 'Nghe chậm')),
      h('div',{class:'sent2'}, h('div',{class:'ico'}, icEl('chat')), h('div',{class:'t'}, w.s, w.sv ? h('i',{}, w.sv) : null),
        h('button',{class:'sp','aria-label':'Nghe câu',onclick:()=>say(w.s)}, icEl('vol'))),
      tips[0] ? h('div',{class:'tip2'}, icEl('bulb'), h('div',{}, h('b',{},'Mẹo phát âm'), h('span',{}, tips[0]))) : null,
      micRow, mic,
      nextBtn(i<pool.length-1 ? 'Tiếp theo' : 'Xong rồi', ()=>{ mark(w.id,true); i++; show(); })].filter(Boolean));
    setTimeout(()=>playSeq(i===0 && cur==='1' ? [Vv('learn'),E(w.en),Vv('saysay')] : [E(w.en)]), 250);
  }
  show();
}
function gListen(pool, fin){
  const qs = shuffle(pool).slice(0,8); let i=0, right=0; const F = frame('Nghe & chọn', qs.length, 'listen');
  function q(){
    if (i >= qs.length) return fin({right,total:qs.length});
    F.prog(i); const w = qs[i], g1 = cur==='1';
    const mode = g1 ? 'pic' : (i%2 ? 'en' : 'vi');
    const others = shuffle(WORDS[cur].filter(x=>x.id!==w.id && (g1 || x.u===w.u))).slice(0,2);
    const opts = shuffle([w,...others]); let tries = 0, locked = false, timer = null;
    const msg = h('div',{class:'msg','aria-live':'polite'});
    const label = o => { if (mode==='pic'){ const a = WORD_ART[o.en.toLowerCase()]; return a ? imgEl(a,'art') : o.em; } return mode==='vi' ? o.vi : o.en; };
    const go = () => { clearTimeout(timer); i++; q(); };
    const next = () => { timer = setTimeout(go, cur==='1' ? 4500 : 3200); msg.after(nextBtn('Câu tiếp theo', go)); };
    const fb = (cls, title, sub, ex) => { msg.className = 'msg '+cls; msg.replaceChildren(h('div',{style:'display:flex;align-items:center;gap:14px'}, icEl(cls==='warn'?'bulb':'checkc'), h('div',{style:'flex:1'}, h('b',{style:'display:block;font-size:26px'}, title), sub ? h('span',{style:'font-weight:600;font-size:21px'}, sub) : null), ex ? htmlEl(avatarHTML(P(),ex,74)) : null)); };
    const btns = opts.map(o=>{
      const b = h('button',{class:'opt',onclick:()=>{
        if (locked) return;
        if (mode==='en') say(o.en);
        if (o.id===w.id){
          if (!tries){ right++; mark(w.id,true); }
          b.classList.add('right'); fb('', 'Đúng rồi!', w.en+' = '+w.vi, 'cheer'); sfx('ok'); locked = true; if (mode!=='en' || cur==='1') playSeq([E(w.en),praise()]); next();
        } else {
          tries++; if (tries===1) mark(w.id,false);
          b.classList.add('wrong'); sfx('soft');
          if (tries>=2){ locked=true; btns[opts.indexOf(w)].classList.add('right'); fb('warn', 'Đáp án là '+w.en, '('+w.vi+') Mình nhớ lần sau nhé!', 'worried'); if (cur==='1') playSeq([Vv('reveal'),E(w.en)]); else if (mode!=='en') say(w.en); next(); }
          else { fb('warn', 'Gần rồi!', 'Thử lại nhé 💪', 'wink'); playSeq([Vv('retry')]); }
        }
      }}, label(o));
      return b;
    });
    F.stage.replaceChildren(
      mode==='en' ? h('div',{class:'card prompt'}, h('div',{class:'bigvi'}, w.vi), h('div',{class:'mute'}, 'Chọn từ tiếng Anh đúng'))
        : h('div',{class:'listenbox'}, h('button',{class:'speak','aria-label':'Nghe lại',onclick:()=>say(w.en)}, icEl('vol')), h('div',{class:'cap'}, 'Chạm để nghe lại')),
      h('div',{class:'qh'}, mode==='pic' ? 'Con nghe thấy từ nào?' : mode==='vi' ? 'Từ này nghĩa là gì?' : 'Chọn từ đúng'),
      h('div',{class:'opts'+(mode==='pic'?' pic':'')}, btns), msg);
    if (mode!=='en') setTimeout(()=>{ if (cur==='1' && i===0) playSeq([Vv('listen'),E(w.en)]); else say(w.en); },250);
  }
  q();
}
function gOrder(pool, fin){
  const qs = shuffle(pool).slice(0,4); let i=0, right=0; const F = frame('Xếp câu', qs.length);
  function q(){
    if (i >= qs.length) return fin({right,total:qs.length});
    F.prog(i); const w = qs[i], words = w.s.split(' '); let placed = [], wrong = 0, ok1 = true, locked = false;
    let order = shuffle(words.map((t,k)=>({t,k}))); if (order.map(o=>o.t).join(' ')===w.s) order = order.reverse();
    const line = h('div',{class:'sentline'}), tray = h('div',{class:'tray'}), msg = h('div',{class:'msg','aria-live':'polite'});
    const chk = h('button',{class:'btn block',disabled:true,onclick:()=>check()}, 'Kiểm tra câu', icEl('check'));
    function draw(){
      line.replaceChildren(...placed.map(o=>h('button',{class:'tilebtn small',onclick:()=>{ if (locked) return; placed=placed.filter(x=>x!==o); draw(); }}, o.t)), ...Array.from({length:Math.max(0,words.length-placed.length)},()=>h('span',{class:'tilebtn small',style:'border-style:dashed;color:#B9B5D6;box-shadow:none;background:#FAF9FF'},'…')));
      tray.replaceChildren(...order.map(o=>{ const used = placed.includes(o); return h('button',{class:'tilebtn small',style:used?'background:#E4E1F2;color:#A29EC0;box-shadow:none;border-color:transparent':'',onclick:()=>{ if (locked||used) return; placed.push(o); draw(); }}, o.t); }));
      chk.disabled = placed.length !== words.length;
    }
    function check(){
      if (locked) return;
      const s = placed.map(o=>o.t).join(' ');
      if (s===w.s){ locked = true; if (ok1){ right++; mark(w.id,true);} msg.className = 'msg'; msg.replaceChildren('Chính xác! 🎉'); sfx('ok'); say(w.s); burst(); setTimeout(()=>{i++;q();},2400); }
      else {
        wrong++; if (ok1){ ok1=false; mark(w.id,false); } sfx('soft'); react('worried');
        if (wrong>=2){ locked = true; msg.className = 'msg warn'; msg.replaceChildren('Câu đúng là: '+w.s); line.replaceChildren(...words.map(t=>h('span',{class:'tilebtn small'}, t))); tray.replaceChildren(); say(w.s); setTimeout(()=>{i++;q();},3400); }
        else { msg.className = 'msg warn'; msg.replaceChildren('Chưa đúng. Chạm vào từ để lấy ra rồi xếp lại nhé!'); }
      }
    }
    F.stage.replaceChildren(
      h('div',{class:'askbox'}, h('div',{class:'ico'}, icEl('trans')), h('div',{class:'q'}, h('small',{}, 'Viết thành tiếng Anh'), w.sv), htmlEl(avatarHTML(P(),'thinking',90,true))),
      h('div',{class:'row',style:'justify-content:space-between'}, h('b',{style:'color:var(--mute);font-size:19px'}, 'Câu của bạn'), h('button',{class:'btn soft sm',onclick:()=>say(w.s)}, icEl('vol'), 'Nghe câu')),
      line,
      h('div',{class:'redo'}, h('h3',{}, 'Chọn các cụm từ'), h('button',{onclick:()=>{ if (locked) return; placed = []; draw(); }}, icEl('redo'), 'Làm lại')),
      tray, msg,
      h('div',{class:'tip2'}, icEl('bulb'), h('div',{}, h('b',{}, 'Mẹo nhỏ'), h('span',{}, 'Câu có '+words.length+' từ và bắt đầu bằng “'+words[0]+'”.'))),
      h('div',{class:'nextbar'}, chk));
    draw();
  }
  q();
}

/* ---------- result screens ---------- */
function resScreen(o){
  const p = P();
  mount(h('div',{class:'screen res2 nonav'},
    h('div',{class:'toprow'}, h('button',{class:'icon-btn','aria-label':'Về trang chủ',onclick:home}, icEl('x')), h('div',{class:'chip'}, icEl('star'), '+ '+o.earned+' sao')),
    h('div',{class:'medal'}, h('div',{class:'s3'}, [1,2,3].map(n=>h('img',{src:'art/star.webp',alt:'',class:n<=o.st?'':'off'}))), htmlEl(avatarHTML(p, o.st===3?'cheer':'happy', 220, true))),
    h('h1',{}, o.title), h('div',{class:'lead'}, o.lead),
    h('div',{class:'stat3'},
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#FFF0C4;color:#C98A00'}, icEl('star')), h('b',{}, '+'+o.earned), h('span',{}, 'sao thưởng')),
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#DFF6EC;color:#2FAE7F'}, icEl('dcheck')), h('b',{}, o.score), h('span',{}, o.scoreLbl)),
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#FFE3EC;color:#E0507A'}, icEl('flame')), h('b',{}, p.streak), h('span',{}, 'ngày liên tiếp'))),
    o.sticker ? h('div',{class:'sticker2'}, stickerEl(o.sticker), h('div',{}, h('b',{}, 'Sticker mới'+(STK_ART[o.sticker]?': '+STK_ART[o.sticker][1]:'')+'!'), h('span',{}, 'Thêm vào bộ sưu tập của con.')), h('span',{class:'ok'}, icEl('checkc'))) : null,
    h('button',{class:'btn block',onclick:o.primary[1]}, o.primary[0], icEl(o.primary[2]||'arrow')),
    o.second ? h('button',{class:'btn soft block',onclick:o.second[1]}, icEl(o.second[2]||'game'), o.second[0]) : null));
}
function resultScreen(r, ctx){
  const st = starsFor(r), p = P();
  const earned = addStars(st, ctx.mission); sfx('star'); react(st===3?'cheer':st===2?'happy':'wink'); setTimeout(burst,100); combo = 0; missRun = 0;
  if (st===3){ snd('fanfare'); setTimeout(()=>snd('applause',2.4),500); setTimeout(()=>snd('coin',3),1700); } else if (st===2){ snd('tada'); setTimeout(()=>snd('applause',1.4),400); setTimeout(()=>snd('coin',2),900); } else { snd('encourage'); setTimeout(()=>snd('coin',1),900); }
  const lines = {3:'Tuyệt vời, '+p.name+'!',2:'Giỏi lắm, '+p.name+'!',1:p.name+' đã cố gắng rất tốt!'};
  const leads = {3:'Con làm rất giỏi!',2:'Sắp hoàn hảo rồi.',1:'Mai mình gặp lại những từ này nhé.'};
  const lastStep = ctx.mission && !(P().mission.keys.length > P().mission.step+1);
  if (!ctx.mission && earned < st) leads[st] = earned ? 'Hôm nay con đã gần đủ '+FREE_CAP+' sao chơi tự do. Làm nhiệm vụ để có thêm sao nhé!' : 'Hôm nay con đã đủ '+FREE_CAP+' sao chơi tự do rồi. Mai chơi tiếp, hoặc làm nhiệm vụ để có thêm sao nhé!';
  resScreen({st, earned, title:lines[st], lead:leads[st], score:r.right+'/'+r.total, scoreLbl:'câu đúng',
    primary: ctx.mission ? [lastStep ? 'Hoàn thành nhiệm vụ' : 'Bước tiếp theo', ()=>afterStep(st), lastStep?'check':'arrow'] : ['Chơi lại', ()=>ctx.again(), 'redo'],
    second: ctx.mission ? null : ['Về trang chủ', home, 'home']});
  setTimeout(()=>playSeq([Vv('result'+st)].concat(ctx.mission?[Vv('nextbtn')]:[])),500);
}
function missionDone(){
  const p = P(), m = p.mission, t = TODAY();
  m.done = true; let earned = 0, fresh = false;
  if (!p.days.includes(t)){
    const y = new Date(); y.setDate(y.getDate()-1);
    const ys = y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
    p.streak = p.last===ys ? p.streak+1 : 1; p.last = t; p.days.push(t);
    p.stickers.push(STICKERS[(p.days.length-1)%STICKERS.length]);
    earned = addStars(3, true); fresh = true;
  }
  save(); sfx('star'); setTimeout(burst,100); setTimeout(burst,600); snd('fanfare', true); setTimeout(()=>snd('applause',3.2),600); setTimeout(()=>snd('cheer'),900); setTimeout(()=>snd('magic'),2600);
  const got = m.stars.reduce((a,b)=>a+b,0);
  resScreen({st:3, earned: earned, title:'Tuyệt vời, '+p.name+'!', lead:'Con đã hoàn thành nhiệm vụ hôm nay.', score:got+'/'+(3*m.keys.length), scoreLbl:'sao các bài',
    sticker: fresh ? p.stickers[p.stickers.length-1] : null,
    primary:['Về trang chủ', home, 'home'], second:['Chơi thêm', freePlay, 'game']});
  setTimeout(()=>playSeq([Vv('missiondone')]),700);
}

/* ---------- character & wardrobe (3D) ---------- */
const is3D = a => !!(a && art3(a,'idle'));
const own3 = (a,i) => OUT3[i][1]===0 || DEF3[a.id]===i || a.outfit3===i || (a.own||[]).includes('o3:'+i);
const _avatarScreen = avatarScreen;
function avatar3(){
  const a = P(); CH_BASE = 'idle'; const cur = outIdx(a);
  const msg = h('div',{class:'msg'});
  const items = OUT3.map((o,i)=>({n:o[0], price:o[1], img:o[2].idle, i}));
  const pick = i => { a.outfit3 = i; save(); cloudSync(); avatar3(); setTimeout(()=>react('cheer'),60); };
  /* hộp thoại mua: nằm giữa màn hình nên bé luôn thấy (trước đây nút Mua nằm cuối danh sách, ngoài màn hình) */
  const buyDialog = it => {
    const bal = chBalance(a), enough = bal >= it.price;
    const ov = h('div',{class:'overlay'}, h('div',{class:'card pop modal buy3'},
      h('div',{class:'bim'}, imgEl(it.img)),
      h('h2',{}, it.n), h('p',{class:'bprice'}, 'Giá: '+it.price+' ', icEl('star')),
      h('p',{class:'bbal'}, 'Ví của con: '+bal+' sao'+(enough ? ' → còn '+(bal-it.price)+' sao sau khi mua' : ' (còn thiếu '+(it.price-bal)+' sao, học thêm để kiếm nhé!)')),
      enough ? h('button',{class:'btn block',onclick:()=>{
        const cur2 = chBalance(P()); if (cur2 < it.price){ ov.remove(); return; }
        snd('chaching'); setTimeout(()=>snd('magic'),350); a.spent=(a.spent||0)+it.price; (a.own=a.own||[]).push('o3:'+it.i); ov.remove(); pick(it.i); setTimeout(burst,200);
      }}, 'Mua ngay') : null,
      h('button',{class:'btn soft block',onclick:()=>ov.remove()}, enough ? 'Để sau' : 'Đóng')));
    document.body.append(ov); react(enough ? 'surprised' : 'worried');
  };
  const grid = h('div',{class:'shopg'}, items.map(it=>{
    const owned = own3(a,it.i), on = cur===it.i, short = !owned && chBalance(a) < it.price;
    return h('button',{class:'shopi'+(on?' on':'')+(owned?'':' lock'), onclick:()=>{ if (owned) pick(it.i); else buyDialog(it); }},
      it.price>=50 && !owned ? h('span',{class:'vip'}, 'Xịn') : null,
      h('div',{class:'im'}, imgEl(it.img)), h('b',{}, it.n),
      on ? h('small',{class:'on'}, 'Đang mặc') : owned ? h('small',{class:'fr'}, it.price ? 'Đã mua' : 'Miễn phí') : h('small',{}, it.price+' ', icEl('star'), short ? ' · chưa đủ' : ' · mua được'));
  }));
  mount(h('div',{class:'screen nonav'},
    h('div',{class:'pagehd'}, h('button',{class:'icon-btn','aria-label':'Quay lại',onclick:home}, icEl('left')), h('h2',{}, 'Nhân vật'), h('div',{class:'chip',style:'padding:5px 14px;font-size:18px'}, icEl('star'), String(chBalance(a)))),
    h('div',{class:'bighd'}, 'Thỏa sức sáng tạo'), h('div',{class:'bigsub'}, 'Dùng sao mở khóa trang phục yêu thích.'),
    h('div',{class:'stage3'}, h('div',{class:'tag'}, icEl('user'), a.name), htmlEl(avatarHTML(a,'idle',250,true)),
      h('div',{class:'exs'}, [['idle','🙂'],['happy','😃'],['cheer','🥳'],['wink','😉']].map(([k,e])=>h('button',{'aria-label':k,onclick:()=>react(k)}, e)))),
    h('div',{class:'seg'},
      h('button',{class:'on'}, icEl('shirt'), 'Trang phục'),
      h('button',{onclick:()=>{ a.mode3d = false; save(); avatarScreen('hair'); }}, icEl('scissors'), 'Tóc'),
      h('button',{onclick:()=>{ a.mode3d = false; save(); avatarScreen('acc'); }}, icEl('glasses'), 'Phụ kiện')),
    h('button',{class:'btn soft block',onclick:()=>{ if (!a.cut){ avatarScreen('photo'); return; } a.avatar.useFace = (a.avatar.useFace===false); save(); cloudSync(); avatar3(); setTimeout(()=>react('happy'),60); }},
      icEl('user'), !a.cut ? 'Thêm khuôn mặt thật của mình' : (a.avatar.useFace!==false ? 'Đang dùng mặt thật · chạm để bỏ' : 'Dùng khuôn mặt thật của mình')),
    h('div',{class:'shophd'}, h('h3',{}, 'Chọn trang phục'), h('span',{}, 'Ví của bạn: '+chBalance(a)+' sao')),
    grid, msg,
    h('p',{class:'mute',style:'text-align:center;font-size:15px'}, 'Muốn đổi tóc, màu da? Chạm “Tóc” hoặc “Phụ kiện” để tự tạo nhân vật.'),
    h('div',{class:'nextbar'}, h('button',{class:'btn block',onclick:()=>{ snd('chaching'); react('cheer'); setTimeout(home,500); }}, 'Lưu nhân vật', icEl('check'))),
    h('div',{class:'foot2'}, h('button',{onclick:()=>avatarScreen('bday')}, icEl('cal'), 'Sinh nhật'), h('button',{onclick:()=>avatarScreen('photo')}, icEl('user'), 'Ảnh'), h('button',{onclick:()=>avatarScreen('pw')}, icEl('gear'), 'Mật khẩu'))));
}
avatarScreen = function(tab){ const a = P(); if (!tab && a && is3D(a)) return avatar3(); return _avatarScreen(tab); };
const _tabsEl = tabsEl;
tabsEl = function(tab){
  if (!is3D(P())) return _tabsEl(tab);
  const full = AV_GROUPS.slice(); AV_GROUPS.splice(0, AV_GROUPS.length, ...full.filter(x=>['photo','bday','pw'].includes(x[0])));
  try { return _tabsEl(tab); } finally { AV_GROUPS.splice(0, AV_GROUPS.length, ...full); }
};

/* ---------- parent progress report (on top of the existing parent page) ---------- */
const _parents = parents;
parents = function(id){
  _parents(id);
  const p = S.accounts[id || ACC], g = p.grade, scr = $app.querySelector('.screen'); if (!scr) return;
  let good = 0, review = 0, fresh = 0;
  WORDS[g].forEach(w=>{ const b = p.box[w.id]; if (b && b.b>=3) good++; else if (b && b.b>=1) review++; else if (p.seen.includes(w.id)) fresh++; });
  const tot = Math.max(1, good+review+fresh), wk = [], names = ['CN','T2','T3','T4','T5','T6','T7'];
  for (let k=6;k>=0;k--){ const d = new Date(); d.setDate(d.getDate()-k); const key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); wk.push({n:names[d.getDay()], on:p.days.includes(key), today:k===0}); }
  const sel = h('select',{class:'field',style:'position:absolute;inset:0;opacity:0;cursor:pointer','aria-label':'Chọn bé',onchange:e=>parents(e.target.value)}, Object.values(S.accounts).map(a=>h('option',{value:a.id,selected:a.id===p.id}, a.name)));
  const tip = review ? 'Ôn lại '+Math.min(review,3)+' từ còn yếu và khen sự cố gắng của '+p.name+'.' : p.streak<2 ? 'Rủ '+p.name+' học đều mỗi ngày, mỗi lần 10 phút.' : 'Nhờ con nói 2 từ mới và khen sự cố gắng.';
  const rep = [
    h('div',{class:'bighd'}, 'Tiến độ học tập'), h('div',{class:'bigsub'}, 'Theo dõi hành trình của các con.'),
    h('div',{class:'pr-kid',style:'position:relative'}, h('div',{class:'pic'}, htmlEl(avatarHTML(p,'idle',72))), h('div',{}, h('b',{}, p.name), h('span',{}, 'Lớp '+g+' · Tiếng Anh')), icEl('down'), sel),
    h('div',{class:'stat3'},
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#DCEBFF;color:#2F6BD8'}, icEl('cal')), h('b',{}, p.days.length), h('span',{}, 'ngày đã học')),
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#DFF6EC;color:#2FAE7F'}, icEl('book')), h('b',{}, p.seen.length), h('span',{}, 'từ đã học')),
      h('div',{class:'stat'}, h('div',{class:'si',style:'background:#FFF0C4;color:#C98A00'}, icEl('star')), h('b',{}, p.stars), h('span',{}, 'sao tích lũy'))),
    h('div',{class:'card'}, h('div',{class:'secrow',style:'margin:0'}, h('h3',{}, 'Hoạt động trong tuần'), h('span',{class:'mute',style:'font-size:16px'}, '7 ngày gần đây')),
      h('div',{class:'wk'}, wk.map(d=>h('i',{class:d.today?'today':'',style:'height:'+(d.on?100:12)+'%'}))), h('div',{class:'wkl'}, wk.map(d=>h('span',{}, d.n))),
      h('p',{style:'margin:12px 0 0'}, h('b',{style:'color:var(--pri)'}, p.streak+' ngày liên tiếp'), h('span',{class:'mute'}, ' · '+(p.streak>=3?'Duy trì nhịp học tốt.':'Cùng cố gắng học đều mỗi ngày.')))),
    h('div',{class:'card'}, h('div',{class:'secrow',style:'margin:0'}, h('h3',{}, 'Mức độ ghi nhớ'), h('span',{class:'mute',style:'font-size:16px'}, p.seen.length+' từ đã học')),
      h('div',{class:'mem',style:'margin-top:16px'}, h('i',{style:'width:'+(good/tot*100)+'%;background:#6FD3A6'}), h('i',{style:'width:'+(review/tot*100)+'%;background:#F7C95C'}), h('i',{style:'width:'+(fresh/tot*100)+'%;background:#DAD6EA'})),
      h('div',{class:'leg'}, h('span',{}, h('i',{style:'background:#6FD3A6'}), 'Nhớ tốt'), h('span',{}, h('i',{style:'background:#F7C95C'}), 'Cần ôn'), h('span',{}, h('i',{style:'background:#DAD6EA'}), 'Mới học'))),
    h('div',{class:'tipg'}, icEl('heart'), h('div',{}, h('b',{}, 'Gợi ý hôm nay'), h('span',{}, tip))),
    h('button',{class:'btn soft block',onclick:()=>adminScreen()}, icEl('down2'), 'Sao lưu tiến độ')];
  const top = scr.querySelector('.topbar');
  rep.reverse().forEach(n=>top.after(n));
  top.classList.add('pagehd'); top.querySelector('.icon-btn').replaceChildren(icEl('left')); const hh = top.querySelector('h2'); if (hh) hh.textContent = 'Khu phụ huynh';
};

const _homeV2 = home;
home = function(){ _homeV2(); fixCuts().then(c=>{ if (c && document.querySelector('.herob.home')) _homeV2(); }); };
const _avatar3 = avatar3;
avatar3 = function(){ _avatar3(); fixCuts().then(c=>ensureFaces().then(f=>{ if ((c||f) && document.querySelector('.stage3')) _avatar3(); })); };
/* keep friends' art & other small bits in sync */
document.documentElement.classList.add('v2');
