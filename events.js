/* ===== Festival events + birthdays. Needs index.html/accounts.js globals: h, mount, P, ACC, S, save, cloudSync, addStars, TODAY, shuffle, playSeq, E, Vv, snd, sfx, burst, react, avatarHTML, htmlEl, topbarEl, home, cur ===== */
const EV_DAILY_CAP = 12;           // stars per day from event games
const iso = (y, md) => y+'-'+md;
const addDays = (isoStr, n) => { const d = new Date(isoStr+'T12:00:00'); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const daysBetween = (a, b) => Math.round((new Date(b+'T12:00:00') - new Date(a+'T12:00:00'))/86400000);
const nowISO = () => window.EV_NOW || TODAY();
function evRanges(ev){
  const out = [], y = +nowISO().slice(0,4);
  [y-1, y, y+1].forEach(yy=>{
    if (ev.dates){ if (ev.dates[yy]) out.push({y:yy, s:iso(yy,ev.dates[yy][0]), e:iso(yy,ev.dates[yy][1]), main:ev.mainDates && ev.mainDates[yy] ? iso(yy,ev.mainDates[yy]) : null}); }
    else { const [a,b] = ev.range, s = iso(yy,a), e = iso(a > b ? yy+1 : yy, b); out.push({y:yy, s, e, main: iso(a > b && ev.day < a ? yy+1 : yy, ev.day)}); }
  });
  return out;
}
/* returns {ev, key, s, e, main, live, soon, left, untilStart} for the event happening now (or starting within 7 days) */
function evCurrent(){
  const t = nowISO(); let best = null;
  EV_DATA.forEach(ev=>evRanges(ev).forEach(r=>{
    if (t >= r.s && t <= r.e) best = {ev, key:ev.id+r.y, s:r.s, e:r.e, main:r.main, live:true, left:daysBetween(t, r.e)};
    else if (!best || !best.live){ const u = daysBetween(t, r.s); if (u > 0 && u <= 7 && (!best || u < best.untilStart)) best = {ev, key:ev.id+r.y, s:r.s, e:r.e, main:r.main, live:false, soon:true, untilStart:u}; }
  }));
  return best;
}
const fmtVN = d => d.slice(8)+'/'+d.slice(5,7);
function evState(c){ const p = P(); p.ev = p.ev || {}; return p.ev[c.key] = p.ev[c.key] || {days:[], gift:'', gs:{}, tiers:[], pop:''}; }
function evActive(c, st){ const t = nowISO(); if (!st.days.includes(t)) st.days.push(t); }
function evGsToday(st){ return st.gs[nowISO()] || 0; }
/* tier rewards for hard work: 3 active days = +5 stars, 5 active days = +10 stars and a special gift */
function evTiers(c, st){
  const msgs = [], p = P(), n = st.days.length;
  [[3,5,'🏅'],[5,10,c.ev.emoji]].forEach(([need,bonus,stk])=>{
    if (n >= need && !st.tiers.includes(need)){
      st.tiers.push(need); addStars(bonus, true); if (!p.stickers.includes(stk+c.ev.id)) p.stickers.push(stk);
      let extra = '';
      if (need === 5 && c.ev.id === 'noel'){ p.own = p.own || []; ['acc:8','acc:9'].forEach(k=>{ if (!p.own.includes(k)) p.own.push(k); }); extra = ' + Mũ Noel và Sừng tuần lộc cho nhân vật!'; }
      msgs.push('Siêng năng '+need+' ngày: +'+bonus+' ⭐ và sticker '+stk+extra);
    }
  });
  save(); return msgs;
}
function evBackdrop(c){ const d = h('div',{class:'evfx','aria-hidden':'true'}); for (let i=0;i<12;i++){ const s = h('span',{}, c.ev.fx[i%c.ev.fx.length]); s.style.left = (4+i*8)+'vw'; s.style.animationDelay = (-i*1.3)+'s'; s.style.animationDuration = (9+(i%4)*2)+'s'; s.style.fontSize = (16+(i%3)*6)+'px'; d.append(s); } return d; }
const evGrad = c => 'background:linear-gradient(135deg,'+c.ev.c[0]+','+c.ev.c[1]+')';

/* ---------- home banner + popups ---------- */
function eventBanner(){
  const c = evCurrent(); if (!c) return null; const st = evState(c);
  if (!c.live) return h('button',{class:'evban soon',style:evGrad(c),onclick:()=>evHub(c)}, h('span',{class:'eve'}, c.ev.emoji), h('div',{}, h('b',{},'Còn '+c.untilStart+' ngày nữa là '+c.ev.short+'!'), h('span',{},'Sự kiện bắt đầu ngày '+fmtVN(c.s)+'. Chạm để xem trước từ vựng.')));
  const gift = st.gift === nowISO();
  return h('button',{class:'evban',style:evGrad(c),onclick:()=>evHub(c)}, h('span',{class:'eve'}, c.ev.emoji),
    h('div',{}, h('b',{}, 'Sự kiện '+c.ev.short+'!'), h('span',{}, (gift ? 'Hôm nay '+evGsToday(st)+'/'+EV_DAILY_CAP+' ⭐ từ trò chơi' : '🎁 Có quà đang chờ bạn mở!')+' · còn '+(c.left+1)+' ngày')));
}
function eventFxEl(){ const c = evCurrent(); return c && c.live ? evBackdrop(c) : null; }
function eventPopupMaybe(){
  const p = P(), t = nowISO();
  // birthday first
  if (birthdayPopupMaybe()) return;
  const c = evCurrent(); if (!c || !c.live) return; const st = evState(c); if (st.pop === t) return;
  st.pop = t; save();
  snd('magic'); setTimeout(burst, 300); setTimeout(()=>playSeq([{k:'v:ev_'+c.ev.id+'_pop'}]), 500);
  const ov = h('div',{class:'overlay'}, h('div',{class:'card pop modal',style:'border:6px solid '+c.ev.c[0]},
    h('div',{style:'font-size:64px;line-height:1'}, c.ev.emoji), htmlEl(avatarHTML(p,'cheer',110,true)),
    h('h2',{}, c.ev.greet), h('p',{}, 'Chào '+p.name+'! Sự kiện '+c.ev.name+' đã bắt đầu. Mở quà mỗi ngày và chơi trò chơi để nhận thêm thật nhiều ⭐'),
    h('button',{class:'btn block',onclick:()=>{ ov.remove(); evHub(c); }}, '🎁 Vào sự kiện'),
    h('button',{class:'btn soft block',onclick:()=>{ ov.remove(); }}, 'Để sau')));
  document.body.append(ov); react('cheer');
}

/* ---------- event hub ---------- */
function evHub(c){
  const p = P(), st = evState(c), t = nowISO(), gotGift = st.gift === t, used = evGsToday(st), live = c.live;
  setTimeout(()=>playSeq([{k:'v:ev_hub'}]), 350);
  const giftBtn = h('button',{class:'btn block'+(gotGift||!live?' soft':''),disabled:gotGift||!live,onclick:()=>evGift(c)}, !live ? '🔒 Mở từ ngày '+fmtVN(c.s) : gotGift ? '✅ Đã nhận quà hôm nay · mai quay lại nhé' : '🎁 Mở quà sự kiện hôm nay (+2 ⭐)');
  const dots = [1,2,3,4,5].map(i=>h('span',{class:'dot'+(i<=st.days.length?' on':'')+((i===3||i===5)?' big':'')}, i===3?'🏅':i===5?c.ev.emoji:String(i)));
  const words = h('div',{class:'evwords'}, c.ev.words.map(w=>h('button',{class:'evw',onclick:()=>playSeq([E(w[0]),E(w[0],true)])}, h('span',{class:'e'}, w[2]), h('b',{}, w[0]), cur==='1'?null:h('small',{}, w[1]))));
  mount(h('div',{class:'screen evscreen'}, evBackdrop(c), topbarEl(c.ev.emoji+' '+c.ev.short, home),
    h('div',{class:'evhead',style:evGrad(c)}, h('div',{class:'evbig'}, c.ev.emoji), h('h2',{}, c.ev.greet), h('p',{}, live ? 'Sự kiện '+fmtVN(c.s)+' → '+fmtVN(c.e)+' · còn '+(c.left+1)+' ngày' : 'Bắt đầu ngày '+fmtVN(c.s)+' · còn '+c.untilStart+' ngày')),
    giftBtn,
    h('div',{class:'card'}, h('h3',{},'Trò chơi sự kiện'), h('p',{class:'mute',style:'font-size:14px'}, 'Mỗi ngày nhận tối đa '+EV_DAILY_CAP+' ⭐ từ trò chơi. Hôm nay: '+used+'/'+EV_DAILY_CAP+' ⭐'),
      h('div',{class:'tiles'},
        h('button',{class:'tile',disabled:!live,onclick:()=>evCatch(c)}, h('span',{class:'e'},'🎯'), 'Săn quà từ vựng'),
        h('button',{class:'tile',disabled:!live,onclick:()=>evFlip(c)}, h('span',{class:'e'},'🃏'), 'Lật thẻ lễ hội'))),
    h('div',{class:'card'}, h('h3',{},'Phần thưởng siêng năng'), h('p',{class:'mute',style:'font-size:14px'}, 'Vào chơi mỗi ngày để nhận thêm: 3 ngày = +5 ⭐ và huy chương 🏅, 5 ngày = +10 ⭐ và sticker đặc biệt'+(c.ev.id==='noel'?', kèm Mũ Noel và Sừng tuần lộc cho nhân vật':'')+'.'), h('div',{class:'row evdots'}, dots), h('p',{class:'mute',style:'font-size:14px'}, 'Bạn đã tham gia '+st.days.length+' ngày.')),
    h('div',{class:'card'}, h('h3',{},'Từ vựng của lễ hội (chạm để nghe)'), words)));
}
function evGift(c){
  const st = evState(c), p = P(); if (st.gift === nowISO()) return;
  st.gift = nowISO(); evActive(c, st); addStars(2, true); save();
  snd('chaching'); setTimeout(()=>snd('magic'), 350); setTimeout(burst, 200); setTimeout(()=>playSeq([{k:'v:ev_gift'}]), 500);
  const tiers = evTiers(c, st);
  const ov = h('div',{class:'overlay'}, h('div',{class:'card pop modal'}, h('div',{style:'font-size:72px',class:'giftbox'},'🎁'), h('h2',{},'+2 ⭐'), h('p',{}, 'Chúc mừng '+p.name+'! Bạn nhận được quà sự kiện '+c.ev.short+' hôm nay.'), tiers.map(m=>h('p',{style:'font-weight:800;color:var(--pri)'}, '🏆 '+m)),
    h('button',{class:'btn block',onclick:()=>{ ov.remove(); evHub(c); }}, 'Tuyệt vời!')));
  document.body.append(ov); react('cheer'); if (tiers.length) setTimeout(()=>{ snd('fanfare'); playSeq([{k:'v:ev_tier'}]); }, 900);
}
function evFinish(c, stars, again){
  const st = evState(c), p = P(); evActive(c, st);
  const allow = Math.max(0, Math.min(stars, EV_DAILY_CAP - evGsToday(st)));
  if (allow){ addStars(allow, true); st.gs[nowISO()] = evGsToday(st) + allow; }
  const tiers = evTiers(c, st); save();
  sfx('star'); combo = 0; missRun = 0; setTimeout(burst,100);
  if (stars===3){ snd('fanfare'); setTimeout(()=>snd('applause',2.2),500); } else if (stars===2){ snd('tada'); } else snd('encourage');
  setTimeout(()=>snd('coin', allow||1), 1200); setTimeout(()=>playSeq([{k:'v:ev_done'}]), 800);
  mount(h('div',{class:'screen result evscreen'}, evBackdrop(c),
    h('div',{class:'pop'}, htmlEl(avatarHTML(p, stars===3?'cheer':'happy', 150, true))),
    h('div',{class:'stars pop'}, [1,2,3].map(i=>h('span',{class:i<=stars?'':'off'},'⭐'))),
    h('h2',{}, allow ? '+'+allow+' ⭐ sự kiện '+c.ev.short+'!' : 'Hôm nay bạn đã nhận đủ '+EV_DAILY_CAP+' ⭐ sự kiện rồi'),
    h('p',{class:'mute'}, allow ? 'Hôm nay: '+evGsToday(st)+'/'+EV_DAILY_CAP+' ⭐ từ trò chơi.' : 'Vẫn chơi cho vui nhé, mai lại có thêm sao!'),
    tiers.map(m=>h('p',{style:'font-weight:800;color:var(--pri)'}, '🏆 '+m)),
    h('button',{class:'btn block',onclick:again}, 'Chơi lại'), h('button',{class:'btn soft block',onclick:()=>evHub(c)}, 'Về sự kiện')));
  react(stars===3?'cheer':'happy');
}

/* ---------- game 1: catch the right gift before it falls ---------- */
let EVTOK = 0;
function evCatch(c){
  const tk = ++EVTOK, ok = () => tk === EVTOK && document.body.contains(stage);
  const ws = shuffle(c.ev.words).slice(0,8); let i = 0, right = 0, tries = 0, done = false, replayT;
  const prompt = h('div',{class:'evprompt'}), stage = h('div',{class:'catch'}), bar = h('div',{class:'bar-in'});
  mount(h('div',{class:'screen evscreen'}, evBackdrop(c), h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Thoát',onclick:()=>{ EVTOK++; evHub(c); }},'✕'), h('div',{class:'bar'},bar), h('div',{class:'minichar'}, htmlEl(avatarHTML(P(),'idle',54,true)))), h('h2',{class:'gtitle'}, '🎯 Săn quà từ vựng ', h('button',{class:'mini','aria-label':'Nghe hướng dẫn',onclick:()=>playSeq([{k:'v:ev_catch'}])},'🔊')), prompt, stage));
  prompt.textContent = '🎯 Chuẩn bị nào…'; setTimeout(()=>{ if (ok()) round(); }, 900);
  const lanes = [4, 29, 54, 78];
  function round(){
    if (!ok()) return; bar.style.width = Math.round(i/ws.length*100)+'%';
    if (i >= ws.length) return evFinish(c, right>=7?3:right>=4?2:1, ()=>evCatch(c));
    const w = ws[i], opts = shuffle([w, ...shuffle(c.ev.words.filter(x=>x!==w)).slice(0,3)]); tries = 0; done = false; stage.replaceChildren();
    prompt.textContent = cur==='1' ? '👂 Nghe và chạm vào hình đúng' : '👂 Chạm vào: '+w[0]; const sayIt = () => ok() && !done && playSeq([E(w[0])]);
    sayIt(); clearInterval(replayT); replayT = setInterval(()=>{ if (!ok()){ clearInterval(replayT); return; } sayIt(); }, 4200);
    const lanesShuf = shuffle(lanes), dur = cur==='1' ? 11 : 8.5;
    opts.forEach((o,k)=>{
      const b = h('button',{class:'fitem','aria-label':o[0],style:'left:'+lanesShuf[k]+'%;animation-duration:'+dur+'s;animation-delay:'+(k*.55)+'s'}, h('span',{}, o[2]));
      b.addEventListener('click', ()=>{
        if (done || b.classList.contains('gone')) return;
        if (o === w){ done = true; clearInterval(replayT); if (!tries) right++; b.classList.add('got'); sfx('ok'); stage.querySelectorAll('.fitem').forEach(x=>{ if (x!==b) x.classList.add('gone'); }); i++; setTimeout(round, 1100); }
        else { tries++; sfx('soft'); b.classList.add('gone'); }
      });
      if (o === w) b.addEventListener('animationend', ()=>{ if (!done && ok()){ done = true; clearInterval(replayT); sfx('soft'); prompt.textContent = 'Ôi, quà rơi mất rồi! Cùng thử câu khác nhé.'; i++; setTimeout(round, 1200); } });
      stage.append(b);
    });
  }
}

/* ---------- game 2: memory flip with festival pictures; each flip says the word ---------- */
function evFlip(c){
  const tk = ++EVTOK, ok = () => tk === EVTOK && document.body.contains(grid);
  const ws = shuffle(c.ev.words).slice(0,6), cards = shuffle([...ws, ...ws].map((w,k)=>({w,k}))); let first = null, lock = false, moves = 0, found = 0;
  const grid = h('div',{class:'flipgrid'}), info = h('p',{class:'mute',style:'text-align:center'}, 'Số lượt lật: 0');
  cards.forEach(cd=>{
    const el = h('button',{class:'fcard','aria-label':'Thẻ bài'}, h('span',{class:'back'},'❓'), h('span',{class:'front'}, cd.w[2])); cd.el = el;
    el.addEventListener('click', ()=>{
      if (lock || el.classList.contains('up') || el.classList.contains('ok')) return;
      el.classList.add('up'); snd('pop'); playSeq([E(cd.w[0])]);
      if (!first){ first = cd; return; }
      moves++; info.textContent = 'Số lượt lật: '+moves; const a = first; first = null; lock = true;
      if (a.w === cd.w){ setTimeout(()=>{ a.el.classList.add('ok'); el.classList.add('ok'); sfx('ok'); lock = false; found++; if (found === ws.length) setTimeout(()=>{ if (ok()) evFinish(c, moves<=8?3:moves<=12?2:1, ()=>evFlip(c)); }, 900); }, 500); }
      else setTimeout(()=>{ if (!ok()) return; a.el.classList.remove('up'); el.classList.remove('up'); sfx('soft'); lock = false; }, 1100);
    });
    grid.append(el);
  });
  mount(h('div',{class:'screen evscreen'}, evBackdrop(c), h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Thoát',onclick:()=>{ EVTOK++; evHub(c); }},'✕'), h('div',{class:'bar'}), h('div',{class:'minichar'}, htmlEl(avatarHTML(P(),'idle',54,true)))), h('h2',{class:'gtitle'}, '🃏 Lật thẻ lễ hội'), info, grid));
  setTimeout(()=>playSeq([{k:'v:ev_flip'}]), 300);
}

/* ================= birthdays ================= */
const monthDay = d => d.slice(5);
function myBirthdayToday(a){ return a.bday && a.bday === monthDay(nowISO()); }
/* birthday kids for gift buttons: today and the 2 days after */
function birthdayKids(){
  const t = nowISO(); const days = [0,1,2].map(n=>monthDay(addDays(t,-n)));
  return Object.values(S.accounts).filter(a=>a.id!==ACC && a.bday && days.includes(a.bday));
}
function birthdayPopupMaybe(){
  const p = P(), y = nowISO().slice(0,4); const msgs = [];
  const unseen = (p.giftLog||[]).filter(g=>!g.seen);
  if (myBirthdayToday(p) && p.bdayYear !== y){
    p.bdayYear = y; p.gifted = (p.gifted||0) + 5; save();
    snd('birthday'); setTimeout(burst,300); setTimeout(()=>{ burst(); rain && rain(); }, 900); setTimeout(()=>playSeq([{k:'v:bday_wish'}]), 600);
    const got = unseen.reduce((s,g)=>s+g.n,0); unseen.forEach(g=>g.seen = true); save();
    const ov = h('div',{class:'overlay'}, h('div',{class:'card pop modal',style:'border:6px solid #FF5C8A'}, h('div',{style:'font-size:64px;line-height:1'},'🎂'), htmlEl(avatarHTML(p,'cheer',120,true)),
      h('h2',{}, 'Chúc mừng sinh nhật '+p.name+'!'), h('p',{}, 'Chúc bạn luôn vui vẻ, khỏe mạnh và học thật giỏi! Quà sinh nhật của bạn: +5 ⭐ vào ví sao.'),
      unseen.map(g=>h('p',{style:'font-weight:800;color:var(--pri)'}, '💝 '+g.from+' tặng bạn '+g.n+' ⭐')),
      h('button',{class:'btn block',onclick:()=>ov.remove()}, '🎉 Cảm ơn mọi người!')));
    document.body.append(ov); react('cheer'); return true;
  }
  if (unseen.length){
    unseen.forEach(g=>g.seen = true); save(); snd('magic'); setTimeout(()=>playSeq([{k:'v:ev_gift'}]), 500);
    const ov = h('div',{class:'overlay'}, h('div',{class:'card pop modal'}, h('div',{style:'font-size:64px;line-height:1'},'💝'), h('h2',{}, 'Bạn được tặng sao!'), unseen.map(g=>h('p',{style:'font-weight:800'}, g.from+' tặng bạn '+g.n+' ⭐')),
      h('button',{class:'btn block',onclick:()=>ov.remove()}, 'Cảm ơn bạn!'))); document.body.append(ov); react('happy'); return true;
  }
  return false;
}
function birthdayBanners(){
  const p = P(), out = [];
  if (myBirthdayToday(p)) out.push(h('div',{class:'evban bd'}, h('span',{class:'eve'},'🎂'), h('div',{}, h('b',{},'Hôm nay là sinh nhật của '+p.name+'!'), h('span',{},'Chúc mừng sinh nhật! Các bạn có thể tặng sao cho bạn.'))));
  birthdayKids().forEach(k=>out.push(h('button',{class:'evban bd',onclick:()=>giftScreen(k.id)}, h('span',{class:'eve'},'🎂'), h('div',{}, h('b',{}, (k.bday===monthDay(nowISO())?'Hôm nay là sinh nhật của ':'Mới sinh nhật: ')+k.name+'!'), h('span',{},'Chạm để tặng sao cho '+k.name+' 💝')))));
  return out;
}
function giftScreen(id){
  const me = P(), to = S.accounts[id]; if (!to) return home();
  let n = Math.min(3, chBalance(me)); const bal = chBalance(me);
  const amt = h('b',{class:'bigamt'}, String(n)), msg = h('div',{class:'msg'}, 'Ví sao của bạn: '+bal+' ⭐. Sao tặng được trừ từ ví của bạn (không làm giảm thứ hạng tháng của bạn).');
  const set = v => { n = Math.max(0, Math.min(chBalance(me), v)); amt.textContent = String(n); };
  mount(h('div',{class:'screen'}, topbarEl('Tặng sao sinh nhật', home),
    h('div',{class:'card',style:'align-items:center;text-align:center;display:flex;flex-direction:column;gap:10px'}, h('div',{style:'font-size:48px'},'🎂'), htmlEl(avatarHTML(to,'cheer',130)), h('h2',{}, 'Tặng sao cho '+to.name),
      h('div',{class:'row',style:'justify-content:center;gap:10px'}, h('button',{class:'icon-btn',onclick:()=>set(n-1)},'−'), h('div',{class:'amtbox'}, amt, h('span',{},' ⭐')), h('button',{class:'icon-btn',onclick:()=>set(n+1)},'+')),
      h('div',{class:'row wrap',style:'justify-content:center'}, [1,2,3,5,10].map(v=>h('button',{class:'chip',onclick:()=>set(v)}, v+' ⭐'))),
      msg,
      h('button',{class:'btn block',onclick:()=>{
        if (n < 1){ msg.textContent = 'Hãy chọn ít nhất 1 ⭐ nhé.'; react('worried'); return; }
        if (n > chBalance(me)){ msg.textContent = 'Ví sao của bạn chưa đủ.'; react('worried'); return; }
        me.spent = (me.spent||0) + n; to.gifted = (to.gifted||0) + n; (to.giftLog = to.giftLog||[]).push({from:me.name, n, date:nowISO(), seen:false}); save(); cloudSync();
        snd('coin', Math.min(n,4)); setTimeout(()=>snd('magic'), 400); burst(); react('cheer');
        mount(h('div',{class:'screen result'}, h('div',{class:'pop'}, htmlEl(avatarHTML(me,'cheer',150,true))), h('div',{style:'font-size:56px'},'💝'), h('h2',{}, 'Đã tặng '+n+' ⭐ cho '+to.name+'!'), h('p',{class:'mute'},'Bạn thật tốt bụng. '+to.name+' sẽ rất vui đó!'), h('button',{class:'btn block',onclick:home},'Về trang chủ')));
      }}, '💝 Tặng sao'))));
}
/* birthday tab in the character screen */
function bdayTab(a, tab, msg){
  const [mm, dd] = a.bday ? a.bday.split('-') : ['',''];
  const ms = h('select',{class:'field',id:'bm'}, [h('option',{value:''},'Tháng'), ...Array.from({length:12},(_,i)=>h('option',{value:String(i+1).padStart(2,'0'),selected:mm===String(i+1).padStart(2,'0')}, 'Tháng '+(i+1)))]);
  const ds = h('select',{class:'field',id:'bd'}, [h('option',{value:''},'Ngày'), ...Array.from({length:31},(_,i)=>h('option',{value:String(i+1).padStart(2,'0'),selected:dd===String(i+1).padStart(2,'0')}, String(i+1)))]);
  return [h('p',{class:'mute'}, '🎂 Nhập ngày sinh nhật của bạn. Đến ngày đó bạn sẽ được chúc mừng, nhận +5 ⭐ vào ví và các bạn khác có thể tặng sao cho bạn. (Chỉ cần ngày và tháng.)'),
    h('div',{class:'row'}, ds, ms),
    h('button',{class:'btn',onclick:()=>{ const d = ds.value, m = ms.value; if (!d || !m){ msg.textContent = 'Hãy chọn cả ngày và tháng nhé.'; return; } const lim = [31,29,31,30,31,30,31,31,30,31,30,31][+m-1]; if (+d > lim){ msg.textContent = 'Tháng '+(+m)+' không có ngày '+(+d)+'.'; return; } a.bday = m+'-'+d; save(); cloudSync(); msg.textContent = 'Đã lưu sinh nhật: '+d+'/'+m+' 🎉'; react('cheer'); } }, 'Lưu sinh nhật'),
    a.bday ? h('p',{class:'mute'}, 'Sinh nhật của bạn: '+a.bday.split('-').reverse().join('/')) : null];
}
