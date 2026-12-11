-- v0.23.0 (12 Dec 2026): invite a friend. Backlog item "Attract more new players" (CEO, 10 Dec 2026).
-- Every registered ninja has an invite link (shinobirealms.com/?invite=<ninja name>). A brand-new ninja who opens the
-- game through it is linked to the inviter. When the new ninja passes the Genin exam on a saved (non-trial) account,
-- both are paid: the new ninja 500 ryo, the inviter 1,000 ryo (for up to 10 friends). Badges at 1 and 5 friends.
-- Safe to run twice.

alter table public.characters add column if not exists invited_by uuid;
alter table public.characters add column if not exists invite_paid boolean not null default false;
create index if not exists characters_invited_by on public.characters (invited_by) where invited_by is not null;

insert into public.achievements (id, ryo) values ('recruiter', 0), ('recruiter_5', 1500)
on conflict (id) do update set ryo = excluded.ryo;

-- link the signed-in ninja to the ninja who invited them. Only for new ninjas (Academy, made in the last 3 days).
create or replace function public.invite_join(p_name text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.characters; t public.characters;
begin
  select * into me from public.characters where user_id = auth.uid() for update;
  if not found then return jsonb_build_object('ok', false, 'why', 'no_ninja'); end if;
  if me.invited_by is not null then return jsonb_build_object('ok', false, 'why', 'already'); end if;
  if me.rank <> 'Academy Student' or me.created_at < now() - interval '3 days' then return jsonb_build_object('ok', false, 'why', 'too_late'); end if;
  select * into t from public.characters where lower(name) = lower(trim(coalesce(p_name, '')));
  if not found then return jsonb_build_object('ok', false, 'why', 'no_inviter'); end if;
  if t.user_id = me.user_id then return jsonb_build_object('ok', false, 'why', 'self'); end if;
  if public.is_trial(t.user_id) then return jsonb_build_object('ok', false, 'why', 'no_inviter'); end if;
  -- an inviter who was themselves invited by this ninja can't loop back
  if t.invited_by = me.user_id then return jsonb_build_object('ok', false, 'why', 'self'); end if;
  update public.characters set invited_by = t.user_id where user_id = me.user_id;
  return jsonb_build_object('ok', true, 'inviter', t.name, 'village', t.village);
end $f$;
revoke all on function public.invite_join(text) from public, anon;
grant execute on function public.invite_join(text) to authenticated;

-- pay the invite reward once the invited ninja is a Genin (or higher) on a saved account
create or replace function public.invite_check() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.characters; paid int; inv text; got_inviter boolean := false;
begin
  select * into me from public.characters where user_id = auth.uid() for update;
  if not found or me.invited_by is null or me.invite_paid then return jsonb_build_object('paid', false); end if;
  if me.rank = 'Academy Student' or public.is_trial(me.user_id) then return jsonb_build_object('paid', false); end if;
  -- lock the inviter row so two friends ranking up at once count correctly
  perform 1 from public.characters where user_id = me.invited_by for update;
  select name into inv from public.characters where user_id = me.invited_by;
  update public.characters set invite_paid = true, ryo = ryo + 500 where user_id = me.user_id;
  if inv is not null then
    select count(*) into paid from public.characters where invited_by = me.invited_by and invite_paid and user_id <> me.user_id;
    if paid < 10 then
      update public.characters set ryo = ryo + 1000 where user_id = me.invited_by;
      got_inviter := true;
    end if;
    perform public.award_badge(me.invited_by, 'recruiter');
    if paid + 1 >= 5 then perform public.award_badge(me.invited_by, 'recruiter_5'); end if;
  end if;
  return jsonb_build_object('paid', true, 'ryo', 500, 'inviter', inv, 'inviter_paid', got_inviter,
    'total', (select ryo from public.characters where user_id = me.user_id));
end $f$;
revoke all on function public.invite_check() from public, anon;
grant execute on function public.invite_check() to authenticated;

-- the invite screen: who invited me, and the friends I invited (name, rank, rewarded or not)
create or replace function public.invite_status() returns jsonb
 language plpgsql stable security definer set search_path to ''
as $f$
declare me public.characters;
begin
  select * into me from public.characters where user_id = auth.uid();
  if not found then return null; end if;
  return jsonb_build_object(
    'name', me.name,
    'trial', public.is_trial(me.user_id),
    'invited_by', (select name from public.characters where user_id = me.invited_by),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('name', c.name, 'rank', c.rank, 'level', c.level, 'paid', c.invite_paid) order by c.created_at)
      from public.characters c where c.invited_by = me.user_id), '[]'::jsonb),
    'paid', (select count(*) from public.characters c where c.invited_by = me.user_id and c.invite_paid),
    'cap', 10);
end $f$;
revoke all on function public.invite_status() from public, anon;
grant execute on function public.invite_status() to authenticated;
