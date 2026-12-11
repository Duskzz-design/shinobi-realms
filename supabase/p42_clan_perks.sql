-- v0.23.0 (12 Dec 2026): clan bonuses. Backlog item "Clan bonuses, including better odds of rolling certain clan-specific
-- bloodlines" (CEO, 10 Dec 2026). Two new things a clan's leader or officers can buy from the clan bank:
--  * Tea House (12,000 ryo): +15% energy refill for every member for 7 days (stacks with teas and the village springs).
--  * Bloodline Shrine (20,000 ryo): dedicate the clan to one A, B or C-tier bloodline. Members who take the Genin or
--    Chunin exam get better odds of awakening it: +3% extra chance if they would awaken nothing (half at the Chunin
--    exam), and a 30% chance that a bloodline of the same tier becomes the clan's one. S-tier is never replaced.
-- Safe to run twice.

alter table public.clans add column if not exists teahouse_until timestamptz;
alter table public.clans add column if not exists shrine text;

create or replace function public.clan_tea(p_user uuid) returns numeric language sql stable security definer set search_path to ''
as $f$ select case when exists (select 1 from public.clan_members m join public.clans k on k.id = m.clan where m.user_id = p_user and k.teahouse_until > now()) then 0.15 else 0 end $f$;
revoke all on function public.clan_tea(uuid) from public, anon, authenticated;

create or replace function public.energy_mult(p_user uuid) returns numeric
 language sql stable security definer set search_path to ''
as $f$ select public.arena_mult(p_user) * (1 + public.village_bonus((select village from public.characters where user_id = p_user), 'springs')) * (1 + public.clan_tea(p_user)) $f$;

-- the bloodline a new Genin/Chunin awakens, with the clan shrine's pull
create or replace function public.clan_shrine_roll(p_user uuid, p_rolled text, p_scale numeric) returns text
 language plpgsql security definer set search_path to ''
as $f$
declare sh text; sh_tier text; r_tier text;
begin
  select k.shrine into sh from public.clan_members m join public.clans k on k.id = m.clan where m.user_id = p_user;
  if sh is null then return p_rolled; end if;
  select tier into sh_tier from public.bloodline_catalog where id = sh;
  if sh_tier is null or sh_tier = 'S' then return p_rolled; end if;
  if p_rolled is null then return case when random() < 0.03 * p_scale then sh else null end; end if;
  select tier into r_tier from public.bloodline_catalog where id = p_rolled;
  if r_tier = sh_tier and p_rolled <> sh and random() < 0.3 then return sh; end if;
  return p_rolled;
end $f$;
revoke all on function public.clan_shrine_roll(uuid, text, numeric) from public, anon, authenticated;

create or replace function public.clan_perks() returns jsonb
 language sql stable security definer set search_path to ''
as $f$ select jsonb_build_object('teahouse_until', k.teahouse_until, 'shrine', k.shrine,
    'shrine_label', (select label from public.bloodline_catalog where id = k.shrine),
    'choices', (select jsonb_agg(jsonb_build_object('id', id, 'tier', tier, 'label', label) order by tier, label) from public.bloodline_catalog where tier <> 'S'),
    'tea_price', 12000, 'shrine_price', 20000)
  from public.clan_members m join public.clans k on k.id = m.clan where m.user_id = auth.uid() $f$;
revoke all on function public.clan_perks() from public, anon;
grant execute on function public.clan_perks() to authenticated;

create or replace function public.clan_teahouse() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.clan_members; k public.clans; nm text;
begin
  select * into me from public.clan_members where user_id = auth.uid();
  if not found or me.role = 'member' then raise exception 'Only the leader and officers can open the Tea House.'; end if;
  select * into k from public.clans where id = me.clan for update;
  if k.bank < 12000 then raise exception 'The Tea House costs 12,000 ryo from the clan bank. The bank has %.', k.bank; end if;
  select name into nm from public.characters where user_id = me.user_id;
  update public.clans set bank = bank - 12000, teahouse_until = greatest(now(), coalesce(teahouse_until, now())) + interval '7 days' where id = k.id;
  insert into public.clan_log (clan, text) values (k.id, format('%s opened the Tea House: +15%% energy refill for every member for 7 days.', nm));
  return public.clan_my() || jsonb_build_object('perks', public.clan_perks());
end $f$;
revoke all on function public.clan_teahouse() from public, anon;
grant execute on function public.clan_teahouse() to authenticated;

create or replace function public.clan_shrine(p_bloodline text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.clan_members; k public.clans; nm text; lb text; tr text;
begin
  select * into me from public.clan_members where user_id = auth.uid();
  if not found or me.role = 'member' then raise exception 'Only the leader and officers can dedicate the shrine.'; end if;
  select label, tier into lb, tr from public.bloodline_catalog where id = p_bloodline;
  if lb is null or tr = 'S' then raise exception 'Choose an A, B or C-tier bloodline.'; end if;
  select * into k from public.clans where id = me.clan for update;
  if k.shrine = p_bloodline then raise exception 'The shrine is already dedicated to %.', lb; end if;
  if k.bank < 20000 then raise exception 'The Bloodline Shrine costs 20,000 ryo from the clan bank. The bank has %.', k.bank; end if;
  select name into nm from public.characters where user_id = me.user_id;
  update public.clans set bank = bank - 20000, shrine = p_bloodline where id = k.id;
  insert into public.clan_log (clan, text) values (k.id, format('%s dedicated the Bloodline Shrine to %s.', nm, lb));
  return public.clan_my() || jsonb_build_object('perks', public.clan_perks());
end $f$;
revoke all on function public.clan_shrine(text) from public, anon;
grant execute on function public.clan_shrine(text) to authenticated;

-- exams: pass the rolled bloodline through the clan shrine
do $$
declare d text := pg_get_functiondef('public.battle_finish'::regproc); o text;
begin
  if d like '%clan_shrine_roll%' then return; end if;
  o := d;
  d := replace(d, 'bl := public.roll_bloodline(case when st->''exam''->>''to'' = ''Genin'' then 1 else 0.5 end);',
                  'bl := public.clan_shrine_roll(c.user_id, public.roll_bloodline(case when st->''exam''->>''to'' = ''Genin'' then 1 else 0.5 end), case when st->''exam''->>''to'' = ''Genin'' then 1 else 0.5 end);');
  if d = o then raise exception 'battle_finish did not match: nothing changed'; end if;
  execute d;
end $$;
