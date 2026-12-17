-- p81: only the two villages at war can listen or speak on a war battlefield's channel (backlog item 22, 17 Dec 2026).
-- Before: any signed-in player could use any 'war:...' channel. Now the channel name must be 'war:<id>' of an
-- active war in which the player's own village is the attacker or the defender.
create or replace function public.my_war_topic_ok(p_topic text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.wars w
    join public.characters c on c.user_id = (select auth.uid())
    where p_topic = 'war:' || w.id::text and w.status = 'active'
      and c.village in (w.attacker, w.defender))
$$;
revoke all on function public.my_war_topic_ok(text) from public, anon;
grant execute on function public.my_war_topic_ok(text) to authenticated;

drop policy if exists "players can receive game channels" on realtime.messages;
create policy "players can receive game channels" on realtime.messages for select to authenticated
  using (
    realtime.topic() = 'world' or realtime.topic() = 'chat:world'
    or (select public.my_war_topic_ok(realtime.topic()))
    or realtime.topic() = ('village:' || (select c.village from public.characters c where c.user_id = (select auth.uid())))
    or realtime.topic() = ('chat:village:' || (select c.village from public.characters c where c.user_id = (select auth.uid())))
  );

drop policy if exists "players can send on game channels" on realtime.messages;
create policy "players can send on game channels" on realtime.messages for insert to authenticated
  with check (
    realtime.topic() = 'world'
    or (select public.my_war_topic_ok(realtime.topic()))
    or realtime.topic() = ('village:' || (select c.village from public.characters c where c.user_id = (select auth.uid())))
  );
