-- v0.39.0 (17 Dec 2026), backlog item 10 stage 3: two more crafted tonics (Swift Tonic, Mending Brew). Forge only. Safe to run twice.
insert into public.craft_recipes (id, kind, out_id, qty, mats, craft_level, min_rank, mins, fee, xp, sort) values
 ('r_tonic_swift', 'item', 'tonic_swift', 2, '{"hide":1,"blossom":2}'::jsonb, 8, 2, 0, 0, 18, 63),
 ('r_tonic_regen', 'item', 'tonic_regen', 2, '{"herb":3,"blossom":1}'::jsonb, 7, 2, 0, 0, 17, 64)
on conflict (id) do update set kind = excluded.kind, out_id = excluded.out_id, qty = excluded.qty, mats = excluded.mats, craft_level = excluded.craft_level,
  min_rank = excluded.min_rank, mins = excluded.mins, fee = excluded.fee, xp = excluded.xp, sort = excluded.sort;

create or replace function public.item_price(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case p_item when 'pill_heal' then 120 when 'pill_chakra' then 100 when 'smoke' then 150 when 'antidote' then 80
    when 'kunai' then 40 when 'shuriken' then 30 when 'kunai_x' then 160 when 'shuriken_w' then 110
    when 'pill_heal2' then 400 when 'pill_chakra2' then 350 when 'tonic_might' then 300 when 'tonic_iron' then 300 when 'tonic_eagle' then 350
    when 'tonic_swift' then 300 when 'tonic_regen' then 250 else null end $f$;
create or replace function public.item_rank(p_item text) returns int
 language sql immutable set search_path to ''
as $f$ select case when p_item in ('kunai_x', 'shuriken_w', 'tonic_might', 'tonic_iron', 'tonic_swift', 'tonic_regen') then 2 when p_item in ('pill_heal2', 'pill_chakra2', 'tonic_eagle') then 3 else 0 end $f$;

-- the Tool Shop must not sell the new tonics
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.buy_item'::regproc); o := d;
  if position('tonic_swift' in d) = 0 then
    d := replace(d, '''tonic_eagle''::text]', '''tonic_eagle''::text, ''tonic_swift''::text, ''tonic_regen''::text]');
    d := replace(d, '''tonic_eagle'')', '''tonic_eagle'', ''tonic_swift'', ''tonic_regen'')');
    if d = o then raise exception 'buy_item guard did not match'; end if;
    execute d;
  end if;
end $$;
