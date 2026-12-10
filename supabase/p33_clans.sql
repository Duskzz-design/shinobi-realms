-- v0.21.0 (9 Dec 2026): ninja clans. CEO choices (8 Dec): Chunin+ to found one, 10,000 ryo, up to 20 members, any village,
-- the leader invites and promotes officers. Plus clan chat, a clan bank and weekly clan goals.
create table if not exists public.clans (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 20),
  tag text not null check (tag ~ '^[A-Z0-9]{2,4}$'),
  emblem text not null default 'scroll',
  motto text not null default '' check (char_length(motto) <= 80),
  leader uuid not null,
  bank bigint not null default 0 check (bank >= 0),
  banner_until timestamptz,
  credited jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now());
create unique index if not exists clans_name_ci on public.clans (lower(name));
create unique index if not exists clans_tag_u on public.clans (tag);
create table if not exists public.clan_members (
  user_id uuid primary key references public.characters(user_id) on delete cascade,
  clan uuid not null references public.clans(id) on delete cascade,
  role text not null default 'member' check (role in ('leader', 'officer', 'member')),
  joined_at timestamptz not null default now());
create index if not exists clan_members_clan on public.clan_members (clan);
create table if not exists public.clan_invites (
  clan uuid not null references public.clans(id) on delete cascade,
  user_id uuid not null references public.characters(user_id) on delete cascade,
  by_name text, created_at timestamptz not null default now(), primary key (clan, user_id));
create table if not exists public.clan_log (id bigserial primary key, clan uuid not null references public.clans(id) on delete cascade, at timestamptz not null default now(), text text not null);
create index if not exists clan_log_clan on public.clan_log (clan, at desc);
alter table public.clans enable row level security;
alter table public.clan_members enable row level security;
alter table public.clan_invites enable row level security;
alter table public.clan_log enable row level security;
-- everything goes through the functions below (no direct table access for players)

create or replace function public.clan_week_start() returns date language sql stable set search_path to ''
as $f$ select public.london_day(now()) - ((extract(isodow from public.london_day(now()))::int - 1)) $f$;

-- War Banner: +10% mission XP and ryo for every member while it flies
create or replace function public.clan_bonus(p_user uuid) returns numeric language sql stable security definer set search_path to ''
as $f$ select case when exists (select 1 from public.clan_members m join public.clans k on k.id = m.clan where m.user_id = p_user and k.banner_until > now()) then 0.1 else 0 end $f$;

create or replace function public.clan_role_of(p_user uuid) returns table (clan uuid, role text) language sql stable security definer set search_path to ''
as $f$ select m.clan, m.role from public.clan_members m where m.user_id = p_user $f$;

-- the signed-in ninja's clan (with weekly goals, crediting finished ones to the bank), or their invites
create or replace function public.clan_my() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare uid uuid := auth.uid(); me public.clan_members; k public.clans; n int; wk date := public.clan_week_start(); since timestamptz;
  g_f int; g_q int; g_b int; goals jsonb; done jsonb; key text := to_char(public.clan_week_start(), 'YYYY-MM-DD'); gl record;
begin
  select * into me from public.clan_members where user_id = uid;
  if not found then
    return jsonb_build_object('clan', null, 'invites', coalesce((select jsonb_agg(jsonb_build_object('clan', i.clan, 'name', c.name, 'tag', c.tag, 'emblem', c.emblem, 'motto', c.motto, 'by', i.by_name,
      'members', (select count(*) from public.clan_members x where x.clan = c.id)) order by i.created_at desc)
      from public.clan_invites i join public.clans c on c.id = i.clan where i.user_id = uid), '[]'::jsonb));
  end if;
  select * into k from public.clans where id = me.clan for update;
  -- repair: the leader's account was deleted
  if not exists (select 1 from public.clan_members where clan = k.id and user_id = k.leader) then
    update public.clans set leader = (select user_id from public.clan_members where clan = k.id order by (role = 'officer') desc, joined_at limit 1) where id = k.id returning * into k;
    update public.clan_members set role = 'leader' where user_id = k.leader;
  end if;
  select count(*) into n from public.clan_members where clan = k.id;
  since := (wk::timestamp at time zone 'Europe/London');
  select count(*) into g_f from public.battles b join public.clan_members m on m.user_id = b.user_id and m.clan = k.id
    where b.status = 'won' and b.updated_at >= greatest(since, m.joined_at);
  select count(*) into g_q from public.battles b join public.clan_members m on m.user_id = b.user_id and m.clan = k.id join public.missions mi on mi.id = b.mission_id
    where b.status = 'won' and mi.kind = 'quest' and b.updated_at >= greatest(since, m.joined_at);
  select count(*) into g_b from public.raids r where r.status = 'over' and r.winner = 'A' and r.updated_at >= since
    and exists (select 1 from jsonb_array_elements(r.members) x join public.clan_members m on m.user_id = (x->>'id')::uuid and m.clan = k.id where r.updated_at >= m.joined_at);
  goals := jsonb_build_array(
    jsonb_build_object('id', 'fights', 'label', 'Win fights (missions, quests, lessons)', 'progress', g_f, 'target', 20 + 5 * n, 'reward', 3000),
    jsonb_build_object('id', 'quests', 'label', 'Win quest fights', 'progress', g_q, 'target', 4 + n, 'reward', 3000),
    jsonb_build_object('id', 'bosses', 'label', 'Defeat lair bosses', 'progress', g_b, 'target', 2 + n / 5, 'reward', 5000));
  done := coalesce(k.credited->key, '[]'::jsonb);
  for gl in select value as v from jsonb_array_elements(goals) loop
    if (gl.v->>'progress')::int >= (gl.v->>'target')::int and not done ? (gl.v->>'id') then
      done := done || to_jsonb(gl.v->>'id');
      update public.clans set bank = bank + (gl.v->>'reward')::int, credited = jsonb_build_object(key, done) where id = k.id;
      insert into public.clan_log (clan, text) values (k.id, format('Weekly goal complete: %s. +%s ryo to the clan bank.', gl.v->>'label', gl.v->>'reward'));
    end if;
  end loop;
  select * into k from public.clans where id = k.id;
  return jsonb_build_object('clan', jsonb_build_object('id', k.id, 'name', k.name, 'tag', k.tag, 'emblem', k.emblem, 'motto', k.motto, 'leader', k.leader, 'bank', k.bank,
      'banner_until', k.banner_until, 'created_at', k.created_at, 'size', n, 'max', 20),
    'me', me.role,
    'members', (select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'name', c.name, 'level', c.level, 'rank', c.rank, 'village', c.village, 'role', m.role,
      'online', c.seen_at > now() - interval '3 minutes', 'seen_at', c.seen_at) order by (m.role = 'leader') desc, (m.role = 'officer') desc, c.level desc)
      from public.clan_members m join public.characters c on c.user_id = m.user_id where m.clan = k.id),
    'goals', (select jsonb_agg(g.v || jsonb_build_object('done', coalesce(k.credited->key, '[]'::jsonb) ? (g.v->>'id'))) from jsonb_array_elements(goals) g(v)),
    'week_ends', (wk + 7),
    'log', (select coalesce(jsonb_agg(jsonb_build_object('at', l.at, 'text', l.text) order by l.at desc), '[]'::jsonb) from (select * from public.clan_log where clan = k.id order by at desc limit 25) l),
    'invited', (select coalesce(jsonb_agg(c.name), '[]'::jsonb) from public.clan_invites i join public.characters c on c.user_id = i.user_id where i.clan = k.id));
end $f$;

create or replace function public.clan_create(p_name text, p_tag text, p_emblem text, p_motto text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; nm text := trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')); tg text := upper(trim(coalesce(p_tag, ''))); cid uuid;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if public.is_trial(c.user_id) then raise exception 'Create a free account first. Your ninja comes with you.'; end if;
  if c.rank not in ('Chunin', 'Jonin') then raise exception 'Only a Chunin or Jonin can found a clan.'; end if;
  if exists (select 1 from public.clan_members where user_id = c.user_id) then raise exception 'Leave your clan first.'; end if;
  if nm !~ '^[A-Za-z0-9'' -]{3,20}$' then raise exception 'Clan names are 3-20 letters, numbers, spaces, hyphens or apostrophes.'; end if;
  if tg !~ '^[A-Z0-9]{2,4}$' then raise exception 'The tag is 2-4 letters or numbers.'; end if;
  if public.chat_clean(nm) <> nm or public.chat_clean(tg) <> tg then raise exception 'Please choose a different name or tag.'; end if;
  if exists (select 1 from public.clans where lower(name) = lower(nm)) then raise exception 'That clan name is taken.'; end if;
  if exists (select 1 from public.clans where tag = tg) then raise exception 'That tag is taken.'; end if;
  if c.ryo < 10000 then raise exception 'Founding a clan costs 10,000 ryo. You have %.', c.ryo; end if;
  update public.characters set ryo = ryo - 10000 where user_id = c.user_id;
  insert into public.clans (name, tag, emblem, motto, leader) values (nm, tg, coalesce(nullif(p_emblem, ''), 'scroll'), left(public.chat_clean(coalesce(p_motto, '')), 80), c.user_id) returning id into cid;
  insert into public.clan_members (user_id, clan, role) values (c.user_id, cid, 'leader');
  delete from public.clan_invites where user_id = c.user_id;
  insert into public.clan_log (clan, text) values (cid, format('%s founded the clan.', c.name));
  return public.clan_my();
end $f$;

create or replace function public.clan_invite(p_name text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.clan_members; t public.characters; nm text; k public.clans;
begin
  select * into me from public.clan_members where user_id = auth.uid();
  if not found or me.role = 'member' then raise exception 'Only the leader and officers can invite.'; end if;
  select * into t from public.characters where lower(name) = lower(trim(coalesce(p_name, '')));
  if not found then raise exception 'No ninja called %.', p_name; end if;
  if t.rank = 'Academy Student' then raise exception '% is still at the Academy. Clans take Genin and above.', t.name; end if;
  if public.is_trial(t.user_id) then raise exception '% is on a free trial and can''t join clans yet.', t.name; end if;
  if exists (select 1 from public.clan_members where user_id = t.user_id) then raise exception '% is already in a clan.', t.name; end if;
  if (select count(*) from public.clan_members where clan = me.clan) >= 20 then raise exception 'Your clan is full (20 members).'; end if;
  select name into nm from public.characters where user_id = me.user_id;
  insert into public.clan_invites (clan, user_id, by_name) values (me.clan, t.user_id, nm) on conflict do nothing;
  insert into public.clan_log (clan, text) values (me.clan, format('%s invited %s.', nm, t.name));
  return public.clan_my();
end $f$;

create or replace function public.clan_answer(p_clan uuid, p_accept boolean) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; k public.clans;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not exists (select 1 from public.clan_invites where clan = p_clan and user_id = c.user_id) then raise exception 'That invitation is no longer open.'; end if;
  if not p_accept then delete from public.clan_invites where clan = p_clan and user_id = c.user_id; return public.clan_my(); end if;
  if exists (select 1 from public.clan_members where user_id = c.user_id) then raise exception 'Leave your clan first.'; end if;
  select * into k from public.clans where id = p_clan for update;
  if (select count(*) from public.clan_members where clan = k.id) >= 20 then raise exception 'That clan is full.'; end if;
  insert into public.clan_members (user_id, clan, role) values (c.user_id, k.id, 'member');
  delete from public.clan_invites where user_id = c.user_id;
  insert into public.clan_log (clan, text) values (k.id, format('%s joined the clan.', c.name));
  return public.clan_my();
end $f$;

create or replace function public.clan_leave() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.clan_members; nm text; n int;
begin
  select * into me from public.clan_members where user_id = auth.uid();
  if not found then return public.clan_my(); end if;
  select count(*) into n from public.clan_members where clan = me.clan;
  select name into nm from public.characters where user_id = me.user_id;
  if me.role = 'leader' and n > 1 then raise exception 'Make another member leader first (Members tab), or remove everyone to close the clan.'; end if;
  if n = 1 then delete from public.clans where id = me.clan; return public.clan_my(); end if;
  delete from public.clan_members where user_id = me.user_id;
  insert into public.clan_log (clan, text) values (me.clan, format('%s left the clan.', nm));
  return public.clan_my();
end $f$;

-- leader: promote to officer / demote to member / hand over leadership; leader and officers: remove members (officers only remove members)
create or replace function public.clan_manage(p_user uuid, p_action text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.clan_members; t public.clan_members; mn text; tn text;
begin
  select * into me from public.clan_members where user_id = auth.uid();
  select * into t from public.clan_members where user_id = p_user;
  if me.clan is null or t.clan is distinct from me.clan or t.user_id = me.user_id then raise exception 'You can''t do that.'; end if;
  select name into mn from public.characters where user_id = me.user_id; select name into tn from public.characters where user_id = t.user_id;
  if p_action = 'kick' then
    if not (me.role = 'leader' or (me.role = 'officer' and t.role = 'member')) then raise exception 'You can''t remove that member.'; end if;
    delete from public.clan_members where user_id = t.user_id;
    insert into public.clan_log (clan, text) values (me.clan, format('%s removed %s from the clan.', mn, tn));
  elsif me.role <> 'leader' then raise exception 'Only the leader can change ranks.';
  elsif p_action = 'promote' then update public.clan_members set role = 'officer' where user_id = t.user_id; insert into public.clan_log (clan, text) values (me.clan, format('%s is now an officer.', tn));
  elsif p_action = 'demote' then update public.clan_members set role = 'member' where user_id = t.user_id; insert into public.clan_log (clan, text) values (me.clan, format('%s is now a member.', tn));
  elsif p_action = 'leader' then
    update public.clan_members set role = 'officer' where user_id = me.user_id;
    update public.clan_members set role = 'leader' where user_id = t.user_id;
    update public.clans set leader = t.user_id where id = me.clan;
    insert into public.clan_log (clan, text) values (me.clan, format('%s handed leadership to %s.', mn, tn));
  else raise exception 'Unknown action.'; end if;
  return public.clan_my();
end $f$;

create or replace function public.clan_donate(p_amount int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.clan_members; c public.characters;
begin
  select * into me from public.clan_members where user_id = auth.uid();
  if not found then raise exception 'You are not in a clan.'; end if;
  select * into c from public.characters where user_id = me.user_id for update;
  if coalesce(p_amount, 0) < 1 then raise exception 'Donate at least 1 ryo.'; end if;
  if c.ryo < p_amount then raise exception 'You only have % ryo.', c.ryo; end if;
  update public.characters set ryo = ryo - p_amount where user_id = c.user_id;
  update public.clans set bank = bank + p_amount where id = me.clan;
  insert into public.clan_log (clan, text) values (me.clan, format('%s donated %s ryo.', c.name, to_char(p_amount, 'FM999,999,999')));
  return public.clan_my() || jsonb_build_object('ryo', c.ryo - p_amount);
end $f$;

create or replace function public.clan_banner() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.clan_members; k public.clans; nm text;
begin
  select * into me from public.clan_members where user_id = auth.uid();
  if not found or me.role = 'member' then raise exception 'Only the leader and officers can raise the War Banner.'; end if;
  select * into k from public.clans where id = me.clan for update;
  if k.bank < 15000 then raise exception 'The War Banner costs 15,000 ryo from the clan bank. The bank has %.', k.bank; end if;
  select name into nm from public.characters where user_id = me.user_id;
  update public.clans set bank = bank - 15000, banner_until = greatest(now(), coalesce(banner_until, now())) + interval '7 days' where id = k.id;
  insert into public.clan_log (clan, text) values (k.id, format('%s raised the War Banner: +10%% mission XP and ryo for 7 days.', nm));
  return public.clan_my();
end $f$;

-- public view of a ninja's clan (profiles, name tags)
create or replace function public.clan_public(p_user uuid) returns jsonb language sql stable security definer set search_path to ''
as $f$ select jsonb_build_object('id', k.id, 'name', k.name, 'tag', k.tag, 'emblem', k.emblem, 'motto', k.motto, 'role', m.role, 'size', (select count(*) from public.clan_members x where x.clan = k.id))
  from public.clan_members m join public.clans k on k.id = m.clan where m.user_id = p_user $f$;

do $g$ declare f text; begin
  foreach f in array array['clan_my()', 'clan_create(text,text,text,text)', 'clan_invite(text)', 'clan_answer(uuid,boolean)', 'clan_leave()', 'clan_manage(uuid,text)', 'clan_donate(int)', 'clan_banner()', 'clan_public(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  execute 'revoke all on function public.clan_bonus(uuid) from public, anon, authenticated';
  execute 'revoke all on function public.clan_role_of(uuid) from public, anon, authenticated';
end $g$;

-- clan chat: members receive their clan's channel
drop policy if exists "clan members receive clan chat" on realtime.messages;
create policy "clan members receive clan chat" on realtime.messages for select to authenticated
  using (realtime.topic() = 'chat:clan:' || (select m.clan::text from public.clan_members m where m.user_id = (select auth.uid())));

-- clan chat: chat_say accepts the 'clan' channel (members only)
do $do$ declare d text; o text; n text; begin
  d := pg_get_functiondef('public.chat_say'::regproc);
  o := $s$  elsif p_channel = 'village' then v_topic := 'chat:village:' || c.village;$s$;
  n := $s$  elsif p_channel = 'village' then v_topic := 'chat:village:' || c.village;
  elsif p_channel = 'clan' then
    v_topic := 'chat:clan:' || (select m.clan::text from public.clan_members m where m.user_id = c.user_id);
    if v_topic is null then raise exception 'You are not in a clan.'; end if;$s$;
  if position(o in d) = 0 then raise exception 'chat_say has changed; clan chat patch not applied'; end if;
  if position('chat:clan:' in d) = 0 then execute replace(d, o, n); end if;
end $do$;

-- War Banner: +10% XP and ryo from missions for members of a clan flying the banner
do $do$ declare d text; o1 text; n1 text; begin
  d := pg_get_functiondef('public.battle_finish'::regproc);
  o1 := $s$xp_gain := round(m.xp * case when m.kind = 'mission' then public.mission_xp_mult(c.level) else public.reward_mult(c.level) * 1.5 end)::int; ryo_gain := round(m.ryo * case when m.kind = 'mission' then public.mission_ryo_mult(c.level) else 1.5 end * (1 + public.village_bonus(c.village, 'missions')))::int;$s$;
  n1 := $s$xp_gain := round(m.xp * case when m.kind = 'mission' then public.mission_xp_mult(c.level) * (1 + public.clan_bonus(c.user_id)) else public.reward_mult(c.level) * 1.5 end)::int; ryo_gain := round(m.ryo * case when m.kind = 'mission' then public.mission_ryo_mult(c.level) else 1.5 end * (1 + public.village_bonus(c.village, 'missions') + case when m.kind = 'mission' then public.clan_bonus(c.user_id) else 0 end))::int;$s$;
  if position('clan_bonus' in d) > 0 then return; end if; -- already applied
  if position(o1 in d) = 0 then raise exception 'battle_finish has changed; War Banner patch not applied'; end if;
  execute replace(d, o1, n1);
end $do$;
