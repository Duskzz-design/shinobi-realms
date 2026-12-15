-- p59 (14-15 Dec 2026): the Hospital also heals plain lost health, not only the 15-minute injury.
-- Bug: after losing a lesson, exam or trial fight there is no injury but health is low; the Hospital said "good health".
-- Price: injury price (falls as the injury wears off) or the price of the missing health (Deluxe Ramen price x share missing), whichever is higher.
create or replace function public.heal_cost(c public.characters) returns int language sql stable as $$
  select greatest(
    case when c.injured_until is null or c.injured_until <= now() then 0
      else greatest(5, ceil((20 + c.level * 8) * extract(epoch from (c.injured_until - now())) / 900))::int end,
    case when public.hp_frac_now(c) >= 0.99 then 0
      else greatest(5, ceil((20 + c.level * 8) * (1 - public.hp_frac_now(c))))::int end) $$;

do $$ declare d text; o text; begin
  d := pg_get_functiondef('public.hospital_heal'::regproc); o := d;
  d := replace(d, 'You are not injured.', 'You are already in good health.');
  if d = o and position('already in good health' in d) = 0 then raise exception 'hospital_heal patch failed'; end if;
  execute d;
end $$;
