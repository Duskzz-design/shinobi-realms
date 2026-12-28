-- p121 (28 Dec 2026, mid-game variety stage 1): Focused Training.
-- A Chunin's first 20 training sessions each day (10 energy each) give 4x XP. Stats and jutsu progress are unchanged.
-- Counter columns on characters; get_me shows how many focused sessions are left. Safe to run twice.
alter table public.characters add column if not exists focus_day date;
alter table public.characters add column if not exists focus_used int not null default 0;

-- how many of p_k sessions are focused (uses up today's allowance); rank must be Chunin
create or replace function public.focus_take(p_uid uuid, p_k int) returns int
language plpgsql security definer set search_path to '' as $$
declare c public.characters; v_used int; v_f int;
begin
  if p_k < 1 then return 0; end if;
  select * into c from public.characters where user_id = p_uid for update;
  if not found or public.rank_index(c.rank) <> 2 then return 0; end if;
  v_used := case when c.focus_day = current_date then c.focus_used else 0 end;
  v_f := least(p_k, greatest(0, 20 - v_used));
  update public.characters set focus_day = current_date, focus_used = v_used + v_f where user_id = p_uid;
  return v_f;
end $$;
revoke all on function public.focus_take(uuid, int) from public, anon, authenticated;

create or replace function public.train_stat(p_stat text, p_times integer default 1) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare c public.characters; e int; cur int; cap int; prog int; n int; gained int := 0; v_step int; v_x jsonb; v_k int; v_f int;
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
  v_k := (public.energy_now(c) - e) / 10;
  v_f := public.focus_take(c.user_id, v_k);
  v_x := public.grant_xp(c.user_id, (v_k + 3 * v_f) * public.training_xp(c.level));
  return public.get_me() || jsonb_build_object('gained', gained, 'xp_gain', v_x, 'focused', v_f);
end $$;

create or replace function public.train_jutsu(p_move text, p_times integer default 1) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare c public.characters; e int; mv public.moves; g jsonb; n int; v_x jsonb; v_f int;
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
  v_f := public.focus_take(c.user_id, n);
  v_x := public.grant_xp(c.user_id, (n + 3 * v_f) * public.training_xp(c.level));
  return public.get_me() || jsonb_build_object('trained', g, 'xp_gain', v_x, 'focused', v_f);
end $$;

-- the game shows how many focused sessions are left today (Chunin only)
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.get_me'::regproc);
  if d not like '%focus_left%' then
    o := d;
    d := replace(d, '''heal_level'', c.heal_level,', '''focus_left'', case when public.rank_index(c.rank) = 2 then greatest(0, 20 - case when c.focus_day = current_date then c.focus_used else 0 end) else null end, ''heal_level'', c.heal_level,');
    if d = o then raise exception 'p121: get_me did not match'; end if;
    execute d;
  end if;
end $$;
