-- v0.39.0 (17 Dec 2026), backlog item 17 stage 1: sensei and students.
-- A Jonin can take up to 3 Genin as students. A Genin asks a Jonin by name; the Jonin accepts or declines.
-- Bonuses: each day the student can take a Sensei's Lesson (XP worth 5% of the XP needed for their level) and the sensei gets 300 ryo;
-- when the student reaches Chunin they graduate: the student gets 1,000 ryo and the sensei 4,000 ryo (for up to 5 graduates), plus badges.
-- Safe to run twice.
alter table public.characters add column if not exists sensei_id uuid;
alter table public.characters add column if not exists sensei_req uuid;
alter table public.characters add column if not exists lesson_day int;
alter table public.characters add column if not exists sensei_grad_of uuid;
create index if not exists characters_sensei_id on public.characters (sensei_id) where sensei_id is not null;
create index if not exists characters_sensei_req on public.characters (sensei_req) where sensei_req is not null;

insert into public.achievements (id, ryo) values ('sensei_1', 1000), ('sensei_3', 4000)
on conflict (id) do update set ryo = excluded.ryo;

-- everything the Sensei window needs
create or replace function public.sensei_status() returns jsonb
 language plpgsql stable security definer set search_path to ''
as $f$
declare me public.characters; d int := public.smith_order_day();
begin
  select * into me from public.characters where user_id = auth.uid();
  if not found then return null; end if;
  return jsonb_build_object(
    'rank', me.rank, 'level', me.level, 'trial', public.is_trial(me.user_id), 'cap', 3,
    'sensei', (select jsonb_build_object('name', s.name, 'level', s.level) from public.characters s where s.user_id = me.sensei_id),
    'asked', (select s.name from public.characters s where s.user_id = me.sensei_req),
    'lesson_done', me.lesson_day = d,
    'lesson_xp', greatest(5, round(public.xp_need(me.level) * 0.05)::int),
    'students', coalesce((select jsonb_agg(jsonb_build_object('name', c.name, 'level', c.level, 'rank', c.rank, 'lesson_done', c.lesson_day = d) order by c.created_at)
      from public.characters c where c.sensei_id = me.user_id), '[]'::jsonb),
    'requests', coalesce((select jsonb_agg(jsonb_build_object('name', c.name, 'level', c.level) order by c.created_at)
      from public.characters c where c.sensei_req = me.user_id), '[]'::jsonb),
    'grads', (select count(*) from public.characters c where c.sensei_grad_of = me.user_id));
end $f$;
revoke all on function public.sensei_status() from public, anon;
grant execute on function public.sensei_status() to authenticated;

-- a Genin asks a Jonin to be their sensei
create or replace function public.sensei_request(p_name text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.characters; t public.characters;
begin
  select * into me from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if me.rank <> 'Genin' then raise exception 'Only a Genin can ask for a sensei.'; end if;
  if public.is_trial(me.user_id) then raise exception 'Save your ninja (free) first.'; end if;
  if me.sensei_id is not null then raise exception 'You already have a sensei.'; end if;
  select * into t from public.characters where lower(name) = lower(trim(coalesce(p_name, '')));
  if not found or t.user_id = me.user_id then raise exception 'No Jonin with that name.'; end if;
  if t.rank <> 'Jonin' or public.is_trial(t.user_id) then raise exception 'Only a Jonin can be a sensei.'; end if;
  if (select count(*) from public.characters where sensei_id = t.user_id) >= 3 then raise exception '% already has 3 students.', t.name; end if;
  update public.characters set sensei_req = t.user_id where user_id = me.user_id;
  return public.sensei_status();
end $f$;
revoke all on function public.sensei_request(text) from public, anon;
grant execute on function public.sensei_request(text) to authenticated;

-- a Genin withdraws a request, or leaves their sensei
create or replace function public.sensei_leave() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
begin
  update public.characters set sensei_req = null, sensei_id = null where user_id = auth.uid();
  return public.sensei_status();
end $f$;
revoke all on function public.sensei_leave() from public, anon;
grant execute on function public.sensei_leave() to authenticated;

-- a Jonin accepts or declines a request, or dismisses a student (p_accept false on an active student)
create or replace function public.sensei_answer(p_name text, p_accept boolean) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.characters; s public.characters;
begin
  select * into me from public.characters where user_id = auth.uid() for update;
  if not found or me.rank <> 'Jonin' then raise exception 'Only a Jonin can do that.'; end if;
  select * into s from public.characters where lower(name) = lower(trim(coalesce(p_name, ''))) and (sensei_req = me.user_id or sensei_id = me.user_id);
  if not found then raise exception 'No such student.'; end if;
  if p_accept then
    if s.sensei_req is distinct from me.user_id then raise exception 'That ninja has not asked you.'; end if;
    if (select count(*) from public.characters where sensei_id = me.user_id) >= 3 then raise exception 'You already have 3 students.'; end if;
    update public.characters set sensei_id = me.user_id, sensei_req = null where user_id = s.user_id;
  else
    update public.characters set sensei_req = null, sensei_id = case when sensei_id = me.user_id then null else sensei_id end where user_id = s.user_id;
  end if;
  return public.sensei_status();
end $f$;
revoke all on function public.sensei_answer(text, boolean) from public, anon;
grant execute on function public.sensei_answer(text, boolean) to authenticated;

-- the student's daily lesson
create or replace function public.sensei_lesson() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.characters; d int := public.smith_order_day(); xp int; g jsonb;
begin
  select * into me from public.characters where user_id = auth.uid() for update;
  if not found or me.sensei_id is null then raise exception 'You have no sensei.'; end if;
  if me.lesson_day = d then raise exception 'You already had today''s lesson.'; end if;
  xp := greatest(5, round(public.xp_need(me.level) * 0.05)::int);
  update public.characters set lesson_day = d where user_id = me.user_id;
  g := public.grant_xp(me.user_id, xp);
  update public.characters set ryo = ryo + 300 where user_id = me.sensei_id;
  return public.get_me() || jsonb_build_object('lesson', jsonb_build_object('xp', xp, 'leveled', coalesce((g->>'leveled')::int, 0)));
end $f$;
revoke all on function public.sensei_lesson() from public, anon;
grant execute on function public.sensei_lesson() to authenticated;

-- graduation: a student who has reached Chunin pays out once, at login
create or replace function public.sensei_check() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare me public.characters; sn text; n int; paid boolean := false;
begin
  select * into me from public.characters where user_id = auth.uid() for update;
  if not found or me.sensei_id is null or public.rank_index(me.rank) < 2 then return jsonb_build_object('graduated', false); end if;
  perform 1 from public.characters where user_id = me.sensei_id for update;
  select name into sn from public.characters where user_id = me.sensei_id;
  select count(*) into n from public.characters where sensei_grad_of = me.sensei_id;
  update public.characters set ryo = ryo + 1000, sensei_grad_of = me.sensei_id, sensei_id = null, sensei_req = null where user_id = me.user_id;
  if sn is not null and n < 5 then
    update public.characters set ryo = ryo + 4000 where user_id = me.sensei_id; paid := true;
    perform public.award_badge(me.sensei_id, 'sensei_1');
    if n + 1 >= 3 then perform public.award_badge(me.sensei_id, 'sensei_3'); end if;
  end if;
  return jsonb_build_object('graduated', true, 'sensei', sn, 'ryo', 1000, 'sensei_paid', paid,
    'total', (select ryo from public.characters where user_id = me.user_id));
end $f$;
revoke all on function public.sensei_check() from public, anon;
grant execute on function public.sensei_check() to authenticated;
