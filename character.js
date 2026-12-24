/* Cartoon character: customizable SVG, 9 expressions, synthesized voice per character.
   Globals used from index.html at call time: AC (AudioContext), S (state), curAcc() */
'use strict';
const CH_SKIN = ['#FFE0BD','#F5C79B','#E0A36F','#B97A4B','#8A5632'];
const CH_HAIRC = ['#2B1B12','#6B3E1E','#B9772B','#F2C14E','#E4572E','#7E57C2','#1FBFAE','#F06292','#3B8BFF'];
const CH_CLOTH = ['#FF6B6B','#FFB020','#34C38F','#3B8BFF','#8E6CFF','#FF7AB6','#2D2A4A','#F4F1E8'];
const CH_BG = ['#FFE9A8','#CFE8FF','#D8F5DD','#FAD4E8','#E5DBFF','#FFD9C2','#D3F3F5'];
/* [label, stars needed to unlock] */
const CH_OPT = {
  hair:  [['Tóc ngắn',0],['Tóc tém',0],['Búi tóc',0],['Hai bím',0],['Tóc xù',0],['Tóc dài',0],['Cắt cua',0],['Mào gà',20]],
  face:  [['Tròn',0],['Trái xoan',0],['Má phính',0]],
  eyes:  [['Tròn',0],['Long lanh',0],['Mi dài',0],['Mắt sao',10]],
  top:   [['Áo thun',0],['Áo hoodie',0],['Váy',0],['Áo sọc',0],['Siêu nhân',50],['Váy công chúa',0],['Váy chấm bi',0],['Váy ba-lê',0],['Váy tiên',5],['Áo dài',0],['Váy dạ hội',15],['Váy cánh hoa',0,20],['Váy xanh bồng',0,35],['Váy tím sao',0,50]],
  shoes: [['Giày thể thao',0],['Dép',0],['Bốt',0],['Giày phát sáng',25]],
  acc:   [['Không',0],['Kính cận',0],['Kính râm',0],['Nơ',0],['Mũ lưỡi trai',0],['Tai nghe',5],['Kẹp sao',10],['Vương miện',30],['Mũ Noel',0,-1],['Sừng tuần lộc',0,-1]],
  veh:   [['Đi bộ',0],['Ván trượt',0],['Xe scooter',0],['Xe đạp',15],['Ván bay',40],['Tên lửa',80],['Đám mây',120]],
  voice: [['Giọng trầm',0],['Giọng vừa',0],['Giọng cao',0],['Giọng siêu cao',0]]
};
const CH_VOICE = [0.78, 1, 1.28, 1.6];
const CH_EXPR = [['idle','🙂','Bình thường'],['happy','😀','Vui'],['cheer','🥳','Hò reo'],['surprised','😮','Ngạc nhiên'],['worried','😟','Lo lắng'],['sad','😢','Buồn'],['thinking','🤔','Suy nghĩ'],['sleepy','😴','Buồn ngủ'],['wink','😉','Nháy mắt']];

function defaultAvatar(seed){
  const r = (n,k) => ((seed*(k+3)+k*7)%n+n)%n;
  return {skin:r(5,1),hair:r(7,2),hairC:r(9,3),face:r(3,4),eyes:r(3,5),top:r(4,6),topC:r(8,7),shoes:r(3,8),shoeC:r(8,9),acc:r(4,10),veh:1+r(2,11),bg:r(7,12),voice:1,freckles:seed%2===0};
}
function isUnlocked(group, idx, stars){ return stars >= (CH_OPT[group][idx] ? CH_OPT[group][idx][1] : 0); }
/* items with a price (3rd value) must be bought with stars; stars spent do not lower the ranking */
function chPrice(group, idx){ const o = CH_OPT[group] && CH_OPT[group][idx]; return (o && o[2]) || 0; }
function chOwned(a, group, idx){ return !chPrice(group, idx) || (a.own||[]).includes(group+':'+idx); }
function chBalance(a){ return Math.max(0, (a.stars||0) - (a.spent||0) + (a.gifted||0)); }

/* ---------- drawing ---------- */
const CH_POSE = {
  idle:{L:[7,-10],R:[7,-10]}, happy:{L:[16,-35],R:[16,-35]}, cheer:{L:[154,10],R:[154,10]},
  surprised:{L:[38,112],R:[38,112]}, worried:{L:[16,-140],R:[16,-140]}, sad:{L:[3,-4],R:[3,-4]},
  thinking:{L:[7,-10],R:[-50,-130]}, sleepy:{L:[4,-6],R:[4,-6]}, wink:{L:[7,-10],R:[128,40],wave:'R'}
};
function chArm(side, pose, skin, top, longSleeve, wave){
  const L = side==='L', sx = L ? 71 : 129, k = L ? 1 : -1;
  const sh = pose[0]*k, el = pose[1]*k;
  const prin = longSleeve==='p', sleeveLen = longSleeve===true ? 40 : 18;
  return `<g transform="translate(${sx} 143)"><g class="arm" style="--a:${sh}deg;transform:rotate(${sh}deg)">
    <rect x="-5.5" y="-2" width="11" height="28" rx="5.5" fill="${skin}"/>
    <rect x="-6.8" y="-4" width="13.6" height="${sleeveLen}" rx="6.5" fill="${top}"/><rect x="-6.8" y="-4" width="13.6" height="${sleeveLen}" rx="6.5" fill="url(#shdA)"/>${prin?`<ellipse cx="0" cy="3" rx="11" ry="9.5" fill="${top}"/><ellipse cx="0" cy="3" rx="11" ry="9.5" fill="url(#shdA)"/><path d="M-9 11 q2.2 4 4.5 0 q2.2 4 4.5 0 q2.2 4 4.5 0 q2.2 4 4.5 0" fill="#fff" stroke="#0000001c"/>`:''}
    <g transform="translate(0 24)"><g class="elb" style="--a:${el}deg;transform:rotate(${el}deg)"><g class="${wave?'wv':''}">
      <rect x="-5" y="-2" width="10" height="${longSleeve===true?24:25}" rx="5" fill="${skin}"/>
      ${longSleeve===true||longSleeve==='g' ? `<rect x="-6.5" y="-3" width="13" height="18" rx="6" fill="${top}"/><rect x="-6.5" y="-3" width="13" height="18" rx="6" fill="url(#shdA)"/>` : ''}
      <circle cx="0" cy="25" r="6.6" fill="${skin}"/><ellipse cx="${-4.5*k}" cy="22" rx="2.3" ry="3.6" fill="${skin}" transform="rotate(${20*k} ${-4.5*k} 22)"/>
      <circle cx="0" cy="25" r="6.6" fill="url(#shdA)" opacity=".6"/>
    </g></g></g></g></g>`;
}
function chArms(pose, skin, top, longSleeve){
  const P = CH_POSE[pose] || CH_POSE.idle;
  return chArm('L', P.L, skin, top, longSleeve, P.wave==='L') + chArm('R', P.R, skin, top, longSleeve, P.wave==='R');
}
const CH_DEFS = `<defs>
  <linearGradient id="shdR" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
  <linearGradient id="shdA" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  <linearGradient id="shdV" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
  <radialGradient id="shdH" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>
</defs>`;
function chLegs(top, skin, pc){
  const leg = x => [2,5,6,7,8,10,11,12,13].includes(top)
    ? `<rect x="${x}" y="190" width="14" height="30" rx="6" fill="${skin}"/><rect x="${x}" y="190" width="14" height="30" rx="6" fill="url(#shdR)"/>`
    : `<path d="M${x} 188 h15 v26 q0 6 -6 6 h-3 q-6 0 -6 -6z" fill="${pc}"/><path d="M${x} 188 h15 v26 q0 6 -6 6 h-3 q-6 0 -6 -6z" fill="url(#shdR)"/><path d="M${x+2} 204 q5 3 11 0" stroke="#00000022" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return leg(80)+leg(105);
}

function chHairBack(i, c){
  if (i===3) return `<ellipse cx="54" cy="118" rx="10" ry="26" fill="${c}"/><ellipse cx="146" cy="118" rx="10" ry="26" fill="${c}"/><circle cx="54" cy="146" r="5" fill="#FF7AB6"/><circle cx="146" cy="146" r="5" fill="#FF7AB6"/>`;
  if (i===5) return `<path d="M52 84 Q50 150 62 164 L84 150 L116 150 L138 164 Q150 150 148 84Z" fill="${c}"/>`;
  return '';
}
function chHairFront(i, c){
  switch(i){
    case 0: return `<path d="M54 90 Q52 42 100 42 Q148 42 146 90 Q134 66 100 66 Q66 66 54 90Z" fill="${c}"/>`;
    case 1: return `<path d="M55 88 L60 52 L74 66 L82 42 L96 62 L108 40 L118 62 L132 46 L136 66 L146 54 L145 88 Q130 68 100 68 Q70 68 55 88Z" fill="${c}"/>`;
    case 2: return `<circle cx="100" cy="30" r="17" fill="${c}"/><path d="M54 90 Q52 44 100 44 Q148 44 146 90 Q132 68 100 68 Q68 68 54 90Z" fill="${c}"/>`;
    case 3: return `<path d="M54 92 Q52 42 100 42 Q148 42 146 92 Q132 66 100 66 Q68 66 54 92Z" fill="${c}"/>`;
    case 4: return `<circle cx="64" cy="62" r="19" fill="${c}"/><circle cx="86" cy="50" r="20" fill="${c}"/><circle cx="114" cy="50" r="20" fill="${c}"/><circle cx="136" cy="62" r="19" fill="${c}"/><circle cx="52" cy="84" r="13" fill="${c}"/><circle cx="148" cy="84" r="13" fill="${c}"/>`;
    case 5: return `<path d="M54 92 Q50 40 100 40 Q150 40 146 92 Q134 62 100 62 Q66 62 54 92Z" fill="${c}"/>`;
    case 6: return `<path d="M58 82 Q60 52 100 50 Q140 52 142 82 Q130 62 100 62 Q70 62 58 82Z" fill="${c}"/>`;
    case 7: return `<path d="M88 60 L92 14 L100 30 L108 14 L112 60Z" fill="${c}"/><path d="M60 80 Q62 60 100 58 Q138 60 140 80 Q128 66 100 66 Q72 66 60 80Z" fill="${c}"/>`;
  }
  return '';
}
function chEyes(style, mode){
  const dark = '#2B2B3A';
  const eye = x => {
    if (mode==='arc') return `<path d="M${x-9} 94 Q${x} 82 ${x+9} 94" fill="none" stroke="${dark}" stroke-width="4.5" stroke-linecap="round"/>`;
    if (mode==='closed') return `<path d="M${x-9} 92 Q${x} 97 ${x+9} 92" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>`;
    if (mode==='wide') return `<ellipse cx="${x}" cy="90" rx="10" ry="12" fill="#fff" stroke="${dark}" stroke-width="2.5"/><circle cx="${x}" cy="90" r="3.4" fill="${dark}"/>`;
    const sh = mode==='look' ? 'translate(4 -3)' : '';
    if (style===1) return `<g transform="${sh}"><ellipse cx="${x}" cy="90" rx="9" ry="10.5" fill="#fff" stroke="${dark}" stroke-width="2"/><circle cx="${x}" cy="91" r="5.6" fill="${dark}"/><circle cx="${x+2}" cy="88" r="2" fill="#fff"/></g>`;
    if (style===2) return `<g transform="${sh}"><circle cx="${x}" cy="91" r="5" fill="${dark}"/><path d="M${x-8} 86 L${x-12} 82 M${x-5} 84 L${x-7} 79 M${x+8} 86 L${x+12} 82" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    if (style===3) return `<g transform="${sh}"><path d="M${x} 80 L${x+3} 88 L${x+11} 90 L${x+3} 93 L${x} 101 L${x-3} 93 L${x-11} 90 L${x-3} 88Z" fill="#FFB020" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
    return `<g transform="${sh}"><circle cx="${x}" cy="91" r="5.2" fill="${dark}"/><circle cx="${x+1.8}" cy="89" r="1.6" fill="#fff"/></g>`;
  };
  const wink = mode==='wink';
  return `<g class="eyes">${eye(82)}${wink ? `<path d="M109 92 Q118 84 127 92" fill="none" stroke="${dark}" stroke-width="4.5" stroke-linecap="round"/>` : eye(118)}</g>`;
}
function chBrows(kind){
  const d = '#3A2A22';
  const L = (a,b,c,e) => `<path d="M${a} ${b} L${c} ${e}" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
  switch(kind){
    case 'sad': return L(72,80,90,72)+L(110,72,128,80);
    case 'worried': return L(72,82,90,70)+L(110,70,128,82);
    case 'up': return `<path d="M72 72 Q82 64 92 72" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/><path d="M108 72 Q118 64 128 72" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
    case 'think': return L(72,72,90,68)+L(110,76,128,76);
    case 'happy': return `<path d="M72 76 Q82 70 92 76" fill="none" stroke="${d}" stroke-width="3.6" stroke-linecap="round"/><path d="M108 76 Q118 70 128 76" fill="none" stroke="${d}" stroke-width="3.6" stroke-linecap="round"/>`;
    default: return L(73,77,91,76)+L(109,76,127,77);
  }
}
function chMouth(kind){
  const d = '#7A2E3A';
  switch(kind){
    case 'big': return `<path d="M80 106 Q100 136 120 106Z" fill="${d}"/><path d="M90 119 Q100 112 110 119 Q100 128 90 119Z" fill="#FF8FA3"/>`;
    case 'frown': return `<path d="M88 119 Q100 107 112 119" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
    case 'o': return `<ellipse cx="100" cy="116" rx="8" ry="10" fill="${d}"/>`;
    case 'wobble': return `<path d="M85 117 Q92 109 99 117 T113 117" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
    case 'flat': return `<path d="M90 115 L112 112" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
    case 'small': return `<ellipse cx="100" cy="115" rx="4.5" ry="5.5" fill="${d}"/>`;
    case 'tongue': return `<path d="M86 108 Q100 124 114 108" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/><path d="M96 115 Q102 128 108 115Z" fill="#FF8FA3"/>`;
    default: return `<path d="M87 109 Q100 122 113 109" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
  }
}
const CH_E = {
  idle:     {eyes:'open',   brow:'flat',   mouth:'smile',  arms:'down',     fx:''},
  happy:    {eyes:'arc',    brow:'happy',  mouth:'big',    arms:'down',     fx:'spark', blush:1},
  cheer:    {eyes:'arc',    brow:'up',     mouth:'big',    arms:'cheer',    fx:'confetti', blush:1},
  surprised:{eyes:'wide',   brow:'up',     mouth:'o',      arms:'surprised',fx:'bang'},
  worried:  {eyes:'open',   brow:'worried',mouth:'wobble', arms:'worried',  fx:'sweat'},
  sad:      {eyes:'open',   brow:'sad',    mouth:'frown',  arms:'sad',      fx:'tears'},
  thinking: {eyes:'look',   brow:'think',  mouth:'flat',   arms:'think',    fx:'qmark'},
  sleepy:   {eyes:'closed', brow:'flat',   mouth:'small',  arms:'sleepy',   fx:'zzz'},
  wink:     {eyes:'wink',   brow:'happy',  mouth:'tongue', arms:'down',     fx:'heart', blush:1}
};
function chFx(kind){
  switch(kind){
    case 'spark': return `<g class="fx"><path d="M34 52 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#FFC93C"/><path d="M168 70 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="#FFC93C"/></g>`;
    case 'confetti': return `<g class="fx"><circle cx="30" cy="60" r="4" fill="#FF6B6B"/><rect x="164" y="48" width="8" height="8" fill="#3B8BFF" transform="rotate(20 168 52)"/><circle cx="40" cy="30" r="3.5" fill="#34C38F"/><rect x="150" y="26" width="7" height="7" fill="#FFB020" transform="rotate(35 153 29)"/><path d="M96 24 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#FF7AB6"/></g>`;
    case 'bang': return `<g class="fx"><text x="146" y="62" font-size="38" font-weight="800" fill="#FF4D4D" font-family="Baloo 2,Nunito,sans-serif">!</text></g>`;
    case 'sweat': return `<g class="fx"><path d="M140 64 Q148 78 140 84 Q132 78 140 64Z" fill="#6EC6FF" stroke="#3B8BFF" stroke-width="1.5"/></g>`;
    case 'tears': return `<g class="fx tear"><path d="M76 104 Q82 116 76 122 Q70 116 76 104Z" fill="#6EC6FF"/><path d="M124 104 Q130 116 124 122 Q118 116 124 104Z" fill="#6EC6FF"/></g>`;
    case 'qmark': return `<g class="fx"><text x="148" y="62" font-size="36" font-weight="800" fill="#7E57C2" font-family="Baloo 2,Nunito,sans-serif">?</text></g>`;
    case 'zzz': return `<g class="fx"><text x="142" y="64" font-size="26" font-weight="800" fill="#6B6890" font-family="Baloo 2,Nunito,sans-serif">z</text><text x="156" y="46" font-size="20" font-weight="800" fill="#6B6890" font-family="Baloo 2,Nunito,sans-serif">z</text></g>`;
    case 'heart': return `<g class="fx"><path d="M150 60 q-8-12 -14 -2 q-4 8 14 20 q18-12 14-20 q-6-10 -14 2z" fill="#FF5C8A" transform="translate(-4 -8) scale(.8)"/></g>`;
  }
  return '';
}
function chAcc(i){
  const dk = '#2B2B3A';
  switch(i){
    case 1: return `<g fill="none" stroke="${dk}" stroke-width="3"><circle cx="82" cy="91" r="14"/><circle cx="118" cy="91" r="14"/><path d="M96 91 L104 91"/></g>`;
    case 2: return `<g><rect x="66" y="80" width="30" height="20" rx="8" fill="#1E1E2A"/><rect x="104" y="80" width="30" height="20" rx="8" fill="#1E1E2A"/><path d="M96 88 L104 88" stroke="#1E1E2A" stroke-width="3"/><path d="M72 84 l7 0" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/></g>`;
    case 3: return `<g><path d="M120 46 L146 34 L146 58Z" fill="#FF5C8A"/><path d="M120 46 L96 34 L96 58Z" fill="#FF5C8A" transform="translate(28 0)"/><circle cx="120" cy="46" r="6" fill="#FF3D77"/></g>`;
    case 4: return `<g><path d="M56 70 Q60 36 100 36 Q140 36 144 70Z" fill="#3B8BFF"/><path d="M130 66 L172 70 Q172 78 130 76Z" fill="#2563C9"/><circle cx="100" cy="36" r="4" fill="#2563C9"/></g>`;
    case 5: return `<g><path d="M52 92 Q54 34 100 34 Q146 34 148 92" fill="none" stroke="#2D2A4A" stroke-width="7" stroke-linecap="round"/><rect x="40" y="84" width="16" height="28" rx="7" fill="#FF6B6B"/><rect x="144" y="84" width="16" height="28" rx="7" fill="#FF6B6B"/></g>`;
    case 6: return `<path d="M138 50 l5 11 12 2 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -2z" fill="#FFC93C" stroke="#E8A400" stroke-width="2" transform="translate(-8 -8) scale(.9)"/>`;
    case 8: return `<g><path d="M60 56 Q64 14 112 18 Q122 20 130 30 Q112 28 108 56Z" fill="#E23B3B"/><path d="M60 56 Q64 14 112 18 Q122 20 130 30 Q112 28 108 56Z" fill="url(#shdR)"/><rect x="54" y="48" width="92" height="15" rx="7.5" fill="#fff"/><circle cx="132" cy="30" r="9" fill="#fff"/><circle cx="130" cy="28" r="3" fill="#f1f1f1"/></g>`;
    case 9: return `<g fill="none" stroke="#8B5A2B" stroke-width="5.5" stroke-linecap="round"><path d="M70 56 Q60 34 66 12 M64 34 Q52 30 48 20 M66 22 Q74 18 76 10 M130 56 Q140 34 134 12 M136 34 Q148 30 152 20 M134 22 Q126 18 124 10"/></g><circle cx="100" cy="112" r="0"/>`;
    case 7: return `<g><path d="M66 50 L72 22 L88 40 L100 16 L112 40 L128 22 L134 50Z" fill="#FFC93C" stroke="#E8A400" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="30" r="4" fill="#FF5C8A"/><circle cx="76" cy="38" r="3" fill="#3B8BFF"/><circle cx="124" cy="38" r="3" fill="#34C38F"/></g>`;
  }
  return '';
}
function chVehicleBack(v, topC){
  switch(v){
    case 3: return `<g fill="none" stroke="#2B2B3A" stroke-width="5"><circle cx="58" cy="224" r="22"/><circle cx="142" cy="224" r="22"/></g><path d="M58 224 L96 196 L142 224 M96 196 L112 168" stroke="#FF6B6B" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 5: return `<g><rect x="50" y="132" width="20" height="56" rx="10" fill="#FF6B6B"/><rect x="130" y="132" width="20" height="56" rx="10" fill="#FF6B6B"/><rect x="52" y="146" width="16" height="6" fill="#fff"/><rect x="132" y="146" width="16" height="6" fill="#fff"/><path d="M52 190 Q60 214 68 190Z" fill="#FFB020" class="flame"/><path d="M132 190 Q140 214 148 190Z" fill="#FFB020" class="flame"/></g>`;
    case 6: return '';
  }
  return '';
}
function chVehicleFront(v){
  switch(v){
    case 1: return `<g><rect x="54" y="230" width="92" height="9" rx="4.5" fill="#FF8A3D"/><circle cx="72" cy="243" r="5.5" fill="#2B2B3A"/><circle cx="128" cy="243" r="5.5" fill="#2B2B3A"/></g>`;
    case 2: return `<g><rect x="54" y="230" width="92" height="9" rx="4.5" fill="#34C38F"/><circle cx="66" cy="244" r="5.5" fill="#2B2B3A"/><circle cx="134" cy="244" r="5.5" fill="#2B2B3A"/><path d="M138 232 L148 140" stroke="#6B6890" stroke-width="5" stroke-linecap="round"/><path d="M138 140 L160 140" stroke="#2B2B3A" stroke-width="6" stroke-linecap="round"/></g>`;
    case 4: return `<g><ellipse cx="100" cy="242" rx="58" ry="12" fill="#4DD0E1" opacity=".35"/><rect x="48" y="230" width="104" height="10" rx="5" fill="#00B8D4"/><rect x="60" y="233" width="80" height="3" rx="1.5" fill="#B2EBF2"/></g>`;
    case 6: return `<g fill="#fff" stroke="#BFD7EA" stroke-width="2"><circle cx="64" cy="236" r="16"/><circle cx="90" cy="230" r="20"/><circle cx="118" cy="232" r="19"/><circle cx="142" cy="238" r="15"/><rect x="62" y="236" width="82" height="16" stroke="none"/></g>`;
  }
  return '';
}
const TORSO = 'M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L129 190 Q100 197 71 190Z';
function chCape(){ return `<path d="M72 132 L128 132 L146 214 Q100 226 54 214Z" fill="#E23B3B"/><path d="M72 132 L128 132 L146 214 Q100 226 54 214Z" fill="url(#shdV)"/>`; }
function chTop(i, c){
  const sh = `<path d="${TORSO}" fill="url(#shdR)"/>`;
  const folds = `<path d="M80 178 q6 4 12 0 M108 180 q6 3 12 -1 M96 150 q4 6 -2 14" stroke="#0000001c" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  switch(i){
    case 1: return `<path d="M74 132 Q100 116 126 132 L120 142 Q100 130 80 142Z" fill="${c}"/><path d="M74 132 Q100 116 126 132 L120 142 Q100 130 80 142Z" fill="#00000026"/><path d="${TORSO}" fill="${c}"/>${sh}<path d="M80 144 Q100 158 120 144" fill="none" stroke="#0000002a" stroke-width="3"/><rect x="84" y="170" width="32" height="16" rx="8" fill="#00000018"/><path d="M95 146 v12 M105 146 v12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>${folds}`;
    case 2: return `<path d="M72 136 Q72 129 84 129 L116 129 Q128 129 128 136 L125 160 L152 206 Q100 222 48 206 L75 160Z" fill="${c}"/><path d="M72 136 Q72 129 84 129 L116 129 Q128 129 128 136 L125 160 L152 206 Q100 222 48 206 L75 160Z" fill="url(#shdR)"/><path d="M75 160 H125" stroke="#00000022" stroke-width="3"/><path d="M80 164 Q76 190 62 206 M100 166 V212 M120 164 Q124 190 138 206" stroke="#00000018" stroke-width="2" fill="none"/><circle cx="100" cy="146" r="4.5" fill="#fff" opacity=".85"/><path d="M48 206 Q100 222 152 206" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`;
    case 3: { const id='st'+Math.random().toString(36).slice(2,7); return `<clipPath id="${id}"><path d="${TORSO}"/></clipPath><path d="${TORSO}" fill="${c}"/><g clip-path="url(#${id})" stroke="#ffffffb0" stroke-width="6"><path d="M60 146 H140 M60 162 H140 M60 178 H140 M60 194 H140"/></g>${sh}${folds}<path d="M88 129 Q100 142 112 129" fill="#f4f1e8" stroke="#0000001f" stroke-width="2"/>`; }
    case 5: { const id='pr'+Math.random().toString(36).slice(2,7), g='pg'+id;
      return `<defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient><clipPath id="${id}"><path d="${TORSO}"/></clipPath></defs>
      <path d="M92 168 Q40 178 44 216 Q100 232 156 216 Q160 178 108 168Z" fill="${c}"/><path d="M92 168 Q40 178 44 216 Q100 232 156 216 Q160 178 108 168Z" fill="url(#${g})"/>
      <path d="M100 176 Q82 196 64 218 M100 176 Q92 198 86 224 M100 176 Q108 198 114 224 M100 176 Q118 196 136 218" stroke="#00000024" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M45 214 Q100 230 155 214" fill="none" stroke="#FFC93C" stroke-width="7" stroke-linecap="round"/><path d="M45 211 Q100 227 155 211" fill="none" stroke="#FFE27A" stroke-width="2" stroke-linecap="round"/>
      <path d="M100 178 Q66 186 48 206 Q58 214 68 210 Q78 218 90 212 Q100 220 110 212 Q122 218 132 210 Q142 214 152 206 Q134 186 100 178Z" fill="#fff" opacity=".28"/><path d="M48 206 Q58 214 68 210 Q78 218 90 212 Q100 220 110 212 Q122 218 132 210 Q142 214 152 206" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 5" opacity=".9"/><ellipse cx="72" cy="196" rx="6" ry="3" fill="#fff" opacity=".45" transform="rotate(-25 72 196)"/>
      <g fill="#fff" opacity=".9"><circle cx="66" cy="200" r="1.7"/><circle cx="84" cy="212" r="1.7"/><circle cx="104" cy="204" r="1.7"/><circle cx="124" cy="213" r="1.7"/><circle cx="140" cy="200" r="1.7"/><circle cx="95" cy="192" r="1.4"/><circle cx="116" cy="193" r="1.4"/></g>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L129 176 Q100 182 71 176Z" fill="#B58CD6"/><path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L129 176 Q100 182 71 176Z" fill="url(#shdR)"/>
      <path d="M84 129 L100 160 L116 129 Q100 138 84 129Z" fill="${skin0()}"/><path d="M84 129 L100 160 L116 129" fill="none" stroke="#FFC93C" stroke-width="3" stroke-linejoin="round"/>
      <g fill="#FFE27A"><circle cx="93" cy="150" r="1.4"/><circle cx="107" cy="150" r="1.4"/><circle cx="96" cy="160" r="1.4"/><circle cx="104" cy="160" r="1.4"/></g>
      <path d="M70 172 Q100 182 130 172 L130 180 Q100 190 70 180Z" fill="#FFC93C"/><path d="M100 186 q-7 -5 -4 -9 q3 -3 4 1 q1 -4 4 -1 q3 4 -4 9z" fill="#FF5C8A" stroke="#fff" stroke-width="1"/>`; }
    case 6: return `<path d="M76 166 Q50 190 48 216 Q100 228 152 216 Q150 190 124 166Z" fill="${c}"/><path d="M76 166 Q50 190 48 216 Q100 228 152 216 Q150 190 124 166Z" fill="url(#shdR)"/>
      <g fill="#fff"><circle cx="64" cy="200" r="3"/><circle cx="82" cy="190" r="3"/><circle cx="100" cy="204" r="3"/><circle cx="118" cy="190" r="3"/><circle cx="136" cy="200" r="3"/><circle cx="74" cy="214" r="3"/><circle cx="126" cy="214" r="3"/><circle cx="100" cy="180" r="2.6"/></g>
      <path d="M48 216 Q100 228 152 216" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L129 174 Q100 180 71 174Z" fill="${c}"/>${sh}<path d="M80 129 Q100 146 120 129 L114 128 Q100 138 86 128Z" fill="#fff"/><path d="M71 172 Q100 180 129 172 L129 179 Q100 187 71 179Z" fill="#fff"/><path d="M100 180 l-10 -7 v14z M100 180 l10 -7 v14z" fill="#FF5C8A"/><circle cx="100" cy="180" r="3" fill="#E23B7A"/>`;
    case 7: return `<defs><linearGradient id="tt${c.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient></defs>
      <ellipse cx="100" cy="206" rx="54" ry="13" fill="${c}"/><ellipse cx="100" cy="200" rx="50" ry="12" fill="${c}"/><ellipse cx="100" cy="206" rx="54" ry="13" fill="#fff" opacity=".25"/><ellipse cx="100" cy="196" rx="44" ry="10" fill="${c}"/><ellipse cx="100" cy="196" rx="44" ry="10" fill="#fff" opacity=".35"/><ellipse cx="100" cy="206" rx="54" ry="13" fill="url(#tt${c.slice(1)})"/>
      <path d="M52 205 Q100 220 148 205 M60 196 Q100 208 140 196" stroke="#ffffff90" stroke-width="1.6" fill="none"/>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L128 186 Q100 192 72 186Z" fill="${c}"/>${sh}<path d="M84 129 Q100 144 116 129" fill="${skin0()}"/><path d="M84 129 Q100 144 116 129" fill="none" stroke="#ffffffcc" stroke-width="3"/><path d="M96 152 l4 -6 4 6 -4 6z" fill="#fff" opacity=".85"/>`;
    case 8: return `<path d="M72 150 Q22 130 18 170 Q30 186 70 172Z M128 150 Q178 130 182 170 Q170 186 130 172Z" fill="#BDEBFF" opacity=".75" stroke="#fff" stroke-width="2"/><path d="M72 166 Q36 176 30 200 Q50 196 70 180Z M128 166 Q164 176 170 200 Q150 196 130 180Z" fill="#E3F6FF" opacity=".75"/>
      <path d="M100 170 Q70 176 52 214 Q76 204 100 178Z" fill="${c}"/><path d="M100 170 Q130 176 148 214 Q124 204 100 178Z" fill="${c}"/><path d="M100 172 Q82 190 74 224 Q100 210 100 180Z" fill="${c}"/><path d="M100 172 Q118 190 126 224 Q100 210 100 180Z" fill="${c}"/><path d="M100 176 Q92 200 100 226 Q108 200 100 176Z" fill="#fff" opacity=".35"/><path d="M100 170 Q70 176 52 214 Q76 204 100 178 M100 170 Q130 176 148 214 Q124 204 100 178" fill="url(#shdR)"/>
      <path d="M52 214 Q76 204 100 178 M148 214 Q124 204 100 178 M74 224 Q100 210 100 180 M126 224 Q100 210 100 180" fill="none" stroke="#ffffff88" stroke-width="2"/>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L129 176 Q100 182 71 176Z" fill="#FFF3C4"/>${sh}<path d="M84 129 Q100 142 116 129" fill="${skin0()}"/><path d="M71 168 Q100 178 129 168 L129 176 Q100 184 71 176Z" fill="${c}"/><path d="M100 150 l3 5 5 .6 -4 3.5 1 5 -5 -2.6 -5 2.6 1 -5 -4 -3.5 5 -.6z" fill="#FFC93C"/>`;
    case 9: return `<path d="M71 132 Q100 126 129 132 L130 178 L141 216 L100 220 L59 216 L70 178Z" fill="${c}"/><path d="M71 132 Q100 126 129 132 L130 178 L141 216 L100 220 L59 216 L70 178Z" fill="url(#shdR)"/>
      <path d="M100 150 L100 220" stroke="#00000022" stroke-width="2"/><path d="M86 128 Q100 138 114 128 L114 122 Q100 128 86 122Z" fill="${c}" stroke="#ffffffaa" stroke-width="2"/>
      <path d="M85 138 L116 146" stroke="#FFC93C" stroke-width="3" stroke-linecap="round"/><g fill="#FFD66B"><circle cx="82" cy="190" r="3"/><circle cx="118" cy="196" r="3"/><circle cx="96" cy="208" r="3"/><circle cx="108" cy="170" r="3"/><circle cx="84" cy="162" r="3"/></g><g fill="#fff"><circle cx="82" cy="190" r="1.2"/><circle cx="118" cy="196" r="1.2"/><circle cx="96" cy="208" r="1.2"/><circle cx="108" cy="170" r="1.2"/><circle cx="84" cy="162" r="1.2"/></g>
      <path d="M59 216 L100 220 L141 216" fill="none" stroke="#FFC93C" stroke-width="3.5" stroke-linecap="round"/>`;
    case 10: return `<path d="M78 166 Q72 200 52 228 Q100 242 148 228 Q128 200 122 166Z" fill="${c}"/><path d="M78 166 Q72 200 52 228 Q100 242 148 228 Q128 200 122 166Z" fill="url(#shdR)"/>
      <path d="M100 176 Q88 204 76 232 M100 176 Q112 204 124 232 M100 176 L100 236" stroke="#00000022" stroke-width="2.4" fill="none"/>
      <path d="M52 228 Q100 242 148 228" fill="none" stroke="#ffffffcc" stroke-width="3" stroke-linecap="round"/>
      <g fill="#fff" opacity=".9"><circle cx="82" cy="200" r="1.8"/><circle cx="116" cy="206" r="1.8"/><circle cx="94" cy="222" r="1.8"/><circle cx="108" cy="190" r="1.6"/><circle cx="130" cy="224" r="1.6"/><circle cx="70" cy="222" r="1.6"/></g>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L127 176 Q100 182 73 176Z" fill="${c}"/>${sh}<path d="M80 129 Q90 142 100 134 Q110 142 120 129 Z" fill="${skin0()}"/><path d="M80 129 Q90 142 100 134 Q110 142 120 129" fill="none" stroke="#ffffffcc" stroke-width="2.4"/>
      <path d="M72 170 Q100 180 128 170 L128 178 Q100 188 72 178Z" fill="#fff" opacity=".9"/><path d="M100 178 q-8 -8 -12 0 q4 8 12 0 q8 8 12 0 q-4 -8 -12 0z" fill="#FFC93C"/>`;
    case 11: { const body='M82 166 Q38 186 40 222 Q100 236 160 222 Q162 186 118 166Z';
      return `<path d="${body}" fill="#F6D88F"/><path d="${body}" fill="url(#shdR)"/><g fill="#E3B25B"><circle cx="58" cy="214" r="2"/><circle cx="76" cy="222" r="2"/><circle cx="96" cy="226" r="2"/><circle cx="116" cy="224" r="2"/><circle cx="136" cy="222" r="2"/><circle cx="148" cy="212" r="2"/><circle cx="100" cy="206" r="2"/><circle cx="84" cy="208" r="2"/><circle cx="118" cy="208" r="2"/></g>
      <path d="M98 170 Q50 174 44 214 Q82 222 100 182Z" fill="${c}"/><path d="M102 170 Q150 174 156 214 Q118 222 100 182Z" fill="${c}"/><path d="M98 176 Q62 196 68 232 Q96 220 100 186Z" fill="${c}"/><path d="M102 176 Q138 196 132 232 Q104 220 100 186Z" fill="${c}"/>
      <path d="M98 170 Q50 174 44 214 Q82 222 100 182Z M102 170 Q150 174 156 214 Q118 222 100 182Z M98 176 Q62 196 68 232 Q96 220 100 186Z M102 176 Q138 196 132 232 Q104 220 100 186Z" fill="#00000014" stroke="#ffffff66" stroke-width="2"/>
      <g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M60 196 h6 M63 193 v6"/><path d="M130 200 h6 M133 197 v6"/><path d="M84 214 h6 M87 211 v6"/><path d="M112 216 h6 M115 213 v6"/></g>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L129 174 Q100 180 71 174Z" fill="#5E9EA8"/>${sh}<path d="M82 129 Q100 146 118 129 L114 127 Q100 136 86 127Z" fill="#F6D88F"/><path d="M82 129 Q100 146 118 129" fill="none" stroke="#E3B25B" stroke-width="2"/>
      <g fill="#E3B25B"><circle cx="100" cy="142" r="2"/><circle cx="100" cy="150" r="2"/><circle cx="100" cy="158" r="2"/><circle cx="100" cy="166" r="2"/></g><path d="M71 170 Q100 180 129 170 L129 176 Q100 186 71 176Z" fill="#F6D88F"/>`; }
    case 12: { const sk='M78 164 Q36 192 38 224 Q58 234 70 226 Q84 236 100 228 Q116 236 130 226 Q142 234 162 224 Q164 192 122 164Z';
      return `<path d="${sk}" fill="${c}"/><path d="${sk}" fill="url(#shdR)"/><path d="M100 184 L100 228 M88 184 Q78 206 72 226 M112 184 Q122 206 128 226 M76 184 Q60 206 52 224 M124 184 Q140 206 148 224" stroke="#00000022" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <g fill="#fff" opacity=".95"><circle cx="64" cy="214" r="1.6"/><circle cx="84" cy="220" r="1.6"/><circle cx="108" cy="218" r="1.6"/><circle cx="130" cy="214" r="1.6"/><circle cx="148" cy="212" r="1.6"/><circle cx="96" cy="206" r="1.4"/><circle cx="118" cy="204" r="1.4"/></g>
      <path d="M70 172 Q100 198 130 172 Q156 182 146 208 Q100 218 54 208 Q44 182 70 172Z" fill="#C9A7F0"/><path d="M70 172 Q100 198 130 172 Q156 182 146 208 Q100 218 54 208 Q44 182 70 172Z" fill="url(#shdR)"/><path d="M62 190 Q100 214 138 190" fill="none" stroke="#ffffff77" stroke-width="3" stroke-linecap="round"/>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L129 172 Q100 178 71 172Z" fill="#E4E8EE"/>${sh}<path d="M84 129 Q100 146 116 129" fill="${skin0()}"/><path d="M84 129 Q100 146 116 129" fill="none" stroke="#ffffffcc" stroke-width="2.4"/><g fill="#fff"><circle cx="84" cy="152" r="1.4"/><circle cx="112" cy="156" r="1.4"/><circle cx="96" cy="164" r="1.4"/><circle cx="120" cy="146" r="1.4"/></g>
      <rect x="70" y="168" width="60" height="8" rx="4" fill="#FFC93C"/><circle cx="100" cy="172" r="5.2" fill="#E8A400"/><circle cx="100" cy="172" r="2.8" fill="#FFE27A"/>`; }
    case 13: { const sk='M80 166 Q34 196 32 230 Q100 246 168 230 Q166 196 120 166Z';
      return `<path d="${sk}" fill="${c}"/><path d="${sk}" fill="url(#shdR)"/><path d="M100 178 Q84 208 74 236 Q100 242 126 236 Q116 208 100 178Z" fill="#fff" opacity=".7"/><path d="M100 178 Q84 208 74 236 M100 178 Q116 208 126 236" stroke="#ffffffcc" stroke-width="2" fill="none"/>
      <path d="M100 180 Q70 184 46 210 Q78 200 100 194Z M100 180 Q130 184 154 210 Q122 200 100 194Z" fill="#E7E4FF" stroke="#00000012" stroke-width="1.4"/>
      <g stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M52 222 h7 M55.5 218.500 v7"/><path d="M142 224 h7 M145.500 220.500 v7"/><path d="M70 236 h6 M73 233 v6"/><path d="M126 238 h6 M129 235 v6"/><path d="M86 208 h6 M89 205 v6"/><path d="M114 214 h6 M117 211 v6"/></g>
      <path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L128 168 L100 184 L72 168Z" fill="${c}"/><path d="M69 140 Q69 130 82 128.5 L118 128.5 Q131 130 131 140 L128 168 L100 184 L72 168Z" fill="url(#shdR)"/><g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M84 154 h5 M86.500 151.500 v5"/><path d="M112 160 h5 M114.500 157.500 v5"/><path d="M98 170 h5 M100.500 167.500 v5"/></g>
      <path d="M84 129 Q100 146 116 129" fill="${skin0()}"/><path d="M66 142 Q68 124 90 128 L100 142 L110 128 Q132 124 134 142 Q120 134 100 148 Q80 134 66 142Z" fill="#EEF0FF" stroke="#00000014" stroke-width="1.4"/><circle cx="100" cy="146" r="4.4" fill="#C8CCE8" stroke="#fff" stroke-width="1.4"/>`; }
    case 4: return `<path d="${TORSO}" fill="#3B8BFF"/>${sh}<path d="M100 142 l11 9 -11 24 -11 -24z" fill="#FFC93C" stroke="#E8A400" stroke-width="2"/><text x="100" y="164" font-size="14" font-weight="900" text-anchor="middle" fill="#E23B3B" font-family="Baloo 2,Nunito,sans-serif">S</text><rect x="71" y="184" width="58" height="7" rx="3.5" fill="#FFC93C"/>${folds}`;
  }
  return `<path d="${TORSO}" fill="${c}"/>${sh}<path d="M86 129 Q100 141 114 129" fill="${skin0()}" /><path d="M86 129 Q100 141 114 129" fill="none" stroke="#0000002a" stroke-width="2.4"/>${folds}`;
}
let _skin0 = '#FFE0BD'; const skin0 = () => _skin0;
function chShoes(i, c){
  const l = 87, r = 113, y = 221;
  const hi = x => `<ellipse cx="${x-6}" cy="${y-3}" rx="5" ry="2.2" fill="#fff" opacity=".35"/>`;
  switch(i){
    case 1: return `<g><ellipse cx="${l}" cy="${y+3}" rx="14" ry="5.5" fill="${c}"/><ellipse cx="${r}" cy="${y+3}" rx="14" ry="5.5" fill="${c}"/><path d="M${l-4} ${y-4} L${l+4} ${y}M${r+4} ${y-4} L${r-4} ${y}" stroke="${c}" stroke-width="3"/></g>`;
    case 2: return `<g fill="${c}"><path d="M${l-10} ${y-14} h20 v14 q4 2 4 7 h-30 q0 -5 6 -7z"/><path d="M${r-10} ${y-14} h20 v14 q4 2 4 7 h-30 q0 -5 6 -7z"/><rect x="${l-16}" y="${y+4}" width="31" height="5" rx="2.5" fill="#2B2B3A"/><rect x="${r-15}" y="${y+4}" width="31" height="5" rx="2.5" fill="#2B2B3A"/></g>`;
    case 3: return `<g><ellipse cx="${l}" cy="${y+8}" rx="21" ry="6" fill="#B2F5FF" opacity=".55" class="glow"/><ellipse cx="${r}" cy="${y+8}" rx="21" ry="6" fill="#B2F5FF" opacity=".55" class="glow"/><path d="M${l-16} ${y+3} q0 -12 14 -11 q16 1 18 11z" fill="${c}"/><path d="M${r-16} ${y+3} q0 -12 14 -11 q16 1 18 11z" fill="${c}"/><rect x="${l-17}" y="${y+3}" width="35" height="5" rx="2.5" fill="#7CF5FF"/><rect x="${r-17}" y="${y+3}" width="35" height="5" rx="2.5" fill="#7CF5FF"/></g>`;
  }
  return `<g><path d="M${l-16} ${y+3} q0 -12 13 -11 q17 1 19 11z" fill="${c}"/><path d="M${r-16} ${y+3} q0 -12 13 -11 q17 1 19 11z" fill="${c}"/><path d="M${l-16} ${y+3} q0 -12 13 -11 q17 1 19 11z" fill="url(#shdR)"/><path d="M${r-16} ${y+3} q0 -12 13 -11 q17 1 19 11z" fill="url(#shdR)"/>${hi(l)}${hi(r)}<rect x="${l-17}" y="${y+3}" width="36" height="5" rx="2.5" fill="#fff"/><rect x="${r-17}" y="${y+3}" width="36" height="5" rx="2.5" fill="#fff"/><path d="M${l-2} ${y-8} l5 2 M${r-2} ${y-8} l5 2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`;
}

function charSVG(a, ex, size, o){
  o = o || {};
  const E = CH_E[ex] || CH_E.idle;
  let skin = CH_SKIN[a.skin % 5]; if (o.cut && o.skin) skin = o.skin; const hc = CH_HAIRC[a.hairC % 9], tc = CH_CLOTH[a.topC % 8], sc = CH_CLOTH[(a.shoeC==null?3:a.shoeC) % 8];
  const rx = [44,40,48][a.face % 3], ry = [44,48,43][a.face % 3];
  let s = `<svg viewBox="0 0 200 250" width="${size}" height="${Math.round(size*1.25)}" xmlns="http://www.w3.org/2000/svg" class="char ex-${ex}" role="img" aria-label="Nhân vật">`;
  if (!o.nobg) s += `<rect x="3" y="3" width="194" height="244" rx="36" fill="${CH_BG[a.bg % 7]}"/>`;
  _skin0 = skin;
  const pc = CH_CLOTH[(a.topC+4) % 8], long = a.top===1 || a.top===9;
  s += CH_DEFS + `<ellipse cx="100" cy="241" rx="46" ry="6" fill="#000" opacity=".14"/>`;
  s += chVehicleBack(a.veh);
  s += `<g class="figure"><g class="body">`;
  if (a.top===4) s += chCape();
  s += chLegs(a.top, skin, a.top===9 ? '#FFFFFF' : pc);
  s += chShoes(a.shoes, sc);
  s += chTop(a.top, tc);
  s += `<rect x="91" y="120" width="18" height="16" rx="7" fill="${skin}"/><rect x="91" y="120" width="18" height="16" rx="7" fill="url(#shdV)"/>`;
  s += `</g>`;
  if (o.photo && o.cut){
    const hh = 96, ww = Math.min(124, hh*o.ar), h2 = ww/o.ar;
    s += `<g class="head hd-${ex}"><image href="${o.photo}" x="${100-ww/2}" y="${131-o.chin*h2}" width="${ww}" height="${h2}" preserveAspectRatio="none"/>`;
    if (ex==='sad'||ex==='worried') s += `<path d="M64 ${145-o.chin*h2} Q100 ${127-o.chin*h2} 136 ${145-o.chin*h2}" fill="none" stroke="#00000018" stroke-width="8"/>`;
    if ([3,4,5,6,7,8,9].includes(a.acc)) s += chAcc(a.acc);
    s += `</g>`;
  } else if (o.photo){
    const id = 'fc'+Math.random().toString(36).slice(2,8);
    s += `<g class="head hd-${ex}"><clipPath id="${id}"><circle cx="100" cy="86" r="50"/></clipPath><circle cx="100" cy="86" r="53" fill="#fff"/><image href="${o.photo}" x="50" y="36" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;
    if (ex==='sad'||ex==='worried') s += `<path d="M56 60 Q100 40 144 60" fill="none" stroke="#00000022" stroke-width="10" clip-path="url(#${id})"/>`;
    if ([3,4,5,6,7,8,9].includes(a.acc)) s += chAcc(a.acc);
    s += `</g>`;
  } else {
  s += chHairBack(a.hair, hc);
  s += `<g class="head ${o.photo?'hd-'+ex:''}"><ellipse cx="48" cy="96" rx="7" ry="10" fill="${skin}"/><ellipse cx="152" cy="96" rx="7" ry="10" fill="${skin}"/><ellipse cx="100" cy="92" rx="${rx}" ry="${ry}" fill="${skin}"/><ellipse cx="100" cy="92" rx="${rx}" ry="${ry}" fill="url(#shdH)"/>`;
  if (E.blush) s += `<circle cx="68" cy="106" r="8" fill="#FF8FA3" opacity=".5"/><circle cx="132" cy="106" r="8" fill="#FF8FA3" opacity=".5"/>`;
  if (a.freckles) s += `<g fill="#B97A4B" opacity=".55"><circle cx="72" cy="102" r="1.8"/><circle cx="78" cy="106" r="1.8"/><circle cx="66" cy="107" r="1.8"/><circle cx="128" cy="102" r="1.8"/><circle cx="122" cy="106" r="1.8"/><circle cx="134" cy="107" r="1.8"/></g>`;
  s += chEyes(a.eyes, E.eyes) + chBrows(E.brow) + chMouth(E.mouth);
  s += chHairFront(a.hair, hc);
  s += chAcc(a.acc);
  s += `</g>`;
  }
  s += chArms(ex, skin, a.top===4 ? '#3B8BFF' : tc, a.top===5||a.top===11||a.top===12 ? 'p' : a.top===13 ? 'g' : long);
  s += `</g>`;
  s += chVehicleFront(a.veh);
  s += chFx(E.fx);
  return s + `</svg>`;
}

/* funny photo frames: overlay stickers drawn over a round photo (viewBox 100x100) */
const PHOTO_FX = [['none','Không'],['crown','Vương miện'],['shades','Kính râm'],['mustache','Ria mép'],['party','Nón tiệc'],['clown','Mũi hề'],['cat','Tai mèo']];
function photoFxSVG(fx){
  switch(fx){
    case 'crown': return `<path d="M22 20 L26 2 L38 12 L50 -2 L62 12 L74 2 L78 20Z" fill="#FFC93C" stroke="#E8A400" stroke-width="3" stroke-linejoin="round"/>`;
    case 'shades': return `<rect x="16" y="36" width="30" height="20" rx="9" fill="#1E1E2A"/><rect x="54" y="36" width="30" height="20" rx="9" fill="#1E1E2A"/><path d="M46 44 H54" stroke="#1E1E2A" stroke-width="3"/>`;
    case 'mustache': return `<path d="M50 66 Q40 56 24 64 Q34 78 50 70 Q66 78 76 64 Q60 56 50 66Z" fill="#3A2A22"/>`;
    case 'party': return `<path d="M30 22 L50 -10 L70 22Z" fill="#FF5C8A"/><circle cx="50" cy="-10" r="5" fill="#FFC93C"/><path d="M38 12 H62" stroke="#fff" stroke-width="3"/>`;
    case 'clown': return `<circle cx="50" cy="58" r="10" fill="#FF3D3D"/><circle cx="46" cy="54" r="3" fill="#fff" opacity=".7"/>`;
    case 'cat': return `<path d="M14 30 L18 0 L40 16Z" fill="#333" /><path d="M86 30 L82 0 L60 16Z" fill="#333"/><path d="M20 20 L21 8 L31 15Z" fill="#FF8FA3"/><path d="M80 20 L79 8 L69 15Z" fill="#FF8FA3"/>`;
  }
  return '';
}
function photoHTML(acc, size){
  if (!acc.photo) return '';
  const fx = photoFxSVG(acc.photoFx);
  return `<div class="ph" style="width:${size}px;height:${size}px"><img src="${acc.photo}" alt="" width="${size}" height="${size}"><svg viewBox="0 0 100 100" class="phfx" aria-hidden="true">${fx}</svg></div>`;
}
/* character + (optional) photo badge. `live` makes it react to answers. */
const faceOpt = acc => (acc.avatar && acc.avatar.useFace !== false && (acc.cut || acc.photo)) ? (acc.cut ? {photo:acc.cut, cut:true, ar:acc.cutAR||.8, chin:acc.cutChin||.84, skin:acc.cutSkin||'', face:acc.face||'', far:acc.faceAR||1} : {photo:acc.photo}) : {};
/* ---------- 3D art characters (from the UI design set) ---------- */
const ART3 = {ngocy:'y_wave', ngocmy:'ngocmy', rubi:'rubi', dau:'dau', emma:'emma', jack:'jack'};
/* Ngoc Y wardrobe: [name, price in stars, images by pose] */
const OUT3 = [
  ['Váy công chúa',0,{idle:'y_wave',cheer:'y_cheer',happy:'y_cheer',wink:'y_wink',thinking:'y_wink'}],
  ['Áo thun',0,{idle:'y_tee'}], ['Áo hoodie',0,{idle:'y_hoodie'}],
  ['Váy tiên',5,{idle:'y_fairy'}], ['Váy cánh hoa',20,{idle:'y_flower'}], ['Váy tím sao',50,{idle:'y_star'}],
  /* nhân vật khác: tài khoản nào cũng chọn được (không ghép được mặt thật) */
  ['Ngọc Mỹ',30,{idle:'ngocmy'}], ['Rubi',30,{idle:'rubi'}], ['Dâu',30,{idle:'dau'}], ['Cô Emma',80,{idle:'emma'}], ['Thầy Jack',80,{idle:'jack'}]
];
const DEF3 = {ngocy:0, ngocmy:6, rubi:7, dau:8}; /* nhân vật mặc định của từng tài khoản */
const outIdx = A => { const i = A && A.outfit3; return (i>=0 && OUT3[i]) ? i : (DEF3[A&&A.id]||0); };
const FX3 = {laugh:'😆',love:'😍',shy:'😊',dance:'🎵',sad:'😢',worried:'😟',surprised:'😮',sleepy:'😴',thinking:'🤔',wink:'✨',cheer:'🎉',happy:'💖'};
/* head spot per picture: [face centre x, chin y, hair width] as fractions of the picture, and the picture size */
const NECK3 = {y_wave:'#d9906f',y_cheer:'#eca180',y_wink:'#ce8563',y_tee:'#b97d6c',y_hoodie:'#c8895f',y_fairy:'#d07056',y_flower:'#cd7b48',y_star:'#c4755f'};
const HEAD3 = {y_wave:[0.58,.33,.5,296,487],y_cheer:[0.55,.33,.52,330,439],y_wink:[0.58,.34,.5,286,489],y_tee:[0.53,.34,.5,324,489],y_hoodie:[0.61,.32,.5,276,504],y_fairy:[0.59,.33,.5,326,504],y_flower:[0.59,.33,.5,305,503],y_star:[0.55,.33,.5,318,498],ngocmy:[.52,.26,.54,266,487],rubi:[.54,.27,.52,259,508],dau:[.54,.27,.54,268,486],emma:[.53,.27,.62,303,503],jack:[.445,.25,.5,248,508]};
const HASBODY3 = n => /^y_/.test(n); /* only the y_* pictures have a head-less body; others get the face laid over the original head */
function art3(acc, ex){
  const id = acc && acc.id; if (!id || !ART3[id]) return null;
  const A = (typeof S!=='undefined' && S.accounts && S.accounts[id]) || acc;
  if (A.mode3d === false) return null;
  const o = OUT3[outIdx(A)], nm = o[2][ex] || o[2].idle;
  return nm;
}
/* where the cartoon's face is in each picture: [centre x, centre y, half width, half height, head tilt (deg), turn (1 = facing front, <1 = turned)] as fractions of the picture */
const FACE3 = {y_wave:[.579,.276,.171,.079,-2,1],y_cheer:[.576,.279,.161,.079,1,1],y_wink:[.593,.282,.173,.076,-6,.98],y_tee:[.523,.275,.160,.079,-3,1],y_hoodie:[.617,.265,.180,.076,-4,.98],y_fairy:[.573,.262,.160,.075,-3,1],y_flower:[.580,.263,.171,.073,-3,1],y_star:[.544,.265,.160,.078,-2,1],
  ngocmy:[.526,.193,.172,.088,-8,.9],rubi:[.533,.207,.175,.077,-3,.94],dau:[.542,.228,.190,.078,-4,.94],emma:[.55,.205,.155,.095,3,.94],jack:[.454,.203,.190,.071,-8,.94]};
function a3inner(acc, ex){
  const nm = art3(acc, ex), id = acc.id, A = (typeof S!=='undefined' && S.accounts && S.accounts[id]) || acc, hd = HEAD3[nm];
  const fo = A.avatar ? faceOpt(A) : {}, f3 = FACE3[nm], face = f3 && fo.face;
  const iw = hd ? hd[3] : 3, ih = hd ? hd[4] : 4;
  /* the cartoon picture stays whole (its hair, ears, neck); only the skin of the real face is laid over the cartoon face */
  let inner = `<img src="art/${nm}.webp" alt="" draggable="false">`;
  const hh = f3 ? [f3[0], f3[1]+f3[3]] : [.5,.3];
  let headImg = '', fxv = '', fxs = '';
  if (face){
    const yy = HASBODY3(nm), cx = f3[0], cy = f3[1]-.012, rx = f3[2]*(yy?1.1:1.22), ry = f3[3]*(yy?1.25:1.32), rot = -f3[4], yaw = f3[5];
    headImg = `<img class="a3f" src="${fo.face}" alt="" draggable="false" style="left:${(cx-rx)*100}%;top:${(cy-ry)*100}%;width:${rx*200}%;height:${ry*200}%;transform:rotate(${rot}deg) scaleX(${yaw});-webkit-mask-image:radial-gradient(ellipse closest-side,#000 78%,transparent 100%);mask-image:radial-gradient(ellipse closest-side,#000 78%,transparent 100%)">`;
    const wP = rx*2, top = (cy-ry)*100, h2 = ry*200;
    fxv = `--fx:${cx*100}%;--ey:${top+h2*.30}%;--cy:${top+h2*.64}%;--ed:${.16*wP*100}%;--kd:${.21*wP*100}%;--fs:${wP*100}%;`;
    fxs = '<i class="a3k l"></i><i class="a3k r"></i><i class="a3t l"></i><i class="a3t r"></i><i class="a3s"></i><b class="a3e l"></b><b class="a3e r"></b>';
  }
  /* head layer: the real face + facial effects; moves on its own (nod, tilt, shake) around the neck */
  inner += `<div class="a3h" style="--hx:${hh[0]*100}%;--hy:${hh[1]*100}%;${fxv}">${headImg}${fxs}</div>`;
  const ratio = hd ? iw/ih : .62;
  return `<div class="a3i" style="aspect-ratio:${ratio}">${inner}</div><span class="a3fx">${FX3[ex]&&ex!=='idle'?FX3[ex]:''}</span>`;
}
function html3(acc, ex, size, live){
  return `<div class="av a3 ex-${ex}" ${live?`data-live="1" data-size="${size}"`:''} style="width:${size}px;height:${Math.round(size*1.12)}px;--s:${size}px">${a3inner(acc, ex)}</div>`;
}
function avatarHTML(acc, ex, size, live){
  if (art3(acc, ex||'idle')) return html3(acc, ex||'idle', size, live);
  const badge = (acc.photo && !faceOpt(acc).photo) ? `<div class="av-badge">${photoHTML(acc, Math.round(size*.42))}</div>` : '';
  return `<div class="av" ${live?`data-live="1" data-size="${size}"`:''} style="width:${size}px">${charSVG(acc.avatar, ex||'idle', size, faceOpt(acc))}${badge}</div>`;
}

/* ---------- character voice (synthesized, pitch is per character) ---------- */
function vtone(f, d, at, type, vol, to, vib){
  const t0 = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + d);
  if (vib){ const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = vib; lg.gain.value = f*.05; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0+d+.1); }
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol||.15, t0+.02); g.gain.exponentialRampToValueAtTime(.0001, t0+d);
  o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0+d+.05);
}
function charVoice(ex, pitch){
  if (S && S.mute) return;
  try {
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const b = 300*(pitch||1), v = vtone;
    switch(ex){
      case 'happy': v(b*1.4,.1,0,'triangle',.14); v(b*2,.2,.1,'triangle',.14); break;
      case 'cheer': [1,1.25,1.5,2].forEach((r,k)=>v(b*1.5*r,.15,k*.09,'square',.06)); v(b*4,.3,.4,'triangle',.07); v(b*3,.3,.5,'triangle',.06); break;
      case 'sad': v(b*1.1,.5,0,'sawtooth',.07,b*.62,5); v(b*.92,.55,.5,'sawtooth',.07,b*.5,5); break;
      case 'worried': v(b*1.3,.2,0,'sine',.13,b*1.1,12); v(b*1.1,.3,.22,'sine',.13,b*.85,12); break;
      case 'surprised': v(b*.9,.16,0,'triangle',.14,b*2.2); v(b*2.7,.1,.18,'square',.05); break;
      case 'thinking': v(b,.3,0,'sine',.11,b*1.12,4); v(b*1.12,.36,.34,'sine',.11,b*.95,4); break;
      case 'sleepy': v(b*.5,.9,0,'sawtooth',.05,b*.34,2); v(b*.46,.9,1,'sawtooth',.05,b*.32,2); break;
      case 'wink': v(b*2,.06,0,'square',.06); v(b*2.7,.14,.07,'triangle',.11); break;
      default: v(b*1.5,.12,0,'triangle',.11,b*1.9);
    }
  } catch(e){}
}
let _reactTimer = null, CH_BASE = 'idle';
function currentAvatarAcc(){ try { return curAcc(); } catch(e){ return null; } }
function react(ex, quiet){
  const acc = currentAvatarAcc(); if (!acc) return;
  document.querySelectorAll('[data-live]').forEach(el=>{
    const size = +el.dataset.size || 100; const svgWrap = el;
    if (el.classList.contains('a3')){
      el.className = 'av a3 ex-'+ex; el.innerHTML = a3inner(acc, ex);
      void el.offsetWidth; el.classList.add('bounce'); return;
    }
    const old = el.querySelector('svg'); if (!old) return;
    const tmp = document.createElement('div'); tmp.innerHTML = charSVG(acc.avatar, ex, size, faceOpt(acc)); old.replaceWith(tmp.firstChild);
    el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce');
  });
  if (!quiet) charVoice(ex, CH_VOICE[acc.avatar.voice==null?1:acc.avatar.voice]);
  clearTimeout(_reactTimer);
  if (ex !== 'idle') _reactTimer = setTimeout(()=>react(CH_BASE, true), 2000);
}
