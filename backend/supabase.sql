-- Shared leaderboard for ABC vui hoc. Run once in Supabase: SQL editor > New query > paste > Run.
-- Then create config.json next to index.html:  {"url":"https://YOURPROJECT.supabase.co","key":"YOUR_ANON_PUBLIC_KEY"}
-- The table cannot be read or written directly. Everything goes through the functions below.
-- Passwords are never stored in plain text: the app sends a salted PBKDF2 hash. Anyone who knows a hash can edit that player's score,
-- so this is meant for a family, not for strangers.

create table if not exists players (
  username text primary key,
  name text not null,
  grade int not null,
  pw text not null,
  avatar jsonb,
  photo text default '',
  fx text default 'none',
  stars_total int default 0,
  months jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table players enable row level security;

create or replace function leaderboard()
returns table(username text, name text, grade int, avatar jsonb, photo text, fx text, stars_total int, months jsonb)
language sql security definer set search_path = public as $$
  select username, name, grade, avatar, photo, fx, stars_total, months from players
$$;

create or replace function player_exists(p_username text)
returns boolean language sql security definer set search_path = public as $$
  select exists(select 1 from players where username = p_username)
$$;

create or replace function login_player(p_username text, p_pw text)
returns table(username text, name text, grade int, avatar jsonb, photo text, fx text, stars_total int, months jsonb)
language sql security definer set search_path = public as $$
  select username, name, grade, avatar, photo, fx, stars_total, months from players where username = p_username and pw = p_pw
$$;

create or replace function sync_player(p_username text, p_pw text, p_name text, p_grade int, p_avatar jsonb, p_photo text, p_fx text, p_total int, p_months jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare existing players;
begin
  select * into existing from players where username = p_username;
  if not found then
    insert into players(username,name,grade,pw,avatar,photo,fx,stars_total,months) values (p_username,p_name,p_grade,p_pw,p_avatar,p_photo,p_fx,p_total,p_months);
    return true;
  elsif existing.pw = p_pw then
    update players set name=p_name, grade=p_grade, avatar=p_avatar, photo=p_photo, fx=p_fx,
      stars_total=greatest(stars_total,p_total), months=p_months, updated_at=now() where username = p_username;
    return true;
  end if;
  return false;
end $$;

grant execute on function leaderboard() to anon;
grant execute on function player_exists(text) to anon;
grant execute on function login_player(text,text) to anon;
grant execute on function sync_player(text,text,text,int,jsonb,text,text,int,jsonb) to anon;

-- ===== V5: lưu TOÀN BỘ hồ sơ để đổi máy vẫn giữ nguyên (nhân vật, đồ đã mua, ảnh, sao, tiến độ...) =====
alter table players add column if not exists profile jsonb;

create or replace function save_profile(p_username text, p_pw text, p_profile jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update players set profile = p_profile, updated_at = now() where username = p_username and pw = p_pw;
  return found;
end $$;

create or replace function load_profile(p_username text, p_pw text)
returns jsonb language sql security definer set search_path = public as $$
  select profile from players where username = p_username and pw = p_pw
$$;

grant execute on function save_profile(text,text,jsonb) to anon;
grant execute on function load_profile(text,text) to anon;
