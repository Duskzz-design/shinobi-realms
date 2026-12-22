-- v0.51.2: the Forge may store up to 99 of each item (a fight still takes at most 10 of each kind; the engine caps that). Safe to run twice.
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.craft_item'::regproc);
  if d like '%> 10 then raise exception ''Your pouch holds 10%' then
    o := d;
    d := replace(d, 'have + r.qty * t > 10 then raise exception ''Your pouch holds 10 of each item (you have %).'', have;', 'have + r.qty * t > 99 then raise exception ''You can keep 99 of each item (you have %).'', have;');
    if d = o then raise exception 'p101: craft_item did not match'; end if;
    execute d;
  end if;
end $$;
