/* Accounts, login, character customizer, leaderboard, parent area. Uses globals from index.html at call time (h, mount, S, save, cur, TODAY, home...). */
'use strict';
const SEED = [
  {id:'ngocy', name:'Ngọc Ý', grade:'1', vp:'',   seed:3},
  {id:'ngocmy',name:'Ngọc Mỹ',grade:'7', vp:'m_', seed:8},
  {id:'rubi',  name:'Rubi',   grade:'7', vp:'r_', seed:13},
  {id:'dau',   name:'Dâu',    grade:'5', vp:'d_', seed:21}
];
const MONTH = d => (d || TODAY()).slice(0,7);
const monthLabel = k => 'Tháng '+k.slice(5)+'/'+k.slice(0,4);
let ACC = null, PREVIEW = null, adminOK = false;
const curAcc = () => S.accounts[ACC || PREVIEW] || null;
const htmlEl = s => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild; };

function newAccount(id, name, grade, vp, seed){
  return {id, name, grade:String(grade), vp, pw:null, avatar:defaultAvatar(seed), photo:'', photoFx:'none', stars:0, months:{}, daily:null, days:[], streak:0, last:'', box:{}, seen:[], stickers:[], mission:null};
}
function ensureAccounts(){
  S.accounts = S.accounts || {}; S.prize = S.prize || {}; S.admin = S.admin || {pw:null};
  SEED.forEach(sd=>{
    if (S.accounts[sd.id]) return;
    const a = newAccount(sd.id, sd.name, sd.grade, sd.vp, sd.seed);
    const old = S.profiles && ((sd.id==='ngocy' && S.profiles['1']) || (sd.id==='ngocmy' && S.profiles['7']));
    if (old) Object.assign(a, old, {name:sd.name});
    S.accounts[sd.id] = a;
  });
  Object.values(S.accounts).forEach(a=>{
    if (!a.avatar) a.avatar = defaultAvatar(7);
    if (!a.months) a.months = {};
    if (a.stars && !Object.keys(a.months).length) a.months[MONTH()] = a.stars;
  });
  delete S.profiles;
}
const hex = buf => [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
async function hashPw(id, pw){
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2', salt:enc.encode('abc-vui-hoc:'+id), iterations:100000, hash:'SHA-256'}, key, 256);
  return hex(bits);
}
const FREE_CAP = 30; /* sao tối đa mỗi ngày khi chơi tự do (nhiệm vụ không bị giới hạn) */
function addStars(n, mission){
  const a = P(), t = TODAY();
  if (!mission){
    if (!a.daily || a.daily.date !== t) a.daily = {date:t, free:0};
    n = Math.min(n, Math.max(0, FREE_CAP - a.daily.free)); a.daily.free += n;
  }
  a.stars = (a.stars||0) + n;
  const mk = MONTH(); a.months[mk] = (a.months[mk]||0) + n;
  save(); cloudSync(); return n;
}
function topbarEl(title, back){
  return h('div',{class:'topbar pagehd'}, h('button',{class:'icon-btn','aria-label':'Quay lại',onclick:back}, icEl('left')), h('h2',{},title), h('span',{style:'width:48px'}));
}

/* ---------------- login ---------------- */
function loginScreen(){
  ACC = null; PREVIEW = null; cur = null; adminOK = false; S.session = null; save(); CH_BASE = 'idle';
  const accs = Object.values(S.accounts);
  mount(h('div',{class:'screen'},
    h('div',{class:'brand'}, h('h1',{}, 'ABC vui học'), h('p',{class:'mute'}, 'Chọn nhân vật của bạn để vào học')),
    h('div',{class:'ltiles'}, accs.map(a=>h('button',{class:'ltile',onclick:()=>pwScreen(a.id)},
      htmlEl(avatarHTML(a,'idle',104)), h('b',{}, a.name), h('span',{class:'mute',style:'font-size:14px'}, 'Lớp '+a.grade+(a.pw?'':' · tạo mật khẩu'))))),
    h('div',{class:'row wrap',style:'justify-content:center'},
      h('button',{class:'btn soft',onclick:()=>boardScreen(null,'login')},'🏆 Bảng xếp hạng'),
      h('button',{class:'btn soft',onclick:()=>adminGate(adminScreen)},'👪 Phụ huynh')),
    h('p',{class:'mute',style:'text-align:center;font-size:14px'}, CLOUD.on ? 'Bảng xếp hạng chung đã bật.' : 'Bảng xếp hạng đang tính trên thiết bị này.')));
}
function pwScreen(id){
  const a = S.accounts[id]; PREVIEW = id; CH_BASE = 'idle';
  const first = !a.pw;
  const msg = h('div',{class:'msg','aria-live':'polite'});
  const i1 = h('input',{class:'field',id:'pw1',type:'password',placeholder:first?'Tạo mật khẩu (ít nhất 4 ký tự)':'Mật khẩu',autocomplete:first?'new-password':'current-password'});
  const i2 = first ? h('input',{class:'field',id:'pw2',type:'password',placeholder:'Nhập lại mật khẩu để tạo mới',autocomplete:'new-password'}) : null;
  const btn = h('button',{class:'btn block',type:'submit'}, first ? 'Tạo mật khẩu và vào học' : 'Vào học');
  const fail = t => { msg.textContent = t; react('sad'); i1.classList.remove('shake'); void i1.offsetWidth; i1.classList.add('shake'); btn.disabled = false; };
  const ok = async hash => {
    a.pw = hash; ACC = id; PREVIEW = null; cur = a.grade; S.session = id; save(); cloudSync();
    react('cheer'); setTimeout(home, 650);
  };
  const form = h('form',{class:'pwform'}, h('label',{for:'pw1',class:'mute'}, first ? 'Lần đầu vào học, hãy tạo mật khẩu riêng cho '+a.name+'. Nếu đã tạo trên máy khác, chỉ cần nhập mật khẩu cũ vào ô đầu tiên.' : 'Mật khẩu của '+a.name), i1, i2, btn, msg);
  form.addEventListener('submit', async e=>{
    e.preventDefault(); btn.disabled = true; msg.textContent = '';
    const p1 = i1.value;
    if (p1.length < 4) return fail('Mật khẩu cần ít nhất 4 ký tự.');
    let hash; try { hash = await hashPw(id, p1); } catch(err){ return fail('Trình duyệt này chưa hỗ trợ đăng nhập an toàn.'); }
    if (!first){
      const L = (window.__LOCK = window.__LOCK || {})[id] = (window.__LOCK[id] || {n:0,until:0});
      if (Date.now() < L.until) return fail('Thử sai nhiều lần rồi. Đợi '+Math.ceil((L.until-Date.now())/1000)+' giây nhé.');
      if (hash === a.pw){ L.n = 0; return ok(hash); }
      if (++L.n >= 5){ L.n = 0; L.until = Date.now()+30000; }
      return fail('Sai mật khẩu rồi. '+a.name+' thử lại nhé!'); }
    if (CLOUD.on){
      const r = await cloudLogin(id, hash);
      if (r === 'mismatch') return fail('Tài khoản này đã có trên mạng với mật khẩu khác.');
      if (r && typeof r === 'object'){
        a.avatar = r.avatar || a.avatar; a.photo = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(r.photo||'') ? r.photo : ''; a.photoFx = r.fx || 'none';
        a.stars = Math.max(a.stars||0, r.stars_total||0); Object.keys(r.months||{}).forEach(k=>{ a.months[k] = Math.max(a.months[k]||0, r.months[k]); });
        return ok(hash);
      }
    }
    if (p1 !== i2.value) return fail('Hai ô mật khẩu chưa giống nhau. Nhập lại ở ô dưới để tạo mới nhé.');
    ok(hash);
  });
  mount(h('div',{class:'screen'},
    h('div',{class:'topbar'}, h('button',{class:'icon-btn','aria-label':'Quay lại',onclick:loginScreen},'←'), h('h2',{}, a.name), h('span',{style:'width:48px'})),
    h('div',{class:'row',style:'justify-content:center'}, h('button',{class:'tapchar','aria-label':'Chạm vào nhân vật',onclick:()=>react(['happy','wink','surprised','cheer'][Math.floor(Math.random()*4)])}, htmlEl(avatarHTML(a,'idle',190,true)))),
    form));
  setTimeout(()=>i1.focus(), 100);
}

/* ---------------- character customizer ---------------- */
const AV_GROUPS = [
  ['hair','Tóc','opt'],['hairC','Màu tóc','color',CH_HAIRC],['skin','Màu da','color',CH_SKIN],['face','Khuôn mặt','opt'],['eyes','Mắt','opt'],
  ['top','Áo','opt'],['topC','Màu áo','color',CH_CLOTH],['shoes','Giày dép','opt'],['shoeC','Màu giày','color',CH_CLOTH],
  ['acc','Phụ kiện','opt'],['veh','Phương tiện','opt'],['bg','Nền','color',CH_BG],['voice','Giọng nói','opt'],['photo','Ảnh đại diện','photo'],['bday','Sinh nhật','bday'],['pw','Mật khẩu','pw']
];
let _seg = null;
async function getSegmenter(){
  if (_seg) return _seg;
  const m = await import('./vendor/mediapipe/vision_bundle.mjs?v=1');
  const fs = await m.FilesetResolver.forVisionTasks('./vendor/mediapipe');
  _seg = await m.ImageSegmenter.createFromOptions(fs, {baseOptions:{modelAssetPath:'./vendor/mediapipe/selfie_multiclass.tflite'}, runningMode:'IMAGE', outputCategoryMask:true, outputConfidenceMasks:false});
  return _seg;
}
/* keeps only hair + face skin, removes background/clothes. returns {url, ar} or null */
async function cutFace(img){
  const sc = Math.min(1, 640/Math.max(img.width, img.height)), W = Math.round(img.width*sc), H = Math.round(img.height*sc);
  const src = document.createElement('canvas'); src.width = W; src.height = H; src.getContext('2d').drawImage(img, 0, 0, W, H);
  const seg = await getSegmenter(), res = seg.segment(src), cm = res.categoryMask, mw = cm.width, mh = cm.height, d = cm.getAsUint8Array();
  let keep = new Uint8Array(mw*mh), n = 0;
  for (let i=0;i<d.length;i++) if (d[i]===1 || d[i]===3){ keep[i]=1; n++; }
  res.close && res.close();
  if (n < mw*mh*0.01) return null;
  /* fill holes: flood from the border over empty pixels, whatever is not reached is inside */
  const out = new Uint8Array(mw*mh), st = [];
  const push = i => { if (!keep[i] && !out[i]){ out[i]=1; st.push(i); } };
  for (let x=0;x<mw;x++){ push(x); push((mh-1)*mw+x); } for (let y=0;y<mh;y++){ push(y*mw); push(y*mw+mw-1); }
  while (st.length){ const i = st.pop(), x = i%mw, y = (i/mw)|0; if (x>0) push(i-1); if (x<mw-1) push(i+1); if (y>0) push(i-mw); if (y<mh-1) push(i+mw); }
  /* keep the largest connected blob (the person), drop stray bits */
  const lab = new Int32Array(mw*mh); let best = 0, bestId = 0, id = 0;
  for (let s0=0;s0<keep.length;s0++){
    if (out[s0]) continue; if (lab[s0]) continue; id++; let cnt = 0; st.push(s0); lab[s0]=id;
    while (st.length){ const i = st.pop(); cnt++; const x = i%mw, y = (i/mw)|0;
      for (const j of [x>0?i-1:-1, x<mw-1?i+1:-1, y>0?i-mw:-1, y<mh-1?i+mw:-1]) if (j>=0 && !out[j] && !lab[j]){ lab[j]=id; st.push(j); } }
    if (cnt>best){ best=cnt; bestId=id; }
  }
  const mc = document.createElement('canvas'); mc.width = mw; mc.height = mh; const mx = mc.getContext('2d'), md = mx.createImageData(mw, mh);
  let x0=mw,y0=mh,x1=0,y1=0,fy1=0,sr=0,sg=0,sb=0,sn=0;
  const sd = src.getContext('2d').getImageData(0,0,W,H).data;
  for (let i=0;i<keep.length;i++){ if (!out[i] && lab[i]===bestId){ md.data[i*4+3]=255; const x=i%mw, y=(i/mw)|0; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y;
    if (d[i]===3){ if(y>fy1)fy1=y; if ((i&3)===0){ const p=(Math.min(H-1,(y/mh*H)|0)*W+Math.min(W-1,(x/mw*W)|0))*4; sr+=sd[p]; sg+=sd[p+1]; sb+=sd[p+2]; sn++; } } } }
  mx.putImageData(md, 0, 0);
  /* soften the edge a little so it looks natural */
  const soft = document.createElement('canvas'); soft.width = W; soft.height = H; const sx = soft.getContext('2d');
  sx.filter = 'blur(1.2px)'; sx.drawImage(mc, 0, 0, W, H); sx.filter = 'none';
  sx.globalCompositeOperation = 'source-in'; sx.drawImage(src, 0, 0);
  const cx0 = Math.floor(x0/mw*W), cy0 = Math.floor(y0/mh*H), cw = Math.ceil((x1-x0+1)/mw*W), ch = Math.ceil((y1-y0+1)/mh*H);
  const k = Math.min(1, 260/ch), fc = document.createElement('canvas'); fc.width = Math.max(1,Math.round(cw*k)); fc.height = Math.max(1,Math.round(ch*k));
  fc.getContext('2d').drawImage(soft, cx0, cy0, cw, ch, 0, 0, fc.width, fc.height);
  const chin = Math.max(.5, Math.min(.98, (fy1-y0+1)/(y1-y0+1)));
  const skin = sn ? '#'+[sr,sg,sb].map(v=>Math.round(v/sn).toString(16).padStart(2,'0')).join('') : '';
  whiteOut(fc);
  return {url: fc.toDataURL('image/png'), ar: fc.width/fc.height, chin, skin};
}
/* FACE ONLY: from the hair+face cut, keep just the skin of the face (hair stays the cartoon's). Stores a.face (png), a.faceAR. Runs on this device. */
async function buildFace(a){
  if (!a.cut) return false;
  try {
    const img = new Image(); img.src = a.cut; await img.decode();
    const k = Math.min(3, 360/img.naturalHeight), W = Math.max(8,Math.round(img.naturalWidth*k)), H = Math.max(8,Math.round(img.naturalHeight*k));
    const src = document.createElement('canvas'); src.width = W; src.height = H; const sx = src.getContext('2d');
    sx.fillStyle = '#8a8a8a'; sx.fillRect(0,0,W,H); sx.drawImage(img,0,0,W,H);
    const al = document.createElement('canvas'); al.width = W; al.height = H; al.getContext('2d').drawImage(img,0,0,W,H);
    const ad = al.getContext('2d').getImageData(0,0,W,H).data, pd = sx.getImageData(0,0,W,H).data;
    const seg = await getSegmenter(), res = seg.segment(src), cm = res.categoryMask, mw = cm.width, mh = cm.height, d = cm.getAsUint8Array();
    let keep = new Uint8Array(W*H), n = 0;
    for (let y=0;y<H;y++) for (let x=0;x<W;x++){ const i = y*W+x, j = Math.min(mh-1,(y/H*mh)|0)*mw + Math.min(mw-1,(x/W*mw)|0); if (d[j]===3 && ad[i*4+3]>128){ keep[i]=1; n++; } }
    res.close && res.close();
    if (n < W*H*0.04 && a.cutSkin){ /* segmenter found little: fall back to colour of the face skin */
      const t = [1,3,5].map(o=>parseInt(a.cutSkin.slice(o,o+2),16)); keep = new Uint8Array(W*H); n = 0;
      for (let i=0;i<W*H;i++){ if (ad[i*4+3]<128) continue; const dr=pd[i*4]-t[0], dg=pd[i*4+1]-t[1], db=pd[i*4+2]-t[2]; if (dr*dr+dg*dg+db*db < 2400){ keep[i]=1; n++; } }
    }
    if (n < W*H*0.03) { a.faceTried = 1; return false; }
    /* close small holes (eyes, mouth), keep the biggest blob */
    const out = new Uint8Array(W*H), st = [];
    const push = i => { if (!keep[i] && !out[i]){ out[i]=1; st.push(i); } };
    for (let x=0;x<W;x++){ push(x); push((H-1)*W+x); } for (let y=0;y<H;y++){ push(y*W); push(y*W+W-1); }
    while (st.length){ const i = st.pop(), x = i%W, y = (i/W)|0; if (x>0) push(i-1); if (x<W-1) push(i+1); if (y>0) push(i-W); if (y<H-1) push(i+W); }
    const lab = new Int32Array(W*H); let best = 0, bestId = 0, id = 0;
    for (let s0=0;s0<keep.length;s0++){ if (out[s0]||lab[s0]) continue; id++; let cnt = 0; st.push(s0); lab[s0]=id;
      while (st.length){ const i = st.pop(); cnt++; const x = i%W, y = (i/W)|0; for (const j of [x>0?i-1:-1, x<W-1?i+1:-1, y>0?i-W:-1, y<H-1?i+W:-1]) if (j>=0 && !out[j] && !lab[j]){ lab[j]=id; st.push(j); } }
      if (cnt>best){ best=cnt; bestId=id; } }
    const mc = document.createElement('canvas'); mc.width = W; mc.height = H; const mx = mc.getContext('2d'), md = mx.createImageData(W,H);
    let x0=W,y0=H,x1=0,y1=0;
    for (let i=0;i<W*H;i++) if (!out[i] && lab[i]===bestId){ md.data[i*4+3]=255; const x=i%W, y=(i/W)|0; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    mx.putImageData(md,0,0);
    const soft = document.createElement('canvas'); soft.width = W; soft.height = H; const fx = soft.getContext('2d');
    fx.filter = 'blur(1.6px)'; fx.drawImage(mc,0,0); fx.filter = 'none'; fx.globalCompositeOperation = 'source-in';
    const raw = document.createElement('canvas'); raw.width = W; raw.height = H; const rx = raw.getContext('2d'); rx.drawImage(img,0,0,W,H); fx.drawImage(raw,0,0);
    /* drop the forehead (the cartoon fringe covers it): keep from 16% of the face height downwards */
    const bw = x1-x0+1, bh = y1-y0+1, cropTop = Math.round(bh*.16), ch = bh-cropTop, sc = Math.min(1, 220/ch);
    const fc = document.createElement('canvas'); fc.width = Math.max(1,Math.round(bw*sc)); fc.height = Math.max(1,Math.round(ch*sc));
    fc.getContext('2d').drawImage(soft, x0, y0+cropTop, bw, ch, 0, 0, fc.width, fc.height);
    a.face = fc.toDataURL('image/png'); a.faceAR = fc.width/fc.height; a.faceTried = 1;
    return true;
  } catch(e){ console.warn('face build failed', e); a.faceTried = 1; return false; }
}
async function ensureFaces(){
  let changed = false;
  for (const a of Object.values(S.accounts)){ if (a.cut && !a.face && !a.faceTried){ if (await buildFace(a)) changed = true; else changed = changed || false; } }
  if (changed) { save(); cloudSync(); }
  return changed;
}
setTimeout(()=>{ try { ensureFaces().then(ch=>{ if (ch && typeof ACC!=='undefined' && ACC && typeof home==='function' && document.querySelector('.a3,.av')) home(); }); } catch(e){} }, 2500);
/* make the white / near-white background that touches the edge of the cut-out fully transparent */
function whiteOut(cv){
  const w = cv.width, h = cv.height, cx = cv.getContext('2d'), im = cx.getImageData(0,0,w,h), d = im.data, seen = new Uint8Array(w*h), st = [];
  const bg = i => { const p = i*4; if (d[p+3] < 30) return true; const mx = Math.max(d[p],d[p+1],d[p+2]), mn = Math.min(d[p],d[p+1],d[p+2]); return mn > 214 && mx-mn < 34; };
  const push = i => { if (!seen[i] && bg(i)){ seen[i]=1; st.push(i); } };
  for (let x=0;x<w;x++){ push(x); push((h-1)*w+x); } for (let y=0;y<h;y++){ push(y*w); push(y*w+w-1); }
  while (st.length){ const i = st.pop(), x = i%w, y = (i/w)|0; if (x>0) push(i-1); if (x<w-1) push(i+1); if (y>0) push(i-w); if (y<h-1) push(i+w); }
  for (let i=0;i<w*h;i++) if (seen[i]) d[i*4+3] = 0;
  /* soften the rim: light pixels that touch the cleared area become half transparent */
  const rim = [];
  for (let y=1;y<h-1;y++) for (let x=1;x<w-1;x++){ const i = y*w+x; if (seen[i] || d[i*4+3]===0) continue;
    if ((seen[i-1]||seen[i+1]||seen[i-w]||seen[i+w]) && Math.min(d[i*4],d[i*4+1],d[i*4+2]) > 185) rim.push(i); }
  rim.forEach(i=>{ d[i*4+3] = Math.min(d[i*4+3], 90); });
  cx.putImageData(im,0,0); return cv;
}
async function fixCuts(){
  let changed = false;
  for (const a of Object.values(S.accounts)){
    if (!a.cut || a.cutClean) continue;
    try {
      const img = new Image(); img.src = a.cut; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight; cv.getContext('2d').drawImage(img,0,0);
      whiteOut(cv); a.cut = cv.toDataURL('image/png'); a.cutClean = 1; changed = true;
    } catch(e){ a.cutClean = 1; }
  }
  if (changed){ save(); }
  return changed;
}
function handlePhoto(file, tab){
  if (!file) return;
  const a = P(), fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = async () => {
      mount(h('div',{class:'screen'}, topbarEl('Nhân vật của mình', ()=>avatarScreen(tab)), h('div',{class:'card',style:'text-align:center'}, h('h2',{},'Đang cắt nền ảnh...'), h('p',{class:'mute'},'Chỉ giữ lại khuôn mặt và tóc. Lần đầu có thể mất vài giây. Ảnh được xử lý ngay trên máy, không gửi đi đâu.'))));
      try { const r = await cutFace(img); a.face = ''; a.faceTried = 0; if (r){ a.cut = r.url; a.cutClean = 1; a.cutAR = r.ar; a.cutChin = r.chin; a.cutSkin = r.skin; await buildFace(a); } else { a.cut = ''; } } catch(e){ console.warn('cut failed', e); a.cut = ''; }
      const c = document.createElement('canvas'); c.width = c.height = 160;
      const m = Math.min(img.width, img.height), sx = (img.width-m)/2, sy = (img.height-m)/2;
      c.getContext('2d').drawImage(img, sx, sy, m, m, 0, 0, 160, 160);
      a.photo = c.toDataURL('image/jpeg', .75); a.avatar.useFace = true; save(); cloudSync(); avatarScreen(tab); if (!a.cut) setTimeout(()=>{ const m = document.querySelector('.card .msg'); if (m) m.textContent = 'Chưa tách được nền ảnh này, mình dùng ảnh trong khung tròn. Thử ảnh chụp rõ mặt, nhìn thẳng nhé.'; }, 100); setTimeout(()=>react('wink'),80);
    };
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
function tabsEl(tab){
  const bar = h('div',{class:'tabs'}, AV_GROUPS.map(x=>h('button',{class:'tab'+(x[0]===tab?' on':''),onclick:()=>avatarScreen(x[0])}, x[1])));
  const L = h('button',{class:'tabarrow l','aria-label':'Xem thêm bên trái',onclick:()=>bar.scrollBy({left:-180,behavior:'smooth'})},'◀'), R = h('button',{class:'tabarrow r','aria-label':'Xem thêm bên phải',onclick:()=>bar.scrollBy({left:180,behavior:'smooth'})},'▶');
  const wrap = h('div',{class:'tabwrap'}, L, bar, R);
  const upd = () => { L.style.display = bar.scrollLeft > 4 ? '' : 'none'; R.style.display = bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4 ? '' : 'none'; };
  bar.addEventListener('scroll', upd); setTimeout(()=>{ const on = bar.querySelector('.on'); if (on) bar.scrollLeft = Math.max(0, on.offsetLeft - 40); upd(); }, 30); window.addEventListener('resize', upd);
  return wrap;
}
function avatarScreen(tab){
  tab = tab || 'hair'; const a = P(); CH_BASE = 'idle';
  const msg = h('div',{class:'msg','aria-live':'polite'}, 'Ví sao của bạn: '+chBalance(a)+' ⭐ (đồ có 🛒 cần mua bằng sao)');
  const g = AV_GROUPS.find(x=>x[0]===tab);
  const pick = (key, i, group) => {
    const price = group ? chPrice(group, i) : 0;
    if (price < 0 && !chOwned(a, group, i)){ msg.textContent = '🎁 Món quà sự kiện! Chơi sự kiện Noel 5 ngày để nhận.'; react('surprised'); return; }
    if (price > 0 && !chOwned(a, group, i)){
      const bal = chBalance(a);
      if (bal < price){ msg.textContent = 'Món này giá '+price+' ⭐. Bạn đang có '+bal+' ⭐, còn thiếu '+(price-bal)+' ⭐. Học thêm để kiếm sao nhé!'; react('worried'); return; }
      msg.textContent = 'Mua '+CH_OPT[group][i][0]+' với '+price+' ⭐? ';
      msg.appendChild(h('button',{class:'btn',style:'margin-left:8px',onclick:()=>{ snd('chaching'); setTimeout(()=>snd('magic'),350); a.spent=(a.spent||0)+price; (a.own=a.own||[]).push(group+':'+i); a.avatar[group]=i; save(); cloudSync(); avatarScreen(tab); setTimeout(()=>react('cheer'),60); }},'🛒 Mua'));
      msg.scrollIntoView({block:'center',behavior:'smooth'}); react('surprised'); return;
    }
    if (group && !isUnlocked(group, i, a.stars||0)){ msg.textContent = 'Cần '+CH_OPT[group][i][1]+' ⭐ để mở khóa. Bạn đang có '+(a.stars||0)+' ⭐.'; react('worried'); return; }
    a.avatar[key] = i; save(); cloudSync(); avatarScreen(tab); setTimeout(()=>react('happy'),60);
  };
  let body;
  if (g[2]==='opt'){
    const group = g[0];
    body = [h('div',{class:'optgrid'}, CH_OPT[group].map((o,i)=>{
      const price = chPrice(group, i), shop = price && !chOwned(a, group, i), lock = !isUnlocked(group, i, a.stars||0);
      return h('button',{class:'optbtn'+(a.avatar[group]===i?' on':'')+(lock||shop?' lock':''), onclick:()=>pick(group,i,group)}, shop?(price<0?'🎁 ':'🛒 '):(lock?'🔒 ':''), o[0], shop ? h('small',{}, price<0 ? ' (sự kiện)' : ' '+price+'⭐') : (lock ? h('small',{}, ' '+o[1]+'⭐') : null));
    }))];
    if (group==='face') body.push(h('button',{class:'optbtn'+(a.avatar.freckles?' on':''),onclick:()=>{ a.avatar.freckles=!a.avatar.freckles; save(); cloudSync(); avatarScreen(tab); }}, 'Tàn nhang'));
  } else if (g[2]==='color'){
    body = [h('div',{class:'swatches'}, g[3].map((c,i)=>h('button',{class:'sw'+(a.avatar[g[0]]===i?' on':''),style:'background:'+c,'aria-label':'Màu '+(i+1),onclick:()=>pick(g[0],i)})))];
  } else if (g[2]==='bday'){
    body = bdayTab(a, tab, msg);
  } else if (g[2]==='photo'){
    const sel = a.photoFx || 'none';
    body = [
      h('p',{class:'mute'}, 'Chọn ảnh của bạn, ảnh sẽ hiện thành hình tròn cạnh nhân vật và trên bảng xếp hạng. Thêm sticker hài hước nếu thích.'),
      a.cut ? h('img',{src:a.cut,alt:'Ảnh đã cắt nền',style:'height:130px;width:auto;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px;border-radius:12px;padding:4px'}) : (a.photo ? htmlEl(photoHTML(a, 110)) : null),
      a.photo ? h('button',{class:'optbtn'+(a.avatar.useFace!==false?' on':''),onclick:()=>{ a.avatar.useFace=(a.avatar.useFace===false); save(); cloudSync(); avatarScreen(tab); setTimeout(()=>react('happy'),60); }}, a.avatar.useFace!==false ? '✅ Đang dùng ảnh thật làm khuôn mặt nhân vật' : '🙂 Dùng ảnh thật làm khuôn mặt nhân vật') : null,
      a.avatar.useFace!==false ? h('p',{class:'mute',style:'font-size:14px'},'Ảnh thay luôn phần đầu của nhân vật, vừa khít khung tròn. Mẹo: chụp gần mặt, nhìn thẳng, đủ sáng. Cảm xúc thể hiện qua dáng người, hiệu ứng và âm thanh.') : null,
      h('label',{class:'btn soft filebtn'}, '📷 Chọn ảnh', h('input',{type:'file',accept:'image/*',id:'phfile',onchange:e=>handlePhoto(e.target.files[0],tab)})),
      a.photo ? h('div',{class:'optgrid'}, PHOTO_FX.map(([k,l])=>h('button',{class:'optbtn'+(sel===k?' on':''),onclick:()=>{ a.photoFx=k; save(); cloudSync(); avatarScreen(tab); }}, l))) : null,
      a.photo ? h('button',{class:'btn soft',onclick:()=>{ a.photo=''; a.cut=''; a.photoFx='none'; save(); cloudSync(); avatarScreen(tab); }},'Xóa ảnh') : null
    ];
  } else {
    const o = h('input',{class:'field',type:'password',id:'oldpw',placeholder:'Mật khẩu hiện tại',autocomplete:'current-password'});
    const n = h('input',{class:'field',type:'password',id:'newpw',placeholder:'Mật khẩu mới (ít nhất 4 ký tự)',autocomplete:'new-password'});
    body = [CLOUD.on ? h('p',{class:'mute'}, 'Khi đã bật bảng xếp hạng chung, hãy nhờ phụ huynh đặt lại mật khẩu.') : [o, n, h('button',{class:'btn',onclick:async()=>{
      if (n.value.length<4){ msg.textContent='Mật khẩu mới cần ít nhất 4 ký tự.'; react('worried'); return; }
      if (await hashPw(a.id,o.value) !== a.pw){ msg.textContent='Mật khẩu hiện tại chưa đúng.'; react('sad'); return; }
      a.pw = await hashPw(a.id,n.value); save(); msg.textContent='Đã đổi mật khẩu.'; react('cheer'); }}, 'Đổi mật khẩu')]];
  }
  mount(h('div',{class:'screen'},
    topbarEl('Nhân vật của mình', home),
    h('div',{class:'row',style:'justify-content:center'}, htmlEl(avatarHTML(a,'idle',200,true))),
    ART3[a.id] ? h('button',{class:'btn soft',onclick:()=>{ a.mode3d = (a.mode3d===false); save(); cloudSync(); avatarScreen(); }}, a.mode3d===false ? '✨ Dùng nhân vật 3D đẹp' : '🎨 Tự tạo nhân vật (tóc, mắt, phụ kiện)') : null,
    h('div',{class:'exprs'}, CH_EXPR.map(([k,e,l])=>h('button',{class:'ebtn','aria-label':l,title:l,onclick:()=>react(k)}, e))),
    tabsEl(tab),
    h('div',{class:'card'}, body, msg),
    h('p',{class:'mute',style:'text-align:center;font-size:14px'}, 'Chạm vào các nút mặt cười để nghe giọng của nhân vật. Chơi nhiều để mở khóa đồ mới!')));
}

/* ---------------- leaderboard ---------------- */
async function boardRows(){
  const rows = Object.values(S.accounts).map(a=>({cut:a.cut,cutAR:a.cutAR,id:a.id,name:a.name,grade:a.grade,avatar:a.avatar,photo:a.photo,photoFx:a.photoFx,total:a.stars||0,months:a.months||{}}));
  if (CLOUD.on){
    (await cloudBoard()).forEach(c=>{
      const row = {id:c.username,name:c.name,grade:String(c.grade),avatar:c.avatar||defaultAvatar(5),photo:c.photo||'',photoFx:c.fx||'none',total:c.stars_total||0,months:c.months||{}};
      const i = rows.findIndex(r=>r.id===row.id);
      if (i < 0) rows.push(row);
      else if (row.id !== ACC){
        const mm = Object.assign({}, rows[i].months); Object.keys(row.months).forEach(k=>{ mm[k] = Math.max(mm[k]||0, row.months[k]); });
        rows[i] = Object.assign(row, {months:mm, total:Math.max(row.total, rows[i].total)});
      }
    });
  }
  return rows;
}
let BTOK = 0;
const bSleep = ms => new Promise(r=>setTimeout(r,ms));
function rain(){
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const set = ['🎉','⭐','🎊','✨','💛','🌟','🎈'];
  for (let i=0;i<34;i++){
    const s = h('span',{class:'rain'}, set[i%set.length]);
    s.style.left = (Math.random()*96)+'vw'; s.style.animationDelay = (Math.random()*1.4)+'s'; s.style.animationDuration = (2.6+Math.random()*1.8)+'s'; s.style.fontSize = (18+Math.random()*18)+'px';
    document.body.append(s); setTimeout(()=>s.remove(), 6500);
  }
}
async function boardScreen(mk, from, noCer){
  mk = mk || MONTH(); const my0 = ++BTOK; try { A.pause(); } catch(e){}
  const back0 = from==='login' ? loginScreen : home, back = () => { BTOK++; try { A.pause(); } catch(e){} back0(); };
  mount(h('div',{class:'screen'}, topbarEl('Bảng xếp hạng', back), h('p',{class:'mute',style:'text-align:center'},'Đang tải bảng xếp hạng...')));
  const rows = await boardRows();
  if (my0 !== BTOK) return;
  const st = r => r.months[mk] || 0;
  const order = (list, key) => list.slice().sort((a,b)=>(b.months[key]||0)-(a.months[key]||0) || b.total-a.total || a.name.localeCompare(b.name));
  const sorted = order(rows, mk);
  const months = [...new Set([MONTH(), ...rows.flatMap(r=>Object.keys(r.months))])].sort();
  const idx = months.indexOf(mk), now = MONTH(), isNow = mk === now;
  const d = new Date(), daysIn = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate(), left = daysIn - d.getDate();
  const pz = S.prize && S.prize[mk];
  const win = sorted[0] && st(sorted[0]) > 0 ? sorted[0] : null;
  const exFor = i => i===0 ? 'cheer' : i===1 ? 'happy' : i===2 ? 'wink' : 'idle';
  const MEDAL = ['🥇','🥈','🥉'];
  const cap = h('div',{class:'stagecap'}, win ? '🎬 Lễ trao giải '+monthLabel(mk)+'!' : '😴 Chưa ai có sao trong '+monthLabel(mk).toLowerCase()+'. Học bài đầu tiên để lên bảng nào!');
  const say = t => { cap.textContent = t; cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop'); };
  const vpOf = r => { const a = S.accounts[r.id]; return a && a.vp != null ? a.vp : '__'; };
  const clip = (r,i) => ({k:'v:'+vpOf(r)+'rank'+Math.min(i+1,4)});
  const voiceOf = r => CH_VOICE[(r.avatar && r.avatar.voice!=null) ? r.avatar.voice : 1];
  const setEx = (el, ex) => { el._pav.innerHTML = avatarHTML(el._r, ex, el._size); };
  const podiumN = Math.min(3, sorted.length);
  const pods = [];
  const mkPod = (r, i, size, cls) => {
    const pav = h('div',{class:'pav'}); pav.innerHTML = avatarHTML(r, 'sleepy', size);
    const el = h('div',{class:'pod hid '+cls, onclick:()=>podTap(el)},
      h('div',{class:'crown'}, i===0 && st(r)>0 ? h('img',{src:'art/crown.webp',alt:'Vương miện'}) : '\u00A0'), pav, h('b',{}, r.name), h('span',{class:'sc'}, st(r)+' sao'), h('div',{class:'block'}, String(i+1)));
    Object.assign(el, {_r:r,_i:i,_pav:pav,_size:size}); pods[i] = el; return el;
  };
  const podium = h('div',{class:'podium'}, sorted.length >= 3 ? [mkPod(sorted[1],1,104,'p2'), mkPod(sorted[0],0,128,'p1'), mkPod(sorted[2],2,104,'p3')] : sorted.slice(0,2).map((r,i)=>mkPod(r,i,104,'p'+(i+1))));
  let busy = false;
  const reveal = (i, quiet) => { const el = pods[i]; if (!el) return; el.classList.remove('hid'); el.classList.add('show'); const r = el._r; setEx(el, st(r)>0 ? exFor(i) : 'sleepy'); if (i===0 && st(r)>0) podium.classList.add('spot'); if (!quiet) snd(i===0 ? 'tada' : 'pop'); };
  const podTap = el => {
    if (busy || el.classList.contains('hid')) return; const r = el._r, i = el._i;
    setEx(el, 'cheer'); charVoice('happy', voiceOf(r)); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
    say(MEDAL[i]+' '+r.name+': '+st(r)+' ⭐'+(i===0?' · Quán quân đây rồi!':i===1?' · Sắp đuổi kịp rồi, cố lên!':' · Bứt phá nào!'));
    setTimeout(()=>setEx(el, st(r)>0 ? exFor(i) : 'sleepy'), 1800);
  };
  const skip = h('button',{class:'btn soft sm',style:'display:none',onclick:()=>{ BTOK++; busy = false; try{A.pause();}catch(e){} pods.forEach((_,i)=>reveal(i,true)); say(win ? '🏆 Quán quân '+monthLabel(mk)+': '+win.name+'!' : cap.textContent); skip.style.display='none'; replay.style.display=''; }}, '⏭ Bỏ qua');
  const replay = h('button',{class:'btn soft sm',style:'display:none',onclick:()=>boardScreen(mk, from)}, '🎬 Xem lại lễ trao giải');
  const ceremony = async () => {
    const tk = ++BTOK, ok = () => tk === BTOK && document.body.contains(cap);
    busy = true; skip.style.display = '';
    say('🥁 Cùng xem ai đứng đầu '+monthLabel(mk).toLowerCase()+' nào!'); snd('drumroll', 2); await playSeq([{k:'v:board_intro'}]); if (!ok()) return;
    for (let i = pods.length-1; i >= 0; i--){
      if (i === 0 && pods.length > 1){ say('🥁 Và hạng nhất là…'); snd('drumroll', 1.4); await bSleep(1500); if (!ok()) return; }
      const r = pods[i]._r;
      reveal(i);
      say(MEDAL[i]+' Hạng '+(i+1)+': '+r.name+(i===0?' — Quán quân! 🎉':i===1?' — Giỏi lắm, cố lên!':' — Cố gắng lên nào!'));
      if (i === 0){ burst(); rain(); setTimeout(()=>{ if (ok()) burst(); }, 700); snd('fanfare'); setTimeout(()=>snd('applause',3), 500); }
      await playSeq([clip(r,i)]); if (!ok()) return; await bSleep(350); if (!ok()) return;
    }
    busy = false; skip.style.display = 'none'; replay.style.display = '';
    say('🏆 Quán quân '+monthLabel(mk)+': '+sorted[0].name+'! Các bạn khác tiếp tục cố gắng nhé 💪');
  };
  const myIdx = sorted.findIndex(r=>r.id===ACC);
  const maxSt = Math.max(1, ...sorted.map(st));
  const cheerLine = (r,i) => st(r)===0 ? 'Hãy học bài đầu tiên nhé!' : i===0 ? '🔥 Đang dẫn đầu!' : 'Cố lên! Còn '+(st(sorted[i-1])-st(r)+1)+' ⭐ để vượt '+sorted[i-1].name;
  const bars = [];
  const list = sorted.map((r,i)=>{
    const bar = h('i',{style:'width:0'}); bars.push([bar, Math.round(st(r)/maxSt*100)]);
    const row = h('div',{class:'lrow'+(r.id===ACC?' me':''), style:'--i:'+i, onclick:()=>{ charVoice(i===0?'cheer':'happy', voiceOf(r)); say(r.name+': '+st(r)+' ⭐ · '+cheerLine(r,i)); row.classList.remove('hop'); void row.offsetWidth; row.classList.add('hop'); }},
      h('div',{class:'rk'}, String(i+1)),
      h('div',{class:'av-sm'}, htmlEl(avatarHTML(r, i===0&&st(r)>0?'happy':'idle', 60))),
      h('div',{class:'lmid'}, h('b',{}, r.name+(r.id===ACC?' (bạn)':'')), h('span',{}, 'Lớp '+r.grade), h('div',{class:'lbar'}, bar), isNow ? h('span',{class:'lcheer'}, cheerLine(r,i)) : null),
      h('div',{class:'lstar'}, icEl('star'), String(st(r))));
    return row;
  });
  let gap = null;
  if (isNow && myIdx > 0) gap = 'Còn '+(st(sorted[myIdx-1])-st(sorted[myIdx])+1)+' ⭐ nữa để vượt '+sorted[myIdx-1].name+'!';
  else if (isNow && myIdx === 0 && st(sorted[0])>0) gap = 'Bạn đang đứng đầu! Giữ vững nhé 💪';
  const prizeBox = isNow
    ? h('div',{class:'prize'}, h('div',{class:'giftbox'},'🎁'), h('div',{}, h('b',{},'Quà bất ngờ từ chú Thắng'), h('div',{class:'mute',style:'font-size:14px'}, 'Dành cho hạng 1 cuối tháng. Còn '+left+' ngày nữa là mở hộp quà!')))
    : h('div',{class:'prize won'}, h('div',{class:'giftbox'},'🏆'), h('div',{}, win ? h('b',{}, 'Quán quân '+monthLabel(mk)+': '+win.name) : h('b',{}, monthLabel(mk)+' chưa có quán quân'), win ? h('div',{style:'font-size:15px'}, '🎁 '+(pz || 'Quà bất ngờ đang được chú Thắng chuẩn bị.')) : null));
  const hist = months.filter(k=>k<now).map(k=>{ const w = order(rows,k)[0]; return w && (w.months[k]||0)>0 ? h('button',{class:'chip',onclick:()=>boardScreen(k,from,true)}, 'T'+k.slice(5)+' 🏆 '+w.name) : null; }).filter(Boolean);
  mount(h('div',{class:'screen'},
    topbarEl('Bảng xếp hạng', back),
    h('div',{class:'mnav'},
      h('button',{'aria-label':'Tháng trước',disabled:idx<=0,onclick:()=>boardScreen(months[idx-1],from,true)}, icEl('left')),
      h('b',{}, monthLabel(mk)),
      h('button',{'aria-label':'Tháng sau',disabled:idx>=months.length-1,onclick:()=>boardScreen(months[idx+1],from,true)}, icEl('right'))),
    h('div',{class:'champ'}, h('h2',{}, 'Nhà vô địch tháng'), isNow ? h('span',{class:'pill'}, icEl('cal'), left+' ngày') : null),
    prizeBox,
    cap,
    h('div',{class:'row',style:'justify-content:center'}, skip, replay),
    podium,
    gap ? h('div',{class:'bubble',style:'text-align:center;flex:none'}, gap) : null,
    h('div',{class:'lboard'}, list),
    h('div',{class:'motive'}, icEl('heart'), 'Tiến bộ mỗi ngày là chiến thắng!'),
    hist.length ? h('div',{class:'card'}, h('h3',{},'Quán quân các tháng trước'), h('div',{class:'row wrap',style:'margin-top:8px'}, hist)) : null,
    h('div',{class:'card',style:'font-size:14px'}, h('b',{},'Cách tính sao: '), 'mỗi bài học được 1 đến 3 sao, xong nhiệm vụ trong ngày được thưởng thêm 3 sao, chơi tự do được tối đa 6 sao mỗi ngày. Cuối tháng bạn nhiều sao nhất sẽ nhận quà.'),
    CLOUD.on ? null : h('p',{class:'mute',style:'text-align:center;font-size:13px'}, 'Hiện bảng xếp hạng tính các bạn dùng chung thiết bị này.')));
  if (from!=='login') $app.append(navEl('rank'));
  requestAnimationFrame(()=>setTimeout(()=>bars.forEach(([b,w])=>{ b.style.width = w+'%'; }), 250));
  if (win && !noCer && pods.length) ceremony();
  else { pods.forEach((_,i)=>reveal(i,true)); if (win) replay.style.display = ''; if (!win){ playSeq([{k:'v:board_none'}]); } }
}

/* ---------------- parent / chú Thắng area ---------------- */
function adminGate(next){
  if (adminOK) return next();
  const first = !S.admin.pw; const back = ACC ? home : loginScreen;
  const msg = h('div',{class:'msg'});
  const i1 = h('input',{class:'field',id:'apw1',type:'password',placeholder:first?'Tạo mật khẩu phụ huynh (ít nhất 4 ký tự)':'Mật khẩu phụ huynh',autocomplete:first?'new-password':'current-password'});
  const i2 = first ? h('input',{class:'field',id:'apw2',type:'password',placeholder:'Nhập lại mật khẩu',autocomplete:'new-password'}) : null;
  const form = h('form',{class:'pwform'}, i1, i2, h('button',{class:'btn block',type:'submit'}, first?'Tạo mật khẩu':'Vào khu vực phụ huynh'), msg);
  form.addEventListener('submit', async e=>{
    e.preventDefault(); msg.textContent='';
    if (i1.value.length<4){ msg.textContent='Mật khẩu cần ít nhất 4 ký tự.'; return; }
    const hash = await hashPw('admin', i1.value);
    if (first){ if (i1.value!==i2.value){ msg.textContent='Hai ô mật khẩu chưa giống nhau.'; return; } S.admin.pw = hash; save(); adminOK = true; return next(); }
    if (hash === S.admin.pw){ adminOK = true; return next(); }
    msg.textContent = 'Sai mật khẩu phụ huynh.';
  });
  mount(h('div',{class:'screen'}, topbarEl('Khu vực phụ huynh', back),
    h('p',{class:'mute'}, first ? 'Lần đầu: hãy tạo một mật khẩu riêng cho phụ huynh. Các bé không biết mật khẩu này.' : 'Nhập mật khẩu phụ huynh để xem tiến độ, đặt quà và quản lý tài khoản.'), form));
  setTimeout(()=>i1.focus(),100);
}
function adminScreen(confirmId){
  const accs = Object.values(S.accounts), mk = MONTH();
  const msg = h('div',{class:'msg'});
  const prize = h('input',{class:'field',id:'prize',value:(S.prize&&S.prize[mk])||'',placeholder:'Ví dụ: một chuyến đi chơi cuối tuần'});
  const nm = h('input',{class:'field',id:'newname',placeholder:'Tên của bạn mới'});
  const un = h('input',{class:'field',id:'newuser',placeholder:'Tên đăng nhập (chữ thường, không dấu)'});
  const gr = h('select',{class:'field',id:'newgrade'}, ['1','2','3','4','5','6','7','8','9'].map(g=>h('option',{value:g,selected:g==='5'},'Lớp '+g)));
  mount(h('div',{class:'screen pp'},
    topbarEl('Chú Thắng và phụ huynh', ACC ? home : loginScreen),
    h('div',{class:'card'}, h('h3',{},'Các bạn nhỏ'),
      accs.map(a=>h('div',{class:'arow'},
        htmlEl(avatarHTML(a,'idle',54)),
        h('div',{class:'lmid'}, h('b',{}, a.name), h('span',{class:'mute',style:'font-size:13px'}, '@'+a.id+' · lớp '+a.grade+' · '+(a.months[mk]||0)+'⭐ tháng này · '+(a.pw?'đã có mật khẩu':'chưa tạo mật khẩu'))),
        h('div',{class:'row wrap'},
          h('button',{class:'btn soft sm',onclick:()=>parents(a.id)},'Tiến độ'),
          confirmId===a.id
            ? h('button',{class:'btn sm',style:'background:var(--acc)',onclick:()=>{ a.pw=null; save(); adminScreen(); }},'Xác nhận')
            : h('button',{class:'btn soft sm',onclick:()=>adminScreen(a.id)},'Đặt lại mật khẩu'))))),
    h('div',{class:'card'}, h('h3',{}, '🎁 Quà '+monthLabel(mk)), h('p',{class:'mute'},'Các bé chỉ thấy hộp quà bí mật. Quà được công bố khi tháng kết thúc.'), prize,
      h('button',{class:'btn',style:'margin-top:10px',onclick:()=>{ S.prize[mk]=prize.value.trim(); save(); msg.textContent='Đã lưu quà tháng này.'; }}, 'Lưu quà'), msg),
    h('div',{class:'card'}, h('h3',{},'Thêm bạn mới'), nm, un, gr,
      h('button',{class:'btn',style:'margin-top:10px',onclick:()=>{
        const id = un.value.trim(), name = nm.value.trim();
        if (!name || !/^[a-z0-9]{3,16}$/.test(id)){ msg.textContent='Cần tên và tên đăng nhập 3 đến 16 ký tự chữ thường hoặc số.'; return; }
        if (S.accounts[id]){ msg.textContent='Tên đăng nhập này đã có.'; return; }
        if (!WORDS[gr.value]){ msg.textContent='Chưa có bài học cho lớp '+gr.value+'. Hiện có lớp 1, 5 và 7.'; return; }
        S.accounts[id] = newAccount(id,name,gr.value,'__',name.length*7+id.length); save(); adminScreen(); }}, 'Tạo tài khoản')),
    h('div',{class:'card'}, h('h3',{},'💾 Sao lưu / chuyển sang link mới'), h('p',{class:'mute'},'Dữ liệu (tài khoản, sao, ảnh, đồ đã mua) chỉ nằm trong thiết bị này. Khi đổi địa chỉ trang web, hãy bấm Sao lưu rồi mở trang mới và bấm Khôi phục.'),
      h('button',{class:'btn',onclick:()=>{ const b = new Blob([JSON.stringify(S)],{type:'application/json'}), u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'abc-vui-hoc-sao-luu-'+new Date().toISOString().slice(0,10)+'.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000); }}, '⬇️ Sao lưu ra tệp'),
      h('label',{class:'btn soft filebtn',style:'margin-left:8px'}, '⬆️ Khôi phục từ tệp', h('input',{type:'file',accept:'.json,application/json',onchange:e=>{ const f = e.target.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { try { const d = JSON.parse(fr.result); if (!d || typeof d.accounts!=='object') throw 0; if (!confirm('Khôi phục sẽ thay toàn bộ dữ liệu trên thiết bị này bằng tệp đã chọn. Tiếp tục?')) return; localStorage.setItem(KEY, JSON.stringify(d)); location.reload(); } catch(x){ msg.textContent = 'Tệp sao lưu không hợp lệ.'; } }; fr.readAsText(f); }}))),
    h('div',{class:'card'}, h('h3',{},'Bảng xếp hạng chung'), h('p',{class:'mute'}, CLOUD.on ? 'Đã bật: các bạn dùng thiết bị khác nhau vẫn thấy nhau.' : 'Chưa bật. Hiện chỉ tính các bạn dùng chung thiết bị. Muốn chia sẻ giữa nhiều thiết bị cần thiết lập một cơ sở dữ liệu miễn phí (xem tệp backend/supabase.sql).')),
    h('button',{class:'btn soft block',onclick:()=>{ adminOK=false; ACC ? home() : loginScreen(); }},'Khóa khu vực phụ huynh')));
}
