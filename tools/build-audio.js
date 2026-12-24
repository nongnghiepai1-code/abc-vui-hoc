// Builds / updates recorded voice clips in audio/ from content/*.json and tools/vi.json. Needs macOS (say, afconvert).
// Incremental: only new or changed texts are recorded; clips no longer used are removed.
// Usage: node tools/build-audio.js
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ROOT=path.join(__dirname,'..'), OUT=path.join(ROOT,'audio'); fs.mkdirSync(OUT,{recursive:true});
const need=new Map(); // key -> {text, voice, rate}
const en=(t,slow)=>need.set(t+(slow?'~':''),{text:t,voice:'Samantha',rate:slow?105:155});
for(const f of ['g1','g5','g7']){
  const c=JSON.parse(fs.readFileSync(path.join(ROOT,'content',f+'.json'),'utf8'));
  c.units.forEach(u=>u.w.forEach(w=>{en(w.en);en(w.en,1);en(w.s);en(w.s,1);}));
  (c.alpha||[]).forEach(([L,w])=>{en(L+'. '+w);en(w);en(w,1);});
  (c.minimal||[]).forEach(([a,b])=>{en(a);en(a,1);en(b);en(b,1);});
  (c.chall||[]).forEach(q=>{ const full=q.t==='r'?q.ctx:q.q.replace('___',q.o[0]); en(full); en(full,1); });
}
for(const ev of require('../events-data.js')){ en(ev.greet); en(ev.greet,1); ev.words.forEach(w=>{en(w[0]);en(w[0],1);}); }
{ const T=require('../talk-data.js'); const fr=(who,t)=>need.set((who==='jack'?'jack:':'')+t,{text:t,voice:T.friends[who].voice,rate:155});
  for(const who of Object.keys(T.friends)){ fr(who,T.intro[who]); fr(who,T.bye[who]); T.wrong.forEach(t=>fr(who,t)); fr(who,T.byeQ[0]); T.byeQ[1].forEach(([a,r])=>{ if(r) fr(who,r); }); }
  T.byeQ[1].forEach(([a])=>en(a));
  const nameKey=(t)=>t.includes('{n}')?Object.entries(T.names).map(([d,a])=>[t.replace(/\{n\}/g,d),t.replace(/\{n\}/g,a)]):[[t,t]];
  for(const tp of T.topics) for(const [k,q,opts] of tp.turns){ fr(tp.who,q); for(const [a,r] of opts){ nameKey(a).forEach(([key,spoken])=>need.set(key,{text:spoken,voice:'Samantha',rate:155})); if(r) fr(tp.who,r); } }
}
const VI=JSON.parse(fs.readFileSync(path.join(__dirname,'vi.json'),'utf8'));
for(const [k,t] of Object.entries(VI)) need.set('v:'+k,{text:t,voice:'Linh',rate:165});
const mp=path.join(OUT,'manifest.json'), tp=path.join(OUT,'_texts.json');
let man={},txt={}; try{man=JSON.parse(fs.readFileSync(mp,'utf8'));txt=JSON.parse(fs.readFileSync(tp,'utf8'));}catch(e){}
let n=Object.values(man).reduce((m,f)=>Math.max(m,parseInt(f.replace(/\D/g,''))||0),0);
for(const k of Object.keys(man)) if(!need.has(k)){ try{fs.unlinkSync(path.join(OUT,man[k]));}catch(e){} delete man[k]; delete txt[k]; }
const todo=[...need].filter(([k,v])=>!man[k]||txt[k]!==v.text+'|'+v.voice+'|'+v.rate);
console.log('total',need.size,'to record',todo.length);
function run(cmd,args){ return new Promise((res,rej)=>cp.execFile(cmd,args,e=>e?rej(e):res())); }
(async()=>{
  let i=0; const work=async()=>{ while(i<todo.length){ const [k,v]=todo[i++]; const id=(v.voice==='Linh'?'v':'e')+(++n); const aiff=path.join(OUT,id+'.aiff'), m4a=path.join(OUT,id+'.m4a');
    await run('say',['-v',v.voice,'-r',String(v.rate),'-o',aiff,'--',v.text]);
    await run('afconvert',[aiff,m4a,'-f','m4af','-d','aac','-c','1','-b','48000']); fs.unlinkSync(aiff);
    if(man[k]) try{fs.unlinkSync(path.join(OUT,man[k]));}catch(e){}
    man[k]=id+'.m4a'; txt[k]=v.text+'|'+v.voice+'|'+v.rate; } };
  await Promise.all([work(),work(),work(),work()]);
  fs.writeFileSync(mp,JSON.stringify(man)); fs.writeFileSync(tp,JSON.stringify(txt));
  console.log('done',Object.keys(man).length,'clips');
})();
