-- p116 (27 Dec 2026, Andy): the Hospital healing skill heals OTHER ninjas of your village, never yourself (replaces heal_self from p114/p115).
-- Genin and above spend their own chakra. Each chakra point restores 1 + 0.1 x (healing level - 1) of the patient's health; one go spends
-- at most 25% of the healer's max chakra. Healing XP: 1 per 1% of the patient's max health restored, at most 300 a day.
-- A patient who is brought back to full health is no longer injured. Safe to run twice.
drop function if exists public.heal_self();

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
      and (public.hp_frac_now(t) < 0.995 or (t.injured_until is not null and t.injured_until > now()))
    order by public.hp_frac_now(t), t.name limit 25) s), '[]'::jsonb);
end $$;
revoke all on function public.healable_villagers() from public, anon;
grant execute on function public.healable_villagers() to authenticated;

create or replace function public.heal_other(p_name text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare c public.characters; t public.characters; v_max_ch int; v_t_max int; v_ch numeric; v_thp numeric; v_per numeric; v_missing numeric; v_spend numeric;
  v_restored numeric; v_xp int; v_room int; v_today int; v_lvl int; v_total int; v_gain int; v_new numeric;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if c.rank = 'Academy Student' then raise exception 'Healing is taught to Genin and above.'; end if;
  if c.injured_until is not null and c.injured_until > now() then raise exception 'You are injured. Rest or pay the Hospital: you cannot focus enough to heal others.'; end if;
  if c.asleep_since is not null then raise exception 'You are asleep. Wake up first.'; end if;
  if exists (select 1 from public.battles b where b.user_id = c.user_id and b.status = 'active') then raise exception 'Finish your fight first.'; end if;
  if exists (select 1 from public.duels d where (d.a = c.user_id or d.b = c.user_id) and d.status in ('prep', 'active'))
     or exists (select 1 from public.raids r where r.status in ('prep', 'active') and r.members::text like '%' || c.user_id::text || '%') then
    raise exception 'Finish your duel or boss fight first.'; end if;
  select * into t from public.characters where lower(name) = lower(trim(coalesce(p_name, ''))) and user_id <> c.user_id for update;
  if not found then raise exception 'No such ninja.'; end if;
  if t.village is distinct from c.village then raise exception 'You can only heal ninjas of your own village.'; end if;
  if exists (select 1 from public.battles b where b.user_id = t.user_id and b.status = 'active')
     or exists (select 1 from public.duels d where (d.a = t.user_id or d.b = t.user_id) and d.status in ('prep', 'active'))
     or exists (select 1 from public.raids r where r.status in ('prep', 'active') and r.members::text like '%' || t.user_id::text || '%') then
    raise exception '% is in the middle of a fight.', t.name; end if;
  v_t_max := public.max_hp(t); v_thp := public.hp_frac_now(t);
  if v_thp >= 0.995 and not (t.injured_until is not null and t.injured_until > now()) then raise exception '% is in good health.', t.name; end if;
  v_max_ch := public.max_chakra(c); v_ch := public.ch_frac_now(c);
  v_per := 1 + 0.1 * (c.heal_level - 1);
  v_missing := (1 - v_thp) * v_t_max;
  v_spend := least(greatest(v_missing, 1) / v_per, 0.25 * v_max_ch, v_ch * v_max_ch);
  if v_spend < 1 then raise exception 'You do not have enough chakra. It refills over time.'; end if;
  v_restored := least(v_missing, v_spend * v_per);
  v_new := least(1, v_thp + v_restored / v_t_max);
  v_today := case when c.heal_xp_day = current_date then c.heal_xp_today else 0 end;
  v_xp := floor(v_restored / v_t_max * 100)::int;
  v_room := greatest(0, 300 - v_today);
  v_gain := least(v_xp, v_room);
  v_total := c.heal_xp + v_gain; v_lvl := c.heal_level;
  while v_lvl < 20 and v_total >= 50 * v_lvl loop v_total := v_total - 50 * v_lvl; v_lvl := v_lvl + 1; end loop;
  if v_lvl >= 20 then v_total := 0; end if;
  update public.characters set hp_frac = v_new, hp_at = now(),
    injured_until = case when v_new >= 0.995 then null else t.injured_until end
  where user_id = t.user_id;
  update public.characters set
    st_frac = public.st_frac_now(c), ch_frac = greatest(0, v_ch - v_spend / v_max_ch), pools_at = now(),
    heal_level = v_lvl, heal_xp = v_total, heal_xp_day = current_date, heal_xp_today = v_today + v_gain
  where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('healed_name', t.name, 'healed_hp', round(v_restored)::int, 'spent_chakra', round(v_spend)::int,
    'heal_gain', v_gain, 'heal_levelled', v_lvl > c.heal_level, 'patient_full', v_new >= 0.995);
end $$;
revoke all on function public.heal_other(text) from public, anon;
grant execute on function public.heal_other(text) to authenticated;
