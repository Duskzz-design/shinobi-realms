-- v0.34.0 (16 Dec 2026), backlog item 10 stage 2: three crafted tonics (Tonic of Might, Iron Skin Tonic, Eagle Eye Tonic).
-- Made at the Forge only (the Tool Shop does not sell them). Rules live in js/engine.js; these are the catalog rows. Safe to run twice.
insert into public.craft_recipes (id, kind, out_id, qty, mats, craft_level, min_rank, mins, fee, xp, sort) values
 ('r_tonic_might', 'item', 'tonic_might', 2, '{"blossom":2,"herb":2}'::jsonb, 6, 2, 0, 0, 16, 60),
 ('r_tonic_iron', 'item', 'tonic_iron', 2, '{"hide":2,"herb":2}'::jsonb, 6, 2, 0, 0, 16, 61),
 ('r_tonic_eagle', 'item', 'tonic_eagle', 2, '{"moonpetal":2,"blossom":1}'::jsonb, 12, 3, 0, 0, 26, 62)
on conflict (id) do update set kind = excluded.kind, out_id = excluded.out_id, qty = excluded.qty, mats = excluded.mats, craft_level = excluded.craft_level,
  min_rank = excluded.min_rank, mins = excluded.mins, fee = excluded.fee, xp = excluded.xp, sort = excluded.sort;

-- known items (the price is the Auction House floor and marks the item as real): tonics are worth 300-350
create or replace function public.item_price(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case p_item when 'pill_heal' then 120 when 'pill_chakra' then 100 when 'smoke' then 150 when 'antidote' then 80
    when 'kunai' then 40 when 'shuriken' then 30 when 'kunai_x' then 160 when 'shuriken_w' then 110
    when 'pill_heal2' then 400 when 'pill_chakra2' then 350 when 'tonic_might' then 300 when 'tonic_iron' then 300 when 'tonic_eagle' then 350 else null end $f$;
create or replace function public.item_rank(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case when p_item in ('kunai_x', 'shuriken_w', 'tonic_might', 'tonic_iron') then 2 when p_item in ('pill_heal2', 'pill_chakra2', 'tonic_eagle') then 3 else 0 end $f$;

-- the Tool Shop must not sell tonics
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.buy_item'::regproc); o := d;
  if position('tonic_might' in d) = 0 then
    d := replace(d, 'p_item = ANY (ARRAY[''pill_heal2''::text, ''pill_chakra2''::text])', 'p_item = ANY (ARRAY[''pill_heal2''::text, ''pill_chakra2''::text, ''tonic_might''::text, ''tonic_iron''::text, ''tonic_eagle''::text])');
    d := replace(d, 'p_item in (''pill_heal2'', ''pill_chakra2'')', 'p_item in (''pill_heal2'', ''pill_chakra2'', ''tonic_might'', ''tonic_iron'', ''tonic_eagle'')');
    if d = o then raise exception 'buy_item guard did not match'; end if;
    execute d;
  end if;
end $$;
