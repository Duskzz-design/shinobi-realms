-- p85 (v0.42.0, 18 Dec 2026), backlog item 17 stage 2: students and sensei gain from missions too.
-- A Genin with a sensei gets +10% XP on mission wins; the sensei gets 25 ryo for each of those wins (only within the student's
-- 10 full-reward missions a day, so at most 250 ryo a student a day). Safe to run twice.
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.battle_finish(uuid,boolean,jsonb)'::regprocedure);
  if position('sensei_id is not null and c.rank' in d) > 0 then return; end if;
  o := d;
  d := replace(d, 'public.mission_level_factor(c.level, m.enemy_level) * (1 + public.clan_bonus(c.user_id))', 'public.mission_level_factor(c.level, m.enemy_level) * (1 + public.clan_bonus(c.user_id) + case when c.sensei_id is not null and c.rank = ''Genin'' then 0.1 else 0 end)');
  if d = o then raise exception 'p85: battle_finish xp line did not match'; end if;
  o := d;
  d := replace(d, '      -- v0.23.0 daily bounties: 3x ryo', E'      if c.mission_wins <= 10 and c.sensei_id is not null and c.rank = ''Genin'' then update public.characters set ryo = ryo + 25 where user_id = c.sensei_id; end if;\n      -- v0.23.0 daily bounties: 3x ryo');
  if d = o then raise exception 'p85: battle_finish sensei line did not match'; end if;
  execute d;
end $$;
