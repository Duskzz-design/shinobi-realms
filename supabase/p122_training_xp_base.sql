-- p122 (28 Dec 2026, Andy): instead of the 4x "focused training" daily bonus (p121), raise the base training XP.
-- Levels 5-29 (Genin and Chunin) use 1/225 of a level per session, level 30 and up (Jonin) 1/325 (was 1/450 and 1/650).
-- train_stat/train_jutsu go back to plain XP; focus_take is left unused. Safe to run twice.
create or replace function public.training_xp(lv integer) returns integer language sql immutable set search_path to 'public', 'pg_catalog' as
$$ select ceil(public.xp_need(lv)::numeric / (case when lv < 5 then 80 when lv < 30 then 225 else 325 end))::int $$;

create or replace function public.train_stat(p_stat text, p_times integer default 1) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare c public.characters; e int; cur int; cap int; prog int; n int; gained int := 0; v_step int; v_x jsonb;
begin
  perform public.assert_awake(auth.uid());
  perform public.assert_not_injured(auth.uid());
  if p_stat not in ('strength','agility','intelligence','willpower') then raise exception 'Unknown stat.'; end if;
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'No ninja.'; end if;
  execute format('select ($1).%I', p_stat) into cur using c;
  cap := public.stat_cap(c.rank);
  if cur >= cap then raise exception 'That stat is at the cap for your rank. Rank up to train further.'; end if;
  e := public.energy_now(c);
  n := least(greatest(p_times, 1), e / 10);
  if n < 1 then raise exception 'Not enough energy. It refills over time.'; end if;
  v_step := round(10 * (1 + public.village_bonus(c.village, 'training')))::int;
  prog := coalesce((c.train_prog->>p_stat)::int, 0);
  for i in 1..n loop
    exit when cur >= cap;
    prog := prog + v_step; e := e - 10;
    while cur < cap and prog >= public.stat_point_cost(cur) loop prog := prog - public.stat_point_cost(cur); cur := cur + 1; gained := gained + 1; end loop;
  end loop;
  if cur >= cap then prog := 0; end if;
  execute format('update public.characters set %I = $1, energy = $2, energy_at = now(), train_prog = train_prog || jsonb_build_object($3::text, $4) where user_id = $5', p_stat)
    using cur, e, p_stat, prog, c.user_id;
  v_x := public.grant_xp(c.user_id, ((public.energy_now(c) - e) / 10) * public.training_xp(c.level));
  return public.get_me() || jsonb_build_object('gained', gained, 'xp_gain', v_x);
end $$;

create or replace function public.train_jutsu(p_move text, p_times integer default 1) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare c public.characters; e int; mv public.moves; g jsonb; n int; v_x jsonb;
begin
  perform public.assert_awake(auth.uid());
  perform public.assert_not_injured(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'No ninja.'; end if;
  select * into mv from public.moves where id = p_move and style <> 'none';
  if not found then raise exception 'Unknown jutsu.'; end if;
  if not public.knows_move(c, mv) then raise exception 'You cannot learn that jutsu yet.'; end if;
  if exists (select 1 from public.character_jutsu where user_id = c.user_id and move_id = p_move and level >= 10) then raise exception 'That jutsu is already mastered.'; end if;
  e := public.energy_now(c);
  n := least(greatest(p_times, 1), e / 10);
  if n < 1 then raise exception 'Not enough energy. It refills over time.'; end if;
  update public.characters set energy = e - n * 10, energy_at = now() where user_id = c.user_id;
  g := public.jutsu_gain(c.user_id, p_move, n * 4);
  v_x := public.grant_xp(c.user_id, n * public.training_xp(c.level));
  return public.get_me() || jsonb_build_object('trained', g, 'xp_gain', v_x);
end $$;

-- get_me no longer shows focus_left
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.get_me'::regproc);
  if d like '%focus_left%' then
    o := d;
    d := replace(d, '''focus_left'', case when public.rank_index(c.rank) = 2 then greatest(0, 20 - case when c.focus_day = current_date then c.focus_used else 0 end) else null end, ', '');
    if d = o then raise exception 'p122: get_me did not match'; end if;
    execute d;
  end if;
end $$;
