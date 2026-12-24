/* ABC vui học — V4: nhân vật cử động nhiều hơn + biểu cảm mặt/thân.
   Hiệu ứng hạt bay (tim, sao, nước mắt, Zzz…), động tác ngẫu nhiên khi đứng yên, chạm là có phản ứng, thêm biểu cảm mới
   (laugh, love, shy, dance). Nạp sau plus.js. CSS nằm cuối theme.css. */
'use strict';
(function(){
const pick = a => a[Math.floor(Math.random()*a.length)];
const PT = {   /* [emoji[], số hạt, hướng] */
  cheer:[['🎉','⭐','✨','🎊'],7,'up'], happy:[['💖','✨','⭐'],4,'up'], laugh:[['😂','✨','💛'],5,'up'], love:[['💗','💖','💕','😍'],7,'up'],
  shy:[['💗','✨'],3,'up'], dance:[['🎵','🎶','✨','🎵'],7,'side'], wink:[['✨','💫','⭐'],4,'up'],
  sad:[['💧','☁️'],3,'down'], worried:[['💦','❓'],3,'up'], surprised:[['❗','✨','💥'],5,'burst'], thinking:[['💭','❓','💡'],3,'up'], sleepy:[['💤','Z','z'],4,'up']
};
function headPos(el){
  const hd = el.querySelector('.a3h'); let x = 50, y = 30;
  if (hd){ x = parseFloat(hd.style.getPropertyValue('--hx')) || 50; y = parseFloat(hd.style.getPropertyValue('--hy')) || 30; }
  return {x, y: Math.max(8, y-14)};
}
function burst(el, ex){
  const cfg = PT[ex]; if (!cfg || !el.isConnected) return;
  const host = el.querySelector('.a3i') || el; const {x,y} = el.classList.contains('a3') ? headPos(el) : {x:50,y:16};
  for (let i=0;i<cfg[1];i++){
    const p = document.createElement('i'); p.className = 'pt'; p.textContent = pick(cfg[0]);
    const k = cfg[2], rnd = (a,b)=>a+Math.random()*(b-a);
    let dx, dy;
    if (k==='up'){ dx = rnd(-120,120)+'%'; dy = rnd(-260,-420)+'%'; }
    else if (k==='down'){ dx = rnd(-30,30)+'%'; dy = rnd(120,260)+'%'; }
    else if (k==='side'){ dx = rnd(-260,260)+'%'; dy = rnd(-220,-80)+'%'; }
    else { const a = rnd(0,Math.PI*2), r = rnd(180,320); dx = Math.cos(a)*r+'%'; dy = Math.sin(a)*r+'%'; }
    p.style.cssText = `--x:${x+rnd(-5,5)}%;--y:${y+rnd(-3,3)}%;--dx:${dx};--dy:${dy};--r:${Math.round(rnd(-40,40))}deg;--d:${rnd(1.1,1.8).toFixed(2)}s;--dl:${(i*.09).toFixed(2)}s`;
    host.append(p); setTimeout(()=>p.remove(), 2400);
  }
}
/* mọi lần react: thêm hạt bay + đa dạng hoá biểu cảm */
const _react = react;
let lastAct = Date.now();
react = function(ex, quiet){
  if (!quiet){
    lastAct = Date.now();
    const r = Math.random();
    if (ex==='happy') ex = r<.3 ? 'laugh' : r<.5 ? 'love' : 'happy';
    else if (ex==='cheer') ex = r<.35 ? 'dance' : 'cheer';
    else if (ex==='wink') ex = r<.3 ? 'shy' : 'wink';
  }
  _react(ex, quiet);
  if (ex !== 'idle') document.querySelectorAll('[data-live]').forEach(el=>burst(el, ex));
};
/* tiếng cho biểu cảm mới */
const _voice = charVoice;
charVoice = function(ex, pitch){
  if (!['laugh','love','shy','dance'].includes(ex)) return _voice(ex, pitch);
  if (S && S.mute) return;
  try { AC = AC || new (window.AudioContext||window.webkitAudioContext)(); const b = 300*(pitch||1), v = vtone;
    if (ex==='laugh') [0,.13,.26,.39].forEach((t,i)=>v(b*(1.7-i*.12),.1,t,'triangle',.12,b*(1.3-i*.1)));
    else if (ex==='love'){ v(b*1.5,.18,0,'sine',.13,b*2); v(b*2,.3,.2,'sine',.13,b*2.5,6); }
    else if (ex==='shy'){ v(b*1.6,.14,0,'sine',.1,b*1.9); v(b*1.9,.22,.16,'sine',.08,b*1.5,7); }
    else [1,1.25,1.5,1.25,1,1.5,2].forEach((r,i)=>v(b*1.4*r,.1,i*.11,'square',.05));
  } catch(e){}
};
/* đứng yên cũng cử động: thỉnh thoảng nhìn quanh, vươn vai, nhún nhảy, nháy mắt, nghĩ ngợi */
const ONE = ['mv-look','mv-stretch','mv-hop','mv-look'], POSE = ['wink','thinking','happy','shy'];
function idleTick(){
  setTimeout(idleTick, 4200 + Math.random()*4200);
  if (document.hidden || Date.now()-lastAct < 3500) return;
  const els = [...document.querySelectorAll('[data-live].a3.ex-idle')].filter(e=>{ const r = e.getBoundingClientRect(); return r.bottom>0 && r.top<innerHeight; });
  if (!els.length) return;
  const r = Math.random();
  if (r < .5){ const c = pick(ONE); els.forEach(e=>{ const i = e.querySelector('.a3i'); if (!i) return; i.classList.remove(...ONE,'mv-spin'); void i.offsetWidth; i.classList.add(c); setTimeout(()=>i.classList.remove(c), 2400); }); }
  else if (r < .93){ lastAct = Date.now()-2500; _react(pick(POSE), true); document.querySelectorAll('[data-live]').forEach(el=>burst(el, el.className.match(/ex-(\w+)/)?.[1])); setTimeout(()=>_react('idle', true), 2000); }
  else { lastAct = Date.now(); _react('dance', true); document.querySelectorAll('[data-live]').forEach(el=>burst(el,'dance')); setTimeout(()=>_react('idle', true), 2600); }
}
setTimeout(idleTick, 4000);
/* chạm vào nhân vật: phản ứng đủ kiểu */
const ALL = ['happy','wink','surprised','cheer','thinking','laugh','love','shy','dance','sleepy','worried'];
document.addEventListener('click', e=>{
  const t = e.target.closest && e.target.closest('.tapchar'); if (!t) return;
  e.stopImmediatePropagation(); e.preventDefault(); react(pick(ALL));
}, true);
/* thông báo "nhân vật sống" khi thắng lớn, chào khi vào trang chủ */
const _home2 = home;
home = function(){ _home2(); setTimeout(()=>{ if (document.querySelector('.herob.home [data-live]')){ lastAct = Date.now(); react(pick(['wink','happy','love','cheer']), true); } }, 700); };
})();
