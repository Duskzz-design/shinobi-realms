-- v0.56.0 Endless Tower (Arena): climb ever-harder floors, one fight per floor, best floor goes on a board.
-- Safe to run twice.

-- the tower has its own kind of "mission" row so battles can point at it
alter table public.missions drop constraint if exists missions_kind_check;
alter table public.missions add constraint missions_kind_check check (kind = any (array['mission','exam','lesson','quest','boss','tower']));
insert into public.missions (id, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_look, xp, ryo, sort, kind, enemy_kit)
values ('tower', 'T', 'Endless Tower', 'Climb ever-harder floors.', 1, 1, 'Tower Guardian', 'ninja', 1, 1, 1, 1, '{}'::jsonb, 0, 0, 9999, 'tower', 'ninja')
on conflict (id) do nothing;

create table if not exists public.tower_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  best_floor int not null default 0,
  reached_at timestamptz not null default now());
alter table public.tower_progress enable row level security;
drop policy if exists tower_own_read on public.tower_progress;
create policy tower_own_read on public.tower_progress for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.tower_progress from anon, authenticated;

-- the foe on a floor: same maths for the server and for the board preview
create or replace function public.tower_foe(p_floor int) returns jsonb
language plpgsql immutable set search_path = '' as $f$
declare lv int := 3 + p_floor; boss boolean := p_floor % 10 = 0; hp numeric; atk numeric; kit text; el text; nm text;
  kits text[] := array['ninja','ranged','swordsman','ninja','ranged','swordsman','mistnin','cultist','stormcaller','alchemist','puppeteer','oracle'];
  els text[] := array['fire','wind','lightning','earth','water'];
  names text[] := array['Tower Scout','Tower Archer','Tower Blade','Tower Sentry','Tower Hunter','Tower Duelist','Mist Warden','Tower Cultist','Storm Warden','Tower Alchemist','Tower Puppeteer','Tower Oracle'];
  k int;
begin
  k := case when p_floor <= 9 then 1 + (p_floor % 3) else 1 + (p_floor % 12) end;
  kit := kits[k]; nm := names[k]; el := els[1 + (p_floor % 5)];
  hp := 2 * lv * lv + 25 * lv; atk := 0.85 * (20 + 0.1 * lv * lv + 2.2 * lv);
  if boss then hp := hp * 1.6; atk := atk * 1.15; nm := 'Guardian of Floor ' || p_floor; end if;
  return jsonb_build_object('floor', p_floor, 'level', lv, 'boss', boss, 'name', nm, 'kit', kit, 'element', el, 'hp', round(hp)::int, 'atk', round(atk)::int, 'def', lv,
    'look', jsonb_build_object('band', p_floor % 4, 'hair', p_floor % 5, 'skin', p_floor % 3, 'outfit', p_floor % 7, 'bandSpot', p_floor % 4, 'hairStyle', p_floor % 4));
end $f$;
grant execute on function public.tower_foe(int) to authenticated;

create or replace function public.start_tower() returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare c public.characters; best int; fl int; t jsonb; st jsonb; b public.battles;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid();
  if not found then raise exception 'Create a ninja first.'; end if;
  if public.rank_index(c.rank) < 1 then raise exception 'The Endless Tower is open to Genin and above.'; end if;
  select best_floor into best from public.tower_progress where user_id = c.user_id;
  fl := coalesce(best, 0) + 1; t := public.tower_foe(fl);
  update public.battles set status = 'fled', updated_at = now() where user_id = c.user_id and status = 'active';
  st := jsonb_build_object(
    'php', public.hp_start(c), 'pmax', public.max_hp(c), 'pst', public.max_stamina(c), 'pstmax', public.max_stamina(c),
    'pch', public.max_chakra(c), 'pchmax', public.max_chakra(c),
    'foe', jsonb_build_object('hp', t->'hp', 'atk', t->'atk', 'def', t->'def', 'kit', t->'kit', 'element', t->'element', 'level', t->'level'),
    'enemy', jsonb_build_object('name', t->'name', 'kind', 'ninja', 'level', t->'level', 'look', t->'look', 'element', t->'element'),
    'mission', jsonb_build_object('id', 'tower', 'name', 'Endless Tower: floor ' || fl, 'grade', 'T', 'xp', 0, 'ryo', 0,
      'description', case when (t->>'boss')::boolean then 'A Guardian blocks the stairs. Beat it to pass floor ' || fl || '.' else 'Floor ' || fl || '. Win to climb higher.' end),
    'tower', jsonb_build_object('floor', fl, 'boss', t->'boss'));
  insert into public.battles (user_id, mission_id, state) values (c.user_id, 'tower', st) returning * into b;
  return jsonb_build_object('id', b.id, 'status', b.status);
end $f$;
revoke all on function public.start_tower() from public, anon;
grant execute on function public.start_tower() to authenticated;

-- rewards for winning a floor (a floor pays once: your next fight is always the next floor up)
create or replace function public.tower_after(p_user uuid, p_t jsonb, p_win boolean) returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare c public.characters; f int := (p_t->>'floor')::int; best int; boss boolean := coalesce((p_t->>'boss')::boolean, false);
  xp_gain int; ryo_gain int; lv_before int; cap int;
begin
  select best_floor into best from public.tower_progress where user_id = p_user; best := coalesce(best, 0);
  if not p_win or f <> best + 1 then return jsonb_build_object('tower', true, 'won', p_win, 'floor', f, 'best', best); end if;
  select * into c from public.characters where user_id = p_user for update;
  xp_gain := 40 + 14 * f; ryo_gain := 25 + 6 * f;
  if boss then xp_gain := xp_gain * 3; ryo_gain := ryo_gain * 4; end if;
  xp_gain := round(xp_gain * public.xp_mult(c.rank))::int; ryo_gain := round(ryo_gain * public.ryo_mult())::int;
  lv_before := c.level; cap := public.level_cap(c.rank); c.xp := c.xp + xp_gain;
  while c.level < cap and c.xp >= public.xp_need(c.level) loop c.xp := c.xp - public.xp_need(c.level); c.level := c.level + 1; end loop;
  if c.level >= cap then c.xp := least(c.xp, public.xp_need(c.level)); end if;
  update public.characters set xp = c.xp, level = c.level, ryo = ryo + ryo_gain,
    energy = case when c.level > lv_before then 100 else energy end, energy_at = case when c.level > lv_before then now() else energy_at end
    where user_id = p_user;
  insert into public.tower_progress (user_id, best_floor, reached_at) values (p_user, f, now())
    on conflict (user_id) do update set best_floor = excluded.best_floor, reached_at = excluded.reached_at;
  return jsonb_build_object('tower', true, 'won', true, 'floor', f, 'best', f, 'boss', boss, 'xp', xp_gain, 'ryo', ryo_gain, 'level', c.level, 'leveled', c.level - lv_before,
    'capped', c.level >= cap, 'double', public.xp_mult(c.rank) > 1, 'double_ryo', public.ryo_mult() > 1, 'drops', public.fight_drops(p_user, 'ninja', 3 + f));
end $f$;
revoke all on function public.tower_after(uuid, jsonb, boolean) from public, anon, authenticated;

-- top climbers, plus my own place and what waits on my next floor
create or replace function public.tower_board() returns jsonb
language plpgsql stable security definer set search_path = '' as $f$
declare rows jsonb; mine jsonb; best int; nxt jsonb;
begin
  with r as (select p.*, rank() over (order by p.best_floor desc, p.reached_at asc) pl from public.tower_progress p where p.best_floor > 0)
  select coalesce(jsonb_agg(jsonb_build_object('place', r.pl, 'floor', r.best_floor, 'name', c.name, 'village', c.village, 'level', c.level, 'rank', c.rank, 'look', c.appearance, 'me', r.user_id = auth.uid()) order by r.pl, c.name), '[]'::jsonb)
    into rows from r join public.characters c on c.user_id = r.user_id where r.pl <= 20;
  with r as (select p.*, rank() over (order by p.best_floor desc, p.reached_at asc) pl from public.tower_progress p where p.best_floor > 0)
  select jsonb_build_object('place', pl, 'floor', best_floor) into mine from r where user_id = auth.uid();
  select best_floor into best from public.tower_progress where user_id = auth.uid();
  nxt := public.tower_foe(coalesce(best, 0) + 1);
  return jsonb_build_object('rows', rows, 'me', mine, 'best', coalesce(best, 0), 'next', jsonb_build_object('floor', nxt->'floor', 'level', nxt->'level', 'boss', nxt->'boss', 'name', nxt->'name', 'element', nxt->'element'));
end $f$;
revoke all on function public.tower_board() from public, anon;
grant execute on function public.tower_board() to authenticated;

-- hook the tower into the end of a fight
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.battle_finish'::regproc);
  if d not like '%tower_after%' then
    o := d;
    d := replace(d, '  elsif p_win and st ? ''exam'' then', '  elsif st ? ''tower'' then
    result := public.tower_after(c.user_id, st->''tower'', p_win);
  elsif p_win and st ? ''exam'' then');
    if d = o then raise exception 'p110: battle_finish did not match'; end if;
    execute d;
  end if;
end $$;
