/* Sound effects, all synthesized with WebAudio (no files, work offline). Uses globals AC and S from index.html. */
(function(){
const ctx = () => { try { AC = AC || new (window.AudioContext||window.webkitAudioContext)(); if (AC.state==='suspended') AC.resume(); return AC; } catch(e){ return null; } };
const muted = () => !!(window.S && S.mute);
function note(f, d, at, type, vol, to, lp){
  const c = ctx(); if (!c) return; const t = c.currentTime + (at||0), o = c.createOscillator(), g = c.createGain(); o.type = type||'sine'; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t+d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol||.12, t+.015); g.gain.exponentialRampToValueAtTime(.0001, t+d);
  let out = g; o.connect(g);
  if (lp){ const fl = c.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value = lp; g.connect(fl); out = fl; }
  out.connect(c.destination); o.start(t); o.stop(t+d+.05);
}
function bell(f, at, vol, d){ note(f, d||.7, at, 'sine', vol||.1); note(f*2.76, (d||.7)*.5, at, 'sine', (vol||.1)*.35); note(f*5.4, (d||.7)*.25, at, 'sine', (vol||.1)*.15); }
let _nb;
function noiseBuf(){ const c = ctx(); if (!_nb){ _nb = c.createBuffer(1, c.sampleRate*1.5, c.sampleRate); const d = _nb.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1; } return _nb; }
function noise(at, d, vol, f0, f1, q){
  const c = ctx(); if (!c) return; const t = c.currentTime + (at||0), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noiseBuf(); fl.type='bandpass'; fl.Q.value = q||1; fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t+d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+Math.min(.03,d/3)); g.gain.exponentialRampToValueAtTime(.0001, t+d);
  s.connect(fl); fl.connect(g); g.connect(c.destination); s.start(t, Math.random()*.5); s.stop(t+d+.05);
}
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
const SND = {
  tap(){ note(520, .05, 0, 'sine', .04, 760); },
  /* right answer: a bright bell that climbs with the streak */
  ding(lvl){ const f = PENTA[Math.min(lvl||0, PENTA.length-1)]; bell(f, 0, .11, .55); bell(f*1.5, .07, .07, .5); },
  /* streak of 3, 6, 9...: little sparkle on top */
  sparkle(n){ for (let i=0;i<(n||10);i++) bell(1400+Math.random()*2200, i*.07+Math.random()*.04, .035, .35); },
  /* wrong answer: soft, friendly "uh-oh" (never harsh) */
  uhoh(){ note(392, .16, 0, 'triangle', .12, 330, 1800); note(294, .3, .17, 'triangle', .12, 247, 1500); },
  /* two misses in a row: gentle "wah wah" to comfort */
  wah(){ [[311,0],[294,.3],[277,.6]].forEach(([f,t])=>note(f, .28, t, 'sawtooth', .06, f*.93, 700)); note(233, .9, .9, 'sawtooth', .06, 196, 600); },
  /* a star is earned */
  coin(n){ for (let i=0;i<(n||1);i++){ note(988, .09, i*.16, 'square', .05); note(1319, .35, i*.16+.08, 'square', .05); bell(1976, i*.16+.08, .05, .4); } },
  whoosh(){ noise(0, .45, .07, 300, 3200, 1.2); },
  pop(){ note(400, .08, 0, 'sine', .08, 900); },
  /* trumpets */
  fanfare(big){
    const brass = (f, t, d, v) => { note(f, d, t, 'sawtooth', v||.07, null, 2200); note(f*2, d, t, 'square', (v||.07)*.35, null, 2600); };
    brass(392,0,.13); brass(392,.14,.13); brass(392,.28,.13); brass(523.25,.44,.45);
    brass(466,.92,.13); brass(523.25,1.07,.13); brass(587.33,1.22,.13);
    [523.25,659.25,783.99,1046.5].forEach(f=>brass(f, 1.4, big?1.1:.7, .06));
    bell(2093, 1.4, .06, 1);
  },
  drumroll(d){ d = d||1.6; const n = Math.round(d*26); for (let i=0;i<n;i++){ const at = d*Math.pow(i/n,.8), v = .03+.07*(i/n); noise(at, .05, v, 1800, 900, .7); note(150, .06, at, 'triangle', v*.8, 100); } noise(d, .5, .1, 2500, 800, .6); note(110,.5,d,'triangle',.12,60); },
  birthday(){ const m = [[392,.0,.3],[392,.3,.15],[440,.45,.45],[392,.9,.45],[523.25,1.35,.45],[494,1.8,.9],[392,2.9,.3],[392,3.2,.15],[440,3.35,.45],[392,3.8,.45],[587.33,4.25,.45],[523.25,4.7,.9]]; m.forEach(([f,t,d])=>{ bell(f,t,.09,d+.35); note(f/2,d,t,'triangle',.04); }); SND.sparkle(14); },
  tada(){ [523.25,659.25,783.99].forEach((f,i)=>note(f,.14,i*.1,'sawtooth',.06,null,2400)); [659.25,784,1046.5].forEach(f=>note(f,.6,.32,'sawtooth',.06,null,2400)); bell(2093,.32,.06,.9); },
  applause(d){ d = d||2.2; const n = Math.round(d*45); for (let i=0;i<n;i++){ const at = Math.random()*d, env = Math.sin(Math.min(1,at/d)*Math.PI)*.8+.2; noise(at, .035+Math.random()*.03, .1*env, 1500+Math.random()*3500, null, .8); } noise(0, d, .05, 2200, null, .5); },
  cheer(){ [0,.18,.36].forEach((t,i)=>note(500+i*120, .35, t, 'sawtooth', .035, 760+i*160, 1400)); noise(0,.9,.04,1800,2600,.6); },
  /* 1-star result: "aww... but you did it!" */
  encourage(){ note(440,.16,0,'triangle',.1,392,1800); note(392,.2,.17,'triangle',.1,349,1800); [523.25,659.25,783.99].forEach((f,i)=>bell(f,.55+i*.12,.08,.6)); },
  /* shop */
  chaching(){ noise(0,.12,.09,5000,8000,2); bell(2093,.05,.08,.9); bell(2637,.18,.08,1.1); },
  /* sticker / reward reveal: harp glissando */
  magic(){ PENTA.concat(PENTA.slice(1,6).map(f=>f*2)).forEach((f,i)=>bell(f, i*.07, .06, .8)); },
  /* lesson starts */
  start(){ SND.whoosh(); [523.25,659.25,783.99].forEach((f,i)=>bell(f, .25+i*.08, .06, .5)); },
  /* a new day on the streak */
  streak(){ [392,440,494,523.25,659.25,784].forEach((f,i)=>note(f,.12,i*.07,'triangle',.08)); bell(1046.5,.5,.07,.9); }
};
let _lvl = 0;
window.snd = function(name, a){ if (muted()) return; try { if (name==='ding'){ SND.ding(a); return; } SND[name] && SND[name](a); } catch(e){} };
/* tiny click sound on every button press */
document.addEventListener('pointerdown', e => { if (muted()) return; const b = e.target.closest && e.target.closest('button,.btn,.opt,.optbtn,.tab,.ebtn'); if (b && !b.disabled) try { SND.tap(); } catch(x){} }, true);
})();
