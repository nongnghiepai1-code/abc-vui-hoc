/* ABC vui học — CỜ VUA HOÀNG GIA.
   Bàn cờ và quân cờ cắt từ chính bức tranh cung điện mặt trời – mặt trăng (art/chess/).
   Luật đầy đủ (nhập thành, bắt tốt qua đường, phong cấp, chiếu hết, hoà) + máy đấu 3 mức. Tên quân học bằng tiếng Anh.
   Sao thưởng tính riêng: tối đa CH_CAP sao mỗi ngày. */
'use strict';
(function(){
const E_ = window.ChessEngine;
const CH_CAP = 15;
const IMG = 1254, Y0 = 126, Y8 = 1098;
const ASSET = 'art/chess/';
const FS = 0.76; // cỡ quân so với ô (nhỏ lại cho hàng sau không đè hàng tốt)
/* [rộng, cao, tâm đáy, rộng đáy, hệ số] của từng hình quân (ảnh cắt từ bức tranh) */
const SP = {"wR":[130,204,63.5,128,0.996],"wN":[122,196,61.5,118,0.923],"wB":[115,221,57.0,115,0.888],"wQ":[126,213,66.5,118,0.919],"wK":[146,230,70.0,129,1.028],"wP":[87,128,41.0,83,0.708],"bR":[104,147,52.0,103,0.996],"bN":[97,142,48.5,96,0.923],"bB":[91,161,45.0,91,0.888],"bQ":[104,167,54.0,95,0.919],"bK":[118,180,54.0,109,1.028],"bP":[89,116,41.5,80,0.708]};
const LET = {1:'P',2:'N',3:'B',4:'R',5:'Q',6:'K'};
const LEVELS = {
  e:{n:'Dễ', e:'🐣', d:'Bé tập chơi. Máy đi khá ngẫu nhiên.', win:2, draw:1},
  m:{n:'Vừa', e:'🦊', d:'Máy biết bắt quân con bỏ quên.', win:4, draw:2},
  h:{n:'Khó', e:'🐉', d:'Máy nghĩ trước vài nước. Cần suy nghĩ kỹ!', win:7, draw:3}
};
const h_ = (...a) => h(...a);
const snd_ = n => { try { snd(n); } catch(e){} };
const say_ = t => { try { say(t); } catch(e){} };
let RUN = 0;

/* ---------- hình học bàn cờ (giống lúc dựng bàn trống) ---------- */
const Wf = y => 454 + 0.075*(y-490) + 7*Math.pow(Math.min(1,Math.max(0,(y-Y0)/972)), 2.2);
const w0 = Wf(Y0), w8 = Wf(Y8);
function yOfV(v){ const wv = 1/(1/w0 - (v/8)*(1/w0 - 1/w8)); let lo = Y0, hi = Y8; for (let i=0;i<40;i++){ const m=(lo+hi)/2; if (Wf(m) < wv) lo = m; else hi = m; } return (lo+hi)/2; }
const xOfU = (u, y) => 630 + (u-4)*Wf(y)/4;
const YV = []; for (let k=0;k<=80;k++) YV.push(yOfV(k/10));
const yV = v => { const k = Math.min(79, Math.max(0, Math.floor(v*10))), t = v*10-k; return YV[k]*(1-t) + YV[k+1]*t; };
function pointToUV(px, py){ if (py < Y0 || py > Y8) return null; const w = Wf(py), v = 8*(1/w0-1/w)/(1/w0-1/w8), u = 4+4*(px-630)/w; if (u<0||u>=8||v<0||v>=8) return null; return {u, v}; }

/* ---------- dữ liệu hồ sơ ---------- */
function C(){ const p = P(); p.chess = p.chess || {plays:0, wins:{e:0,m:0,h:0}, draws:0}; return p.chess; }
function dayState(){ const c = C(), t = TODAY(); if (!c.day || c.day.date !== t) c.day = {date:t, stars:0, first:{}}; return c.day; }
function award(n, lvl, win){
  const c = C(), day = dayState(); let bonus = 0;
  if (win && !day.first[lvl]){ day.first[lvl] = 1; bonus = 1; }
  const want = n + bonus, room = Math.max(0, CH_CAP - day.stars), got = Math.min(want, room);
  day.stars += got; c.plays++; if (win) c.wins[lvl] = (c.wins[lvl]||0)+1;
  if (got > 0) addStars(got, true); else save();
  return {got, bonus, capped: got < want};
}

/* ---------- ảnh quân + kiểm tra bấm trúng quân ---------- */
const IMGS = {}, ALPHA = {};
function loadImgs(){ Object.keys(SP).forEach(k=>{ if (IMGS[k]) return; const im = new Image(); im.src = ASSET+k+'.webp'; IMGS[k] = im;
  im.onload = () => { try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im,0,0); ALPHA[k] = g.getImageData(0,0,c.width,c.height); } catch(e){} }; }); }
const alphaAt = (k, x, y) => { const d = ALPHA[k]; if (!d) return 255; x = Math.floor(x); y = Math.floor(y); if (x<0||y<0||x>=d.width||y>=d.height) return 0; return d.data[(y*d.width+x)*4+3]; };

/* ---------- ván cờ ---------- */
function game(level, mySide){
  const token = ++RUN; const alive = () => RUN === token && document.body.contains(root);
  const st = E_.start(); st.keys.push(E_.key(st));
  const flip = mySide === -1;
  const hist = []; let sel = -1, targets = [], last = null, over = false, busy = false, hints = 3, hintUsed = 0, hintMove = null, moves = 0;
  const capMine = [], capAI = [];
  const els = {}; // sq -> {el, k, z}
  const lv = LEVELS[level];
  const uvOf = sq => { const f = sq&7, r = sq>>3; return flip ? {u:7-f, j:r} : {u:f, j:7-r}; };

  const board = h_('div',{class:'chboard'});
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox','0 0 '+IMG+' '+IMG); svg.setAttribute('class','chsvg'); board.append(svg);
  const msg = h_('div',{class:'chmsg','aria-live':'polite'});
  const trayAI = h_('div',{class:'chtray'}), trayMe = h_('div',{class:'chtray'});
  const bHint = h_('button',{class:'chbtn',onclick:()=>hint()}), bUndo = h_('button',{class:'chbtn',onclick:()=>undo()});
  const bRes = h_('button',{class:'chbtn warn',onclick:()=>resign()}, '🏳️ Xin thua');
  const me = P();
  const root = h_('div',{class:'screen nonav chscr'},
    h_('div',{class:'gtop'}, h_('button',{class:'icon-btn','aria-label':'Thoát',onclick:()=>{ RUN++; hub(); }}, icEl('x')), h_('h2',{class:'advh'}, 'Cờ vua hoàng gia'), h_('div',{class:'chip'}, icEl('star'), String(chBalance(me)))),
    h_('div',{class:'chrow'}, h_('span',{class:'chwho'}, lv.e+' Máy · '+lv.n), trayAI),
    h_('div',{class:'chwrap'}, board),
    h_('div',{class:'chrow'}, h_('span',{class:'chwho'}, '🙂 '+me.name+' · '+(flip?'quân Đen':'quân Trắng')), trayMe),
    msg,
    h_('div',{class:'chbtns'}, bHint, level==='e' ? bUndo : null, bRes));
  mount(root); loadImgs();

  /* đặt hình quân lên bàn theo hình học thật */
  function place(el, k, sq){
    const {u,j} = uvOf(sq), s = SP[k], yb = yV(j+0.95), xc = xOfU(u+0.5, yb), tw = Wf(yb)/4;
    const dw = FS*tw*s[4]*s[0]/s[3], sc = dw/s[0], dh = s[1]*sc;
    el.style.width = (dw/IMG*100)+'%'; el.style.left = ((xc - s[2]*sc)/IMG*100)+'%'; el.style.top = ((yb - dh)/IMG*100)+'%'; el.style.zIndex = String(10+j);
    return {left:xc - s[2]*sc, top:yb-dh, sc, k};
  }
  function mk(sq, code){
    const k = (code>0?'w':'b')+LET[Math.abs(code)]; const el = h_('img',{class:'chp',src:ASSET+k+'.webp',alt:'',draggable:'false'});
    board.append(el); const g = place(el,k,sq); els[sq] = {el, k, g}; return els[sq];
  }
  function renderAll(){ board.querySelectorAll('.chp').forEach(e=>e.remove()); Object.keys(els).forEach(k=>delete els[k]); for (let sq=0;sq<64;sq++) if (st.b[sq]) mk(sq, st.b[sq]); overlay(); trays(); btns(); }

  /* lớp tô sáng (SVG) */
  function poly(sq, cls, shrink){
    const {u,j} = uvOf(sq), pad = shrink||0; const pts = [[u+pad,j+pad],[u+1-pad,j+pad],[u+1-pad,j+1-pad],[u+pad,j+1-pad]].map(([a,b])=>{ const y = yV(b); return xOfU(a,y).toFixed(1)+','+y.toFixed(1); }).join(' ');
    return '<polygon class="'+cls+'" points="'+pts+'"/>';
  }
  function dot(sq, cap){
    const {u,j} = uvOf(sq), y = yV(j+(cap?0.84:0.58)), x = xOfU(u+0.5,y), tw = Wf(y)/4;
    return cap ? '<ellipse class="tgcap" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+(tw*0.46).toFixed(1)+'" ry="'+(tw*0.2).toFixed(1)+'"/>'
               : '<ellipse class="tgdot" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+(tw*0.22).toFixed(1)+'" ry="'+(tw*0.13).toFixed(1)+'"/>';
  }
  function overlay(){
    let s = '';
    if (last){ s += poly(last.f,'lm'); s += poly(last.t,'lm'); }
    if (sel >= 0) s += poly(sel,'sl');
    const chk = E_.inCheck(st); if (chk) s += poly(E_.kingSq(st.b, st.side),'ck');
    if (hintMove){ s += poly(hintMove.f,'ht',0.06); s += poly(hintMove.t,'ht',0.06); }
    targets.forEach(m=>{ const cap = st.b[m.t] || m.fl==='e'; s += dot(m.t, !!cap); });
    svg.innerHTML = s;
  }
  function trays(){
    const fill = (box, list) => { box.replaceChildren(...list.map(c=>h_('img',{src:ASSET+(c>0?'w':'b')+LET[Math.abs(c)]+'.webp',alt:'',draggable:'false'}))); };
    fill(trayAI, capAI); fill(trayMe, capMine);
  }
  function btns(){
    bHint.textContent = '💡 Gợi ý ('+hints+')'; bHint.disabled = over || hints<=0 || busy || st.side !== mySide;
    bUndo.textContent = '↩️ Đi lại'; bUndo.disabled = over || busy || hist.length < 2 || st.side !== mySide;
    bRes.disabled = over;
  }
  const setMsg = (t, cls) => { msg.className = 'chmsg'+(cls?' '+cls:''); msg.textContent = t; };
  const mvText = (m, pc) => { const n = E_.NAME[Math.abs(pc)]; return n[0]+' '+E_.sqName(m.f)+' → '+E_.sqName(m.t)+(m.fl==='c' ? ' (nhập thành)' : ''); };

  /* thực hiện nước đi (có hoạt ảnh) */
  function apply(m, who, done){
    const pc = st.b[m.f], target = m.fl==='e' ? m.t - 8*st.side : m.t, capCode = m.fl==='e' ? st.b[target] : st.b[m.t];
    const mover = els[m.f]; const u = E_.play(st, m);
    hist.push({m, u, who, cap:capCode, prevLast:last});
    if (capCode){ (who==='me' ? capMine : capAI).push(capCode); const ce = els[target]; if (ce){ ce.el.classList.add('cap'); setTimeout(()=>ce.el.remove(), 420); delete els[target]; } snd_('pop'); } else snd_('tick');
    delete els[m.f];
    if (mover){
      let k = mover.k;
      if (m.p){ k = (pc>0?'w':'b')+LET[m.p]; mover.el.src = ASSET+k+'.webp'; mover.k = k; }
      els[m.t] = mover; mover.g = place(mover.el, k, m.t);
    }
    if (m.fl==='c'){ const hr = m.t>>3, fromR = (m.t&7)===6 ? hr*8+7 : hr*8, toR = (m.t&7)===6 ? hr*8+5 : hr*8+3, re = els[fromR]; if (re){ delete els[fromR]; els[toR] = re; re.g = place(re.el, re.k, toR); } }
    last = {f:m.f, t:m.t}; sel = -1; targets = []; hintMove = null; moves++;
    overlay(); trays(); btns();
    setTimeout(()=>{ if (alive()) done(); }, 360);
  }
  function afterMove(who, m, pc){
    const s = E_.status(st);
    if (s.over) return finish(s);
    const text = (who==='me' ? 'Con đi: ' : 'Máy đi: ') + mvText(m, pc);
    if (s.check){ snd_('wrong'); say_('Check!'); }
    if (who==='me'){ setMsg(text+(s.check ? ' · Chiếu! (Check!)' : '')+' · Máy đang nghĩ…'); aiTurn(); }
    else { setMsg(text+(s.check ? ' · Vua của con bị chiếu! (Check!)' : '')+' · Đến lượt con.', s.check?'warn':''); busy = false; btns(); }
  }
  function myMove(m){
    const pc = st.b[m.f]; busy = true; btns();
    apply(m, 'me', ()=>afterMove('me', m, pc));
  }
  function aiTurn(){
    busy = true; btns();
    setTimeout(()=>{ if (!alive() || over) return;
      const m = E_.pick(st, level); if (!m){ busy = false; return; }
      const pc = st.b[m.f]; apply(m, 'ai', ()=>afterMove('ai', m, pc)); }, 450);
  }

  /* chạm vào bàn */
  function clickSq(sq){
    if (over || busy || st.side !== mySide) return;
    const pcs = st.b[sq];
    if (sel >= 0){ const mv = targets.filter(m=>m.t===sq); if (mv.length){ if (mv[0].p) return promo(mv); return myMove(mv[0]); } }
    if (pcs && (pcs>0?1:-1) === mySide){
      sel = sq; hintMove = null; targets = E_.legalFrom(st, sq); const n = E_.NAME[Math.abs(pcs)];
      overlay(); snd_('tick'); say_(n[0]);
      setMsg(n[0]+' = '+n[1]+(targets.length ? '. Chạm ô có chấm để đi.' : '. Quân này chưa đi được, chọn quân khác nhé.'));
    } else { sel = -1; targets = []; overlay(); if (sel<0 && pcs) setMsg('Đó là quân của máy. Chọn quân của con nhé!'); }
  }
  function promo(mv){
    const ov = h_('div',{class:'overlay'}, h_('div',{class:'card pop modal chpromo'}, h_('h2',{}, 'Tốt lên chức!'), h_('p',{}, 'Con muốn đổi thành quân nào?'),
      h_('div',{class:'chpick'}, [5,4,3,2].map(t=>{ const n = E_.NAME[t]; return h_('button',{onclick:()=>{ ov.remove(); myMove(mv.find(m=>m.p===t)); say_(n[0]); }}, h_('img',{src:ASSET+(mySide===1?'w':'b')+LET[t]+'.webp',alt:''}), h_('b',{}, n[0]), h_('span',{}, n[1])); }))));
    document.body.append(ov);
  }
  board.addEventListener('pointerdown', ev=>{
    const r = board.getBoundingClientRect(), px = (ev.clientX-r.left)/r.width*IMG, py = (ev.clientY-r.top)/r.height*IMG;
    // quân đứng trước (z cao) được ưu tiên nếu bấm trúng phần có hình
    const list = Object.keys(els).map(Number).sort((a,b)=>Number(els[b].el.style.zIndex)-Number(els[a].el.style.zIndex));
    for (const sq of list){ const e = els[sq], g = e.g; if (e.el.classList.contains('cap')) continue; const lx = (px-g.left)/g.sc, ly = (py-g.top)/g.sc;
      if (lx>=0 && ly>=0 && lx<SP[e.k][0] && ly<SP[e.k][1] && alphaAt(e.k,lx,ly) > 40) return clickSq(sq); }
    const uv = pointToUV(px, py); if (!uv) return; const j = Math.floor(uv.v), u = Math.floor(uv.u);
    clickSq(flip ? (j*8 + (7-u)) : ((7-j)*8 + u));
  });

  function hint(){
    if (over || busy || hints<=0 || st.side !== mySide) return;
    const m = E_.pick(st, 'm'); if (!m) return; hints--; hintUsed++; hintMove = m; sel = -1; targets = []; overlay(); btns();
    const n = E_.NAME[Math.abs(st.b[m.f])]; setMsg('Gợi ý: đi '+n[0]+' ('+n[1]+') từ '+E_.sqName(m.f)+' đến '+E_.sqName(m.t)+'. Chạm vào quân đó nhé!'); say_(n[0]);
  }
  function undo(){
    if (over || busy || hist.length < 2 || st.side !== mySide) return;
    for (let i=0;i<2;i++){ const x = hist.pop(); E_.unmake(st, x.m, x.u); st.keys.pop(); if (x.cap) (x.who==='me' ? capMine : capAI).pop(); }
    last = hist.length ? {f:hist[hist.length-1].m.f, t:hist[hist.length-1].m.t} : null; sel = -1; targets = []; hintMove = null;
    renderAll(); setMsg('Đã đi lại. Con đi nước khác nhé!');
  }
  function resign(){
    if (over) return;
    const ov = h_('div',{class:'overlay'}, h_('div',{class:'card pop modal'}, h_('h2',{}, 'Xin thua ván này?'), h_('p',{}, 'Con sẽ không có sao ở ván này. Chơi lại ván mới rất dễ!'),
      h_('button',{class:'btn block',onclick:()=>ov.remove()}, 'Chơi tiếp'), h_('button',{class:'btn soft block',onclick:()=>{ ov.remove(); finish({over:true, result:'resign', winner:-mySide}); }}, 'Xin thua')));
    document.body.append(ov);
  }

  function finish(s){
    over = true; busy = true; btns(); overlay();
    const win = s.winner === mySide, draw = s.winner === 0; const c = C();
    let stars = win ? Math.max(1, lv.win - hintUsed) : draw ? lv.draw : 0;
    const a = award(stars, level, win);
    const why = {mate:'Chiếu hết!', stalemate:'Hết nước đi (hoà).', insufficient:'Không đủ quân để chiếu hết (hoà).', fifty:'50 nước không bắt quân (hoà).', repeat:'Lặp lại thế cờ 3 lần (hoà).', resign:'Con đã xin thua.'}[s.result] || '';
    if (s.result==='mate'){ say_('Checkmate!'); }
    if (win){ snd_('fanfare'); setTimeout(burst,300); }
    const parts = [why];
    if (win && hintUsed) parts.push('Dùng '+hintUsed+' gợi ý nên bớt '+hintUsed+' sao.');
    if (a.bonus) parts.push('+1 sao thưởng thắng lần đầu hôm nay ở mức '+lv.n+'.');
    if (a.capped) parts.push('Hôm nay con đã gần/đủ '+CH_CAP+' sao Cờ vua. Mai chơi tiếp nhé!');
    if (!win && !draw) parts.push('Thua cũng không sao, ván sau con sẽ giỏi hơn!');
    setTimeout(()=>{ if (!alive()) return;
      resScreen({st: win?(hintUsed?2:3) : draw?2 : 1, earned:a.got, title: win ? 'Con thắng rồi! 👑' : draw ? 'Hoà nhau!' : s.result==='resign' ? 'Hẹn ván sau!' : 'Máy thắng ván này',
        lead: parts.filter(Boolean).join(' '), score: moves ? Math.ceil(moves/1)+'' : '0', scoreLbl:'nước con đã đi',
        primary:['Chơi ván mới', ()=>game(level, mySide), 'redo'], second:['Về Cờ vua', hub, 'game']}); }, win||s.result==='mate' ? 1400 : 600);
  }

  renderAll();
  if (st.side !== mySide){ setMsg('Máy đi trước…'); aiTurn(); }
  else setMsg('Lượt của con! Chạm vào một quân của con (quân '+(flip?'Đen':'Trắng')+').');
  /* cho kiểm thử: đặt thế cờ từ FEN, bấm ô */
  function setup(fen){ const x = E_.fromFEN(fen); st.b.set(x.b); st.side = x.side; st.cast = x.cast; st.ep = x.ep; st.half = 0; st.keys.length = 0; st.keys.push(E_.key(st)); hist.length = 0; capMine.length = 0; capAI.length = 0; last = null; sel = -1; targets = []; over = false; busy = false; renderAll(); }
  return {st, setup, clickSq, els};
}

/* ---------- sảnh ---------- */
function hub(){
  RUN++; const p = P(), c = C(), day = dayState();
  let level = c.lastLevel || 'e', side = c.lastSide || 1;
  const lvBox = h_('div',{class:'chlevels'}), sideBox = h_('div',{class:'chsides'});
  const drawL = () => lvBox.replaceChildren(...Object.keys(LEVELS).map(k=>{ const L = LEVELS[k];
    return h_('button',{class:'chlv'+(k===level?' on':''),onclick:()=>{ level = k; drawL(); }}, h_('span',{class:'le'}, L.e), h_('b',{}, L.n), h_('small',{}, L.d), h_('span',{class:'lw'}, 'Thắng +'+L.win+'⭐'+(c.wins&&c.wins[k] ? ' · đã thắng '+c.wins[k] : ''))); }));
  const drawS = () => sideBox.replaceChildren(
    h_('button',{class:'chside'+(side===1?' on':''),onclick:()=>{ side = 1; drawS(); }}, h_('img',{src:ASSET+'wK.webp',alt:''}), h_('b',{}, 'Quân Trắng'), h_('small',{}, 'Con đi trước')),
    h_('button',{class:'chside'+(side===-1?' on':''),onclick:()=>{ side = -1; drawS(); }}, h_('img',{src:ASSET+'bK.webp',alt:''}), h_('b',{}, 'Quân Đen'), h_('small',{}, 'Máy đi trước')));
  drawL(); drawS();
  const names = h_('div',{class:'chnames'}, [6,5,4,3,2,1].map(t=>{ const n = E_.NAME[t]; return h_('button',{onclick:()=>{ say_(n[0]); snd_('tick'); }}, h_('img',{src:ASSET+'w'+LET[t]+'.webp',alt:''}), h_('b',{}, n[0]), h_('span',{}, n[1])); }));
  loadImgs();
  mount(h_('div',{class:'screen nonav chhub'},
    h_('div',{class:'gtop'}, h_('button',{class:'icon-btn','aria-label':'Về trang chủ',onclick:home}, icEl('left')), h_('h2',{class:'advh'}, 'Cờ vua hoàng gia'), h_('div',{class:'chip'}, icEl('star'), String(chBalance(p)))),
    h_('div',{class:'chhero'}, h_('img',{src:ASSET+'hero.webp',alt:'Bàn cờ vua hoàng gia'})),
    h_('p',{class:'mute',style:'text-align:center;margin:0'}, 'Bàn cờ của cung điện Mặt Trời và Mặt Trăng. Chơi với máy, thắng để nhận sao!'),
    lvBox, sideBox,
    h_('button',{class:'btn block',onclick:()=>{ c.lastLevel = level; c.lastSide = side; save(); snd_('start'); game(level, side); }}, 'Bắt đầu ván cờ', icEl('arrow')),
    h_('div',{class:'advrkday',style:'text-align:center'}, '⭐ Hôm nay: ', h_('b',{}, day.stars+'/'+CH_CAP), ' sao Cờ vua'),
    h_('h3',{class:'chh3'}, 'Học tên quân cờ bằng tiếng Anh (chạm để nghe)'), names,
    h_('div',{class:'foot2'}, h_('button',{onclick:home}, icEl('home'), 'Về trang chủ'))));
  setTimeout(()=>react('wink'), 250);
}
window.chessHub = hub; window.chessGame = game;

/* ---------- gắn vào trang chủ ---------- */
function banner(){ return h_('button',{class:'advban chban',onclick:()=>{ snd_('start'); hub(); }}, h_('span',{class:'ae'}, '♟️'), h_('div',{}, h_('b',{}, 'Cờ vua hoàng gia'), h_('span',{}, 'Đấu cờ với máy, học tên quân cờ tiếng Anh, kiếm sao!')), h_('span',{class:'chev'}, icEl('arrow'))); }
const _home = home;
home = function(){ _home(); try { const t = document.querySelector('.talkban'); if (t && !document.querySelector('.chban')) t.parentNode.insertBefore(banner(), t); } catch(e){ console.warn(e); } };
/* nếu trang chủ đã vẽ trước khi các tệp này tải xong thì vẽ lại để có đủ biểu ngữ */
window.addEventListener('load', ()=>setTimeout(()=>{ try { if (ACC && document.querySelector('.talkban') && !document.querySelector('.chban')) home(); } catch(e){} }, 50));
})();
