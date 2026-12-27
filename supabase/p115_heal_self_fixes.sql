-- p115 (27 Dec 2026): healing skill fixes after review: no healing during a duel or boss fight (prep or active), and no free 1 XP for tiny heals.
create or replace function public.heal_self() returns jsonb language plpgsql security definer set search_path to '' as $$
declare c public.characters; v_max_hp int; v_max_ch int; v_hp numeric; v_ch numeric; v_per numeric; v_missing numeric; v_spend numeric;
  v_restored numeric; v_xp int; v_room int; v_today int; v_lvl int; v_total int; v_gain int;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if c.rank = 'Academy Student' then raise exception 'Healing is taught to Genin and above.'; end if;
  if c.injured_until is not null and c.injured_until > now() then raise exception 'You are injured. Rest or pay the Hospital: you cannot focus enough to heal yourself.'; end if;
  if c.asleep_since is not null then raise exception 'You are asleep. Wake up first.'; end if;
  if exists (select 1 from public.battles b where b.user_id = c.user_id and b.status = 'active') then raise exception 'Finish your fight first.'; end if;
  if exists (select 1 from public.duels d where (d.a = c.user_id or d.b = c.user_id) and d.status in ('prep', 'active'))
     or exists (select 1 from public.raids r where r.status in ('prep', 'active') and r.members::text like '%' || c.user_id::text || '%') then
    raise exception 'Finish your duel or boss fight first.'; end if;
  v_max_hp := public.max_hp(c); v_max_ch := public.max_chakra(c);
  v_hp := public.hp_frac_now(c); v_ch := public.ch_frac_now(c);
  if v_hp >= 0.995 then raise exception 'You are in good health.'; end if;
  v_per := 1 + 0.1 * (c.heal_level - 1);
  v_missing := (1 - v_hp) * v_max_hp;
  v_spend := least(v_missing / v_per, 0.25 * v_max_ch, v_ch * v_max_ch);
  if v_spend < 1 then raise exception 'You do not have enough chakra. It refills over time.'; end if;
  v_restored := least(v_missing, v_spend * v_per);
  -- healing XP: 1 per 1% of max health restored, half for yourself, 300 a day
  v_today := case when c.heal_xp_day = current_date then c.heal_xp_today else 0 end;
  v_xp := floor(v_restored / v_max_hp * 100 / 2)::int;
  v_room := greatest(0, 300 - v_today);
  v_gain := least(v_xp, v_room);
  v_total := c.heal_xp + v_gain; v_lvl := c.heal_level;
  while v_lvl < 20 and v_total >= 50 * v_lvl loop v_total := v_total - 50 * v_lvl; v_lvl := v_lvl + 1; end loop;
  if v_lvl >= 20 then v_total := 0; end if;
  update public.characters set
    hp_frac = least(1, v_hp + v_restored / v_max_hp), hp_at = now(),
    st_frac = public.st_frac_now(c), ch_frac = greatest(0, v_ch - v_spend / v_max_ch), pools_at = now(),
    heal_level = v_lvl, heal_xp = v_total, heal_xp_day = current_date, heal_xp_today = v_today + v_gain
  where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('healed_hp', round(v_restored)::int, 'spent_chakra', round(v_spend)::int, 'heal_gain', v_gain, 'heal_levelled', v_lvl > c.heal_level);
end $$;
revoke all on function public.heal_self() from public, anon;
grant execute on function public.heal_self() to authenticated;

