-- Second element (Chunin+) now takes about a month of steady casual play:
-- 3000 progress in total, at most 100 a day (one full energy bar a day), energy spent 1:1.
alter table public.characters add column if not exists element2_day int;
alter table public.characters add column if not exists element2_today int not null default 0;

-- Progress earned on the old 1000 scale counts 3x on the new 3000 scale (run once per row).
update public.characters set element2_prog = element2_prog * 3, element2_day = 0
 where element2 is null and element2_prog > 0 and element2_day is null;

create or replace function public.train_element(p_element text, p_times integer default 1)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare c public.characters; e int; n int; prog int; today int; day int;
begin
  perform public.assert_awake(auth.uid());
  perform public.assert_not_injured(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'No ninja.'; end if;
  if public.rank_index(c.rank) < 2 then raise exception 'You can learn a second element once you are a Chunin.'; end if;
  if c.element2 is not null then raise exception 'You already command two elements.'; end if;
  if p_element not in ('fire','wind','lightning','earth','water') or p_element = c.element then raise exception 'Choose a different element.'; end if;
  day := public.london_day(now());
  today := case when c.element2_day = day then c.element2_today else 0 end;
  if today >= 100 then raise exception 'You have trained this element enough for today. Come back tomorrow.'; end if;
  prog := case when c.element2_target = p_element then c.element2_prog else 0 end;
  e := public.energy_now(c);
  n := least(greatest(p_times, 1), e / 10, (100 - today) / 10, ceil((3000 - prog) / 10.0)::int);
  if n < 1 then raise exception 'Not enough energy. It refills over time.'; end if;
  prog := prog + n * 10;
  update public.characters set energy = e - n * 10, energy_at = now(), element2_target = p_element,
    element2_day = day, element2_today = today + n * 10,
    element2_prog = case when prog >= 3000 then 0 else prog end,
    element2 = case when prog >= 3000 then p_element else null end where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('element_learned', prog >= 3000);
end $function$;
