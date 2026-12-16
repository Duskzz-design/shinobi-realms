-- v0.37.0 (16 Dec 2026), backlog item 26: 3 more achievements: 1,000 fights won, 100 duels won, and five different lair bosses beaten.
-- Safe to run twice.
insert into public.achievements (id, ryo) values ('fights_1000', 8000), ('duel_100', 4000), ('boss_5', 3000)
on conflict (id) do update set ryo = excluded.ryo;

-- (v0.37.0 adds 3 more achievements) check every achievement for the signed-in ninja, then return (and mark seen) the ones not yet announced
create or replace function public.check_achievements() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; uid uuid := auth.uid(); wins int; duels int; out jsonb; cm public.clan_members; bt text;
begin
  select * into c from public.characters where user_id = uid;
  if not found then return '[]'::jsonb; end if;
  if c.rank in ('Genin','Chunin','Jonin') then perform public.award_badge(uid, 'rank_genin'); end if;
  if c.rank in ('Chunin','Jonin') then perform public.award_badge(uid, 'rank_chunin'); end if;
  if c.rank = 'Jonin' then perform public.award_badge(uid, 'rank_jonin'); end if;
  if c.level >= 20 then perform public.award_badge(uid, 'level_20'); end if;
  if c.level >= 40 then perform public.award_badge(uid, 'level_40'); end if;
  select count(*) into wins from public.battles where user_id = uid and status = 'won';
  if wins >= 10 then perform public.award_badge(uid, 'fights_10'); end if;
  if wins >= 100 then perform public.award_badge(uid, 'fights_100'); end if;
  if wins >= 500 then perform public.award_badge(uid, 'fights_500'); end if;
  select count(*) into duels from public.duels where winner = uid and status = 'over';
  if duels >= 1 then perform public.award_badge(uid, 'duel_1'); end if;
  if duels >= 25 then perform public.award_badge(uid, 'duel_25'); end if;
  if exists (select 1 from jsonb_each(coalesce(c.quests, '{}'::jsonb)) q where (q.value->>'done')::boolean) then perform public.award_badge(uid, 'quest_1'); end if;
  if exists (select 1 from jsonb_each_text(coalesce(c.trophies, '{}'::jsonb)) t where t.value ~ '^\d+$' and t.value::int > 0) then perform public.award_badge(uid, 'boss_1'); end if;
  if exists (select 1 from jsonb_array_elements_text(coalesce(c.scrolls, '[]'::jsonb)) s where s like 'summon\_%') then perform public.award_badge(uid, 'beast_tamer'); end if;
  if public.craft_level(coalesce(c.craft_xp, 0)) >= 5 then perform public.award_badge(uid, 'smith_5'); end if;
  if public.craft_level(coalesce(c.craft_xp, 0)) >= 15 then perform public.award_badge(uid, 'smith_15'); end if;
  -- v0.33.0
  if c.home >= 1 then perform public.award_badge(uid, 'home_1'); end if;
  if c.home >= 7 then perform public.award_badge(uid, 'home_7'); end if;
  select * into cm from public.clan_members where user_id = uid;
  if found then perform public.award_badge(uid, 'clan_join'); if cm.role = 'leader' then perform public.award_badge(uid, 'clan_leader'); end if; end if;
  if c.bloodline is not null then
    perform public.award_badge(uid, 'bloodline_awake');
    select tier into bt from public.bloodline_catalog where id = c.bloodline;
    if bt = 'S' then perform public.award_badge(uid, 'bloodline_s'); end if;
  end if;
  if exists (select 1 from jsonb_array_elements_text(coalesce(c.owned_gear, '[]'::jsonb)) g where g = 'stormbrand') then perform public.award_badge(uid, 'legend_gear'); end if;
  -- v0.34.1
  if exists (select 1 from public.character_jutsu j where j.user_id = uid and j.level >= 10) then perform public.award_badge(uid, 'jutsu_master'); end if;
  if exists (select 1 from public.character_jutsu j where j.user_id = uid and j.move_id like 'summon\_%' and j.level >= 8) then perform public.award_badge(uid, 'summon_master'); end if;
  if exists (select 1 from unnest(array['leather', 'steel', 'chakra', 'storm']) st where
      (select count(*) from jsonb_array_elements_text(coalesce(c.owned_gear, '[]'::jsonb)) g where g in (st || '_head', st || '_chest', st || '_arms', st || '_legs')) = 4) then perform public.award_badge(uid, 'full_set'); end if;
  if (select count(*) from jsonb_array_elements_text(coalesce(c.owned_gear, '[]'::jsonb)) g where g in ('storm_head', 'storm_chest', 'storm_arms', 'storm_legs')) = 4 then perform public.award_badge(uid, 'storm_set'); end if;
  -- v0.37.0
  if wins >= 1000 then perform public.award_badge(uid, 'fights_1000'); end if;
  if duels >= 100 then perform public.award_badge(uid, 'duel_100'); end if;
  if (select count(*) from jsonb_each_text(coalesce(c.trophies, '{}'::jsonb)) t where t.value ~ '^\d+$' and t.value::int > 0) >= 5 then perform public.award_badge(uid, 'boss_5'); end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', b.badge, 'ryo', coalesce(a.ryo, 0)) order by b.earned_at), '[]'::jsonb) into out
    from public.badges b left join public.achievements a on a.id = b.badge where b.user_id = uid and not b.seen;
  update public.badges set seen = true where user_id = uid and not seen;
  return jsonb_build_object('new', out, 'ryo', (select ryo from public.characters where user_id = uid));
end $f$;
revoke all on function public.check_achievements() from public, anon;
grant execute on function public.check_achievements() to authenticated;
