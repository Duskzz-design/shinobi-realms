-- p63 (15 Dec 2026): second element balance pass (high levels: Water was winning ~80% at level 45 and Wind only ~25%).
-- Water Barrier soaks 7% (was 18%); Tempest hits harder and costs 3 AP (was 4); Vacuum Shot, Water Prison hit harder;
-- Stone Fist and Mud Swamp eased back a little (Earth was now too strong early); Static Field is weaker and silences less.
update public.moves set description = 'A swirling barrier soaks up damage worth 7% of your health for 3 turns.' where id = 'watershield';
update public.moves set power = 62, ap = 3 where id = 'tempest';
update public.moves set power = 38 where id = 'vacuum';
update public.moves set power = 17 where id = 'stonefist';
update public.moves set power = 20 where id = 'swamp';
update public.moves set power = 28 where id = 'prison';
update public.moves set power = 22, effect_chance = 0.25 where id = 'static';
