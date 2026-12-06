-- v0.16.0 (CEO, 6 Dec 2026): free trial without an account.
-- A trial is a guest (anonymous) sign-in. Trial ninjas:
--   * stop gaining XP at level 3 (they can still play, train and do missions);
--   * are deleted 48 hours after reaching level 3, or after 7 days without playing, unless the player signs up;
--   * can read chat but not post;
--   * keep everything when they sign up (Google, Discord or email link to the same account).
-- Guests that existed before the trial launched (tester ninjas) are exempt and keep working as before.

create table if not exists public.trial_exempt (
  user_id uuid primary key references auth.users on delete cascade,
  note text,
  created_at timestamptz not null default now()
);
alter table public.trial_exempt enable row level security;
revoke all on public.trial_exempt from anon, authenticated;
insert into public.trial_exempt (user_id, note)
  select id, 'guest account from before the free trial (tester)' from auth.users where is_anonymous
  on conflict do nothing;

alter table public.characters add column if not exists trial_capped_at timestamptz;

-- is this account a free trial? (a guest that hasn't signed up and isn't an exempt tester)
create or replace function public.is_trial(p_user uuid) returns boolean
 language sql stable security definer set search_path to ''
as $f$ select coalesce((select u.is_anonymous from auth.users u where u.id = p_user), false)
          and not exists (select 1 from public.trial_exempt e where e.user_id = p_user) $f$;
revoke all on function public.is_trial(uuid) from public, anon;
grant execute on function public.is_trial(uuid) to authenticated, service_role;

-- XP stops at level 3 for trial ninjas; note when they first reach it (the 48-hour clock).
-- Named "a_..." so it runs before the refill_hp trigger.
create or replace function public.trg_trial_cap() returns trigger
 language plpgsql security definer set search_path to ''
as $f$ begin
  if public.is_trial(new.user_id) then
    if new.level > 3 then new.level := 3; new.xp := public.xp_need(3); end if;
    if new.level >= 3 and new.trial_capped_at is null then new.trial_capped_at := now(); end if;
  end if;
  return new;
end $f$;
drop trigger if exists a_trial_cap on public.characters;
create trigger a_trial_cap before update of level, xp on public.characters for each row execute function public.trg_trial_cap();

-- remove one account and everything it owns (same steps as "Delete my account"); server use only
create or replace function public.purge_user(p_user uuid) returns void
 language plpgsql security definer set search_path to ''
as $f$
declare s record;
begin
  for s in select id from public.anbu_squads where leader = p_user loop
    update public.characters set anbu_squad = null where anbu_squad = s.id;
    delete from public.anbu_applications where squad = s.id;
    delete from public.anbu_squads where id = s.id;
  end loop;
  delete from public.anbu_applications where user_id = p_user;
  update public.villages set kage = null where kage = p_user;
  delete from public.battles where user_id = p_user;
  delete from public.character_jutsu where user_id = p_user;
  delete from public.village_log where user_id = p_user;
  delete from public.war_presence where user_id = p_user;
  delete from public.chat_reports where reporter = p_user;
  delete from public.chat_messages where user_id = p_user;
  delete from public.chat_mutes where user_id = p_user;
  delete from public.avatar_reports where user_id = p_user or reporter = p_user;
  delete from public.characters where user_id = p_user;
  delete from auth.users where id = p_user;
end $f$;
revoke all on function public.purge_user(uuid) from public, anon, authenticated;

-- when a trial will be deleted: 48 h after reaching level 3, or 7 days after last playing (whichever is first)
create or replace function public.trial_deletes_at(p_user uuid) returns timestamptz
 language sql stable security definer set search_path to ''
as $f$
  select least(
    case when c.trial_capped_at is not null then c.trial_capped_at + interval '48 hours' end,
    greatest(u.created_at, u.last_sign_in_at, c.seen_at, (select max(a.last_beat) from public.play_activity a where a.user_id = u.id),
             (select max(b.updated_at) from public.battles b where b.user_id = u.id)) + interval '7 days')
  from auth.users u left join public.characters c on c.user_id = u.id
  where u.id = p_user and public.is_trial(u.id) $f$;
revoke all on function public.trial_deletes_at(uuid) from public, anon;
grant execute on function public.trial_deletes_at(uuid) to authenticated, service_role;

-- hourly clean-up of expired trials
create or replace function public.cleanup_trials() returns int
 language plpgsql security definer set search_path to ''
as $f$
declare r record; n int := 0;
begin
  for r in select u.id from auth.users u where u.is_anonymous and public.is_trial(u.id) and public.trial_deletes_at(u.id) < now() loop
    perform public.purge_user(r.id); n := n + 1;
  end loop;
  return n;
end $f$;
revoke all on function public.cleanup_trials() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.unschedule('trial-cleanup') where exists (select 1 from cron.job where jobname = 'trial-cleanup');
select cron.schedule('trial-cleanup', '23 * * * *', 'select public.cleanup_trials()');

do $$
declare d text; o text;
begin
  -- trial ninjas can read chat but not post
  d := pg_get_functiondef('public.chat_say'::regproc); o := d;
  d := replace(d, '  if not found then raise exception ''Create a ninja first.''; end if;
  v_text :=', '  if not found then raise exception ''Create a ninja first.''; end if;
  if public.is_trial(auth.uid()) then raise exception ''Create a free account to chat. Your ninja comes with you.''; end if;
  v_text :=');
  if d = o then raise exception 'chat_say did not match: nothing changed'; end if;
  execute d;
  -- the game shows trial status and the deletion time
  d := pg_get_functiondef('public.get_me'::regproc); o := d;
  d := replace(d, '''hp_frac'', round(public.hp_frac_now(c), 4),', '''hp_frac'', round(public.hp_frac_now(c), 4), ''trial'', public.is_trial(c.user_id), ''trial_deletes_at'', public.trial_deletes_at(c.user_id), ''trial_capped_at'', c.trial_capped_at,');
  if d = o then raise exception 'get_me did not match: nothing changed'; end if;
  execute d;
end $$;
