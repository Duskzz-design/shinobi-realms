-- p118 (27 Dec 2026): the list of ninjas the healing skill can help leaves out ninjas who are in the middle of a fight.
create or replace function public.healable_villagers() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare me public.characters;
begin
  select * into me from public.characters where user_id = auth.uid();
  if not found or me.rank = 'Academy Student' then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('name', t.name, 'level', t.level, 'hp', round(public.hp_frac_now(t), 3),
      'injured', t.injured_until is not null and t.injured_until > now()) as x
    from public.characters t
    where t.user_id <> me.user_id and t.village = me.village
      and not exists (select 1 from public.battles b where b.user_id = t.user_id and b.status = 'active')
      and (public.hp_frac_now(t) < 0.995 or (t.injured_until is not null and t.injured_until > now()))
    order by public.hp_frac_now(t), t.name limit 25) s), '[]'::jsonb);
end $$;
