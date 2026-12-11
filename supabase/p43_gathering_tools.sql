-- v0.23.0 (12 Dec 2026): gathering tools and rare finds. Backlog item "Develop gathering and crafting further"
-- (CEO, 10 Dec 2026), first stage.
-- Each gathering place has a tool (Mine: Pickaxe, Hunting Grounds: Snare Kit, Herb Garden: Herb Sickle) with 3 levels.
-- Level 1: +1 material a trip. Level 2: +1 and better rare finds. Level 3: +2.
-- Rare finds (3% a trip, +4% per tool level): the haul is doubled and you also find 1 material of the next tier.
-- Tools and rare finds only apply to full-reward trips (the first 12 a day). Safe to run twice.

alter table public.characters add column if not exists tools jsonb not null default '{}'::jsonb;

-- the upgrade price for a tool level: ryo and 10 of that spot's material of the matching tier
create or replace function public.tool_cost(p_spot text, p_level int) returns jsonb language sql immutable set search_path to ''
as $f$ select case when p_level between 1 and 3 and p_spot in ('mine', 'hunt', 'garden') then jsonb_build_object(
    'ryo', (array[400, 1500, 5000])[p_level], 'rank', (array[0, 2, 3])[p_level], 'qty', 10,
    'mat', (case p_spot when 'mine' then array['iron_ore', 'steel_ore', 'chakra_ore'] when 'hunt' then array['leather', 'hide', 'thunder_hide'] else array['herb', 'blossom', 'moonpetal'] end)[p_level])
  else null end $f$;

create or replace function public.tool_next_mat(p_mat text) returns text language sql immutable set search_path to ''
as $f$ select case p_mat when 'iron_ore' then 'steel_ore' when 'steel_ore' then 'chakra_ore' when 'leather' then 'hide' when 'hide' then 'thunder_hide'
  when 'herb' then 'blossom' when 'blossom' then 'moonpetal' else null end $f$;

create or replace function public.tool_upgrade(p_spot text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; lv int; cost jsonb; have int;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  lv := coalesce((c.tools->>p_spot)::int, 0) + 1;
  cost := public.tool_cost(p_spot, lv);
  if cost is null then raise exception 'That tool is already at its best.'; end if;
  if public.rank_index(c.rank) < (cost->>'rank')::int then raise exception 'Only a % or higher can use a level % tool.', case (cost->>'rank')::int when 2 then 'Chunin' else 'Jonin' end, lv; end if;
  if c.ryo < (cost->>'ryo')::int then raise exception 'Not enough ryo.'; end if;
  have := coalesce((c.materials->>(cost->>'mat'))::int, 0);
  if have < (cost->>'qty')::int then raise exception 'You need % more of that material.', (cost->>'qty')::int - have; end if;
  update public.characters set ryo = ryo - (cost->>'ryo')::int, materials = public.mat_add(materials, cost->>'mat', -(cost->>'qty')::int),
    tools = tools || jsonb_build_object(p_spot, lv) where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('tool_up', jsonb_build_object('spot', p_spot, 'level', lv));
end $f$;
revoke all on function public.tool_upgrade(text) from public, anon;
grant execute on function public.tool_upgrade(text) to authenticated;

-- gather_collect: tool bonus and rare finds on full-reward trips
do $$
declare d text := pg_get_functiondef('public.gather_collect'::regproc); o text;
begin
  if d like '%tool_next_mat%' then return; end if;
  o := d;
  d := replace(d, 'n int; x int; reduced boolean;', 'n int; x int; reduced boolean; tl int := 0; rare boolean := false; nx text;');
  d := replace(d, 'if reduced then n := greatest(1, round(n * 0.2)::int); end if;',
    'if reduced then n := greatest(1, round(n * 0.2)::int); end if;
  if not reduced then
    tl := least(3, greatest(0, coalesce((c.tools->>a.spot)::int, 0)));
    n := n + (array[0, 1, 1, 2])[tl + 1];
    if random() < 0.03 + 0.04 * tl then rare := true; n := n * 2; nx := public.tool_next_mat(a.mat); end if;
  end if;');
  d := replace(d, 'if got ? coalesce(a.extra, ''-'') then c.materials := public.mat_add(c.materials, a.extra, 1); end if;',
    'if got ? coalesce(a.extra, ''-'') then c.materials := public.mat_add(c.materials, a.extra, 1); end if;
  if nx is not null then got := got || jsonb_build_object(nx, coalesce((got->>nx)::int, 0) + 1); c.materials := public.mat_add(c.materials, nx, 1); end if;');
  d := replace(d, '''area'', a.name, ''reduced'', reduced,', '''area'', a.name, ''reduced'', reduced, ''rare'', rare,');
  if d = o or d not like '%tool_next_mat%' or d not like '%''rare'', rare%' then raise exception 'gather_collect did not match: nothing changed'; end if;
  execute d;
end $$;
