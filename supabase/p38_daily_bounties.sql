-- v0.23.0 (12 Dec 2026): daily bounties. Backlog item "Daily quests" (CEO, 10 Dec 2026): a few each day that pay
-- substantially more ryo than normal missions, but count towards the daily mission limit.
-- Each London day every ninja gets 3 bounties: missions of their own rank's grade (Jonin also S-rank) that they can take.
-- Winning a bounty mission pays 3x ryo, once per bounty per day, and only within the 10 full-reward missions.
-- Safe to run twice.

alter table public.characters add column if not exists bounty_day date;
alter table public.characters add column if not exists bounty_done jsonb not null default '[]'::jsonb;

-- today's 3 bounty missions for a ninja: own-rank missions they qualify for, in a daily shuffle; topped up with the
-- highest lower-rank missions when their rank has fewer than 3 open (for example a fresh Genin).
create or replace function public.bounties_for(p_user uuid, p_rank text, p_level int, p_day date) returns text[]
 language sql stable set search_path to ''
as $f$
  with ri as (select greatest(0, array_position(array['Academy Student','Genin','Chunin','Jonin'], p_rank) - 1) as r),
  own as (select m.id from public.missions m, ri where m.kind = 'mission' and m.min_rank = ri.r and m.min_level <= p_level
          order by md5(p_user::text || p_day::text || m.id) limit 3),
  more as (select m.id from public.missions m, ri where m.kind = 'mission' and m.min_rank < ri.r and m.min_level <= p_level
          order by m.min_rank desc, m.min_level desc limit 3)
  select array(select id from own union all select id from (select id from more limit greatest(0, 3 - (select count(*) from own))) x)
$f$;
revoke all on function public.bounties_for(uuid, text, int, date) from public, anon, authenticated;

-- the Mission Board: today's bounties, which are done, and the multiplier
create or replace function public.bounties_today() returns jsonb
 language plpgsql stable security definer set search_path to ''
as $f$
declare c public.characters; d date := public.london_day(now());
begin
  select * into c from public.characters where user_id = auth.uid();
  if not found then return null; end if;
  return jsonb_build_object('ids', to_jsonb(public.bounties_for(c.user_id, c.rank, c.level, d)),
    'done', case when c.bounty_day = d then c.bounty_done else '[]'::jsonb end, 'mult', 3);
end $f$;
revoke all on function public.bounties_today() from public, anon;
grant execute on function public.bounties_today() to authenticated;

-- battle_finish: a won bounty mission (within the 10 full-reward wins) pays 3x ryo, once a day per bounty
do $$
declare d text := pg_get_functiondef('public.battle_finish'::regproc); o text;
begin
  if d like '%bounties_for%' then return; end if;
  o := d;
  d := replace(d, 'if c.mission_wins > 10 then xp_gain := round(xp_gain * 0.2)::int; ryo_gain := round(ryo_gain * 0.2)::int; end if;',
    'if c.mission_wins > 10 then xp_gain := round(xp_gain * 0.2)::int; ryo_gain := round(ryo_gain * 0.2)::int; end if;
      -- v0.23.0 daily bounties: 3x ryo for each of today''s 3 bounty missions, once, within the full-reward wins
      if c.mission_wins <= 10 and m.id = any(public.bounties_for(c.user_id, c.rank, c.level, public.london_day(now())))
         and not (case when c.bounty_day = public.london_day(now()) then c.bounty_done else ''[]''::jsonb end) ? m.id then
        ryo_gain := ryo_gain * 3;
        update public.characters set bounty_done = case when bounty_day = public.london_day(now()) then bounty_done else ''[]''::jsonb end || to_jsonb(m.id),
          bounty_day = public.london_day(now()) where user_id = c.user_id;
        c.bounty_day := public.london_day(now()); st := st || jsonb_build_object(''bounty'', true);
      end if;');
  d := replace(d, '|| case when m.kind = ''mission'' then jsonb_build_object(''daily'', c.mission_wins, ''daily_limit'', 10, ''reduced'', c.mission_wins > 10) else ''{}''::jsonb end;',
    '|| case when m.kind = ''mission'' then jsonb_build_object(''daily'', c.mission_wins, ''daily_limit'', 10, ''reduced'', c.mission_wins > 10, ''bounty'', coalesce((st->>''bounty'')::boolean, false)) else ''{}''::jsonb end;');
  if d = o or d not like '%bounties_for%' or d not like '%''bounty'', coalesce%' then raise exception 'battle_finish did not match: nothing changed'; end if;
  execute d;
end $$;
