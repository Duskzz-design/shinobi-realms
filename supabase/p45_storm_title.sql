-- p45: the Storm Dragon's first kill gives a title, like the other gear bosses (found in online testing, 12 Dec 2026)
do $$
declare d text := pg_get_functiondef('public.raid_finish'::regproc); o text;
begin
  if d like '%Stormbreaker%' then return; end if;
  o := d;
  d := replace(d, 'when ''eclipse'' then ''Dawnbringer'' else null end', 'when ''eclipse'' then ''Dawnbringer'' when ''storm'' then ''Stormbreaker'' else null end');
  if d = o then raise exception 'p45: raid_finish did not match'; end if;
  execute d;
end $$;
