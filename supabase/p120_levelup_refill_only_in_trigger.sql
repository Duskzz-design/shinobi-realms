-- p120 (v0.63.11, 27 Dec 2026, Andy): follow-up to p119. Free-trial ninjas are held at level 3, but the server functions
-- (training xp, fights, Endless Tower, raids) worked out a higher level for themselves and refilled energy on every click.
-- Now the level-up refill lives ONLY in the database rule (trg_refill_hp), which sees the real level after the trial cap,
-- so a trial ninja stuck at level 3 no longer refills. Real level-ups and promotions still refill everything (p119).
-- Safe to run twice.
do $$
declare f text; d text; n text;
begin
  foreach f in array array['grant_xp', 'battle_finish', 'tower_after', 'raid_finish'] loop
    d := pg_get_functiondef(('public.' || f)::regproc);
    n := regexp_replace(d,
      'energy\s*=\s*case when c\.level > (\w+) then (?:100|public\.home_energy_cap\(c\.home\)) else (ch\.)?energy end,\s*energy_at\s*=\s*case when c\.level > \1 then now\(\) else (ch\.)?energy_at end',
      'energy = \2energy, energy_at = \3energy_at', 'g');
    if n <> d then execute n; end if;
  end loop;
end $$;
