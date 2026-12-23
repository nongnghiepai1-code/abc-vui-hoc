/* Optional shared leaderboard across devices (Supabase). Off unless config.json exists next to index.html:
   {"url":"https://YOURPROJECT.supabase.co","key":"YOUR_ANON_KEY"}
   Set up the database with backend/supabase.sql. Without it the app works fully on one device. */
'use strict';
const CLOUD = {on:false, url:'', key:''};
async function cloudInit(){
  try {
    const r = await fetch('config.json', {cache:'no-store'});
    if (!r.ok) return;
    const c = await r.json();
    if (c && /^https:\/\//.test(c.url||'') && c.key){ CLOUD.on = true; CLOUD.url = c.url.replace(/\/$/,''); CLOUD.key = c.key; }
  } catch(e){}
}
async function rpc(fn, body){
  const r = await fetch(CLOUD.url+'/rest/v1/rpc/'+fn, {method:'POST', headers:{apikey:CLOUD.key, Authorization:'Bearer '+CLOUD.key, 'Content-Type':'application/json'}, body:JSON.stringify(body||{})});
  if (!r.ok) throw new Error('cloud '+r.status);
  return r.json();
}
/* returns the player's row, 'none' (no such player), 'mismatch' (wrong password) or 'error' */
async function cloudLogin(id, pw){
  if (!CLOUD.on) return 'error';
  try {
    const rows = await rpc('login_player', {p_username:id, p_pw:pw});
    if (rows && rows.length) return rows[0];
    const ex = await rpc('player_exists', {p_username:id});
    return ex ? 'mismatch' : 'none';
  } catch(e){ return 'error'; }
}
async function cloudBoard(){
  if (!CLOUD.on) return [];
  try { return await rpc('leaderboard', {}); } catch(e){ return []; }
}
let _syncT = null;
function cloudSync(){
  if (!CLOUD.on || typeof ACC === 'undefined' || !ACC) return;
  clearTimeout(_syncT);
  _syncT = setTimeout(async ()=>{
    const a = S.accounts[ACC]; if (!a || !a.pw) return;
    try { await rpc('sync_player', {p_username:a.id, p_pw:a.pw, p_name:a.name, p_grade:+a.grade, p_avatar:a.avatar, p_photo:a.photo||'', p_fx:a.photoFx||'none', p_total:a.stars||0, p_months:a.months||{}}); } catch(e){}
  }, 1200);
}
