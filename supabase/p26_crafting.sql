-- v0.18.0 (CEO, 7 Dec 2026): crafting.
-- Gather materials on 2-minute trips to the Mine, Hunting Grounds and Herb Garden (12 full trips a day, then 20%),
-- and from won fights (full-reward missions, quests and boss raids). Make consumables at once and weapons and armour
-- over time at the Forge. A crafting level (1-20) rises with every trip and craft and unlocks better recipes.
-- Materials and crafted gear can be sold at the Auction House. The numbers come from js/crafting.js
-- (rows below printed by `node tools/crafting_sql.mjs`).

alter table public.characters add column if not exists materials jsonb not null default '{}'::jsonb;
alter table public.characters add column if not exists craft_xp int not null default 0;
alter table public.characters add column if not exists gather jsonb;          -- trip under way: {area, ends_at}
alter table public.characters add column if not exists gather_day date;
alter table public.characters add column if not exists gather_trips int not null default 0;
alter table public.characters add column if not exists forge jsonb;           -- gear being made: {recipe, out, ready_at}

create table if not exists public.craft_materials (id text primary key, name text not null, tier int not null);
create table if not exists public.craft_areas (id text primary key, spot text not null, name text not null, min_rank int not null default 0,
  mat text not null references public.craft_materials(id), lo int not null, hi int not null, extra text references public.craft_materials(id), chance numeric not null default 0, xp int not null);
create table if not exists public.craft_recipes (id text primary key, kind text not null check (kind in ('item', 'gear')), out_id text not null, qty int not null default 1,
  mats jsonb not null, craft_level int not null default 1, min_rank int not null default 0, mins int not null default 0, fee int not null default 0, xp int not null, sort int not null default 0);
alter table public.craft_materials enable row level security; alter table public.craft_areas enable row level security; alter table public.craft_recipes enable row level security;
drop policy if exists "read" on public.craft_materials; create policy "read" on public.craft_materials for select using (true);
drop policy if exists "read" on public.craft_areas; create policy "read" on public.craft_areas for select using (true);
drop policy if exists "read" on public.craft_recipes; create policy "read" on public.craft_recipes for select using (true);

insert into public.craft_materials (id, name, tier) values
 ('iron_ore', 'Iron Ore', 1),
 ('leather', 'Leather', 1),
 ('herb', 'Healing Herb', 1),
 ('steel_ore', 'Black Steel Ore', 2),
 ('hide', 'Tough Hide', 2),
 ('blossom', 'Chakra Blossom', 2),
 ('chakra_ore', 'Chakra Ore', 3),
 ('thunder_hide', 'Thunder Hide', 3),
 ('moonpetal', 'Moonpetal', 3),
 ('blast_powder', 'Blast Powder', 2)
on conflict (id) do update set name = excluded.name, tier = excluded.tier;
insert into public.craft_areas (id, spot, name, min_rank, mat, lo, hi, extra, chance, xp) values
 ('mine1', 'mine', 'Village Mine', 0, 'iron_ore', 2, 4, null, 0, 5),
 ('mine2', 'mine', 'Deep Mine', 2, 'steel_ore', 2, 3, 'blast_powder', 0.25, 8),
 ('mine3', 'mine', 'Chakra Caverns', 3, 'chakra_ore', 2, 3, null, 0, 12),
 ('hunt1', 'hunt', 'Forest Edge', 0, 'leather', 2, 4, null, 0, 5),
 ('hunt2', 'hunt', 'Boar Ridge', 2, 'hide', 2, 3, null, 0, 8),
 ('hunt3', 'hunt', 'Storm Peaks', 3, 'thunder_hide', 2, 3, null, 0, 12),
 ('garden1', 'garden', 'Herb Beds', 0, 'herb', 3, 5, null, 0, 5),
 ('garden2', 'garden', 'Blossom Terrace', 2, 'blossom', 2, 3, null, 0, 8),
 ('garden3', 'garden', 'Moon Garden', 3, 'moonpetal', 2, 3, null, 0, 12)
on conflict (id) do update set spot = excluded.spot, name = excluded.name, min_rank = excluded.min_rank, mat = excluded.mat, lo = excluded.lo, hi = excluded.hi, extra = excluded.extra, chance = excluded.chance, xp = excluded.xp;
insert into public.craft_recipes (id, kind, out_id, qty, mats, craft_level, min_rank, mins, fee, xp, sort) values
 ('r_kunai', 'item', 'kunai', 5, '{"iron_ore":2}'::jsonb, 1, 0, 0, 0, 6, 1),
 ('r_shuriken', 'item', 'shuriken', 5, '{"iron_ore":2}'::jsonb, 1, 0, 0, 0, 6, 2),
 ('r_pill_heal', 'item', 'pill_heal', 2, '{"herb":3}'::jsonb, 2, 0, 0, 0, 8, 3),
 ('r_antidote', 'item', 'antidote', 2, '{"herb":2,"leather":1}'::jsonb, 2, 0, 0, 0, 8, 4),
 ('r_pill_chakra', 'item', 'pill_chakra', 2, '{"herb":4}'::jsonb, 3, 0, 0, 0, 8, 5),
 ('r_smoke', 'item', 'smoke', 2, '{"herb":2,"blast_powder":1}'::jsonb, 4, 0, 0, 0, 10, 6),
 ('r_kunai_x', 'item', 'kunai_x', 3, '{"steel_ore":2,"blast_powder":2}'::jsonb, 8, 2, 0, 0, 18, 7),
 ('r_shuriken_w', 'item', 'shuriken_w', 2, '{"steel_ore":3}'::jsonb, 8, 2, 0, 0, 18, 8),
 ('r_pill_heal2', 'item', 'pill_heal2', 2, '{"moonpetal":2,"blossom":2}'::jsonb, 15, 3, 0, 0, 30, 9),
 ('r_pill_chakra2', 'item', 'pill_chakra2', 2, '{"moonpetal":2,"blossom":3}'::jsonb, 15, 3, 0, 0, 30, 10),
 ('r_leather_head', 'gear', 'leather_head', 1, '{"leather":5,"iron_ore":2}'::jsonb, 3, 1, 5, 60, 30, 11),
 ('r_leather_chest', 'gear', 'leather_chest', 1, '{"leather":8,"iron_ore":4}'::jsonb, 3, 1, 5, 120, 48, 12),
 ('r_leather_arms', 'gear', 'leather_arms', 1, '{"leather":5,"iron_ore":2}'::jsonb, 3, 1, 5, 60, 30, 13),
 ('r_leather_legs', 'gear', 'leather_legs', 1, '{"leather":5,"iron_ore":2}'::jsonb, 3, 1, 5, 60, 30, 14),
 ('r_leather_weapon', 'gear', 'kodachi', 1, '{"iron_ore":10,"leather":2}'::jsonb, 5, 1, 5, 150, 50, 15),
 ('r_steel_head', 'gear', 'steel_head', 1, '{"steel_ore":5,"hide":3}'::jsonb, 10, 2, 15, 250, 90, 16),
 ('r_steel_chest', 'gear', 'steel_chest', 1, '{"steel_ore":8,"hide":5}'::jsonb, 10, 2, 15, 500, 144, 17),
 ('r_steel_arms', 'gear', 'steel_arms', 1, '{"steel_ore":5,"hide":3}'::jsonb, 10, 2, 15, 250, 90, 18),
 ('r_steel_legs', 'gear', 'steel_legs', 1, '{"steel_ore":5,"hide":3}'::jsonb, 10, 2, 15, 250, 90, 19),
 ('r_steel_weapon', 'gear', 'steel_katana', 1, '{"steel_ore":12,"hide":3}'::jsonb, 12, 2, 15, 800, 150, 20),
 ('r_chakra_head', 'gear', 'chakra_head', 1, '{"chakra_ore":5,"thunder_hide":3,"moonpetal":1}'::jsonb, 16, 3, 30, 800, 220, 21),
 ('r_chakra_chest', 'gear', 'chakra_chest', 1, '{"chakra_ore":8,"thunder_hide":5,"moonpetal":2}'::jsonb, 16, 3, 30, 1600, 352, 22),
 ('r_chakra_arms', 'gear', 'chakra_arms', 1, '{"chakra_ore":5,"thunder_hide":3,"moonpetal":1}'::jsonb, 16, 3, 30, 800, 220, 23),
 ('r_chakra_legs', 'gear', 'chakra_legs', 1, '{"chakra_ore":5,"thunder_hide":3,"moonpetal":1}'::jsonb, 16, 3, 30, 800, 220, 24),
 ('r_chakra_weapon', 'gear', 'chakra_blade', 1, '{"chakra_ore":14,"thunder_hide":3,"moonpetal":2}'::jsonb, 18, 3, 30, 2500, 400, 25)
on conflict (id) do update set kind = excluded.kind, out_id = excluded.out_id, qty = excluded.qty, mats = excluded.mats, craft_level = excluded.craft_level, min_rank = excluded.min_rank, mins = excluded.mins, fee = excluded.fee, xp = excluded.xp, sort = excluded.sort;

-- crafted gear joins the gear list (no shop price: made at the Forge, or bought from other players)
insert into public.gear_catalog (id, slot, tier, price, boss) values
 ('leather_head', 'head', 'crafted', null, null), ('leather_chest', 'chest', 'crafted', null, null), ('leather_arms', 'arms', 'crafted', null, null), ('leather_legs', 'legs', 'crafted', null, null),
 ('steel_head', 'head', 'crafted', null, null), ('steel_chest', 'chest', 'crafted', null, null), ('steel_arms', 'arms', 'crafted', null, null), ('steel_legs', 'legs', 'crafted', null, null),
 ('chakra_head', 'head', 'crafted', null, null), ('chakra_chest', 'chest', 'crafted', null, null), ('chakra_arms', 'arms', 'crafted', null, null), ('chakra_legs', 'legs', 'crafted', null, null),
 ('kodachi', 'weapon', 'crafted', null, null), ('steel_katana', 'weapon', 'crafted', null, null), ('chakra_blade', 'weapon', 'crafted', null, null)
on conflict (id) do nothing;

-- ---------- helpers ----------
create or replace function public.craft_level(p_xp int) returns int
 language plpgsql immutable set search_path to ''
as $f$ declare lv int := 1; left_xp int := coalesce(p_xp, 0);
begin while lv < 20 and left_xp >= 40 * lv loop left_xp := left_xp - 40 * lv; lv := lv + 1; end loop; return lv; end $f$;

create or replace function public.craft_info(p_xp int) returns jsonb
 language plpgsql immutable set search_path to ''
as $f$ declare lv int := 1; left_xp int := coalesce(p_xp, 0);
begin while lv < 20 and left_xp >= 40 * lv loop left_xp := left_xp - 40 * lv; lv := lv + 1; end loop;
  return jsonb_build_object('level', lv, 'into', left_xp, 'need', case when lv < 20 then 40 * lv else 0 end); end $f$;

-- add n of a material to a bag (at most 999 of each)
create or replace function public.mat_add(p_bag jsonb, p_id text, p_n int) returns jsonb
 language sql immutable set search_path to ''
as $f$ select coalesce(p_bag, '{}'::jsonb) || jsonb_build_object(p_id, least(999, coalesce((p_bag->>p_id)::int, 0) + p_n)) $f$;

-- pay a recipe's materials p_times over; raises if short
create or replace function public.mat_pay(p_bag jsonb, p_mats jsonb, p_times int) returns jsonb
 language plpgsql stable set search_path to ''
as $f$ declare k text; n int; have int; bag jsonb := coalesce(p_bag, '{}'::jsonb);
begin
  for k, n in select key, value::int from jsonb_each_text(p_mats) loop
    have := coalesce((bag->>k)::int, 0);
    if have < n * p_times then raise exception 'Not enough %: you have %, need %.', (select m.name from public.craft_materials m where m.id = k), have, n * p_times; end if;
    bag := bag || jsonb_build_object(k, have - n * p_times);
  end loop;
  return bag;
end $f$;

-- ---------- gathering ----------
create or replace function public.gather_collect() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; a public.craft_areas; got jsonb := '{}'::jsonb; n int; x int; reduced boolean; d date := public.london_day(now());
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if c.gather is null then raise exception 'You are not on a gathering trip.'; end if;
  if (c.gather->>'ends_at')::timestamptz > now() then raise exception 'Still out gathering. Back in % seconds.', ceil(extract(epoch from ((c.gather->>'ends_at')::timestamptz - now())))::int; end if;
  select * into a from public.craft_areas where id = c.gather->>'area';
  if c.gather_day is distinct from d then c.gather_trips := 0; end if;
  c.gather_trips := c.gather_trips + 1; reduced := c.gather_trips > 12;
  n := a.lo + floor(random() * (a.hi - a.lo + 1))::int;
  if reduced then n := greatest(1, round(n * 0.2)::int); end if;
  got := jsonb_build_object(a.mat, n);
  if a.extra is not null and not reduced and random() < a.chance then got := got || jsonb_build_object(a.extra, 1); end if;
  c.materials := public.mat_add(c.materials, a.mat, n);
  if got ? coalesce(a.extra, '-') then c.materials := public.mat_add(c.materials, a.extra, 1); end if;
  x := case when reduced then greatest(1, round(a.xp * 0.2)::int) else a.xp end;
  update public.characters set materials = c.materials, craft_xp = craft_xp + x, gather = null, gather_day = d, gather_trips = c.gather_trips where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('gathered', got, 'craft_xp', x, 'area', a.name, 'reduced', reduced,
    'craft_up', public.craft_level(c.craft_xp + x) > public.craft_level(c.craft_xp));
end $f$;

create or replace function public.gather_start(p_area text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; a public.craft_areas; back jsonb := '{}'::jsonb;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid();
  if not found then raise exception 'Create a ninja first.'; end if;
  select * into a from public.craft_areas where id = p_area;
  if not found then raise exception 'Unknown place.'; end if;
  if public.rank_index(c.rank) < a.min_rank then raise exception 'Only a % or higher may gather at the %.', case a.min_rank when 2 then 'Chunin' when 3 then 'Jonin' else 'Genin' end, a.name; end if;
  if c.gather is not null then
    if (c.gather->>'ends_at')::timestamptz > now() then raise exception 'You are already out gathering.'; end if;
    back := public.gather_collect(); -- bring the last trip home first
  end if;
  update public.characters set gather = jsonb_build_object('area', a.id, 'ends_at', now() + interval '120 seconds') where user_id = c.user_id;
  return public.get_me() || case when back ? 'gathered' then jsonb_build_object('gathered', back->'gathered', 'craft_xp', back->'craft_xp', 'area', back->'area', 'craft_up', back->'craft_up') else '{}'::jsonb end;
end $f$;

-- ---------- crafting ----------
create or replace function public.craft_item(p_recipe text, p_times int default 1) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; r public.craft_recipes; t int := least(10, greatest(1, coalesce(p_times, 1))); have int; x int;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  select * into r from public.craft_recipes where id = p_recipe and kind = 'item';
  if not found then raise exception 'Unknown recipe.'; end if;
  if public.rank_index(c.rank) < r.min_rank then raise exception 'That recipe is for % and above.', case r.min_rank when 2 then 'Chunin' when 3 then 'Jonin' else 'Genin' end; end if;
  if public.craft_level(c.craft_xp) < r.craft_level then raise exception 'You need crafting level % for that.', r.craft_level; end if;
  have := coalesce((c.items->>r.out_id)::int, 0);
  if have + r.qty * t > 10 then raise exception 'Your pouch holds 10 of each item (you have %).', have; end if;
  c.materials := public.mat_pay(c.materials, r.mats, t);
  x := r.xp * t;
  update public.characters set materials = c.materials, items = items || jsonb_build_object(r.out_id, have + r.qty * t), craft_xp = craft_xp + x where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('made', jsonb_build_object('id', r.out_id, 'qty', r.qty * t), 'craft_xp', x,
    'craft_up', public.craft_level(c.craft_xp + x) > public.craft_level(c.craft_xp));
end $f$;

create or replace function public.forge_collect() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; r public.craft_recipes;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if c.forge is null then raise exception 'Nothing is on the anvil.'; end if;
  if (c.forge->>'ready_at')::timestamptz > now() then raise exception 'Not ready yet. % minutes to go.', ceil(extract(epoch from ((c.forge->>'ready_at')::timestamptz - now())) / 60)::int; end if;
  select * into r from public.craft_recipes where id = c.forge->>'recipe';
  update public.characters set owned_gear = owned_gear || to_jsonb(r.out_id), craft_xp = craft_xp + r.xp, forge = null where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('forged', r.out_id, 'craft_xp', r.xp, 'craft_up', public.craft_level(c.craft_xp + r.xp) > public.craft_level(c.craft_xp));
end $f$;

create or replace function public.forge_start(p_recipe text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; r public.craft_recipes;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  select * into r from public.craft_recipes where id = p_recipe and kind = 'gear';
  if not found then raise exception 'Unknown recipe.'; end if;
  if c.forge is not null then raise exception 'The anvil is busy. Collect what is on it first.'; end if;
  if public.rank_index(c.rank) < r.min_rank then raise exception 'That recipe is for % and above.', case r.min_rank when 2 then 'Chunin' when 3 then 'Jonin' else 'Genin' end; end if;
  if public.craft_level(c.craft_xp) < r.craft_level then raise exception 'You need crafting level % for that.', r.craft_level; end if;
  if c.ryo < r.fee then raise exception 'The smith''s fee is % ryo.', r.fee; end if;
  c.materials := public.mat_pay(c.materials, r.mats, 1);
  update public.characters set materials = c.materials, ryo = ryo - r.fee,
    forge = jsonb_build_object('recipe', r.id, 'out', r.out_id, 'ready_at', now() + make_interval(mins => r.mins)) where user_id = c.user_id;
  return public.get_me();
end $f$;

-- ---------- materials from fights ----------
-- missions and quests: family by enemy kind, tier by enemy level; enemy ninja may also carry Blast Powder
create or replace function public.fight_drops(p_user uuid, p_kind text, p_level int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare tier int := case when p_level < 16 then 1 when p_level < 30 then 2 else 3 end; fam text; mat text; n int; got jsonb := '{}'::jsonb; bag jsonb;
begin
  select materials into bag from public.characters where user_id = p_user;
  fam := case when p_kind = 'beast_snake' then 'garden' when p_kind like 'beast%' then 'hunt' else 'mine' end;
  mat := (case fam when 'mine' then array['iron_ore', 'steel_ore', 'chakra_ore'] when 'hunt' then array['leather', 'hide', 'thunder_hide'] else array['herb', 'blossom', 'moonpetal'] end)[tier];
  if random() < 0.7 then n := case when tier = 1 then 2 + floor(random() * 2)::int else 1 + floor(random() * 2)::int end; got := jsonb_build_object(mat, n); bag := public.mat_add(bag, mat, n); end if;
  if fam = 'mine' and random() < 0.3 then got := got || jsonb_build_object('blast_powder', 1); bag := public.mat_add(bag, 'blast_powder', 1); end if;
  update public.characters set materials = bag where user_id = p_user;
  return got;
end $f$;
revoke all on function public.fight_drops(uuid, text, int) from public, anon, authenticated;

-- boss raids: a bundle of ore and hide at the winner's tier, and often Blast Powder
create or replace function public.raid_drops(p_user uuid, p_level int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare tier int := case when p_level < 15 then 1 when p_level < 30 then 2 else 3 end; got jsonb := '{}'::jsonb; bag jsonb; ore text; skin text; n1 int := 2 + floor(random() * 3)::int; n2 int := 2 + floor(random() * 3)::int;
begin
  select materials into bag from public.characters where user_id = p_user;
  ore := (array['iron_ore', 'steel_ore', 'chakra_ore'])[tier]; skin := (array['leather', 'hide', 'thunder_hide'])[tier];
  got := jsonb_build_object(ore, n1, skin, n2); bag := public.mat_add(public.mat_add(bag, ore, n1), skin, n2);
  if random() < 0.5 then got := got || jsonb_build_object('blast_powder', 1); bag := public.mat_add(bag, 'blast_powder', 1); end if;
  update public.characters set materials = bag where user_id = p_user;
  return got;
end $f$;
revoke all on function public.raid_drops(uuid, int) from public, anon, authenticated;

-- ---------- crafted-only pills: known items with no shop sale ----------
create or replace function public.item_price(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case p_item when 'pill_heal' then 120 when 'pill_chakra' then 100 when 'smoke' then 150 when 'antidote' then 80
    when 'kunai' then 40 when 'shuriken' then 30 when 'kunai_x' then 160 when 'shuriken_w' then 110
    when 'pill_heal2' then 400 when 'pill_chakra2' then 350 else null end $f$;
create or replace function public.item_rank(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case when p_item in ('kunai_x', 'shuriken_w') then 2 when p_item in ('pill_heal2', 'pill_chakra2') then 3 else 0 end $f$;

do $$
declare d text; o text;
begin
  -- the Tool Shop does not sell crafted pills
  d := pg_get_functiondef('public.buy_item'::regproc); o := d;
  d := replace(d, 'if v_price is null then raise exception ''Unknown item.''; end if;',
    'if v_price is null then raise exception ''Unknown item.''; end if;
  if p_item in (''pill_heal2'', ''pill_chakra2'') then raise exception ''That pill is only made at the Forge.''; end if;');
  if d = o then raise exception 'buy_item did not match'; end if; execute d;

  -- drops from won missions (full reward) and quests
  d := pg_get_functiondef('public.battle_finish'::regproc); o := d;
  d := replace(d, 'if st ? ''quest'' then qa := public.quest_advance(c.user_id, st->''quest''); result := result || jsonb_build_object(''quest'', qa); end if;',
    'if st ? ''quest'' then qa := public.quest_advance(c.user_id, st->''quest''); result := result || jsonb_build_object(''quest'', qa); end if;
    if m.kind = ''quest'' or (m.kind = ''mission'' and c.mission_wins <= 10) then result := result || jsonb_build_object(''drops'', public.fight_drops(c.user_id, m.enemy_kind, m.enemy_level)); end if;');
  if d = o then raise exception 'battle_finish did not match'; end if; execute d;

  -- drops for each raid winner who still has a rewarded win today
  d := pg_get_functiondef('public.raid_finish'::regproc); o := d;
  d := replace(d, '''claims_left'', 2 - v_n,', '''claims_left'', 2 - v_n, ''drops'', public.raid_drops(uid, c.level),');
  if d = o then raise exception 'raid_finish did not match'; end if; execute d;

  -- get_me: crafting level and today's trips
  d := pg_get_functiondef('public.get_me'::regproc); o := d;
  d := replace(d, '''mission_limit'', 10,', '''mission_limit'', 10, ''craft'', public.craft_info(c.craft_xp), ''gather_today'', case when c.gather_day = public.london_day(now()) then c.gather_trips else 0 end, ''gather_limit'', 12,');
  if d = o then raise exception 'get_me did not match'; end if; execute d;

  -- Auction House: materials (up to 50 a listing), and crafted gear as well as boss gear
  d := pg_get_functiondef('public.market_list'::regproc); o := d;
  d := replace(d, 'if not exists (select 1 from public.gear_catalog where id = p_item and tier = ''boss'') then raise exception ''Only rare boss gear can be sold here.''; end if;',
    'if not exists (select 1 from public.gear_catalog where id = p_item and tier in (''boss'', ''crafted'')) then raise exception ''Only boss and crafted gear can be sold here.''; end if;');
  d := replace(d, '  else raise exception ''Unknown listing type.''; end if;',
    '  elsif p_kind = ''material'' then
    if not exists (select 1 from public.craft_materials where id = p_item) then raise exception ''Unknown material.''; end if;
    v_have := coalesce((c.materials->>p_item)::int, 0);
    if v_qty > 50 then raise exception ''List at most 50 at a time.''; end if;
    if v_have < v_qty then raise exception ''You only have % of those.'', v_have; end if;
    update public.characters set materials = materials || jsonb_build_object(p_item, v_have - v_qty) where user_id = c.user_id;
  else raise exception ''Unknown listing type.''; end if;');
  if d = o or d not like '%craft_materials%' or d not like '%''crafted''%' then raise exception 'market_list did not match'; end if; execute d;

  d := pg_get_functiondef('public.market_buy'::regproc); o := d;
  d := replace(d, '    update public.characters set ryo = ryo - l.price, owned_gear = owned_gear || to_jsonb(l.item_id) where user_id = c.user_id;
  else',
    '    update public.characters set ryo = ryo - l.price, owned_gear = owned_gear || to_jsonb(l.item_id) where user_id = c.user_id;
  elsif l.kind = ''material'' then
    update public.characters set ryo = ryo - l.price, materials = public.mat_add(materials, l.item_id, l.qty) where user_id = c.user_id;
  else');
  if d = o then raise exception 'market_buy did not match'; end if; execute d;

  for o in select unnest(array['public.market_cancel', 'public.market_expire']) loop
    d := pg_get_functiondef(o::regproc);
    d := regexp_replace(d, '(update public\.characters set owned_gear = owned_gear \|\| to_jsonb\(l\.item_id\) where user_id = l\.seller;)(\s+)else',
      '\1\2elsif l.kind = ''material'' then update public.characters set materials = public.mat_add(materials, l.item_id, l.qty) where user_id = l.seller;\2else');
    if d not like '%mat_add%' then raise exception '% did not match', o; end if;
    execute d;
  end loop;
end $$;

revoke all on function public.gather_start(text), public.gather_collect(), public.craft_item(text, int), public.forge_start(text), public.forge_collect() from public, anon;
grant execute on function public.gather_start(text), public.gather_collect(), public.craft_item(text, int), public.forge_start(text), public.forge_collect() to authenticated;

-- the Auction House accepts materials as a listing kind
alter table public.market_listings drop constraint if exists market_listings_kind_check;
alter table public.market_listings add constraint market_listings_kind_check check (kind in ('item', 'gear', 'material'));
