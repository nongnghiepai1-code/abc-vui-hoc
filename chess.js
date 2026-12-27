/* ABC vui học — CỜ VUA. Luật và máy đánh ở chess-logic.js.
   Đấu với máy (sức theo lớp) hoặc hai bé đấu nhau trên một máy.
   Sao chỉ khi đấu với máy: thắng 5, hòa 2, thua mà đi đủ 15 nước 1; tối đa CHESS_CAP mỗi ngày. Dữ liệu: p.chess. */
'use strict';
(function(){
const CHESS_CAP = 10;
/* quân cờ cắt từ ảnh mẫu của gia đình: trắng ngà viền vàng, xanh đêm viền bạc */
const pieceImg = (t, white) => h('img',{class:'cpc c'+t, src:'art/chess/'+(white?'w':'b')+t.toLowerCase()+'.png', alt:'', draggable:'false'});
const NAME = {K:'Vua', Q:'Hậu', R:'Xe', B:'Tượng', N:'Mã', P:'Tốt'};
const HOW = {K:'đi một ô, mọi hướng. Phải giữ Vua an toàn.', Q:'đi thẳng hoặc chéo, xa bao nhiêu cũng được.', R:'đi thẳng ngang, dọc.',
  B:'đi chéo.', N:'nhảy hình chữ L, được nhảy qua quân khác.', P:'đi thẳng 1 ô (lần đầu được 2), ăn quân chéo.'};
const LEVEL = {'1':{who:'Gà con 🐣', undo:99, hint:99}, '5':{who:'Cáo nhỏ 🦊', undo:3, hint:3}, '7':{who:'Đại bàng 🦅', undo:1, hint:1}};
const WHY = {mate:'Chiếu hết', stalemate:'Hết nước đi mà không bị chiếu: hòa', material:'Không đủ quân để chiếu hết: hòa', fifty:'50 nước không ăn quân, không đi Tốt: hòa', repeat:'Thế cờ lặp 3 lần: hòa'};
function D(){ const p = P(); p.chess = p.chess || {wins:0, losses:0, draws:0};
  if (!p.chess.day || p.chess.day.date !== TODAY()) p.chess.day = {date:TODAY(), stars:0}; return p.chess; }
function speak(t){ try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'vi-VN'; u.rate = .9;
  const v = speechSynthesis.getVoices().find(x=>/^vi/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch(e){} }

let G = null;
const live = () => G && document.body.contains(G.root) && ACC === G.who;
const grade = () => LEVEL[String(P().grade)] ? String(P().grade) : '5';

function menu(){
  G = null; const p = P(), d = D(), lv = LEVEL[grade()];
  const saved = d.saved && d.saved.s;
  mount(h('div',{class:'screen nonav cscr'},
    h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Về trang chủ',onclick:home}, icEl('left')), h('h2',{class:'advh'}, '♟️ Cờ vua'), h('div',{class:'chip'}, icEl('star'), String(chBalance(p)))),
    h('img',{class:'csky',src:'art/chess/sky.jpg',alt:''}),
    h('p',{class:'morder'}, 'Đối thủ của con: ', h('b',{}, lv.who)),
    h('p',{class:'mute',style:'text-align:center;margin:0'}, 'Thắng '+d.wins+' · Hòa '+d.draws+' · Thua '+d.losses+' · Sao cờ hôm nay '+d.day.stars+'/'+CHESS_CAP),
    saved ? h('button',{class:'btn block',onclick:()=>play(d.saved.two, d.saved)}, 'Đánh tiếp ván dở ▶') : null,
    h('button',{class:'btn block'+(saved?' soft':''),onclick:()=>play(false)}, 'Đấu với máy'),
    h('button',{class:'btn soft block',onclick:()=>play(true)}, '👫 Hai bạn đấu nhau'),
    h('div',{class:'card'}, h('b',{}, 'Cách đi của các quân'), Object.keys(NAME).map(k=>h('p',{class:'chow'}, h('span',{}, pieceImg(k, true)), h('span',{}, h('b',{}, NAME[k]+': '), HOW[k]))))));
}

function play(two, saved){
  const lv = LEVEL[grade()], d = D();
  G = {who:ACC, two, s: saved ? saved.s : Co.start(), seen: saved ? saved.seen : [], hist:[], mine: saved ? saved.mine : 0,
    undo: saved ? saved.undo : lv.undo, hint: saved ? saved.hint : lv.hint, sel:-1, last:null, tip:null, busy:false, over:false, promo:null};
  delete d.saved;
  G.turn = h('p',{class:'morder'}); G.board = h('div',{class:'cboard',role:'grid'}); G.msg = h('div',{class:'mmsg','aria-live':'polite'}); G.tools = h('div',{class:'ctools'});
  G.root = h('div',{class:'screen nonav cscr'},
    h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Thoát',onclick:menu}, icEl('x')), h('h2',{class:'advh'}, two ? '👫 Hai bạn' : lv.who), h('span',{style:'width:48px'})),
    G.turn, G.board, G.msg, G.tools);
  mount(G.root); keep(); paint();
}
/* lưu ván đang dở để thoát ra không mất */
function keep(){ const d = D(); if (G.over) delete d.saved; else if (G.seen.length) d.saved = {two:G.two, s:G.s, seen:G.seen.slice(-101), mine:G.mine, undo:G.undo, hint:G.hint}; save(); }
function say_(t){ G.msg.textContent = t; }

function paint(){
  if (!live()) return;
  const s = G.s, moves = G.sel >= 0 ? Co.legal(s).filter(m=>m.f===G.sel) : [];
  const check = Co.inCheck(s) ? s.b.indexOf(s.w?'K':'k') : -1;
  G.board.replaceChildren(...s.b.map((pc, i)=>{
    const cls = ['csq', ((i>>3)+(i&7))%2 ? 'dk' : 'lt'];
    if (i===G.sel) cls.push('sel');
    if (moves.some(m=>m.t===i)) cls.push(pc ? 'eat' : 'go');
    if (G.last && (G.last.f===i || G.last.t===i)) cls.push('last');
    if (G.tip && (G.tip.f===i || G.tip.t===i)) cls.push('tip');
    if (i===check) cls.push('chk');
    const label = 'abcdefgh'[i&7]+(8-(i>>3))+(pc ? ' '+NAME[pc.toUpperCase()]+(Co.isW(pc)?' trắng':' xanh') : '');
    return h('button',{class:cls.join(' '),'aria-label':label,onclick:()=>tap(i)}, pc ? pieceImg(pc.toUpperCase(), Co.isW(pc)) : null);
  }));
  G.turn.textContent = G.over ? 'Ván cờ kết thúc' : G.two ? 'Lượt quân '+(s.w?'TRẮNG':'XANH') : s.w ? 'Đến lượt con (quân trắng)' : 'Máy đang nghĩ...';
  const tools = [];
  if (G.over) tools.push(h('button',{class:'btn block',onclick:()=>play(G.two)}, 'Ván mới'));
  else if (G.promo) tools.push(h('b',{}, 'Phong cấp thành:'), ...G.promo.map(m=>h('button',{class:'btn soft sm cpro',onclick:()=>move(m)}, pieceImg(m.p.toUpperCase(), Co.isW(m.p)), NAME[m.p.toUpperCase()])));
  else {
    if (!G.two) tools.push(
      h('button',{class:'btn soft sm',disabled:!G.hist.length || !G.undo || G.busy,onclick:undo}, '↩ Đi lại'+(G.undo<99?' ('+G.undo+')':'')),
      h('button',{class:'btn soft sm',disabled:!G.hint || G.busy || !s.w,onclick:hint}, '💡 Gợi ý'+(G.hint<99?' ('+G.hint+')':'')));
    tools.push(h('button',{class:'btn soft sm',onclick:()=>{ delete D().saved; save(); play(G.two); }}, 'Ván mới'));
  }
  G.tools.replaceChildren(...tools);
}
function tap(i){
  if (!live() || G.over || G.busy || G.promo || (!G.two && !G.s.w)) return;
  const s = G.s, pc = s.b[i], target = G.sel >= 0 ? Co.legal(s).filter(m=>m.f===G.sel && m.t===i) : [];
  if (target.length){
    if (target.length > 1 && grade() !== '1'){ G.promo = target; say_('Tốt tới đích! Chọn quân mới.'); return paint(); }
    return move(target[0]);
  }
  if (pc && Co.isW(pc) === s.w){
    G.sel = i; G.tip = null; const t = pc.toUpperCase();
    say_(NAME[t]+': '+HOW[t]+(Co.legal(s).some(m=>m.f===i) ? '' : ' Quân này chưa đi được.'));
    if (grade()==='1') speak(NAME[t]+'. '+HOW[t]);
  } else { if (G.sel >= 0) say_('Không đi được tới ô đó. Chọn ô có chấm nhé.'); G.sel = -1; }
  paint();
}
function move(m){
  const s = G.s, mine = G.two || s.w;
  G.hist.push({s, seen:G.seen.length, mine:G.mine, last:G.last});
  G.s = Co.apply(s, m); G.seen.push(Co.key(G.s)); if (!G.two && s.w) G.mine++;
  G.sel = -1; G.tip = null; G.promo = null; G.last = m; sfx(s.b[m.t] ? 'ok' : 'soft');
  const end = Co.result(G.s, G.seen);
  if (end) return finish(end);
  let note = Co.inCheck(G.s) ? 'Chiếu! Vua đang bị tấn công, phải đỡ ngay.' : '';
  /* lớp 1: báo khi quân vừa bị máy nhắm tới */
  if (!G.two && !mine && !note && grade()==='1'){ const hit = Co.legal(Object.assign({}, G.s, {w:false})).find(x=>G.s.b[x.t]); if (hit){ note = 'Cẩn thận! '+NAME[G.s.b[hit.t].toUpperCase()]+' của con đang bị nhắm.'; speak(note); } }
  say_(note); keep(); paint();
  if (!G.two && !G.s.w) think();
}
function think(){
  const game = G; game.busy = true; paint();
  setTimeout(()=>{ if (G !== game || !live()) return; const m = Co.bot(game.s, grade()); game.busy = false; if (m) move(m); }, 500);
}
function undo(){
  if (!live() || G.busy || !G.undo || G.hist.length < 2) return;
  G.hist.pop(); const back = G.hist.pop();
  G.s = back.s; G.seen.length = back.seen; G.mine = back.mine; G.last = back.last; G.sel = -1; G.tip = null; if (G.undo < 99) G.undo--;
  say_('Con đi lại nước khác nhé.'); keep(); paint();
}
function hint(){
  if (!live() || G.busy || !G.hint) return;
  G.tip = Co.best(G.s, grade()==='7' ? 3 : 2); if (G.hint < 99) G.hint--; G.sel = -1;
  say_('Thử xem hai ô viền xanh. Vì sao nước này hay?'); keep(); paint();
}
function finish(end){
  G.over = true; const d = D(), loserWhite = G.s.w;
  let text, got = 0;
  if (G.two) text = end==='mate' ? 'Chiếu hết! Quân '+(loserWhite?'XANH':'TRẮNG')+' thắng.' : WHY[end]+'.';
  else {
    const res = end!=='mate' ? 'draws' : loserWhite ? 'losses' : 'wins'; d[res]++;
    const want = res==='wins' ? 5 : res==='draws' ? 2 : G.mine >= 15 ? 1 : 0;
    got = Math.min(want, Math.max(0, CHESS_CAP - d.day.stars)); d.day.stars += got; if (got) addStars(got, true);
    text = (res==='wins' ? '🏆 Con thắng rồi! Chiếu hết!' : res==='losses' ? 'Máy chiếu hết. Ván sau mình để ý Vua hơn nhé!' : WHY[end]+'.')
      + (got ? ' +'+got+' ⭐' : want ? ' Hôm nay con đủ '+CHESS_CAP+' sao cờ rồi.' : '');
    if (res==='wins') snd('fanfare');
  }
  keep(); say_(text); if (grade()==='1') speak(text); paint();
}
window.chessMenu = menu;

/* ---------- gắn vào trang chủ ---------- */
const _home = home;
home = function(){ _home(); try {
  const t = document.querySelector('.talkban'); if (!t || !P() || document.querySelector('.chessban')) return;
  t.parentNode.insertBefore(h('button',{class:'advban chessban',onclick:()=>{ snd('start'); menu(); }},
    h('span',{class:'ae'}, '♟️'), h('div',{}, h('b',{}, 'Cờ vua'), h('span',{}, 'Đấu với máy hoặc với bạn')), h('span',{class:'chev'}, icEl('arrow'))), t);
} catch(e){ console.warn(e); } };
})();
