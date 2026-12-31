-- Stage 4 of mid-game variety (31 Dec 2026): the Archive Scroll stealth run pays once a day and uses one mission slot.
alter table public.characters add column if not exists stealth_day date;

create or replace function public.stealth_status() returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare c public.characters;
begin
  select * into c from public.characters where user_id = auth.uid();
  if not found then return jsonb_build_object('done', false); end if;
  return jsonb_build_object('done', c.stealth_day is not distinct from public.london_day(now()));
end $f$;
revoke all on function public.stealth_status() from public, anon;
grant execute on function public.stealth_status() to authenticated;

-- called only by the battle server after it has replayed the moves itself
create or replace function public.stealth_after(p_user uuid, p_stars int) returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare c public.characters; today date := public.london_day(now()); xp_gain int; ryo_gain int; lv_before int; cap int;
  got jsonb := '{}'::jsonb; bx numeric; br numeric; f numeric; reduced boolean := false;
begin
  select * into c from public.characters where user_id = p_user for update;
  if not found then return jsonb_build_object('stealth', true, 'error', 'no ninja'); end if;
  if c.stealth_day is not distinct from today then return jsonb_build_object('stealth', true, 'claimed', true); end if;
  if p_stars < 1 then return jsonb_build_object('stealth', true, 'claimed', false); end if;
  -- one mission slot
  if c.mission_day is distinct from today then c.mission_wins := 0; end if;
  c.mission_wins := c.mission_wins + 1;
  select avg(x.xp), avg(x.ryo) into bx, br from (select m.xp, m.ryo from public.missions m where m.kind = 'mission'
    and m.min_level <= c.level and m.min_rank <= public.rank_index(c.rank) order by m.enemy_level desc limit 3) x;
  f := case least(p_stars, 3) when 1 then 0.8 when 2 then 1.0 else 1.25 end;
  xp_gain := round(f * coalesce(bx, 300) * public.mission_xp_mult(c.level) * public.xp_mult(c.rank))::int;
  ryo_gain := round(f * coalesce(br, 60) * public.mission_ryo_mult(c.level) * public.ryo_mult())::int;
  if c.mission_wins > 10 then xp_gain := round(xp_gain * 0.2)::int; ryo_gain := round(ryo_gain * 0.2)::int; reduced := true; end if;
  lv_before := c.level; cap := public.level_cap(c.rank); c.xp := c.xp + xp_gain;
  while c.level < cap and c.xp >= public.xp_need(c.level) loop c.xp := c.xp - public.xp_need(c.level); c.level := c.level + 1; end loop;
  if c.level >= cap then c.xp := least(c.xp, public.xp_need(c.level)); end if;
  update public.characters set xp = c.xp, level = c.level, ryo = ryo + ryo_gain, stealth_day = today, mission_day = today, mission_wins = c.mission_wins where user_id = p_user;
  got := public.fight_drops(p_user, 'ninja', c.level);
  return jsonb_build_object('stealth', true, 'claimed', false, 'stars', p_stars, 'xp', xp_gain, 'ryo', ryo_gain, 'level', c.level, 'leveled', c.level - lv_before,
    'capped', c.level >= cap, 'reduced', reduced, 'double', public.xp_mult(c.rank) > 1, 'double_ryo', public.ryo_mult() > 1, 'drops', got);
end $f$;
revoke all on function public.stealth_after(uuid, int) from public, anon, authenticated;
