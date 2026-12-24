-- p112 (24 Dec 2026): ninjas can heal each other at the Hospital.
-- Who: clanmates, your sensei and your students. Cost: half the target's heal price, paid in ryo by the healer.
-- The healed ninja is restored to full health and any injury is cleared. The healer must not be injured themselves.
create or replace function public.healable_friends() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare me public.characters;
begin
  select * into me from public.characters where user_id = auth.uid();
  if not found then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name', t.name, 'level', t.level,
      'hp', round(public.hp_frac_now(t), 3), 'injured', t.injured_until is not null and t.injured_until > now(),
      'cost', greatest(3, ceil(public.heal_cost(t) / 2.0))::int, 'tie',
      case when t.user_id = me.sensei_id then 'sensei' when t.sensei_id = me.user_id then 'student' else 'clan' end)
      order by t.name)
    from public.characters t
    where t.user_id <> me.user_id and public.heal_cost(t) > 0 and (
      t.user_id = me.sensei_id or t.sensei_id = me.user_id
      or exists (select 1 from public.clan_members a join public.clan_members b on a.clan = b.clan
                 where a.user_id = me.user_id and b.user_id = t.user_id))), '[]'::jsonb);
end $$;
revoke all on function public.healable_friends() from public, anon;
grant execute on function public.healable_friends() to authenticated;

create or replace function public.heal_friend(p_name text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare me public.characters; t public.characters; v_cost int;
begin
  select * into me from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if me.injured_until is not null and me.injured_until > now() then raise exception 'You are injured yourself. Heal yourself first.'; end if;
  select * into t from public.characters where lower(name) = lower(trim(coalesce(p_name, ''))) and user_id <> me.user_id for update;
  if not found then raise exception 'No such ninja.'; end if;
  if not (t.user_id = me.sensei_id or t.sensei_id = me.user_id
      or exists (select 1 from public.clan_members a join public.clan_members b on a.clan = b.clan where a.user_id = me.user_id and b.user_id = t.user_id)) then
    raise exception 'You can only heal clanmates, your sensei and your students.'; end if;
  if public.heal_cost(t) = 0 then raise exception '% is already in good health.', t.name; end if;
  v_cost := greatest(3, ceil(public.heal_cost(t) / 2.0))::int;
  if me.ryo < v_cost then raise exception 'Not enough ryo (% needed).', v_cost; end if;
  update public.characters set ryo = ryo - v_cost where user_id = me.user_id;
  update public.characters set injured_until = null, hp_frac = 1, hp_at = now() where user_id = t.user_id;
  return public.get_me() || jsonb_build_object('healed_name', t.name, 'healed', v_cost);
end $$;
revoke all on function public.heal_friend(text) from public, anon;
grant execute on function public.heal_friend(text) to authenticated;
