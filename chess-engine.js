/* ABC vui học — bộ máy cờ vua (luật đầy đủ + máy đấu).
   Không phụ thuộc giao diện. Quân: 1 Tốt, 2 Mã, 3 Tượng, 4 Xe, 5 Hậu, 6 Vua; dương = Trắng, âm = Đen.
   Ô: sq = hàng*8 + cột (hàng 0 = hàng 1 của Trắng, cột 0 = cột a). */
'use strict';
(function(root){
const P=1, N=2, B=3, R=4, Q=5, K=6;
const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
const KG=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const DB=[[1,1],[1,-1],[-1,1],[-1,-1]], DR=[[1,0],[-1,0],[0,1],[0,-1]];
const VAL=[0,100,320,330,500,900,0];

function start(){
  const b=new Int8Array(64), back=[R,N,B,Q,K,B,N,R];
  for (let f=0;f<8;f++){ b[f]=back[f]; b[8+f]=P; b[48+f]=-P; b[56+f]=-back[f]; }
  return {b, side:1, cast:15, ep:-1, half:0, full:1, keys:[]};
}
function clone(s){ return {b:Int8Array.from(s.b), side:s.side, cast:s.cast, ep:s.ep, half:s.half, full:s.full, keys:s.keys.slice()}; }
function key(s){ return Array.prototype.join.call(s.b,',')+'|'+s.side+'|'+s.cast+'|'+(epCapturable(s)?s.ep:-1); }
function epCapturable(s){
  if (s.ep<0) return false; const r=s.ep>>3, f=s.ep&7, pr=s.side===1? r-1 : r+1;
  for (const df of [-1,1]){ const ff=f+df; if (ff<0||ff>7) continue; if (s.b[pr*8+ff]===s.side*P) return true; }
  return false;
}

function attacked(b, sq, by){ // ô sq có bị phe `by` (1/-1) tấn công không
  const r=sq>>3, f=sq&7;
  const pr=r-by; // tốt của `by` tấn công lên phía trước của nó
  if (pr>=0&&pr<8){ if (f>0&&b[pr*8+f-1]===by*P) return true; if (f<7&&b[pr*8+f+1]===by*P) return true; }
  for (const [dr,df] of KN){ const rr=r+dr, ff=f+df; if (rr<0||rr>7||ff<0||ff>7) continue; if (b[rr*8+ff]===by*N) return true; }
  for (const [dr,df] of KG){ const rr=r+dr, ff=f+df; if (rr<0||rr>7||ff<0||ff>7) continue; if (b[rr*8+ff]===by*K) return true; }
  for (const [dr,df] of DB){ let rr=r+dr, ff=f+df; while (rr>=0&&rr<8&&ff>=0&&ff<8){ const x=b[rr*8+ff]; if (x){ if (x===by*B||x===by*Q) return true; break; } rr+=dr; ff+=df; } }
  for (const [dr,df] of DR){ let rr=r+dr, ff=f+df; while (rr>=0&&rr<8&&ff>=0&&ff<8){ const x=b[rr*8+ff]; if (x){ if (x===by*R||x===by*Q) return true; break; } rr+=dr; ff+=df; } }
  return false;
}
function kingSq(b, side){ for (let i=0;i<64;i++) if (b[i]===side*K) return i; return -1; }
function inCheck(s, side){ side=side||s.side; const k=kingSq(s.b, side); return k>=0 && attacked(s.b, k, -side); }

function pseudo(s, capsOnly){
  const b=s.b, me=s.side, out=[];
  const add=(f,t,p,fl)=>out.push({f,t,p:p||0,fl:fl||''});
  for (let sq=0;sq<64;sq++){
    const x=b[sq]; if (!x || (x>0?1:-1)!==me) continue; const t=Math.abs(x), r=sq>>3, f=sq&7;
    if (t===P){
      const dr=me, nr=r+dr, last=(nr===(me===1?7:0));
      const push=(to,fl,cap)=>{ if (last) [Q,R,B,N].forEach(p=>add(sq,to,p,fl)); else add(sq,to,0,fl); };
      if (nr>=0&&nr<8){
        if (!capsOnly && !b[nr*8+f]){ push(nr*8+f,''); if (r===(me===1?1:6) && !b[(r+2*dr)*8+f]) add(sq,(r+2*dr)*8+f,0,'d'); }
        else if (capsOnly && last && !b[nr*8+f]) push(nr*8+f,'');
        for (const df of [-1,1]){ const ff=f+df; if (ff<0||ff>7) continue; const to=nr*8+ff, y=b[to];
          if (y && (y>0?1:-1)!==me) push(to,'');
          else if (!y && to===s.ep) add(sq,to,0,'e'); }
      }
    } else if (t===N||t===K){
      for (const [dr,df] of (t===N?KN:KG)){ const rr=r+dr, ff=f+df; if (rr<0||rr>7||ff<0||ff>7) continue; const to=rr*8+ff, y=b[to];
        if (!y){ if (!capsOnly) add(sq,to); } else if ((y>0?1:-1)!==me) add(sq,to); }
      if (t===K && !capsOnly){
        const hr=me===1?0:7;
        if (sq===hr*8+4 && !attacked(b,sq,-me)){
          if ((s.cast&(me===1?1:4)) && !b[hr*8+5] && !b[hr*8+6] && b[hr*8+7]===me*R && !attacked(b,hr*8+5,-me) && !attacked(b,hr*8+6,-me)) add(sq,hr*8+6,0,'c');
          if ((s.cast&(me===1?2:8)) && !b[hr*8+3] && !b[hr*8+2] && !b[hr*8+1] && b[hr*8]===me*R && !attacked(b,hr*8+3,-me) && !attacked(b,hr*8+2,-me)) add(sq,hr*8+2,0,'c');
        }
      }
    } else {
      const dirs=t===B?DB:t===R?DR:DB.concat(DR);
      for (const [dr,df] of dirs){ let rr=r+dr, ff=f+df; while (rr>=0&&rr<8&&ff>=0&&ff<8){ const to=rr*8+ff, y=b[to];
        if (!y){ if (!capsOnly) add(sq,to); } else { if ((y>0?1:-1)!==me) add(sq,to); break; } rr+=dr; ff+=df; } }
    }
  }
  return out;
}

function make(s, m){ // đi nước; trả về thông tin để hoàn lại
  const b=s.b, me=s.side, pc=b[m.f];
  const u={cap:0, capSq:m.t, cast:s.cast, ep:s.ep, half:s.half, full:s.full, pc};
  if (m.fl==='e'){ u.capSq=m.t-8*me; u.cap=b[u.capSq]; b[u.capSq]=0; } else u.cap=b[m.t];
  b[m.t]=m.p ? me*m.p : pc; b[m.f]=0;
  if (m.fl==='c'){ const hr=m.t>>3; if ((m.t&7)===6){ b[hr*8+5]=b[hr*8+7]; b[hr*8+7]=0; } else { b[hr*8+3]=b[hr*8]; b[hr*8]=0; } }
  let c=s.cast;
  if (Math.abs(pc)===K) c&= me===1?~3:~12;
  const touch=sq=>{ if (sq===0) c&=~2; else if (sq===7) c&=~1; else if (sq===56) c&=~8; else if (sq===63) c&=~4; };
  touch(m.f); touch(m.t); s.cast=c;
  s.ep = m.fl==='d' ? (m.f+m.t)/2 : -1;
  s.half = (Math.abs(pc)===P || u.cap) ? 0 : s.half+1;
  if (me===-1) s.full++;
  s.side=-me; return u;
}
function unmake(s, m, u){
  const b=s.b, me=-s.side;
  s.side=me; s.cast=u.cast; s.ep=u.ep; s.half=u.half; s.full=u.full;
  b[m.f]=u.pc; b[m.t]=0;
  if (m.fl==='e') b[u.capSq]=u.cap; else b[m.t]=u.cap;
  if (m.fl==='c'){ const hr=m.t>>3; if ((m.t&7)===6){ b[hr*8+7]=b[hr*8+5]; b[hr*8+5]=0; } else { b[hr*8]=b[hr*8+3]; b[hr*8+3]=0; } }
}
function legal(s){
  const out=[], me=s.side;
  for (const m of pseudo(s)){ const u=make(s,m); const ok=!attacked(s.b, kingSq(s.b, me), -me); unmake(s,m,u); if (ok) out.push(m); }
  return out;
}
function legalFrom(s, sq){ return legal(s).filter(m=>m.f===sq); }

function insufficient(b){
  const mm=[]; for (let i=0;i<64;i++){ const t=Math.abs(b[i]); if (!t||t===K) continue; if (t===P||t===R||t===Q) return false; mm.push([t,i]); }
  if (mm.length<=1) return true;
  if (mm.every(x=>x[0]===B)){ const c=mm.map(x=>((x[1]>>3)+(x[1]&7))&1); return c.every(v=>v===c[0]); }
  return false;
}
/* trạng thái ván: {over, result:'mate'|'stalemate'|'insufficient'|'fifty'|'repeat', winner:1|-1|0, check} */
function status(s){
  const lm=legal(s), chk=inCheck(s);
  if (!lm.length) return chk ? {over:true, result:'mate', winner:-s.side, check:true} : {over:true, result:'stalemate', winner:0, check:false};
  if (insufficient(s.b)) return {over:true, result:'insufficient', winner:0, check:chk};
  if (s.half>=100) return {over:true, result:'fifty', winner:0, check:chk};
  const k=key(s); let n=0; for (const x of s.keys) if (x===k) n++;
  if (n>=3) return {over:true, result:'repeat', winner:0, check:chk};
  return {over:false, result:'', winner:0, check:chk};
}
function play(s, m){ const u=make(s,m); s.keys.push(key(s)); return u; }

/* ---------- đánh giá + tìm nước ---------- */
const PST_P=[0,0,0,0,0,0,0,0, 5,10,10,-20,-20,10,10,5, 5,-5,-10,0,0,-10,-5,5, 0,0,0,20,20,0,0,0, 5,5,10,25,25,10,5,5, 10,10,20,30,30,20,10,10, 50,50,50,50,50,50,50,50, 0,0,0,0,0,0,0,0];
const PST_N=[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,5,5,0,-20,-40, -30,5,10,15,15,10,5,-30, -30,0,15,20,20,15,0,-30, -30,5,15,20,20,15,5,-30, -30,0,10,15,15,10,0,-30, -40,-20,0,0,0,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50];
const PST_B=[-20,-10,-10,-10,-10,-10,-10,-20, -10,5,0,0,0,0,5,-10, -10,10,10,10,10,10,10,-10, -10,0,10,10,10,10,0,-10, -10,5,5,10,10,5,5,-10, -10,0,5,10,10,5,0,-10, -10,0,0,0,0,0,0,-10, -20,-10,-10,-10,-10,-10,-10,-20];
const PST_K=[20,30,10,0,0,10,30,20, 20,20,0,0,0,0,20,20, -10,-20,-20,-20,-20,-20,-20,-10, -20,-30,-30,-40,-40,-30,-30,-20, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30];
function evaluate(s){ // điểm theo góc nhìn của bên đang đi
  let sc=0; const b=s.b;
  for (let i=0;i<64;i++){ const x=b[i]; if (!x) continue; const t=Math.abs(x), w=x>0, idx=w?i:(7-(i>>3))*8+(i&7);
    let v=VAL[t]; if (t===P) v+=PST_P[idx]; else if (t===N) v+=PST_N[idx]; else if (t===B) v+=PST_B[idx]; else if (t===K) v+=PST_K[idx]; else if (t===Q||t===R) v+=0;
    sc+= w? v : -v; }
  return s.side===1 ? sc : -sc;
}
function order(s, ms){
  return ms.map(m=>{ let k=0; const cap=s.b[m.t]|| (m.fl==='e'?P:0); if (cap) k=10*VAL[Math.abs(cap)]-VAL[Math.abs(s.b[m.f])]/10+1000; if (m.p) k+=VAL[m.p]+900; return [k,m]; })
    .sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
}
let nodes=0, deadline=0, timedOut=false;
function qsearch(s, alpha, beta, d){
  if ((++nodes&1023)===0 && performance.now()>deadline){ timedOut=true; throw 0; }
  const stand=evaluate(s); if (d<=0) return stand; if (stand>=beta) return stand; if (stand>alpha) alpha=stand;
  const me=s.side;
  for (const m of order(s, pseudo(s,true))){ const u=make(s,m); if (attacked(s.b,kingSq(s.b,me),-me)){ unmake(s,m,u); continue; }
    const v=-qsearch(s,-beta,-alpha,d-1); unmake(s,m,u); if (v>=beta) return v; if (v>alpha) alpha=v; }
  return alpha;
}
function search(s, depth, alpha, beta, ply){
  if ((++nodes&1023)===0 && performance.now()>deadline){ timedOut=true; throw 0; }
  if (depth<=0) return qsearch(s,alpha,beta,3);
  const me=s.side, ms=order(s, pseudo(s)); let any=false;
  for (const m of ms){ const u=make(s,m); if (attacked(s.b,kingSq(s.b,me),-me)){ unmake(s,m,u); continue; } any=true;
    const v=-search(s,depth-1,-beta,-alpha,ply+1); unmake(s,m,u); if (v>=beta) return v; if (v>alpha) alpha=v; }
  if (!any) return inCheck(s,me) ? -30000+ply : 0;
  return alpha;
}
function scoreMoves(s, depth, ms){
  const res=[]; const me=s.side;
  for (const m of ms){ const u=make(s,m); let v; v=-search(s,depth-1,-31000,31000,1); unmake(s,m,u); res.push({m,v}); }
  return res;
}
/* chọn nước: level 'e' dễ, 'm' vừa, 'h' khó */
function pick(s0, level, ms0){
  const s=clone(s0); const ms=ms0||legal(s); if (!ms.length) return null; if (ms.length===1) return ms[0];
  const rnd=n=>Math.floor(Math.random()*n);
  if (level==='e'){
    if (Math.random()<0.55) return ms[rnd(ms.length)];
    deadline=performance.now()+400; timedOut=false; nodes=0;
    try { const sc=scoreMoves(s,1,ms).sort((a,b)=>b.v-a.v); const top=sc.filter(x=>x.v>=sc[0].v-60); return top[rnd(top.length)].m; } catch(e){ return ms[rnd(ms.length)]; }
  }
  const maxD = level==='m' ? 2 : 4, ms2=order(s,ms); let best=null, last=null;
  deadline=performance.now()+(level==='m'?700:1500); nodes=0; timedOut=false;
  for (let d=1; d<=maxD; d++){
    try {
      const sc=scoreMoves(s,d,ms2).sort((a,b)=>b.v-a.v); last=sc;
      if (sc[0].v>20000) break;
    } catch(e){ break; }
  }
  if (!last) return ms[rnd(ms.length)];
  const margin = level==='m' ? 25 : 8; const top=last.filter(x=>x.v>=last[0].v-margin); best=top[rnd(top.length)].m;
  return best;
}

const NAME={1:['Pawn','Tốt'],2:['Knight','Mã'],3:['Bishop','Tượng'],4:['Rook','Xe'],5:['Queen','Hậu'],6:['King','Vua']};
const sqName=sq=>'abcdefgh'[sq&7]+((sq>>3)+1);
function perft(s,d){ if (d===0) return 1; let n=0; for (const m of legal(s)){ const u=make(s,m); n+=perft(s,d-1); unmake(s,m,u); } return n; }
function fromFEN(fen){
  const [pl,side,cast,ep]=fen.split(' '); const s={b:new Int8Array(64), side:side==='w'?1:-1, cast:0, ep:-1, half:0, full:1, keys:[]};
  const map={p:1,n:2,b:3,r:4,q:5,k:6}; let r=7,f=0;
  for (const ch of pl){ if (ch==='/'){ r--; f=0; } else if (/\d/.test(ch)) f+=+ch; else { s.b[r*8+f]=(ch===ch.toUpperCase()?1:-1)*map[ch.toLowerCase()]; f++; } }
  if (cast.includes('K')) s.cast|=1; if (cast.includes('Q')) s.cast|=2; if (cast.includes('k')) s.cast|=4; if (cast.includes('q')) s.cast|=8;
  if (ep && ep!=='-') s.ep=(ep.charCodeAt(1)-49)*8+(ep.charCodeAt(0)-97);
  return s;
}
root.ChessEngine={P,N,B,R,Q,K,start,clone,legal,legalFrom,make,unmake,play,status,inCheck,pick,evaluate,NAME,sqName,perft,fromFEN,key,kingSq,attacked,insufficient};
if (typeof module!=='undefined') module.exports=root.ChessEngine;
})(typeof window!=='undefined' ? window : (typeof globalThis!=='undefined' ? globalThis : this));
