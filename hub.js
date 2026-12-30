/* ABC vui học — mục "Chơi" đầy đủ + lưới an toàn.
   1) Mục Chơi có thêm: Đấu trường, Cờ vua, Toán, Nói chuyện, Từ vựng (trước đây chỉ có 5 trò cơ bản).
   2) Nếu một màn hình bị lỗi thì hiện thẻ "Về trang chủ / Tải lại" thay vì trang trắng. */
'use strict';
(function(){
const _fp = freePlay;
freePlay = function(){
  _fp();
  try {
    const sc = document.querySelector('#app .screen'); if (!sc || sc.querySelector('.spgames')) return;
    const g1 = String(P().grade) === '1';
    const go = f => () => { try { snd('start'); } catch(e){} f(); };
    const items = [
      ['🏟️','Đấu trường nâng cao', go(()=>advHub())],
      ['♟️','Cờ vua hoàng gia', go(()=>chessHub())],
      [g1?'🧺':'🍰', g1?'Chợ trái cây':'Tiệm bánh phân số', go(()=>{ home(); setTimeout(()=>{ const b = document.querySelector('.mathban'); if (b) b.click(); }, 80); })],
      ['💬','Nói chuyện với bạn nước ngoài', go(()=>talkMenu())],
      ['📖','Từ vựng', go(()=>library())]
    ];
    sc.append(h('h3',{class:'chh3 spgames'}, 'Trò chơi đặc biệt'),
      h('div',{class:'tiles'}, items.map(([e,n,f])=>h('button',{class:'tile',onclick:f}, h('span',{class:'e'}, e), n))));
  } catch(e){ console.warn(e); }
};

/* lưới an toàn */
function recover(name, err){
  console.error('Lỗi ở màn hình '+name, err);
  try {
    mount(h('div',{class:'screen nonav'},
      h('div',{class:'card',style:'text-align:center;padding:24px;margin-top:40px'},
        h('h2',{}, 'Màn hình này đang trục trặc'),
        h('p',{class:'mute'}, 'Không sao đâu, dữ liệu của con vẫn còn. Mình quay về trang chủ nhé.'),
        h('button',{class:'btn block',onclick:()=>{ try { home(); } catch(e){ location.reload(); } }}, 'Về trang chủ'),
        h('button',{class:'btn soft block',onclick:()=>location.reload()}, 'Tải lại trang'),
        h('small',{class:'mute'}, name+': '+(err && err.message || err)))));
  } catch(e){ document.body.textContent = 'Lỗi. Hãy tải lại trang.'; }
}
['home','freePlay','library','talkMenu','boardScreen','advHub','chessHub','runMission'].forEach(n=>{
  const f = window[n]; if (typeof f !== 'function') return;
  window[n] = function(){ try { return f.apply(this, arguments); } catch(err){ recover(n, err); } };
});
})();
