-- p52 (v0.25.0, 13 Dec 2026): the Santa Claws Christmas quest line (CEO, 12 Dec 2026).
-- Three parts, open to every rank from Academy student to Jonin, 20 December 2026 to 6 January 2027:
--   1. Hunt down 3 helper elves (fights) to learn where Santa Claws is hiding.
--   2. Gather 8 cookies and 8 milk (short trips) and leave them out to lure him.
--   3. Fight Santa Claws (claw-fighting Santa ninja) for the limited-edition "2026 Edition Santa Hat".
-- Every fight is built from the player's own level (xmas_foe, same numbers as js/engine.js xmasFoe), so the line scales
-- from Academy to Jonin. Candy canes (red: energy refills 30% faster for 30 min; green: +25% XP for 30 min) drop from
-- the quest fights and, at 10%, from ordinary mission and quest wins during the festival. At most 20 of each are held.
-- Rewards: an elf pays what a regular mission at the player's level pays, Santa Claws four times that (before double XP and candy canes); ryo is 1x / 6x (20 + 8 x level).
-- Safe to run twice.

insert into public.game_events (id, starts, ends, note) values ('xmas_quest', '2026-12-20', '2027-01-06', 'Santa Claws Christmas quest line')
  on conflict (id) do update set starts = excluded.starts, ends = excluded.ends, note = excluded.note;

-- progress: {elves, cookies, milk, trip:{kind,ends_at}, offered, done, canes:{red,green}, xp_until}
alter table public.characters add column if not exists xmas jsonb not null default '{}'::jsonb;

-- the limited-edition hat (cosmetic head slot, wearable by everyone; never sold in the shop or the Auction House)
insert into public.gear_catalog (id, slot, tier, price, boss) values ('santa_hat_2026', 'head', 'event', null, 'xmas')
  on conflict (id) do update set slot = excluded.slot, tier = excluded.tier, boss = excluded.boss;

-- battle rows for the two kinds of fight (their stats here are placeholders: start_xmas builds the real ones)
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values
 ('xm1', 'quest', 'Q', 'Helper Elf', 'A helper elf of Santa Claws.', 1, 0, 'Helper Elf', 'ninja', 1, 100, 20, 1, 'elf', null, '{"hairStyle":1,"hair":3,"skin":2,"outfit":4,"band":2,"bandSpot":3}'::jsonb, true, 1, 1, 900),
 ('xm3', 'quest', 'Q', 'Santa Claws', 'The claw-fighting Santa ninja.', 1, 0, 'Santa Claws', 'ninja', 1, 300, 30, 3, 'santaclaws', 'water', '{"hairStyle":3,"hair":7,"skin":1,"outfit":3,"band":2,"bandSpot":3}'::jsonb, false, 1, 1, 901)
on conflict (id) do update set name = excluded.name, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged;

-- an enemy at this level (same table and factors as xmasFoe in js/engine.js: a regular mission enemy, times 0.7/0.95/0.95 for
-- an elf and 1.5/1.05/1.05 for Santa Claws)
create or replace function public.xmas_foe(p_level int, p_boss boolean) returns jsonb
 language plpgsql immutable set search_path to ''
as $f$
declare c numeric[] := array[[1,75,20,1,105],[2,102,20,2,135],[3,130,24,3,180],[4,143,30,4,225],[6,172,32,6,1639],[8,279,36,8,2186],[10,309,51,10,2732],[13,453,52,13,4098],[15,481,67,15,5508],
  [16,540,70,16,5508],[20,774,72,20,8568],[22,980,76,22,9486],[24,1300,90,24,10404],[26,1480,93,26,11016],[28,1820,112,28,11628],[30,2100,118,29,16607],[33,3282,160,32,20758],
  [38,4900,225,36,24712],[45,6300,300,43,27678],[48,7600,400,46,32620],[54,8400,430,51,31632],[60,10000,520,58,36000]];
  n int := array_length(c, 1); l int := greatest(1, least(60, coalesce(p_level, 1))); i int := 1; t numeric; fh numeric; fa numeric; fd numeric;
begin
  while i < n - 1 and c[i + 1][1] <= l loop i := i + 1; end loop;
  t := greatest(0, least(1, (l - c[i][1]) / (c[i + 1][1] - c[i][1])));
  if p_boss then fh := 1.5; fa := 1.05; fd := 1.05; else fh := 0.7; fa := 0.95; fd := 0.95; end if;
  return jsonb_build_object('hp', round((c[i][2] + (c[i + 1][2] - c[i][2]) * t) * fh)::int, 'atk', round((c[i][3] + (c[i + 1][3] - c[i][3]) * t) * fa)::int,
    'def', round((c[i][4] + (c[i + 1][4] - c[i][4]) * t) * fd)::int, 'level', case when p_boss then l + 1 else l end, 'kit', case when p_boss then 'santaclaws' else 'elf' end,
    'xp', round((c[i][5] + (c[i + 1][5] - c[i][5]) * t) * case when p_boss then 4 else 1 end)::int, 'ryo', (20 + 8 * l) * case when p_boss then 6 else 1 end);
end $f$;

create or replace function public.xmas_cap(p_n int) returns int language sql immutable set search_path to '' as $f$ select least(20, greatest(0, coalesce(p_n, 0))) $f$;

-- add candy canes to a character's pack (caller holds the row lock); returns the new xmas object
create or replace function public.xmas_add_canes(p_x jsonb, p_red int, p_green int) returns jsonb
 language sql immutable set search_path to ''
as $f$ select jsonb_set(coalesce(p_x, '{}'::jsonb), '{canes}', jsonb_build_object(
  'red', public.xmas_cap(coalesce((p_x->'canes'->>'red')::int, 0) + p_red), 'green', public.xmas_cap(coalesce((p_x->'canes'->>'green')::int, 0) + p_green))) $f$;

-- XP multiplier from a running green candy cane (1 or 1.25)
create or replace function public.xmas_xp(p_user uuid) returns numeric
 language sql stable security definer set search_path to ''
as $f$ select case when coalesce((select (xmas->>'xp_until')::timestamptz from public.characters where user_id = p_user), now() - interval '1 second') > now() then 1.25 else 1 end::numeric $f$;
create or replace function public.xp_cane(p_user uuid) returns numeric language sql stable security definer set search_path to '' as $f$ select public.xmas_xp(p_user) $f$;

-- what the quest screen shows
create or replace function public.xmas_info() returns jsonb
 language plpgsql stable security definer set search_path to ''
as $f$
declare c public.characters; x jsonb; ev public.game_events; part int;
begin
  select * into c from public.characters where user_id = auth.uid();
  if not found then return null; end if;
  x := coalesce(c.xmas, '{}'::jsonb);
  select * into ev from public.game_events where id = 'xmas_quest';
  part := case when coalesce((x->>'done')::boolean, false) then 4 when coalesce((x->>'offered')::boolean, false) then 3 when coalesce((x->>'elves')::int, 0) >= 3 then 2 else 1 end;
  return jsonb_build_object('active', public.event_on('xmas_quest'), 'now', now(), 'starts', ev.starts, 'ends', ev.ends, 'ends_at', ((ev.ends + 1)::timestamp at time zone 'Europe/London'),
    'part', part, 'elves', coalesce((x->>'elves')::int, 0), 'cookies', coalesce((x->>'cookies')::int, 0), 'milk', coalesce((x->>'milk')::int, 0), 'need', 8,
    'trip', x->'trip', 'done', coalesce((x->>'done')::boolean, false), 'canes', coalesce(x->'canes', '{}'::jsonb),
    'xp_secs', greatest(0, ceil(extract(epoch from (coalesce((x->>'xp_until')::timestamptz, now()) - now()))))::int,
    'regen_secs', greatest(0, ceil(extract(epoch from (coalesce(c.regen_until, now()) - now()))))::int, 'regen_boost', case when c.regen_until > now() then c.regen_boost else 0 end,
    'hat', c.owned_gear ? 'santa_hat_2026', 'level', c.level, 'foe', public.xmas_foe(c.level, part >= 3));
end $f$;

create or replace function public.xmas_need_event() returns void language plpgsql stable security definer set search_path to ''
as $f$ begin if not public.event_on('xmas_quest') then raise exception 'The Santa Claws quest is only open from 20 December to 6 January.'; end if; end $f$;

-- start a fight: p_what is 'elf' (part 1) or 'santa' (part 3)
create or replace function public.start_xmas(p_what text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; x jsonb; f jsonb; m public.missions; st jsonb; b public.battles; elves int; boss boolean := p_what = 'santa'; nm text; look jsonb;
begin
  perform public.assert_awake(auth.uid());
  perform public.xmas_need_event();
  select * into c from public.characters where user_id = auth.uid();
  if not found then raise exception 'Create a ninja first.'; end if;
  x := coalesce(c.xmas, '{}'::jsonb); elves := coalesce((x->>'elves')::int, 0);
  if p_what not in ('elf', 'santa') then raise exception 'Unknown fight.'; end if;
  if coalesce((x->>'done')::boolean, false) then raise exception 'You already beat Santa Claws this year!'; end if;
  if boss and not coalesce((x->>'offered')::boolean, false) then raise exception 'Santa Claws has not come out yet. Leave out the cookies and milk first.'; end if;
  if not boss and elves >= 3 then raise exception 'You found all three helper elves.'; end if;
  f := public.xmas_foe(c.level, boss);
  select * into m from public.missions where id = case when boss then 'xm3' else 'xm1' end;
  nm := case when boss then 'Santa Claws' else (array['Jingle', 'Tinsel', 'Nutmeg'])[elves + 1] || ' the Helper Elf' end;
  look := case when boss then m.enemy_look else (array['{"hairStyle":1,"hair":3,"skin":2,"outfit":4,"band":2,"bandSpot":3}', '{"hairStyle":2,"hair":5,"skin":0,"outfit":4,"band":2,"bandSpot":3}', '{"hairStyle":4,"hair":1,"skin":3,"outfit":4,"band":2,"bandSpot":3}'])[elves + 1]::jsonb end;
  update public.battles set status = 'fled', updated_at = now() where user_id = c.user_id and status = 'active';
  st := jsonb_build_object(
    'php', public.hp_start(c), 'pmax', public.max_hp(c), 'pst', public.max_stamina(c), 'pstmax', public.max_stamina(c), 'pch', public.max_chakra(c), 'pchmax', public.max_chakra(c),
    'foe', jsonb_build_object('hp', f->'hp', 'atk', f->'atk', 'def', f->'def', 'kit', f->>'kit', 'element', case when boss then 'water' else null end, 'level', f->'level'),
    'enemy', jsonb_build_object('name', nm, 'kind', 'ninja', 'level', f->'level', 'look', look, 'element', case when boss then 'water' else null end),
    'mission', jsonb_build_object('id', m.id, 'name', case when boss then 'Santa Claws' else 'Helper Elf Hunt' end, 'grade', 'Q', 'xp', 0, 'ryo', 0,
      'description', case when boss then 'Cookies and milk sit by the fire. A figure in red drops from the chimney, claws gleaming. "Ho. Ho. HO!"' else 'A helper elf is scurrying about with a sack of gifts. Catch it before it gets away!' end),
    'xmas', jsonb_build_object('what', p_what, 'n', elves + 1, 'xp', f->'xp', 'ryo', f->'ryo'));
  insert into public.battles (user_id, mission_id, state) values (c.user_id, m.id, st) returning * into b;
  return jsonb_build_object('id', b.id, 'status', b.status);
end $f$;

-- after a win in a Christmas fight: progress, canes and the hat
create or replace function public.xmas_after_win(p_user uuid, p_x jsonb) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; x jsonb; elves int; r int; g int; res jsonb;
begin
  select * into c from public.characters where user_id = p_user for update;
  x := coalesce(c.xmas, '{}'::jsonb); elves := coalesce((x->>'elves')::int, 0);
  if p_x->>'what' = 'elf' then
    if elves >= 3 then return jsonb_build_object('what', 'elf', 'elves', 3); end if;
    elves := elves + 1; r := case when random() < 0.5 then 1 else 0 end; g := 1 - r;
    x := public.xmas_add_canes(x || jsonb_build_object('elves', elves), r, g);
    update public.characters set xmas = x where user_id = p_user;
    return jsonb_build_object('what', 'elf', 'elves', elves, 'canes', jsonb_build_object('red', r, 'green', g));
  end if;
  if coalesce((x->>'done')::boolean, false) or not coalesce((x->>'offered')::boolean, false) then return jsonb_build_object('what', 'santa', 'repeat', true); end if;
  x := public.xmas_add_canes(x || jsonb_build_object('done', true), 3, 3);
  update public.characters set xmas = x,
    owned_gear = case when owned_gear ? 'santa_hat_2026' then owned_gear else coalesce(owned_gear, '[]'::jsonb) || to_jsonb('santa_hat_2026'::text) end,
    titles = case when coalesce(titles, '[]'::jsonb) ? 'Yuletide Hero' then titles else coalesce(titles, '[]'::jsonb) || to_jsonb('Yuletide Hero'::text) end
    where user_id = p_user;
  return jsonb_build_object('what', 'santa', 'hat', true, 'title', 'Yuletide Hero', 'canes', jsonb_build_object('red', 3, 'green', 3));
end $f$;
revoke all on function public.xmas_after_win(uuid, jsonb) from public, anon, authenticated;

-- a 10% chance of a candy cane from an ordinary mission or quest win during the festival
create or replace function public.xmas_cane_drop(p_user uuid) returns text
 language plpgsql security definer set search_path to ''
as $f$
declare k text; x jsonb;
begin
  if not public.event_on('xmas_quest') or random() >= 0.10 then return null; end if;
  k := case when random() < 0.5 then 'red' else 'green' end;
  select coalesce(xmas, '{}'::jsonb) into x from public.characters where user_id = p_user for update;
  x := public.xmas_add_canes(x, case when k = 'red' then 1 else 0 end, case when k = 'green' then 1 else 0 end);
  update public.characters set xmas = x where user_id = p_user;
  return k;
end $f$;
revoke all on function public.xmas_cane_drop(uuid) from public, anon, authenticated;

-- part 2: a 90 second trip for cookies or milk (3 to 4 each time; 8 of each are needed, at most 12 carried)
create or replace function public.xmas_gather(p_kind text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; x jsonb; k text; n int; got int := 0;
begin
  perform public.assert_awake(auth.uid());
  perform public.xmas_need_event();
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  x := coalesce(c.xmas, '{}'::jsonb);
  if coalesce((x->>'elves')::int, 0) < 3 then raise exception 'Find the three helper elves first.'; end if;
  if coalesce((x->>'offered')::boolean, false) then raise exception 'The treats are already out. Santa Claws is on his way!'; end if;
  -- bring back a finished trip first
  if x->'trip' is not null and x->'trip' <> 'null'::jsonb then
    k := x->'trip'->>'kind';
    if (x->'trip'->>'ends_at')::timestamptz > now() then raise exception 'You are already out. Back in % seconds.', ceil(extract(epoch from ((x->'trip'->>'ends_at')::timestamptz - now())))::int; end if;
    n := 3 + floor(random() * 2)::int; got := n;
    x := (x - 'trip') || jsonb_build_object(k, least(12, coalesce((x->>k)::int, 0) + n));
  end if;
  if p_kind is not null and p_kind <> '' then
    if p_kind not in ('cookies', 'milk') then raise exception 'Unknown trip.'; end if;
    x := x || jsonb_build_object('trip', jsonb_build_object('kind', p_kind, 'ends_at', now() + interval '90 seconds'));
  end if;
  update public.characters set xmas = x where user_id = c.user_id;
  return public.xmas_info() || jsonb_build_object('brought', case when got > 0 then jsonb_build_object('kind', k, 'n', got) else null end);
end $f$;

-- leave the cookies and milk out: Santa Claws comes out for the part 3 fight
create or replace function public.xmas_offer() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; x jsonb;
begin
  perform public.xmas_need_event();
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  x := coalesce(c.xmas, '{}'::jsonb);
  if coalesce((x->>'offered')::boolean, false) then raise exception 'The treats are already out.'; end if;
  if coalesce((x->>'cookies')::int, 0) < 8 or coalesce((x->>'milk')::int, 0) < 8 then raise exception 'You need 8 cookies and 8 milk.'; end if;
  x := x || jsonb_build_object('offered', true, 'cookies', (x->>'cookies')::int - 8, 'milk', (x->>'milk')::int - 8);
  update public.characters set xmas = x where user_id = c.user_id;
  return public.xmas_info();
end $f$;

-- eat a candy cane
create or replace function public.xmas_use_cane(p_kind text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; x jsonb; have int;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if p_kind not in ('red', 'green') then raise exception 'Unknown candy cane.'; end if;
  x := coalesce(c.xmas, '{}'::jsonb); have := coalesce((x->'canes'->>p_kind)::int, 0);
  if have < 1 then raise exception 'You have none of those.'; end if;
  if p_kind = 'red' then
    if c.regen_until > now() and coalesce(c.regen_boost, 0) > 0.3 then raise exception 'The tea you are drinking is stronger. Keep the candy cane for later.'; end if;
    update public.characters set energy = public.energy_now(c), energy_at = now(), regen_boost = 0.3, regen_until = now() + interval '30 minutes' where user_id = c.user_id;
  else
    x := x || jsonb_build_object('xp_until', greatest(now(), coalesce((x->>'xp_until')::timestamptz, now())) + interval '30 minutes');
  end if;
  x := jsonb_set(x, '{canes}', (coalesce(x->'canes', '{}'::jsonb)) || jsonb_build_object(p_kind, have - 1));
  update public.characters set xmas = x where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('xmas_info', public.xmas_info());
end $f$;

grant execute on function public.xmas_info() to authenticated;
grant execute on function public.start_xmas(text) to authenticated;
grant execute on function public.xmas_gather(text) to authenticated;
grant execute on function public.xmas_offer() to authenticated;
grant execute on function public.xmas_use_cane(text) to authenticated;
revoke all on function public.xmas_foe(int, boolean), public.xmas_cap(int), public.xmas_add_canes(jsonb, int, int), public.xmas_xp(uuid), public.xp_cane(uuid), public.xmas_need_event() from public, anon, authenticated;

-- XP from a green candy cane stacks on top of double XP; the fight result tells the screen when it was used
do $p$
declare d text; o text;
begin
  d := pg_get_functiondef('public.battle_finish'::regproc);
  if d not like '%xmas%' then
    o := d;
    d := replace(d, 'xp_gain := round(coalesce(xp_gain, 0) * public.xp_mult(c.rank))::int; c.xp := c.xp + xp_gain; c.ryo := c.ryo + ryo_gain;',
      'if st ? ''xmas'' then xp_gain := (st->''xmas''->>''xp'')::int; ryo_gain := (st->''xmas''->>''ryo'')::int; end if; xp_gain := round(coalesce(xp_gain, 0) * public.xp_mult(c.rank) * public.xp_cane(c.user_id))::int; c.xp := c.xp + xp_gain; c.ryo := c.ryo + ryo_gain;');
    if d = o then raise exception 'p52: battle_finish xp did not match'; end if;
    o := d;
    d := replace(d, 'if st ? ''quest'' then qa := public.quest_advance(c.user_id, st->''quest''); result := result || jsonb_build_object(''quest'', qa); end if;',
      'if st ? ''quest'' then qa := public.quest_advance(c.user_id, st->''quest''); result := result || jsonb_build_object(''quest'', qa); end if; if st ? ''xmas'' then result := result || jsonb_build_object(''xmas'', public.xmas_after_win(c.user_id, st->''xmas'')); elsif m.kind in (''mission'', ''quest'') then result := result || jsonb_build_object(''cane'', public.xmas_cane_drop(c.user_id)); end if;');
    if d = o then raise exception 'p52: battle_finish quest did not match'; end if;
    o := d;
    d := replace(d, 'public.fight_drops(c.user_id, m.enemy_kind, m.enemy_level)', 'public.fight_drops(c.user_id, m.enemy_kind, case when st ? ''xmas'' then c.level else m.enemy_level end)');
    if d = o then raise exception 'p52: battle_finish drops did not match'; end if;
    o := d;
    d := replace(d, '''double'', coalesce(xp_gain, 0) > 0 and public.xp_mult(c.rank) > 1)', '''double'', coalesce(xp_gain, 0) > 0 and public.xp_mult(c.rank) > 1, ''cane_xp'', coalesce(xp_gain, 0) > 0 and public.xp_cane(c.user_id) > 1)');
    if d = o then raise exception 'p52: battle_finish return did not match'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.grant_xp'::regproc);
  if d not like '%xp_cane%' then
    o := d;
    d := replace(d, 'p_xp := round(p_xp * public.xp_mult(c.rank))::int;', 'p_xp := round(p_xp * public.xp_mult(c.rank) * public.xp_cane(c.user_id))::int;');
    if d = o then raise exception 'p52: grant_xp did not match'; end if;
    execute d;
  end if;
end $p$;
