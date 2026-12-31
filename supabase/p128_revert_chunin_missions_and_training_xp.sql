-- p128 (31 Dec 2026, Andy): undo the four extra Chunin missions (p123) and the faster training XP (p122).
-- Training XP goes back to exactly what LIVE has (p20): 1/80 of a level below 5, 1/225 to 14, 1/450 to 29, 1/650 from 30.
-- Safe to run twice.
create or replace function public.training_xp(lv integer) returns integer
 language sql immutable set search_path to 'public', 'pg_catalog'
as $f$ select ceil(public.xp_need(lv)::numeric / (case when lv < 5 then 80 when lv < 15 then 225 when lv < 30 then 450 else 650 end))::int $f$;
delete from public.missions where id in ('b8', 'b9', 'b10', 'b11') and kind = 'mission';
