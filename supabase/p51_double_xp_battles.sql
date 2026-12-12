-- p51 (v0.24.0, 12 Dec 2026): double XP for lessons and missions. p49 meant to add it to battle_finish but skipped it,
-- because its "already done?" check also matched the older mission_xp_mult (found playing Lesson 1 on the test server).
-- Safe to run twice.
do $$
declare d text := pg_get_functiondef('public.battle_finish'::regproc); o text;
begin
  if d like '%public.xp_mult(c.rank)%' then return; end if;
  o := d;
  d := replace(d, 'c.xp := c.xp + xp_gain;', 'xp_gain := round(coalesce(xp_gain, 0) * public.xp_mult(c.rank))::int; c.xp := c.xp + xp_gain;');
  d := replace(d, 'return coalesce(result, ''{}''::jsonb) || jsonb_build_object(''jutsu_up'', ups);',
    'return coalesce(result, ''{}''::jsonb) || jsonb_build_object(''jutsu_up'', ups, ''double'', coalesce(xp_gain, 0) > 0 and public.xp_mult(c.rank) > 1);');
  if d = o or d not like '%''double''%' or d not like '%public.xp_mult(c.rank)) % c.xp%' and d not like '%xp_mult(c.rank))::int; c.xp := c.xp + xp_gain;%' then raise exception 'p51: battle_finish did not match'; end if;
  execute d;
end $$;
