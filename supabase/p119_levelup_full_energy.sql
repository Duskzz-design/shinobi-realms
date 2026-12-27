-- p119 (v0.63.10, 27 Dec 2026, Andy): levelling up must refill the energy bar completely.
-- Cause: the level-up refill was written separately inside five functions (training, fights/lessons/missions, exams,
-- raids, the Endless Tower). Two of them (fights and the Tower) still filled energy to a fixed 100, so ninjas with a
-- home (bar of 110 to 170) ended short of full. Fix at the root: ONE place decides. The same database rule that already
-- refills health, stamina and chakra on a level-up or promotion now refills energy to the home's maximum, so every
-- path (present and future) behaves the same.
-- Safe to run twice.
create or replace function public.trg_refill_hp() returns trigger
 language plpgsql set search_path to ''
as $f$ begin
  if new.level > old.level or new.rank is distinct from old.rank then
    new.hp_frac := 1; new.hp_at := now(); new.st_frac := 1; new.ch_frac := 1; new.pools_at := now();
    new.energy := public.home_energy_cap(new.home); new.energy_at := now();
  end if;
  return new;
end $f$;
