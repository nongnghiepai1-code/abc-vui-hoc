/* ===== Live English chat with a foreign friend (questions and answers, all English). Everything runs on this device. ===== */
let TALKTOK = 0;
const tKey = (who, t) => (who==='jack' ? 'jack:' : '')+t;
const tName = t => t.replace(/\{n\}/g, P().name);
const tFriendAcc = who => ({id:who, avatar:TALK.friends[who].avatar, stars:999});
function talkMenu(){
  TALKTOK++; const p = P(); p.talk = p.talk || {done:{}};
  const list = TALK.topics.filter(t=>t.band===cur);
  mount(h('div',{class:'screen'}, topbarEl('🌍 Nói chuyện với bạn nước ngoài', home),
    h('p',{class:'mute'}, 'Chọn một bạn để trò chuyện hoàn toàn bằng tiếng Anh. Bạn nước ngoài hỏi, mình trả lời. Mình cũng được hỏi lại nữa!'),
    h('div',{class:'ttopics'}, list.map(t=>{ const f = TALK.friends[t.who], n = p.talk.done[t.id]||0;
      return h('button',{class:'ttile',onclick:()=>talkScreen(t)}, htmlEl(avatarHTML(tFriendAcc(t.who),'happy',74)), h('div',{class:'ttx'}, h('b',{}, t.emoji+' '+t.title), h('span',{}, 'Nói chuyện với '+f.name+' '+f.flag), n ? h('small',{}, '✅ Đã nói '+n+' lần') : null)); })),
    h('p',{class:'mute',style:'font-size:13px'}, 'Mẹo: bạn có thể bấm nút thu âm để nghe lại giọng của mình. Giọng thu chỉ nằm trong máy, không gửi đi đâu.')));
}
function talkScreen(topic){
  const tk = ++TALKTOK, alive = () => tk === TALKTOK && document.body.contains(bubble);
  const who = topic.who, F = TALK.friends[who], p = P();
  const fav = h('div',{class:'tfriend'}), bubble = h('div',{class:'tbubble'},'…'), thread = h('div',{class:'tthread'}), optsEl = h('div',{class:'topts'}), hint = h('p',{class:'mute',style:'font-size:13px;text-align:center'});
  const setF = ex => { fav.innerHTML = avatarHTML(tFriendAcc(who), ex, 128); };
  const fsay = async text => { if (!alive()) return; bubble.textContent = text; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); fav.classList.add('talking'); setF('happy'); await playSeq([{k:tKey(who,text), t:text}]); if (!alive()) return; fav.classList.remove('talking'); setF('idle'); };
  const kidSay = text => { const b = h('div',{class:'tkid'}, text); thread.append(b); b.scrollIntoView({block:'nearest',behavior:'smooth'}); };
  setF('idle');
  mount(h('div',{class:'screen talk'}, h('div',{class:'topbar'}, h('button',{class:'icon-btn','aria-label':'Quay lại',onclick:()=>{ TALKTOK++; try{A.pause();}catch(e){} talkMenu(); }},'←'), h('h2',{}, topic.emoji+' '+topic.title), h('span',{style:'width:48px'})),
    h('div',{class:'tstage'}, fav, h('div',{class:'tbwrap'}, h('div',{class:'tname'}, F.name+' '+F.flag), bubble, h('button',{class:'mini','aria-label':'Nghe lại',onclick:()=>{ const t = bubble.textContent; playSeq([{k:tKey(who,t), t}]); }},'🔊'))),
    thread, optsEl, hint));
  const turns = topic.turns.concat([['q', TALK.byeQ[0], TALK.byeQ[1]]]);
  let firstTry = 0, qTurns = 0;
  const run = async () => {
    await fsay(TALK.intro[who]); if (!alive()) return;
    for (let i = 0; i < turns.length; i++){
      const [kind, q, opts] = turns[i]; if (!alive()) return;
      await fsay(q); if (!alive()) return;
      if (kind === 'q') qTurns++;
      hint.textContent = i===0 ? '👆 Chạm 🔊 để nghe câu trả lời, chạm vào câu để chọn, rồi nói to lên nhé!' : '';
      let tries = 0;
      const pick = await new Promise(res=>{
        const rows = shuffle(opts).map(o=>{
          const a = tName(o[0]), isOk = !!o[1];
          const row = h('div',{class:'topt'}, h('button',{class:'tmain',onclick:()=>{
            if (row.classList.contains('lockd')) return;
            if (!isOk){ tries++; sfx('soft'); row.classList.add('lockd','bad'); const w = TALK.wrong[Math.floor(Math.random()*TALK.wrong.length)]; fsay(w).then(()=>{ if (alive()) fav.classList.remove('talking'); }); return; }
            res({a, r:o[1], tries});
          }}, a), h('button',{class:'tspk','aria-label':'Nghe mẫu',onclick:e=>{ e.stopPropagation(); playSeq([{k:a, t:a}]); }},'🔊'));
          return row;
        });
        optsEl.replaceChildren(h('div',{class:'tlabel'}, kind==='a' ? '❓ Bạn hỏi bạn ấy nhé:' : '💬 Bạn trả lời:'), ...rows);
      });
      if (!alive()) return;
      if (kind === 'q' && pick.tries === 0) firstTry++;
      sfx('ok');
      await sayItPanel(pick.a); if (!alive()) return;
      kidSay(pick.a); optsEl.replaceChildren();
      await fsay(pick.r); if (!alive()) return;
      await new Promise(r=>setTimeout(r,250));
    }
    finish();
  };
  /* the child says the sentence out loud (optionally records and plays back, on this device only) */
  const sayItPanel = text => new Promise(res=>{
    let recBtn = null, stream = null, mr = null, chunks = [], last = null;
    const done = h('button',{class:'btn block',onclick:()=>{ try{ mr && mr.state==='recording' && mr.stop(); }catch(e){} res(); }}, '✔ Mình đã nói xong!');
    const listen = h('button',{class:'btn soft',onclick:()=>playSeq([{k:text, t:text}])}, '🔊 Nghe mẫu');
    const canRec = !!(navigator.mediaDevices && window.MediaRecorder);
    recBtn = canRec ? h('button',{class:'btn soft',onclick:async()=>{
      if (mr && mr.state==='recording'){ mr.stop(); return; }
      try { stream = await navigator.mediaDevices.getUserMedia({audio:true}); } catch(e){ recBtn.textContent = '🎤 Chưa bật được micro'; return; }
      chunks = []; mr = new MediaRecorder(stream); mr.ondataavailable = e=>chunks.push(e.data);
      mr.onstop = () => { stream.getTracks().forEach(t=>t.stop()); const url = URL.createObjectURL(new Blob(chunks,{type:mr.mimeType})); recBtn.textContent = '🎤 Thu lại'; try{A.pause();}catch(e){} if (last) URL.revokeObjectURL(last); last = url; const au = new Audio(url); au.play().catch(()=>{}); };
      mr.start(); recBtn.textContent = '⏹ Dừng'; setTimeout(()=>{ if (mr && mr.state==='recording') mr.stop(); }, 8000);
    }}, '🎤 Thu âm giọng mình') : null;
    optsEl.replaceChildren(h('div',{class:'sayit'}, h('div',{class:'tlabel'},'🗣️ Nói to câu này nhé:'), h('div',{class:'bigsay'}, text), h('div',{class:'row wrap',style:'justify-content:center'}, listen, recBtn), done));
    setTimeout(()=>playSeq([{k:text, t:text}]), 200);
  });
  const finish = () => {
    const ratio = qTurns ? firstTry/qTurns : 1, st = ratio >= .8 ? 3 : ratio >= .5 ? 2 : 1;
    p.talk = p.talk || {done:{}}; p.talk.done[topic.id] = (p.talk.done[topic.id]||0) + 1; if (!p.stickers.includes('💬')) p.stickers.push('💬');
    const got = addStars(st, false); save(); combo = 0; missRun = 0; snd('fanfare'); setTimeout(()=>snd('applause',2),500); setTimeout(()=>snd('coin',st),1500); setTimeout(burst,200);
    mount(h('div',{class:'screen result'}, h('div',{class:'row',style:'justify-content:center;gap:0'}, htmlEl(avatarHTML(p,'cheer',120,true)), htmlEl(avatarHTML(tFriendAcc(who),'cheer',120))),
      h('div',{class:'stars pop'}, [1,2,3].map(i=>h('span',{class:i<=st?'':'off'},'⭐'))), h('h2',{}, TALK.bye[who]),
      h('p',{class:'mute'}, 'Bạn trả lời đúng ngay lần đầu '+firstTry+'/'+qTurns+' câu. '+(got ? '+'+got+' ⭐' : 'Hôm nay đã đủ sao chơi tự do, nhưng bạn vẫn giỏi lắm!')),
      h('button',{class:'btn block',onclick:()=>talkScreen(topic)}, 'Nói chuyện lại'), h('button',{class:'btn soft block',onclick:talkMenu}, 'Chọn bạn khác'), h('button',{class:'btn soft block',onclick:home},'Về trang chủ')));
    react('cheer'); setTimeout(()=>playSeq([{k:tKey(who,TALK.bye[who]), t:TALK.bye[who]}]), 700);
  };
  run();
}
