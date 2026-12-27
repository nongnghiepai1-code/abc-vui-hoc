/* ABC vui học — MÔN TOÁN. Lớp 1: Chợ trái cây (cuối tệp). Lớp 5 và 7: Tiệm bánh phân số.
   Mỗi lượt 8 đơn cộng/trừ phân số, 4 nấc khó. Sinh đề và chấm ở math-logic.js (kiểm thử: node tools/test-math.js).
   Sao: tối đa MATH_CAP mỗi ngày, tách riêng với nhiệm vụ, chơi tự do và Đấu trường. Dữ liệu: p.math. */
'use strict';
(function(){
const TOTAL = 8, MATH_CAP = 20;
const NAMES = {congmau:'cộng/trừ luôn cả mẫu số', quendoitu:'đổi mẫu mà quên đổi tử', khac:'đếm hoặc tính nhầm'};
const WHY = {
  congmau:'Mẫu cho biết bánh cắt mấy phần, nên không cộng hay trừ mẫu. Quy đồng trước nhé.',
  quendoitu:'Mẫu chung đúng rồi! Khi đổi mẫu, tử cũng phải đổi theo.',
  khac:'Chưa đúng. Con đếm lại số phần được tô nhé.'
};
function M(){ const p = P(); p.math = p.math || {level:1, plays:0, right:0, err:{}}; p.math.err = p.math.err || {};
  if (!p.math.day || p.math.day.date !== TODAY()) p.math.day = {date:TODAY(), stars:0}; return p.math; }

const frac = (n, d) => h('span',{class:'mfrac'}, h('span',{}, String(n)), h('span',{}, String(d)));
const bar = (parts, fill, cls) => h('div',{class:'mbar'}, Array.from({length:parts}, (_,i)=>h('i',{class:i<fill?cls:''})));
let cur_ = null;   /* lượt đang chơi */

function start(){
  const G = {who:ACC, idx:0, first:0, earned:0, redo:[], notes:{}, streak:0, fails:0};
  G.progress = h('b',{}); G.order = h('p',{class:'morder'}); G.question = h('div',{class:'mq'}); G.bars = h('div',{'aria-hidden':'true'});
  G.num = h('button',{class:'mbox','aria-label':'Tử số',onclick:()=>focus('num')});
  G.den = h('button',{class:'mbox','aria-label':'Mẫu số',onclick:()=>focus('den')});
  G.msg = h('div',{class:'mmsg','aria-live':'polite'});
  G.go = h('button',{class:'btn mgo',onclick:submit}, 'Giao bánh');
  const key = (label, fn, extra) => h('button',Object.assign({class:'mkey',onclick:fn}, extra||{}), label);
  G.root = h('div',{class:'screen nonav mscr'},
    h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Thoát',onclick:home}, icEl('x')), h('h2',{class:'advh'}, '🍰 Tiệm bánh'), h('div',{class:'chip'}, G.progress)),
    G.order, G.question, G.bars, h('div',{class:'mans'}, h('span',{class:'mfrac'}, G.num, G.den)), G.msg,
    h('div',{class:'mpad'},
      ['1','2','3','4','5','6','7','8','9','0'].map(k=>key(k, ()=>press(k))), key('⌫', ()=>press('⌫'), {'aria-label':'Xoá'}), key('⇅', ()=>focus(G.field==='num'?'den':'num'), {'aria-label':'Đổi ô tử và mẫu'}),
      h('button',{class:'btn soft mhelp',onclick:hint}, '💡 Gợi ý'), G.go));
  cur_ = G; mount(G.root); next();
}
const live = () => cur_ && document.body.contains(cur_.root) && ACC === cur_.who;

function next(){
  const G = cur_; if (!live()) return;
  if (G.idx >= TOTAL) return finish();
  const due = G.redo.find(x=>x.at <= G.idx); if (due) G.redo.splice(G.redo.indexOf(due), 1);
  G.q = Banh.gen(due ? due.level : M().level);
  G.hints = 0; G.tries = 0; G.done = false; G.value = {num:'', den:''};
  const q = G.q;
  G.order.textContent = q.op === '+' ? 'Khách gọi hai phần bánh. Gộp lại được mấy phần cái bánh?' : 'Trong tủ có phần bánh này, khách ăn bớt. Còn lại bao nhiêu?';
  G.question.replaceChildren(frac(q.a,q.b), ' '+(q.op==='+'?'+':'−')+' ', frac(q.c,q.d), ' = ?');
  drawBars(false); say_(q.level===4 ? 'Nấc 4: tự hình dung, cần thì bấm Gợi ý.' : ''); focus('num'); paint(); window.scrollTo(0,0);
}
function drawBars(sliced){
  const G = cur_, q = G.q;
  if (q.level === 4 && !sliced){ G.bars.replaceChildren(); return; }
  const [p1,f1,p2,f2] = sliced ? [q.m,q.x,q.m,q.y] : [q.b,q.a,q.d,q.c];
  G.bars.replaceChildren(bar(p1,f1,'a'), bar(p2,f2,'b'));
}
function say_(text, good){ cur_.msg.replaceChildren(...[].concat(text)); cur_.msg.className = 'mmsg'+(good?' good':''); }
function focus(f){ const G = cur_; G.field = f; G.num.classList.toggle('on', f==='num'); G.den.classList.toggle('on', f==='den'); }
function paint(){
  const G = cur_; G.num.textContent = G.value.num; G.den.textContent = G.value.den;
  G.progress.textContent = (G.idx+1)+'/'+TOTAL+' · Nấc '+G.q.level;
  G.go.textContent = G.done ? 'Đơn tiếp ▶' : 'Giao bánh';
}
function press(k){
  const G = cur_; if (!live() || G.done) return;
  if (k === '⌫') G.value[G.field] = G.value[G.field].slice(0,-1);
  else if (G.value[G.field].length < 3) G.value[G.field] += k;
  paint();
}
const sum = q => [frac(q.x,q.m), ' '+(q.op==='+'?'+':'−')+' ', frac(q.y,q.m)];
function hint(){
  const G = cur_; if (!live() || G.done) return; const q = G.q;
  G.hints = Math.min(G.hints+1, 3);
  if (G.hints === 1) return say_(q.b===q.d ? 'Hai bánh cắt thành phần bằng nhau rồi. Con chỉ cần đếm số phần.' : 'Hai bánh đang cắt to nhỏ khác nhau. Cắt lại thế nào cho các phần bằng nhau?');
  drawBars(true);
  if (G.hints === 2) say_('Cắt cả hai bánh thành '+q.m+' phần. Đếm xem mỗi bánh được tô mấy phần.');
  else say_([...sum(q), '. Con tính tiếp nhé!']);
}
function submit(){
  const G = cur_; if (!live()) return;
  if (G.done){ G.idx++; return next(); }
  const q = G.q, v = G.value, res = Banh.check(q, v.num===''?NaN:+v.num, v.den===''?NaN:+v.den), m = M();
  if (res.code === 'nhap') return say_('Con điền cả tử số và mẫu số (mẫu khác 0) nhé.');
  if (res.ok) return solved();
  G.tries++; G.notes[res.code] = (G.notes[res.code]||0)+1; m.err[res.code] = (m.err[res.code]||0)+1; sfx('soft');
  if (G.tries === 1){ G.streak = 0; if (q.level < 4) drawBars(false); save(); return say_(WHY[res.code]+' Thử lại nào.'); }
  G.done = true; m.plays++; drawBars(true); G.redo.push({level:q.level, at:G.idx+2});
  if (++G.fails === 2){ m.level = Math.max(1, m.level-1); G.fails = 0; }
  say_(['Mình cùng xem: ', ...sum(q), ' = ', frac(q.n,q.m)]); save(); paint();
}
function solved(){
  const G = cur_, q = G.q, m = M(); G.done = true;
  const clean = G.tries === 0 && G.hints === 0;
  const got = Math.min(clean?2:1, Math.max(0, MATH_CAP - m.day.stars));
  m.day.stars += got; G.earned += got; m.plays++; m.right++;
  if (clean){ G.first++; G.fails = 0; if (++G.streak === 2){ m.level = Math.min(4, m.level+1); G.streak = 0; } } else G.streak = 0;
  if (got > 0) addStars(got, true); else save();
  sfx('ok'); drawBars(true);
  const g = Banh.gcd(q.n, q.m), tip = q.n === q.m ? [' Tròn một cái bánh (= 1).'] : (g > 1 ? [' Rút gọn được thành ', frac(q.n/g, q.m/g), '.'] : []);
  say_(['Đúng rồi!'+(got ? ' +'+got+' ⭐' : ' Hôm nay đủ '+MATH_CAP+' sao toán rồi, con vẫn chơi được nhé.'), ...tip], true); paint();
}
function finish(){
  const G = cur_; cur_ = null; save();
  const notes = Object.entries(G.notes).map(([k,n])=>NAMES[k]+' ('+n+' lần)').join(', ');
  resScreen({st: G.first>=7 ? 3 : G.first>=4 ? 2 : 1, earned:G.earned, title:'Tiệm đóng cửa!',
    lead: (notes ? 'Cần để ý: '+notes+'.' : 'Không mắc lỗi nào.') + ' Hôm nay '+M().day.stars+'/'+MATH_CAP+' sao toán.',
    score:G.first+'/'+TOTAL, scoreLbl:'đơn đúng ngay', primary:['Mở tiệm lần nữa', start, 'redo']});
}
window.addEventListener('keydown', e=>{
  if (!live()) return;
  if (/^\d$/.test(e.key)) press(e.key);
  else if (e.key === 'Backspace') press('⌫');
  else if (e.key === 'Enter'){ e.preventDefault(); submit(); }
  else if (e.key === '/' || e.key === 'ArrowDown'){ e.preventDefault(); focus('den'); }
});
window.mathShop = start;

/* ================= LỚP 1: CHỢ TRÁI CÂY (đếm, cộng, trừ trong 10) ================= */
const FRUITS = [['🍎','quả táo'],['🍌','quả chuối'],['🍊','quả cam'],['🍓','quả dâu'],['🥕','củ cà rốt']];
const WHY1 = {nhamphep:'Con xem lại dấu nhé.', lech1:'Gần đúng rồi!', khac:'Chưa đúng.'};
const NAMES1 = {nhamphep:'nhầm cộng với trừ', lech1:'đếm lệch 1', khac:'chưa đếm đúng'};
let one = null;
/* giọng máy tiếng Việt; máy không có giọng thì bé vẫn thấy chữ và hình */
function noi(text){ try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'vi-VN'; u.rate = .85;
  const v = speechSynthesis.getVoices().find(x=>/^vi/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch(e){} }
const hush = () => { try { speechSynthesis.cancel(); } catch(e){} };
const live1 = () => one && document.body.contains(one.root) && ACC === one.who;

function start1(){
  const G = {who:ACC, idx:0, first:0, earned:0, redo:[], notes:{}, streak:0, fails:0};
  G.progress = h('b',{}); G.order = h('p',{class:'morder big'}); G.sum = h('div',{class:'msum'}); G.pics = h('div',{class:'mpics'});
  G.msg = h('div',{class:'mmsg','aria-live':'polite'});
  G.go = h('button',{class:'btn block',onclick:()=>{ if (live1() && G.done){ G.idx++; next1(); } }}, 'Câu tiếp ▶');
  G.pad = h('div',{class:'mpad five'}, Array.from({length:11}, (_,i)=>h('button',{class:'mkey',onclick:()=>answer1(i)}, String(i))));
  G.root = h('div',{class:'screen nonav mscr'},
    h('div',{class:'gtop'}, h('button',{class:'icon-btn','aria-label':'Thoát',onclick:()=>{ hush(); home(); }}, icEl('x')), h('h2',{class:'advh'}, '🧺 Chợ trái cây'), h('div',{class:'chip'}, G.progress)),
    h('div',{class:'row',style:'justify-content:center'}, h('button',{class:'advspk','aria-label':'Nghe lại',onclick:()=>noi(G.speech)}, icEl('vol'))),
    G.order, G.sum, G.pics, G.msg, G.pad, G.go);
  one = G; mount(G.root); next1();
}
function next1(){
  const G = one; if (!live1()) return;
  if (G.idx >= TOTAL) return finish1();
  const due = G.redo.find(x=>x.at <= G.idx); if (due) G.redo.splice(G.redo.indexOf(due), 1);
  const q = G.q = Banh.gen1(due ? due.level : M().level);
  const [em, ten] = FRUITS[Math.floor(Math.random()*FRUITS.length)];
  G.em = em; G.tries = 0; G.done = false; G.shown = Date.now();
  G.order.textContent = q.op === '+' ? 'Có tất cả mấy '+ten+'?' : 'Ăn mất '+q.b+'. Còn mấy '+ten+'?';
  G.speech = q.op === '+' ? 'Có '+q.a+' '+ten+', thêm '+q.b+' '+ten+'. Có tất cả mấy '+ten+'?' : 'Có '+q.a+' '+ten+', ăn mất '+q.b+'. Còn mấy '+ten+'?';
  G.sum.textContent = q.a+' '+(q.op==='+'?'+':'−')+' '+q.b+' = ?';
  if (q.level === 4) G.pics.replaceChildren(); else pics();
  G.msg.textContent = ''; G.msg.className = 'mmsg'; G.go.style.display = 'none'; G.pad.style.display = '';
  G.progress.textContent = (G.idx+1)+'/'+TOTAL; noi(G.speech); window.scrollTo(0,0);
}
/* chạm từng quả để đếm: quả được chạm hiện số 1, 2, 3... */
function pics(){
  const G = one, q = G.q; let count = 0;
  const item = gone => { const b = h('button',{class:'mfruit'+(gone?' gone':''), 'aria-label':gone?'đã ăn':'chạm để đếm', onclick:()=>{
    if (!live1() || gone || b.dataset.n) return; b.dataset.n = ++count; noi(String(count)); }}, G.em); return b; };
  const group = (n, goneFrom) => h('div',{class:'mgroup'}, Array.from({length:n}, (_,i)=>item(i >= goneFrom)));
  G.pics.replaceChildren(...(q.op === '+' ? [group(q.a, q.a), group(q.b, q.b)] : [group(q.a, q.a-q.b)]));
}
function answer1(v){
  const G = one; if (!live1() || G.done || Date.now()-G.shown < 800) return;   /* bấm ngay khi câu vừa hiện thì bỏ qua */
  const q = G.q, m = M(), res = Banh.check1(q, v);
  if (!res.ok){
    G.tries++; G.notes[res.code] = (G.notes[res.code]||0)+1; m.err[res.code] = (m.err[res.code]||0)+1; sfx('soft'); pics();
    if (G.tries === 1){ G.streak = 0; G.shown = Date.now(); save(); const t = WHY1[res.code]+' Con chạm từng quả để đếm nhé.'; G.msg.textContent = t; return noi(t); }
    G.done = true; m.plays++; G.redo.push({level:q.level, at:G.idx+2});
    if (++G.fails === 2){ m.level = Math.max(1, m.level-1); G.fails = 0; }
    save(); return end1('Đáp án là '+q.n+'. Mình cùng làm lại sau nhé.', false);
  }
  G.done = true; const clean = G.tries === 0, got = Math.min(clean?2:1, Math.max(0, MATH_CAP - m.day.stars));
  m.day.stars += got; G.earned += got; m.plays++; m.right++;
  if (clean){ G.first++; G.fails = 0; if (++G.streak === 2){ m.level = Math.min(4, m.level+1); G.streak = 0; } } else G.streak = 0;
  if (got > 0) addStars(got, true); else save();
  sfx('ok'); end1('Đúng rồi! '+q.a+(q.op==='+'?' cộng ':' trừ ')+q.b+' bằng '+q.n+'.'+(got ? '' : ' Hôm nay đủ sao toán rồi.'), true, got);
}
function end1(text, good, got){
  const G = one, q = G.q;
  G.sum.textContent = q.a+' '+(q.op==='+'?'+':'−')+' '+q.b+' = '+q.n;
  G.msg.textContent = text + (got ? ' +'+got+' ⭐' : ''); G.msg.className = 'mmsg'+(good?' good':'');
  G.pad.style.display = 'none'; G.go.style.display = ''; noi(text);
}
function finish1(){
  const G = one; one = null; save(); hush();
  const notes = Object.entries(G.notes).map(([k,n])=>NAMES1[k]+' ('+n+' lần)').join(', ');
  resScreen({st: G.first>=7 ? 3 : G.first>=4 ? 2 : 1, earned:G.earned, title:'Con đi chợ giỏi lắm!',
    lead: (notes ? 'Cùng con luyện thêm: '+notes+'.' : 'Con đúng hết!') + ' Hôm nay '+M().day.stars+'/'+MATH_CAP+' sao toán.',
    score:G.first+'/'+TOTAL, scoreLbl:'câu đúng ngay', primary:['Chơi lại', start1, 'redo']});
}

/* ---------- gắn vào trang chủ (chỉ lớp 5 và 7) ---------- */
const _home = home;
home = function(){ _home(); try {
  const p = P(), t = document.querySelector('.talkban');
  if (!t || !p || document.querySelector('.mathban')) return;
  const g1 = String(p.grade) === '1';
  t.parentNode.insertBefore(h('button',{class:'advban mathban',onclick:()=>{ snd('start'); (g1 ? start1 : start)(); }},
    h('span',{class:'ae'}, g1 ? '🧺' : '🍰'), h('div',{}, h('b',{}, g1 ? 'Chợ trái cây' : 'Tiệm bánh phân số'), h('span',{}, g1 ? 'Toán: đếm, cộng, trừ' : 'Toán: cộng, trừ phân số · kiếm thêm sao')), h('span',{class:'chev'}, icEl('arrow'))), t);
} catch(e){ console.warn(e); } };
})();
