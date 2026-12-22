-- v0.50.1 crafting stage 2: Feather Dart and Resin Salve (Forge only, Chunin). Safe to run twice.
insert into public.craft_recipes (id, kind, out_id, qty, mats, craft_level, min_rank, mins, fee, xp, sort) values
 ('r_feather_dart', 'item', 'feather_dart', 4, '{"raven_feather":2,"iron_ore":3}'::jsonb, 9, 2, 0, 0, 20, 65),
 ('r_resin_salve', 'item', 'resin_salve', 2, '{"spirit_resin":2,"herb":2}'::jsonb, 10, 2, 0, 0, 22, 66)
on conflict (id) do update set kind = excluded.kind, out_id = excluded.out_id, qty = excluded.qty, mats = excluded.mats, craft_level = excluded.craft_level,
  min_rank = excluded.min_rank, mins = excluded.mins, fee = excluded.fee, xp = excluded.xp, sort = excluded.sort;

create or replace function public.item_price(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case p_item when 'pill_heal' then 120 when 'pill_chakra' then 100 when 'smoke' then 150 when 'antidote' then 80
    when 'kunai' then 40 when 'shuriken' then 30 when 'kunai_x' then 160 when 'shuriken_w' then 110
    when 'pill_heal2' then 400 when 'pill_chakra2' then 350 when 'tonic_might' then 300 when 'tonic_iron' then 300 when 'tonic_eagle' then 350
    when 'tonic_swift' then 300 when 'tonic_regen' then 250 when 'feather_dart' then 70 when 'resin_salve' then 280 else null end $f$;
create or replace function public.item_rank(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case when p_item in ('kunai_x', 'shuriken_w', 'tonic_might', 'tonic_iron', 'tonic_swift', 'tonic_regen', 'feather_dart', 'resin_salve') then 2 when p_item in ('pill_heal2', 'pill_chakra2', 'tonic_eagle') then 3 else 0 end $f$;

-- the Tool Shop must not sell the new crafted items
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.buy_item'::regproc); o := d;
  if position('feather_dart' in d) = 0 then
    d := replace(d, '''tonic_regen''::text]', '''tonic_regen''::text, ''feather_dart''::text, ''resin_salve''::text]');
    d := replace(d, '''tonic_regen'')', '''tonic_regen'', ''feather_dart'', ''resin_salve'')');
    if d = o then raise exception 'buy_item guard did not match'; end if;
    execute d;
  end if;
end $$;
