-- p49 (v0.24.0, 12 Dec 2026): events that keep new players coming back (marketing plan v2, "game changes").
--  * Double XP weekends: every Saturday and Sunday (London time) Academy students and Genin earn double XP from
--    training, missions, lessons and quests, so new ninjas reach Chunin (and the team boss fights) sooner.
--    Replaces the plan's "raid nights", which the CEO can't host and new players can't join (12 Dec 2026).
--  * Winter festival: a snowy village 20 Dec to 6 Jan, a gift on every login day 24 Dec to 1 Jan (London days),
--    double XP for Academy students and Genin through the festival days, and the title "Winter Wanderer" for
--    collecting 5 gifts.
--  * Event dates live in public.game_events, so they can be moved without a code change.
-- Safe to run twice.

create table if not exists public.game_events (id text primary key, starts date not null, ends date not null, note text);
alter table public.game_events enable row level security;
drop policy if exists game_events_read on public.game_events;
create policy game_events_read on public.game_events for select using (true);
insert into public.game_events (id, starts, ends, note) values
  ('winter_snow', '2026-12-20', '2027-01-06', 'Snow in the villages'),
  ('winter_gifts', '2026-12-24', '2027-01-01', 'A festive gift each login day; 5 gifts = Winter Wanderer title'),
  ('winter_double_xp', '2026-12-24', '2027-01-01', 'Double XP for Academy students and Genin every day')
on conflict (id) do nothing;

-- TEST server only (the only project with the tester flag): run the festival from today so it can be tried out.
do $$
begin
  if exists (select 1 from public.app_settings where key = 'honour_tester_flag') then
    update public.game_events set starts = least(starts, public.london_day(now())) where id in ('winter_snow', 'winter_gifts', 'winter_double_xp');
  end if;
end $$;

alter table public.characters add column if not exists festive_days jsonb not null default '[]'::jsonb;

create or replace function public.event_on(p_id text, p_day date default null) returns boolean
 language sql stable security definer set search_path to ''
as $f$ select exists (select 1 from public.game_events e where e.id = p_id and coalesce(p_day, public.london_day(now())) between e.starts and e.ends) $f$;

-- is a London day a double-XP day (weekend or festival)?
create or replace function public.double_xp_day(p_day date) returns boolean
 language sql stable security definer set search_path to ''
as $f$ select extract(isodow from p_day) in (6, 7) or public.event_on('winter_double_xp', p_day) $f$;

-- XP multiplier for a rank right now: x2 for Academy students and Genin on double-XP days
create or replace function public.xp_mult(p_rank text) returns numeric
 language sql stable security definer set search_path to ''
as $f$ select case when coalesce(p_rank, 'Academy Student') in ('Academy Student', 'Genin') and public.double_xp_day(public.london_day(now())) then 2 else 1 end::numeric $f$;

-- what's on now, for the game's banner and countdown (anyone can read it)
create or replace function public.events_now() returns jsonb
 language plpgsql stable security definer set search_path to ''
as $f$
declare d date := public.london_day(now()); on_now boolean := public.double_xp_day(d); i int := 0; x date := d;
  edge timestamptz; reason text;
begin
  -- the next change: when double XP ends (if on) or starts (if off); look up to 14 days ahead
  loop
    x := x + 1; i := i + 1;
    exit when i > 14 or public.double_xp_day(x) <> on_now;
  end loop;
  edge := case when i > 14 then null else (x::timestamp at time zone 'Europe/London') end;
  reason := case when public.event_on('winter_double_xp', d) then 'winter' when on_now then 'weekend' else null end;
  return jsonb_build_object(
    'now', now(), 'double_xp', on_now, 'reason', reason,
    'ends', case when on_now then edge end, 'next', case when not on_now then edge end,
    'ranks', jsonb_build_array('Academy Student', 'Genin'),
    'snow', public.event_on('winter_snow', d), 'gifts', public.event_on('winter_gifts', d),
    'gift_days', (select (e.ends - e.starts) + 1 from public.game_events e where e.id = 'winter_gifts'),
    'gifts_end', (select ((e.ends + 1)::timestamp at time zone 'Europe/London') from public.game_events e where e.id = 'winter_gifts'));
end $f$;
grant execute on function public.events_now() to anon, authenticated;

-- grant_xp (training, quests, ...): double on double-XP days for Academy students and Genin
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.grant_xp'::regproc);
  if d not like '%xp_mult%' then
    o := d;
    d := replace(d, 'v_lv0 := c.level; v_cap := public.level_cap(c.rank);', 'p_xp := round(p_xp * public.xp_mult(c.rank))::int; v_lv0 := c.level; v_cap := public.level_cap(c.rank);');
    d := replace(d, '''capped'', c.level >= v_cap);', '''capped'', c.level >= v_cap, ''double'', public.xp_mult(c.rank) > 1);');
    if d = o or d not like '%''double''%' then raise exception 'p49: grant_xp did not match'; end if;
    execute d;
  end if;
  -- battle_finish (lessons and missions): the same
  d := pg_get_functiondef('public.battle_finish'::regproc);
  if d not like '%xp_mult%' then
    o := d;
    d := replace(d, 'c.xp := c.xp + xp_gain;', 'xp_gain := round(coalesce(xp_gain, 0) * public.xp_mult(c.rank))::int; c.xp := c.xp + xp_gain;');
    d := replace(d, 'return coalesce(result, ''{}''::jsonb) || jsonb_build_object(''jutsu_up'', ups);',
      'return coalesce(result, ''{}''::jsonb) || jsonb_build_object(''jutsu_up'', ups, ''double'', coalesce(xp_gain, 0) > 0 and public.xp_mult(c.rank) > 1);');
    if d = o or d not like '%''double''%' then raise exception 'p49: battle_finish did not match'; end if;
    execute d;
  end if;
end $$;

-- the festive gift: once per London day while the gift event runs. Ryo grows with level; materials follow rank.
create or replace function public.festive_claim() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; d date := public.london_day(now()); n int; v_ryo int; bag jsonb; k text;
  t text[]; got_title boolean := false; mats jsonb := '{}'::jsonb; total int;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then return null; end if;
  select (e.ends - e.starts) + 1 into total from public.game_events e where e.id = 'winter_gifts';
  if not public.event_on('winter_gifts', d) then return jsonb_build_object('active', false); end if;
  n := jsonb_array_length(coalesce(c.festive_days, '[]'::jsonb));
  if coalesce(c.festive_days, '[]'::jsonb) ? d::text then
    return jsonb_build_object('active', true, 'claimed', false, 'count', n, 'total', total, 'title', c.titles ? 'Winter Wanderer');
  end if;
  v_ryo := (20 + 8 * greatest(1, c.level)) * 3;
  t := case c.rank when 'Jonin' then array['chakra_ore','thunder_hide','moonpetal'] when 'Chunin' then array['steel_ore','hide','blossom'] else array['iron_ore','leather','herb'] end;
  bag := coalesce(c.materials, '{}'::jsonb);
  foreach k in array t loop bag := public.mat_add(bag, k, 2); mats := mats || jsonb_build_object(k, 2); end loop;
  n := n + 1;
  got_title := n >= 5 and not (coalesce(c.titles, '[]'::jsonb) ? 'Winter Wanderer');
  update public.characters set ryo = ryo + v_ryo, materials = bag,
    festive_days = coalesce(festive_days, '[]'::jsonb) || to_jsonb(d::text),
    titles = case when got_title then coalesce(titles, '[]'::jsonb) || to_jsonb('Winter Wanderer'::text) else titles end
    where user_id = c.user_id;
  return jsonb_build_object('active', true, 'claimed', true, 'count', n, 'total', total,
    'reward', jsonb_build_object('ryo', v_ryo, 'materials', mats), 'new_title', got_title, 'title', got_title or coalesce(c.titles, '[]'::jsonb) ? 'Winter Wanderer');
end $f$;
revoke all on function public.festive_claim() from public, anon;
grant execute on function public.festive_claim() to authenticated;

-- "Where did you hear about us?" (asked once, optional, after the Genin exam). Kept with the marketing link record.
alter table public.player_sources add column if not exists heard text;
alter table public.player_sources add column if not exists heard_at timestamptz;
create or replace function public.record_heard(p_answer text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare a text := lower(trim(coalesce(p_answer, '')));
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'why', 'signed_out'); end if;
  if not exists (select 1 from public.characters where user_id = auth.uid()) then return jsonb_build_object('ok', false, 'why', 'no_ninja'); end if;
  if a not in ('tiktok', 'instagram', 'youtube', 'facebook', 'reddit', 'discord', 'friend', 'search', 'itch', 'other', 'skip') then a := 'other'; end if;
  insert into public.player_sources (user_id, src, heard, heard_at) values (auth.uid(), 'direct', a, now())
  on conflict (user_id) do update set heard = excluded.heard, heard_at = excluded.heard_at where public.player_sources.heard is null;
  return jsonb_build_object('ok', true);
end $f$;
revoke all on function public.record_heard(text) from public, anon;
grant execute on function public.record_heard(text) to authenticated;

-- recent activity for the front page: "Kaito reached Chunin 2h ago". Proud moments from the last 14 days,
-- saved (non-trial) ninjas only, newest first, at most one line per ninja. No player counts.
create or replace function public.recent_activity() returns jsonb
 language sql stable security definer set search_path to ''
as $f$
  select coalesce(jsonb_agg(jsonb_build_object('name', z.name, 'village', z.village, 'what', z.badge, 'at', z.earned_at) order by z.earned_at desc), '[]'::jsonb)
  from (
    select * from (
      select distinct on (b.user_id) b.user_id, c.name, c.village, b.badge, b.earned_at
      from public.badges b join public.characters c on c.user_id = b.user_id
      where b.earned_at > now() - interval '14 days'
        and b.badge in ('rank_genin', 'rank_chunin', 'rank_jonin', 'level_20', 'level_40', 'duel_1', 'duel_25', 'boss_1', 'quest_1', 'beast_tamer', 'smith_5', 'smith_15', 'recruiter', 'devoted')
        and not public.is_trial(b.user_id)
      order by b.user_id, b.earned_at desc
    ) x order by x.earned_at desc limit 8
  ) z
$f$;
grant execute on function public.recent_activity() to anon, authenticated;
