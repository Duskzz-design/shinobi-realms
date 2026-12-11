-- p35 (v0.22.1): security fixes from the 11 Dec 2026 review. Safe to run twice.

-- 1. A trigger helper could be called by anyone through the API. Only the trigger itself needs it.
revoke execute on function public.trg_trial_cap() from public, anon, authenticated;

-- 2. Ninja names: no staff look-alikes ("Admin", "GM Ren", "Shinobi Realms") and no rude words.
create or replace function public.name_problem(p_name text)
returns text
language plpgsql
stable
security definer
set search_path to ''
as $$
declare n text := coalesce(p_name, '');
begin
  if lower(translate(regexp_replace(n, '[^A-Za-z0-9]', '', 'g'), '013457', 'oieast'))
       ~ '(admin|moderator|gamemaster|shinobirealm|official|support|developer|staff)'
     or lower(translate(n, '013457', 'oieast')) ~ '(^|[ _])(mod|mods|ceo|gm|dev|devs|owner|system)([ _]|$)' then
    return 'That name sounds like game staff. Pick another.';
  end if;
  if public.chat_clean(n) <> n then return 'That name is not allowed. Pick another.'; end if;
  return null;
end $$;
revoke execute on function public.name_problem(text) from public, anon;
grant execute on function public.name_problem(text) to authenticated;

create or replace function public.trg_character_name()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
declare why text;
begin
  if tg_op = 'INSERT' or new.name is distinct from old.name then
    why := public.name_problem(new.name);
    if why is not null then raise exception '%', why using errcode = '22023'; end if;
  end if;
  return new;
end $$;
revoke execute on function public.trg_character_name() from public, anon, authenticated;

drop trigger if exists character_name_check on public.characters;
create trigger character_name_check before insert or update of name on public.characters
  for each row execute function public.trg_character_name();

-- 3. ANBU squad names: same letters as clan names, and the word filter.
create or replace function public.anbu_create(p_name text, p_leader uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare c public.characters; v public.villages; l public.characters; v_id uuid;
begin
  select * into c from public.characters where user_id = auth.uid();
  select * into v from public.villages where id = c.village;
  if v.kage is distinct from c.user_id then raise exception 'Only the Kage can create ANBU squads.'; end if;
  if (select count(*) from public.anbu_squads where village = v.id) >= 3 then raise exception 'A village can have at most 3 ANBU squads.'; end if;
  if length(trim(coalesce(p_name, ''))) < 3 or length(p_name) > 24 then raise exception 'Give the squad a name of 3 to 24 letters.'; end if;
  if trim(p_name) !~ '^[A-Za-z0-9'' -]+$' then raise exception 'Squad names can use letters, numbers, spaces, hyphens and apostrophes.'; end if;
  if public.chat_clean(p_name) <> p_name then raise exception 'That squad name is not allowed.'; end if;
  select * into l from public.characters where user_id = p_leader for update;
  if not found or l.village <> v.id or l.rank not in ('Chunin', 'Jonin') then raise exception 'The leader must be a Chunin or Jonin of your village.'; end if;
  if l.anbu_squad is not null then raise exception '% is already in an ANBU squad.', l.name; end if;
  insert into public.anbu_squads (village, name, leader) values (v.id, trim(p_name), p_leader) returning id into v_id;
  update public.characters set anbu_squad = v_id where user_id = p_leader;
  delete from public.anbu_applications where user_id = p_leader;
  return public.anbu_info();
end $function$;
