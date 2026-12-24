/* ABC vui học — V5: hồ sơ theo bé đi theo bé sang máy khác.
   - Mỗi thay đổi (nhân vật, đồ, ảnh, sao, tiến độ...) được đóng dấu thời gian `rev`.
   - Nếu đã bật đồng bộ (config.json + Supabase): tự đẩy lên mạng, và khi bé đăng nhập ở máy mới thì kéo về (bản mới hơn thắng).
   - Luôn có: sao lưu/khôi phục bằng tệp (gộp, không mất hồ sơ khác), xin trình duyệt giữ dữ liệu lâu dài. */
'use strict';
(function(){
const strip = a => { const c = JSON.parse(JSON.stringify(a)); delete c.pw; return c; };
const sigOf = a => JSON.stringify(strip(Object.assign({}, a, {rev:0})));
const SIG = {}, PULLED = {}, T = {};
const ST = {last:0, err:'', pulled:0};
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch(e){}

const _save = save;
save = function(){
  try {
    const list = (typeof ACC!=='undefined' && ACC && S.accounts[ACC]) ? [S.accounts[ACC]] : Object.values(S.accounts||{});
    list.forEach(a=>{ const g = sigOf(a); if (SIG[a.id] === undefined) SIG[a.id] = g; else if (SIG[a.id] !== g){ SIG[a.id] = g; a.rev = Date.now(); queuePush(a.id); } });
  } catch(e){}
  _save();
};
function queuePush(id){ clearTimeout(T[id]); T[id] = setTimeout(()=>pushProfile(id), 3000); }
async function pushProfile(id){
  if (!CLOUD.on) return; const a = S.accounts[id]; if (!a || !a.pw) return;
  try { const ok = await rpc('save_profile', {p_username:id, p_pw:a.pw, p_profile:strip(a)}); if (ok){ ST.last = Date.now(); ST.err=''; } else ST.err = 'Chưa có tài khoản này trên mạng'; } catch(e){ ST.err = 'Mất mạng, sẽ thử lại'; }
}
async function ensureRow(a){
  try { await rpc('sync_player', {p_username:a.id, p_pw:a.pw, p_name:a.name, p_grade:+a.grade, p_avatar:a.avatar, p_photo:/^data:image\//.test(a.photo||'')?a.photo:'', p_fx:a.photoFx||'none', p_total:a.stars||0, p_months:a.months||{}}); } catch(e){}
}
async function pullProfile(id){
  if (!CLOUD.on) return false; const a = S.accounts[id]; if (!a || !a.pw) return false;
  try {
    /* bảo đảm dòng người chơi tồn tại trên mạng trước khi lưu hồ sơ */
    await ensureRow(a);
    const prof = await rpc('load_profile', {p_username:id, p_pw:a.pw});
    if (!prof){ await pushProfile(id); return false; }
    if ((prof.rev||0) > (a.rev||0)){
      Object.assign(a, prof, {pw:a.pw}); SIG[id] = sigOf(a); _save(); ST.pulled = Date.now(); ST.last = Date.now(); return true;
    }
    if ((a.rev||0) > (prof.rev||0)) pushProfile(id);
  } catch(e){ ST.err = 'Mất mạng'; }
  return false;
}
const _home = home;
home = function(){
  _home();
  const id = ACC; if (!id || PULLED[id] || !CLOUD.on) return; PULLED[id] = 1;
  pullProfile(id).then(ch=>{ if (ch && ACC===id){ try { if (typeof cur !== 'undefined') cur = S.accounts[id].grade; } catch(e){} home(); } });
};

/* gộp tệp sao lưu vào máy này: hồ sơ nào mới hơn (hoặc máy này chưa có) thì lấy */
function mergeFile(d){
  if (!d || typeof d.accounts !== 'object') throw new Error('bad');
  let n = 0;
  Object.entries(d.accounts).forEach(([id, a])=>{
    if (!a || typeof a !== 'object') return; const l = S.accounts[id];
    if (!l || !l.pw || (a.rev||0) > (l.rev||0) || (!(l.rev) && (a.stars||0) > (l.stars||0))){ S.accounts[id] = Object.assign({}, a); n++; }
  });
  if (d.prize) S.prize = Object.assign({}, d.prize, S.prize||{});
  if (d.admin && d.admin.pw && !S.admin.pw) S.admin.pw = d.admin.pw;
  if (Array.isArray(d.staff) && !(S.staff||[]).length) S.staff = d.staff;
  Object.keys(SIG).forEach(k=>delete SIG[k]); _save(); return n;
}
function pickFile(done){
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = () => { const f = i.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { try { done(mergeFile(JSON.parse(fr.result))); } catch(e){ alert('Tệp sao lưu không hợp lệ.'); } }; fr.readAsText(f); };
  i.click();
}
function download(){
  const u = URL.createObjectURL(new Blob([JSON.stringify(S)], {type:'application/json'})), l = document.createElement('a');
  l.href = u; l.download = 'abc-vui-hoc-ho-so-'+new Date().toISOString().slice(0,10)+'.json'; document.body.append(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(u), 2000);
  localStorage.setItem('abc-last-backup', String(Date.now()));
}

/* màn chọn hồ sơ: nút "Mở hồ sơ từ tệp" */
const _login = loginScreen;
loginScreen = function(){ _login(); const f = document.querySelector('.foot2');
  if (f && !f.querySelector('.rsbtn')) f.append(h('button',{class:'rsbtn',onclick:()=>pickFile(n=>{ alert(n ? 'Đã mở '+n+' hồ sơ từ tệp.' : 'Máy này đã có bản mới hơn hoặc bằng tệp.'); loginScreen(); })}, icEl('down2'), 'Mở hồ sơ từ tệp')); };

/* khu phụ huynh: thẻ "Giữ hồ sơ khi đổi máy" */
const _admin = adminScreen;
adminScreen = function(c){
  _admin(c); const scr = document.querySelector('.screen.pp'); if (!scr) return;
  const last = +localStorage.getItem('abc-last-backup') || 0, days = last ? Math.floor((Date.now()-last)/864e5) : null;
  const card = h('div',{class:'card'}, h('h3',{},'🔒 Giữ hồ sơ khi đổi máy'),
    h('p',{class:'mute'}, CLOUD.on
      ? '✅ Đồng bộ đã BẬT: nhân vật, đồ đã mua, ảnh, sao, tiến độ của từng bé tự lưu lên mạng. Đăng nhập ở máy nào cũng thấy đúng như cũ.'+(ST.last?' Lần lưu gần nhất: '+new Date(ST.last).toLocaleTimeString('vi-VN')+'.':'')+(ST.err?' ('+ST.err+')':'')
      : '⚠️ Đồng bộ chưa bật nên hồ sơ chỉ nằm trong máy này. Hãy làm theo docs/DONG-BO-NHIEU-MAY.md (khoảng 5 phút) để mọi máy đều giữ hồ sơ. Trong lúc chờ, hãy tải tệp hồ sơ bên dưới để cất giữ.'),
    h('p',{class:'mute',style:'font-size:14px'}, days===null ? 'Chưa từng tải tệp hồ sơ.' : 'Tải tệp lần cuối: '+(days===0?'hôm nay':days+' ngày trước')+(days>=7?' — nên tải lại.':'.')),
    h('div',{class:'row',style:'gap:8px;flex-wrap:wrap'},
      h('button',{class:'btn',onclick:download},'⬇️ Tải tệp hồ sơ (an toàn)'),
      h('button',{class:'btn soft',onclick:()=>pickFile(n=>{ alert(n ? 'Đã gộp '+n+' hồ sơ.' : 'Không có hồ sơ nào mới hơn.'); adminScreen(); })},'⬆️ Gộp từ tệp'),
      CLOUD.on ? h('button',{class:'btn soft',onclick:async()=>{ Object.keys(S.accounts).forEach(id=>pushProfile(id)); alert('Đang lưu lên mạng…'); }},'☁️ Lưu lên mạng ngay') : null));
  scr.prepend(card);
};
/* nhắc nhẹ khi chưa đồng bộ mà lâu rồi chưa tải tệp */
setTimeout(()=>{ try { if (!CLOUD.on){ const l = +localStorage.getItem('abc-last-backup')||0; if (!l) localStorage.setItem('abc-last-backup', String(Date.now()-6*864e5)); } } catch(e){} }, 3000);
window.ABCSYNC = {pushProfile, pullProfile, download};
})();
