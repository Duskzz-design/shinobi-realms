-- p44: clan chat fix (found in online testing, 12 Dec 2026).
-- The p33 realtime policy looked up clan_members as the signed-in player, but clan_members has
-- row level security with no read policy, so the lookup always came back empty and nobody could
-- receive clan chat. A small security-definer helper returns only the caller's own clan topic.
create or replace function public.my_clan_topic()
returns text language sql stable security definer set search_path = '' as $$
  select 'chat:clan:' || m.clan::text from public.clan_members m where m.user_id = (select auth.uid())
$$;
revoke all on function public.my_clan_topic() from public, anon;
grant execute on function public.my_clan_topic() to authenticated;

drop policy if exists "clan members receive clan chat" on realtime.messages;
create policy "clan members receive clan chat" on realtime.messages for select to authenticated
  using (realtime.topic() = (select public.my_clan_topic()));
